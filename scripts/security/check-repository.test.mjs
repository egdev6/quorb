// DRAFT unit tests — policy checks and exact-image exclusions; not a malware certificate.
// Cases use constructed escape sequences / short literals; no executable payloads.
import test from 'node:test';
import childProcess from 'node:child_process';
import { createHash } from 'node:crypto';
import fs, { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { analyze, main, validatePolicy, OperationalError } from './check-repository.mjs';

const pol = (o = {}) => ({ schemaVersion: 1, maxTextBytes: 1048576, allowedSymlinks: [], allowedRootLifecycleHooks: [], bidiExceptions: [], ...o });
const src = (path, text) => ({ path, mode: '100644', bytes: Buffer.from(text, 'utf8') });
const raw = (path, arr) => ({ path, mode: '100644', bytes: Buffer.from(arr) });

const image = raw('assets/logo.png', [137, 80, 78, 71, 0]);
const imageApproval = { path: image.path, sha256: createHash('sha256').update(image.bytes).digest('hex') };

test('approved image requires exact path and SHA, reports explicit exclusion', () => {
  const policy = pol({ approvedBinaryImages: [imageApproval] });
  const r = analyze([image], policy);
  assert.equal(r.ok, true);
  assert.deepEqual(r.approvedExclusions, [imageApproval]);
  assert.equal(analyze([{ ...image, path: 'assets/other.png' }], policy).ok, false);
  assert.equal(analyze([{ ...image, bytes: Buffer.from([0, 1]) }], policy).ok, false);
});

test('ICNS approval requires exact path, hash and regular non-executable mode', () => {
  const icon = raw('src-tauri/icons/icon.icns', [105, 99, 110, 115, 0, 0, 0, 8]);
  const approval = { path: icon.path, sha256: createHash('sha256').update(icon.bytes).digest('hex') };
  const policy = pol({ approvedBinaryImages: [approval] });
  const report = analyze([icon], policy);
  assert.equal(report.ok, true);
  assert.deepEqual(report.approvedExclusions, [approval]);
  for (const changed of [
    { ...icon, path: 'src-tauri/icons/other.icns' },
    { ...icon, bytes: Buffer.concat([icon.bytes, Buffer.from([0])]) },
    { ...icon, mode: '100755' },
    { ...icon, mode: '120000' },
    { ...icon, bytes: null },
  ]) {
    const rejected = analyze([changed], policy);
    assert.equal(rejected.ok, false);
    assert.deepEqual(rejected.approvedExclusions, []);
  }
  assert.equal(analyze([icon], pol()).ok, false, 'ICNS is not approved by extension alone');
});

test('repository policy pins the preliminary macOS icon approval', () => {
  const policy = validatePolicy(JSON.parse(readFileSync(new URL('../../.github/security/policy.json', import.meta.url), 'utf8')));
  assert.deepEqual(
    policy.approvedBinaryImages.filter((image) => image.path.endsWith('.icns')),
    [{ path: 'src-tauri/icons/icon.icns', sha256: 'd987765bbdea610ebacb99161739d4e226a3841497e211fc98eb376b092ebbbc' }],
  );
});

test('repository policy pins seven preliminary transparent-icon approvals without expanding the allowlist', () => {
  const policy = validatePolicy(JSON.parse(readFileSync(new URL('../../.github/security/policy.json', import.meta.url), 'utf8')));
  const expected = [
    { path: 'src-tauri/icons/128x128.png', sha256: 'cbfe742e80b051b90e138c6d2d9e9d8f7cede5721ab9ad27ae6e2b7ebeb62cbb' },
    { path: 'src-tauri/icons/128x128@2x.png', sha256: '1d7c58a8ffd4ed44516bbb94da30ce32d0de5c073b732c27ed21f1c1b021e662' },
    { path: 'src-tauri/icons/32x32.png', sha256: 'e9bac15046a06984227c24185477ccd2ca43e8a30834769c0842c759e4743087' },
    { path: 'src-tauri/icons/icon.icns', sha256: 'd987765bbdea610ebacb99161739d4e226a3841497e211fc98eb376b092ebbbc' },
    { path: 'src-tauri/icons/icon.ico', sha256: 'a4cb81f4099f0d66dc13f8b90a509ef1b0b7b976e8507ded00c35f3e04d5a987' },
    { path: 'src-tauri/icons/icon.png', sha256: 'b84947626de7af941d4a0d405e0f1987402dd06cf9e59e88b3537d93b5157638' },
    { path: 'src/assets/quorb-logo.png', sha256: '646cf10a0c465fe7d11f2e6c6be544fdddfda93256d47f22aa04a009d1d01f1b' },
  ];
  assert.equal(policy.approvedBinaryImages.length, 19);
  assert.deepEqual(
    policy.approvedBinaryImages.filter((image) => expected.some((approval) => approval.path === image.path)),
    expected,
  );
});

test('image approval never exempts links, executable modes or bidi paths', () => {
  const policy = pol({ approvedBinaryImages: [imageApproval] });
  assert.equal(analyze([{ ...image, mode: '120000' }], policy).ok, false);
  assert.equal(analyze([{ ...image, mode: '100755' }], policy).ok, false);
  const path = 'assets/\u202elogo.png';
  assert.equal(analyze([{ ...image, path }], pol({ approvedBinaryImages: [{ ...imageApproval, path }] })).ok, false);
});

test('image exemption handles bytes beyond text limit but never missing bytes', () => {
  const policy = pol({ maxTextBytes: 1, approvedBinaryImages: [imageApproval] });
  assert.equal(analyze([image], policy).ok, true);
  assert.equal(analyze([{ ...image, bytes: null }], policy).ok, false);
});

test('image approvals reject bad hashes, traversal, duplicates and source exemptions', () => {
  for (const approvals of [
    [{ ...imageApproval, sha256: 'bad' }],
    [{ ...imageApproval, path: '../logo.png' }],
    [imageApproval, imageApproval],
    [{ ...imageApproval, path: 'src/main.ts' }],
  ]) {
    assert.throws(() => validatePolicy(pol({ approvedBinaryImages: approvals })), TypeError);
  }
});

test('safe source has no findings', () => {
  const r = analyze([src('src/a.ts', 'const x = 1;\n')], pol());
  assert.equal(r.ok, true);
  assert.deepEqual(r.findings, []);
});

test('bidi control in source blocks', () => {
  const r = analyze([src('src/a.ts', 'let x = "\u202e";\n')], pol());
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings[0], { severity: 'block', id: 'bidi-control', path: 'src/a.ts', line: 1 });
});

