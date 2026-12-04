import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { Button, Notice } from '@egdev/ui';
import { CODEX_PACKAGE, codexInstallActions, codexInstallView, type CodexInstallAction, type CodexInstallController } from '../lib/codex-install';
import { t } from '../i18n';

import { ownedHomeDir, useAppName } from '../lib/app-identity';
import type { Locale } from '../lib/types';

/**
 * Sustituye al aviso de copia solo para Codex: ofrece la instalación asistida
 * (con confirmación nativa del backend) y el rechequeo. Los demás proveedores
 * mantienen su flujo de copiar e instalar a mano.
 */
export function CodexInstall({ locale = 'es', controller, onRecheck }: { locale?: Locale; controller: CodexInstallController; onRecheck: () => void }) {
  const appName = useAppName();
  const targetFolder = `%USERPROFILE%\\${ownedHomeDir(appName)}\\tools\\codex-0.162.1`;
  const state = useSyncExternalStore(controller.subscribe, controller.getState, controller.getState);
  // Visible mientras el componente está montado: al desmontarse se descarta la
  // lectura pasiva en vuelo, pero la instalación en curso sigue en el controlador
  // de la raíz y avisa al terminar.
  useEffect(() => {
    controller.setVisible(true);
    return () => controller.setVisible(false);
  }, [controller]);

  const view = codexInstallView(state);
  const actions = codexInstallActions(view);
  const can = (action: CodexInstallAction) => actions.includes(action);
  const copyCommand = () => {
    void navigator.clipboard?.writeText(`npm install -g ${CODEX_PACKAGE}`).catch(() => {});
  };
  // Relectura pasiva: nunca instala. Así, si Node aparece o el CLI se instala
  // fuera, el botón de instalar desaparece sin reinstalar nada.
  const recheck = () => {
    void controller.refresh();
    onRecheck();
  };

  // Cada estado del aviso se descompone en titular (summary, en negrita dentro
  // del Notice) y resto del texto (children).
  const text: { bold: string; rest: ReactNode } =
    view.kind === 'loading'
      ? { bold: t(locale, 'settings.providers.codexInstall.loadingBold'), rest: t(locale, 'settings.providers.codexInstall.loadingRest') }
      : view.kind === 'ready'
        ? { bold: t(locale, 'settings.providers.codexInstall.readyBold'), rest: t(locale, 'settings.providers.codexInstall.readyRest') }
        : view.kind === 'installing'
          ? { bold: t(locale, 'settings.providers.codexInstall.installingBold'), rest: t(locale, 'settings.providers.codexInstall.installingRest') }
          : view.kind === 'installed'
            ? view.justInstalled
              ? { bold: t(locale, 'settings.providers.codexInstall.installedBold'), rest: t(locale, 'settings.providers.codexInstall.installedRest') }
              : { bold: t(locale, 'settings.providers.codexInstall.installedStaleBold'), rest: t(locale, 'settings.providers.codexInstall.installedStaleRest') }
            : view.kind === 'cancelled'
              ? { bold: t(locale, 'settings.providers.codexInstall.cancelledBold'), rest: t(locale, 'settings.providers.codexInstall.cancelledRest') }
              : view.kind === 'busy'
                ? { bold: t(locale, 'settings.providers.codexInstall.busyBold'), rest: t(locale, 'settings.providers.codexInstall.busyRest') }
                : view.kind === 'unsupported'
                  ? { bold: t(locale, 'settings.providers.codexInstall.unsupportedBold'), rest: t(locale, 'settings.providers.codexInstall.unsupportedRest') }
                  : view.kind === 'no-node'
                    ? { bold: t(locale, 'settings.providers.codexInstall.noNodeBold'), rest: t(locale, 'settings.providers.codexInstall.noNodeRest') }
                    : view.origin === 'read'
                      ? {
                          bold: t(locale, 'settings.providers.codexInstall.errorReadBold'),
                          rest: (
                            <>
                              {view.message} {t(locale, 'settings.providers.codexInstall.errorReadRest')}
                            </>
                          ),
                        }
                      : {
                          bold: t(locale, 'settings.providers.codexInstall.errorInstallBold'),
                          rest: (
                            <>
                              {view.message} {t(locale, 'settings.providers.codexInstall.errorInstallRest')}
                            </>
                          ),
                        };

  return (
    <div className="q-cli">
      <Notice tone="warning" size="sm" role="status" summary={text.bold}>
        {text.rest}
      </Notice>
      <span className="q-cli__cmd">
        {can('install') && (
          <Button variant="primary" size="sm" onClick={() => void controller.requestInstall()}>
            {t(locale, 'settings.providers.codexInstall.install')}
          </Button>
        )}
        {view.kind === 'installing' && (
          <Button variant="secondary" size="sm" disabled>
            {t(locale, 'settings.providers.codexInstall.installing')}
          </Button>
        )}
        {can('retry') && (
          <Button variant="secondary" size="sm" onClick={() => void controller.requestInstall()}>
            {t(locale, 'settings.providers.codexInstall.retry')}
          </Button>
        )}
        {can('recheck') && (
          <Button variant="secondary" size="sm" onClick={recheck}>
            {t(locale, 'settings.providers.codexInstall.recheck')}
          </Button>
        )}
        {can('copy') && (
          <Button variant="neutral" size="sm" onClick={copyCommand}>
            {t(locale, 'settings.providers.codexInstall.copy')}
          </Button>
        )}
      </span>
      <details className="q-details">
        <summary>{t(locale, 'settings.providers.codexInstall.detailsSummary')}</summary>
        <ul className="q-note">
          <li>
            {t(locale, 'settings.providers.codexInstall.detailsPinnedBefore')}
            <code>{CODEX_PACKAGE}</code>
            {t(locale, 'settings.providers.codexInstall.detailsPinnedAfter')}
          </li>
          <li>
            {t(locale, 'settings.providers.codexInstall.detailsFolderBefore')}
            <code>{targetFolder}</code>
            {t(locale, 'settings.providers.codexInstall.detailsFolderAfter')}
          </li>
          <li>{t(locale, 'settings.providers.codexInstall.detailsScripts')}</li>
          <li>{t(locale, 'settings.providers.codexInstall.detailsNode')}</li>
        </ul>
      </details>
    </div>
  );
}
