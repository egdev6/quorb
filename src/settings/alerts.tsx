import { useEffect, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { currentMonitor } from '@tauri-apps/api/window';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { Button, Field, Input, Notice, Select, Slider, type NoticeTone } from '@egdev/ui';
import { t, type MessageKey } from '../i18n';
import { api } from '../lib/api';
import { emailDefaults, emailReady, patchEmail, sendEmailTest } from '../lib/email';
import { osFromUA } from '../lib/os-detect';
import type { AlertMoment, AlertsConfig, AppConfig, Effect, EmailStatus, Locale, MediaSize, SecretStatus } from '../lib/types';
import { Rows, SecretInput, Section, Toggle } from './ui';

export const EFFECT_OPTIONS: { value: Effect; key: MessageKey }[] = [
  { value: 'confetti', key: 'settings.alerts.effectConfetti' },
  { value: 'glow', key: 'settings.alerts.effectGlow' },
  { value: 'custom', key: 'settings.alerts.effectCustom' },
  { value: 'none', key: 'settings.alerts.effectNone' },
];

/** Opciones del tamaño del efecto propio; las etiquetas se traducen por clave. */
export const MEDIA_SIZE_OPTIONS: { value: MediaSize; key: MessageKey }[] = [
  { value: 'small', key: 'settings.alerts.custom.sizeSmall' },
  { value: 'medium', key: 'settings.alerts.custom.sizeMedium' },
  { value: 'full', key: 'settings.alerts.custom.sizeFull' },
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
        <Field label={t(locale, 'settings.alerts.effect')}>
          <Select
            options={EFFECT_OPTIONS.map((o) => ({ value: o.value, label: t(locale, o.key) }))}
            value={effect}
            onValueChange={(v) => onEffect(v as Effect)}
          />
        </Field>
        <Button
          size="sm"
          variant="neutral"
          disabled={effect === 'none' || (effect === 'custom' && !media)}
          onClick={() => testEffect(effect, moment, alerts, onPersist).catch((e) => onError(String(e)))}
        >
          {t(locale, 'settings.alerts.test')}
        </Button>
      </div>
      {effect === 'custom' && (
        <div className="q-inline">
          <Field label={t(locale, 'settings.alerts.file')}>
            <Input type="text" readOnly value={fileName(media) ?? ''} placeholder={t(locale, 'settings.alerts.noFile')} title={media ?? ''} />
          </Field>
          <Button
            size="sm"
            variant="neutral"
            onClick={async () => {
              const file = await openDialog({ multiple: false, directory: false, filters: mediaFilters(locale) });
              if (typeof file === 'string') onMedia(file);
            }}
          >
            {t(locale, 'settings.alerts.choose')}
          </Button>
          {media && (
            <Button size="sm" variant="neutral" onClick={() => onMedia(null)}>
              {t(locale, 'settings.common.remove')}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

/** Tono del aviso de resultado por estado: verde para aceptación, amarillo
 *  para requisitos o incertidumbre y rojo para fallos del envío; neutros
 *  cuando aún no hay intento ni envío automático. */
const EMAIL_STATUS_TONE: Record<EmailStatus, NoticeTone> = {
  idle: 'neutral',
  disabled: 'neutral',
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

/** Resultado visible de la última acción de email. Extraída para poder
 *  renderizarla en pruebas sin montar la ventana completa. */
export function EmailStatusLine({ locale, status }: { locale: Locale; status: EmailStatus }) {
  return <Notice size="sm" tone={EMAIL_STATUS_TONE[status]} role="status" summary={t(locale, `settings.alerts.email.status.${status}`)} />;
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
        <Input type="email" autoComplete="off" value={email.sender} onChange={(e) => update({ sender: e.target.value.trim() })} />
      </Field>
      <Field label={t(locale, 'settings.alerts.email.recipient')}>
        <Input type="email" autoComplete="off" value={email.recipient} onChange={(e) => update({ recipient: e.target.value.trim() })} />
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
      <Button variant="neutral" disabled={busy || !emailReady(email) || !secrets.resend_api_key} onClick={() => void test()}>
        {t(locale, busy ? 'settings.alerts.email.testing' : 'settings.alerts.email.test')}
      </Button>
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
            readout={`${Math.round(alerts.threshold)} %`}
            hint={t(locale, 'settings.alerts.thresholdHint')}
          >
            <Slider
              label={t(locale, 'settings.alerts.threshold')}
              min={50}
              max={100}
              step={1}
              value={alerts.threshold}
              onValueChange={(v) => onAlerts({ threshold: v })}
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
          <Select
            options={MEDIA_SIZE_OPTIONS.map((o) => ({ value: o.value, label: t(locale, o.key) }))}
            value={alerts.mediaSize}
            onValueChange={(v) => onAlerts({ mediaSize: v as MediaSize })}
          />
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
