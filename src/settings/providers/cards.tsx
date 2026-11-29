import type { Ref } from 'react';
import { ProviderLogo } from '../../components/ProviderLogo';
import { t, type MessageKey } from '../../i18n';
import { accountReady, accountsOf } from '../../lib/accounts';
import type { Os } from '../../lib/os-detect';
import type { AppConfig, Locale, SecretStatus } from '../../lib/types';

/** Nombres de proveedor: marcas, no se traducen; solo `codex` lleva una conjunción
 *  española y tiene `nameKey`. Las descripciones se resuelven con `t()` al pintar. */
export const PROVIDER_TABS = [
  { id: 'claude', name: 'Claude', group: 'sub', descKey: 'settings.providers.desc.claude' },
  { id: 'codex', name: 'ChatGPT y Codex', nameKey: 'settings.providers.codexName', group: 'sub', descKey: 'settings.providers.desc.codex' },
  { id: 'gemini', name: 'Gemini', group: 'sub', descKey: 'settings.providers.desc.gemini' },
  { id: 'cursor', name: 'Cursor', group: 'sub', descKey: 'settings.providers.desc.cursor' },
  { id: 'antigravity', name: 'Antigravity', group: 'sub', descKey: 'settings.providers.desc.antigravity' },
  { id: 'grok', name: 'Grok', group: 'sub', descKey: 'settings.providers.desc.grok' },
  { id: 'copilot', name: 'GitHub Copilot', group: 'sub', descKey: 'settings.providers.desc.copilot' },
  { id: 'minimax', name: 'MiniMax', group: 'sub', descKey: 'settings.providers.desc.minimax' },
  { id: 'nan', name: 'NaN Builders', group: 'api', descKey: 'settings.providers.desc.nan' },
  { id: 'openrouter', name: 'OpenRouter', group: 'api', descKey: 'settings.providers.desc.openrouter' },
  { id: 'anthropic_api', name: 'Anthropic API', group: 'api', descKey: 'settings.providers.desc.anthropicApi' },
  { id: 'openai_api', name: 'OpenAI API', group: 'api', descKey: 'settings.providers.desc.openaiApi' },
  { id: 'nine_router', name: '9Router', group: 'api', descKey: 'settings.providers.desc.nineRouter' },
  { id: 'zai', name: 'z.ai', group: 'sub', descKey: 'settings.providers.desc.zai' },
  { id: 'opencode_go', name: 'OpenCode Go', group: 'sub', descKey: 'settings.providers.desc.opencodeGo' },
] as const satisfies readonly { id: string; name: string; nameKey?: MessageKey; group: 'sub' | 'api'; descKey: MessageKey }[];
/** Nombre visible de un proveedor en el idioma activo. */
const providerName = (p: { name: string; nameKey?: MessageKey }, locale: Locale) => (p.nameKey ? t(locale, p.nameKey) : p.name);

export type ProviderTab = (typeof PROVIDER_TABS)[number]['id'];
type ProviderState = 'on' | 'warn' | 'off';

const PROVIDER_BADGE: Record<ProviderState, { labelKey: MessageKey; tone: 'success' | 'warning' | 'neutral' }> = {
  on: { labelKey: 'settings.providers.badge.on', tone: 'success' },
  warn: { labelKey: 'settings.providers.badge.warn', tone: 'warning' },
  off: { labelKey: 'settings.providers.badge.off', tone: 'neutral' },
};

/** Estado de cada pestaña: activo, activo pero sin configurar, o desactivado.
 *  Una cuenta adicional activa y sin conectar también cuenta como «falta conectar». */
export function providerState(id: ProviderTab, cfg: AppConfig, s: SecretStatus): ProviderState {
  const main = mainState(id, cfg, s);
  const extras = accountsOf(cfg, id).filter((a) => a.enabled);
  if (extras.some((a) => !accountReady(a, s))) return 'warn';
  return main === 'off' && extras.length > 0 ? 'on' : main;
}

