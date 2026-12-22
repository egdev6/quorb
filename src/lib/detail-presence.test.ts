import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDetailPresence, pointInBounds, presenceFromPoint, shouldSampleNativePresence } from './detail-presence';
import type { PointerTarget } from './hover-presence';

/**
 * Deterministic tracker whose rule records what it was told.
 *
 * The tracker observes the native cursor and reports the target; the rule
 * (one place, in the widget) decides what the close timer does (#278). The
 * guarantee under test is therefore the report: what the tracker saw, in
 * order, and what it did not report.
 */
function setup(isOpen: () => boolean = () => true) {
  vi.useFakeTimers();
  const reported: PointerTarget[] = [];
  const applyPresence = vi.fn((target: PointerTarget) => {
    reported.push(target);
  });
  const tracker = createDetailPresence({ isOpen, applyPresence });
  const lastTarget = () => reported[reported.length - 1] ?? 'none';
  return { tracker, applyPresence, reported, lastTarget };
}
afterEach(() => vi.useRealTimers());

describe('createDetailPresence', () => {
  it.each(['widget', 'detail'] as const)('ignores shortcut-only entry into %s before any shortcut', (surface) => {
    const { tracker, applyPresence, reported } = setup();
    tracker.entryDuringShortcutGrace(surface);
    expect(tracker.isAnyInside()).toBe(false);
    expect(applyPresence).not.toHaveBeenCalled();
    // The ignored entry must not reconcile native presence either.
    tracker.sample(false, false);
    expect(reported).toEqual(['outside']);
  });

  it.each(['widget', 'detail'] as const)('consumes shortcut grace on the first entry into %s', (surface) => {
    const { tracker, applyPresence, reported } = setup();
    tracker.beginShortcut();
    tracker.sample(false, false);
    // The shortcut's lifetime: absence cannot close it before the first entry.
    expect(applyPresence).not.toHaveBeenCalled();
    tracker.entryDuringShortcutGrace(surface);
    expect(tracker.isAnyInside()).toBe(true);
    expect(reported).toEqual([surface]);
    tracker.sample(false, false);
    expect(tracker.isAnyInside()).toBe(false);
    expect(reported).toEqual([surface, 'outside']);
  });

  it.each(['widget', 'detail'] as const)('ignores shortcut-only entry into %s after grace was consumed', (surface) => {
    const { tracker, applyPresence, reported } = setup();
    tracker.beginShortcut();
    tracker.sample(true, false);
    // No later DOM entry may change even an already-inside native sample.
    expect(reported).toEqual(['widget']);
    tracker.entryDuringShortcutGrace(surface);
    expect(tracker.isAnyInside()).toBe(true);
    expect(applyPresence).toHaveBeenCalledTimes(1);
    tracker.sample(false, false);
    expect(tracker.isAnyInside()).toBe(false);
    expect(reported).toEqual(['widget', 'outside']);
  });

  it('reporta la ausencia aunque la primera observación ya esté fuera de ambas ventanas', () => {
    const { tracker, reported } = setup();
    tracker.sample(false, false);
    tracker.sample(false, false);
    // Both observations are reported: re-arming a running close is the rule's
    // business, not the tracker's (#278).
    expect(reported).toEqual(['outside', 'outside']);
  });

  it('tras cerrar y reabrir vuelve a informar la primera observación exterior', () => {
    const { tracker, reported } = setup();
    tracker.cursor('widget', true);
    tracker.reset();
    tracker.cursor('widget', false);
    tracker.cursor('detail', false);
    // The tracker forgets with the reset and informs again: the rule is the
    // one that does not re-arm a running close.
    expect(reported).toEqual(['widget', 'outside', 'outside']);
  });

  it('informa el tránsito widget↔panel con la superficie de cada observación', () => {
    const { tracker, reported } = setup();
    tracker.sample(true, false);
    tracker.sample(false, true);
    tracker.sample(true, false);
    expect(reported).toEqual(['widget', 'detail', 'widget']);
    tracker.sample(false, false);
    expect(reported).toEqual(['widget', 'detail', 'widget', 'outside']);
  });

  it('informa cada observación, también la repetida: una evidencia posterior cancela el cierre (#278)', () => {
    const { tracker, reported } = setup();
    tracker.sample(true, false);
    // The same observation again: the pointer is still over the surface, so
    // the rule has to hear it and cancel the close that is pending.
    tracker.sample(true, false);
    expect(reported).toEqual(['widget', 'widget']);
  });

  it('el clic del atajo consume la gracia con la primera entrada y la ausencia ya no la roba', () => {
    const { tracker, reported } = setup();
    tracker.beginShortcut();
    tracker.sample(false, false);
    expect(reported).toEqual([]);
    tracker.entryDuringShortcutGrace('detail');
    expect(reported).toEqual(['detail']);
    tracker.sample(false, false);
    expect(reported).toEqual(['detail', 'outside']);
  });

  it('escenario #154: popup abierto, el DOM no emite mouseleave y el cursor nativo sale de ambas superficies → queda pendiente de cerrar', () => {
    const { tracker, lastTarget } = setup();
    tracker.cursor('widget', true);
    tracker.cursor('widget', false); // sale del widget (tránsito)
    tracker.cursor('detail', true); // entra al panel
    tracker.cursor('detail', false); // sale del panel: fuera de ambas
    expect(lastTarget()).toBe('outside');
  });

  it('no deja cierre pendiente si el cursor sigue dentro del widget', () => {
    const { tracker, lastTarget } = setup();
    tracker.cursor('widget', true);
    tracker.cursor('detail', false);
    expect(lastTarget()).not.toBe('outside');
  });

  it('no deja cierre pendiente si el cursor sigue dentro del panel', () => {
    const { tracker, lastTarget } = setup();
    tracker.cursor('widget', true);
    tracker.cursor('widget', false);
    tracker.cursor('detail', true);
    expect(lastTarget()).toBe('detail');
  });

  it('con el popup cerrado no informa nada', () => {
    const { tracker, applyPresence, lastTarget } = setup(() => false);
    tracker.cursor('widget', true);
    tracker.cursor('widget', false);
    tracker.cursor('detail', true);
    tracker.cursor('detail', false);
    expect(applyPresence).not.toHaveBeenCalled();
    expect(lastTarget()).toBe('none');
  });

  it('la re-entrada dentro del retardo informa la superficie y no la ausencia', () => {
    const { tracker, reported } = setup();
    tracker.cursor('widget', true);
    tracker.cursor('widget', false);
    tracker.cursor('detail', true);
    expect(reported).toEqual(['widget', 'outside', 'detail']);
  });

  it('isAnyInside refleja la unión de ambas superficies', () => {
    const { tracker } = setup();
    expect(tracker.isAnyInside()).toBe(false);
    tracker.cursor('detail', true);
    expect(tracker.isAnyInside()).toBe(true);
    tracker.cursor('detail', false);
    tracker.cursor('widget', true);
    expect(tracker.isAnyInside()).toBe(true);
    tracker.cursor('widget', false);
    expect(tracker.isAnyInside()).toBe(false);
  });

  it('reset olvida la presencia (popup cerrado por otra vía)', () => {
    const { tracker } = setup();
    tracker.cursor('widget', true);
    tracker.reset();
    expect(tracker.isAnyInside()).toBe(false);
    // Tras reset, la re-notificación del mismo valor vuelve a procesarse.
    const { tracker: t2, reported } = setup();
    t2.cursor('widget', true);
    t2.reset();
    t2.cursor('widget', true);
    expect(reported).toEqual(['widget', 'widget']);
  });
});

