import { desktopResponses } from './fixtures/app.mjs';
import { FREEZE_CSS, installCaptureScripts, settle, withCapturePage } from './harness.mjs';
import { bottom, box, contains, full, rect, right, still } from './scenario-shot.mjs';

const margin = 8;
const desktop = (area, edge) => ({
  area,
  edge,
  viewport: { width: area.width + 2 * margin, height: area.height + 2 * margin },
});

export const contextualWidget = desktop({ width: 420, height: 540 }, 'top');
export const fittedDetail = desktop({ width: 364, height: 510 }, 'left');

const shell = `<!doctype html>
<meta charset="utf-8">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: Canvas; overflow: hidden; }
  #monitor { position: absolute; inset: ${margin}px; overflow: hidden; }
  iframe { position: absolute; left: 0; top: 0; width: 1px; height: 1px; border: 0; }
</style>
<div id="monitor">
  <iframe id="widget" data-capture-window="widget" title="Tira de Quorb" src="/"></iframe>
  <iframe id="detail" data-capture-window="detail" title="Detalle de Quorb" src="/"></iframe>
</div>`;

async function desktopView(context, app, layout, section, h, capture) {
  const { area, edge, viewport } = layout;
  return withCapturePage(context, app.base, section, async (page) => {
    const dpr = await page.evaluate(() => devicePixelRatio);
    await installCaptureScripts(page, { desktop: true, responses: desktopResponses(app.version, area, edge, dpr) });
    const url = `${app.base}/capture-desktop`;
    await page.route(url, (route) => route.fulfill({ contentType: 'text/html', body: shell }));
    await page.goto(url, { waitUntil: 'load' });
    const frames = await Promise.all(['#widget', '#detail'].map(async (selector) => (await page.locator(selector).elementHandle()).contentFrame()));
    for (const frame of frames) await frame.addStyleTag({ content: FREEZE_CSS });
    const [widget, detail] = frames;
    const rec = new h.Rec(page, section);
    const photo = async (id, screen, action, result, strip, panel) => {
      const crop = rect(
        Math.min(strip.x, panel.x) - margin,
        Math.min(strip.y, panel.y) - margin,
        Math.max(right(strip), right(panel)) + margin,
        Math.max(bottom(strip), bottom(panel)) + margin,
      );
      h.assert.ok(contains(full(viewport), crop), 'Both windows and their margins must fit in the shot');
      // Record the composition at its measured size without moving either window.
      await page.locator('body').evaluate((body, crop) => {
        Object.assign(body.style, {
          marginLeft: `${crop.x}px`,
          marginTop: `${crop.y}px`,
          width: `${crop.width}px`,
          height: `${crop.height}px`,
        });
      }, crop);
      await rec.foto(id, still(screen, crop, action, result));
    };
    await capture({ page, widget, detail, photo });
  });
}

export function captureContextualWidget(context, app, h) {
  return desktopView(context, app, contextualWidget, 'widget-in-context', h, async ({ page, widget, detail, photo }) => {
    const toolbar = widget.getByRole('toolbar', { name: 'Quorb' });
    for (const name of ['NaN Builders', 'OpenCode Go', 'Antigravity', 'Claude']) {
      await toolbar.getByRole('button', { name: new RegExp(`^${name} · DEMO`) }).waitFor();
    }
    for (const name of ['Actualizar ahora', 'Ajustes']) await toolbar.getByRole('button', { name, exact: true }).waitFor();

    const orb = toolbar.getByRole('button', { name: /^OpenCode Go · DEMO/ });
    await orb.click();
    await orb.and(widget.locator('[aria-expanded="true"]')).waitFor();
    const dialog = detail.getByRole('dialog', { name: 'Detalle de OpenCode Go · DEMO', exact: true });
    await dialog.waitFor();
    await Promise.all([settle(widget), settle(detail)]);
    await page.mouse.move(contextualWidget.viewport.width - 1, contextualWidget.viewport.height - 1);

    const monitor = await box(page.locator('#monitor'));
    const strip = await box(toolbar);
    const panel = await box(dialog);
    h.assert.ok(contains(monitor, strip) && contains(monitor, panel) && panel.y >= bottom(strip), 'The detail must fit below the strip');
    await photo('widget-orbes-en-contexto', 'widget.orbes', 'Abrir OpenCode Go desde la tira', 'Cuatro orbes y un panel con cuotas ficticias', strip, panel);
  });
}

export function captureFittedDetail(context, app, h) {
  return desktopView(context, app, fittedDetail, 'detail-fitted', h, async ({ page, widget, detail, photo }) => {
    const orb = widget.getByRole('button', { name: /^NaN Builders · DEMO/ });
    const dialog = detail.getByRole('dialog', { name: 'Detalle de NaN Builders · DEMO', exact: true });
    await orb.click();
    await orb.and(widget.locator('[aria-expanded="true"]')).waitFor();
    await dialog.waitFor();
    await Promise.all([settle(widget), settle(detail)]);
    const clearPointer = () => page.mouse.move(fittedDetail.viewport.width - 1, fittedDetail.viewport.height - 1);
    await clearPointer();

    const monitor = await box(page.locator('#monitor'));
    const strip = await box(page.locator('#widget'));
    const availableWidth = right(monitor) - right(strip) - margin;
    const panelBounds = async () => {
      const frame = await box(page.locator('#detail'));
      const panel = await box(dialog);
      h.assert.ok(contains(monitor, strip) && contains(monitor, frame), 'Both windows must fit on the simulated monitor');
      h.assert.ok(frame.x >= right(strip) + margin, 'The detail must not cover the strip');
      h.assert.ok(contains(frame, panel) && contains(panel, await box(dialog.locator('footer'))), 'The panel and its footer must fit');
      return panel;
    };

    const before = await panelBounds();
    h.assert.ok(Math.abs(before.width - availableWidth) < 1, 'The panel must fit to the available width');
    await photo('detalle-panel-ajustado', 'detalle.panel-ajustado', 'Abrir el detalle junto a la tira lateral', 'Panel ajustado al ancho libre', strip, before);

    await dialog.getByRole('heading', { name: 'Historial', exact: true }).click();
    await dialog.getByRole('img', { name: 'Historial de consumo', exact: true }).first().waitFor();
    await page.waitForFunction(
      ({ height, width }) => {
        const bounds = document.getElementById('detail').getBoundingClientRect();
        return bounds.height > height - 1 && bounds.width < width - 1;
      },
      { height: fittedDetail.area.height, width: before.width },
    );
    await clearPointer();
    await settle(detail);
    const after = await panelBounds();
    await photo(
      'detalle-panel-ajustado-historial',
      'detalle.panel-ajustado',
      'Desplegar el historial ficticio',
      'Panel ajustado al alto con el pie visible',
      strip,
      after,
    );
  });
}

export { margin as desktopMargin, shell as desktopShell };
