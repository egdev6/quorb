import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { buildManifest, captureProblems } from './capture-data.mjs';
import { CAPTURE_TIME, installDeterminism, RANDOM_SEED } from './determinism.mjs';
import { makeFixture } from './fixtures/app.mjs';
import { serveDist } from './static-server.mjs';
import { installTauriMock } from './tauri-mock.mjs';
import { LOCALES, MONITOR, SETTINGS_PANELS, VIEWS } from './views.mjs';

const dist = new URL('../../dist/', import.meta.url);
const output = new URL('../../screenshots/', import.meta.url);
const packageFile = new URL('../../package.json', import.meta.url);
const freezeCss = '*{animation:none!important;transition:none!important} *::before,*::after{animation:none!important;transition:none!important}';
// CSS zoom models the native Settings WebView's 85% zoom. Unlike WebView zoom,
// it shrinks the shell's 100vh too, so compensate at the React root child.
const settingsZoomCss = 'html[data-window="settings"]{zoom:0.85} html[data-window="settings"] #root > :first-child{height:calc(100vh / 0.85)}';
// Choose the primary desktop UI consistently even when the runner is on Linux.
const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';
const errorText = (error) => (error instanceof Error ? error.message : String(error));

async function emitWhenListening(page, event, payload) {
  await page.waitForFunction((name) => globalThis.__quorbScreenshot?.hasListener(name), event, { polling: 25 });
  await page.evaluate(({ event, payload }) => globalThis.__quorbScreenshot.emit(event, payload), { event, payload });
}

async function prepareView(page, view, labels, data) {
  if (view.panel) {
    const nav = page.getByRole('navigation', { name: labels.settingsNav, exact: true });
    await nav.waitFor();
    const count = await nav.getByRole('button').count();
    if (count !== SETTINGS_PANELS.length) throw new Error(`Settings has ${count} navigation panels; the capture list has ${SETTINGS_PANELS.length}`);
    const [title, heading] = labels.panels[view.panel];
    const item = nav.getByRole('button', { name: title, exact: true });
    await item.click();
    await item.and(page.locator('[aria-current="page"]')).waitFor();
    await page.getByRole('heading', { level: 1, name: heading, exact: true }).waitFor();
    if (view.panel === 'alerts') await page.getByText(labels.emailStatus, { exact: true }).waitFor();
    if (view.panel === 'updates') {
      // A silent boot check does not publish the up-to-date message.
      await page.getByRole('button', { name: labels.checkUpdates, exact: true }).click();
      await page.getByText(labels.updated).waitFor();
    }
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(0, 0);
    return;
  }

  switch (view.name) {
    case 'main': {
      const toolbar = page.getByRole('toolbar', { name: 'Quorb' });
      for (const report of data.responses.fetch_usage) await toolbar.getByRole('button', { name: new RegExp(`^${report.name}\\b`) }).waitFor();
      await toolbar.getByRole('button', { name: labels.settings, exact: true }).waitFor();
      return;
    }
    case 'detail': {
      await emitWhenListening(page, 'detail-state', data.detail);
      const dialog = page.getByRole('dialog', { name: labels.detail, exact: true });
      await dialog.getByRole('heading', { name: labels.history, exact: true }).click();
      await dialog.getByRole('img', { name: labels.chart, exact: true }).waitFor();
      await page.evaluate(() => document.activeElement?.blur());
      await page.mouse.move(view.viewport.width - 1, view.viewport.height - 1);
      return;
    }
    case 'overlay':
      await emitWhenListening(page, 'play-effect', data.overlay);
      // Playwright's default waitForFunction polling itself uses rAF.
      await page.waitForFunction(() => globalThis.__quorbScreenshotFrames?.hasPending(), undefined, { polling: 25 });
      await page.evaluate(() => globalThis.__quorbScreenshotFrames.advance(22));
      await page.locator('#root canvas').waitFor();
      return;
    case 'locale':
      await page.getByRole('button', { name: 'Español', exact: true }).waitFor();
      await page.getByRole('button', { name: 'English', exact: true }).waitFor();
      return;
    default:
      throw new Error(`No capture scenario for ${view.name}`);
  }
}

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
    const root = document.getElementById('root');
    let previous;
    let unchanged = 0;
    for (let attempt = 0; attempt < 60; attempt++) {
      const current = root?.innerHTML;
      unchanged = current === previous ? unchanged + 1 : 0;
      if (unchanged === 3) return;
      previous = current;
      // Use real timers since overlay rAF is intentionally paused.
      await new Promise((done) => setTimeout(done, 40));
    }
    throw new Error('DOM did not settle');
  });
}