/** Tarjeta de cada proveedor en la lista de «Proveedores». */
function ProviderCard({
  locale,
  tab: p,
  state: st,
  extraAccounts,
  open,
  onSelect,
}: {
  locale: Locale;
  tab: (typeof PROVIDER_TABS)[number];
  state: ProviderState;
  extraAccounts: number;
  open: boolean;
  onSelect: () => void;
}) {
  const badge = PROVIDER_BADGE[st];
  return (
    <button type="button" className="eg-module-card q-provider" aria-current={open} aria-haspopup="dialog" aria-expanded={open} onClick={onSelect}>
      <span className="eg-module-card__head">
        <span className="q-provider__logo logo">
          <ProviderLogo id={p.id} name={providerName(p, locale)} />
        </span>
        <span className="eg-module-card__name">{providerName(p, locale)}</span>
      </span>
      <span className="q-provider__desc">
        {t(locale, p.descKey)}
        {extraAccounts > 0 && t(locale, 'settings.providers.accountsCount', { count: extraAccounts + 1 })}
      </span>
      <span className="eg-module-card__actions">
        <span className={`eg-status eg-status--${badge.tone}`}>{t(locale, badge.labelKey)}</span>
        <span className="eg-btn eg-btn--ghost eg-btn--sm q-provider__cta" aria-hidden="true">
          {st === 'warn' ? t(locale, 'settings.providers.connect') : t(locale, 'settings.providers.configure')}
        </span>
      </span>
    </button>
  );
}

/** Tarjeta de la página «Proveedores»: intervalo de consulta y las dos listas
 *  (suscripciones y APIs). Extraída para poder renderizarla en pruebas de i18n. */
export function ProvidersCard({
  locale,
  cfg,
  secrets,
  tab,
  drawerOpen,
  onSelectTab,
  onRefreshMinutes,
  onSessionEnv,
  onWslDistro,
  platform = 'windows',
}: {
  locale: Locale;
  cfg: AppConfig;
  secrets: SecretStatus;
  tab: ProviderTab;
  drawerOpen: boolean;
  onSelectTab: (id: ProviderTab) => void;
  onRefreshMinutes: (minutes: number) => void;
  onSessionEnv: (env: 'host' | 'wsl') => void;
  onWslDistro: (distro: string) => void;
  /** Plataforma del proceso (UA): el modo WSL solo existe en Windows
   *  (revisiones PR #92/#248). Fuera de Windows no se ofrece guardar WSL, que
   *  el widget convertiría en un error de `wsl.exe` en cada refresco. */
  platform?: Os;
}) {
  const providerCard = (p: (typeof PROVIDER_TABS)[number]) => (
    <ProviderCard
      key={p.id}
      locale={locale}
      tab={p}
      state={providerState(p.id, cfg, secrets)}
      extraAccounts={accountsOf(cfg, p.id).length}
      open={drawerOpen && tab === p.id}
      onSelect={() => onSelectTab(p.id)}
    />
  );
  return (
    <section className="eg-module-card eg-module-card--banded q-section" aria-label={t(locale, 'settings.nav.providers')}>
      <div className="eg-module-card__head">
        <div className="q-section__titles">
          <h2>{t(locale, 'settings.nav.providers')}</h2>
        </div>
        <label className="q-section__aside">
          {t(locale, 'settings.providers.refreshEvery')}
          <input type="number" min={1} max={120} value={cfg.refreshMinutes} onChange={(e) => onRefreshMinutes(Number(e.target.value) || 1)} />
          {t(locale, 'settings.providers.refreshUnit')}
        </label>
        {platform === 'windows' && (
          <>
            <label className="q-section__aside">
              {t(locale, 'settings.providers.sessionEnv')}
              <select value={cfg.sessionEnv} onChange={(e) => onSessionEnv(e.target.value as 'host' | 'wsl')}>
                <option value="host">{t(locale, 'settings.providers.sessionHost')}</option>
                <option value="wsl">WSL</option>
              </select>
              <small className="eg-field__hint">{t(locale, 'settings.providers.sessionEnvHint')}</small>
            </label>
            {cfg.sessionEnv === 'wsl' && (
              <label className="q-section__aside q-section__aside--distro">
                {t(locale, 'settings.providers.wslDistro')}
                <input type="text" value={cfg.wslDistro} placeholder="Ubuntu-22.04" onChange={(e) => onWslDistro(e.target.value)} />
                <small className="eg-field__hint">
                  {/* WSL sin distro se resuelve como HOST (config.rs;
                      revisiones PR #92/#248): el campo lo dice hasta que se
                      escribe una distro. */}
                  {cfg.wslDistro.trim() === '' ? t(locale, 'settings.providers.wslDistroMissing') : t(locale, 'settings.providers.wslDistroHint')}
                </small>
              </label>
            )}
          </>
        )}
      </div>
      <div className="eg-module-card__body">
        <p className="eg-eyebrow">{t(locale, 'settings.providers.subscriptions')}</p>
        <div className="q-providers">{PROVIDER_TABS.filter((p) => p.group === 'sub').map(providerCard)}</div>
        <p className="eg-eyebrow">{t(locale, 'settings.providers.apis')}</p>
        <div className="q-providers">{PROVIDER_TABS.filter((p) => p.group === 'api').map(providerCard)}</div>
        <small className="eg-field__hint">{t(locale, 'settings.providers.orderHint')}</small>
      </div>
    </section>
  );
}

