// DRAFT — unit/CLI fixtures verified, not ready for production adoption.
// Narrow policy check, not malware/secret detection. Buffer|null is intentional;
// bidiExceptions must be empty. Approved images are excluded; approved vendor archives are scanned.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

const CF = /\p{Cf}/u;
const BIDI = /[\u202a-\u202e\u2066-\u2069]/u;
const ESC = /[\p{Cc}\p{Cf}]/gu;
const SOURCE_EXT = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.rs', '.yml', '.yaml', '.json']);
const ROOT_HOOKS = ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack', 'dependencies'];
const IMAGE_EXT = new Set(['.png', '.ico', '.icns', '.jpg', '.jpeg', '.gif', '.webp']);
const MAX_IMAGE_BYTES = 16 * 1024 * 1024;
// Bound both the Git blob read and inflation; archive members also have a policy text limit.
const MAX_ARCHIVE_BYTES = 4 * 1024 * 1024;
const MAX_TAR_BYTES = 32 * 1024 * 1024;
const TAR_BLOCK_BYTES = 512;
const ZERO_TAR_BLOCK = Buffer.alloc(TAR_BLOCK_BYTES);
const MAX_PAX_PATH_BYTES = 4096;
const SYMLINK_MODE = '120000';
const BLOB_MODES = ['100644', '100755', '100664'];
const DECODER = new TextDecoder('utf-8', { fatal: true });
const PATH_DECODER = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export class OperationalError extends Error {}

const esc = (s) => s.replace(ESC, (c) => '\\u{' + c.codePointAt(0).toString(16).padStart(4, '0') + '}');
const bad = (msg) => {
  throw new TypeError('policy: ' + msg);
};
const archiveApprovals = (policy) => (Object.hasOwn(policy, 'approvedVendorArchives') ? policy.approvedVendorArchives : []);
const archiveTextLimit = (policy) => (Object.hasOwn(policy, 'maxArchiveTextBytes') ? policy.maxArchiveTextBytes : policy.maxTextBytes);
const isSafeRelativePath = (path) =>
  path !== '' && !path.startsWith('/') && !path.includes('\\') && !path.includes(':') && !path.includes('\0') && !path.split('/').includes('..');
const isPackageManifest = (path) => path === 'package.json' || path.endsWith('/package.json');

export function validatePolicy(policy) {
  if (policy === null || typeof policy !== 'object' || Array.isArray(policy)) bad('must be an object');
  const keys = Object.keys(policy)
    .filter((k) => k !== 'approvedBinaryImages' && k !== 'approvedVendorArchives' && k !== 'maxArchiveTextBytes')
    .sort()
    .join(',');
  if (keys !== 'allowedRootLifecycleHooks,allowedSymlinks,bidiExceptions,maxTextBytes,schemaVersion') bad('unexpected or missing keys');
  if (policy.schemaVersion !== 1 || !Number.isInteger(policy.maxTextBytes) || policy.maxTextBytes < 0) bad('schemaVersion/maxTextBytes invalid');
  const maxArchiveTextBytes = archiveTextLimit(policy);
  if (!Number.isInteger(maxArchiveTextBytes) || maxArchiveTextBytes < 0) bad('maxArchiveTextBytes must be a nonnegative integer');
  for (const key of ['allowedSymlinks', 'allowedRootLifecycleHooks', 'bidiExceptions'])
    if (!Array.isArray(policy[key]) || policy[key].some((v) => typeof v !== 'string')) bad(key + ' must be an array of strings');
  if (policy.bidiExceptions.length > 0) bad('bidiExceptions are not supported in this draft');
  const images = policy.approvedBinaryImages ?? [];
  if (!Array.isArray(images)) bad('approvedBinaryImages must be an array');
  const paths = new Set();
  for (const image of images) {
    if (!image || typeof image !== 'object' || Object.keys(image).sort().join(',') !== 'path,sha256') bad('invalid image approval');
    if (
      typeof image.path !== 'string' ||
      image.path.startsWith('/') ||
      image.path.includes('\\') ||
      image.path.includes(':') ||
      image.path.split('/').some((p) => !p || p === '.' || p === '..') ||
      !IMAGE_EXT.has(extname(image.path).toLowerCase())
    )
      bad('invalid image path');
    if (typeof image.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(image.sha256) || paths.has(image.path)) bad('invalid or duplicate image approval');
    paths.add(image.path);
  }
  const archives = archiveApprovals(policy);
  if (!Array.isArray(archives)) bad('approvedVendorArchives must be an array');
  const archivePaths = new Set();
  for (const archive of archives) {
    if (
      !archive ||
      typeof archive !== 'object' ||
      Array.isArray(archive) ||
      Reflect.ownKeys(archive).length !== 2 ||
      !Object.hasOwn(archive, 'path') ||
      !Object.hasOwn(archive, 'sha256')
    )
      bad('invalid archive approval');
    const { path, sha256 } = archive;
    if (
      typeof path !== 'string' ||
      !path.startsWith('vendor/') ||
      !path.endsWith('.tgz') ||
      !isSafeRelativePath(path) ||
      path.split('/').some((part) => !part || part === '.')
    )
      bad('invalid archive path');
    if (typeof sha256 !== 'string' || sha256.length !== 64 || !/^[a-f0-9]{64}$/.test(sha256) || archivePaths.has(path))
      bad('invalid or duplicate archive approval');
    archivePaths.add(path);
  }
  return policy;
}

