import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { captureView } from './harness.mjs';
import { captureContextualWidget, captureFittedDetail, contextualWidget, fittedDetail } from './scenario-desktop.mjs';
import { captureSettingsMenu } from './scenario-settings.mjs';
import { box, contains, full, still } from './scenario-shot.mjs';
import { serveDist } from './static-server.mjs';
import { grabaciones } from './scenario-tomas.mjs';
import { LOCALES, VIEWS } from './views.mjs';

const manifest = JSON.parse(await readFile(new URL('../../escenarios/manifest.json', import.meta.url), 'utf8'));

export const viewScreens = {
  main: 'widget.tira',
  detail: 'detalle.historial',
  overlay: 'overlay.confeti',
  locale: 'inicio.idioma',
  'settings-providers': 'ajustes.proveedores',
  'settings-look': 'ajustes.apariencia',
  'settings-alerts': 'ajustes.alertas',
  'settings-shortcuts': 'ajustes.atajos',
  'settings-updates': 'ajustes.actualizaciones',
};

const settings = VIEWS.find(({ name }) => name === 'settings-providers');
export const screenViewports = {
  ...Object.fromEntries(VIEWS.map(({ name, viewport }) => [viewScreens[name], viewport])),
  'widget.orbes': contextualWidget.viewport,
  'detalle.panel-ajustado': fittedDetail.viewport,
  'ajustes.menu-desplegado': settings.viewport,
  'ajustes.menu-plegado': settings.viewport,
};

export async function arrancar({ raiz }) {
  const { version } = JSON.parse(await readFile(resolve(raiz, 'package.json'), 'utf8'));
  const server = await serveDist(resolve(raiz, 'dist'));
  return { base: server.url, version, parar: server.close };
}

async function inContext(app, h, viewport, capture) {
  const context = await h.contexto(app.base, viewport);
  try {
    await capture(context);
  } finally {
    await context.close();
  }
}

async function captureHarnessView(app, h, view) {
  const id = viewScreens[view.name];
  const clip = full(view.viewport);
  for (const locale of Object.keys(LOCALES)) {
    await inContext(app, h, view.viewport, (context) =>
      captureView(context, app.base, locale, view, app.version, async (page) => {
        if (view.name === 'locale') {
          for (const name of ['Español', 'English']) {
            const option = page.getByRole('button', { name, exact: true });
            h.assert.ok(contains(clip, await box(option)), `${name} must fit in the first-run picker`);
          }
        }
        const rec = new h.Rec(page, view.name);
        await rec.foto(`${locale}-${view.name}`, still(id, clip, `Abrir la vista ${view.name}`, `Quorb en ${locale} con datos ficticios`));
      }),
    );
  }
}

export const secciones = {
  ...Object.fromEntries(VIEWS.map((view) => [view.name, (app, h) => captureHarnessView(app, h, view)])),
  'widget-in-context': (app, h) => inContext(app, h, contextualWidget.viewport, (context) => captureContextualWidget(context, app, h)),
  'detail-fitted': (app, h) => inContext(app, h, fittedDetail.viewport, (context) => captureFittedDetail(context, app, h)),
  'settings-menu': (app, h) => inContext(app, h, settings.viewport, (context) => captureSettingsMenu(context, app, settings, h)),
};

export const tomas = Object.fromEntries(Object.entries(grabaciones).map(([id, grabar]) => [id, { ...manifest.tomas[id], grabar }]));
