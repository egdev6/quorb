import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url));
const normalize = (text) => text.replaceAll('\r\n', '\n');
const reviewed = '73074ba571e9877379a4f3549a6aeeb00b5a522962be51a15a352f8bec66cca8';
function contract(draft, active) {
  assert.deepEqual(active, draft);
  assert.equal(createHash('sha256').update(normalize(draft.toString())).digest('hex'), reviewed);
}
const draft = read('.github/security-drafts/macos-release-resume.yml');
const text = normalize(draft.toString());

test('resume gives only draft-aware jobs the permissions they need and keeps an explicit attachment gate', () => {
  assert.match(text, /\npermissions: \{\}\n/);
  assert.match(text, /\nconcurrency:\n  group: release\n  cancel-in-progress: false/);
  const [preflight, resume, publish] = text.split(/\n  (?:preflight|resume|publish):\n/).slice(1);
  assert.match(preflight, /permissions:\n      contents: write\n/);
  assert.doesNotMatch(preflight, /environment:|secrets\.|actions: read/);
  assert.match(preflight, /preflightDraft\(\)/);
  assert.match(preflight, /release_id: \$\{\{ steps\.validate\.outputs\.releaseId \}\}/);
  for (const part of [resume, publish]) {
    assert.match(part, /permissions:\n      contents: write\n      actions: read\n/);
    assert.match(part, /RELEASE_ID: \$\{\{ needs\.preflight\.outputs\.release_id \}\}/);
  }
  for (const part of [preflight, resume, publish]) {
    assert.match(part, /if: github\.ref == 'refs\/heads\/main'/);
    assert.match(part, /ref: \$\{\{ github\.sha \}\}\n\s+fetch-depth: 0\n\s+persist-credentials: false/);
  }
  assert.equal((text.match(/contents: write/g) ?? []).length, 3);
  assert.equal((text.match(/actions: read/g) ?? []).length, 2);
  assert.match(resume, /SOURCE_RUN_ATTEMPT: \$\{\{ inputs\.source_run_attempt \}\}/);
  assert.match(publish, /FINAL_ARTIFACT_ID: \$\{\{ needs\.resume\.outputs\.artifact_id \}\}/);
  assert.match(publish, /FINAL_ARTIFACT_DIGEST: \$\{\{ needs\.resume\.outputs\.artifact_digest \}\}/);
  assert.match(text, /inputs.publish && needs.resume.outputs.outcome == 'accepted'/);
  assert.match(text, /default: false\n        type: boolean/);
  assert.doesNotMatch(text, /download-artifact|APPLE_CERTIFICATE|APPLE_SIGNING_IDENTITY|notarytool submit|npm ci|npm run|--wait|continue-on-error/);
  assert.ok(text.indexOf('macos-release-resume.mjs validate') < text.indexOf('APPLE_API_KEY_P8:'));
  assert.equal((text.match(/environment: macos-signing/g) ?? []).length, 2);
  assert.equal((text.match(/secrets\./g) ?? []).length, 3);
  contract(draft, read('.github/workflows/macos-release-resume.yml'));
});

test('resume contract supports matching CRLF and rejects every line mutation and nonmatching mirrors', () => {
  for (const candidate of [text, text.replaceAll('\n', '\r\n')]) contract(Buffer.from(candidate), Buffer.from(candidate));
  assert.throws(() => contract(Buffer.from(text), Buffer.from(text.replaceAll('\n', '\r\n'))));
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    for (const candidate of [
      lines.filter((_, i) => i !== index).join('\n'),
      lines.map((value, i) => (i === index ? `${value} # mutation` : value)).join('\n'),
    ]) {
      assert.throws(() => contract(Buffer.from(candidate), Buffer.from(candidate)), undefined, line);
    }
  }
  const swapped = Buffer.from([...lines].reverse().join('\n'));
  assert.throws(() => contract(swapped, swapped));
});
