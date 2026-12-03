// @vitest-environment jsdom
// Corte visible de i18n para los pasos de conexión por CLI (`CliConnect`) y el
// editor de cuentas adicionales (`AccountEditor`) de Ajustes › Proveedores (#66,
// T2c slice 2 C1a), renderizados en servidor (renderToStaticMarkup, sin DOM
// falso) con los literales exactos: en español tal y como estaban en el código y
// en inglés tras la migración. También cubre `whereKey` de `CLI_INSTALL`: el
// aviso de `CliMissing` se traduce por clave, no comparando un texto español.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CLI_INSTALL, defaultSessionDir } from './lib/accounts';
import type { CodexInstallController } from './lib/codex-install';
import type { Account, AccountProvider, Locale } from './lib/types';
import { AccountEditor, CliConnectView, CliMissing, CliMissingWsl } from './Settings';
import { copilotPlanOptions, nanPlanOptions } from './settings/providers/accounts';

const noop = () => {};

const expectAll = (html: string, texts: string[], label: string) => {
  for (const text of texts) expect(html, `falta «${text}» en ${label}`).toContain(text);
};
const expectNone = (html: string, texts: string[], label: string) => {
  for (const text of texts) expect(html, `sobra «${text}» en ${label}`).not.toContain(text);
};

const health = (locale: Locale, over: { dirty?: boolean } = {}) => ({
  saved: null,
  secretsSig: '',
  dirty: over.dirty ?? false,
  hidden: false,
  saving: false,
  onSave: () => Promise.resolve(true),
  locale,
});

// `CodexInstall` solo se pinta con `codex` y el CLI ausente; aquí no se usa.
const codexInstall = {} as CodexInstallController;

const connect = (
  locale: Locale,
  provider: 'claude' | 'codex' | 'gemini',
  over: {
    cliMissing?: boolean;
    persisted?: boolean;
    extra?: boolean;
    dirty?: boolean;
    connected?: boolean;
    loginError?: string | null;
    sessionEnv?: 'host' | 'wsl';
    wslDistro?: string;
  } = {},
) =>
  renderToStaticMarkup(
    <CliConnectView
      locale={locale}
      id={provider}
      provider={provider}
      loginCommand={provider}
      cliMissing={over.cliMissing ?? false}
      persisted={over.persisted ?? false}
      extra={over.extra ?? false}
      health={health(locale, { dirty: over.dirty })}
      codexInstall={codexInstall}
      onCodexRecheck={noop}
      sessionEnv={over.sessionEnv ?? 'host'}
      wslDistro={over.wslDistro ?? ''}
      connected={over.connected ?? false}
      busy={false}
      loginError={over.loginError ?? null}
      onConnect={noop}
    />,
  );

