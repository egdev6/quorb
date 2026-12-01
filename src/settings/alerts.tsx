import { useEffect, useState } from 'react';
import { Slider } from '@egdev/ui';
import { listen } from '@tauri-apps/api/event';
import { currentMonitor } from '@tauri-apps/api/window';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { t, type MessageKey } from '../i18n';
import { api } from '../lib/api';
import { emailDefaults, emailReady, patchEmail, sendEmailTest } from '../lib/email';
import { osFromUA } from '../lib/os-detect';
import type { AlertMoment, AlertsConfig, AppConfig, Effect, EmailStatus, Locale, MediaSize, SecretStatus } from '../lib/types';
import { Field, Rows, SecretInput, Section, Toggle } from './ui';

const EFFECT_OPTIONS: { value: Effect; key: MessageKey }[] = [
  { value: 'confetti', key: 'settings.alerts.effectConfetti' },
  { value: 'glow', key: 'settings.alerts.effectGlow' },
  { value: 'custom', key: 'settings.alerts.effectCustom' },
  { value: 'none', key: 'settings.alerts.effectNone' },
];

async function testEffect(kind: Effect, moment: AlertMoment, alerts: AppConfig['alerts'], persist: (alerts: AppConfig['alerts']) => Promise<void>) {
  if (kind === 'none') return;
  // El archivo del efecto propio se lee de la config guardada: guardamos antes lo que haya en el formulario.
  await persist(alerts);
  const m = await currentMonitor();
  if (!m) return;
  await api.playEffect(kind, moment, { x: m.position.x, y: m.position.y, width: m.size.width, height: m.size.height });
}

/** Filtros del selector de archivo del efecto propio; el nombre se traduce. */
const mediaFilters = (locale: Locale) => [{ name: t(locale, 'settings.alerts.mediaFilter'), extensions: ['webm', 'mp4', 'gif', 'webp', 'png', 'apng'] }];

const fileName = (p: string | null) => (p ? p.split(/[\\/]/).pop() : null);

