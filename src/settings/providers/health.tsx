import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Notice } from '@egdev/ui';
import { t, type MessageKey } from '../../i18n';
import { api } from '../../lib/api';
import { declaredLabel, formatMoney, formatPercent, isStaleSpend, peakMeter, planLabel } from '../../lib/format';
import type { Locale, UsageReport } from '../../lib/types';

/** Lo que necesita el paso de comprobación: lo guardado, las claves y si hay cambios sin guardar. */
export type HealthProps = {
  /** Config guardada: cuando cambia (al guardar) se vuelve a comprobar. */
  saved: unknown;
  /** Estado de las claves del almacén seguro del sistema. */
  secretsSig: string;
  /** Hay cambios sin guardar en esta cuenta: se comprueba lo guardado. */
  dirty: boolean;
  /** Oculta en el widget (se comprueba igual). */
  hidden: boolean;
  /** Hay un guardado en curso: evita solapar «Conectar» y «Guardar y comprobar». */
  saving: boolean;
  /** Guarda y confirma (`true`) si la config quedó persistida. */
  onSave: () => Promise<boolean>;
  /** Si la cuenta tiene login por CLI, abre el login cuando el report viene con `needsLogin`. */
  onLogin?: () => void;
  /** `true` mientras `onLogin` está en curso: deshabilita el CTA (single-flight). */
  loginBusy?: boolean;
  /** Idioma del paso (`es` si no se indica). */
  locale?: Locale;
};

export type Health = { phase: 'checking' } | { phase: 'done'; report: UsageReport | null } | { phase: 'failed'; error: string };

export function healthSummary(r: UsageReport, locale: Locale = 'es'): string {
  const peak = peakMeter(r);
  const data =
    peak?.percent != null
      ? // El pico va por la etiqueta declarada, no por la cruda: el backend manda el
        // id estable y una etiqueta en su idioma, y el catálogo es quien la traduce.
        t(locale, 'settings.providers.health.peakAt', { label: declaredLabel(peak, locale), percent: formatPercent(peak.percent) })
      : r.spend && !isStaleSpend(r)
        ? `${r.spend.periodLabel}: ${formatMoney(r.spend.amount, r.spend.currency)}`
        : t(locale, 'settings.providers.health.dataReceived');
  // El plan es un id declarado: se enseña su nombre, nunca el id. Un plan libre que
  // el catálogo no conozca se muestra tal cual, como antes.
  const plan = planLabel(r.plan, locale);
  return plan ? `${plan} · ${data}` : data;
}

/**
 * Último paso de cada proveedor y cuenta: consulta la cuenta con lo guardado y dice si
 * funciona y, si no, por qué (sesión caducada, clave rechazada, falta un dato…).
 */
export function HealthStep({
  id,
  saved,
  secretsSig,
  dirty,
  hidden,
  saving,
  onSave,
  onLogin,
  loginBusy,
  refreshKey,
  locale = 'es',
}: HealthProps & { id: string; refreshKey?: unknown }) {
  const [h, setH] = useState<Health>({ phase: 'checking' });
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  // Marca de montaje: una respuesta que llegue tras desmontar no toca el estado.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const run = useCallback(() => {
    const n = ++seq.current;
    setH({ phase: 'checking' });
    api
      .checkProvider(id)
      .then((report) => alive.current && n === seq.current && setH({ phase: 'done', report }))
      .catch((e) => alive.current && n === seq.current && setH({ phase: 'failed', error: String(e) }));
  }, [id]);
  // Al abrir, al guardar, al cambiar una clave o al aparecer la sesión del CLI.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies are intentional re-run triggers.
  useEffect(() => {
    const t = window.setTimeout(run, 300);
    return () => window.clearTimeout(t);
  }, [run, saved, secretsSig, refreshKey]);

  return (
    <HealthStepView
      locale={locale}
      h={h}
      hidden={hidden}
      dirty={dirty}
      busy={busy}
      saving={saving}
      loginBusy={loginBusy}
      onRun={run}
      onSave={() => {
        setBusy(true);
        onSave().finally(() => setBusy(false));
      }}
      onLogin={onLogin}
    />
  );
}

/** Vista del paso de comprobación a partir de su estado. Extraída para poder
 *  renderizar en pruebas cada estado con el locale explícito. */
export function HealthStepView({
  locale,
  h,
  hidden,
  dirty,
  busy,
  saving,
  loginBusy,
  onRun,
  onSave,
  onLogin,
}: {
  locale: Locale;
  h: Health;
  hidden: boolean;
  dirty: boolean;
  busy: boolean;
  saving: boolean;
  loginBusy?: boolean;
  onRun: () => void;
  onSave: () => void;
  onLogin?: () => void;
}) {
  const r = h.phase === 'done' ? h.report : null;
  const hasData = !!r && (r.meters.length > 0 || !!r.spend);
  const state =
    h.phase === 'checking'
      ? 'checking'
      : h.phase === 'failed'
        ? 'error'
        : !r || r.status === 'unconfigured'
          ? 'todo'
          : r.status === 'ok' || (r.status === 'warning' && hasData)
            ? 'ok'
            : r.status === 'error'
              ? 'error'
              : 'warn';
  const titleKey: Record<typeof state, MessageKey> = {
    checking: 'settings.providers.health.checking',
    ok: 'settings.providers.health.ok',
    todo: 'settings.providers.health.todo',
    warn: r?.status === 'needsLogin' ? 'settings.providers.health.needsLogin' : 'settings.providers.health.warn',
    error: 'settings.providers.health.error',
  };
  const title = t(locale, titleKey[state]);
  // El fallo de la comprobación no pisa el diagnóstico del guardado (vive en `saved`).
  const message =
    h.phase === 'failed'
      ? t(locale, 'settings.providers.health.failed', { error: h.error })
      : !r
        ? t(locale, 'settings.providers.health.saveToCheck')
        : r.message;

  return (
    // Sin aria-live en el <li>: el Notice del DS ya deriva role="status"/"alert» y es la
    // única región viva del paso (añadir aria-live aquí anunciaría el aviso dos veces).
    <li data-done={state === 'ok' || undefined} data-state={state}>
      <b>{title}</b>
      {state === 'ok' && r && (
        <span>
          {healthSummary(r, locale)}
          {hidden && t(locale, 'settings.providers.health.hiddenSuffix')}
        </span>
      )}
      {state === 'checking' && <span>{t(locale, 'settings.providers.health.consulting')}</span>}
      {message && state !== 'checking' && (
        // Notice es un <div>: el envoltorio no puede ser <span>.
        <div className="q-steps__notice">
          <Notice
            tone={state === 'ok' ? 'info' : state === 'error' ? 'danger' : 'warning'}
            size="sm"
            role={state === 'ok' ? undefined : 'alert'}
            summary={message}
          />
        </div>
      )}
      {dirty && <span className="q-note">{t(locale, 'settings.providers.health.dirtyNote')}</span>}
      <span className="q-steps__actions">
        {dirty ? (
          <Button variant="secondary" size="sm" disabled={busy || saving} onClick={onSave}>
            {t(locale, 'settings.providers.health.saveAndCheck')}
          </Button>
        ) : (
          <Button variant="neutral" size="sm" disabled={state === 'checking'} onClick={onRun}>
            {t(locale, 'settings.providers.health.checkNow')}
          </Button>
        )}
        {state === 'warn' && r?.status === 'needsLogin' && onLogin && (
          <Button variant="primary" size="sm" disabled={busy || saving || loginBusy} onClick={onLogin}>
            {t(locale, 'settings.providers.health.login')}
          </Button>
        )}
      </span>
    </li>
  );
}
