import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { checkRelease, createGit, isValidSha, isValidUpdaterPubkey } from './release-check.mjs';
import * as draft from './release-draft.mjs';
import { zipFiles } from './macos-notary-artifact-fixtures.mjs';

const SHA = 'a'.repeat(40);
const REAL_PUBKEY = Buffer.from('untrusted comment: minisign public key ABCDEF\nRWTESTKEY\n').toString('base64');
const NOT_MINISIGN = Buffer.from('this is not a minisign public key at all').toString('base64');

function manifest(version) {
  return {
    'package.json': JSON.stringify({ name: 'quorb', version }),
    'package-lock.json': JSON.stringify({ name: 'quorb', version, lockfileVersion: 3, packages: { '': { version } } }),
    'src-tauri/Cargo.toml': `[package]\nname = "quorb"\nversion = "${version}"\n`,
    'src-tauri/Cargo.lock': `[[package]]\nname = "quorb"\nversion = "${version}"\n`,
    'src-tauri/tauri.conf.json': JSON.stringify({ plugins: { updater: { pubkey: REAL_PUBKEY } } }),
    'docs/releases/v0.1.1.md': '# Quorb 0.1.1\n',
  };
}

function fakeGit(files, { ancestor = true, tag = false } = {}) {
  return { fileAt: (_sha, file) => files[file] ?? null, isAncestor: () => ancestor, tagExists: () => tag };
}

const run = (overrides = {}, opts = {}) => checkRelease({ version: '0.1.1', sourceSha: SHA, git: fakeGit({ ...manifest('0.1.1'), ...overrides }, opts) });

test('acepta una fuente coherente, anclada en origin/main y con notas', () => {
  assert.deepEqual(run(), []);
});

test('rechaza versiones inválidas o con inyección de shell', () => {
  for (const version of ['0.1', '0.1.1; touch pwned', '0.1.1$(id)', '0.1.1\nfoo', '../0.1.1']) {
    const errors = checkRelease({ version, sourceSha: SHA, git: fakeGit(manifest('0.1.1')) });
    assert.ok(
      errors.some((e) => /version inválida/i.test(e)),
      `esperaba error para ${JSON.stringify(version)}`,
    );
  }
});

test('rechaza SHA incompleto, no hexadecimal o alterado', () => {
  assert.equal(isValidSha(SHA), true);
  assert.equal(isValidSha('a'.repeat(39)), false);
  assert.equal(isValidSha('Z'.repeat(40)), false);
  for (const sha of ['a'.repeat(39), 'Z'.repeat(40), `${SHA}; id`, `${SHA}\n`]) {
    const errors = checkRelease({ version: '0.1.1', sourceSha: sha, git: fakeGit(manifest('0.1.1')) });
    assert.ok(
      errors.some((e) => /source_sha/i.test(e)),
      `esperaba error para ${JSON.stringify(sha)}`,
    );
  }
});

test('rechaza una fuente que no es ancestro de origin/main', () => {
  const errors = run({}, { ancestor: false });
  assert.ok(errors.some((e) => /origin\/main/.test(e)));
});

test('rechaza manifiestos cuya versión no coincide con la solicitada', () => {
  for (const file of ['package.json', 'package-lock.json', 'src-tauri/Cargo.toml', 'src-tauri/Cargo.lock']) {
    const errors = run({ [file]: manifest('0.1.1')[file].replaceAll('0.1.1', '0.1.0') });
    assert.ok(
      errors.some((e) => e.includes(file)),
      `esperaba error para ${file}`,
    );
  }
});

test('exige notas de la versión no vacías dentro del commit fuente', () => {
  const errors = run({ 'docs/releases/v0.1.1.md': null });
  assert.ok(errors.some((e) => /docs\/releases\/v0\.1\.1\.md/.test(e)));
  for (const notes of ['', '   \n  ', '\r\n']) {
    const blank = run({ 'docs/releases/v0.1.1.md': notes });
    assert.ok(
      blank.some((e) => /docs\/releases\/v0\.1\.1\.md/.test(e)),
      `esperaba error para notas ${JSON.stringify(notes)}`,
    );
  }
});

test('exige una clave pública de updater minisign real, no placeholder ni basura', () => {
  const bad = [
    'PEGA_AQUI_TU_CLAVE_PUBLICA',
    '  pega_aqui_tu_clave_publica  ',
    'PEGA-AQUI-TU-CLAVE-PUBLICA',
    '',
    '   ',
    NOT_MINISIGN,
    'not-base64!!',
    123,
    null,
  ];
  for (const pubkey of bad) {
    const errors = run({ 'src-tauri/tauri.conf.json': JSON.stringify({ plugins: { updater: { pubkey } } }) });
    assert.ok(
      errors.some((e) => /clave pública/.test(e)),
      `esperaba error para ${JSON.stringify(pubkey)}`,
    );
  }
  assert.equal(isValidUpdaterPubkey(REAL_PUBKEY), true);
});