test('zero-width joiner alerts but does not block', () => {
  const r = analyze([src('src/a.ts', 'a\u200db\n')], pol());
  assert.equal(r.ok, true);
  assert.equal(r.findings[0].severity, 'alert');
});

test('nonblocking Cf on first line cannot mask later bidi', () => {
  const r = analyze([src('src/a.ts', 'a\u200db\nline\u202e\n')], pol());
  assert.equal(r.ok, false);
  assert.deepEqual(
    r.findings.map((f) => [f.severity, f.line]),
    [
      ['alert', 1],
      ['block', 2],
    ],
  );
});

test('bidi in tracked Markdown (non-source extension) is scanned and blocks', () => {
  const r = analyze([src('docs/NOTES.md', '# title\u202e\n')], pol());
  assert.equal(r.findings[0].id, 'bidi-control');
});

test('unallowed symlink blocks without dereference', () => {
  const r = analyze([{ path: 'link', mode: '120000', bytes: null }], pol());
  assert.equal(r.findings[0].id, 'symlink-not-allowed');
});

test('gitlink blocks and is never ok', () => {
  const r = analyze([{ path: 'sub', mode: '160000', bytes: null }], pol());
  assert.equal(r.ok, false);
  assert.equal(r.findings[0].id, 'gitlink-not-allowed');
});

test('root lifecycle hook denied by default, allowed when listed', () => {
  const body = JSON.stringify({ scripts: { postinstall: 'true' } });
  assert.equal(analyze([src('package.json', body)], pol()).ok, false);
  assert.equal(analyze([src('package.json', body)], pol({ allowedRootLifecycleHooks: ['postinstall'] })).ok, true);
});

