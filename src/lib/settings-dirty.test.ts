import { describe, expect, it } from 'vitest';
import type { AppConfig } from './types';
import {
  applyExternalConfig,
  isDirty,
  isSettingsDirty,
  liveConfirmedAfter,
  liveSaveConfig,
  reconcileAfterSave,
  reconcileLive,
  reconcileSaved,
  withCanonicalLive,
} from './settings-dirty';
import { createWriteQueue, enqueueCanonicalConfig } from './settings-save';

const alerts = (over: Partial<AppConfig['alerts']> = {}): AppConfig['alerts'] => ({
  enabled: true,
  native: false,
  threshold: 90,
  exceededEffect: 'none',
  onReset: false,
  resetEffect: 'none',
  exceededMedia: null,
  resetMedia: null,
  mediaSize: 'medium',
  mediaSound: false,
  ...over,
});

const config = (over: Record<string, unknown> = {}): AppConfig =>
  ({
    refreshMinutes: 5,
    orbSize: 48,
    accentColor: '#ff0036',
    providerOrder: ['claude', 'codex'],
    hiddenProviders: [],
    alerts: alerts(),
    ...over,
  }) as unknown as AppConfig;

describe('isDirty', () => {
  it('is false without a canonical baseline, true after an edit and false again on revert', () => {
    const base = config();
    expect(isDirty(null, base)).toBe(false);
    expect(isDirty(base, null)).toBe(false);
    expect(isDirty(base, { ...base })).toBe(false);
    const edited = { ...base, refreshMinutes: 30, alerts: alerts({ native: true }) };
    expect(isDirty(base, edited)).toBe(true);
    expect(isDirty(base, { ...base, providerOrder: ['codex', 'claude'] })).toBe(true);
    expect(isDirty(base, { ...edited, refreshMinutes: base.refreshMinutes, alerts: alerts() })).toBe(false);
  });
});

describe('isDirty con campos vivos', () => {
  const base = config();

  it('treats reset visibility as live personalization and reconciles the confirmed preference', () => {
    const base = config({ showResets: true });
    const draft = config({ showResets: false });
    expect(isDirty(base, draft)).toBe(false);
    expect(reconcileLive(draft, { showResets: false } as Partial<AppConfig>, draft)).toEqual(draft);
    // The canonical response must carry this live field just like compact/opacity.
    const canonical = config({ showResets: true });
    expect(reconcileLive(draft, { showResets: false } as Partial<AppConfig>, canonical)).toEqual(canonical);
  });

  it('no se ensucia si solo cambia un campo vivo (antes y tras el autosave)', () => {
    expect(isDirty(base, { ...base, orbSize: 60 })).toBe(false);
    expect(isDirty(base, { ...base, accentColor: '#00aaff' })).toBe(false);
    // Autosave canónico ya confirmado: la base trae el valor aplicado.
    expect(isDirty({ ...base, orbSize: 60 }, { ...base, orbSize: 60 })).toBe(false);
  });

  it('sigue sucio con una edición normal junto a un cambio vivo', () => {
    expect(isDirty(base, { ...base, refreshMinutes: 30, orbSize: 60 })).toBe(true);
  });

  it('queda limpio al revertir la edición manual con un cambio vivo pendiente', () => {
    const draft = { ...base, refreshMinutes: 30, orbSize: 60 };
    expect(isDirty(base, draft)).toBe(true);
    expect(isDirty(base, { ...draft, refreshMinutes: base.refreshMinutes })).toBe(false);
  });

  it('la llegada del valor vivo canónico no limpia otra suciedad manual', () => {
    const draft = { ...base, refreshMinutes: 30, orbSize: 60 };
    expect(isDirty({ ...base, orbSize: 60 }, draft)).toBe(true);
    expect(isDirty({ ...base, orbSize: 60 }, { ...draft, refreshMinutes: base.refreshMinutes })).toBe(false);
  });

  it('no es sucio sin base canónica', () => {
    expect(isDirty(null, { ...base, orbSize: 60 })).toBe(false);
    expect(isDirty({ ...base, orbSize: 60 }, null)).toBe(false);
  });

  it('ignora los seis controles de personalización inmediata (#97)', () => {
    const lives: Partial<AppConfig>[] = [
      { opacity: 0.5 },
      { compact: true },
      { dockEdge: 'left' },
      { dockOffset: 0.1 },
      { autoHide: true },
      { alwaysOnTop: false },
    ];
    for (const patch of lives) {
      expect(isDirty(base, { ...base, ...patch })).toBe(false);
    }
  });

  it('un cambio vivo pendiente o fallido no ensucia: el manual sigue mandando', () => {
    const draft = { ...base, opacity: 0.4, autoHide: true, refreshMinutes: 30 };
    expect(isDirty(base, draft)).toBe(true);
    // Aunque el autosave aún no confirmó el valor vivo, revertir lo manual limpia.
    expect(isDirty(base, { ...draft, refreshMinutes: base.refreshMinutes })).toBe(false);
    // La llegada del valor vivo canónico no limpia otra suciedad manual.
    expect(isDirty({ ...base, opacity: 0.4 }, { ...draft, opacity: 0.4 })).toBe(true);
  });
});

