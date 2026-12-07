import type { ButtonHTMLAttributes, CSSProperties } from 'react';
import { GaugeGroup, Pressable } from '@egdev/ui';
import type { GaugeGroupItems } from '@egdev/ui';
import type { Locale, Status, UsageReport } from '../lib/types';
import { t } from '../i18n';
import { currentMeters, declaredLabel, formatPercent, hasStaleData, peakMeter } from '../lib/format';
import { meterColor, resolveMeterHex } from '../lib/meter-colors';
import { DEFAULT_ACCENT, derivePalette } from '../lib/palette';
import { ProviderLogo } from './ProviderLogo';
import { ValidityBadge } from './ValidityBadge';
import { validityInfo } from '../lib/validity';
import { resetCreditsInfo } from '../lib/reset-credits';

/** Estado visual del Gauge (EGDEV Foundation): aviso, agotado o sin datos. */
export function gaugeState(report: UsageReport, threshold = 90): 'over' | 'warning' | 'muted' | null {
  const muted = report.status === 'needsLogin' || report.status === 'unconfigured' || report.status === 'error';
  if (muted) return 'muted';
  // El estado se calcula sobre el pico VIGENTE: lo viejo no se presenta como el
  // estado de ahora. Sin ninguna lectura vigente el orbe queda atenuado, pero sólo
  // si hay algún dato viejo detrás que mostrar: una suscripción inactiva sin
  // ninguna lectura sigue avisando con el tono de aviso (no hay nada viejo que atenuar).
  const peak = peakMeter(report);
  if (!peak && hasStaleData(report)) return 'muted';
  const percent = peak?.percent ?? 0;
  if (percent >= 100) return 'over';
  if (percent >= threshold || report.status === 'warning') return 'warning';
  return null;
}

/** Motivo accesible de los tres estados atenuados (#214): falta credencial, sin configurar o error.
 *  Solo `needsLogin` y `unconfigured` tienen acción asociada (login/settings), y esa pareja muestra badge. */
const STATUS_REASON: Partial<Record<Status, 'details.status.needsLogin' | 'details.status.unconfigured' | 'details.status.error'>> = {
  needsLogin: 'details.status.needsLogin',
  unconfigured: 'details.status.unconfigured',
  error: 'details.status.error',
};

/**
 * Círculo de la tira: Button del DS con un GaugeGroup compacto (hasta tres anillos
 * concéntricos + logo en el centro), sin texto. Los detalles se ven en el panel
 * que se abre al pasar el ratón.
 */
