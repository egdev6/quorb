import { captureProblems } from './capture-data.mjs';
import { CAPTURE_TIME, installDeterminism, RANDOM_SEED } from './determinism.mjs';
import { makeFixture } from './fixtures/app.mjs';
import { installTauriMock } from './tauri-mock.mjs';
import { LOCALES, SETTINGS_PANELS } from './views.mjs';

// Choose the primary desktop UI consistently, including in an external browser context.
export const CAPTURE_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';
export const FREEZE_CSS = '*{animation:none!important;transition:none!important} *::before,*::after{animation:none!important;transition:none!important}';
export const errorText = (error) => (error instanceof Error ? error.message : String(error));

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
    await item.and(page.locator('[aria-current="true"]')).waitFor();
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

export async function settle(surface) {
  await surface.waitForLoadState('networkidle');
  await surface.evaluate(async () => {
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

export async function installCaptureScripts(page, mock, manualFrames = false) {
  await page.addInitScript(installDeterminism, { now: CAPTURE_TIME, seed: RANDOM_SEED, manualFrames });
  await page.addInitScript((userAgent) => Object.defineProperty(navigator, 'userAgent', { value: userAgent, configurable: true }), CAPTURE_USER_AGENT);
  await page.addInitScript(installTauriMock, mock);
}

export async function withCapturePage(context, url, name, capture, existingPage) {
  const page = existingPage ?? (await context.newPage());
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

  let result;
  let renderError;
  try {
    result = await capture(page);
  } catch (error) {
    renderError = errorText(error);
  }

  const surfaces = await Promise.all(
    page.frames().map((frame) =>
      frame.evaluate(() => {
        const root = document.getElementById('root');
        return {
          app: Boolean(globalThis.__quorbScreenshot),
          emptyRoot: !root?.childElementCount && !root?.textContent?.trim(),
          unknownInvokes: globalThis.__quorbScreenshot?.unknownInvokes() ?? [],
        };
      }),
    ),
  );
  const apps = surfaces.filter(({ app }) => app);
  const problems = captureProblems({
    emptyRoot: !apps.length || apps.some(({ emptyRoot }) => emptyRoot),
    unknownInvokes: [...new Set(apps.flatMap(({ unknownInvokes }) => unknownInvokes))],
    pageErrors,
    networkErrors,
    renderError,
  });
  if (problems.length) throw new Error(`${name}:\n  ${problems.join('\n  ')}`);
  return result;
}

export async function captureView(context, url, locale, view, version, take, { fixture = makeFixture, prepare = prepareView } = {}) {
  return withCapturePage(context, url, `${locale}/${view.name}`, async (page) => {
    const scale = await page.evaluate(() => devicePixelRatio);
    const data = fixture(locale, view, version, scale);
    await installCaptureScripts(page, { label: view.label, responses: data.responses }, view.name === 'overlay');
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.addStyleTag({ content: FREEZE_CSS });
    await prepare(page, view, LOCALES[locale], data);
    await settle(page);
    return take(page);
  });
}