describe('liveSaveConfig', () => {
  it('persists only the live field from the canonical baseline', () => {
    const base = config();
    const saved = liveSaveConfig(base, { orbSize: 60 });
    expect(saved.orbSize).toBe(60);
    expect(saved.refreshMinutes).toBe(5);
    expect(isDirty(saved, { ...base, orbSize: 60, refreshMinutes: 30 })).toBe(true);
  });
});

describe('withCanonicalLive (B5)', () => {
  it('conserva el borrador manual y adopta el canónico vivo confirmado', () => {
    const base = config();
    const draft = { ...base, refreshMinutes: 30, opacity: 0.94, autoHide: false };
    const out = withCanonicalLive(draft, { opacity: 0.36, autoHide: true });
    // El borrador manual queda intacto; solo los campos vivos toman el canónico.
    expect(out.refreshMinutes).toBe(30);
    expect(out.opacity).toBe(0.36);
    expect(out.autoHide).toBe(true);
  });
});

describe('reconcileLive', () => {
  it('keeps a newer input and manual edits when an older live response arrives', () => {
    const draft = config({ opacity: 0.7, refreshMinutes: 30 });
    const out = reconcileLive(draft, { opacity: 0.3 }, config({ opacity: 0.3 }));
    expect(out.opacity).toBe(0.7);
    expect(out.refreshMinutes).toBe(30);
  });

  it('adopts normalization when the input still matches the submitted patch', () => {
    const draft = config({ opacity: 0.1, refreshMinutes: 30 });
    const out = reconcileLive(draft, { opacity: 0.1 }, config({ opacity: 0.3 }));
    expect(out.opacity).toBe(0.3);
    expect(out.refreshMinutes).toBe(30);
  });
});

describe('isSettingsDirty', () => {
  const base = config();

  it('combines the manual config dirty flag with the autostart draft', () => {
    expect(isSettingsDirty(base, base, true, true)).toBe(false);
    expect(isSettingsDirty(base, { ...base, refreshMinutes: 30 }, true, true)).toBe(true);
    expect(isSettingsDirty(base, base, true, false)).toBe(true);
    expect(isSettingsDirty(base, base, true, true)).toBe(false);
  });

  it('clears the autostart dirty flag when the draft returns to the confirmed value', () => {
    expect(isSettingsDirty(base, base, true, false)).toBe(true);
    expect(isSettingsDirty(base, base, true, true)).toBe(false);
  });

  it('treats an unknown OS basis as not dirty', () => {
    expect(isSettingsDirty(base, base, null, true)).toBe(false);
    expect(isSettingsDirty(base, base, true, null)).toBe(false);
  });

  it('does not clear the autostart dirty flag when only a live field is saved', () => {
    const withLive = { ...base, orbSize: 60 };
    expect(isSettingsDirty(base, withLive, true, false)).toBe(true);
  });
});

describe('reconcileSaved', () => {
  it('adopts the canonical saved values when the draft did not change', () => {
    const base = config({ accentColor: '#AAA' });
    expect(reconcileSaved(base, config({ accentColor: '#aaa' }), base).accentColor).toBe('#aaa');
  });

  it('keeps a live edit made during the save without losing canonical fields', () => {
    const base = config({ orbSize: 48, accentColor: '#AAA' });
    const saved = config({ orbSize: 48, accentColor: '#aaa' });
    const latest = config({ orbSize: 60, accentColor: '#AAA' });
    expect(reconcileSaved(base, saved, latest)).toEqual({ ...saved, orbSize: 60 });
  });

  it('merges nested edits field by field and keeps arrays edited during the save', () => {
    const base = config({ alerts: alerts({ threshold: 90, native: false }) });
    const saved = config({ alerts: alerts({ threshold: 80 }) });
    const latest = config({ alerts: alerts({ threshold: 90, native: true }), providerOrder: ['codex', 'claude'] });
    const out = reconcileSaved(base, saved, latest);
    expect(out.alerts.threshold).toBe(80);
    expect(out.alerts.native).toBe(true);
    expect(out.providerOrder).toEqual(['codex', 'claude']);
  });
});

