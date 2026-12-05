import { useEffect, useState } from 'react';
import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';
import { Button, Link, Notice, ProgressBar, Text } from '@egdev/ui';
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
        <Notice
          tone="info"
          summary={t(locale, 'settings.updates.available', { version: state.info.version })}
          actions={
            <Button variant="secondary" size="sm" disabled={state.phase === 'installing'} onClick={install}>
              {state.phase === 'installing'
                ? `${t(locale, 'settings.updates.installing')}${state.progress != null ? ` · ${state.progress} %` : '…'}`
                : t(locale, 'settings.updates.installNow')}
            </Button>
          }
        >
          {t(locale, 'settings.updates.availableDetail')}
        </Notice>
      )}
      {state.phase === 'installing' && <ProgressBar size="sm" value={state.progress ?? Number.NaN} />}
      {(state.phase === 'available' || state.phase === 'installing') && state.info.notes && <pre className="q-pre">{state.info.notes}</pre>}
      <div className="q-inline">
        <span className="q-note">
          {appName ?? '…'} <b>{version ? `v${version}` : ''}</b>
          {state.phase === 'none' && t(locale, 'settings.updates.upToDate')}
        </span>
        <Button variant="neutral" size="sm" disabled={state.phase === 'checking' || state.phase === 'installing'} onClick={() => check()}>
          {state.phase === 'checking' ? t(locale, 'settings.updates.checking') : t(locale, 'settings.updates.checkNow')}
        </Button>
      </div>
      {state.phase === 'error' && <Notice tone="warning" size="sm" summary={state.message} />}
      <Rows>
        <Toggle label={t(locale, 'settings.updates.autoLabel')} hint={t(locale, 'settings.updates.autoHint')} checked={auto} onChange={onAuto} />
      </Rows>
      <Text variant="body" foreground="secondary">
        {t(locale, 'settings.updates.signedIntro')}{' '}
        <Link
          href={LINKS.releases}
          arrow={false}
          onClick={(e) => {
            e.preventDefault();
            openUrl(LINKS.releases).catch(console.error);
          }}
        >
          GitHub Releases
        </Link>
        {t(locale, 'settings.updates.signedOutro')}
      </Text>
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
        <Button variant="neutral" size="sm" onClick={() => openUrl(LINKS.repo)}>
          GitHub
        </Button>
        <Button variant="neutral" size="sm" onClick={() => openUrl(LINKS.issues)}>
          {t(locale, 'settings.updates.requestProvider')}
        </Button>
        <Button variant="neutral" size="sm" onClick={() => openUrl(LINKS.web)}>
          egdev.es
        </Button>
      </div>
    </Section>
  );
}
