import type { Meter, UsageReport } from './types';
import { providerOf } from './accounts';

/** Live palette: Claude/Codex use quota periods; model/API providers keep ring order. */
export function meterColor(report: UsageReport, meter: Meter, index: number): string {
  const provider = providerOf(report.id);
  if (provider !== 'claude' && provider !== 'codex') return `var(--ring-${(index % 3) + 1})`;

  const seconds = meter.windowSeconds;
  if (seconds != null && seconds > 0) {
    if (seconds >= 6 * 86400 && seconds <= 8 * 86400) return 'var(--ring-1)';
    return seconds < 86400 ? 'var(--ring-2)' : 'var(--ring-3)';
  }
  // Without duration metadata the stable meter id says which period this is (codex may suffix it).
  if (meter.id) {
    if (meter.id === 'session' || meter.id.startsWith('session_')) return 'var(--ring-2)';
    if (meter.id === 'weekly' || meter.id.startsWith('weekly_')) return 'var(--ring-1)';
    return 'var(--ring-3)';
  }
  // Last resort for older reports without an id: the provider's period label.
  if (/^semana\b/i.test(meter.label)) return 'var(--ring-1)';
  if (/^sesión\b/i.test(meter.label)) return 'var(--ring-2)';
  return 'var(--ring-3)';
}

/**
 * Resuelve a hex (#rrggbb) el color de un medidor para las props `color` del DS
 * (ProgressBar/GaugeGroup sólo aceptan hex opaco, no `var(--ring-N)`). La paleta
 * viva es `colors` = [anillo 1, anillo 2, anillo 3] (derivePalette del acento).
 */
export function resolveMeterHex(color: string, colors: readonly [string, string, string]): string {
  const ring = /^var\(--ring-([123])\)$/.exec(color);
  const hex = ring ? colors[Number(ring[1]) - 1] : color.startsWith('var(--popup-primary') ? colors[0] : color;
  // Las props `color` del DS sólo aceptan #rrggbb opaco: cualquier otra cosa cae al anillo 1.
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : colors[0];
}
