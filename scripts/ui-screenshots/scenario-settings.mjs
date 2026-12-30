import { makeFixture } from './fixtures/app.mjs';
import { captureView, settle } from './harness.mjs';
import { bottom, box, contains, full, rect, right, still } from './scenario-shot.mjs';
import { LOCALES } from './views.mjs';

const section = 'settings-menu';
const providersScreen = 'ajustes.proveedores';
const appearanceScreen = 'ajustes.apariencia';

async function regions(page, h, crop, regions) {
  for (const [name, bounds] of Object.entries(regions)) h.assert.ok(contains(crop, bounds), `${name} must fit in the shot`);
  await page.evaluate((regions) => {
    for (const [name, bounds] of Object.entries(regions)) {
      let marker = document.querySelector(`[data-capture-region="${name}"]`);
      if (!marker) {
        marker = document.createElement('span');
        marker.dataset.captureRegion = name;
        marker.setAttribute('aria-hidden', 'true');
        document.body.append(marker);
      }
      Object.assign(marker.style, {
        position: 'fixed',
        pointerEvents: 'none',
        left: `${bounds.x}px`,
        top: `${bounds.y}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
      });
    }
  }, regions);
  return Object.fromEntries(Object.keys(regions).map((name) => [name, `[data-capture-region="${name}"]`]));
}

export const settingsFixture = (...args) => {
  const data = makeFixture(...args);
  // One enabled API provider reports no configured key; nothing reads the secure store.
  data.responses.secret_status = { resend_api_key: true };
  return data;
};

export function captureSettingsMenu(context, app, view, h) {
  const { viewport } = view;
  const labels = LOCALES.es;
  const top = (end) => ({ x: 0, y: 0, width: viewport.width, height: Math.floor(end) - 4 });
  const capture = async (page) => {
    const nav = page.getByRole('navigation', { name: labels.settingsNav, exact: true });
    const main = page.getByRole('main');
    const providers = nav.getByRole('button', { name: /^Proveedores/ });
    const collapse = page.getByRole('button', { name: 'Contraer el menú', exact: true });
    const expand = page.getByRole('button', { name: 'Expandir el menú', exact: true });
    const count = providers.getByText('1', { exact: true });
    await count.waitFor();
    h.assert.equal(await main.evaluate((element) => element.currentCSSZoom), 1, 'Settings must be captured at CSS scale 1');

    // These are Quorb's two card grids and the visible form, not DS internals.
    const providerRegion = main.getByRole('region', { name: 'Proveedores', exact: true });
    const subscriptions = providerRegion.locator('.q-providers').first();
    const apis = providerRegion.locator('.q-providers').last();
    const request = await box(providerRegion.getByRole('spinbutton'));
    const session = await box(providerRegion.getByRole('combobox'));
    const hint = await box(providerRegion.getByText('Host usa las credenciales de Windows; WSL, las de la distro.', { exact: true }));
    h.assert.equal(request.height, session.height, 'The interval and session controls must have equal height');
    const footer = (await box(page.locator('footer.q-foot'))).y;
    const rec = new h.Rec(page, section);
    const shoot = async (id, screen, clip, action, result, targets) => {
      await rec.foto(id, still(screen, clip, action, result, await regions(page, h, clip, targets), Object.keys(targets)));
    };
    const menuClip = top((await box(subscriptions)).y);
    const navRegion = async () => ({ navegacion: rect(0, 0, right(await box(nav)), bottom(await box(nav)) + 8) });
    await shoot(
      'ajustes-menu-desplegado',
      'ajustes.menu-desplegado',
      menuClip,
      'Abrir Ajustes',
      'Menú con etiquetas y contador de pendientes',
      await navRegion(),
    );

    const lastRow = await subscriptions.getByRole('button').evaluateAll((buttons, footer) => {
      const firstCut = buttons.map((button) => button.getBoundingClientRect()).find(({ bottom }) => bottom > footer);
      return Math.min(firstCut?.top ?? footer, footer);
    }, footer);
    const providerClip = top(lastRow);
    const title = await box(providerRegion.getByRole('heading', { name: 'Proveedores', exact: true }));
    const fields = rect(request.x - 6, title.y - 10, Math.max(right(session), right(hint)) + 4, bottom(hint) + 10);
    await shoot('ajustes-proveedores', providersScreen, providerClip, 'Abrir Proveedores', 'Campos alineados y primeras tarjetas de suscripción', {
      campos: fields,
    });

    await main.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    const apiBounds = await box(apis);
    const apiStart = (await box(subscriptions.getByRole('button').last())).y;
    const apiClip = rect(0, apiStart - 2, viewport.width, bottom(apiBounds) + 2);
    h.assert.ok(contains({ ...full(viewport), height: footer }, apiClip), 'The complete API cards must fit above the footer');
    await shoot('ajustes-proveedores-apis', providersScreen, apiClip, 'Desplazar hasta las APIs', 'Últimas suscripciones y tarjetas de API completas', {
      apis: apiBounds,
    });
    await main.evaluate((element) => {
      element.scrollTop = 0;
    });

    // Automatic collapse at the breakpoint must not change the stored preference.
    await page.setViewportSize({ ...viewport, width: 759 });
    await expand.waitFor();
    await page.setViewportSize({ ...viewport, width: 760 });
    await collapse.waitFor();
    await page.setViewportSize(viewport);
    const expandedWidth = (await box(nav)).width;
    const clearPointer = () => page.mouse.move(viewport.width - 1, 0);
    await collapse.click();
    await expand.waitFor();
    await clearPointer();
    await count.waitFor({ state: 'hidden' });
    h.assert.ok((await box(nav)).width < expandedWidth, 'The sidebar must collapse to an icon rail');
    await shoot('ajustes-menu-plegado', 'ajustes.menu-plegado', menuClip, 'Contraer el menú', 'Menú de iconos con indicador de pendientes', await navRegion());

    await nav.getByRole('button', { name: 'Atajos', exact: true }).hover();
    const tip = page.getByRole('tooltip', { name: 'Atajos', exact: true });
    await tip.waitFor({ state: 'attached' });
    const painted = await page
      .getByText('Atajos', { exact: true })
      .evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect().toJSON()).filter(({ width, height }) => width > 1 && height > 1));
    h.assert.equal(painted.length, 1, 'Only the open tooltip should paint the Atajos label');
    const [tipBounds] = painted;
    const heading = await box(main.getByRole('heading', { level: 1, name: 'Suscripciones y APIs', exact: true }));
    h.assert.ok(contains(menuClip, tipBounds) && tipBounds.y >= bottom(heading), 'The tooltip must fit below the heading');
    await shoot('ajustes-menu-plegado-hover', 'ajustes.menu-plegado', menuClip, 'Pasar el puntero por Atajos', 'Se ve la ayuda del icono Atajos', {
      ayuda: tipBounds,
    });

    await nav.getByRole('button', { name: 'Apariencia', exact: true }).click();
    await main.getByRole('heading', { level: 1, name: 'Apariencia', exact: true }).waitFor();
    await clearPointer();
    await tip.waitFor({ state: 'hidden' });
    await settle(page);
    const cards = main.locator('.q-grid-2--lead > section');
    const [orbs, strip, language] = await Promise.all([0, 1, 2].map((index) => box(cards.nth(index))));
    const appearanceClip = full(viewport);
    for (const bounds of [orbs, strip, language]) {
      h.assert.ok(contains({ ...appearanceClip, height: footer }, bounds), 'Appearance cards must fit above the footer');
    }
    const preview = rect(orbs.x, orbs.y, right(orbs), (await box(cards.first().locator('.q-rows'))).y - 4);
    const stripControls = rect(strip.x, bottom(await box(cards.nth(1).getByRole('heading'))) + 5, right(strip), bottom(language));
    await shoot('ajustes-apariencia', appearanceScreen, appearanceClip, 'Abrir Apariencia con el menú plegado', 'Vista previa, controles de la tira e idioma', {
      anillos: preview,
      tira: stripControls,
    });
  };
  return captureView(context, app.base, 'es', view, app.version, capture, {
    fixture: settingsFixture,
    prepare: (page) => page.getByRole('heading', { level: 1, name: labels.panels.providers[1], exact: true }).waitFor(),
  });
}
