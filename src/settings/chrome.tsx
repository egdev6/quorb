import quorbLogo from '../assets/quorb-logo.png';
import { t } from '../i18n';
import { desktopCompatRows } from '../lib/desktop-compat';
import type { Locale } from '../lib/types';
import type { WindowManagerInfo } from '../lib/wm-detect';
import { PAGES, type PageId } from './pages';

/** Pie con el mensaje de guardado y los botones; el del panel lateral cierra el
 *  panel («Listo») y el de la ventana cierra Ajustes («Cerrar»). */
export function SettingsFoot({
  locale,
  variant,
  saved,
  dirty,
  saving,
  onSave,
  onClose,
}: {
  locale: Locale;
  variant: 'drawer' | 'window';
  saved: string | null;
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <footer className={variant === 'drawer' ? 'q-drawer__foot' : 'q-foot'}>
      <span className="q-foot__msg" role="status">
        {saved}
      </span>
      {variant === 'drawer' ? (
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onClose}>
          {t(locale, 'settings.shell.done')}
        </button>
      ) : (
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onClose}>
          {t(locale, 'settings.shell.close')}
        </button>
      )}
      <button type="button" className="eg-btn eg-btn--primary eg-btn--sm" onClick={onSave} disabled={!dirty || saving}>
        {saving ? t(locale, 'settings.shell.saving') : t(locale, 'settings.shell.saveChanges')}
      </button>
    </footer>
  );
}

/** Interruptor «Arrancar al iniciar sesión» de la cabecera de Ajustes. */
export function AutostartSwitch({
  locale,
  checked,
  disabled,
  onChange,
}: {
  locale: Locale;
  checked: boolean;
  disabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="eg-check eg-check--switch">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {t(locale, 'settings.shell.autostart')}
    </label>
  );
}

/** Aviso de fallo del autostart; si ni se pudo leer, ofrece reintentar. */
export function AutostartNotice({
  locale,
  error,
  unread,
  busy,
  onRetry,
}: {
  locale: Locale;
  error: string;
  unread: boolean;
  busy: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="eg-notice eg-notice--warning eg-notice--sm" role="alert">
      <span className="eg-notice__text">
        {unread ? t(locale, 'settings.shell.autostartReadError') : ''}
        {error}
      </span>
      {unread && (
        <span className="eg-notice__actions">
          <button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={busy} onClick={onRetry}>
            {t(locale, 'settings.common.retry')}
          </button>
        </span>
      )}
    </div>
  );
}

/** Bloque informativo «Sesión de escritorio» (solo Linux). */
export function DesktopSessionNotice({ locale, wmInfo }: { locale: Locale; wmInfo: WindowManagerInfo }) {
  return (
    <div className="eg-notice eg-notice--sm" role="status">
      <span className="eg-notice__text">
        <strong>
          {t(locale, 'settings.shell.desktopSession', { session: wmInfo.isWayland ? 'Wayland' : (wmInfo.xdgSessionType ?? 'X11') })}
          {wmInfo.desktopSession ? ` · ${wmInfo.desktopSession}` : ''}
        </strong>
      </span>
      <p className="eg-notice__text">{wmInfo.recommendation}</p>
      <ul style={{ margin: 0, paddingLeft: '1.2em' }}>
        {desktopCompatRows(wmInfo.surfaces, locale).map((row) => (
          <li key={row.label}>
            <strong>{row.label}</strong> ·{' '}
            {row.state === 'limited' ? <em>{t(locale, 'settings.shell.surfaceLimited')}</em> : <em>{t(locale, 'settings.shell.surfaceUnlimited')}</em>}{' '}
            {row.note}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cabecera de títulos de Ajustes (ceja + h1 + descripción). Extraída para poder
 *  renderizar y probar el corte visible de i18n sin montar la ventana completa. */
export function SettingsHeadTitles({ locale, section }: { locale: Locale; section: PageId }) {
  return (
    <div className="q-head__titles">
      <p className="eg-eyebrow">{t(locale, 'settings.title')}</p>
      <h1>{t(locale, `settings.pages.${section}.title`)}</h1>
      <p className="q-head__desc">{t(locale, `settings.pages.${section}.desc`)}</p>
    </div>
  );
}

/** Barra lateral de Ajustes: marca, secciones y plegado. Extraída por el mismo
 *  motivo: renderizable en pruebas con el locale explícito. */
export function SettingsNav({
  appName,
  section,
  locale,
  navCollapsed,
  onSelectSection,
  onToggleNav,
  pendingProviders,
  shortcutErrors,
  shortcutWarnings,
}: {
  appName: string | null;
  section: PageId;
  locale: Locale;
  navCollapsed: boolean;
  onSelectSection: (p: PageId) => void;
  onToggleNav: () => void;
  pendingProviders: number;
  shortcutErrors: string[];
  shortcutWarnings: string[];
}) {
  return (
    <aside className="q-settings__nav" aria-label="Quorb">
      <div className="q-brand">
        <img className="q-brand__logo" src={quorbLogo} alt="" aria-hidden="true" />
        <span className="q-brand__text">
          <span className="q-brand__name">{appName ?? '…'}</span>
          <span className="q-brand__ver">{t(locale, 'settings.title')}</span>
        </span>
      </div>
      <nav aria-label={t(locale, 'settings.nav.sectionsAria')}>
        <ul className="eg-menu eg-menu--nav">
          {PAGES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className="eg-menu__item"
                aria-current={section === p.id ? 'page' : undefined}
                aria-label={navCollapsed ? t(locale, `settings.nav.${p.id}`) : undefined}
                title={navCollapsed ? t(locale, `settings.nav.${p.id}`) : undefined}
                onClick={() => onSelectSection(p.id)}
              >
                <svg className="eg-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={p.icon} />
                </svg>
                <span className="eg-menu__label">{t(locale, `settings.nav.${p.id}`)}</span>
                {p.id === 'providers' && pendingProviders > 0 && (
                  <span className="eg-menu__count" title={t(locale, 'settings.nav.pendingTitle')}>
                    {pendingProviders}
                  </span>
                )}
                {p.id === 'shortcuts' && shortcutErrors.length + shortcutWarnings.length > 0 && (
                  <span className="eg-menu__count">{shortcutErrors.length + shortcutWarnings.length}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        className="eg-menu__item q-nav-toggle"
        aria-expanded={!navCollapsed}
        aria-label={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')}
        title={navCollapsed ? t(locale, 'settings.nav.expand') : t(locale, 'settings.nav.collapse')}
        onClick={onToggleNav}
      >
        <svg className="eg-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 4h18v16H3zM9 4v16" />
          <path d={navCollapsed ? 'm13 10 2 2-2 2' : 'm15 10-2 2 2 2'} />
        </svg>
        <span className="eg-menu__label">{t(locale, 'settings.nav.collapseShort')}</span>
      </button>
    </aside>
  );
}
