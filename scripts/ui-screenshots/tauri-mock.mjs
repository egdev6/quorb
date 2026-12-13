// Self-contained for page.addInitScript. Mocks only the IPC this scenario
// uses; implicit or prefix-based fallbacks would hide new frontend commands.
export function installTauriMock({ label: singleWindow, responses, desktop = false }) {
  const frame = desktop ? globalThis.frameElement : null;
  if (desktop && !frame) return; // The simulated desktop itself does not run the app.
  const label = frame ? frame.dataset.captureWindow : singleWindow;
  const channel = frame ? new BroadcastChannel('quorb-capture-desktop') : null;
  let bounds;
  let visible = label === 'widget';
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
  const emit = (event, payload, target) => {
    if (!matches(target)) return;
    for (const [id, listener] of listeners) {
      if (listener.event === event && matches(listener.target)) callbacks.get(listener.handler)?.({ event, id, payload });
    }
  };
  if (channel) {
    channel.onmessage = ({ data: { event, payload, target } }) => emit(event, payload, target);
  }
  const send = (event, payload, target) => {
    emit(event, payload, target);
    channel?.postMessage({ event, payload, target });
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
          send(args.event, args.payload);
          return;
        case 'plugin:event|emit_to':
          send(args.event, args.payload, args.target);
          return;
        case 'set_widget_bounds':
        case 'set_detail_bounds': {
          const { x, y, w, h } = args.bounds;
          bounds = { x, y, w, h };
          if (frame) {
            // The UI performs placement. Only apply the physical bounds it requested.
            const px = (value) => `${value / devicePixelRatio}px`;
            Object.assign(frame.style, { left: px(x), top: px(y), width: px(w), height: px(h) });
          }
          return { status: 'applied', bounds: { ...bounds }, reason: null, read_back: true };
        }
        case 'plugin:window|outer_position':
          if (frame) return { x: bounds?.x ?? 0, y: bounds?.y ?? 0 };
          break;
        case 'plugin:window|inner_size':
        case 'plugin:window|outer_size':
          if (frame) return { width: bounds?.w ?? innerWidth * devicePixelRatio, height: bounds?.h ?? innerHeight * devicePixelRatio };
          break;
        case 'plugin:window|show':
        case 'plugin:window|hide':
          if (frame) {
            visible = command === 'plugin:window|show';
            return;
          }
          break;
        case 'plugin:window|is_visible':
          if (frame) return visible;
          break;
        case 'get_history':
          if (frame && Object.hasOwn(responses, command)) return structuredClone(responses[command].filter(({ p }) => p === args.provider));
          break;
        case 'drag_session_seq':
          // La semilla de la secuencia del arrastre (#314): un número fijo,
          // para que la captura no dependa del reloj.
          return 1_700_000_000_000;
        default:
          break;
      }
      if (Object.hasOwn(responses, command)) return structuredClone(responses[command]);
      unknown.add(command);
      throw new Error(`Unexpected Tauri invoke: ${command}`);
    },
  };

  globalThis.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener };
  globalThis.__quorbScreenshot = {
    emit,
    hasListener: (event) => [...listeners.values()].some((l) => l.event === event && matches(l.target)),
    unknownInvokes: () => [...unknown],
  };
}
