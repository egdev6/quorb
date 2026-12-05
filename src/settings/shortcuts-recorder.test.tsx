// @vitest-environment jsdom
// Flujo de grabación de «Atajos» con el `ShortcutRecorder` del DS (#338): el
// botón de grabar del recorder (localizado por su `id` público `q-rec-<id>`,
// que recae en ese botón) arranca la grabación, una combinación capturada
// llega a `onShortcuts` en el formato guardado de Quorb («Ctrl+K»), Escape
// cancela sin tocar `onShortcuts` y el «Quitar» del recorder deja el atajo
// vacío. La conversión { modifiers, key } ↔ «Ctrl+K» se cubre en
// src/lib/shortcuts.test.ts; aquí se prueba solo el cableado del componente.
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ShortcutsSection } from '../Settings';
import type { ShortcutsConfig } from '../lib/types';

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const cfg: ShortcutsConfig = { enabled: true, toggle: 'Ctrl+Alt+H', openPeak: 'Ctrl+Alt+P', refresh: '' };

const render = (onShortcuts: (patch: Partial<ShortcutsConfig>) => void) => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root.render(<ShortcutsSection locale="es" shortcuts={cfg} onShortcuts={onShortcuts} errors={[]} warnings={[]} />);
  });
};

const keydown = (el: Element, init: KeyboardEventInit) => {
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
  });
};

const click = (el: Element) => {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
};

const buttonByText = (scope: ParentNode, text: string): HTMLButtonElement => {
  const btn = [...scope.querySelectorAll('button')].find((b) => b.textContent === text);
  if (!btn) throw new Error(`falta el botón «${text}»`);
  return btn;
};

describe('ShortcutsSection + ShortcutRecorder (jsdom)', () => {
  it('el botón de grabar (id público) inicia la grabación y una combinación llega a onShortcuts como «Ctrl+K»', () => {
    const calls: Partial<ShortcutsConfig>[] = [];
    render((patch) => calls.push(patch));
    const recordBtn = document.getElementById('q-rec-toggle');
    if (!recordBtn) throw new Error('falta el botón de grabar del recorder');
    click(recordBtn);
    keydown(recordBtn, { key: 'k', code: 'KeyK', ctrlKey: true });
    expect(calls).toEqual([{ toggle: 'Ctrl+K' }]);
  });

  it('Escape cancela la grabación sin llamar a onShortcuts', () => {
    const calls: Partial<ShortcutsConfig>[] = [];
    render((patch) => calls.push(patch));
    const recordBtn = document.getElementById('q-rec-refresh');
    if (!recordBtn) throw new Error('falta el botón de grabar del recorder');
    click(recordBtn);
    keydown(recordBtn, { key: 'Escape' });
    keydown(recordBtn, { key: 'x', code: 'KeyX', ctrlKey: true });
    expect(calls).toEqual([]);
  });

  it('el botón de limpiar del recorder deja el atajo vacío', () => {
    const calls: Partial<ShortcutsConfig>[] = [];
    render((patch) => calls.push(patch));
    // Localiza el recorder por su id público (en el botón de grabar) y su fila
    // de la tabla, sin tocar markup interno del DS.
    const recordBtn = document.getElementById('q-rec-toggle');
    const row = recordBtn?.closest('tr');
    if (!row) throw new Error('no se renderizó el ShortcutRecorder');
    click(buttonByText(row, 'Quitar'));
    expect(calls).toEqual([{ toggle: '' }]);
  });
});
