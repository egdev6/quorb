// @vitest-environment jsdom
// Corte visible de i18n para «Proveedores» (#66): textos en SSR y controles
// interactivos por su interfaz pública en el DOM.
import { act, createRef, type ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { assert, describe, expect, it, vi } from 'vitest';
import type { Account, AppConfig, Locale, UsageReport } from './lib/types';
import type { WindowManagerInfo } from './lib/wm-detect';
import {
  AccountsBar,
  AutostartNotice,
  AutostartSwitch,
  CliMissing,
  DesktopSessionNotice,
  HealthStepView,
  ProviderDrawerHead,
  ProvidersCard,
  SettingsFoot,
  SettingsHeadTitles,
  SettingsNav,
  healthSummary,
  type Health,
} from './Settings';

const noop = () => {};

/** Comprueba que todos los textos están (y, en en, que no queda español). */
const expectAll = (html: string, texts: string[], label: string) => {
  for (const text of texts) expect(html, `falta «${text}» en ${label}`).toContain(text);
};
const expectNone = (html: string, texts: string[], label: string) => {
  for (const text of texts) expect(html, `sobra «${text}» en ${label}`).not.toContain(text);
};

// Config mínima: solo lo que leen `providerState`/`mainState` y la lista.
const enabledOnly = (...ids: string[]) => {
  const on = (id: string) => ({ enabled: ids.includes(id), username: 'egdev6' });
  return {
    refreshMinutes: 5,
    sessionEnv: 'host',
    wslDistro: '',
    claude: on('claude'),
    codex: on('codex'),
    gemini: on('gemini'),
    grok: on('grok'),
    cursor: on('cursor'),
    copilot: on('copilot'),
    nan: on('nan'),
    openrouter: on('openrouter'),
    minimax: on('minimax'),
    anthropicApi: on('anthropic_api'),
    openaiApi: on('openai_api'),
    nineRouter: on('nine_router'),
    zai: on('zai'),
    opencodeGo: on('opencode_go'),
    antigravity: on('antigravity'),
    accounts: [{ id: 'claude:b', provider: 'claude', label: 'Cuenta 2', enabled: true }],
  } as unknown as AppConfig;
};

// claude: activo con 1 cuenta extra · copilot: activo sin token (falta conectar) · resto desactivados.
const cfg = enabledOnly('claude', 'copilot');

const providerList = (locale: Locale, overrides?: Partial<ComponentProps<typeof ProvidersCard>>) => (
  <ProvidersCard
    locale={locale}
    cfg={cfg}
    secrets={{}}
    tab="claude"
    drawerOpen
    onSelectTab={noop}
    onRefreshMinutes={noop}
    onSessionEnv={noop}
    onWslDistro={noop}
    platform="windows"
    {...overrides}
  />
);
const card = (...args: Parameters<typeof providerList>) => renderToStaticMarkup(providerList(...args));

const descriptions: [es: string, en: string][] = [
  ['Pro / Max · sesión de 5 h, semanal y por modelo', 'Pro / Max · 5 h session, weekly and per-model'],
  ['Plus / Pro · sesión y semanal de Codex', 'Plus / Pro · Codex session and weekly'],
  ['Sesión de los CLIs', 'CLI session host'],
  ['Cuota diaria por modelo', 'Daily quota per model'],
  ['Uso del plan en el ciclo y on-demand', 'Plan usage in the cycle and on-demand'],
  ['SuperGrok · uso semanal de créditos del CLI', 'SuperGrok · weekly CLI credit usage'],
  ['Peticiones premium del mes', 'Premium requests of the month'],
  ['Cuota del plan M/Token y saldo de pago por uso', 'M/Token plan quota and pay-as-you-go balance'],
  ['Cuota del plan y tokens por día', 'Plan quota and tokens per day'],
  ['Saldo y gasto por clave', 'Balance and spend per key'],
  ['Gasto del mes con clave de admin', 'Month spend with an admin key'],
  ['Pasarela local · uso y gasto agregados', 'Local gateway · aggregated usage and spend'],
  ['GLM Coding Plan · cuotas de 5 h, semanales y web tools', 'GLM Coding Plan · 5 h, weekly quotas and web tools'],
  ['Go / Go Plus · cuotas de 5 h, semanal y ciclo de facturación', 'Go / Go Plus · 5 h, weekly and billing-cycle quotas'],
  ['Cuota del agente por modelo · IDE abierto', 'Per-model agent quota · open IDE'],
];

describe('Providers list: tab descriptions and badges (SSR, i18n)', () => {
  it('renders the Spanish literals copied verbatim from the current code', () => {
    const html = card('es');
    expectAll(
      html,
      descriptions.map(([es]) => es),
      'es',
    );
    expectAll(html, ['ChatGPT y Codex', 'Claude', 'GitHub Copilot', 'NaN Builders', '9Router', 'z.ai'], 'es');
    expectAll(html, ['Activo', 'Falta conectar', 'Desactivado', 'Conectar', 'Configurar', ' · 2 cuentas'], 'es');
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const html = card('en');
    expectAll(
      html,
      descriptions.map(([, en]) => en),
      'en',
    );
    // «ChatGPT y Codex» es el único nombre con una conjunción española; el resto son marcas.
    expectAll(html, ['ChatGPT and Codex', 'Claude', 'GitHub Copilot', 'NaN Builders', '9Router', 'z.ai'], 'en');
    expectAll(html, ['Active', 'Needs connecting', 'Disabled', 'Connect', 'Set up', ' · 2 accounts'], 'en');
    expectNone(
      html,
      [...descriptions.map(([es]) => es), 'ChatGPT y Codex', 'Activo', 'Falta conectar', 'Desactivado', 'Conectar', 'Configurar', 'cuentas'],
      'en',
    );
  });
});

describe('ProvidersCard: session-environment selector is Windows-only (PR #248)', () => {
  it.each([
    ['es', 'Proveedores', 'Sesión de los CLIs', 'Cerrar la configuración'],
    ['en', 'Providers', 'CLI session host', 'Close the configuration'],
  ] as const)('opens the named session listbox by keyboard on Windows (%s)', async (locale, title, label, closeName) => {
    const closeRef = createRef<HTMLButtonElement>();
    const onClose = vi.fn();
    const onSelectTab = vi.fn();
    const onSessionEnv = vi.fn();
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    // jsdom does not implement scrolling, which Select uses to focus the selected option.
    Element.prototype.scrollIntoView ??= noop;
    const key = (el: HTMLElement, value: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
    try {
      act(() => {
        root.render(
          <>
            {providerList(locale, { onSelectTab, onSessionEnv })}
            <ProviderDrawerHead locale={locale} tab="claude" state="warn" closeRef={closeRef} onClose={onClose} />
          </>,
        );
      });
      const region = container.querySelector(`section[aria-label="${title}"]`);
      assert(region, 'providers region');
      expect(region.querySelector('h2')?.textContent).toBe(title);
      const current = region.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"][aria-expanded="true"]');
      assert(current, 'open provider card');
      expect(current.getAttribute('aria-current')).toBe('true');
      expect(current.textContent).toContain('Claude');
      act(() => current.click());
      expect(onSelectTab).toHaveBeenCalledExactlyOnceWith('claude');
      const close = closeRef.current;
      assert(close, 'drawer close ref');
      expect(close.getAttribute('aria-label') ?? close.textContent).toBe(closeName);
      close.focus();
      expect(document.activeElement).toBe(close);
      act(() => close.click());
      expect(onClose).toHaveBeenCalledOnce();

      const trigger = region.querySelector<HTMLButtonElement>('[role="combobox"]');
      assert(trigger, 'Windows session control');
      expect(trigger.labels?.[0]?.textContent).toBe(label);
      expect(trigger.textContent).toBe('Windows');
      trigger.focus();
      await act(async () => {
        key(trigger, 'Enter');
      });
      const options = [...document.querySelectorAll<HTMLElement>('[role="listbox"] [role="option"]')];
      expect(options.map((option) => option.textContent?.trim())).toEqual(['Windows', 'WSL']);
      expect(onSessionEnv).not.toHaveBeenCalled();
      await act(async () => {
        key(options[1], 'Enter');
      });
      expect(onSessionEnv).toHaveBeenCalledExactlyOnceWith('wsl');
      expect(document.activeElement).toBe(trigger);
    } finally {
      act(() => root.unmount());
      container.remove();
      vi.unstubAllGlobals();
    }
  });

  it('does NOT offer WSL on macOS or Linux (the widget would show wsl.exe errors)', () => {
    for (const platform of ['macos', 'linux'] as const) {
      const html = card('es', { platform });
      expect(html, `windows-only: ${platform}`).not.toContain('Sesión de los CLIs');
      expect(html, `windows-only: ${platform}`).not.toContain('Distro WSL');
      expect(html, `windows-only: ${platform}`).not.toContain('>WSL<');
    }
  });

  it('warns that WSL without a distro reads the host session (PR #248)', () => {
    const wslCfg = { ...cfg, sessionEnv: 'wsl', wslDistro: '  ' } as AppConfig;
    const empty = renderToStaticMarkup(
      <ProvidersCard
        locale="es"
        cfg={wslCfg}
        secrets={{}}
        tab="claude"
        drawerOpen
        onSelectTab={noop}
        onRefreshMinutes={noop}
        onSessionEnv={noop}
        onWslDistro={noop}
        platform="windows"
      />,
    );
    expect(empty).toContain('Sin distro, WSL no está completo');
    // Con distro escrita, la ayuda normal (sin el aviso).
    const named = renderToStaticMarkup(
      <ProvidersCard
        locale="es"
        cfg={{ ...wslCfg, wslDistro: 'Ubuntu-22.04' } as AppConfig}
        secrets={{}}
        tab="claude"
        drawerOpen
        onSelectTab={noop}
        onRefreshMinutes={noop}
        onSessionEnv={noop}
        onWslDistro={noop}
        platform="windows"
      />,
    );
    expect(named).toContain('Distro donde viven los CLIs');
    expect(named).not.toContain('Sin distro, WSL no está completo');
  });
});

describe('PAGES labels, titles and nav chrome (SSR, i18n)', () => {
  const nav = (locale: Locale, collapsed = false) =>
    renderToStaticMarkup(
      <SettingsNav
        appName="Quorb"
        section="providers"
        locale={locale}
        collapsed={collapsed}
        onSelectSection={noop}
        onCollapsedChange={noop}
        pendingProviders={2}
        shortcutErrors={[]}
        shortcutWarnings={[]}
      />,
    );
  const head = (locale: Locale) => renderToStaticMarkup(<SettingsHeadTitles locale={locale} section="providers" />);

  it('renders the Spanish literals copied verbatim from the current code', () => {
    const html = nav('es') + nav('es', true) + head('es');
    expectAll(
      html,
      [
        'Proveedores',
        'Apariencia',
        'Alertas',
        'Atajos',
        'Actualizaciones',
        'Suscripciones y APIs',
        'Qué se consulta y cómo se conecta cada proveedor.',
        'aria-label="Secciones de ajustes"',
        'Expandir el menú',
      ],
      'es',
    );
    expectAll(nav('es'), ['Contraer el menú'], 'es');
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const html = nav('en') + nav('en', true) + head('en');
    expectAll(
      html,
      [
        'Providers',
        'Appearance',
        'Alerts',
        'Shortcuts',
        'Updates',
        'Subscriptions &amp; APIs',
        'What gets checked and how each provider connects.',
        'aria-label="Settings sections"',
        'Expand the menu',
      ],
      'en',
    );
    expectAll(nav('en'), ['Collapse the menu'], 'en');
    expectNone(html, ['Proveedores', 'Suscripciones y APIs', 'Secciones de ajustes', 'Activos pero sin configurar', 'Expandir el menú', 'Contraer'], 'en');
  });
});

describe('Providers shell: headings, drawer and accounts (SSR, i18n)', () => {
  const drawerHead = (locale: Locale) => renderToStaticMarkup(<ProviderDrawerHead locale={locale} tab="copilot" state="warn" onClose={noop} />);
  const accounts: Account[] = [{ id: 'claude:b', provider: 'claude', label: 'Cuenta 2', enabled: true } as Account];
  const bar = (locale: Locale, tab: 'claude' | 'nine_router') =>
    renderToStaticMarkup(
      <AccountsBar
        locale={locale}
        tab={tab}
        accounts={accounts}
        selectedId={tab}
        onSelect={noop}
        onAdd={noop}
        renderContent={(id) => <div data-panel={id} />}
      />,
    );

  it('renders the Spanish literals copied verbatim from the current code', () => {
    expectAll(
      card('es'),
      [
        'aria-label="Proveedores"',
        'Consultar cada',
        'min',
        'Suscripciones',
        'APIs y créditos',
        'Para cambiar el orden de los anillos, arrástralos en la tira.',
      ],
      'es',
    );
    expectAll(drawerHead('es'), ['Configuración', 'Cerrar la configuración', 'Falta conectar', 'GitHub Copilot'], 'es');
    expectAll(bar('es', 'claude'), ['aria-label="Cuentas"', 'Principal', '+ Añadir cuenta', 'Cuenta 2'], 'es');
    expectAll(bar('es', 'nine_router'), ['Los subproveedores de 9Router se descubren solos desde su historial de uso; no se añaden a mano.'], 'es');
    expect(bar('es', 'nine_router')).not.toContain('Añadir cuenta');
  });

  it('cada pestaña controla su panel: aria-controls apunta a un role=tabpanel con el contenido (quorb#356)', () => {
    const html = bar('es', 'claude');
    const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
    expect(tabs).toHaveLength(2); // Principal + Cuenta 2
    for (const tab of tabs) {
      const controls = tab.match(/aria-controls="([^"]+)"/)?.[1];
      expect(controls, 'pestaña sin aria-controls').toBeTruthy();
      // Existe el panel con ese id y está etiquetado por la pestaña.
      expect(html).toContain(`id="${controls}"`);
      const triggerId = tab.match(/id="([^"]+)"/)?.[1];
      expect(html).toContain(`aria-labelledby="${triggerId}"`);
    }
    // El panel de la pestaña seleccionada (Principal) contiene el contenido renderizado.
    const selected = tabs.find((t) => t.includes('aria-selected="true"'));
    const selectedTrigger = selected?.match(/id="([^"]+)"/)?.[1];
    const panel = html.match(new RegExp(`role="tabpanel"[^>]*aria-labelledby="${selectedTrigger}"[^>]*>([\\s\\S]*?)</div>`));
    expect(panel?.[1]).toContain('data-panel="claude"');
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const html = card('en') + drawerHead('en') + bar('en', 'claude') + bar('en', 'nine_router');
    expectAll(
      card('en'),
      ['aria-label="Providers"', 'Check every', 'min', 'Subscriptions', 'APIs and credits', 'To change the order of the rings, drag them on the strip.'],
      'en',
    );
    expectAll(drawerHead('en'), ['Configuration', 'Close the configuration', 'Needs connecting', 'GitHub Copilot'], 'en');
    expectAll(bar('en', 'claude'), ['aria-label="Accounts"', 'Main', '+ Add account'], 'en');
    expectAll(bar('en', 'nine_router'), ['The 9Router sub-providers are discovered automatically from its usage history; they are not added by hand.'], 'en');
    expectNone(
      html,
      [
        'Proveedores',
        'Consultar cada',
        'Suscripciones',
        'APIs y créditos',
        'arrástralos',
        'Configuración',
        'Cerrar la configuración',
        'Falta conectar',
        'Cuentas',
        'Principal',
        'Añadir cuenta',
        'subproveedores',
      ],
      'en',
    );
  });
});