test('pack hooks and nested manifests are checked; root exceptions stay local', () => {
  for (const hook of ['prepack', 'postpack', 'dependencies']) {
    assert.equal(analyze([src('package.json', JSON.stringify({ scripts: { [hook]: 'true' } }))], pol()).ok, false);
  }
  const nested = src('packages/tool/package.json', JSON.stringify({ scripts: { postinstall: 'true' } }));
  assert.equal(analyze([nested], pol({ allowedRootLifecycleHooks: ['postinstall'] })).ok, false);
});

test('coverage gaps do not yield complete green', () => {
  const r = analyze([raw('asset.bin', [0x00])], pol());
  assert.equal(r.ok, false);
  assert.equal(r.coverageGaps[0].reason, 'binary');
});

test('malformed package.json is an operational failure', () => {
  assert.throws(() => analyze([src('package.json', '{not json')], pol()), OperationalError);
});

test('invalid UTF-8 or NUL in source is an operational failure', () => {
  assert.throws(() => analyze([raw('a.ts', [0xff, 0xfe])], pol()), OperationalError);
  assert.throws(() => analyze([raw('a.ts', [0x61, 0x00])], pol()), OperationalError);
});

test('invalid policy shape and non-empty bidiExceptions are rejected', () => {
  assert.throws(() => validatePolicy({ schemaVersion: 1 }), TypeError);
  assert.throws(() => validatePolicy(pol({ bidiExceptions: ['\u202e'] })), TypeError);
});

test('oversize source blocks; unread/binary non-source is an explicit gap', () => {
  const p = pol({ maxTextBytes: 4 });
  assert.equal(analyze([src('a.ts', '12345')], p).findings[0].id, 'source-too-large');
  assert.equal(analyze([{ path: 'a.bin', mode: '100644', bytes: null }], p).coverageGaps[0].reason, 'large');
  assert.equal(analyze([raw('a.bin', [0x00])], p).coverageGaps[0].reason, 'binary');
});

const VENDOR_PATH = 'vendor/egdev/fixture.tgz';
const TAR_BLOCK = 512;
const MIB = 1024 * 1024;

function tarMember(name, content = '', { type = '0', prefix = '', gnu = false, sizeField } = {}) {
  const body = Buffer.from(content);
  const header = Buffer.alloc(TAR_BLOCK);
  header.write(name, 0, 100);
  header.write('0000644\0', 100);
  header.write(sizeField ?? body.length.toString(8).padStart(11, '0'), 124, 12, 'latin1');
  header.write(type, 156);
  header.write(gnu ? 'ustar  \0' : 'ustar\0' + '00', 257);
  header.write(prefix, 345, 155);
  header.fill(32, 148, 156);
  const checksum = header.reduce((sum, byte) => sum + byte, 0);
  header.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148);
  return Buffer.concat([header, body, Buffer.alloc((TAR_BLOCK - (body.length % TAR_BLOCK)) % TAR_BLOCK)]);
}

function tar(...members) {
  return Buffer.concat([...members, Buffer.alloc(2 * TAR_BLOCK)]);
}

function pax(key, value) {
  const record = ` ${key}=${value}\n`;
  const bytes = Buffer.byteLength(record);
  let length = bytes + 1;
  while (bytes + String(length).length !== length) length = bytes + String(length).length;
  return `${length}${record}`;
}

function vendorFixture(bytes, options) {
  const entry = { path: VENDOR_PATH, mode: '100644', bytes };
  const approval = { path: entry.path, sha256: createHash('sha256').update(bytes).digest('hex') };
  return { entry, approval, policy: pol({ approvedVendorArchives: [approval], ...options }) };
}

function archiveReport({ ok = true, findings = [], coverageGaps = [], approvedArchives = [] } = {}) {
  return { ok, findings, coverageGaps, approvedExclusions: [], approvedArchives };
}

function archiveBlock(id, path = VENDOR_PATH, line = 0) {
  return { severity: 'block', id, path, line };
}

