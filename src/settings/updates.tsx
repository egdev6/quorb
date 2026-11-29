import { useEffect, useState } from 'react';
import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';
import { t } from '../i18n';
import { useAppName } from '../lib/app-identity';
import type { Locale } from '../lib/types';
import { useUpdater } from '../lib/useUpdater';
import { LINKS } from './links';
import { Rows, Section, Toggle } from './ui';

export function UpdatesSection({ auto, onAuto, locale = 'es' }: { auto: boolean; onAuto: (v: boolean) => void; locale?: Locale }) {
  const appName = useAppName();
  const [version, setVersion] = useState<string>('');
  const { mode, state, check, install } = useUpdater(auto);
  useEffect(() => {
    getVersion()
      .then(setVersion)
      .catch(() => setVersion('?'));
  }, []);

  if (mode !== 'native')
    return (
      <Section title={t(locale, 'settings.updates.versionCurrent')}>
        <p className="q-note">
          {appName ?? '…'} <b>{version ? `v${version}` : ''}</b>
        </p>
        <p className="q-note" role="status">
          {mode === 'manual'
            ? t(locale, 'settings.updates.manualMode')
            : mode === 'error'
              ? t(locale, 'settings.updates.modeError')
              : t(locale, 'settings.updates.modeChecking')}
        </p>
      </Section>
    );

  return (
    <Section title={t(locale, 'settings.updates.installedTitle')}>
      {(state.phase === 'available' || state.phase === 'installing') && (
        <div className="eg-notice eg-notice--info" role="status">
          <svg className="eg-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          <span className="eg-notice__text">
            <b>{t(locale, 'settings.updates.available', { version: state.info.version })}</b> {t(locale, 'settings.updates.availableDetail')}
          </span>
          <span className="eg-notice__actions">
            <button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={state.phase === 'installing'} onClick={install}>
              {state.phase === 'installing'
                ? `${t(locale, 'settings.updates.installing')}${state.progress != null ? ` · ${state.progress} %` : '…'}`
                : t(locale, 'settings.updates.installNow')}
            </button>
          </span>
        </div>
      )}
      {state.phase === 'installing' && (
        <div className="q-update-bar" aria-hidden="true">
          <span style={{ width: `${state.progress ?? 15}%` }} data-indeterminate={state.progress == null || undefined} />
        </div>
      )}
      {(state.phase === 'available' || state.phase === 'installing') && state.info.notes && <pre className="q-pre">{state.info.notes}</pre>}
      <div className="q-inline">
        <span className="q-note">
          {appName ?? '…'} <b>{version ? `v${version}` : ''}</b>
          {state.phase === 'none' && t(locale, 'settings.updates.upToDate')}
        </span>
        <button
          type="button"
          className="eg-btn eg-btn--ghost eg-btn--sm"
          disabled={state.phase === 'checking' || state.phase === 'installing'}
          onClick={() => check()}
        >
          {state.phase === 'checking' ? t(locale, 'settings.updates.checking') : t(locale, 'settings.updates.checkNow')}
        </button>
      </div>
      {state.phase === 'error' && (
        <div className="eg-notice eg-notice--warning eg-notice--sm">
          <span className="eg-notice__text">{state.message}</span>
        </div>
      )}
      <Rows>
        <Toggle label={t(locale, 'settings.updates.autoLabel')} hint={t(locale, 'settings.updates.autoHint')} checked={auto} onChange={onAuto} />
      </Rows>
      <small className="eg-field__hint">
        {t(locale, 'settings.updates.signedIntro')}{' '}
        <button type="button" className="q-link" onClick={() => openUrl(LINKS.releases)}>
          GitHub Releases
        </button>
        {t(locale, 'settings.updates.signedOutro')}
      </small>
    </Section>
  );
}

/** Sección «Proyecto» (junto a la de actualizaciones). Extraída por el mismo
 *  motivo que LookSection. */
export function ProjectSection({ locale }: { locale: Locale }) {
  return (
    <Section title={t(locale, 'settings.updates.project')}>
      <p className="q-note">{t(locale, 'settings.updates.projectNote')}</p>
      <div className="q-chips">
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.repo)}>
          GitHub
        </button>
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.issues)}>
          {t(locale, 'settings.updates.requestProvider')}
        </button>
        <button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={() => openUrl(LINKS.web)}>
          egdev.es
        </button>
      </div>
    </Section>
  );
}
