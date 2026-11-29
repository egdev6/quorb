export const CAPTURE_TIME = Date.parse('2026-11-20T12:00:00Z');
export const RANDOM_SEED = 322;

// Playwright serializes this function as an init script. Keep it self-contained.
export function installDeterminism({ now, seed, manualFrames }) {
  const NativeDate = globalThis.Date;
  globalThis.Date = new Proxy(NativeDate, {
    apply: () => new NativeDate(now).toString(),
    construct: (target, args, newTarget) => Reflect.construct(target, args.length === 0 ? [now] : args, newTarget),
    get: (target, key, receiver) => (key === 'now' ? () => now : Reflect.get(target, key, receiver)),
  });

  let state = seed >>> 0;
  Math.random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };

  if (!manualFrames) return;

  // The overlay animates a canvas, not CSS. Advance the real Confetti loop by
  // a fixed number of 60 Hz frames, then leave it paused for the screenshot.
  let frame = 0;
  let lastId = 0;
  const callbacks = new Map();
  const time = () => (frame * 1000) / 60;
  Object.defineProperty(globalThis.performance, 'now', { value: time });
  globalThis.requestAnimationFrame = (callback) => {
    callbacks.set(++lastId, callback);
    return lastId;
  };
  globalThis.cancelAnimationFrame = (id) => callbacks.delete(id);
  globalThis.__quorbScreenshotFrames = {
    hasPending: () => callbacks.size > 0,
    advance(count) {
      for (let i = 0; i < count; i++) {
        frame++;
        for (const id of [...callbacks.keys()]) {
          const callback = callbacks.get(id);
          callbacks.delete(id);
          callback?.(time());
        }
      }
    },
  };
}