describe('CliConnect steps (SSR, i18n)', () => {
  const states = (locale: Locale) => ({
    missingClaude: connect(locale, 'claude', { cliMissing: true }),
    claudeDirty: connect(locale, 'claude', { persisted: true, dirty: true }),
    claudeSaved: connect(locale, 'claude', { persisted: true }),
    geminiExtra: connect(locale, 'gemini', { extra: true, persisted: true }),
    geminiConnected: connect(locale, 'gemini', { persisted: true, connected: true, extra: true }),
    failed: connect(locale, 'claude', { persisted: true, loginError: 'boom' }),
  });

  it('renders the Spanish literals copied verbatim from the current code', () => {
    const s = states('es');
    expectAll(
      s.missingClaude,
      [
        '<b>Instala Claude Code</b>',
        'Hace falta para iniciar sesión y para renovarla cuando caduque, aunque ahora funcione.',
        'Falta Claude Code en este equipo.',
        '<b>Inicia sesión</b>',
        'Se abre una terminal con <code>claude</code> (si no te lo pide, escribe <code>/login</code>). El navegador hace el login oficial y el CLI guarda la sesión, que Quorb solo lee.',
        'Guardar e iniciar sesión',
        '<b>Comprobación</b>',
        'Se hace sola en cuanto guardes e inicies sesión.',
      ],
      'es',
    );
    expect(s.claudeDirty).toContain('Guardar e iniciar sesión');
    expectAll(s.claudeSaved, ['>Iniciar sesión</button>', 'Comprobando la conexión…'], 'es');
    expect(s.claudeSaved).not.toContain('Guardar e iniciar sesión');
    expectAll(
      s.geminiExtra,
      [
        '<b>Inicia sesión con la otra cuenta</b>',
        'Se abre una terminal con <code>gemini</code> (elige «Login with Google»). El navegador hace el login oficial y el CLI guarda la sesión, que Quorb solo lee.',
        ' Entra con la cuenta que quieres añadir, no con la principal: si el navegador ya tiene abierta la principal, usa una ventana privada.',
      ],
      'es',
    );
    expectAll(
      s.geminiConnected,
      [
        '<b>Fichero de sesión encontrado</b>',
        'que Quorb solo lee. El fichero existe, pero no confirma que la sesión siga siendo válida: míralo en la comprobación de abajo.',
        '>Volver a abrir el login</button>',
      ],
      'es',
    );
    expectAll(s.failed, ['boom'], 'es');
    expectNone(s.claudeSaved, ['Fichero de sesión encontrado', 'Entra con la cuenta'], 'es');
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const s = states('en');
    expectAll(
      s.missingClaude,
      [
        '<b>Install Claude Code</b>',
        'It is needed to sign in and to renew the session when it expires, even if it works now.',
        'Claude Code is missing on this computer.',
        '<b>Sign in</b>',
        'A terminal opens with <code>claude</code> (if it does not ask, type <code>/login</code>). The browser does the official login and the CLI stores the session, which Quorb only reads.',
        'Save and sign in',
        '<b>Check</b>',
        'It runs on its own as soon as you save and sign in.',
      ],
      'en',
    );
    expect(s.claudeDirty).toContain('Save and sign in');
    expectAll(s.claudeSaved, ['>Sign in</button>', 'Checking the connection…'], 'en');
    expectAll(
      s.geminiExtra,
      [
        '<b>Sign in with the other account</b>',
        'A terminal opens with <code>gemini</code> (choose “Login with Google”).',
        ' Sign in with the account you want to add, not the main one: if the browser already has the main one open, use a private window.',
      ],
      'en',
    );
    expectAll(
      s.geminiConnected,
      [
        '<b>Session file found</b>',
        'which Quorb only reads. The file exists, but it does not confirm the session is still valid: check the verification below.',
        '>Open the login again</button>',
      ],
      'en',
    );
    expectNone(
      Object.values(s).join('\n'),
      [
        'Instala',
        'Hace falta',
        'Inicia sesión',
        'Iniciar sesión',
        'Se abre una terminal',
        'si no te lo pide',
        'elige',
        'Fichero',
        'El fichero existe',
        'Entra con la cuenta',
        'Volver a abrir',
        'Guardar e iniciar',
        'Comprobación',
        'Se hace sola',
        'su CLI',
      ],
      'en',
    );
  });
});

