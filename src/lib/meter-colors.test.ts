import { describe, expect, it } from 'vitest';
import { meterColor, resolveMeterHex } from './meter-colors';
import type { Meter, UsageReport } from './types';

const meter = (id: string, label: string, windowSeconds: number | null = null): Meter => ({
  id,
  label,
  percent: 10,
  used: null,
  limit: null,
  unit: null,
  resetsAt: null,
  windowSeconds,
});
const report = (id = 'claude'): UsageReport => ({
  id,
  name: id,
  kind: 'subscription',
  status: 'ok',
  plan: null,
  meters: [],
  spend: null,
  message: null,
  action: null,
  fetchedAt: '',
});

describe('meterColor without window duration', () => {
  it.each(['claude', 'codex'])('decides by meter id for %s, whatever the label says', (provider) => {
    const r = report(provider);
    expect(meterColor(r, meter('session', 'Session · 5 h'), 0)).toBe('var(--ring-2)');
    for (const id of ['weekly', 'weekly_opus', 'weekly_sonnet', 'weekly_apps']) {
      expect(meterColor(r, meter(id, 'Translated label'), 0)).toBe('var(--ring-1)');
    }
    expect(meterColor(r, meter('extra_usage', 'Extra usage'), 0)).toBe('var(--ring-3)');
    expect(meterColor(r, meter('credits', 'Credits'), 0)).toBe('var(--ring-3)');
  });

  it('lets the id win over a conflicting label', () => {
    expect(meterColor(report(), meter('weekly', 'Sesión · 5 h'), 0)).toBe('var(--ring-1)');
    expect(meterColor(report(), meter('session', 'Semana · todos'), 0)).toBe('var(--ring-2)');
  });

  it('keeps the label regex only as the last fallback for an empty id', () => {
    expect(meterColor(report(), meter('', 'Semana · todos'), 0)).toBe('var(--ring-1)');
    expect(meterColor(report(), meter('', 'Sesión · 5 h'), 0)).toBe('var(--ring-2)');
    expect(meterColor(report(), meter('', 'Extra'), 0)).toBe('var(--ring-3)');
  });

  it('keeps duration ahead of the id', () => {
    expect(meterColor(report(), meter('session', 'x', 7 * 86400), 0)).toBe('var(--ring-1)');
  });
});

describe('resolveMeterHex', () => {
  const colors = ['#ff0036', '#22d3ee', '#a3e635'] as const;
  it('resolves ring vars and the popup primary to palette hex', () => {
    expect(resolveMeterHex('var(--ring-1)', colors)).toBe('#ff0036');
    expect(resolveMeterHex('var(--ring-3)', colors)).toBe('#a3e635');
    expect(resolveMeterHex('var(--popup-primary, #ff0036)', colors)).toBe('#ff0036');
  });
  it('passes opaque hex through', () => {
    expect(resolveMeterHex('#FFFFFF', colors)).toBe('#FFFFFF');
  });
  it('falls back to the first ring for anything the DS color prop would reject', () => {
    expect(resolveMeterHex('var(--color-status-danger)', colors)).toBe('#ff0036');
    expect(resolveMeterHex('red', colors)).toBe('#ff0036');
    expect(resolveMeterHex('#fff', colors)).toBe('#ff0036');
    expect(resolveMeterHex('rgb(255 0 54)', colors)).toBe('#ff0036');
  });
});
