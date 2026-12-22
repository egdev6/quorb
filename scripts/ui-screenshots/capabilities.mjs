import { readFileSync } from 'node:fs';
import { screenViewports } from './scenarios.mjs';

const usage = 'Usage: node scripts/ui-screenshots/capabilities.mjs <source-sha>';
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const [commit, ...extra] = process.argv.slice(2);

if (commit === '--help' && !extra.length) {
  console.log(usage);
} else if (!commit || !/^[a-f0-9]{7,40}$/i.test(commit) || extra.length) {
  console.error(usage);
  process.exitCode = 2;
} else {
  const { version } = read('../../package.json');
  const { pantallas } = read('../../escenarios/manifest.json');
  const capabilities = Object.entries(pantallas).map(([id, screen]) => ({
    id,
    kind: 'scenario',
    purpose: screen.uso,
    limits: { mode: 'web', viewport: screenViewports[id] },
  }));
  const contract = {
    app: 'Quorb',
    format: 'quorb.capabilities/v1',
    version,
    commit,
    capabilities,
  };
  console.log(JSON.stringify(contract, null, 2));
}
