import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const workflow = () => read('.github/workflows/release.yml');
const job = (text, name) => {
  const part = text.split(`\n  ${name}:\n`)[1]?.split(/\n  [\w-]+:\n/)[0];
  assert.ok(part, `Missing Release job: ${name}`);
  return part;
};

test('manual dispatch accepts only the required version and source SHA', () => {
  const text = workflow();
  const trigger = text.split('\non:\n')[1]?.split('\npermissions:\n')[0];
  assert.ok(trigger);
  assert.deepEqual(
    [...trigger.matchAll(/^  ([\w-]+):/gm)].map((m) => m[1]),
    ['workflow_dispatch'],
  );
  assert.deepEqual(
    [...trigger.matchAll(/^      ([\w-]+):/gm)].map((m) => m[1]),
    ['version', 'source_sha'],
  );
  for (const name of ['version', 'source_sha']) {
    assert.match(trigger, new RegExp(`      ${name}:\\n(?:        [^\\n]*\\n)*?        required: true\\n(?:        [^\\n]*\\n)*?        type: string`));
  }
});

test('one trusted main preflight fans out to three read-only builders and only the draft job can write contents', () => {
  const text = workflow();
  assert.match(text, /\npermissions:\n  contents: read\n/);
  assert.deepEqual(
    [...text.split('\njobs:\n')[1].matchAll(/^  ([\w-]+):$/gm)].map((m) => m[1]),
    ['preflight', 'build-windows', 'build-macos', 'build-linux', 'draft'],
  );
  const preflight = job(text, 'preflight');
  const draft = job(text, 'draft');
  assert.match(preflight, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(preflight, /ref: \$\{\{ github\.sha \}\}\n\s+fetch-depth: 0\n\s+persist-credentials: false/);
  assert.match(preflight, /node scripts\/release-check\.mjs/);
  for (const name of ['version', 'source_sha']) assert.match(preflight, new RegExp(`${name}: \\$\\{\\{ steps\\.validate\\.outputs\\.${name} \\}\\}`));
  for (const name of ['build-windows', 'build-macos', 'build-linux']) {
    const builder = job(text, name);
    assert.match(builder, /    needs: preflight\n/);
    assert.match(builder, /if: github\.ref == 'refs\/heads\/main'/);
    assert.match(builder, /ref: \$\{\{ needs\.preflight\.outputs\.source_sha \}\}\n\s+path: source\n\s+persist-credentials: false/);
    assert.doesNotMatch(builder, /contents: write|id-token: write|GH_TOKEN:|GITHUB_TOKEN:/);
  }
  assert.match(draft, /needs: \[preflight, build-windows, build-macos, build-linux\]/);
  assert.match(draft, /always\(\) && github\.ref == 'refs\/heads\/main' && needs\.build-windows\.result == 'success'/);
  assert.match(draft, /permissions:\n      contents: write\n      actions: read\n/);
  assert.match(draft, /ref: \$\{\{ github\.sha \}\}\n\s+fetch-depth: 0\n\s+persist-credentials: false/);
  assert.equal((text.match(/contents: write/g) ?? []).length, 1);
  assert.doesNotMatch(preflight + draft + job(text, 'build-linux'), /\$\{\{\s*secrets\./);
});

test('each action is SHA pinned, and user input never enters run blocks', () => {
  const text = workflow();
  const actions = [...text.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map((m) => m[1]);
  assert.ok(actions.length >= 6);
  for (const action of actions) assert.match(action, /^[^@\s]+@[0-9a-f]{40}$/);
  for (const line of text.split('\n').filter((line) => /\$\{\{\s*inputs\./.test(line))) {
    assert.match(line, /^\s+(RELEASE_VERSION|RELEASE_SOURCE_SHA): \$\{\{ inputs\.(version|source_sha) \}\}$/);
  }
  assert.doesNotMatch(text, /run:[^\n]*\$\{\{\s*inputs\./);
});

test('validated Linux source is built and clean-container verified before same-run attachment', () => {
  const text = workflow();
  const build = job(text, 'build-linux');
  const draft = job(text, 'draft');
  assert.match(build, /runs-on: ubuntu-22\.04/);
  assert.match(build, /ref: \$\{\{ github\.sha \}\}\n\s+persist-credentials: false/);
  assert.match(build, /ref: \$\{\{ needs\.preflight\.outputs\.source_sha \}\}\n\s+path: source/);
  assert.match(build, /working-directory: source\n\s+run: npm ci/);
  assert.match(build, /working-directory: source\n\s+run: npm run app:build/);
  for (const dependency of [
    'pkg-config',
    'libdbus-1-dev',
    'libwebkit2gtk-4.1-dev',
    'libxdo-dev',
    'libssl-dev',
    'libayatana-appindicator3-dev',
    'librsvg2-dev',
    'libsecret-1-dev',
    'libfuse2',
    'xvfb',
    'dbus-x11',
  ])
    assert.ok(build.includes(dependency), dependency);
  assert.match(build, /source\/src-tauri\/target\/release\/bundle\/deb\/Quorb_\$\{RELEASE_VERSION\}_amd64\.deb/);
  assert.match(build, /source\/src-tauri\/target\/release\/bundle\/appimage\/Quorb_\$\{RELEASE_VERSION\}_amd64\.AppImage/);
  assert.match(build, /docker build -t quorb-build-verify \.testcontainer/);
  assert.match(build, /docker run --rm -v "\$BUNDLE_DIR:\/artifacts" --platform linux\/amd64 quorb-build-verify/);
  assert.match(build, /Launch AppImage directly \(FUSE mount path\)/);
  assert.ok(build.indexOf('docker run --rm') < build.indexOf('sha256sum'));
  assert.match(build, /sha256sum "\$deb" > "\$deb\.sha256"/);
  assert.match(build, /sha256sum "\$appimage" > "\$appimage\.sha256"/);
  assert.match(build, /actions\/upload-artifact@[0-9a-f]{40}/);
  assert.match(build, /overwrite: false/);
  assert.match(build, /linux-release-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/);
  assert.match(draft, /id: windows[\s\S]+run: node scripts\/release-draft\.mjs windows/);
  assert.match(
    draft,
    /if: needs\.build-linux\.result == 'success'\n[\s\S]+RELEASE_ID: \$\{\{ steps\.windows\.outputs\.release_id \}\}[\s\S]+run: node scripts\/release-draft\.mjs linux/,
  );
  assert.match(draft, /needs\.build-macos\.result/);
  assert.match(draft, /needs\.build-linux\.result/);
  for (const platform of ['windows', 'linux']) {
    const builder = job(text, `build-${platform}`);
    assert.match(builder, /artifact_id: \$\{\{ steps\.bundles\.outputs\.artifact-id \}\}/);
    assert.match(builder, /artifact_digest: \$\{\{ steps\.bundles\.outputs\.artifact-digest \}\}/);
    assert.match(builder, /artifact_attempt: \$\{\{ github\.run_attempt \}\}/);
    for (const output of ['artifact_id', 'artifact_digest', 'artifact_attempt']) {
      assert.ok(draft.includes(`RELEASE_${output.toUpperCase()}: \${{ needs.build-${platform}.outputs.${output} }}`), output);
    }
  }
  assert.equal((draft.match(/run: node scripts\/release-draft\.mjs /g) ?? []).length, 2);
  assert.doesNotMatch(text, /tauri-apps\/tauri-action|gh release|gh api|git tag|git push|\/git\/refs|--clobber|continue-on-error/);
});

test('Windows tests and Tauri updater signing finish before retaining four installers/signatures without publishing', () => {
  const build = job(workflow(), 'build-windows');
  assert.match(build, /runs-on: windows-latest/);
  assert.match(build, /working-directory: source\n\s+run: npm ci/);
  assert.match(build, /working-directory: source\n\s+run: npm test/);
  assert.match(build, /working-directory: source\/src-tauri\n\s+run: cargo test --locked/);
  assert.match(build, /TAURI_SIGNING_PRIVATE_KEY: \$\{\{ secrets\.TAURI_SIGNING_PRIVATE_KEY \}\}/);
  assert.match(build, /TAURI_SIGNING_PRIVATE_KEY_PASSWORD: \$\{\{ secrets\.TAURI_SIGNING_PRIVATE_KEY_PASSWORD \}\}/);
  assert.match(build, /run: npm run app:release/);
  assert.match(build, /Quorb_\$\{RELEASE_VERSION\}_x64-setup\.exe/);
  assert.match(build, /Quorb_\$\{RELEASE_VERSION\}_x64_en-US\.msi/);
  assert.ok(build.indexOf('cargo test --locked') < build.indexOf('TAURI_SIGNING_PRIVATE_KEY:'));
  assert.ok(build.indexOf('npm run app:release') < build.indexOf('actions/upload-artifact@'));
  assert.match(build, /overwrite: false/);
  const config = JSON.parse(read('src-tauri/tauri.release.conf.json'));
  assert.equal(config.bundle.createUpdaterArtifacts, true);
  assert.equal(JSON.parse(read('package.json')).scripts['app:release'], 'tauri build --config src-tauri/tauri.release.conf.json');
});

test('the former Linux dispatch cannot build or publish a release', () => {
  const text = read('.github/workflows/linux-release.yml');
  assert.match(text, /\non:\n  workflow_call:\n/);
  assert.match(text, /\npermissions: \{\}\n/);
  assert.doesNotMatch(text, /workflow_dispatch|contents: write|secrets\.|uses:|linux-release-attach|gh release|git push/);
});

test('Tauri naming configuration and npm test wiring agree with the release contract', () => {
  const config = JSON.parse(read('src-tauri/tauri.conf.json'));
  assert.equal(config.productName, 'Quorb');
  assert.equal(config.version, '../package.json');
  const pkg = JSON.parse(read('package.json'));
  for (const name of ['linux-release-workflow', 'linux-release-preflight', 'linux-release-attach']) {
    assert.ok(pkg.scripts.test.includes(`scripts/${name}.test.mjs`), name);
  }
});

test('Linux release documentation explains the operator and user caveats', () => {
  const text = read('docs/release-linux.md');
  for (const expression of [
    /workflow_dispatch|Actions/i,
    /\bversion\b/,
    /\bsource_sha\b/,
    /\.deb/,
    /\.AppImage/,
    /\.sha256/,
    /main/,
    /manual/i,
    /latest\.json/,
    /libfuse2/i,
    /desktop/i,
    /recommend/i,
  ])
    assert.match(text, expression);
});

test('job-level env uses only contexts GitHub allows there', () => {
  // GitHub rejects `runner`, `steps`, `job` and `env` in `jobs.<id>.env`; the
  // workflow would fail to load before any job runs.
  const text = workflow();
  const blocks = [...text.matchAll(/\n    env:\n((?: {6}[^\n]*\n)+)/g)];
  assert.ok(blocks.length > 0);
  for (const block of blocks) assert.doesNotMatch(block[1], /\$\{\{\s*(runner|steps|job|env)\./, block[1]);
});
