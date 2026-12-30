// @vitest-environment jsdom
import { invoke } from '@tauri-apps/api/core';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './lib/api';
import type { AppConfig, Locale } from './lib/types';
import { Settings } from './Settings';

vi.mock('@tauri-apps/api/core', async (importOriginal) => ({
  ...((await importOriginal()) as typeof import('@tauri-apps/api/core')),
  invoke: vi.fn(),
}));
vi.mock('@tauri-apps/api/event', () => ({ listen: vi.fn(async () => () => {}) }));
vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => ({ onCloseRequested: async () => () => {}, close: vi.fn() }) }));
vi.mock('@tauri-apps/plugin-autostart', () => ({ isEnabled: async () => false, enable: vi.fn(), disable: vi.fn() }));

const off = { enabled: false };
const subscription = { ...off, credentialsPath: null, loginCommand: '' };
const apiCost = { ...off, monthlyBudgetUsd: null };
const config = (locale: Locale): AppConfig => ({
  locale,
  localeSelected: true,
  refreshMinutes: 7,
  sessionEnv: 'host',
  wslDistro: '',
  opacity: 0.94,
  compact: false,
  showResets: true,
  orbSize: 48,
  accentColor: '#ff0036',
  alwaysOnTop: true,
  dockEdge: 'left',
  dockOffset: 0.3,
  dockMonitor: 'test-display',
  autoHide: false,
  autoUpdate: false,
  providerOrder: [],
  hiddenProviders: [],
  alerts: {
    ...off,
    native: false,
    threshold: 90,
    exceededEffect: 'none',
    onReset: false,
    resetEffect: 'none',
    exceededMedia: null,
    resetMedia: null,
    mediaSize: 'small',
    mediaSound: false,
  },
  shortcuts: { ...off, toggle: '', openPeak: '', refresh: '' },
  claude: subscription,
  codex: subscription,
  gemini: subscription,
  cursor: subscription,
  grok: subscription,
  copilot: { ...off, username: '', plan: 'pro', customAllowance: null },
  openrouter: off,
  anthropicApi: apiCost,
  openaiApi: apiCost,
  zai: off,
  opencodeGo: off,
  antigravity: off,
  nan: { ...off, baseUrl: '', plan: 'community', usageUrl: null, usedPointer: null, limitPointer: null, usageLabel: null, billingDay: 1 },
  minimax: { ...off, baseUrl: '' },
  nineRouter: { ...apiCost, baseUrl: '', period: '7d', showSubProviders: false, minSpendUsd: 0 },
  accounts: [],
});

const text = (element: Element) => element.textContent?.trim().replace(/\s+/g, ' ');
const keyboard = (target: HTMLElement, key: string) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
};

const callsThatWrite = () => vi.mocked(invoke).mock.calls.filter(([command]) => ['patch_config', 'save_config', 'open_settings'].includes(command));

const patchCall = (factor: number) => ['patch_config', { patch: { settingsZoom: factor } }];