describe('Save bar, unsaved changes and global notices (SSR, i18n)', () => {
  const foot = (locale: Locale, variant: 'drawer' | 'window', saving = false, dirty = true) =>
    renderToStaticMarkup(<SettingsFoot locale={locale} variant={variant} saved="Guardado ✓" dirty={dirty} saving={saving} onSave={noop} onClose={noop} />);
  const wm = {
    waylandDisplay: null,
    xdgSessionType: 'x11',
    desktopSession: 'gnome',
    xdgCurrentDesktop: null,
    isWayland: true,
    isHyprland: false,
    recommendation: 'texto del backend',
    surfaces: Object.fromEntries(
      ['alwaysOnTop', 'clickThrough', 'trayIcon', 'globalShortcuts', 'autostart', 'notifications', 'transparency', 'windowPositioning'].map((k, i) => [
        k,
        { state: i % 2 ? 'limited' : 'ok', note: 'nota del backend' },
      ]),
    ),
  } as unknown as WindowManagerInfo;

  it('renders the Spanish literals copied verbatim from the current code', () => {
    expectAll(foot('es', 'drawer'), ['q-drawer__foot', 'Listo', 'Guardar cambios', 'Guardado ✓'], 'es');
    expectAll(foot('es', 'window'), ['q-foot', 'Cerrar', 'Guardar cambios'], 'es');
    expectAll(foot('es', 'window', true), ['Guardando…'], 'es');
    expect(foot('es', 'drawer')).not.toContain('Cerrar');
    expect(foot('es', 'window')).not.toContain('Listo');

    const autostartHtml = renderToStaticMarkup(<AutostartSwitch locale="es" checked disabled={false} onChange={noop} />);
    // Header switch: Quorb markup with the DS Switch (no Field, no full-width row).
    expect(autostartHtml).not.toContain('eg-field');
    expect(autostartHtml).not.toContain('w-full');
    // Public interface only: role, aria state, label for -> switch id, and label -> switch order.
    expect(autostartHtml).toContain('role="switch"');
    const labelFor = /<label[^>]*for="([^"]+)"/.exec(autostartHtml)?.[1];
    expect(labelFor).toBeTruthy();
    expect(autostartHtml).toContain(`id="${labelFor}"`);
    expect(autostartHtml.indexOf('Arrancar al iniciar sesión')).toBeLessThan(autostartHtml.indexOf('role="switch"'));
    expect(autostartHtml).toContain('aria-checked="true"');
    const unread = renderToStaticMarkup(<AutostartNotice locale="es" error="fallo" unread busy={false} onRetry={noop} />);
    expectAll(unread, ['No se pudo leer «Arrancar al iniciar sesión»: ', 'fallo', 'Reintentar'], 'es');
    expect(unread.indexOf('fallo')).toBeLessThan(unread.indexOf('No se pudo leer'));
    expect(unread).not.toContain('>Arrancar al iniciar sesión</strong>');
    const readable = renderToStaticMarkup(<AutostartNotice locale="es" error="fallo" unread={false} busy={false} onRetry={noop} />);
    expect(readable).toContain('fallo');
    expect(readable).not.toContain('Reintentar');
    const desktopHtml = renderToStaticMarkup(<DesktopSessionNotice locale="es" wmInfo={wm} />);
    expectAll(
      desktopHtml,
      ['Sesión de escritorio: Wayland', ' · gnome', 'con límites:', 'sin límites conocidos:', 'texto del backend', 'nota del backend'],
      'es',
    );
    expect(desktopHtml).not.toMatch(/<p[\s>]/);
    expect(desktopHtml).not.toMatch(/<ul[\s>]/);
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const unreadEn = renderToStaticMarkup(<AutostartNotice locale="en" error="fallo" unread busy={false} onRetry={noop} />);
    const desktopEn = renderToStaticMarkup(<DesktopSessionNotice locale="en" wmInfo={wm} />);
    const html =
      foot('en', 'drawer') +
      foot('en', 'window') +
      foot('en', 'window', true) +
      renderToStaticMarkup(<AutostartSwitch locale="en" checked disabled={false} onChange={noop} />) +
      unreadEn +
      desktopEn;
    expectAll(foot('en', 'drawer'), ['Done', 'Save changes'], 'en');
    expectAll(foot('en', 'window'), ['Close', 'Save changes'], 'en');
    expectAll(foot('en', 'window', true), ['Saving…'], 'en');
    expect(foot('en', 'drawer')).not.toContain('Close');
    expect(foot('en', 'window')).not.toContain('Done');
    expect(unreadEn.indexOf('fallo')).toBeLessThan(unreadEn.indexOf('Could not read'));
    expect(unreadEn).not.toContain('>Start at login</strong>');
    expect(desktopEn).not.toMatch(/<p[\s>]/);
    expect(desktopEn).not.toMatch(/<ul[\s>]/);
    expectAll(
      html,
      [
        'Start at login',
        'Could not read “Start at login”: ',
        'Retry',
        'Desktop session: Wayland',
        ' · gnome',
        'with limits:',
        'no known limits:',
        'texto del backend',
      ],
      'en',
    );
    expectNone(
      html.replace('texto del backend', '').replace(/nota del backend/g, ''),
      [
        'Listo',
        'Cerrar',
        'Guardar cambios',
        'Guardando',
        'Arrancar al iniciar sesión',
        'No se pudo leer',
        'Reintentar',
        'Sesión de escritorio',
        'con límites',
        'sin límites conocidos',
      ],
      'en',
    );
  });
});