/** Cabecera del panel lateral del proveedor abierto. */
export function ProviderDrawerHead({
  locale,
  tab,
  state,
  closeRef,
  onClose,
}: {
  locale: Locale;
  tab: ProviderTab;
  state: ProviderState;
  closeRef?: Ref<HTMLButtonElement>;
  onClose: () => void;
}) {
  const current = PROVIDER_TABS.find((entry) => entry.id === tab) ?? PROVIDER_TABS[0];
  const badge = PROVIDER_BADGE[state];
  return (
    <header className="q-drawer__head">
      <span className="q-drawer__logo logo">
        <ProviderLogo id={current.id} name={providerName(current, locale)} />
      </span>
      <div className="q-drawer__titles">
        <p className="eg-eyebrow">{t(locale, 'settings.providers.drawerEyebrow')}</p>
        <h2 id="q-drawer-title">{providerName(current, locale)}</h2>
      </div>
      <span className={`eg-status eg-status--${badge.tone}`}>{t(locale, badge.labelKey)}</span>
      <button ref={closeRef} type="button" className="eg-icon-btn" aria-label={t(locale, 'settings.providers.drawerClose')} onClick={onClose}>
        <svg className="eg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </header>
  );
}

function mainState(id: ProviderTab, cfg: AppConfig, s: SecretStatus): ProviderState {
  const on = (enabled: boolean, ready = true): ProviderState => (!enabled ? 'off' : ready ? 'on' : 'warn');
  switch (id) {
    case 'claude':
      return on(cfg.claude.enabled);
    case 'codex':
      return on(cfg.codex.enabled);
    case 'gemini':
      return on(cfg.gemini.enabled);
    case 'grok':
      return on(cfg.grok.enabled);
    case 'cursor':
      return on(cfg.cursor.enabled);
    case 'antigravity':
      return on(cfg.antigravity.enabled);
    case 'copilot':
      return on(cfg.copilot.enabled, !!s.github_token && cfg.copilot.username.trim() !== '');
    case 'nan':
      return on(cfg.nan.enabled, !!s.nan_session || !!s.nan_api_key);
    case 'openrouter':
      return on(cfg.openrouter.enabled, !!s.openrouter_api_key);
    case 'minimax':
      // Solo la Subscription Key es obligatoria; el saldo PAYG es un extra opcional.
      return on(cfg.minimax.enabled, !!s.minimax_subscription_key);
    case 'anthropic_api':
      return on(cfg.anthropicApi.enabled, !!s.anthropic_admin_key);
    case 'openai_api':
      return on(cfg.openaiApi.enabled, !!s.openai_admin_key);
    case 'nine_router':
      return on(cfg.nineRouter.enabled, !!s.nine_router_password);
    case 'zai':
      return on(cfg.zai.enabled, !!s.zai_api_key);
    case 'opencode_go':
      return on(cfg.opencodeGo.enabled, !!s.opencode_go_api_key);
  }
}

const isProviderTab = (v: unknown): v is ProviderTab => PROVIDER_TABS.some((t) => t.id === v);

export function loadTab(): ProviderTab {
  try {
    const v = localStorage.getItem('settingsTab');
    return isProviderTab(v) ? v : 'claude';
  } catch {
    return 'claude';
  }
}