test('rechaza el tag de la versión si ya existe', () => {
  const errors = run({}, { tag: true });
  assert.ok(errors.some((e) => /tag v0\.1\.1 ya existe/i.test(e)));
});

test('rechaza preestrenos: este flujo solo publica versiones estables', () => {
  const version = '0.1.1-rc.1';
  const errors = checkRelease({ version, sourceSha: SHA, git: fakeGit(manifest(version)) });
  assert.ok(errors.some((e) => /estable/i.test(e)));
});

test('createGit lee ficheros del commit y detecta ancestros reales', (t) => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'quorb-git-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' });
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  fs.writeFileSync(path.join(repo, 'file.txt'), 'contenido\n');
  git('add', 'file.txt');
  git('commit', '-q', '-m', 'uno');
  const head = git('rev-parse', 'HEAD').trim();

  const api = createGit(repo);
  assert.equal(api.fileAt(head, 'file.txt'), 'contenido');
  assert.equal(api.isAncestor(head, 'HEAD'), true);
  assert.equal(api.isAncestor('b'.repeat(40), 'HEAD'), false);
  assert.equal(api.fileAt(head, 'no-existe.txt'), null);
  assert.equal(api.tagExists('v1.0.0'), false);
  git('tag', 'v1.0.0');
  assert.equal(api.tagExists('v1.0.0'), true);
});

// Keep the draft writer's behavioral contract in this npm test entry point.
const repo = 'egdev6/quorb';
const api = `https://api.github.com/repos/${repo}`;
const uploads = `https://uploads.github.com/repos/${repo}/releases/42/assets`;
const version = '0.1.1';
const exe = 'Quorb_0.1.1_x64-setup.exe';
const msi = 'Quorb_0.1.1_x64_en-US.msi';
const deb = 'Quorb_0.1.1_amd64.deb';
const appimage = 'Quorb_0.1.1_amd64.AppImage';
const notes = '# Quorb 0.1.1';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const signature = (key) => Buffer.from(`untrusted comment: signature from tauri secret key\n${key}\n`).toString('base64');
const checksum = (name, bytes) => `${sha256(bytes)}  ${name}\n`;
const windows = {
  [exe]: 'synthetic EXE',
  [`${exe}.sig`]: signature('nsis'),
  [msi]: 'synthetic MSI',
  [`${msi}.sig`]: signature('msi'),
};
const linux = {
  [deb]: 'verified deb',
  [`${deb}.sha256`]: checksum(deb, 'verified deb'),
  [appimage]: 'verified AppImage',
  [`${appimage}.sha256`]: checksum(appimage, 'verified AppImage'),
};
const release = { id: 42, tag_name: `v${version}`, draft: true, prerelease: false, target_commitish: SHA };
const publicUrl = (file) => `https://github.com/${repo}/releases/download/v${version}/${file}`;
const updater = (file) => ({ url: publicUrl(file), signature: windows[`${file}.sig`] });
const invalid = 'Invalid draft publication context';