/** Un momento de aviso: efecto + archivo propio + botón de prueba. */
export function MomentEffect({
  moment,
  effect,
  media,
  alerts,
  onEffect,
  onMedia,
  onPersist,
  onError,
  locale = 'es',
}: {
  moment: AlertMoment;
  effect: Effect;
  media: string | null;
  alerts: AppConfig['alerts'];
  onEffect: (e: Effect) => void;
  onMedia: (p: string | null) => void;
  onPersist: (alerts: AppConfig['alerts']) => Promise<void>;
  onError: (msg: string) => void;
  locale?: Locale;
}) {
  return (
    <>
      <div className="q-inline">
        <label className="eg-field">
          <span className="eg-field__label">{t(locale, 'settings.alerts.effect')}</span>
          <select value={effect} onChange={(e) => onEffect(e.target.value as Effect)}>
            {EFFECT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {t(locale, o.key)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="eg-btn eg-btn--ghost"
          disabled={effect === 'none' || (effect === 'custom' && !media)}
          onClick={() => testEffect(effect, moment, alerts, onPersist).catch((e) => onError(String(e)))}
        >
          {t(locale, 'settings.alerts.test')}
        </button>
      </div>
      {effect === 'custom' && (
        <div className="eg-field">
          <span className="eg-field__label">{t(locale, 'settings.alerts.file')}</span>
          <div className="q-inline">
            <input type="text" readOnly value={fileName(media) ?? ''} placeholder={t(locale, 'settings.alerts.noFile')} title={media ?? ''} />
            <button
              type="button"
              className="eg-btn eg-btn--ghost"
              onClick={async () => {
                const file = await openDialog({ multiple: false, directory: false, filters: mediaFilters(locale) });
                if (typeof file === 'string') onMedia(file);
              }}
            >
              {t(locale, 'settings.alerts.choose')}
            </button>
            {media && (
              <button type="button" className="eg-btn eg-btn--ghost" onClick={() => onMedia(null)}>
                {t(locale, 'settings.common.remove')}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Tono del aviso de resultado por estado: verde para aceptación, amarillo
 *  para requisitos o incertidumbre y rojo para fallos del envío; neutros
 *  cuando aún no hay intento ni envío automático. */
const EMAIL_STATUS_TONE: Record<EmailStatus, '' | 'warning' | 'success' | 'danger'> = {
  idle: '',
  disabled: '',
  accepted: 'success',
  consentRequired: 'warning',
  configurationMissing: 'warning',
  keyMissing: 'warning',
  keyringError: 'danger',
  authenticationError: 'danger',
  senderRejected: 'danger',
  requestRejected: 'danger',
  rateLimited: 'danger',
  serviceError: 'danger',
  acceptanceUnknown: 'warning',
};

/** Resultado visible de la última acción de email, con el patrón
 *  «eg-notice» del resto de Ajustes. Extraída para poder renderizarla en
 *  pruebas sin montar la ventana completa. */
export function EmailStatusLine({ locale, status }: { locale: Locale; status: EmailStatus }) {
  const tone = EMAIL_STATUS_TONE[status];
  return (
    <p className={tone ? `eg-notice eg-notice--sm eg-notice--${tone}` : 'eg-notice eg-notice--sm'} role="status">
      {t(locale, `settings.alerts.email.status.${status}`)}
    </p>
  );
}

function EmailAlerts({
  locale,
  alerts,
  onAlerts,
  onPersist,
  secrets,
  onSecrets,
}: {
  locale: Locale;
  alerts: AlertsConfig;
  onAlerts: (patch: Partial<AlertsConfig>) => void;
  onPersist: (alerts: AlertsConfig, options?: { emailTest: boolean }) => Promise<void>;
  secrets: SecretStatus;
  onSecrets: () => void;
}) {
  const email = alerts.email ?? emailDefaults;
  const [status, setStatus] = useState<EmailStatus>('idle');
  const [busy, setBusy] = useState(false);
  const update = (patch: Partial<typeof email>) => onAlerts({ email: patchEmail(email, patch) });
  useEffect(() => {
    let alive = true;
    let updated = false;
    const off = listen<EmailStatus>('email-status', ({ payload }) => {
      if (alive) {
        updated = true;
        setStatus(payload);
      }
    }).catch(() => () => {});
    api
      .emailStatus()
      .then((value) => {
        if (alive && !updated) setStatus(value);
      })
      .catch(() => {
        if (alive) setStatus('serviceError');
      });
    return () => {
      alive = false;
      void off.then((stop) => stop()).catch(() => {});
    };
  }, []);
  const test = async () => {
    if (busy) return;
    setBusy(true);
    try {
      setStatus(
        await sendEmailTest(
          email,
          () => onPersist(alerts, { emailTest: true }),
          () => api.sendEmailAlert(null),
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title={t(locale, 'settings.alerts.email.title')}>
      <p className="q-note">{t(locale, 'settings.alerts.email.availability')}</p>
      <p className="q-note">{t(locale, 'settings.alerts.email.privacy')}</p>
      <p className="q-note">{t(locale, 'settings.alerts.email.attempts')}</p>
      <Rows>
        <Toggle label={t(locale, 'settings.alerts.email.consent')} checked={email.consent} onChange={(consent) => update({ consent })} />
        {email.consent && <Toggle label={t(locale, 'settings.alerts.email.enable')} checked={email.enabled} onChange={(enabled) => update({ enabled })} />}
      </Rows>
      <p className="q-note">{t(locale, 'settings.alerts.email.switches')}</p>
      <Field label={t(locale, 'settings.alerts.email.sender')} hint={t(locale, 'settings.alerts.email.senderHint')}>
        <input type="email" autoComplete="off" value={email.sender} onChange={(e) => update({ sender: e.target.value.trim() })} />
      </Field>
      <Field label={t(locale, 'settings.alerts.email.recipient')}>
        <input type="email" autoComplete="off" value={email.recipient} onChange={(e) => update({ recipient: e.target.value.trim() })} />
      </Field>
      <SecretInput
        locale={locale}
        id="resend_api_key"
        label={t(locale, 'settings.alerts.email.key')}
        configured={!!secrets.resend_api_key}
        onSaved={onSecrets}
      />
      {typeof navigator !== 'undefined' && osFromUA(navigator.userAgent) === 'linux' && <p className="q-note">{t(locale, 'settings.alerts.email.linux')}</p>}
      <p className="q-note">{t(locale, 'settings.alerts.email.testHint')}</p>
      <button type="button" className="eg-btn eg-btn--ghost" disabled={busy || !emailReady(email) || !secrets.resend_api_key} onClick={() => void test()}>
        {t(locale, busy ? 'settings.alerts.email.testing' : 'settings.alerts.email.test')}
      </button>
      <EmailStatusLine locale={locale} status={status} />
    </Section>
  );
}

/** Sección «Alertas»: cuándo avisar (dos momentos) y el efecto propio. Extraída
 *  por el mismo motivo que LookSection. */
export function AlertsSection({
  locale,
  alerts,
  onAlerts,
  onPersist,
  onError,
  secrets = {},
  onSecrets = () => {},
}: {
  locale: Locale;
  alerts: AlertsConfig;
  onAlerts: (patch: Partial<AlertsConfig>) => void;
  onPersist: (alerts: AlertsConfig, options?: { emailTest: boolean }) => Promise<void>;
  onError: (msg: string) => void;
  secrets?: SecretStatus;
  onSecrets?: () => void;
}) {
  return (
    <>
      <EmailAlerts locale={locale} alerts={alerts} onAlerts={onAlerts} onPersist={onPersist} secrets={secrets} onSecrets={onSecrets} />
      <Section title={t(locale, 'settings.alerts.when')}>
        <Rows>
          <Toggle label={t(locale, 'settings.alerts.enable')} checked={alerts.enabled} onChange={(v) => onAlerts({ enabled: v })} />
          <Toggle
            label={t(locale, 'settings.alerts.native')}
            hint={t(locale, 'settings.alerts.nativeHint')}
            checked={alerts.native}
            onChange={(v) => onAlerts({ native: v })}
          />
        </Rows>
        <div className="q-moment">
          <h3>{t(locale, 'settings.alerts.exceededTitle')}</h3>
          <Field
            className="q-slider-row"
            label={t(locale, 'settings.alerts.threshold')}
            value={`${Math.round(alerts.threshold)} %`}
            hint={t(locale, 'settings.alerts.thresholdHint')}
          >
            <Slider
              label={t(locale, 'settings.alerts.threshold')}
              min={50}
              max={100}
              step={1}
              value={alerts.threshold}
              onValueChange={(threshold) => onAlerts({ threshold })}
            />
          </Field>
          <MomentEffect
            locale={locale}
            moment="exceeded"
            effect={alerts.exceededEffect}
            media={alerts.exceededMedia}
            alerts={alerts}
            onEffect={(v) => onAlerts({ exceededEffect: v })}
            onMedia={(v) => onAlerts({ exceededMedia: v })}
            onPersist={onPersist}
            onError={onError}
          />
        </div>
        <div className="q-moment">
          <h3>{t(locale, 'settings.alerts.resetTitle')}</h3>
          <Rows>
            <Toggle
              label={t(locale, 'settings.alerts.onReset')}
              hint={t(locale, 'settings.alerts.onResetHint')}
              checked={alerts.onReset}
              onChange={(v) => onAlerts({ onReset: v })}
            />
          </Rows>
          {alerts.onReset && (
            <MomentEffect
              locale={locale}
              moment="reset"
              effect={alerts.resetEffect}
              media={alerts.resetMedia}
              alerts={alerts}
              onEffect={(v) => onAlerts({ resetEffect: v })}
              onMedia={(v) => onAlerts({ resetMedia: v })}
              onPersist={onPersist}
              onError={onError}
            />
          )}
        </div>
      </Section>

      <Section title={t(locale, 'settings.alerts.custom.title')}>
        <p className="q-note">{t(locale, 'settings.alerts.custom.note')}</p>
        <Field label={t(locale, 'settings.alerts.custom.size')}>
          <select value={alerts.mediaSize} onChange={(e) => onAlerts({ mediaSize: e.target.value as MediaSize })}>
            <option value="small">{t(locale, 'settings.alerts.custom.sizeSmall')}</option>
            <option value="medium">{t(locale, 'settings.alerts.custom.sizeMedium')}</option>
            <option value="full">{t(locale, 'settings.alerts.custom.sizeFull')}</option>
          </select>
        </Field>
        <Rows>
          <Toggle
            label={t(locale, 'settings.alerts.custom.sound')}
            hint={t(locale, 'settings.alerts.custom.soundHint')}
            checked={alerts.mediaSound}
            onChange={(v) => onAlerts({ mediaSound: v })}
          />
        </Rows>
      </Section>
    </>
  );
}
