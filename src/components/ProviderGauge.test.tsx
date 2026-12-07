import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProviderGauge } from './ProviderGauge';
import { DEFAULT_ACCENT, derivePalette } from '../lib/palette';
import type { Meter, UsageReport } from '../lib/types';

// La prop `color` del DS sólo acepta hex: el orbe resuelve la paleta viva a hex.
const [R1, R2, R3] = derivePalette(DEFAULT_ACCENT).map((c) => c.toLowerCase());

const meter = (label: string, windowSeconds: number | null, percent: number | null = 20): Meter => ({
  id: '',
  label,
  windowSeconds,
  percent,
  used: null,
  limit: null,
  unit: null,
  resetsAt: null,
});
function colors(meters: Meter[], small = false, size = 60, id = 'claude') {
  const report: UsageReport = {
    id,
    name: id,
    kind: 'subscription',
    status: 'ok',
    plan: null,
    meters,
    spend: null,
    message: null,
    action: null,
    fetchedAt: '',
  };
  const html = renderToStaticMarkup(<ProviderGauge report={report} small={small} size={size} active={false} onHover={() => {}} />);
  // Interfaz pública propia: el orbe declara los hex de sus anillos en data-colors.
  return (html.match(/data-colors="([^"]*)"/)?.[1] ?? '')
    .split(' ')
    .filter(Boolean)
    .map((c) => c.toLowerCase());
}

afterEach(() => vi.unstubAllGlobals());

describe('ProviderGauge credential status badge', () => {
  function statusReport(status: Exclude<UsageReport['status'], 'warning'>): UsageReport {
    return {
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      status,
      plan: null,
      meters: [],
      spend: null,
      message: null,
      action: null,
      fetchedAt: '',
    };
  }
  function gauge(status: Exclude<UsageReport['status'], 'warning'>) {
    const html = renderToStaticMarkup(<ProviderGauge report={statusReport(status)} small={false} size={60} active={false} onHover={() => {}} />);
    const ariaLabel = html.match(/aria-label="([^"]*)"/)?.[1] ?? '';
    return { html, ariaLabel };
  }

  it.each(['needsLogin', 'unconfigured'] as const)('shows the amber action badge and reason for %s', (status) => {
    const { html, ariaLabel } = gauge(status);
    expect(html).toContain('orb__badge');
    expect(html).toContain('data-kind="action"');
    expect(ariaLabel).toMatch(/Claude · Sin (sesión|configurar)/);
  });

  it('exposes the reason for error without any badge', () => {
    const { html, ariaLabel } = gauge('error');
    expect(html).not.toContain('orb__badge');
    expect(ariaLabel).toBe('Claude · Error');
  });

  it('keeps ok unchanged: no badge and no reason in the accessible title', () => {
    const { html, ariaLabel } = gauge('ok');
    expect(html).not.toContain('orb__badge');
    expect(ariaLabel).toBe('Claude');
    expect(html).not.toContain('title=');
  });
});

describe('ProviderGauge popup focus', () => {
  function gauge(userAgent: string, focusVisible: boolean) {
    vi.stubGlobal('navigator', { userAgent });
    const onHover = vi.fn();
    const report: UsageReport = {
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      status: 'ok',
      plan: null,
      meters: [],
      spend: null,
      message: null,
      action: null,
      fetchedAt: '',
    };
    const button = ProviderGauge({ report, small: false, size: 60, active: false, onHover });
    const target = { matches: vi.fn(() => focusVisible) };
    const event = { currentTarget: target };
    return { button, target, event, onHover };
  }

  it('does not reopen on repeated incidental Windows focus after the pointer left', () => {
    const { button, target, event, onHover } = gauge('Windows NT 10.0', false);
    button.props.onMouseEnter(event);
    expect(onHover).toHaveBeenCalledWith(target);
    onHover.mockClear(); // The native presence tracker has closed the popup.
    for (let i = 0; i < 5; i++) button.props.onFocus(event);
    expect(onHover).not.toHaveBeenCalled();
  });

  it('still opens on Windows keyboard focus and click', () => {
    const keyboard = gauge('Windows NT 10.0', true);
    keyboard.button.props.onFocus(keyboard.event);
    expect(keyboard.onHover).toHaveBeenCalledWith(keyboard.target);
    expect(keyboard.target.matches).toHaveBeenCalledWith(':focus-visible');
    const pointer = gauge('Windows NT 10.0', false);
    pointer.button.props.onClick(pointer.event);
    expect(pointer.onHover).toHaveBeenCalledWith(pointer.target);
  });

  it.each(['Macintosh; Intel Mac OS X', 'X11; Linux x86_64'])('leaves all focus opening behavior unchanged on %s', (userAgent) => {
    for (const focusVisible of [false, true]) {
      const { button, event, onHover, target } = gauge(userAgent, focusVisible);
      button.props.onFocus(event);
      expect(onHover).toHaveBeenCalledWith(target);
      expect(target.matches).not.toHaveBeenCalled();
    }
  });
});