// Supply only Git blob reads and a policy file to main: no commits or working-tree writes are needed.
function assertSnapshot(t, entry, policy, { report, exitCode, readBlob = true } = {}) {
  const tree = ['ls-tree', '-rz', '-l', 'HEAD'];
  const blob = ['cat-file', 'blob', 'a'.repeat(40)];
  const git = t.mock.method(childProcess, 'execFileSync', (command, args, options) => {
    assert.equal(command, 'git');
    assert.equal(options.cwd, 'fixture-repo');
    if (args[0] === 'ls-tree') return Buffer.from(`${entry.mode} blob ${blob[2]} ${entry.bytes.length}\t${entry.path}\0`);
    return entry.bytes;
  });
  t.mock.method(fs, 'readFileSync', (path, encoding) => {
    assert.equal(path, 'fixture-policy.json');
    assert.equal(encoding, 'utf8');
    return JSON.stringify(policy);
  });
  const stdout = t.mock.method(process.stdout, 'write', () => true);
  const stderr = t.mock.method(process.stderr, 'write', () => true);
  try {
    syncBuiltinESMExports();
    const run = () => main(['--repo', 'fixture-repo', '--policy', 'fixture-policy.json']);
    if (report) assert.equal(run(), exitCode);
    else assert.throws(run, (error) => error instanceof OperationalError && error.message === 'policy-load-failed');
    assert.deepEqual(
      stdout.mock.calls.map((call) => call.arguments),
      report ? [[JSON.stringify(report, null, 2) + '\n']] : [],
    );
    assert.deepEqual(
      stderr.mock.calls.map((call) => call.arguments),
      [],
    );
    assert.deepEqual(
      git.mock.calls.map((call) => call.arguments[1]),
      !report ? [] : readBlob ? [tree, blob] : [tree],
    );
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
}

test('vendor archive policy accepts absence, an empty list, and exact path/hash approvals', () => {
  const approval = { path: VENDOR_PATH, sha256: 'ab'.repeat(32) };
  for (const policy of [pol(), pol({ approvedVendorArchives: [] }), pol({ approvedVendorArchives: [approval] })]) {
    assert.equal(validatePolicy(policy), policy);
  }
});

test('vendor archive policy rejects invalid list shapes, entries, paths, hashes, and duplicates', () => {
  const approval = { path: VENDOR_PATH, sha256: 'ab'.repeat(32) };
  const paths = [
    null,
    123,
    '/vendor/archive.tgz',
    'other/vendor/archive.tgz',
    'vendors/archive.tgz',
    'vendor/archive.tar.gz',
    'vendor/archive.TGZ',
    'vendor/../archive.tgz',
    'vendor/./archive.tgz',
    'vendor//archive.tgz',
    'vendor/archive.tgz/',
    'vendor/dir\\archive.tgz',
    'vendor/dir:archive.tgz',
    'vendor/arc\0hive.tgz',
  ];
  const hashes = [null, 123, 'a'.repeat(63), 'A'.repeat(64), 'z'.repeat(64), `${approval.sha256}\n`];
  for (const approvals of [
    undefined,
    null,
    false,
    0,
    {},
    VENDOR_PATH,
    [null],
    [VENDOR_PATH],
    [[VENDOR_PATH, approval.sha256]],
    [{ path: VENDOR_PATH }],
    [{ sha256: approval.sha256 }],
    [{ ...approval, extra: true }],
    [approval, approval],
    ...paths.map((path) => [{ ...approval, path }]),
    ...hashes.map((sha256) => [{ ...approval, sha256 }]),
  ]) {
    assert.throws(() => validatePolicy(pol({ approvedVendorArchives: approvals })), TypeError, JSON.stringify(approvals));
  }
});

test('main reports policy-load-failed before reading Git or printing a report for invalid archive approvals', (t) => {
  const { entry } = vendorFixture(gzipSync(tar()));
  assertSnapshot(t, entry, pol({ approvedVendorArchives: null }));
});

test('maxArchiveTextBytes accepts nonnegative integers only', (t) => {
  const { entry } = vendorFixture(gzipSync(tar()));
  for (const maxArchiveTextBytes of [undefined, null, false, '2', -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, {}, []]) {
    assert.throws(() => validatePolicy(pol({ maxArchiveTextBytes })), TypeError);
  }
  assertSnapshot(t, entry, pol({ maxArchiveTextBytes: -1 }));
  for (const maxArchiveTextBytes of [0, 2097152]) {
    const policy = pol({ maxArchiveTextBytes });
    assert.equal(validatePolicy(policy), policy);
  }
});

test('a clean approved archive is loaded above maxTextBytes, scans regular files and directories, and exits zero', (t) => {
  const { entry, approval, policy } = vendorFixture(
    gzipSync(
      tar(
        tarMember('package/', '', { type: '5' }),
        tarMember('file.txt', 'ok', { prefix: 'package' }),
        tarMember('package/gnu.txt', 'ok', { type: '\0', gnu: true }),
        tarMember('GlobalHead', pax('comment', 'not content\u202e'), { type: 'g' }),
        tarMember('PaxHead', pax('path', 'package/metadata.txt'), { type: 'x' }),
        tarMember('fallback.txt', 'ok'),
      ),
    ),
    { maxTextBytes: 2 },
  );
  const report = archiveReport({ approvedArchives: [{ ...approval, entryCount: 4 }] });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 0 });
});

