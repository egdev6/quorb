// Rincón de herramientas de la tira (Actualizar / Refrescar / Ajustes),
// extraído de Widget.tsx como componente puro con `locale` para SSR.
//
// Revisión PR #271 (precisión 2): se monta SOLO cuando el idioma es seguro
// (`configReady` o fallo definitivo `configFailed` con locale `es` por
// defecto). Mientras la config está pendiente no se renderiza: ningún botón
// activo sin nombre accesible. Por eso aquí los `title`/`aria-label`
// localizados se emiten SIEMPRE (el padre garantiza que hay idioma seguro).
import { IconButton } from '@egdev/ui';
import { t } from '../i18n';
import type { Locale } from '../lib/types';
import type { UpdaterMode } from '../lib/updater-policy';
import type { UpdatePhase } from '../lib/updater';
import type { ReactElement } from 'react';

export function StripTools({
  locale,
  loading,
  updaterMode,
  update,
  onRefresh,
  onOpenSettings,
  onStartUpdate,
  icons,
}: {
  locale: Locale;
  loading: boolean;
  updaterMode: UpdaterMode;
  update: UpdatePhase;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onStartUpdate: () => void;
  /** Los iconos viven en Widget; aquí entran como nodos para mantener el SSR puro. */
  icons: { update: ReactElement; refresh: ReactElement; gear: ReactElement };
}) {
  return (
    <div className="strip__tools">
      {updaterMode === 'native' && (update.phase === 'available' || update.phase === 'installing') && (
        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          label={
            update.phase === 'installing'
              ? t(locale, 'widget.updatingTo', { version: update.info.version, detail: update.progress != null ? ` · ${update.progress} %` : '…' })
              : t(locale, 'widget.updateTo', { version: update.info.version })
          }
          title={
            update.phase === 'installing'
              ? t(locale, 'widget.updatingTo', { version: update.info.version, detail: update.progress != null ? ` · ${update.progress} %` : '…' })
              : t(locale, 'widget.updateTo', { version: update.info.version })
          }
          icon={icons.update}
          onClick={onStartUpdate}
          disabled={update.phase === 'installing'}
          data-strip-tool="update"
          data-spin={update.phase === 'installing' || undefined}
        />
      )}
      <IconButton
        type="button"
        variant="ghost"
        size="sm"
        label={t(locale, 'widget.refreshNow')}
        title={t(locale, 'widget.refreshNow')}
        icon={icons.refresh}
        onClick={onRefresh}
        data-strip-tool="refresh"
        data-spin={loading || undefined}
      />
      <IconButton
        type="button"
        variant="ghost"
        size="sm"
        label={t(locale, 'widget.settings')}
        title={t(locale, 'widget.settings')}
        icon={icons.gear}
        onClick={onOpenSettings}
        data-strip-tool="settings"
      />
    </div>
  );
}