describe('applyExternalConfig', () => {
  it('no adopta nada cuando el aviso es el eco de los propios autosaves vivos', () => {
    const base = config({ opacity: 0.9 });
    const draft = { ...base, opacity: 0.85 };
    const external = config({ opacity: 0.85 });
    expect(applyExternalConfig(base, draft, external, { opacity: 0.85 })).toBeNull();
  });

  it('adopta el arrastre de la tira en el baseline y en un borrador sin ediciones', () => {
    const base = config({ dockEdge: 'bottom', dockOffset: 0.5, dockMonitor: 'eDP-1', opacity: 0.9 });
    const external = config({ dockEdge: 'right', dockOffset: 0.25, dockMonitor: 'HDMI-A-1', opacity: 0.9 });
    expect(applyExternalConfig(base, base, external, {})).toEqual({ baseline: external, draft: external });
  });

  it('conserva la edición manual sin guardar mientras adopta el cambio externo', () => {
    const base = config({ dockEdge: 'bottom', refreshMinutes: 5 });
    const draft = { ...base, refreshMinutes: 12 };
    const external = config({ dockEdge: 'right', refreshMinutes: 5, compact: true });
    const out = applyExternalConfig(base, draft, external, {});
    expect(out?.baseline).toEqual(external);
    expect(out?.draft).toEqual({ ...external, refreshMinutes: 12 });
  });

  it('un valor vivo confirmado viejo no tapa un cambio externo del mismo campo', () => {
    const base = config({ dockEdge: 'bottom' });
    const external = config({ dockEdge: 'right' });
    const out = applyExternalConfig(base, base, external, { dockEdge: 'bottom' });
    expect(out?.draft.dockEdge).toBe('right');
  });

  it('respeta una edición viva optimista que todavía no llegó al backend', () => {
    const base = config({ opacity: 0.9 });
    const draft = { ...base, opacity: 0.36 };
    const external = config({ opacity: 0.85 });
    const out = applyExternalConfig(base, draft, external, {});
    expect(out?.baseline).toEqual(external);
    expect(out?.draft.opacity).toBe(0.36);
  });
});

describe('liveConfirmedAfter', () => {
  it('sólo devuelve los vivos que cambiaron después de la foto', () => {
    expect(liveConfirmedAfter({ orbSize: 48 }, { orbSize: 64, opacity: 0.9 })).toEqual({ orbSize: 64, opacity: 0.9 });
    expect(liveConfirmedAfter({ dockEdge: 'bottom' }, { dockEdge: 'bottom' })).toEqual({});
  });
});