test('approved archive text gets format alerts and bidi blocks at the full tar entry path', (t) => {
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('text.md', 'a\u200db\nc\u202ed\n', { prefix: 'package' }))));
  const path = `${VENDOR_PATH}!package/text.md`;
  const report = archiveReport({
    ok: false,
    findings: [{ severity: 'alert', id: 'cf-format', path, line: 1 }, archiveBlock('bidi-control', path, 2)],
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });
});

test('archive package.json hooks block despite root exceptions, including under a PAX path', (t) => {
  const hooks = ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack', 'dependencies'];
  const manifest = JSON.stringify({ scripts: Object.fromEntries(hooks.map((hook) => [hook, 'true'])) });
  const { entry, approval, policy } = vendorFixture(
    gzipSync(tar(tarMember('PaxHead', pax('path', 'package/package.json'), { type: 'x' }), tarMember('fallback.txt', manifest))),
    { allowedRootLifecycleHooks: hooks },
  );
  const report = archiveReport({
    ok: false,
    findings: hooks.map(() => archiveBlock('lifecycle-hook', `${VENDOR_PATH}!package/package.json`)),
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });
});

test('unsafe archive paths and member types block', (t) => {
  const entries = [
    ['package/symlink', '2'],
    ['package/hardlink', '1'],
    ['package/character-device', '3'],
    ['package/block-device', '4'],
    ['package/fifo', '6'],
    ['package/other', 'V'],
    ['/absolute.txt', '0'],
    ['package/../traversal.txt', '0'],
    ['C:/absolute.txt', '0'],
  ];
  const { entry, approval, policy } = vendorFixture(
    gzipSync(
      tar(
        ...entries.map(([name, type]) => tarMember(name, '', { type })),
        tarMember('PaxHead', pax('path', '../pax.txt'), { type: 'x' }),
        tarMember('fallback.txt'),
      ),
    ),
  );
  const report = archiveReport({
    ok: false,
    findings: [...entries.map(([name]) => name), '../pax.txt'].map((name) => archiveBlock('archive-unsafe-entry', `${VENDOR_PATH}!${name}`)),
    approvedArchives: [{ ...approval, entryCount: entries.length + 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });
});

test('NUL and invalid UTF-8 in archive files give coverage gaps, including source-looking entries', (t) => {
  const members = [tarMember('package/octet.bin', [0]), tarMember('package/invalid.ts', [0xff])];
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(...members)));
  const report = archiveReport({
    ok: false,
    coverageGaps: ['package/octet.bin', 'package/invalid.ts'].map((name) => ({ path: `${VENDOR_PATH}!${name}`, reason: 'archive-binary' })),
    approvedArchives: [{ ...approval, entryCount: 2 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 2 });
});

test('malformed gzip, tar checksums, sizes, or endings block without throwing', (t) => {
  const valid = tar(tarMember('package/readme.txt', 'ok'));
  const invalidChecksum = Buffer.from(valid);
  invalidChecksum[0] = 0x41;
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-unreadable')] });
  for (const bytes of [
    Buffer.from('not gzip'),
    gzipSync(Buffer.from('not tar')),
    gzipSync(invalidChecksum),
    gzipSync(tar(tarMember('package/invalid-size', '', { sizeField: '00000000008' }))),
    gzipSync(tar(tarMember('package/missing-data', '', { sizeField: '00000010000' }))),
    gzipSync(valid.subarray(0, -TAR_BLOCK)),
    gzipSync(Buffer.concat([valid, Buffer.alloc(TAR_BLOCK, 1)])),
  ]) {
    const { entry, policy } = vendorFixture(bytes);
    assert.deepEqual(analyze([entry], policy), report);
    assertSnapshot(t, entry, policy, { report, exitCode: 1 });
  }
});

test('compressed, decompressed and per-file bounds block without throwing', (t) => {
  const compressed = vendorFixture(gzipSync(tar(tarMember('package/large.txt', Buffer.alloc(4 * MIB, 0x61))), { level: 0 }), { maxTextBytes: 5 * MIB });
  const decompressed = vendorFixture(gzipSync(Buffer.alloc(32 * MIB + TAR_BLOCK)));
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-unreadable')] });
  assert.ok(compressed.entry.bytes.length > 4 * MIB);
  assert.deepEqual(analyze([compressed.entry], compressed.policy), report);
  assertSnapshot(t, compressed.entry, compressed.policy, { report, exitCode: 1, readBlob: false });
  assert.deepEqual(analyze([decompressed.entry], decompressed.policy), report);
  assertSnapshot(t, decompressed.entry, decompressed.policy, { report, exitCode: 1 });

  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('package/large.txt', '123'))), { maxTextBytes: 2 });
  const memberReport = archiveReport({
    ok: false,
    findings: [archiveBlock('archive-unreadable', `${VENDOR_PATH}!package/large.txt`)],
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), memberReport);
  assertSnapshot(t, entry, policy, { report: memberReport, exitCode: 1 });
});

