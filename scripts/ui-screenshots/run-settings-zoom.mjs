import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { CAPTURE_USER_AGENT, errorText } from './harness.mjs';
import { captureSettingsZoom, zoomProfiles } from './scenario-settings-zoom.mjs';
import { serveDist } from './static-server.mjs';
import { captureDpr, LOCALES, MONITOR, SETTINGS_PANELS } from './views.mjs';

const output = new URL('../../zoom-evidence/', import.meta.url);
const root = new URL('../../', import.meta.url);

async function capture(browser, url, profile, panel, version) {
  const context = await browser.newContext({
    viewport: profile.viewport,
    screen: MONITOR,
    deviceScaleFactor: captureDpr(profile),
    locale: LOCALES.es.browser,
    timezoneId: 'UTC',
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    userAgent: CAPTURE_USER_AGENT,
  });
  try {
    return await captureSettingsZoom(context, url, profile, panel, version);
  } finally {
    await context.close();
  }
}

function status(result) {
  if (result.error) return 'Error de captura';
  return [result.horizontal.length && 'Recorte', result.vertical.length && 'Inalcanzable'].filter(Boolean).join(' + ') || 'OK';
}

async function writeEvidence(captures) {
  await mkdir(output, { recursive: true });
  const rows = [];
  for (const { profile, panel, result } of captures) {
    const { width, height } = profile.viewport;
    const dimensions = result.dimensions ? `${result.dimensions.scrollHeight}/${result.dimensions.clientHeight}` : '—';
    const stem = `${profile.id}-${panel}`;
    if (!result.error) {
      await writeFile(new URL(`${stem}-top.png`, output), result.top);
      await writeFile(new URL(`${stem}-end.png`, output), result.end);
    }
    const shots = result.error ? [] : [`[inicio](${stem}-top.png)`, `[fin](${stem}-end.png)`];
    if (result.rings) {
      await writeFile(new URL(`${stem}-rings.png`, output), result.rings);
      shots.splice(1, 0, `[anillos](${stem}-rings.png)`);
    }
    rows.push(
      `| ${LOCALES.es.panels[panel][0]} | ${width}×${height} | ${profile.textScale * 100} % | ${status(result)} | ${result.controls ?? '—'} | ${dimensions} | ${shots.join(' · ') || '—'} |`,
    );
  }
  await writeFile(
    new URL('resultados.md', output),
    [
      '# Ajustes al 150 %: comprobaciones automáticas',
      '',
      '| Sección | Ventana (px CSS) | Texto | Resultado | Controles | Alto desplazable / visible (px CSS) | PNG |',
      '| --- | ---: | ---: | --- | ---: | ---: | --- |',
      ...rows,
      '',
    ].join('\n'),
  );
}

async function main() {
  const { version } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
  const scratch = await mkdtemp(join(tmpdir(), 'quorb-settings-zoom-'));
  const captures = [];
  try {
    const dist = join(scratch, 'dist');
    // Build the same Vite app, without touching the default dist/ or screenshots/.
    await build({ root: fileURLToPath(root), configLoader: 'runner', envFile: false, cacheDir: join(scratch, 'cache'), build: { outDir: dist } });
    const server = await serveDist(dist);
    try {
      const browser = await chromium.launch({ headless: true });
      try {
        for (const profile of zoomProfiles) {
          for (const panel of SETTINGS_PANELS) {
            let result;
            try {
              result = await capture(browser, server.url, profile, panel, version);
            } catch (error) {
              result = { error: errorText(error) };
            }
            captures.push({ profile, panel, result });
            const label = `${profile.id}/${panel}`;
            console.log(`${label}: ${status(result)}`);
            if (result.error) console.error(result.error);
            for (const [kind, items] of [
              ['horizontal', result.horizontal],
              ['vertical', result.vertical],
            ]) {
              if (items?.length) console.error(`  ${kind} (${items.length}): ${items.join('; ')}`);
            }
          }
        }
      } finally {
        await browser.close();
      }
    } finally {
      await server.close();
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
  await writeEvidence(captures);
  const failed = captures.filter(({ result }) => status(result) !== 'OK').length;
  console.log(`${captures.length - failed}/${captures.length} Settings zoom checks passed. Evidence: zoom-evidence/resultados.md.`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Settings zoom screenshots failed: ${errorText(error)}`);
  process.exitCode = 1;
});
