import { desktopResponses } from './fixtures/app.mjs';
import { installCaptureScripts, settle, withCapturePage } from './harness.mjs';
import { desktopMargin, desktopShell, fittedDetail } from './scenario-desktop.mjs';
import { settingsFixture } from './scenario-settings.mjs';
import { box, contains, right } from './scenario-shot.mjs';
import { LOCALES, VIEWS } from './views.mjs';

const settings = VIEWS.find(({ name }) => name === 'settings-providers');

// Recording actions are keyed by the IDs published in escenarios/manifest.json.
// The manifest supplies the metadata and viewport; the recording harness supplies sleep and assert.
export const grabaciones = {
  async 'web-detalle-al-lado'(S, page, { sleep, assert }) {
    const { area, edge, viewport } = fittedDetail;
    await withCapturePage(
      page.context(),
      S.base,
      'web-detalle-al-lado',
      async (surface) => {
        const dpr = await surface.evaluate(() => devicePixelRatio);
        await installCaptureScripts(surface, { desktop: true, responses: desktopResponses(S.version, area, edge, dpr) });
        const desktopUrl = `${S.base}/capture-desktop`;
        await surface.route(desktopUrl, (route) => route.fulfill({ contentType: 'text/html', body: desktopShell }));
        await surface.goto(desktopUrl, { waitUntil: 'load' });
        const frames = await Promise.all(['#widget', '#detail'].map(async (selector) => (await surface.locator(selector).elementHandle()).contentFrame()));
        const [widget, detail] = frames;
        const clearPointer = () => surface.mouse.move(viewport.width - 1, viewport.height - 1);

        const orb = widget.getByRole('button', { name: /^NaN Builders · DEMO/ });
        const dialog = detail.getByRole('dialog', { name: 'Detalle de NaN Builders · DEMO', exact: true });
        await orb.click();
        await orb.and(widget.locator('[aria-expanded="true"]')).waitFor();
        await dialog.waitFor();
        await Promise.all([settle(widget), settle(detail)]);
        await clearPointer();

        const monitor = await box(surface.locator('#monitor'));
        const strip = await box(surface.locator('#widget'));
        const availableWidth = right(monitor) - right(strip) - desktopMargin;
        const panelBounds = async () => {
          const frame = await box(surface.locator('#detail'));
          const panel = await box(dialog);
          assert.ok(contains(monitor, strip) && contains(monitor, frame), 'Both windows must fit on the simulated monitor');
          assert.ok(frame.x >= right(strip) + desktopMargin, 'The detail must not cover the strip');
          assert.ok(contains(frame, panel) && contains(panel, await box(dialog.locator('footer'))), 'The panel and its footer must fit');
          return panel;
        };

        const before = await panelBounds();
        assert.ok(Math.abs(before.width - availableWidth) < 1, 'The panel must fit to the available width');
        await sleep(2500);

        await dialog.getByRole('heading', { name: 'Historial', exact: true }).click();
        await dialog.getByRole('img', { name: 'Historial de consumo', exact: true }).first().waitFor();
        await surface.waitForFunction(
          ({ height, width }) => {
            const bounds = document.getElementById('detail').getBoundingClientRect();
            return bounds.height > height - 1 && bounds.width < width - 1;
          },
          { height: area.height, width: before.width },
        );
        await clearPointer();
        await settle(detail);
        const after = await panelBounds();
        assert.ok(after.width < before.width, 'The panel must refit after opening History');
        await sleep(1000);
      },
      page,
    );
  },
  async 'web-ajustes-con-sitio'(S, page, { sleep, assert }) {
    const { viewport } = settings;
    const labels = LOCALES.es;
    await withCapturePage(
      page.context(),
      S.base,
      'web-ajustes-con-sitio',
      async (surface) => {
        const dpr = await surface.evaluate(() => devicePixelRatio);
        const data = settingsFixture('es', { label: 'settings', viewport }, S.version, dpr);
        await installCaptureScripts(surface, { label: 'settings', responses: data.responses });
        await surface.goto(S.base, { waitUntil: 'domcontentloaded' });
        const main = surface.getByRole('main');
        await main.getByRole('heading', { level: 1, name: labels.panels.providers[1], exact: true }).waitFor();
        await settle(surface);
        assert.equal(await main.evaluate((element) => element.currentCSSZoom), 1, 'Settings must be at CSS scale 1');
        const nav = surface.getByRole('navigation', { name: labels.settingsNav, exact: true });
        const providers = nav.getByRole('button', { name: /^Proveedores/ });
        await providers.getByText('1', { exact: true }).waitFor();
        const expandedWidth = (await box(nav)).width;
        await sleep(800);

        const collapse = surface.getByRole('button', { name: 'Contraer el menú', exact: true });
        const expand = surface.getByRole('button', { name: 'Expandir el menú', exact: true });
        await collapse.click();
        await expand.waitFor();
        await sleep(1000);

        const clearPointer = () => surface.mouse.move(viewport.width - 1, 0);
        await nav.getByRole('button', { name: 'Atajos', exact: true }).hover();
        const tip = surface.getByRole('tooltip', { name: 'Atajos', exact: true });
        await tip.waitFor({ state: 'visible' });
        await sleep(1200);

        await nav.getByRole('button', { name: 'Apariencia', exact: true }).click();
        await main.getByRole('heading', { level: 1, name: labels.panels.look[1], exact: true }).waitFor();
        await clearPointer();
        await tip.waitFor({ state: 'hidden' });
        await expand.waitFor();
        assert.ok((await box(nav)).width < expandedWidth, 'The sidebar must stay collapsed');
        await settle(surface);
        await sleep(1000);
      },
      page,
    );
  },
};