test('archive text limit falls back to maxTextBytes when the optional override is absent', (t) => {
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('package/readme.txt', 'ok'))), { maxTextBytes: 0 });
  const report = archiveReport({
    ok: false,
    findings: [archiveBlock('archive-unreadable', `${VENDOR_PATH}!package/readme.txt`)],
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });
});

test('archive text override scans larger members for bidi without widening the limit for ordinary blobs', (t) => {
  const text = 'ok\u202e';
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('package/readme.txt', text))), {
    maxTextBytes: 2,
    maxArchiveTextBytes: Buffer.byteLength(text),
  });
  const report = archiveReport({
    ok: false,
    findings: [archiveBlock('bidi-control', `${VENDOR_PATH}!package/readme.txt`, 1)],
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });

  const ordinary = src('docs/readme.txt', text);
  const ordinaryReport = archiveReport({ ok: false, coverageGaps: [{ path: ordinary.path, reason: 'large' }] });
  assert.deepEqual(analyze([ordinary], policy), ordinaryReport);
  assertSnapshot(t, ordinary, policy, { report: ordinaryReport, exitCode: 2, readBlob: false });
});

test('archive members over maxArchiveTextBytes block even below maxTextBytes', (t) => {
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('package/readme.txt', 'ok'))), {
    maxTextBytes: 4,
    maxArchiveTextBytes: 0,
  });
  const report = archiveReport({
    ok: false,
    findings: [archiveBlock('archive-unreadable', `${VENDOR_PATH}!package/readme.txt`)],
    approvedArchives: [{ ...approval, entryCount: 1 }],
  });
  assert.deepEqual(analyze([entry], policy), report);
  assertSnapshot(t, entry, policy, { report, exitCode: 1 });
});

test('archive approval requires matching bytes at a non-executable regular file path', (t) => {
  const { entry, policy } = vendorFixture(gzipSync(tar(tarMember('package/readme.txt', 'ok'))));
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-approval-mismatch')] });
  for (const rejected of [
    { ...entry, bytes: gzipSync(tar(tarMember('package/readme.txt', 'different'))) },
    { ...entry, mode: '100755' },
  ]) {
    assert.deepEqual(analyze([rejected], policy), report);
    assertSnapshot(t, rejected, policy, { report, exitCode: 1 });
  }
});

test('absent vendor approvals do not exempt another archive or change binary or large gaps', (t) => {
  const { entry, policy } = vendorFixture(gzipSync(tar(tarMember('package/readme.txt', 'ok'))));
  const other = { ...entry, path: 'vendor/egdev/unapproved.tgz' };
  for (const [candidate, candidatePolicy, reason] of [
    [entry, pol(), 'binary'],
    [other, policy, 'binary'],
    [other, { ...policy, maxTextBytes: 2 }, 'large'],
  ]) {
    const report = archiveReport({ ok: false, coverageGaps: [{ path: candidate.path, reason }] });
    assert.deepEqual(analyze([candidate], candidatePolicy), report);
    assertSnapshot(t, candidate, candidatePolicy, { report, exitCode: 2, readBlob: reason !== 'large' });
  }
  assert.deepEqual(analyze([], policy), archiveReport());
});