describe('ProviderGauge pointer-only enter', () => {
  function gauge(onPointerEnter?: (el: HTMLElement) => void, onPointerLeave?: (el: HTMLElement) => void) {
    vi.stubGlobal('navigator', { userAgent: 'X11; Linux x86_64' });
    const onHover = vi.fn();
    const report: UsageReport = {
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      status: 'ok',
      plan: null,
      meters: [],
      spend: null,
      message: null,
      action: null,
      fetchedAt: '',
    };
    const button = ProviderGauge({ report, small: false, size: 60, active: false, onHover, onPointerEnter, onPointerLeave });
    const target = { matches: vi.fn(() => true) };
    return { button, event: { currentTarget: target }, onHover, target };
  }

  it('routes mouseenter to onPointerEnter and not to onHover, while focus still opens', () => {
    const onPointerEnter = vi.fn();
    const { button, event, onHover, target } = gauge(onPointerEnter);
    button.props.onMouseEnter(event);
    expect(onPointerEnter).toHaveBeenCalledWith(target);
    expect(onHover).not.toHaveBeenCalled();
    button.props.onFocus(event);
    expect(onHover).toHaveBeenCalledWith(target);
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
  });

  it('keeps mouseenter on onHover when onPointerEnter is not given', () => {
    const { button, event, onHover, target } = gauge();
    button.props.onMouseEnter(event);
    expect(onHover).toHaveBeenCalledWith(target);
  });

  // #264/S23: la salida del puntero por el orbe es la que termina el bloqueo
  // tras reordenar, así que tiene su propio camino (no el del hover).
  it('routes mouseleave to onPointerLeave', () => {
    const onPointerLeave = vi.fn();
    const { button, event } = gauge(undefined, onPointerLeave);
    button.props.onMouseLeave(event);
    expect(onPointerLeave).toHaveBeenCalledWith(event.currentTarget);
  });

  it('does nothing on mouseleave when onPointerLeave is not given', () => {
    const { button, event } = gauge();
    expect(() => button.props.onMouseLeave(event)).not.toThrow();
  });

  // #279: una cancelación del sistema (pérdida de la captura, un gesto
  // interrumpido, la ventana que pierde el foco) no es una suelta: no puede
  // confirmar el reordenamiento, así que tiene su propio handler y no el de
  // la suelta.
  it('routes pointercancel to its own handler, not to the drop one (#279)', () => {
    const onPointerUp = vi.fn();
    const onPointerCancel = vi.fn();
    const report: UsageReport = {
      id: 'claude',
      name: 'Claude',
      kind: 'subscription',
      status: 'ok',
      plan: null,
      meters: [],
      spend: null,
      message: null,
      action: null,
      fetchedAt: '',
    };
    const button = ProviderGauge({
      report,
      small: false,
      size: 60,
      active: false,
      onHover: () => {},
      pointer: { onPointerUp, onPointerCancel },
    });
    button.props.onPointerCancel({ currentTarget: {} });
    expect(onPointerCancel).toHaveBeenCalledTimes(1);
    expect(onPointerUp).not.toHaveBeenCalled();
  });
});

