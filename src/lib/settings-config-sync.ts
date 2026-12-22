import { applyExternalConfig } from './settings-dirty';
import type { AppConfig } from './types';

// Ajustes sigue los cambios de config de otros: relee la verdad canónica y la
// adopta sin pisar el borrador.

/** Lo que la suscripción necesita del estado de Ajustes en el momento del aviso. */
export interface ConfigSyncState {
  baseline: AppConfig;
  draft: AppConfig;
  /** Valores vivos ya confirmados por Ajustes en esta ventana. */
  live: Partial<AppConfig>;
}

export interface ConfigSyncOptions {
  /** Se suscribe al aviso del backend; resuelve al desuscribirse. */
  listen: (onChange: () => void) => Promise<() => void>;
  /** Lee la config canónica del backend. */
  getConfig: () => Promise<AppConfig>;
  /** Estado actual de Ajustes, o `null` mientras carga o si ya no está. */
  current: () => ConfigSyncState | null;
  /** Adopta un cambio externo ya fusionado (baseline y borrador). */
  apply: (next: { baseline: AppConfig; draft: AppConfig }) => void;
}

export interface ConfigSync {
  /** Deja de escuchar e ignora las respuestas en vuelo. */
  dispose(): void;
}

export function createConfigSync(options: ConfigSyncOptions): ConfigSync {
  let disposed = false;
  let generation = 0;
  let unlisten: (() => void) | undefined;

  const onChange = () => {
    const seen = ++generation;
    options
      .getConfig()
      .then((external) => {
        // Una lectura que contesta después de otra más nueva no pisa la nueva.
        if (disposed || seen !== generation) return;
        const state = options.current();
        if (!state) return;
        const next = applyExternalConfig(state.baseline, state.draft, external, state.live);
        if (next) options.apply(next);
      })
      .catch(() => {});
  };

  options
    .listen(onChange)
    .then((off) => {
      if (disposed) off();
      else unlisten = off;
    })
    .catch(() => {});

  return {
    dispose() {
      disposed = true;
      generation++;
      unlisten?.();
      unlisten = undefined;
    },
  };
}