async function capture(browser, url, locale, view, version) {
  const labels = LOCALES[locale];
  const context = await browser.newContext({
    viewport: view.viewport,
    screen: MONITOR,
    // DPR 2 keeps the small windows (strip, detail, picker) legible for review; the full-screen overlay stays at 1.
    deviceScaleFactor: view.viewport.width > 1100 ? 1 : 2,
    locale: labels.browser,
    timezoneId: 'UTC',
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    userAgent,
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const pageErrors = [];
    const networkErrors = [];
    page.on('pageerror', (error) => pageErrors.push(errorText(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') pageErrors.push(`console.error: ${message.text()}`);
    });
    page.on('response', (response) => {
      if (!response.ok()) networkErrors.push(`HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
    });
    await context.route('**/*', (route) => {
      const origin = new URL(route.request().url()).origin;
      if (origin === url) return route.continue();
      networkErrors.push(`Blocked external request to ${origin}`);
      return route.abort();
    });
    await context.routeWebSocket('**/*', (socket) => {
      networkErrors.push(`Blocked WebSocket to ${new URL(socket.url()).origin}`);
      return socket.close();
    });

    const data = makeFixture(locale, view, version);
    await page.addInitScript(installDeterminism, { now: CAPTURE_TIME, seed: RANDOM_SEED, manualFrames: view.name === 'overlay' });
    await page.addInitScript(installTauriMock, { label: view.label, responses: data.responses });

    let png;
    let renderError;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.addStyleTag({ content: view.panel ? `${freezeCss} ${settingsZoomCss}` : freezeCss });
      await prepareView(page, view, labels, data);
      await settle(page);
      png = await page.screenshot({ type: 'png', omitBackground: true, animations: 'disabled', caret: 'hide' });
    } catch (error) {
      renderError = errorText(error);
    }

    const diagnostics = await page.evaluate(() => {
      const root = document.getElementById('root');
      return {
        emptyRoot: !root?.childElementCount && !root?.textContent?.trim(),
        unknownInvokes: globalThis.__quorbScreenshot?.unknownInvokes() ?? [],
      };
    });
    const problems = captureProblems({ ...diagnostics, pageErrors, networkErrors, renderError });
    if (problems.length) throw new Error(`${locale}/${view.name}:\n  ${problems.join('\n  ')}`);
    return { locale, view: view.name, png };
  } finally {
    await context.close();
  }
}

async function main() {
  const { version } = JSON.parse(await readFile(packageFile, 'utf8'));
  const server = await serveDist(dist);
  const captures = [];
  try {
    const browser = await chromium.launch({ headless: true });
    try {
      for (const locale of Object.keys(LOCALES)) {
        for (const view of VIEWS) captures.push(await capture(browser, server.url, locale, view, version));
      }
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }

  // Leave previous output untouched on a render failure.
  const manifest = buildManifest(captures);
  for (const locale of Object.keys(LOCALES)) await mkdir(new URL(`${locale}/`, output), { recursive: true });
  for (const { locale, view, png } of captures) await writeFile(new URL(`${locale}/${view}.png`, output), png);
  await writeFile(new URL('manifest.json', output), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Captured ${captures.length} screenshots in screenshots/ (manifest.json).`);
}

main().catch((error) => {
  console.error(`UI screenshots failed: ${errorText(error)}`);
  process.exitCode = 1;
});
