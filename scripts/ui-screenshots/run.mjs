import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { buildManifest } from './capture-data.mjs';
import { CAPTURE_USER_AGENT, captureView, errorText } from './harness.mjs';
import { serveDist } from './static-server.mjs';
import { captureDpr, LOCALES, MONITOR, VIEWS } from './views.mjs';

const dist = new URL('../../dist/', import.meta.url);
const output = new URL('../../screenshots/', import.meta.url);
const packageFile = new URL('../../package.json', import.meta.url);

async function capture(browser, url, locale, view, version) {
  const context = await browser.newContext({
    viewport: view.viewport,
    screen: MONITOR,
    deviceScaleFactor: captureDpr(view),
    locale: LOCALES[locale].browser,
    timezoneId: 'UTC',
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    userAgent: CAPTURE_USER_AGENT,
  });
  try {
    const png = await captureView(context, url, locale, view, version, (page) =>
      page.screenshot({ type: 'png', omitBackground: true, animations: 'disabled', caret: 'hide' }),
    );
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
