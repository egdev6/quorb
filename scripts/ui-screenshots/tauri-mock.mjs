// Self-contained for page.addInitScript. Mocks only the IPC this scenario
// uses; implicit or prefix-based fallbacks would hide new frontend commands.
export function installTauriMock({ label, responses }) {
  const callbacks = new Map();
  const listeners = new Map();
  const unknown = new Set();
  let callbackId = 0;
  let listenerId = 0;

  const matches = (target) => !target || target.kind === 'Any' || target.label === label;
  const unregisterListener = (event, id) => {
    const listener = listeners.get(id);
    if (listener?.event !== event) return;
    listeners.delete(id);
    callbacks.delete(listener.handler);
  };
  const emit = (event, payload) => {
    for (const [id, listener] of listeners) {
      if (listener.event === event && matches(listener.target)) callbacks.get(listener.handler)?.({ event, id, payload });
    }
  };

  globalThis.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label }, currentWebview: { label, windowLabel: label } },
    transformCallback(callback, once = false) {
      const id = ++callbackId;
      callbacks.set(id, (event) => {
        if (once) callbacks.delete(id);
        callback?.(event);
      });
      return id;
    },
    unregisterCallback: (id) => callbacks.delete(id),
    async invoke(command, args = {}) {
      switch (command) {
        case 'plugin:event|listen':
          listeners.set(++listenerId, args);
          return listenerId;
        case 'plugin:event|unlisten':
          unregisterListener(args.event, args.eventId);
          return;
        case 'plugin:event|emit':
          emit(args.event, args.payload);
          return;
        case 'plugin:event|emit_to':
          if (matches(args.target)) emit(args.event, args.payload);
          return;
        case 'set_widget_bounds':
        case 'set_detail_bounds': {
          const { x, y, w, h } = args.bounds;
          return { status: 'applied', bounds: { x, y, w, h }, reason: null, read_back: true };
        }
        case 'drag_session_seq':
          // La semilla de la secuencia del arrastre (#314): un número fijo,
          // para que la captura no dependa del reloj.
          return 1_700_000_000_000;
        default:
          if (Object.hasOwn(responses, command)) return structuredClone(responses[command]);
          unknown.add(command);
          throw new Error(`Unexpected Tauri invoke: ${command}`);
      }
    },
  };

  globalThis.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener };
  globalThis.__quorbScreenshot = {
    emit,
    hasListener: (event) => [...listeners.values()].some((l) => l.event === event && matches(l.target)),
    unknownInvokes: () => [...unknown],
  };
}
