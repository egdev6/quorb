/**
 * Native cursor presence for the hover detail popup (#154).
 *
 * On macOS a transparent, non-activating Webview can stop delivering DOM
 * mouseleave. The widget therefore samples the global cursor against both
 * native windows. Reconcile the first sample too: a quick exit can happen
 * before sampling starts, on Windows as well as macOS.
 *
 * DOM handlers remain the fast close path; native samples provide a fallback
 * using the same close timer, independently of stale DOM presence flags.
 * A shortcut keeps its eight-second timeout until the first DOM or sampled
 * entry into either surface; subsequent exits use the ordinary close delay.
 *
 * The tracker only **observes** the native cursor and reports what it saw
 * (#278): the rule that decides what the close timer does lives in one
 * place, `applyPresence` in the widget, for every source of presence
 * evidence. While the tracker decided on its own, a close armed by one
 * source could not be cancelled by the other, and a late exit closed the
 * panel with the pointer on it.
 */

import type { PointerTarget } from './hover-presence';
import type { Os } from './os-detect';

export type PresenceSurface = 'widget' | 'detail';

/**
 * Does native presence sampling belong to this platform at all?
 *
 * Only where the DOM stops delivering the signal it is meant to supplement:
 * a transparent, non-activating macOS Webview can drop `mouseleave` (#154).
 * WebKitGTK does not fail there — `cursorPosition()` answers (0,0) — so the
 * sample reads "outside", and every 400 ms tick closes the popup the user
 * just opened. The DOM handlers stay the close path everywhere else.
 */
export function shouldSampleNativePresence(os: Os): boolean {
  return os === 'macos';
}

export interface DetailPresenceHooks {
  /** Popup currently open (a detail state is showing). */
  isOpen(): boolean;
  /**
   * Report what the native observation saw, so the one rule decides (#278).
   *
   * The target is the surface the pointer is on, or `outside` when it is on
   * neither. The tracker does not decide: it observes.
   */
  applyPresence(target: PointerTarget): void;
}

export interface DetailPresence {
  /** Cursor transition for one surface (native or sampled). */
  cursor(surface: PresenceSurface, inside: boolean): void;
  /** Reconcile both surfaces atomically from a complete native sample. */
  sample(widget: boolean, detail: boolean): void;
  /** True while the cursor is over either surface. */
  isAnyInside(): boolean;
  /** Start a shortcut lifetime: absence cannot close it before first entry. */
  beginShortcut(): void;
  /** Consume shortcut grace on entry; otherwise leave native presence and timers untouched. */
  entryDuringShortcutGrace(surface: PresenceSurface): void;
  /** Forget presence (popup closed by another path). */
  reset(): void;
}

export function createDetailPresence(hooks: DetailPresenceHooks): DetailPresence {
  const inside: Record<PresenceSurface, boolean> = { widget: false, detail: false };
  let awaitingEntry = false;

  const reset = () => {
    awaitingEntry = false;
    inside.widget = false;
    inside.detail = false;
  };

  const sample = (widget: boolean, detail: boolean) => {
    const anyInside = widget || detail;
    inside.widget = widget;
    inside.detail = detail;
    if (awaitingEntry) {
      if (!anyInside) return;
      awaitingEntry = false;
    }
    if (!hooks.isOpen()) return;
    // The observation is reported even when it repeats: a later evidence of
    // the pointer over a surface cancels a close that is already pending
    // (#278). Re-arming a running close is the rule's business, not this
    // tracker's (#264/S21).
    hooks.applyPresence(widget ? 'widget' : detail ? 'detail' : 'outside');
  };

  const cursor = (surface: PresenceSurface, next: boolean) => {
    sample(surface === 'widget' ? next : inside.widget, surface === 'detail' ? next : inside.detail);
  };

  return {
    cursor,
    sample,
    isAnyInside() {
      return inside.widget || inside.detail;
    },
    beginShortcut() {
      // A repeated shortcut starts a new initial lifetime too.
      reset();
      awaitingEntry = true;
    },
    entryDuringShortcutGrace(surface) {
      if (awaitingEntry) cursor(surface, true);
    },
    reset,
  };
}

/** True when a global (physical-pixel) point lies inside native window bounds. */
export function pointInBounds(p: { x: number; y: number }, b: { x: number; y: number; w: number; h: number }): boolean {
  return p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h;
}

/**
 * Native presence of the global cursor over the popup surfaces, from one
 * sample. A surface with unknown bounds (`null`: query failed, e.g. Wayland)
 * is left untouched by the caller — sampling degrades, it never guesses.
 */
export function presenceFromPoint(
  point: { x: number; y: number },
  widget: { x: number; y: number; w: number; h: number } | null,
  detail: { x: number; y: number; w: number; h: number } | null,
): { widget: boolean; detail: boolean } {
  return {
    widget: !!widget && pointInBounds(point, widget),
    detail: !!detail && pointInBounds(point, detail),
  };
}