describe('ProviderGauge visual order', () => {
  // #264/L18: la vista previa del reordenamiento se cuenta con la propiedad
  // CSS `order`; el DOM no se reordena, así que el orbe necesita su posición
  // visual sin tocar su contrato (props, foco, puntero).
  const report: UsageReport = {
    id: 'claude',
    name: 'Claude',
    kind: 'subscription',
    status: 'ok',
    plan: null,
    meters: [],
    spend: null,
    message: null,
    action: null,
    fetchedAt: '',
  };
  const gauge = (order?: number) =>
    renderToStaticMarkup(<ProviderGauge report={report} small={false} size={60} active={false} onHover={() => {}} order={order} />);

  it('applies the visual position as the CSS order', () => {
    const html = gauge(2);
    expect(html).toContain('order:2');
    // El resto del contrato del orbe no cambia.
    expect(html).toContain('data-orb=""');
    expect(html).toContain('data-id="claude"');
  });

  it('omits the CSS order when there is no preview', () => {
    const style = gauge().match(/style="([^"]*)"/)?.[1] ?? '';
    expect(style).not.toContain('order:');
  });
});

describe('ProviderGauge semantic colors', () => {
  it.each(['nan', 'nan:work', 'gemini', 'cursor', 'copilot', 'openrouter'])('keeps one configured color per ring for %s', (id) => {
    const meters = [meter('Modelo A', 2592000), meter('Modelo B', null), meter('Modelo C', 86400)];
    expect(colors(meters, false, 60, id)).toEqual([R1, R2, R3]);
    expect(colors(meters, true, 60, id)).toEqual([R1]);
  });
  it.each(['claude:work', 'codex', 'codex:work'])('retains semantic colors for session-based accounts %s', (id) => {
    expect(colors([meter('Sesión', 18000), meter('Semana', 604800)], false, 60, id)).toEqual([R2, R1]);
  });
  it('uses configured weekly, hourly and other colors instead of ring positions', () => {
    expect(colors([meter('Sesión · 5 h', 18000), meter('Semana', 604800), meter('Mes', 2592000)])).toEqual([R2, R1, R3]);
  });
  it('does not change color when provider order changes or a meter is missing', () => {
    expect(colors([meter('Semana', 604800), meter('Sesión', 18000)])).toEqual([R1, R2]);
    expect(colors([meter('Diario', 86400)])).toEqual([R3]);
  });
  it('keeps the peak meter category in compact mode', () => {
    expect(colors([meter('Semana', 604800, 10), meter('Sesión', 18000, 90)], true)).toEqual([R2]);
    expect(colors([meter('Semana', 604800, 90), meter('Sesión', 18000, 10)], true)).toEqual([R1]);
  });
  it('recognizes legacy labels without durations', () => {
    expect(colors([meter('Sesión · 5 h', null), meter('Semana · todos', null), meter('Uso extra (mes)', null)])).toEqual([R2, R1, R3]);
  });
  it('uses duration metadata even with unrelated labels', () => {
    expect(colors([meter('Quota A', 604800), meter('Quota B', 14400), meter('Quota C', null)])).toEqual([R1, R2, R3]);
  });
  it('filters unknown percentages, limits small circles, and renders a fallback', () => {
    expect(colors([meter('Semana', 604800, null), meter('Sesión', 18000), meter('Mes', 2592000)], false, 32)).toEqual([R2, R3]);
    expect(colors([])).toEqual([R1]);
  });
  it('renders the rings as a decorative diagram of phrasing content inside the named button', () => {
    const html = renderToStaticMarkup(
      <ProviderGauge
        report={{
          id: 'claude',
          name: 'Claude',
          kind: 'subscription',
          status: 'ok',
          plan: null,
          meters: [meter('Semana', 604800, 58), meter('Sesión', 18000, 37)],
          spend: null,
          message: null,
          action: null,
          fetchedAt: '',
        }}
        small={false}
        size={60}
        active={false}
        onHover={() => {}}
      />,
    );
    // GaugeGroup decorativo: el botón conserva el nombre y dentro solo hay contenido de frase.
    expect(html).toMatch(/^<button[^>]*aria-label="Claude"/);
    // El diagrama sigue ahí, oculto: el logo va en su centro y cada anillo lleva su valor.
    expect(html).toMatch(/^<button[^>]*><span\b[^>]*aria-hidden="true"[^>]*>[\s\S]*<span\b[^>]*role="img"[^>]*aria-label="Claude"/);
    expect(html).toContain('--eg-gauge-value:58');
    expect(html).toContain('--eg-gauge-value:37');
    expect(html).not.toContain('role="meter"');
    expect(html).not.toMatch(/<(div|ol|ul|li|p)[\s>]/);
  });
});
