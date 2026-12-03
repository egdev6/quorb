import { useId } from 'react';
import { Button, Label, NavList, Notice, Switch, type IconName } from '@egdev/ui';
import quorbLogo from '../assets/quorb-logo.png';
import { t } from '../i18n';
import { desktopCompatRows } from '../lib/desktop-compat';
import type { Locale } from '../lib/types';
import type { WindowManagerInfo } from '../lib/wm-detect';
import { PAGES, type PageId } from './pages';

/** Íconos del DS para cada sección del menú (NavList solo admite los íconos de @egdev/ui). */
const NAV_ICON: Record<PageId, IconName> = {
  providers: 'layout-grid',
  look: 'palette',
  alerts: 'bell',
  shortcuts: 'keyboard',
  updates: 'refresh-cw',
};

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
        <Button type="button" variant="neutral" size="sm" onClick={onClose}>
          {t(locale, 'settings.shell.done')}
        </Button>
      ) : (
        <Button type="button" variant="neutral" size="sm" onClick={onClose}>
          {t(locale, 'settings.shell.close')}
        </Button>
      )}
      <Button type="button" variant="primary" size="sm" onClick={onSave} disabled={!dirty || saving}>
        {saving ? t(locale, 'settings.shell.saving') : t(locale, 'settings.shell.saveChanges')}
      </Button>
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
  // Markup de Quorb (cabecera `q-head`): arriba a la derecha, junto al título. Sin `Field`,
  // que ocupa una fila propia a todo el ancho y empuja las tarjetas hacia abajo. La etiqueta
  // es el `Label` del DS (DS040); la disposición (alineación, separación y color) vive en
  // la clase propia `q-autostart` de theme.css y la escala de fila #668 vía `.q-autostart .eg-label`.
  const id = useId();
  return (
    <span className="q-autostart">
      <Label htmlFor={id} variant="choice">
        {t(locale, 'settings.shell.autostart')}
      </Label>
      <Switch id={id} size="lg" checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </span>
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
    // Keep the assertive announcement: a warning Notice otherwise derives role="status".
    <Notice
      role="alert"
      tone="warning"
      size="sm"
      summary={error}
      actions={
        unread ? (
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={onRetry}>
            {t(locale, 'settings.common.retry')}
          </Button>
        ) : undefined
      }
    >
      {unread ? t(locale, 'settings.shell.autostartReadError') : null}
    </Notice>
  );
}

/** Bloque informativo «Sesión de escritorio» (solo Linux). */
export function DesktopSessionNotice({ locale, wmInfo }: { locale: Locale; wmInfo: WindowManagerInfo }) {
  const session = wmInfo.isWayland ? 'Wayland' : (wmInfo.xdgSessionType ?? 'X11');
  const summary = `${t(locale, 'settings.shell.desktopSession', { session })}${wmInfo.desktopSession ? ` · ${wmInfo.desktopSession}` : ''}`;
  return (
    <Notice size="sm" role="status" summary={summary}>
      <span>{wmInfo.recommendation}</span>
      {desktopCompatRows(wmInfo.surfaces, locale).map((row) => (
        <span key={row.label}>
          {' · '}
          <strong>{row.label}</strong>
          {' · '}
          {row.state === 'limited' ? <em>{t(locale, 'settings.shell.surfaceLimited')}</em> : <em>{t(locale, 'settings.shell.surfaceUnlimited')}</em>}
          {row.note ? ` ${row.note}` : ''}
        </span>
      ))}
    </Notice>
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
      <NavList
        label={t(locale, 'settings.nav.sectionsAria')}
        items={PAGES.map((p) => {
          const count = p.id === 'providers' ? pendingProviders : p.id === 'shortcuts' ? shortcutErrors.length + shortcutWarnings.length : 0;
          return {
            kind: 'action' as const,
            id: p.id,
            label: t(locale, `settings.nav.${p.id}`),
            icon: NAV_ICON[p.id],
            'aria-current': section === p.id ? ('true' as const) : undefined,
            count: count > 0 ? count : undefined,
            onSelect: () => onSelectSection(p.id),
          };
        })}
      />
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
        <span className="q-nav-toggle__label">{t(locale, 'settings.nav.collapseShort')}</span>
      </button>
    </aside>
  );
}