describe('HealthStep, healthSummary and CliMissing (SSR, i18n)', () => {
  const report = (over: Partial<UsageReport>): UsageReport =>
    ({
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      status: 'ok',
      plan: null,
      meters: [],
      spend: null,
      message: null,
      action: null,
      fetchedAt: '2026-01-01T00:00:00Z',
      ...over,
    }) as UsageReport;
  const meter = (percent: number | null) => ({
    id: 'five_hour',
    label: 'Sesión 5 h',
    percent,
    used: null,
    limit: null,
    unit: null,
    resetsAt: null,
    windowSeconds: null,
  });
  const view = (locale: Locale, h: Health, over: { hidden?: boolean; dirty?: boolean; onLogin?: () => void } = {}) =>
    renderToStaticMarkup(
      <HealthStepView
        locale={locale}
        h={h}
        hidden={over.hidden ?? false}
        dirty={over.dirty ?? false}
        busy={false}
        saving={false}
        onRun={noop}
        onSave={noop}
        onLogin={over.onLogin}
      />,
    );
  const done = (r: UsageReport | null): Health => ({ phase: 'done', report: r });

  const states = (locale: Locale) => [
    view(locale, { phase: 'checking' }),
    view(locale, { phase: 'checking' }, { dirty: true }),
    view(locale, { phase: 'failed', error: 'timeout' }),
    view(locale, done(null)),
    view(locale, done(report({ status: 'unconfigured' }))),
    view(locale, done(report({ meters: [meter(80)], plan: 'Max' })), { hidden: true }),
    view(locale, done(report({ status: 'needsLogin', message: 'msg del backend' })), { onLogin: noop }),
    view(locale, done(report({ status: 'warning', message: 'msg del backend' }))),
    view(locale, done(report({ status: 'error', message: 'msg del backend' }))),
  ];

  it('renders the Spanish literals copied verbatim from the current code', () => {
    const html = states('es').join('\n');
    expectAll(
      html,
      [
        'Comprobando la conexión…',
        'Consultando con lo guardado…',
        'Tienes cambios sin guardar: la comprobación usa lo guardado.',
        'Guardar y comprobar',
        'Comprobar ahora',
        'No se pudo comprobar ahora: timeout. Vuelve a intentarlo.',
        'Guarda los cambios para comprobar esta cuenta.',
        'Falta completar un paso',
        'Funciona',
        'Sesión 5 h al 80% · oculta en el widget',
        'Max · Sesión 5 h al 80%',
        'Sin sesión',
        'Iniciar sesión',
        'Atención',
        'No funciona',
        'msg del backend',
      ],
      'es',
    );
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const html = states('en').join('\n');
    expectAll(
      html,
      [
        'Checking the connection…',
        'Checking with what is saved…',
        'You have unsaved changes: the check uses what is saved.',
        'Save and check',
        'Check now',
        'Could not check right now: timeout. Try again.',
        'Save the changes to check this account.',
        'A step is missing',
        'Works',
        'Sesión 5 h at 80% · hidden in the widget',
        'Max · Sesión 5 h at 80%',
        'Signed out',
        'Sign in',
        'Attention',
        'Not working',
        'msg del backend',
      ],
      'en',
    );
    expectNone(
      html,
      [
        'Comprobando',
        'Consultando',
        'Tienes cambios sin guardar',
        'Guardar y comprobar',
        'Comprobar ahora',
        'No se pudo comprobar',
        'Guarda los cambios',
        'Falta completar',
        'Funciona',
        'oculta en el widget',
        'Sin sesión',
        'Iniciar sesión',
        'Atención',
        'No funciona',
      ],
      'en',
    );
  });

  it('healthSummary keeps the Spanish literals in es and translates the fixed parts in en', () => {
    const withSpend = report({ spend: { amount: 12, currency: 'USD', periodLabel: 'Este mes', budget: null } });
    expect(healthSummary(report({ meters: [meter(80)] }))).toBe('Sesión 5 h al 80%');
    expect(healthSummary(report({ meters: [meter(80)], plan: 'Max' }), 'es')).toBe('Max · Sesión 5 h al 80%');
    expect(healthSummary(withSpend, 'es')).toContain('Este mes: ');
    expect(healthSummary(report({ meters: [meter(null)] }), 'es')).toBe('Datos recibidos');
    expect(healthSummary(report({ meters: [meter(80)], plan: 'Max' }), 'en')).toBe('Max · Sesión 5 h at 80%');
    expect(healthSummary(report({ meters: [meter(null)] }), 'en')).toBe('Data received');
  });

  it('healthSummary teaches the name of the plan and the label of the meter it declares', () => {
    // Un informe en créditos: el plan llega como id (`plan.premium`) y el medidor con su
    // id estable más una etiqueta en el idioma del backend. Ninguno de los dos sale crudo:
    // el chequeo de salud pasa por `planLabel` y por `declaredLabel`, como el resto del panel.
    const credits = report({
      plan: 'plan.premium',
      meters: [
        { id: 'allocation', label: 'Asignación del periodo', percent: 2, used: 109.4, limit: 4853, unit: 'credits', resetsAt: null, windowSeconds: null },
      ],
    });
    expect(healthSummary(credits, 'es')).toBe('Premium · Asignación del periodo al 2%');
    expect(healthSummary(credits, 'en')).toBe('Premium · Period allowance at 2%');
    // Un plan que el catálogo no conoce (uno libre, escrito por la persona) se ve tal cual.
    expect(healthSummary(report({ plan: 'plan.desconocido' }), 'es')).toBe('plan.desconocido · Datos recibidos');
  });

  const missing = (locale: Locale, provider: 'claude' | 'codex') => renderToStaticMarkup(<CliMissing provider={provider} locale={locale} />);

  it('CliMissing renders the Spanish literals verbatim and the English texts in en', () => {
    expectAll(
      missing('es', 'codex'),
      [
        'Falta Codex CLI en este equipo.',
        'Quorb inicia sesión con su login oficial. Instálalo desde una terminal (necesita Node.js); Quorb lo detecta solo al terminar.',
        'npm install -g @openai/codex',
        'Copiar',
      ],
      'es',
    );
    expectAll(missing('es', 'claude'), ['Falta Claude Code en este equipo.', 'Instálalo desde PowerShell; Quorb lo detecta solo al terminar.'], 'es');

    const en = missing('en', 'codex') + missing('en', 'claude');
    expectAll(
      missing('en', 'codex'),
      [
        'Codex CLI is missing on this computer.',
        'Quorb signs in with its official login. Install it from a terminal (needs Node.js); Quorb detects it on its own when it finishes.',
        'npm install -g @openai/codex',
        'Copy',
      ],
      'en',
    );
    expectAll(missing('en', 'claude'), ['Claude Code is missing on this computer.', 'Install it from PowerShell;'], 'en');
    expectNone(en, ['Falta', 'en este equipo', 'inicia sesión', 'Instálalo', 'una terminal', 'necesita', 'Copiar', 'solo al terminar'], 'en');
  });
});

