import { describe, expect, it, vi } from 'vitest';
import { createConfigSync, type ConfigSyncState } from './settings-config-sync';
import type { AppConfig } from './types';

const cfg = (over: Record<string, unknown> = {}): AppConfig =>
  ({
    refreshMinutes: 5,
    orbSize: 48,
    accentColor: '#ff0036',
    providerOrder: ['claude', 'codex'],
    hiddenProviders: [],
    dockEdge: 'bottom',
    dockOffset: 0.5,
    dockMonitor: 'eDP-1',
    ...over,
  }) as unknown as AppConfig;

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Escucha simulada: guarda el aviso del backend y registra la desuscripción. */
function fakeListen() {
  let onChange: (() => void) | null = null;
  const off = vi.fn();
  return {
    listen: (fn: () => void) => {
      onChange = fn;
      return Promise.resolve(off);
    },
    fire: () => onChange?.(),
    off,
  };
}

describe('createConfigSync', () => {
  it('adopta el cambio externo cuando llega el aviso', async () => {
    const base = cfg();
    const state: ConfigSyncState = { baseline: base, draft: base, live: {} };
    const external = cfg({ dockEdge: 'right', dockOffset: 0.25, dockMonitor: 'HDMI-A-1' });
    const events = fakeListen();
    const apply = vi.fn((next: { baseline: AppConfig; draft: AppConfig }) => {
      state.baseline = next.baseline;
      state.draft = next.draft;
    });
    const sync = createConfigSync({
      listen: events.listen,
      getConfig: () => Promise.resolve(external),
      current: () => state,
      apply,
    });
    await flush();
    events.fire();
    await flush();
    expect(apply).toHaveBeenCalledWith({ baseline: external, draft: external });
    sync.dispose();
  });

  it('descarta una lectura vieja que contesta después de una más nueva', async () => {
    const base = cfg();
    const state: ConfigSyncState = { baseline: base, draft: base, live: {} };
    const reads: Array<(config: AppConfig) => void> = [];
    const events = fakeListen();
    const apply = vi.fn((next: { baseline: AppConfig; draft: AppConfig }) => {
      state.baseline = next.baseline;
      state.draft = next.draft;
    });
    const sync = createConfigSync({
      listen: events.listen,
      getConfig: () => new Promise<AppConfig>((resolve) => reads.push(resolve)),
      current: () => state,
      apply,
    });
    await flush();
    events.fire();
    events.fire();
    const newer = cfg({ dockEdge: 'left' });
    const older = cfg({ dockEdge: 'right' });
    reads[1](newer);
    await flush();
    reads[0](older);
    await flush();
    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledWith({ baseline: newer, draft: newer });
    sync.dispose();
  });

  it('no adopta nada si Ajustes todavía no cargó la config', async () => {
    const events = fakeListen();
    const apply = vi.fn();
    const sync = createConfigSync({
      listen: events.listen,
      getConfig: () => Promise.resolve(cfg({ dockEdge: 'right' })),
      current: () => null,
      apply,
    });
    await flush();
    events.fire();
    await flush();
    expect(apply).not.toHaveBeenCalled();
    sync.dispose();
  });

  it('no adopta el eco de los propios autosaves vivos', async () => {
    const base = cfg({ opacity: 0.9 });
    const state: ConfigSyncState = { baseline: base, draft: { ...base, opacity: 0.85 }, live: { opacity: 0.85 } };
    const events = fakeListen();
    const apply = vi.fn();
    const sync = createConfigSync({
      listen: events.listen,
      getConfig: () => Promise.resolve(cfg({ opacity: 0.85 })),
      current: () => state,
      apply,
    });
    await flush();
    events.fire();
    await flush();
    expect(apply).not.toHaveBeenCalled();
    sync.dispose();
  });

  it('desuscribe y descarta las lecturas en vuelo al desmontar', async () => {
    const base = cfg();
    const state: ConfigSyncState = { baseline: base, draft: base, live: {} };
    const events = fakeListen();
    let resolveRead: ((config: AppConfig) => void) | undefined;
    const apply = vi.fn();
    const sync = createConfigSync({
      listen: events.listen,
      getConfig: () => new Promise<AppConfig>((resolve) => (resolveRead = resolve)),
      current: () => state,
      apply,
    });
    await flush();
    events.fire();
    sync.dispose();
    expect(events.off).toHaveBeenCalled();
    resolveRead?.(cfg({ dockEdge: 'right' }));
    await flush();
    expect(apply).not.toHaveBeenCalled();
  });

  it('se desuscribe al instante si el componente se va antes de que resuelva listen', async () => {
    const base = cfg();
    let resolveListen: ((off: () => void) => void) | undefined;
    const off = vi.fn();
    const sync = createConfigSync({
      listen: () => new Promise<() => void>((resolve) => (resolveListen = resolve)),
      getConfig: () => Promise.resolve(base),
      current: () => ({ baseline: base, draft: base, live: {} }),
      apply: vi.fn(),
    });
    sync.dispose();
    resolveListen?.(off);
    await flush();
    expect(off).toHaveBeenCalled();
  });
});