describe('pointInBounds', () => {
  const b = { x: 100, y: 200, w: 300, h: 150 };
  it('contiene puntos interiores y en el borde izquierdo/superior', () => {
    expect(pointInBounds({ x: 250, y: 275 }, b)).toBe(true);
    expect(pointInBounds({ x: 100, y: 200 }, b)).toBe(true);
  });
  it('excluye bordes derecho/inferior y puntos exteriores', () => {
    expect(pointInBounds({ x: 400, y: 275 }, b)).toBe(false);
    expect(pointInBounds({ x: 250, y: 350 }, b)).toBe(false);
    expect(pointInBounds({ x: 99, y: 275 }, b)).toBe(false);
    expect(pointInBounds({ x: 250, y: 10000 }, b)).toBe(false);
  });
});

describe('presenceFromPoint', () => {
  const widget = { x: 0, y: 0, w: 100, h: 500 };
  const detail = { x: 100, y: 0, w: 330, h: 260 };
  it('clasifica el punto por superficie', () => {
    expect(presenceFromPoint({ x: 50, y: 250 }, widget, detail)).toEqual({ widget: true, detail: false });
    expect(presenceFromPoint({ x: 200, y: 100 }, widget, detail)).toEqual({ widget: false, detail: true });
    expect(presenceFromPoint({ x: 1000, y: 1000 }, widget, detail)).toEqual({ widget: false, detail: false });
  });
  it('con bounds desconocidos la superficie no se puede afirmar', () => {
    expect(presenceFromPoint({ x: 50, y: 250 }, widget, null)).toEqual({ widget: true, detail: false });
    expect(presenceFromPoint({ x: 50, y: 250 }, null, null)).toEqual({ widget: false, detail: false });
  });
});

describe('shouldSampleNativePresence', () => {
  it('solo macOS: en Linux cursorPosition() devuelve (0,0) y cerraria el popup de golpe', () => {
    // El muestreo nativo solo aporta algo donde el Webview pierde el mouseleave
    // del DOM (#154). En Linux/WebKitGTK devuelve (0,0) en vez de fallar, asi que
    // compararlo contra los bounds lee «fuera» y dispara el cierre cada 400 ms.
    expect(shouldSampleNativePresence('macos')).toBe(true);
    expect(shouldSampleNativePresence('windows')).toBe(false);
    expect(shouldSampleNativePresence('linux')).toBe(false);
  });

  it('preserva exactamente el gate que sustituye: /Macintosh|Mac OS X/.test(ua)', () => {
    const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15';
    const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    const LINUX_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15';
    const legacy = (ua: string) => /Macintosh|Mac OS X/.test(ua);
    expect(shouldSampleNativePresence('macos')).toBe(legacy(MAC_UA));
    expect(shouldSampleNativePresence('windows')).toBe(legacy(WINDOWS_UA));
    expect(shouldSampleNativePresence('linux')).toBe(legacy(LINUX_UA));
  });
});