export function ProviderGauge({
  report,
  small,
  size,
  active,
  account,
  locale = 'es',
  showResets = true,
  threshold,
  dragging = false,
  order,
  colors = derivePalette(DEFAULT_ACCENT),
  onHover,
  onPointerEnter,
  onPointerLeave,
  onClick,
  pointer,
}: {
  report: UsageReport;
  small: boolean;
  /** Diámetro en px */
  size: number;
  active: boolean;
  /** Número de cuenta cuando el proveedor tiene varias («1», «2»…) */
  account?: string;
  /** Idioma de los títulos accesibles (validez y saldos) */
  locale?: Locale;
  /** Ocultar solo el saldo de resets, no la identidad ni las fechas. */
  showResets?: boolean;
  /** Umbral de aviso (%) */
  threshold?: number;
  /** Paleta viva [anillo 1, anillo 2, anillo 3] en hex: la prop `color` del DS sólo acepta #rrggbb. */
  colors?: [string, string, string];
  onHover: (el: HTMLElement) => void;
  /**
   * Entrada del puntero (#222): solo `mouseenter`. Si no se pasa, la entrada
   * abre como `onHover`; el foco y el clic siguen usando `onHover`.
   */
  onPointerEnter?: (el: HTMLElement) => void;
  /** La salida del puntero por este orbe (#264/S23): el bloqueo se acaba con ella. */
  onPointerLeave?: (el: HTMLElement) => void;
  /**
   * Clic sobre el orbe (#170): ancla el panel. Si no se pasa, el clic abre el
   * panel como hace el hover.
   */
  onClick?: (el: HTMLElement) => void;
  /** Se está arrastrando para reordenar */
  dragging?: boolean;
  /**
   * Posición visual del orbe (#264/L18): sólo afecta al estilo (la propiedad
   * CSS `order`). La vista previa del reordenamiento se pinta así para que el
   * DOM no se reordene: mover un nodo libera la captura del puntero y el
   * arrastre se corta. Fuera del gesto no se pasa y el orbe queda en su sitio
   * natural.
   */
  order?: number;
  /**
   * Manejadores de puntero para reordenar arrastrando.
   *
   * `onPointerCancel` va aparte de `onPointerUp` (#279): una cancelación del
   * sistema no es una suelta y no puede confirmar el reordenamiento.
   */
  pointer?: Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'>;
}) {
  const validity = validityInfo(report, locale);
  const resets = showResets ? resetCreditsInfo(report, locale) : null;
  const state = gaugeState(report, threshold);
  // Motivo del estado atenuado (#214): entra al título accesible entre el nombre y la validez.
  const statusReason = STATUS_REASON[report.status];
  const reasonKey = statusReason ?? (state === 'muted' ? 'details.status.noCurrentReading' : undefined);
  const reason = reasonKey ? t(locale, reasonKey) : null;
  const accessibleTitle = [report.name, reason, validity?.title, resets?.title].filter(Boolean).join(' · ');
  const peak = peakMeter(report);
  // Los anillos se dibujan con los medidores VIGENTES: lo viejo no entra en el
  // estado de ahora. La lista es la misma que usan la tarjeta y el detalle, así
  // que el índice de anillo (y su color) no se descuadra entre superficies.
  const all = currentMeters(report).filter((m) => m.percent != null);
  // Pequeños: un único anillo con el límite más cercano. Con círculos muy pequeños, máximo dos.
  const rings = small ? (peak ? [peak] : []) : all.slice(0, size < 40 ? 2 : 3);
  // Claude/Codex share period colors with the card, pace and history.
  // Model-based providers such as NaN retain ring-order colors, including their compact ring.
  // La prop `color` del DS sólo acepta hex opaco: la paleta viva se resuelve aquí.
  const ringHex = rings.length ? rings.map((meter, index) => resolveMeterHex(meterColor(report, meter, index), colors)) : [colors[0]];
  const items = (rings.length
    ? rings.map((meter, index) => ({
        label: declaredLabel(meter, locale),
        value: Math.max(0, Math.min(100, meter.percent ?? 0)),
        valueText: formatPercent(meter.percent ?? 0),
        color: ringHex[index],
      }))
    : [{ label: report.name, value: 0, valueText: formatPercent(0), color: ringHex[0] }]) as unknown as GaugeGroupItems;

  return (
    <Pressable
      type="button"
      radius="full"
      label={accessibleTitle}
      data-orb=""
      data-id={report.id}
      data-dragging={dragging || undefined}
      data-status={report.status}
      data-account={account}
      data-orb-state={state ?? undefined}
      data-active={active || undefined}
      data-colors={ringHex.join(' ')}
      title={account || reason || validity || resets ? accessibleTitle : undefined}
      aria-expanded={active}
      style={
        {
          '--size': `${size}px`,
          order,
          // Ancla de la insignia de cuenta y sin encogerse en la fila de orbes.
          position: 'relative',
          flex: 'none',
          // El reordenamiento por puntero necesita touch-action none y el feedback
          // de arrastre va en línea: son props del componente, no CSS sobre el DS.
          touchAction: 'none',
          ...(dragging ? { transform: 'scale(1.14)', opacity: 0.85 } : {}),
        } as CSSProperties
      }
      onMouseEnter={(e) => (onPointerEnter ?? onHover)(e.currentTarget)}
      onMouseLeave={(e) => onPointerLeave?.(e.currentTarget)}
      onFocus={(e) => {
        // Windows can restore pointer-acquired focus when the popup hides.
        // Treating that as hover reopens it outside both windows, causing a loop.
        // Keep keyboard focus opening, and leave other platforms unchanged.
        if (/Windows/.test(navigator.userAgent) && !e.currentTarget.matches(':focus-visible')) return;
        onHover(e.currentTarget);
      }}
      onClick={(e) => (onClick ?? onHover)(e.currentTarget)}
      {...pointer}
      // #279: la cancelación del sistema no confirma el reordenamiento: va a
      // su propio handler, no al de la suelta.
      onPointerCancel={pointer?.onPointerCancel}
    >
      {/* El GaugeGroup (div/ol/role=meter) dentro de un <button> es HTML inválido:
          su semántica queda oculta; el nombre accesible vive en aria-label del botón. */}
      <span aria-hidden="true" style={{ display: 'contents' }}>
        <GaugeGroup
          label={report.name}
          items={items}
          size={size}
          density="compact"
          hideList
          center={
            <span className="logo q-orb-logo" style={{ '--q-orb-size': `${size}px` } as CSSProperties}>
              <ProviderLogo id={report.id} name={report.name} />
            </span>
          }
        />
      </span>
      <ValidityBadge report={report} compact showResets={showResets} locale={locale} />
      {/* Badge ámbar (#214): solo los estados con acción; decorativo, el motivo legible va en el título. */}
      {/* Sin badge para `error`: la señal queda solo en el texto accesible. */}
      {report.status === 'needsLogin' || report.status === 'unconfigured' ? <span className="orb__badge" data-kind="action" aria-hidden="true" /> : null}
      {account && (
        <span className="orb__acct" aria-hidden="true">
          {account}
        </span>
      )}
    </Pressable>
  );
}
