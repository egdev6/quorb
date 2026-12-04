// Convierte una pulsación en el formato de atajos globales de Tauri («Ctrl+Alt+U»).

const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta', 'AltGraph', 'OS']);

interface KeyLike {
  key: string;
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

function keyName(code: string): string | null {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^Numpad[0-9]$/.test(code)) return code;
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) return code;
  const map: Record<string, string> = {
    Space: 'Space',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
    Home: 'Home',
    End: 'End',
    PageUp: 'PageUp',
    PageDown: 'PageDown',
    Insert: 'Insert',
    Delete: 'Delete',
    Minus: 'Minus',
    Equal: 'Equal',
    Comma: 'Comma',
    Period: 'Period',
    Slash: 'Slash',
    Backquote: 'Backquote',
  };
  return map[code] ?? null;
}

/**
 * Devuelve la combinación («Ctrl+Alt+U») o null si aún no es válida:
 * hace falta una tecla normal y, salvo F1–F24, al menos Ctrl, Alt o Win.
 */
export function comboFromEvent(e: KeyLike): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null;
  const key = keyName(e.code);
  if (!key) return null;
  const isFn = /^F\d+$/.test(key);
  if (!isFn && !e.ctrlKey && !e.altKey && !e.metaKey) return null;
  const mods = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Super'].filter(Boolean);
  return [...mods, key].join('+');
}

/** ¿Estamos en macOS? Para la visualización de atajos con símbolos del sistema. */
export function isMacLike(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPhone|iPad/.test(navigator.platform || '') || /Macintosh/.test(navigator.userAgent || '');
}

const MAC_SYMBOLS: Record<string, string> = { Ctrl: '⌃', Alt: '⌥', Shift: '⇧', Super: '⌘' };

/**
 * Para mostrarlo bonito: «Ctrl + Alt + U», «Win» en vez de «Super».
 * En macOS usa los símbolos del sistema y sin separadores: «⌃⌥U», «⌘⇧R».
 * El valor guardado no cambia: es solo la capa de visualización.
 */
export function prettyCombo(combo: string, mac: boolean = isMacLike()): string {
  if (mac) {
    return combo
      .split('+')
      .map((k) => MAC_SYMBOLS[k] ?? k)
      .join('');
  }
  return combo
    .split('+')
    .map((k) => (k === 'Super' ? 'Win' : k))
    .join(' + ');
}

// ── Conversión con el formato normalizado del ShortcutRecorder del DS ──
// El DS guarda { modifiers: ['ctrl','alt',…], key } (tecla de e.key: letras en
// minúscula, ' ' → 'Space', teclas nombradas sin tocar); Quorb guarda «Ctrl+Alt+U».
// La conversión vive del lado de la app, como indica la doc del componente.

import type { ShortcutModifier, ShortcutRecorderValue } from '@egdev/ui';

const MOD_TO_RECORDER: Record<string, ShortcutModifier> = { Ctrl: 'ctrl', Alt: 'alt', Shift: 'shift', Super: 'meta', Win: 'meta' };
const RECORDER_TO_MOD: Record<ShortcutModifier, string> = { ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift', meta: 'Super' };
// El DS nombra las flechas «ArrowUp»; el formato de Quorb (vía e.code) usa «Up».
const REC_KEY_TO_QUORB: Record<string, string> = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right' };
const QUORB_KEY_TO_REC: Record<string, string> = { Up: 'ArrowUp', Down: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight' };

/** «Ctrl+Alt+U» → { modifiers: ['ctrl','alt'], key: 'u' }. null si no hay modificador
 *  (el recorder exige al menos uno; un F1–F24 suelto no se puede representar). */
export function comboToRecorder(combo: string): ShortcutRecorderValue | null {
  if (!combo) return null;
  const parts = combo.split('+');
  const key = parts[parts.length - 1];
  const modifiers = parts
    .slice(0, -1)
    .map((m) => MOD_TO_RECORDER[m])
    .filter((m): m is ShortcutModifier => Boolean(m));
  if (modifiers.length === 0) return null;
  const recKey = QUORB_KEY_TO_REC[key] ?? (/^[A-Z]$/.test(key) ? key.toLowerCase() : key);
  return { modifiers: modifiers as [ShortcutModifier, ...ShortcutModifier[]], key: recKey };
}

/** Inverso de comboToRecorder: { modifiers: ['ctrl'], key: 'ArrowUp' } → «Ctrl+Up». null → '' (borrado). */
export function recorderToCombo(value: ShortcutRecorderValue | null): string {
  if (!value) return '';
  const mods = value.modifiers.map((m) => RECORDER_TO_MOD[m]);
  const key = REC_KEY_TO_QUORB[value.key] ?? (/^[a-z]$/.test(value.key) ? value.key.toUpperCase() : value.key);
  return [...mods, key].join('+');
}