function draftFixture({ platform = 'windows', files = platform === 'windows' ? windows : linux, existing = [], assetNameToReject = '' } = {}) {
  const env = {
    GITHUB_REF: 'refs/heads/main',
    GITHUB_REPOSITORY: repo,
    GITHUB_REPOSITORY_ID: '88',
    GITHUB_RUN_ID: '321',
    GITHUB_RUN_ATTEMPT: '2',
    GITHUB_SHA: 'b'.repeat(40),
    GH_TOKEN: 'synthetic-token',
    RELEASE_VERSION: version,
    RELEASE_SOURCE_SHA: SHA,
    RELEASE_ARTIFACT_ID: '999',
    RELEASE_ARTIFACT_ATTEMPT: '1',
    DEB_SHA256: sha256(linux[deb]),
    APPIMAGE_SHA256: sha256(linux[appimage]),
    ...(platform === 'linux' ? { RELEASE_ID: '42' } : {}),
  };
  const start = new Date(Date.now() - 10_000).toISOString();
  const archive = zipFiles(files);
  env.RELEASE_ARTIFACT_DIGEST = sha256(archive);
  const run = {
    id: 321,
    run_attempt: 1,
    head_sha: env.GITHUB_SHA,
    head_branch: 'main',
    event: 'workflow_dispatch',
    path: '.github/workflows/release.yml',
    repository: { id: 88, full_name: repo },
    head_repository: { id: 88, full_name: repo },
    run_started_at: start,
  };
  const artifact = {
    id: 999,
    name: `${platform}-release-321-1`,
    digest: `sha256:${sha256(archive)}`,
    size_in_bytes: archive.length,
    expired: false,
    expires_at: '2099-01-01T00:00:00.000Z',
    created_at: start,
    workflow_run: { id: 321, repository_id: 88, head_repository_id: 88, head_sha: run.head_sha, head_branch: 'main' },
  };
  const releases = [...existing];
  const stored = new Map();
  const calls = [];
  const stdout = [];
  const stderr = [];
  const ids = [];
  const state = { hasTag: false, archive, posts: 0 };
  const fetch = async (url, request) => {
    calls.push([url, request]);
    assert.equal(request.headers.Authorization, 'Bearer synthetic-token');
    if (request.method === 'POST') {
      state.posts++;
      if (url === `${api}/releases`) {
        assert.equal(releases.length, 0);
        releases.push({ id: 42, ...JSON.parse(request.body) });
        return Response.json(releases[0], { status: 201 });
      }
      assert.equal(url.split('?')[0], uploads);
      assert.equal(request.redirect, 'error');
      const name = new URL(url).searchParams.get('name');
      assert.equal(stored.has(name), false, 'upload must never overwrite');
      if (name === assetNameToReject) return new Response('untrusted server response', { status: 422 });
      const bytes = Buffer.from(request.body);
      const asset = { id: state.posts + 100, name, size: bytes.length, digest: `sha256:${sha256(bytes)}`, state: 'uploaded' };
      stored.set(name, { asset, bytes });
      return Response.json(asset, { status: 201 });
    }
    assert.ok(request.method === 'GET' || request.method === undefined);
    if (url === `${api}/actions/runs/321/attempts/1`) return Response.json(run);
    if (url === `${api}/actions/runs/321/artifacts?per_page=100&page=1`) return Response.json({ artifacts: [artifact] });
    if (url === `${api}/actions/artifacts/999/zip`) return new Response(state.archive);
    if (url === `${api}/releases?per_page=100&page=1`) return Response.json(releases);
    if (url === `${api}/git/ref/tags/v${version}`)
      return state.hasTag ? Response.json({ object: { type: 'commit', sha: SHA } }) : new Response(null, { status: 404 });
    if (url === `${api}/releases/42/assets?per_page=100&page=1`) return Response.json([...stored.values()].map(({ asset }) => asset));
    assert.fail(`Unexpected release URL: ${url}`);
  };
  const command = (selected = platform) =>
    draft.runDraftCommand({
      platform: selected,
      env,
      fetch,
      git: fakeGit(manifest(version)),
      output: (message) => stdout.push(message),
      error: (message) => stderr.push(message),
      outputReleaseId: (id) => ids.push(id),
    });
  return { env, run, artifact, releases, stored, calls, stdout, stderr, ids, state, command };
}

function expectFailure(f, message, { posts = 0, assets = [] } = {}) {
  assert.deepEqual(f.stdout, []);
  assert.deepEqual(f.stderr, [message]);
  assert.deepEqual(f.ids, []);
  assert.equal(f.state.posts, posts);
  assert.deepEqual([...f.stored.keys()], assets);
}

test('draft CLI rejects invalid input with exit 1 and no stdout', () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./release-draft.mjs', import.meta.url)), 'windows'], {
    env: { GITHUB_REF: 'refs/heads/main', RELEASE_VERSION: 'malformed' },
    encoding: 'utf8',
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, `${invalid}\n`);
});

test('creates exactly one tagless draft for the validated SHA and a Windows-only manifest with both Tauri signatures', async () => {
  const f = draftFixture();
  assert.equal(await f.command(), 0);
  assert.deepEqual(f.stdout, ['Draft v0.1.1 contains verified Windows assets (ID 42).']);
  assert.deepEqual(f.stderr, []);
  assert.deepEqual(f.ids, ['42']);
  assert.deepEqual(f.releases, [{ ...release, name: 'Quorb v0.1.1', body: notes }]);
  assert.deepEqual([...f.stored.keys()], [...Object.keys(windows), 'latest.json']);
  assert.deepEqual(JSON.parse(f.stored.get('latest.json').bytes), {
    version,
    notes,
    platforms: { 'windows-x86_64': updater(msi), 'windows-x86_64-nsis': updater(exe), 'windows-x86_64-msi': updater(msi) },
  });
  for (const [name, bytes] of Object.entries(windows)) assert.equal(f.stored.get(name).bytes.toString(), bytes);
  assert.equal(f.state.posts, 6);
  assert.deepEqual(
    f.calls.filter(([, request]) => request.method === 'POST').map(([url]) => url),
    [`${api}/releases`, ...[...f.stored.keys()].map((name) => `${uploads}?name=${encodeURIComponent(name)}`)],
  );
  assert.equal(await f.command(), 0, 'rerunning reuses the same draft and skips byte-identical assets');
  assert.equal(f.state.posts, 6);
  assert.equal(f.releases.length, 1);
  assert.deepEqual(f.ids, ['42', '42']);
  assert.deepEqual(f.stderr, []);
});

