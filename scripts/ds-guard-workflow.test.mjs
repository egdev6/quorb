import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const refs = (workflow) => [...workflow.matchAll(/^ {8}uses: (actions\/(?:checkout|setup-node)@[a-f0-9]{40})(?: # .*)?$/gm)].map((match) => match[1]);

test('design system guard runs doctor with Node 24 and only read access on PRs and pushes to main', () => {
  const workflow = read('.github/workflows/ds-guard.yml');
  const linux = read('.github/workflows/linux-pr-ci.yml');
  const [checkout, setupNode] = refs(linux);
  assert.match(checkout, /^actions\/checkout@/);
  assert.match(setupNode, /^actions\/setup-node@/);
  assert.deepEqual(refs(workflow), [checkout, setupNode]);
  assert.doesNotMatch(workflow, /\bsecrets\b|pull_request_target|continue-on-error/);

  const parts = workflow.split('    steps:\n');
  assert.equal(parts.length, 2);
  assert.equal(
    parts[0],
    `name: Design system guard

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ds-guard-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  doctor:
    name: Design system guard (doctor)
    runs-on: ubuntu-22.04
    timeout-minutes: 10
`,
  );
  assert.ok(parts[1].startsWith('      - name: '));
  const steps = parts[1]
    .split('      - name: ')
    .slice(1)
    .map((step) => step.trimEnd().replace(/^( {8}uses: \S+) # .*$/gm, '$1'));
  assert.deepEqual(steps, [
    `Checkout\n        uses: ${checkout}\n        with:\n          persist-credentials: false`,
    `Node 24\n        uses: ${setupNode}\n        with:\n          node-version: 24\n          package-manager-cache: false`,
    'Install locked frontend dependencies\n        run: npm ci',
    'Check design system guard\n        run: npm run ds:doctor -- --fail-on-pending',
  ]);
});

test('npm test includes both design system contracts', () => {
  const pkg = JSON.parse(read('package.json'));
  for (const name of ['ds-guard-workflow', 'ds-adoption-report']) {
    assert.ok(pkg.scripts.test.split(' ').includes(`scripts/${name}.test.mjs`));
  }
});
