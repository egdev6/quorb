import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const refs = (workflow) => [...workflow.matchAll(/^ {8}uses: (actions\/(?:checkout|setup-node)@[a-f0-9]{40})(?: # .*)?$/gm)].map((match) => match[1]);

test('UI screenshots upload read-only PR and main artifacts with exactly the pinned build and capture steps', () => {
  const workflow = read('.github/workflows/ui-screenshots.yml');
  const [checkout, setupNode] = refs(read('.github/workflows/linux-pr-ci.yml'));
  assert.match(checkout, /^actions\/checkout@/);
  assert.match(setupNode, /^actions\/setup-node@/);
  assert.doesNotMatch(workflow, /\bsecrets\b|pull_request_target|continue-on-error/);
  const parts = workflow.split('    steps:\n');
  assert.equal(parts.length, 2);
  assert.equal(
    parts[0],
    `name: UI screenshots

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ui-screenshots-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  screenshots:
    name: Capture UI screenshots
    runs-on: ubuntu-24.04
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
    `Node 22\n        uses: ${setupNode}\n        with:\n          node-version: 22\n          package-manager-cache: false`,
    'Install locked frontend dependencies\n        run: npm ci',
    'Install Chromium headless shell\n        run: npx playwright install --with-deps --only-shell chromium',
    'Build and capture\n        run: npm run ui:screenshots',
    'Upload screenshots\n        uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02\n        with:\n          name: ui-screenshots\n          path: |\n            screenshots/*/*.png\n            screenshots/manifest.json\n          if-no-files-found: error\n          retention-days: 14',
  ]);
});

test('npm test runs both screenshot contracts and the capture script starts from a production build', () => {
  const pkg = JSON.parse(read('package.json'));
  for (const name of ['ui-screenshots', 'ui-screenshots-workflow']) {
    assert.ok(pkg.scripts.test.split(' ').includes(`scripts/${name}.test.mjs`));
  }
  assert.match(pkg.devDependencies.playwright, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.scripts['ui:screenshots'], 'npm run build && node scripts/ui-screenshots/run.mjs');
});