test('a 40 MiB member hits the inflation limit even with a 64 MiB text budget', () => {
  const inflated = tar(tarMember('package/a.js', Buffer.alloc(40 * MIB, 0x61)));
  const { entry, policy } = vendorFixture(gzipSync(inflated), { maxArchiveTextBytes: 64 * MIB });
  assert.ok(entry.bytes.length <= 4 * MIB);
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-unreadable')] });
  assert.deepEqual(analyze([entry], policy), report);
});

test('hard links, devices, FIFOs, and GNU long-name and long-link members block', () => {
  const types = ['1', '3', '4', '6', 'L', 'K'];
  const members = types.map((type) => tarMember(`package/type-${type}`, '', { type, gnu: true }));
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(...members)));
  const report = archiveReport({
    ok: false,
    findings: types.map((type) => archiveBlock('archive-unsafe-entry', `${VENDOR_PATH}!package/type-${type}`)),
    approvedArchives: [{ ...approval, entryCount: types.length }],
  });
  assert.deepEqual(analyze([entry], policy), report);
});

test('local and global PAX path overrides block unsafe effective member paths', () => {
  for (const [type, path] of [
    ['x', '../evil'],
    ['g', '/abs'],
  ]) {
    const archive = tar(tarMember('PaxHead', pax('path', path), { type }), tarMember('package/a.js', 'a'));
    const { entry, approval, policy } = vendorFixture(gzipSync(archive));
    const report = archiveReport({
      ok: false,
      findings: [archiveBlock('archive-unsafe-entry', `${VENDOR_PATH}!${path}`)],
      approvedArchives: [{ ...approval, entryCount: 1 }],
    });
    assert.deepEqual(analyze([entry], policy), report);
  }
});

test('tar member size fields reject negative octal and base-256 encodings', () => {
  const base256 = Buffer.alloc(12);
  base256[0] = 0x80;
  base256[11] = 1;
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-unreadable')] });
  for (const sizeField of ['-0000000001\0', base256.toString('latin1')]) {
    const { entry, policy } = vendorFixture(gzipSync(tar(tarMember('package/a.js', 'a', { sizeField }))));
    assert.deepEqual(analyze([entry], policy), report);
  }
});

test('only maxArchiveTextBytes governs a 2000-byte archive member', () => {
  const { entry, approval, policy } = vendorFixture(gzipSync(tar(tarMember('package/a.js', 'a'.repeat(2000)))), {
    maxTextBytes: 1000,
    maxArchiveTextBytes: 4000,
  });
  const approvedArchives = [{ ...approval, entryCount: 1 }];
  assert.deepEqual(analyze([entry], policy), archiveReport({ approvedArchives }));
  const swapped = { ...policy, maxTextBytes: 4000, maxArchiveTextBytes: 1000 };
  const report = archiveReport({
    ok: false,
    findings: [archiveBlock('archive-unreadable', `${VENDOR_PATH}!package/a.js`)],
    approvedArchives,
  });
  assert.deepEqual(analyze([entry], swapped), report);
});

test('Git mode 100664 blocks even when the path and archive bytes match', () => {
  const { entry, policy } = vendorFixture(gzipSync(tar(tarMember('package/a.js', 'a'))));
  const report = archiveReport({ ok: false, findings: [archiveBlock('archive-approval-mismatch')] });
  assert.deepEqual(analyze([{ ...entry, mode: '100664' }], policy), report);
});

test('archive approval rejects a near-vendor path, uppercase extension, and Symbol keys', () => {
  const { approval } = vendorFixture(gzipSync(tar()));
  const invalid = [
    { ...approval, path: 'vendorx/x.tgz' },
    { ...approval, path: 'vendor/x.TGZ' },
    { ...approval, [Symbol('extra')]: true },
  ];
  for (const candidate of invalid) {
    assert.throws(() => validatePolicy(pol({ approvedVendorArchives: [candidate] })), /policy:/);
  }
});
