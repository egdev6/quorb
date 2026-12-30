import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { VIEWS } from './ui-screenshots/views.mjs';

const manifestFile = new URL('../escenarios/manifest.json', import.meta.url);
const contractFile = new URL('../capabilities.json', import.meta.url);
const generator = fileURLToPath(new URL('./ui-screenshots/capabilities.mjs', import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function readManifest() {
  assert.ok(existsSync(manifestFile), 'Quorb must publish escenarios/manifest.json');
  return readJson(manifestFile);
}

const loadScenarios = (manifest) => import(new URL(manifest.escenarios, manifestFile));

test('every screenshot harness view has an executable published section and screen', async () => {
  const manifest = readManifest();
  assert.ok(!Object.hasOwn(manifest, '$schema'), 'The published manifest must not embed a schema URL');
  const module = await loadScenarios(manifest);
  assert.equal(typeof module[manifest.arrancar], 'function');
  assert.deepEqual(Object.keys(module.secciones), manifest.secciones);
  assert.deepEqual(
    Object.keys(module.viewScreens),
    VIEWS.map(({ name }) => name),
  );
  for (const { name, viewport } of VIEWS) {
    const id = module.viewScreens[name];
    assert.equal(typeof module.secciones[name], 'function', name);
    assert.ok(Object.hasOwn(manifest.pantallas, id), name);
    assert.deepEqual(module.screenViewports[id], viewport, name);
  }
  assert.deepEqual(Object.keys(module.screenViewports).sort(), Object.keys(manifest.pantallas).sort());
});

test('still scenarios also publish the contextual widget, fitted detail and both Settings menu states', () => {
  const manifest = readManifest();
  for (const id of [
    'inicio.idioma',
    'widget.orbes',
    'detalle.panel-ajustado',
    'ajustes.menu-desplegado',
    'ajustes.menu-plegado',
    'ajustes.proveedores',
    'ajustes.apariencia',
  ]) {
    assert.ok(Object.hasOwn(manifest.pantallas, id), id);
  }
  assert.equal(manifest.nativo, undefined);
});

test('published tomas pair manifest metadata with executable grabar functions', async () => {
  const manifest = readManifest();
  const module = await loadScenarios(manifest);
  const ids = ['web-detalle-al-lado', 'web-ajustes-con-sitio'];
  const durations = { 'web-detalle-al-lado': 13, 'web-ajustes-con-sitio': 15 };
  assert.deepEqual(Object.keys(manifest.tomas), ids);
  assert.deepEqual(Object.keys(module.tomas), ids);
  for (const id of ids) {
    const entry = manifest.tomas[id];
    assert.equal(typeof entry.descripcion, 'string');
    assert.ok(entry.descripcion.length > 0, id);
    assert.equal(typeof entry.uso, 'string');
    assert.ok(entry.uso.length > 0, id);
    assert.ok(Array.isArray(entry.no_cubierto), id);
    assert.ok(
      entry.no_cubierto.every((item) => typeof item === 'string'),
      id,
    );
    assert.ok(Number.isInteger(entry.duracion_s) && entry.duracion_s >= 1 && entry.duracion_s <= 120, id);
    assert.equal(entry.duracion_s, durations[id]);
    assert.ok(Number.isInteger(entry.viewport?.width) && entry.viewport.width > 0, id);
    assert.ok(Number.isInteger(entry.viewport?.height) && entry.viewport.height > 0, id);
    const { grabar, ...metadata } = module.tomas[id];
    assert.equal(typeof grabar, 'function', id);
    assert.deepEqual(metadata, entry, id);
  }
});

test('the capabilities snapshot matches manifest screen IDs, purposes, viewports and the package version', async () => {
  assert.ok(existsSync(contractFile), 'Quorb must publish capabilities.json');
  const manifest = readManifest();
  const { screenViewports } = await loadScenarios(manifest);
  const contract = readJson(contractFile);
  assert.ok(!Object.hasOwn(contract, '$schema'), 'The published capabilities must not embed a schema URL');
  const { version } = readJson(new URL('../package.json', import.meta.url));
  assert.equal(manifest.version, version);
  assert.equal(contract.version, version);
  assert.equal(contract.format, 'quorb.capabilities/v1');
  assert.match(contract.commit, /^[a-f0-9]{7,40}$/i);
  assert.equal(new Set(contract.capabilities.map(({ kind, id }) => `${kind}:${id}`)).size, contract.capabilities.length);
  assert.deepEqual(
    contract.capabilities.filter(({ kind }) => kind === 'scenario'),
    Object.entries(manifest.pantallas).map(([id, screen]) => ({
      id,
      kind: 'scenario',
      purpose: screen.uso,
      limits: { mode: 'web', viewport: screenViewports[id] },
    })),
  );
  const result = spawnSync(process.execPath, [generator, contract.commit], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout, readFileSync(contractFile, 'utf8'));
});

test('the capability generator rejects an invalid source SHA without emitting a contract', () => {
  const result = spawnSync(process.execPath, [generator, 'not-a-sha'], { encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.equal(result.stderr, 'Usage: node scripts/ui-screenshots/capabilities.mjs <source-sha>\n');
  assert.equal(result.stdout, '');
});

test('the startup hook serves the exported build on loopback and closes it', async (t) => {
  const manifest = readManifest();
  const module = await loadScenarios(manifest);
  const root = await mkdtemp(join(tmpdir(), 'quorb-scenario-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'dist'));
  await writeFile(join(root, 'dist', 'index.html'), '<main>capture fixture</main>');
  await writeFile(join(root, 'package.json'), JSON.stringify({ version: '1.2.3' }));
  const app = await module[manifest.arrancar]({ raiz: root, datos: root });
  try {
    assert.equal(app.version, '1.2.3');
    assert.match(app.base, /^http:\/\/127\.0\.0\.1:\d+$/);
    const response = await fetch(app.base);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), '<main>capture fixture</main>');
  } finally {
    await app.parar();
  }
  await assert.rejects(fetch(app.base));
});

// The regular npm suite needs neither a Chromium download nor a sibling checkout.
// This extra check executes the manifest against the real production frontend.
if (process.env.QUORB_CAPTURE_CHROMIUM) {
  test('published sections render their PNGs against the production frontend', { timeout: 120_000 }, async (t) => {
    const [{ build }, { default: react }, { chromium }] = await Promise.all([import('vite'), import('@vitejs/plugin-react'), import('playwright')]);
    const manifest = readManifest();
    const root = await mkdtemp(join(tmpdir(), 'quorb-scenario-browser-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    await build({
      root: fileURLToPath(new URL('../', import.meta.url)),
      configFile: false,
      envFile: false,
      plugins: [react()],
      logLevel: 'error',
      cacheDir: join(root, 'vite-cache'),
      build: { target: 'chrome120', outDir: join(root, 'dist') },
    });
    await writeFile(join(root, 'package.json'), JSON.stringify({ version: manifest.version }));
    const { arrancar, secciones } = await loadScenarios(manifest);
    const app = await arrancar({ raiz: root, datos: root });
    t.after(() => app.parar());
    const browser = await chromium.launch({ executablePath: process.env.QUORB_CAPTURE_CHROMIUM });
    t.after(() => browser.close());
    const shots = new Map();
    class Rec {
      constructor(page) {
        this.page = page;
      }
      async foto(id, { pantalla, clip }) {
        assert.ok(Object.hasOwn(manifest.pantallas, pantalla), pantalla);
        assert.ok(!shots.has(id), `Duplicate shot ${id}`);
        const png = await this.page.screenshot({ clip, type: 'png', omitBackground: true, animations: 'disabled', caret: 'hide' });
        assert.equal(png.readUInt32BE(16), clip.width * 3);
        assert.equal(png.readUInt32BE(20), clip.height * 3);
        shots.set(id, pantalla);
      }
    }
    const h = {
      assert,
      Rec,
      contexto: (_url, viewport) => browser.newContext({ viewport, deviceScaleFactor: 3, timezoneId: 'UTC', colorScheme: 'dark', serviceWorkers: 'block' }),
    };
    for (const section of manifest.secciones) await t.test(section, () => secciones[section](app, h));
    assert.deepEqual([...new Set(shots.values())].sort(), Object.keys(manifest.pantallas).sort());
    for (const { name } of VIEWS) for (const locale of ['es', 'en']) assert.ok(shots.has(`${locale}-${name}`));
    assert.equal(shots.size, 27);
  });
}