test('does not create or mutate a release when a tag, published release, wrong target, or duplicate draft blocks it', async () => {
  for (const [existing, hasTag, message] of [
    [[], true, 'Release tag v0.1.1 already exists'],
    [[{ ...release, draft: false }], false, 'Release is not the selected draft for this source'],
    [[{ ...release, target_commitish: 'e'.repeat(40) }], false, 'Release is not the selected draft for this source'],
    [[release, { ...release, id: 43 }], false, 'Draft assembly failed; inspect the run and existing release assets'],
  ]) {
    const f = draftFixture({ existing });
    f.state.hasTag = hasTag;
    assert.equal(await f.command(), 1);
    expectFailure(f, message);
    assert.deepEqual(f.releases, existing);
  }
});

test('unauthenticated artifact ID, digest, attempt or ZIP contents cannot reach any draft write', async () => {
  for (const [change, message] of [
    [
      (f) => {
        f.artifact.id++;
      },
      'Release artifact ID or digest mismatch',
    ],
    [
      (f) => {
        f.artifact.digest = `sha256:${'c'.repeat(64)}`;
      },
      'Release artifact ID or digest mismatch',
    ],
    [
      (f) => {
        f.run.run_attempt++;
      },
      'Untrusted release artifact run',
    ],
    [
      (f) => {
        f.state.archive = Buffer.alloc(f.state.archive.length);
      },
      'Draft assembly failed; inspect the run and existing release assets',
    ],
  ]) {
    const f = draftFixture();
    change(f);
    assert.equal(await f.command(), 1);
    expectFailure(f, message);
    assert.deepEqual(f.releases, []);
  }
  const missing = draftFixture({ files: { ...windows, [`${msi}.sig`]: '' } });
  assert.equal(await missing.command(), 1);
  expectFailure(missing, 'Invalid Windows updater signature');
  assert.deepEqual(missing.releases, []);
});

test('attaches exactly the verified Linux pairs to the pinned draft without touching existing Windows assets', async () => {
  const f = draftFixture({ platform: 'linux', existing: [release] });
  const untouched = { asset: { name: exe, id: 77 }, bytes: Buffer.from('existing EXE') };
  f.stored.set(exe, untouched);
  assert.equal(await f.command(), 0);
  assert.deepEqual(f.stdout, ['Draft v0.1.1 contains verified Linux assets (ID 42).']);
  assert.deepEqual(f.stderr, []);
  assert.deepEqual(f.ids, []);
  assert.deepEqual([...f.stored.keys()], [exe, ...Object.keys(linux)]);
  assert.deepEqual(f.stored.get(exe), untouched);
  for (const [name, bytes] of Object.entries(linux)) assert.equal(f.stored.get(name).bytes.toString(), bytes);
  assert.equal(f.state.posts, 4);
  assert.deepEqual(f.releases, [release]);
});

test('refuses changed checksums, a changed draft ID and file-name collisions before any overwrite', async () => {
  const f = draftFixture({ platform: 'linux', files: { ...linux, [deb]: 'tampered' }, existing: [release] });
  assert.equal(await f.command(), 1);
  expectFailure(f, `Linux bundle checksum mismatch: ${deb}`);
  const wrong = draftFixture({ platform: 'linux', existing: [release] });
  wrong.env.RELEASE_ID = '43';
  assert.equal(await wrong.command(), 1);
  expectFailure(wrong, 'Draft identity changed');
  for (const mode of ['windows', 'linux']) {
    const collision = draftFixture({ platform: mode, existing: [release] });
    const name = mode === 'linux' ? appimage : msi;
    const existing = { asset: { name, id: 77, state: 'uploaded', digest: `sha256:${'c'.repeat(64)}` }, bytes: Buffer.from('existing installer') };
    collision.stored.set(name, existing);
    assert.equal(await collision.command(), 1);
    expectFailure(collision, `Release already contains a different asset: ${name}`, { assets: [name] });
    assert.deepEqual(collision.stored.get(name), existing);
    assert.deepEqual(collision.releases, [release]);
  }
});

test('an upload failure is visible and does not delete the draft or any already uploaded asset', async () => {
  const f = draftFixture({ platform: 'linux', existing: [release], assetNameToReject: appimage });
  assert.equal(await f.command(), 1);
  expectFailure(f, `Upload failed for ${appimage}; existing draft assets were left intact`, { posts: 3, assets: [deb, `${deb}.sha256`] });
  assert.deepEqual(f.releases, [release]);
  assert.ok(f.calls.every(([, request]) => !['PATCH', 'PUT', 'DELETE'].includes(request.method)));
});