describe('Settings zoom', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let stored: AppConfig;
  let rejectPatch: boolean;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    Element.prototype.scrollIntoView ??= () => {};
    Element.prototype.scrollTo ??= () => {};
    stored = config('es');
    rejectPatch = false;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    vi.mocked(invoke)
      .mockReset()
      .mockImplementation(async (command, args) => {
        switch (command) {
          case 'get_config':
            return structuredClone(stored);
          case 'patch_config':
            if (rejectPatch) throw new Error('No se pudo guardar la configuración');
            stored = { ...stored, ...(args as { patch: Partial<AppConfig> }).patch };
            return { config: structuredClone(stored), nativeError: null };
          case 'shortcut_errors':
          case 'shortcut_warnings':
            return [];
          case 'cli_status':
          case 'secret_status':
            return {};
          case 'codex_setup_status':
            return { status: 'unsupported' };
          default:
            throw new Error(`Unexpected IPC: ${command}`);
        }
      });
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    localStorage.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const button = (name: string) => {
    const found = [...host.querySelectorAll('button')].find((candidate) => text(candidate) === name);
    if (!found) throw new Error(`Missing button: ${name}`);
    return found;
  };

  const mountAppearance = async (label = 'Apariencia') => {
    await act(async () => root.render(<Settings />));
    await act(async () => button(label).click());
  };

  const zoomControl = (name = 'Zoom de Ajustes') => {
    const label = [...host.querySelectorAll('label')].find((candidate) => text(candidate) === name);
    expect(label?.control).toBeInstanceOf(HTMLButtonElement);
    expect(label?.control?.getAttribute('role')).toBe('combobox');
    return label?.control as HTMLButtonElement;
  };

  const openOptions = async (trigger: HTMLButtonElement) => {
    await act(async () => keyboard(trigger, 'Enter'));
    return [...document.querySelectorAll<HTMLElement>('[role="listbox"] [role="option"]')];
  };

  const chooseZoom = async (label: string) => {
    const option = (await openOptions(zoomControl())).find((candidate) => text(candidate) === label);
    if (!option) throw new Error(`Missing zoom option: ${label}`);
    await act(async () => {
      keyboard(option, 'Enter');
      await vi.advanceTimersByTimeAsync(120);
    });
  };

  it.each([
    ['es', 'Apariencia', 'Zoom de Ajustes', 'Solo cambia esta ventana y se combina con el tamaño de texto del sistema.', ' %'],
    ['en', 'Appearance', 'Settings zoom', 'Only changes this window and combines with the system text size.', '%'],
  ] as const)('shows the default and exactly six choices in %s without writing config', async (locale, page, label, hint, suffix) => {
    stored = config(locale);
    await mountAppearance(page);
    const trigger = zoomControl(label);
    expect(text(trigger)).toBe(`100${suffix}`);
    expect(document.getElementById(trigger.getAttribute('aria-describedby') ?? '')?.textContent).toBe(hint);
    expect((await openOptions(trigger)).map(text)).toEqual([100, 110, 120, 130, 140, 150].map((value) => `${value}${suffix}`));
    expect(callsThatWrite()).toEqual([]);
    expect(await api.getConfig()).toEqual(config(locale));
  });

  it('saves the chosen factor live without a manual save, restores it on reopen, and can reset to 100%', async () => {
    await mountAppearance();
    await chooseZoom('150 %');
    expect(callsThatWrite()).toEqual([patchCall(1.5)]);
    expect(await api.getConfig()).toEqual({ ...config('es'), settingsZoom: 1.5 });
    expect(text(zoomControl())).toBe('150 %');
    expect(button('Guardar cambios').disabled).toBe(true);

    act(() => root.unmount());
    root = createRoot(host);
    await mountAppearance();
    expect(text(zoomControl())).toBe('150 %');
    await chooseZoom('100 %');
    expect(callsThatWrite()).toEqual([patchCall(1.5), patchCall(1)]);
    expect(await api.getConfig()).toEqual({ ...config('es'), settingsZoom: 1 });
    expect(text(zoomControl())).toBe('100 %');
    expect(button('Guardar cambios').disabled).toBe(true);
  });

  it('reports a rejected patch without changing stored config and retries the same value', async () => {
    await mountAppearance();
    rejectPatch = true;
    await chooseZoom('130 %');
    expect(callsThatWrite()).toEqual([patchCall(1.3)]);
    expect(await api.getConfig()).toEqual(config('es'));
    expect(host.textContent).toContain('No se pudo guardar la configuración');
    expect(button('Guardar cambios').disabled).toBe(true);

    rejectPatch = false;
    await act(async () => button('Reintentar').click());
    expect(callsThatWrite()).toEqual([patchCall(1.3), patchCall(1.3)]);
    expect(await api.getConfig()).toEqual({ ...config('es'), settingsZoom: 1.3 });
    expect(host.textContent).not.toContain('No se pudo guardar la configuración');
  });
});