function scanPath(path, add, displayPath = path) {
  if (BIDI.test(path)) add('block', 'bidi-control-path', displayPath, 0);
  else if (CF.test(path)) add('alert', 'cf-format-path', displayPath, 0);
}

function scanText(text, path, add) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (BIDI.test(lines[i])) add('block', 'bidi-control', path, i + 1);
    else if (CF.test(lines[i])) add('alert', 'cf-format', path, i + 1);
  }
}

function checkHooks(text, path, policy, add, archived = false) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    if (!archived) throw new OperationalError('package.json is not valid JSON');
    add('block', 'archive-unreadable', path, 0);
    return;
  }
  const scripts = data && typeof data === 'object' ? data.scripts : null;
  if (!scripts || typeof scripts !== 'object') return;
  for (const hook of ROOT_HOOKS) {
    const declared = archived ? Object.hasOwn(scripts, hook) : typeof scripts[hook] === 'string';
    const allowed = !archived && path === 'package.json' && policy.allowedRootLifecycleHooks.includes(hook);
    if (declared && !allowed) add('block', 'lifecycle-hook', path, 0);
  }
}

const invalidTar = () => {
  throw new Error('invalid or unsupported tar');
};

function tarOctal(header, start, end) {
  const [digits, ...padding] = header.toString('latin1', start, end).split('\0');
  if (!/^ *[0-7]+ *$/.test(digits) || padding.some((part) => !/^ *$/.test(part))) invalidTar();
  return Number.parseInt(digits, 8);
}

function tarName(field) {
  const nul = field.indexOf(0);
  return PATH_DECODER.decode(nul < 0 ? field : field.subarray(0, nul));
}

function paxPath(data, path) {
  // PAX lengths count bytes, including the decimal length, space and final newline.
  for (let start = 0; start < data.length; ) {
    const space = data.indexOf(32, start);
    if (space <= start || space - start > 8) invalidTar();
    const length = data.toString('latin1', start, space);
    if (!/^[1-9][0-9]*$/.test(length)) invalidTar();
    const end = start + Number(length);
    if (end <= space + 2 || end > data.length || data[end - 1] !== 10) invalidTar();
    const equals = data.indexOf(61, space + 1);
    if (equals <= space + 1 || equals >= end - 1) invalidTar();
    const key = data.toString('latin1', space + 1, equals);
    if (key === 'path') {
      if (end - equals - 2 > MAX_PAX_PATH_BYTES) invalidTar();
      path = PATH_DECODER.decode(data.subarray(equals + 1, end - 1));
    } else if (key === 'size' || key.startsWith('GNU.sparse.') || key === 'SCHILY.realsize' || key === 'SCHILY.filetype') {
      // These extensions can change the member layout or type, not just its metadata.
      invalidTar();
    }
    start = end;
  }
  return path;
}

