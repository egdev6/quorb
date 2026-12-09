import { useState } from 'react';
import { Badge, Button, Notice, Stat } from '@egdev/ui';
import type { Locale, UsageReport } from '../lib/types';
import {
  declaredLabel,
  formatAmount,
  formatBreakdownAmount,
  formatExpiry,
  formatMoney,
  currentMeters,
  isStaleMeter,
  isStaleSpend,
  planLabel,
  staleMark,
  unitLabel,
} from '../lib/format';
import { t } from '../i18n';
import { MeterBar } from './MeterBar';
import { popupMeterColor } from '../lib/popup-preferences';
import { resolveMeterHex } from '../lib/meter-colors';
import { DEFAULT_ACCENT, derivePalette } from '../lib/palette';
import { api } from '../lib/api';
import { ProviderLogo } from './ProviderLogo';
import { ValidityBadge } from './ValidityBadge';

// El tono es identidad visual; el texto del estado sale del catálogo por locale.
const STATUS_TONE: Record<UsageReport['status'], 'success' | 'warning' | 'danger' | 'neutral'> = {
  ok: 'success',
  warning: 'warning',
  error: 'danger',
  needsLogin: 'danger',
  unconfigured: 'neutral',
};

function ActionButton({ report, locale = 'es' }: { report: UsageReport; locale?: Locale }) {
  // Si no se puede abrir el login (p. ej. falta el CLI), se explica aquí mismo.
  const [error, setError] = useState<string | null>(null);
  if (report.action === 'login') {
    return (
      <>
        <Button
          variant="primary"
          size="sm"
          title={report.stale ? t(locale, 'details.action.renewHint') : undefined}
          onClick={() => {
            setError(null);
            api.openLogin(report.id).catch((e) => setError(String(e)));
          }}
        >
          {report.stale ? t(locale, 'details.action.renew') : t(locale, 'details.action.login')}
        </Button>
        {error && <Notice tone="warning" size="sm" role="alert" summary={error} />}
      </>
    );
  }
  if (report.action === 'settings') {
    return (
      <Button variant="secondary" size="sm" onClick={() => api.openSettings().catch(console.error)}>
        {t(locale, 'details.action.configure')}
      </Button>
    );
  }
  return null;
}