describe('AccountEditor (SSR, i18n)', () => {
  const account = (provider: AccountProvider, over: Partial<Account> = {}): Account =>
    ({
      id: `${provider}:b`,
      provider,
      label: 'Mi cuenta',
      enabled: true,
      configDir: null,
      username: 'egdev6',
      plan: '',
      customAllowance: null,
      monthlyBudgetUsd: null,
      ...over,
    }) as Account;

  const editor = (locale: Locale, a: Account, persisted = false) =>
    renderToStaticMarkup(
      <AccountEditor
        locale={locale}
        account={a}
        visible
        onVisibility={noop}
        persisted={persisted}
        secrets={{}}
        onChange={noop}
        onRemove={noop}
        onSecrets={noop}
        loginCommand="claude"
        cliMissing={false}
        health={health(locale)}
        codexInstall={codexInstall}
        onCodexRecheck={noop}
        sessionEnv="host"
        wslDistro=""
      />,
    );

  const claude = account('claude');
  const dir = defaultSessionDir(claude, null);

  it('renders the Spanish literals copied verbatim from the current code', () => {
    const base = editor('es', claude);
    expectAll(
      base,
      [
        '>Cuenta adicional</p>',
        '>Mi cuenta</h2>',
        'Nombre',
        'Se ve en la tira junto al proveedor.',
        'Mostrar en el widget',
        'aria-label="Cómo conectar esta cuenta"',
        '<b>Ponle nombre</b>',
        'Arriba, para distinguirla de la principal en la tira (por ejemplo, «Trabajo»).',
        '<b>Comprobación</b>',
        'Avanzado · carpeta de sesión',
        'Eliminar esta cuenta',
        'Al guardar se borran también sus claves del almacén seguro del sistema.',
      ],
      'es',
    );
    expectAll(
      base,
      [
        'Cada cuenta guarda su sesión en su propia carpeta, así no toca la principal: el login se abre con <code>CLAUDE_CONFIG_DIR</code> apuntando a ella. Si la comprobación pide renovar la sesión, «Volver a abrir el login» abre de nuevo el CLI.',
        'Carpeta de sesión',
        `Vacío = <code>${dir}</code>. Puedes usar una que ya tengas. Quorb lee <code>.credentials.json</code> dentro de ella.`,
      ],
      'es',
    );
    // Cuenta sin guardar: el paso de comprobación pide guardar; guardada, comprueba.
    expectAll(editor('es', account('openrouter')), ['Guarda la cuenta para comprobar que funciona.', 'Guardar y comprobar'], 'es');
    expect(editor('es', account('openrouter'), true)).not.toContain('Guarda la cuenta para comprobar');

    expectAll(
      editor('es', account('cursor')),
      [
        '<b>Pega el token de esta cuenta</b>',
        'La app de Cursor guarda una sola sesión (la principal). Entra en cursor.com con esta cuenta y copia la cookie WorkosCursorSessionToken.',
        'Token de la cuenta',
      ],
      'es',
    );
    const copilot = editor('es', account('copilot', { plan: 'custom' }));
    expectAll(
      copilot,
      [
        '<b>Usuario y plan de GitHub</b>',
        'Usuario de GitHub',
        'Plan',
        'Peticiones premium incluidas al mes',
        '<b>Token de solo lectura</b>',
        'Token de GitHub de esta cuenta (fine-grained)',
        'Créalo con esta cuenta en <a href=',
        '>GitHub › Fine-grained tokens</a> con el permiso «Plan» (solo lectura).',
      ],
      'es',
    );
    expectAll(
      editor('es', account('nan')),
      [
        '<b>Conecta la cuenta o pega una API key</b>',
        'API key (alternativa)',
        '<b>Plan</b>',
        'La URL base y el resto de ajustes avanzados son los de la cuenta principal.',
      ],
      'es',
    );
    // Las configs guardadas no cambian de `value`: `premium` y `community` siguen siendo
    // los mismos ids. Lo que cambia es el nombre que se ve («GLM Premium» → «Premium»),
    // y se declara en la PR: el plan es el mismo y no se migra nada.
    // En SSR el trigger del Select sale vacío (el portal de Radix no se monta), así que
    // «el plan guardado sigue seleccionado» y «las opciones del listbox» se comprueban
    // con DOM en el bloque «AccountEditor plan Select (DOM)» de abajo.
    expectAll(
      editor('es', account('openrouter')),
      ['<b>API key</b>', 'Puede ser de otra cuenta o de la misma con otro límite. <a href=', '>openrouter.ai › Keys</a>'],
      'es',
    );
    expectAll(editor('es', account('zai')), ['<b>API key</b>', 'Créala en <a href=', '>z.ai › API Keys</a>.'], 'es');
    expectAll(editor('es', account('opencode_go')), ['API key de OpenCode Go', 'Créala en <a href=', '>OpenCode › Console</a>.'], 'es');
    expectAll(
      editor('es', account('anthropic_api')),
      [
        '<b>Admin key de esta organización</b>',
        'Admin key',
        'Cada organización tiene su propia <a href=',
        '>Admin key</a>.',
        '<b>Presupuesto mensual (opcional)</b>',
        'USD al mes',
      ],
      'es',
    );
  });

  it('renders the English texts when the locale is en, with no Spanish left', () => {
    const base = editor('en', claude);
    expectAll(
      base,
      [
        '>Additional account</p>',
        '>Mi cuenta</h2>',
        'Name',
        'Shown on the strip next to the provider.',
        'Show in the widget',
        'aria-label="How to connect this account"',
        '<b>Name it</b>',
        'Above, to tell it apart from the main one on the strip (for example, “Work”).',
        '<b>Check</b>',
        'Advanced · session folder',
        'Remove this account',
        'Saving also deletes its keys from the system secure store.',
        'Each account keeps its session in its own folder, so it does not touch the main one: the login opens with <code>CLAUDE_CONFIG_DIR</code> pointing to it. If the check asks you to renew the session, “Open the login again” opens the CLI again.',
        'Session folder',
        `Empty = <code>${dir}</code>. You can use one you already have. Quorb reads <code>.credentials.json</code> inside it.`,
      ],
      'en',
    );
    const openrouter = editor('en', account('openrouter'));
    expectAll(openrouter, ['Save the account to check that it works.', 'Save and check'], 'en');

    const cursor = editor('en', account('cursor'));
    expectAll(
      cursor,
      [
        '<b>Paste this account token</b>',
        'The Cursor app stores a single session (the main one). Sign in at cursor.com with this account and copy the WorkosCursorSessionToken cookie.',
        'Account token',
      ],
      'en',
    );
    const copilot = editor('en', account('copilot', { plan: 'custom' }));
    expectAll(
      copilot,
      [
        '<b>GitHub user and plan</b>',
        'GitHub username',
        'Plan',
        'Premium requests included per month',
        '<b>Read-only token</b>',
        'GitHub token for this account (fine-grained)',
        'Create it with this account at <a href=',
        '>GitHub › Fine-grained tokens</a> with the “Plan” permission (read-only).',
      ],
      'en',
    );
    const nan = editor('en', account('nan'));
    expectAll(
      nan,
      [
        '<b>Connect the account or paste an API key</b>',
        'API key (alternative)',
        '<b>Plan</b>',
        'The base URL and the other advanced settings are those of the main account.',
      ],
      'en',
    );
    const zai = editor('en', account('zai'));
    expectAll(
      openrouter,
      ['<b>API key</b>', 'It can be from another account or from the same one with a different limit. <a href=', '>openrouter.ai › Keys</a>'],
      'en',
    );
    expectAll(zai, ['<b>API key</b>', 'Create it at <a href=', '>z.ai › API Keys</a>.'], 'en');
    const opencode = editor('en', account('opencode_go'));
    expectAll(opencode, ['OpenCode Go API key', 'Create it at <a href=', '>OpenCode › Console</a>.'], 'en');
    const admin = editor('en', account('anthropic_api'));
    expectAll(
      admin,
      [
        '<b>Admin key for this organization</b>',
        'Each organization has its own <a href=',
        '>Admin key</a>.',
        '<b>Monthly budget (optional)</b>',
        'USD per month',
      ],
      'en',
    );
    // NanConnect y el resto de paneles siguen en español hasta C2 (fuera de este
    // corte): solo se comprueba lo que pinta `AccountEditor` en sí.
    expectNone(
      [base, openrouter, cursor, copilot, nan, zai, opencode, admin].join('\n'),
      [
        'Cuenta adicional',
        'Nombre',
        'Se ve en la tira',
        'Mostrar en el widget',
        'Cómo conectar',
        'Ponle nombre',
        'Trabajo',
        'Comprobación',
        'Guarda la cuenta',
        'Guardar y comprobar',
        'Avanzado',
        'Cada cuenta guarda',
        'Carpeta de sesión',
        'Vacío',
        'Puedes usar',
        'dentro de ella',
        'Eliminar esta cuenta',
        'Al guardar se borran',
        'Pega el token',
        'La app de Cursor',
        'Token de',
        'Usuario',
        'Otra cantidad',
        'Peticiones premium',
        'solo lectura',
        'Créalo',
        'Créala',
        'Conecta la cuenta',
        '(alternativa)',
        'La URL base',
        'Puede ser de otra cuenta',
        'API key de OpenCode',
        'Admin key de esta',
        'Cada organización',
        'Presupuesto mensual',
        'USD al mes',
      ],
      'en',
    );
  });

  it('covers the Select option labels in es and en via the exported options (Radix portal is not in SSR)', () => {
    for (const locale of ['es', 'en'] as const) {
      expect(
        copilotPlanOptions(locale).map((o) => o.label),
        `copilot plan options ${locale}`,
      ).toEqual(
        locale === 'es'
          ? ['Free · 50', 'Pro · 300', 'Pro+ · 1500', 'Business · 300', 'Enterprise · 1000', 'Otra cantidad']
          : ['Free · 50', 'Pro · 300', 'Pro+ · 1500', 'Business · 300', 'Enterprise · 1000', 'Other amount'],
      );
      expect(
        nanPlanOptions().map((o) => o.label),
        'nan plan options',
      ).toEqual(['nan_member', 'Gentle', 'Inference', 'Premium', 'Community']);
      expect(
        nanPlanOptions().map((o) => o.value),
        'nan plan values',
      ).toEqual(['member', 'gentle', 'inference', 'premium', 'community']);
    }
  });
});