// `aria-current` y `aria-expanded` deben seguir la tarjeta seleccionada y el panel
// abierto, no estar fijos (nota 3 de #204, T2c slice 2 C1b).
describe('Provider cards: aria-current and aria-expanded follow the selection (SSR)', () => {
  it.each([
    ['claude', true, 'Claude'],
    ['copilot', true, 'GitHub Copilot'],
    ['claude', false, null],
  ] as const)('tracks the active card (tab: %s, drawer open: %s)', (tab, drawerOpen, name) => {
    const doc = new DOMParser().parseFromString(card('es', { tab, drawerOpen }), 'text/html');
    const buttons = [...doc.querySelectorAll('button[aria-haspopup="dialog"]')];
    const current = buttons.filter((button) => button.getAttribute('aria-current') === 'true');
    expect(buttons.length).toBeGreaterThan(1);
    expect(current.map((button) => button.textContent)).toEqual(name ? [expect.stringContaining(name)] : []);
    for (const button of buttons) {
      const active = String(current.includes(button));
      expect(button.getAttribute('aria-current')).toBe(active);
      expect(button.getAttribute('aria-expanded')).toBe(active);
    }
  });

  // El selector de entorno (host/WSL + distro) SIEMPRE abre el login hacia
  // `wsl.exe` y las sesiones del guest: solo existe en Windows (revisión PR
  // #92). Fuera de Windows no se renderiza la etiqueta ni el campo.
  it('hides the session environment selector outside Windows', () => {
    for (const platform of ['macos', 'linux'] as const) {
      const html = card('es', { platform });
      expect(html).not.toContain('Sesión de los CLIs');
      expect(html).not.toContain('Distro WSL');
      expect(html).not.toContain('sessionEnv');
    }
  });

  it('renders the session environment selector on Windows', () => {
    const html = card('es');
    expect(html).toContain('Sesión de los CLIs');
    // El campo de distro solo aparece en modo WSL (el helper cfg usa host).
    expect(html).not.toContain('Distro WSL');
  });
});

describe('ProvidersCard: session-environment hint sits beside the selector', () => {
  it('keeps the hint described by the selector trigger after moving it out of the Field', () => {
    const host = document.createElement('div');
    host.innerHTML = card('es');
    const hint = 'Host usa las credenciales de Windows; WSL, las de la distro.';
    const trigger = [...host.querySelectorAll('button[aria-describedby]')].find((el) =>
      (el.getAttribute('aria-describedby') ?? '').split(/\s+/).some((id) => host.querySelector(`[id="${id}"]`)?.textContent?.includes(hint)),
    );
    expect(trigger, 'the selector trigger must reference the hint').toBeDefined();
    // Exactly one copy of the hint is rendered (no leftover Field hint below the control).
    expect(host.textContent?.split(hint).length).toBe(2);
  });
});