/** Cabecera y límites del panel de detalle (ModuleCard --glass del DS). */
export function ProviderCard({
  report,
  locale = 'es',
  colors = derivePalette(DEFAULT_ACCENT),
}: {
  report: UsageReport;
  locale?: Locale;
  colors?: [string, string, string];
}) {
  const { spend } = report;
  const tone = STATUS_TONE[report.status];
  // Los medidores vigentes con porcentaje: la lista que comparte con el orbe y el detalle.
  const currentRings = currentMeters(report).filter((m) => m.percent != null);
  // El saldo que declara el backend (id `balance`): es un saldo, no un límite, así que
  // va en su propia línea, sin barra y sin porcentaje (con su caducidad).
  const balances = report.meters.filter((m) => m.id === 'balance');
  const limits = report.meters.filter((m) => m.id !== 'balance');
  const breakdown = report.breakdown ?? [];
  // El gasto conservado (informe entero viejo) no se presenta como una cifra actual:
  // se ve, pero marcado como viejo y con la hora de su última lectura. La marca es la
  // misma que la de los medidores viejos (un solo texto: `staleMark`).
  const staleSpend = isStaleSpend(report);
  // La marca de lo viejo para el gasto conservado: el importe y su presupuesto son
  // de la misma lectura vieja, así que los dos se marcan igual.
  const spendMark = staleSpend ? (
    // Mismas marcas que los medidores viejos (el CSS no cambia).
    <Badge tone="neutral" className="q-spend__stale" title={t(locale, 'details.staleChipTitle')}>
      {staleMark(report.fetchedAt, locale)}
    </Badge>
  ) : null;
  return (
    <div className="q-card" data-status={report.status} data-provider={report.id}>
      <div className="q-card__head">
        <span className="q-card__logo logo">
          <ProviderLogo id={report.id} name={report.name} icon />
        </span>
        <h2 className="q-card__name">{report.name}</h2>
        {report.plan ? (
          <Badge tone="neutral">{planLabel(report.plan, locale)}</Badge>
        ) : (
          report.status !== 'ok' && <Badge tone={tone}>{t(locale, `details.status.${report.status}`)}</Badge>
        )}
        {report.stale && (
          <Badge tone="neutral" title={t(locale, 'details.staleChipTitle')}>
            {t(locale, 'details.staleChip')}
          </Badge>
        )}
      </div>

      {limits.length > 0 && (
        <div className="q-card__meters">
          {limits.map((m) => {
            // El índice de anillo se cuenta sobre la MISMA lista que usan el orbe y
            // el detalle: los medidores vigentes con porcentaje. Lo viejo no ocupa
            // lugar en la leyenda (ni aporta color ni clave de anillo).
            const index = currentRings.indexOf(m);
            const r = index >= 0 && index < 3 ? index + 1 : null;
            return (
              <MeterBar
                key={m.id || m.label}
                meter={m}
                ring={r}
                color={index >= 0 ? resolveMeterHex(popupMeterColor(report, m, index), colors) : undefined}
                locale={locale}
                // El veredicto de obsolescencia es uno solo (`isStaleMeter`): el
                // medidor lo marca o lo marca el informe entero. La barra no puede
                // saberlo sin el informe, así que se lo pasa quien lo pinta (T46).
                stale={isStaleMeter(report, m)}
              />
            );
          })}
        </div>
      )}

      {balances.length > 0 && (
        <div className="q-card__balances">
          {balances.map((m) => {
            const unit = unitLabel(m.unit, locale);
            const expiry = formatExpiry(m.resetsAt, locale);
            const stale = isStaleMeter(report, m);
            return (
              <div key={m.id || m.label} className={`q-balance${stale ? ' q-balance--stale' : ''}`} data-stale={stale ? 'true' : undefined}>
                <span className="q-balance__label">
                  {declaredLabel(m, locale)}
                  {expiry && <span className="q-balance__expiry">{t(locale, 'details.balanceExpires', { when: expiry })}</span>}
                </span>
                <span className="q-balance__value">
                  {m.used != null ? `${formatAmount(m.used, m.unit, locale)}${unit ? ` ${unit}` : ''}` : '—'}
                  {stale && (
                    <Badge tone="neutral" className="q-balance__stale" title={t(locale, 'details.staleChipTitle')}>
                      {staleMark(m.readAt ?? report.fetchedAt, locale)}
                    </Badge>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {breakdown.length > 0 && (
        <section className="q-breakdown">
          <h4 className="q-breakdown__title">{t(locale, 'details.breakdown.title')}</h4>
          <ul className="q-breakdown__list">
            {breakdown.map((b) => (
              <li className="q-breakdown__item" key={b.label}>
                <span className="q-breakdown__label">{b.label}</span>
                <span className="q-breakdown__value">{formatBreakdownAmount(b, locale)}</span>
              </li>
            ))}
          </ul>
          <p className="q-breakdown__note">{t(locale, 'details.breakdown.note')}</p>
        </section>
      )}

      {spend && (
        <div className="q-card__stats">
          <div className="q-card__stat">
            <Stat size="sm" label={spend.periodLabel} value={formatMoney(spend.amount, spend.currency)} />
            {spendMark}
          </div>
          {spend.budget != null && spend.budget > 0 && (
            <div className="q-card__stat">
              <Stat size="sm" label={t(locale, 'details.budget')} value={formatMoney(spend.budget, spend.currency)} />
              {spendMark}
            </div>
          )}
        </div>
      )}

      <ValidityBadge report={report} locale={locale} />

      {report.message && <Notice tone={report.status === 'ok' || tone === 'neutral' ? 'info' : tone} size="sm" role="status" summary={report.message} />}
      <ActionButton report={report} locale={locale} />
    </div>
  );
}
