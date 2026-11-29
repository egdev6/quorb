export const LOCALES = {
  es: {
    browser: 'es-ES',
    settings: 'Ajustes',
    settingsNav: 'Secciones de ajustes',
    panels: {
      providers: ['Proveedores', 'Suscripciones y APIs'],
      look: ['Apariencia', 'Apariencia'],
      alerts: ['Alertas', 'Alertas'],
      shortcuts: ['Atajos', 'Atajos'],
      updates: ['Actualizaciones', 'Actualizaciones'],
    },
    emailStatus: 'Solicitud aceptada por Resend',
    checkUpdates: 'Buscar ahora',
    updated: 'estás en la última versión',
    detail: 'Detalle de Claude',
    history: 'Historial',
    chart: 'Historial de consumo',
  },
  en: {
    browser: 'en-US',
    settings: 'Settings',
    settingsNav: 'Settings sections',
    panels: {
      providers: ['Providers', 'Subscriptions & APIs'],
      look: ['Appearance', 'Appearance'],
      alerts: ['Alerts', 'Alerts'],
      shortcuts: ['Shortcuts', 'Shortcuts'],
      updates: ['Updates', 'Updates'],
    },
    emailStatus: 'Request accepted by Resend',
    checkUpdates: 'Check now',
    updated: 'you are on the latest version',
    detail: 'Claude details',
    history: 'History',
    chart: 'Usage history',
  },
};

export const SETTINGS_PANELS = ['providers', 'look', 'alerts', 'shortcuts', 'updates'];
// An open strip is sized from its content. Use a representative fixed box
// for three orbs; overlay fills the mock monitor and detail/locale use their
// native builder sizes. Settings uses its 920px cap on this monitor.
export const MONITOR = { width: 1920, height: 1080 };
// DPR 2 keeps the small windows (strip, detail, picker) legible for review; the full-screen
// overlay stays at 1. The fixture reports the same value as the window scale factor, so the
// app's text-scale compensation sees no Windows text scaling (scale factor == DPR).
export const captureDpr = (view) => (view.viewport.width > 1100 ? 1 : 2);
const SETTINGS = { width: 1040, height: 920 };
export const VIEWS = [
  { name: 'main', label: 'widget', viewport: { width: 256, height: 72 } },
  { name: 'detail', label: 'detail', viewport: { width: 330, height: 260 } },
  { name: 'overlay', label: 'overlay', viewport: MONITOR },
  { name: 'locale', label: 'locale', viewport: { width: 420, height: 240 } },
  ...SETTINGS_PANELS.map((panel) => ({ name: `settings-${panel}`, label: 'settings', viewport: SETTINGS, panel })),
];