function readTar(bytes) {
  if (bytes.length % TAR_BLOCK_BYTES !== 0) invalidTar();
  const entries = [];
  let globalPath;
  let localPath;
  let pendingLocal = false;
  for (let offset = 0; offset < bytes.length; ) {
    const header = bytes.subarray(offset, offset + TAR_BLOCK_BYTES);
    if (header.equals(ZERO_TAR_BLOCK)) {
      if (pendingLocal || bytes.length - offset < 2 * TAR_BLOCK_BYTES || bytes.subarray(offset).some((byte) => byte !== 0)) invalidTar();
      return entries;
    }
    const magic = header.toString('latin1', 257, 265);
    const ustar = magic === 'ustar\0' + '00';
    if (!ustar && magic !== 'ustar  \0') invalidTar();
    const checksum = header.reduce((sum, byte, i) => sum + (i >= 148 && i < 156 ? 32 : byte), 0);
    if (tarOctal(header, 148, 156) !== checksum) invalidTar();
    const type = String.fromCharCode(header[156]);
    const size = tarOctal(header, 124, 136);
    const start = offset + TAR_BLOCK_BYTES;
    offset = start + Math.ceil(size / TAR_BLOCK_BYTES) * TAR_BLOCK_BYTES;
    if (offset > bytes.length || (type === '5' && size !== 0)) invalidTar();
    const body = bytes.subarray(start, start + size);
    if (type === 'x') {
      localPath = paxPath(body, localPath);
      pendingLocal = true;
    } else if (type === 'g') {
      globalPath = paxPath(body, globalPath);
    } else {
      const name = tarName(header.subarray(0, 100));
      // GNU repurposes the ustar prefix field; only POSIX headers use it as a path.
      const prefix = ustar ? tarName(header.subarray(345, 500)) : '';
      const headerPath = prefix ? `${prefix}/${name}` : name;
      const path = (localPath ?? globalPath) || headerPath;
      entries.push({ path, headerPath, type, body });
      localPath = undefined;
      pendingLocal = false;
    }
  }
  invalidTar();
}

function decodeArchiveText(bytes) {
  if (bytes.includes(0)) return null;
  try {
    return DECODER.decode(bytes);
  } catch {
    return null;
  }
}

function scanArchive(entry, policy, add, coverageGaps) {
  let members;
  try {
    members = readTar(gunzipSync(entry.bytes, { maxOutputLength: MAX_TAR_BYTES }));
  } catch {
    add('block', 'archive-unreadable', entry.path, 0);
    return null;
  }
  const textLimit = archiveTextLimit(policy);
  for (const { path: name, headerPath, type, body } of members) {
    const path = `${entry.path}!${name}`;
    scanPath(name, add, path);
    const regular = type === '0' || type === '\0';
    if ((!regular && type !== '5') || !isSafeRelativePath(name) || !isSafeRelativePath(headerPath)) {
      add('block', 'archive-unsafe-entry', path, 0);
    } else if (regular) {
      if (body.length > textLimit) {
        add('block', 'archive-unreadable', path, 0);
        continue;
      }
      const text = decodeArchiveText(body);
      if (text === null) {
        coverageGaps.push({ path: esc(path), reason: 'archive-binary' });
        continue;
      }
      scanText(text, path, add);
      if (isPackageManifest(name) || isPackageManifest(headerPath)) checkHooks(text, path, policy, add, true);
    }
  }
  return members.length;
}