describe('instantánea del guardado manual con cambio externo (S1c)', () => {
  /** Réplica de `save()` de Settings sobre las funciones reales. */
  const simulate = (o: { baseline: AppConfig; cfg: AppConfig; fresh: AppConfig; liveAtClick: Partial<AppConfig>; liveInQueue: Partial<AppConfig> }) => {
    const live = o.liveAtClick;
    const merged = applyExternalConfig(o.baseline, o.cfg, o.fresh, live);
    const snapshot = merged ? merged.draft : withCanonicalLive(o.cfg, live);
    const cfgDirty = isDirty(merged ? merged.baseline : o.baseline, snapshot);
    let sent: AppConfig | null = null;
    const queue = createWriteQueue();
    const enqueue = (build: () => AppConfig) => queue.run(async () => (sent = build()));
    const run = () => enqueueCanonicalConfig(enqueue, snapshot, merged ? () => liveConfirmedAfter(live, o.liveInQueue) : () => o.liveInQueue);
    /** Paso posterior al guardado: el backend devuelve lo enviado y `latest` es el borrador actual. */
    const afterSave = (latest: AppConfig) => {
      if (!sent) throw new Error('afterSave antes de run()');
      return reconcileAfterSave({ draftAtClick: o.cfg, snapshot, merged: merged !== null, saved: sent, latest });
    };
    return { merged, cfgDirty, run, afterSave, sent: () => sent };
  };

  it('un vivo confirmado en la cola antes del guardado no se pierde', async () => {
    const base = config();
    const sim = simulate({
      baseline: base,
      cfg: { ...base, refreshMinutes: 12 },
      fresh: config({ dockEdge: 'right' }),
      liveAtClick: {},
      liveInQueue: { orbSize: 64 },
    });
    expect(sim.merged).not.toBeNull();
    await sim.run();
    expect(sim.sent()?.orbSize).toBe(64);
    expect(sim.sent()?.refreshMinutes).toBe(12);
  });

  it('un cambio ajeno no ensucia el guardado si la persona no tocó nada', () => {
    const base = config();
    const sim = simulate({
      baseline: base,
      cfg: base,
      fresh: config({ providerOrder: ['codex', 'claude'], dockMonitor: 'HDMI-A-1' }),
      liveAtClick: {},
      liveInQueue: {},
    });
    expect(sim.merged).not.toBeNull();
    expect(sim.cfgDirty).toBe(false);
  });

  it('un vivo confirmado viejo no pisa el cambio externo del mismo campo', async () => {
    const base = config({ dockEdge: 'bottom' });
    const sim = simulate({
      baseline: base,
      cfg: base,
      fresh: config({ dockEdge: 'right' }),
      liveAtClick: { dockEdge: 'bottom' },
      liveInQueue: { dockEdge: 'bottom' },
    });
    await sim.run();
    expect(sim.sent()?.dockEdge).toBe('right');
  });

  describe('reconciliación posterior al guardado', () => {
    const x = ['codex', 'claude'];

    it('un cambio ajeno visto sólo en la lectura fresca no deja el borrador sucio', async () => {
      const base = config();
      const cfg = { ...base, refreshMinutes: 12 };
      const sim = simulate({ baseline: base, cfg, fresh: config({ providerOrder: x }), liveAtClick: {}, liveInQueue: {} });
      expect(sim.merged).not.toBeNull();
      await sim.run();
      const saved = sim.sent() as AppConfig;
      expect(saved.providerOrder).toEqual(x);
      // Ajustes no aplicó la fusión a su estado: el borrador sigue siendo el de antes del clic.
      const draft = sim.afterSave(cfg);
      expect(draft.providerOrder).toEqual(x);
      expect(draft.refreshMinutes).toBe(12);
      expect(isDirty(saved, draft)).toBe(false);
    });

    it('un segundo guardado no revierte el cambio ajeno', async () => {
      const base = config();
      const cfg = { ...base, refreshMinutes: 12 };
      const first = simulate({ baseline: base, cfg, fresh: config({ providerOrder: x }), liveAtClick: {}, liveInQueue: {} });
      await first.run();
      const saved = first.sent() as AppConfig;
      const draft = first.afterSave(cfg);
      // El `config-changed` tardío y el segundo clic: el backend ya tiene lo guardado.
      const second = simulate({ baseline: saved, cfg: draft, fresh: saved, liveAtClick: {}, liveInQueue: {} });
      expect(second.merged).toBeNull();
      await second.run();
      expect(second.sent()?.providerOrder).toEqual(x);
      expect(second.sent()?.refreshMinutes).toBe(12);
    });

    it('con fusión, lo que la persona editó mientras se guardaba se conserva', async () => {
      const base = config();
      const cfg = { ...base, refreshMinutes: 12 };
      const sim = simulate({ baseline: base, cfg, fresh: config({ providerOrder: x }), liveAtClick: {}, liveInQueue: {} });
      await sim.run();
      const saved = sim.sent() as AppConfig;
      const draft = sim.afterSave({ ...cfg, hiddenProviders: ['codex'] });
      expect(draft.hiddenProviders).toEqual(['codex']);
      expect(draft.providerOrder).toEqual(x);
      expect(isDirty(saved, draft)).toBe(true);
    });

    it('sin fusión sigue igual: lo editado durante el guardado se conserva y el resto adopta lo canónico', async () => {
      const base = config();
      const cfg = { ...base, refreshMinutes: 12 };
      const sim = simulate({ baseline: base, cfg, fresh: base, liveAtClick: {}, liveInQueue: {} });
      expect(sim.merged).toBeNull();
      await sim.run();
      const saved = sim.sent() as AppConfig;
      const untouched = sim.afterSave(cfg);
      expect(untouched).toEqual(saved);
      const edited = sim.afterSave({ ...cfg, hiddenProviders: ['codex'] });
      expect(edited.hiddenProviders).toEqual(['codex']);
      expect(edited.refreshMinutes).toBe(12);
    });
  });
});
