// @vitest-environment jsdom
// Selector de idioma del primer arranque (#235, S8). Sin idioma elegido no hay
// textos traducibles: solo nombres nativos, sin foco ni selección previa (P4) y
// sin detectar el idioma del sistema.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import capability from '../src-tauri/capabilities/locale-picker.json';
import { api } from './lib/api';
import { fitToContent, LocalePicker, logicalPerCssPx, MIN_HEIGHT, MIN_WIDTH, PICKER_OPTIONS } from './LocalePicker';

// El efecto de medición usa la ventana de Tauri; en jsdom se sustituye por un doble sin IPC.
vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => ({
    scaleFactor: async () => 1,
    innerSize: async () => ({ toLogical: () => ({ width: 420, height: 240 }) }),
    setSize: async () => {},
  }),
}));

describe('fitToContent (P1)', () => {
  it('clamps content smaller than the minimum to 420x240', () => {
    expect(fitToContent(300, 100)).toEqual({ width: 420, height: 240 });
    expect(MIN_WIDTH).toBe(420);
    expect(MIN_HEIGHT).toBe(240);
  });

  it('takes the content size when it is above the minimum, rounding up', () => {
    expect(fitToContent(560, 380)).toEqual({ width: 560, height: 380 });
    expect(fitToContent(500.2, 300.1)).toEqual({ width: 501, height: 301 });
  });

  it('clamps each axis independently', () => {
    expect(fitToContent(600, 100)).toEqual({ width: 600, height: 240 });
    expect(fitToContent(100, 400)).toEqual({ width: 420, height: 400 });
  });

  it('falls back to the minimum for non-finite measurements', () => {
    expect(fitToContent(Number.NaN, Number.NaN)).toEqual({ width: 420, height: 240 });
    expect(fitToContent(Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY)).toEqual({ width: 420, height: 240 });
  });
});

describe('logicalPerCssPx (T8b round 2)', () => {
  it('is identity when devicePixelRatio equals scaleFactor', () => {
    expect(logicalPerCssPx(1, 1)).toBe(1);
    expect(logicalPerCssPx(2, 2)).toBe(1);
  });

  it('returns the zoom factor when the page is zoomed (text scaling)', () => {
    expect(logicalPerCssPx(2.5, 1)).toBe(2.5);
    expect(logicalPerCssPx(2, 2.5)).toBeCloseTo(0.8, 10);
  });

  it('falls back to 1 for non-finite or non-positive scale factors', () => {
    expect(logicalPerCssPx(2, 0)).toBe(1);
    expect(logicalPerCssPx(2, Number.NaN)).toBe(1);
    expect(logicalPerCssPx(2, Number.POSITIVE_INFINITY)).toBe(1);
    expect(logicalPerCssPx(Number.NaN, 1)).toBe(1);
  });
});

describe('LocalePicker', () => {
  it('offers exactly Español and English, in that order', () => {
    expect(PICKER_OPTIONS).toEqual([
      { locale: 'es', label: 'Español' },
      { locale: 'en', label: 'English' },
    ]);
  });

  it('renders both native names and the neutral title, with no preselected option', () => {
    const html = renderToStaticMarkup(<LocalePicker />);
    expect(html).toContain('>Español<');
    expect(html).toContain('>English<');
    expect(html).toContain('Quorb');
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).not.toContain('autofocus');
    expect(html).not.toContain('eg-btn--primary');
  });

  it('grants the picker only the window permissions it uses', () => {
    // Solo ajusta tamaño y lee medidas; cerrar y elegir pasan por Rust y `choose_locale`.
    expect(capability.windows).toEqual(['locale']);
    expect(capability.permissions).toEqual(['core:default', 'core:window:allow-set-size']);
  });

  it('keeps the content centered when the window is wider than the content', () => {
    // Con `width: max-content` la caja se contrae al contenido: sin auto-margins
    // quedaría pegada a la izquierda cuando la ventana está en su mínimo de ancho.
    const html = renderToStaticMarkup(<LocalePicker />);
    expect(html).toContain('margin:0 auto');
  });
});

// Regresión de #328: el control migrado al `Button` del DS sigue ofreciendo las
// dos opciones y dispara `choose_locale` con el idioma elegido. `renderToStaticMarkup`
// no ejecuta el click, así que este caso usa DOM real.
describe('LocalePicker (DOM): locale switching', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let chooseLocale: ReturnType<typeof vi.spyOn>;

  beforeAll(() => {
    (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    if (!('ResizeObserver' in globalThis)) {
      (globalThis as Record<string, unknown>).ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    // jsdom no implementa la Font Loading API que usa el medidor para reajustar la ventana.
    (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts = { ready: Promise.resolve() };
  });

  beforeEach(() => {
    chooseLocale = vi.spyOn(api, 'chooseLocale').mockResolvedValue(undefined);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  const renderPicker = () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<LocalePicker />);
    });
    return container;
  };

  it.each([
    ['es', 'Español'],
    ['en', 'English'],
  ] as const)('renders the options and switches to %s when its button is clicked', async (locale, label) => {
    const picker = renderPicker();
    const buttons = [...picker.querySelectorAll('button')];
    expect(buttons.map((button) => button.textContent)).toEqual(['Español', 'English']);

    const target = buttons.find((button) => button.textContent === label);
    expect(target).toBeDefined();

    await act(async () => {
      target?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await Promise.resolve();
    });

    expect(chooseLocale).toHaveBeenCalledTimes(1);
    expect(chooseLocale).toHaveBeenCalledWith(locale);
  });

  it('disables both options while the choice is being saved', async () => {
    chooseLocale.mockReturnValue(new Promise<void>(() => {}));
    const picker = renderPicker();
    const [spanish, english] = [...picker.querySelectorAll('button')];

    await act(async () => {
      spanish.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await Promise.resolve();
    });

    expect(spanish.disabled).toBe(true);
    expect(english.disabled).toBe(true);
    await act(async () => {
      english.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await Promise.resolve();
    });
    expect(chooseLocale).toHaveBeenCalledTimes(1);
  });
});