export function analyze(entries, policy) {
  validatePolicy(policy);
  if (!Array.isArray(entries)) throw new TypeError('entries must be an array');
  const findings = [];
  const coverageGaps = [];
  const approvedExclusions = [];
  const approvedArchives = [];
  const archives = archiveApprovals(policy);
  const add = (severity, id, path, line) => findings.push({ severity, id, path: esc(path), line });
  for (const entry of entries) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) throw new TypeError('entry must be an object');
    const { path, mode, bytes } = entry;
    if (typeof path !== 'string' || path.length === 0) throw new TypeError('entry.path must be a non-empty string');
    if (typeof mode !== 'string') throw new TypeError('entry.mode must be a string');
    if (bytes !== null && !Buffer.isBuffer(bytes)) throw new TypeError('entry.bytes must be a Buffer or null');
    scanPath(path, add);
    if (mode === SYMLINK_MODE) {
      if (!policy.allowedSymlinks.includes(path)) add('block', 'symlink-not-allowed', path, 0);
      continue;
    }
    if (mode === '160000') {
      add('block', 'gitlink-not-allowed', path, 0);
      continue;
    }
    if (!BLOB_MODES.includes(mode)) throw new TypeError('unsupported mode: ' + mode);
    const archive = archives.find((approval) => approval.path === path);
    if (archive) {
      if (bytes === null || bytes.length > MAX_ARCHIVE_BYTES) add('block', 'archive-unreadable', path, 0);
      else if (mode !== '100644' || createHash('sha256').update(bytes).digest('hex') !== archive.sha256) add('block', 'archive-approval-mismatch', path, 0);
      else {
        const entryCount = scanArchive(entry, policy, add, coverageGaps);
        if (entryCount !== null) approvedArchives.push({ path: esc(path), sha256: archive.sha256, entryCount });
      }
      continue;
    }
    const approval = (policy.approvedBinaryImages ?? []).find((image) => image.path === path);
    if (
      approval &&
      mode === '100644' &&
      bytes !== null &&
      bytes.length <= MAX_IMAGE_BYTES &&
      createHash('sha256').update(bytes).digest('hex') === approval.sha256
    ) {
      approvedExclusions.push({ path: esc(path), sha256: approval.sha256 });
      continue;
    }
    if (approval) add('block', 'image-approval-mismatch', path, 0);
    const isSource = SOURCE_EXT.has(extname(path).toLowerCase());
    if (bytes === null || bytes.length > policy.maxTextBytes) {
      if (isSource) add('block', 'source-too-large', path, 0);
      else coverageGaps.push({ path: esc(path), reason: 'large' });
      continue;
    }
    if (bytes.includes(0)) {
      if (isSource) throw new OperationalError('nul-byte-in-source');
      coverageGaps.push({ path: esc(path), reason: 'binary' });
      continue;
    }
    let text;
    try {
      text = DECODER.decode(bytes);
    } catch {
      if (isSource) throw new OperationalError('invalid-utf8-in-source');
      coverageGaps.push({ path: esc(path), reason: 'binary' });
      continue;
    }
    scanText(text, path, add);
    if (isPackageManifest(path)) checkHooks(text, path, policy, add);
  }
  return { ok: !findings.some((f) => f.severity === 'block') && coverageGaps.length === 0, findings, coverageGaps, approvedExclusions, approvedArchives };
}

function parseArgs(argv) {
  const usage = new OperationalError('usage: --repo <path> --policy <path>');
  if (argv.length !== 4 || argv[0] !== '--repo' || argv[2] !== '--policy' || !argv[1] || !argv[3]) throw usage;
  return { repo: argv[1], policyPath: argv[3] };
}

const git = (repo, args) => execFileSync('git', args, { cwd: repo, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });

function readSnapshot(repo, policy) {
  const raw = DECODER.decode(git(repo, ['ls-tree', '-rz', '-l', 'HEAD']));
  const entries = [];
  const archives = archiveApprovals(policy);
  for (const line of raw.split('\0')) {
    if (line === '') continue;
    const tab = line.indexOf('\t');
    if (tab < 0) throw new OperationalError('unexpected git ls-tree output');
    const [mode, type, oid, sizeRaw] = line.slice(0, tab).split(/\s+/);
    const path = line.slice(tab + 1);
    if (type !== 'blob' || mode === SYMLINK_MODE) {
      entries.push({ path, mode, bytes: null });
      continue;
    }
    const size = Number(sizeRaw);
    if (!Number.isInteger(size) || size < 0) throw new OperationalError('unexpected blob size');
    const approvedImage = (policy.approvedBinaryImages ?? []).some((image) => image.path === path);
    const approvedArchive = archives.some((archive) => archive.path === path);
    const limit = approvedArchive ? MAX_ARCHIVE_BYTES : approvedImage ? MAX_IMAGE_BYTES : policy.maxTextBytes;
    entries.push({ path, mode, bytes: size > limit ? null : git(repo, ['cat-file', 'blob', oid]) });
  }
  return entries;
}

export function main(argv) {
  const { repo, policyPath } = parseArgs(argv);
  let policy;
  try {
    policy = validatePolicy(JSON.parse(readFileSync(policyPath, 'utf8')));
  } catch {
    throw new OperationalError('policy-load-failed');
  }
  const report = analyze(readSnapshot(repo, policy), policy);
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (report.findings.some((f) => f.severity === 'block')) return 1;
  return report.coverageGaps.length > 0 ? 2 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch {
    process.stderr.write('operational-error\n');
    process.exitCode = 2;
  }
}
