import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url));
const normalize = (text) => text.replaceAll('\r\n', '\n');
const digest = (text) => createHash('sha256').update(normalize(text)).digest('hex');
// Exact reviewed bytes, including every step, permission, pin and secret. This
// replaces the old inline snapshot, not its strictness: no YAML subset matching.
const reviewed = '590040ab58bf06e508dccbde8dff990c163846eb7774dcf6eead88694b8629d6';
const requiredTests = [
  'macos-release-preflight',
  'macos-release-workflow',
  'macos-notary-checkpoint',
  'macos-notary-submit',
  'macos-notary-artifact',
  'macos-release-resume',
  'macos-release-resume-workflow',
  'macos-release-resume-publish',
];

function contract(draft, active, pkg) {
  assert.deepEqual(active, draft, 'Materialization must be byte-identical');
  assert.equal(digest(draft.toString('utf8')), reviewed, 'Exact unified release workflow contract');
  for (const name of requiredTests) assert.ok(pkg.scripts.test.includes(`scripts/${name}.test.mjs`), name);
  assert.equal(pkg.scripts['app:build:mac'], 'tauri build --config src-tauri/tauri.macos.conf.json');
}
const pkg = () => JSON.parse(read('package.json'));
const draft = () => read('.github/security-drafts/release.yml');

test('unified release retains the prepare/submit gates and is exact, byte-mirrored and fully wired', () => {
  const active = read('.github/workflows/release.yml');
  const text = normalize(active.toString()).split('\n  build-macos:\n')[1]?.split('\n  build-linux:\n')[0];
  assert.ok(text, 'Missing macOS producer in Release');
  assert.match(
    text,
    /needs: preflight\n\s+if: github\.ref == 'refs\/heads\/main' && github\.run_attempt == '1'\n\s+environment: macos-signing\n\s+runs-on: macos-15/,
  );
  assert.match(text, /ref: \$\{\{ github\.sha \}\}\n\s+fetch-depth: 0\n\s+persist-credentials: false/);
  assert.match(text, /ref: \$\{\{ needs\.preflight\.outputs\.source_sha \}\}\n\s+path: source\n\s+persist-credentials: false/);
  assert.doesNotMatch(text, /contents: write|RELEASE_ID:|--wait|stapler staple|gh release|latest\.json|continue-on-error/);
  assert.match(text, /CHECKPOINT_ARTIFACT_ID: \$\{\{ steps\.checkpoint\.outputs\.artifact-id \}\}/);
  assert.match(text, /CHECKPOINT_ARTIFACT_DIGEST: \$\{\{ steps\.checkpoint\.outputs\.artifact-digest \}\}/);
  assert.match(text, /name: macos-notary-checkpoint-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/);
  assert.match(text, /name: macos-notary-receipt-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/);
  assert.equal((text.match(/overwrite: false/g) ?? []).length, 2);
  assert.equal((text.match(/run: node scripts\/macos-notary-submit\.mjs/g) ?? []).length, 1);
  assert.match(text, /Remove private notarization key even on cancellation\n\s+if: always\(\)/);
  assert.ok(text.indexOf('id: checkpoint') < text.indexOf('APPLE_API_KEY_P8:'));
  assert.ok(text.indexOf('macos-notary-checkpoint.mjs build') < text.indexOf('macos-notary-checkpoint.mjs stage'));
  assert.ok(text.indexOf('macos-notary-checkpoint.mjs stage') < text.indexOf('id: checkpoint'));
  const build = text.split('      - name: Build and sign')[1].split('      - name: Verify')[0];
  assert.doesNotMatch(build, /APPLE_API|APPLE_ID|APPLE_PASSWORD|APPLE_TEAM_ID/);
  contract(draft(), active, pkg());
});

test('the former macOS producer has no standalone dispatch, signing or permission to write', () => {
  const retired = read('.github/workflows/macos-release.yml');
  assert.deepEqual(retired, read('.github/security-drafts/macos-release.yml'));
  assert.equal(digest(retired.toString()), '5d39657f26bde33979a6c0292a86e1b59cce5b8063b10cde0d5db087e67d13f7');
  assert.match(normalize(retired.toString()), /\non:\n  workflow_call:\n/);
  assert.match(normalize(retired.toString()), /\npermissions: \{\}\n/);
  assert.doesNotMatch(retired.toString(), /workflow_dispatch|environment:|contents: write|secrets\.|uses:|macos-notary-submit|gh release/);
});

test('exact workflow contract is CRLF-safe but never accepts mismatched materialization', () => {
  const lf = normalize(draft().toString());
  for (const text of [lf, lf.replaceAll('\n', '\r\n')]) contract(Buffer.from(text), Buffer.from(text), pkg());
  assert.throws(() => contract(Buffer.from(lf), Buffer.from(lf.replaceAll('\n', '\r\n')), pkg()));
});

test('rejects deletion or mutation of every reviewed line, step order, pins and wiring', () => {
  const text = normalize(draft().toString());
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    for (const change of [lines.filter((_, i) => i !== index).join('\n'), lines.map((value, i) => (i === index ? `${value} # mutation` : value)).join('\n')]) {
      assert.throws(() => contract(Buffer.from(change), Buffer.from(change), pkg()), undefined, line);
    }
  }
  const reversed = Buffer.from([...lines].reverse().join('\n'));
  assert.throws(() => contract(reversed, reversed, pkg()));
  for (const name of requiredTests) {
    const changed = pkg();
    changed.scripts.test = changed.scripts.test.replace(`scripts/${name}.test.mjs`, '');
    assert.throws(() => contract(draft(), draft(), changed));
  }
});