// El Select del DS es Radix: en SSR el trigger sale vacío y el portal no se monta, así que
// el plan seleccionado y las opciones del listbox solo se pueden comprobar con DOM real.
describe('AccountEditor plan Select (DOM)', () => {
  const account = (provider: AccountProvider, over: Partial<Account> = {}): Account =>
    ({
      id: `${provider}:b`,
      provider,
      label: 'Mi cuenta',
      enabled: true,
      configDir: null,
      username: 'egdev6',
      plan: '',
      customAllowance: null,
      monthlyBudgetUsd: null,
      ...over,
    }) as Account;

  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeAll(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    // jsdom no implementa estas APIs que Radix Select usa al abrir el portal.
    Element.prototype.scrollIntoView = () => {};
    for (const method of ['hasPointerCapture', 'setPointerCapture', 'releasePointerCapture'] as const) {
      if (!(method in Element.prototype)) {
        (Element.prototype as unknown as Record<string, unknown>)[method] = () => false;
      }
    }
    if (!('ResizeObserver' in globalThis)) {
      (globalThis as Record<string, unknown>).ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const renderEditor = (locale: Locale, a: Account) => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <AccountEditor
          locale={locale}
          account={a}
          visible
          onVisibility={noop}
          persisted
          secrets={{}}
          onChange={noop}
          onRemove={noop}
          onSecrets={noop}
          loginCommand="claude"
          cliMissing={false}
          health={health(locale)}
          codexInstall={codexInstall}
          onCodexRecheck={noop}
          sessionEnv="host"
          wslDistro=""
        />,
      );
    });
    return container.querySelector<HTMLElement>('[role="combobox"]');
  };

  const openListbox = async (trigger: HTMLElement) => {
    act(() => {
      trigger.focus();
    });
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      await new Promise((done) => setTimeout(done, 0));
    });
    return [...document.querySelectorAll<HTMLElement>('[role="option"]')].map((o) => o.textContent?.trim());
  };

  it.each([
    ['premium', 'Premium'],
    ['member', 'nan_member'],
    ['community', 'Community'],
  ])('keeps the saved NaN plan %s selected (trigger shows %s)', (plan, label) => {
    const trigger = renderEditor('es', account('nan', { plan }));
    expect(trigger).not.toBeNull();
    // DS Field names the control via <label htmlFor> + id (no aria-label needed since #343).
    const fieldLabel = container.querySelector(`label[for="${trigger?.id}"]`);
    expect(fieldLabel?.textContent).toContain('Plan');
    expect(trigger?.textContent).toContain(label);
  });

  it('keeps the saved Copilot plan selected (trigger shows its label)', () => {
    const trigger = renderEditor('es', account('copilot', { plan: 'pro_plus' }));
    expect(trigger?.textContent).toContain('Pro+ · 1500');
  });

  it('renders the NaN plan listbox options in order when opened', async () => {
    const trigger = renderEditor('es', account('nan', { plan: 'member' }));
    const options = await openListbox(trigger!);
    expect(options).toEqual(nanPlanOptions().map((o) => o.label));
    expect(document.querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('renders the Copilot plan listbox options in order when opened', async () => {
    const trigger = renderEditor('es', account('copilot', { plan: 'pro' }));
    const options = await openListbox(trigger!);
    expect(options).toEqual(copilotPlanOptions('es').map((o) => o.label));
  });
});

describe('CLI_INSTALL.whereKey (CliMissing, i18n)', () => {
  const missing = (locale: Locale, provider: 'claude' | 'codex' | 'gemini') => renderToStaticMarkup(<CliMissing provider={provider} locale={locale} />);

  it('translates the terminal phrase through whereKey for codex and gemini', () => {
    for (const provider of ['codex', 'gemini'] as const) {
      expect(CLI_INSTALL[provider]?.whereKey, provider).toBe('settings.providers.cliMissing.terminal');
      expectAll(missing('es', provider), ['Instálalo desde una terminal (necesita Node.js);'], `es ${provider}`);
      expectAll(missing('en', provider), ['Install it from a terminal (needs Node.js);'], `en ${provider}`);
      expectNone(missing('en', provider), ['una terminal', 'Instálalo'], `en ${provider}`);
    }
  });

  it('keeps PowerShell literal for claude, with no whereKey', () => {
    expect(CLI_INSTALL.claude?.whereKey).toBeUndefined();
    expect(CLI_INSTALL.claude?.where).toBe('PowerShell');
    expectAll(missing('es', 'claude'), ['Instálalo desde PowerShell; Quorb'], 'es');
    expectAll(missing('en', 'claude'), ['Install it from PowerShell; Quorb'], 'en');
  });

  it('does not depend on the Spanish text of the install data', () => {
    const gemini = CLI_INSTALL.gemini as { where?: string };
    const before = gemini.where;
    gemini.where = 'otra cosa';
    try {
      expectAll(missing('en', 'gemini'), ['Install it from a terminal (needs Node.js);'], 'en');
      expectNone(missing('en', 'gemini'), ['otra cosa'], 'en');
    } finally {
      if (before === undefined) delete gemini.where;
      else gemini.where = before;
    }
  });
});

// CLI ausente en los DOS entornos (revisión 2 PR #92): en host se ofrecen
// los instaladores de Windows; en WSL, instrucciones manuales del guest
// (los instaladores de Windows no aplican dentro de la distro).
describe('Missing CLI per environment (SSR, i18n)', () => {
  it('offers Windows installers on host', () => {
    const html = connect('es', 'claude', { cliMissing: true, sessionEnv: 'host' });
    expect(html).toContain('Falta Claude Code en este equipo.');
    expect(html).toContain('install.ps1');
  });

  it('does not offer the Codex host installer inside WSL', () => {
    // `-codex` en host montaría `CodexInstall` (useSyncExternalStore, no
    // renderizable en SSR); lo que importa es que en WSL NO aparezca.
    const html = connect('es', 'codex', {
      cliMissing: true,
      sessionEnv: 'wsl',
      wslDistro: 'Ubuntu-22.04',
    });
    expect(html).toContain('Falta Codex CLI dentro de la distro WSL «Ubuntu-22.04».');
    expect(html).toContain('npm install -g @openai/codex');
    expectNone(html, ['Instala Codex', 'install.ps1', 'Código de instalación'], 'es');
  });

  it('offers guest instructions in WSL instead of Windows installers', () => {
    const html = connect('es', 'claude', {
      cliMissing: true,
      sessionEnv: 'wsl',
      wslDistro: 'Ubuntu-22.04',
    });
    // Instrucciones del guest, con la distro en el mensaje…
    expect(html).toContain('Falta Claude Code dentro de la distro WSL «Ubuntu-22.04».');
    expect(html).toContain('Ubuntu-22.04');
    expect(html).toContain('curl -fsSL https://claude.ai/install.sh | bash');
    // …y NINGÚN instalador de Windows (ni el asistido ni comandos de host).
    expectNone(html, ['install.ps1', 'Instala Claude Code en este equipo', 'Instalar'], 'es');
  });

  it('CliMissingWsl keeps the distro optional and translates to en', () => {
    const withDistro = renderToStaticMarkup(<CliMissingWsl provider="codex" locale="en" wslDistro="Ubuntu-24.04" />);
    expectAll(withDistro, ['is missing inside the WSL distro', 'Ubuntu-24.04', 'npm install -g @openai/codex'], 'en');
    const withoutDistro = renderToStaticMarkup(<CliMissingWsl provider="gemini" locale="es" />);
    expectAll(withoutDistro, ['dentro de la distro WSL', 'npm install -g @google/gemini-cli'], 'es');
    expectNone(withoutDistro, ['install.ps1'], 'es');
  });
});
