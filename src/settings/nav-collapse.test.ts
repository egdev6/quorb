// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsNavCollapse } from './nav-collapse';

const preferenceKey = 'settingsNavCollapsed';
let container: HTMLDivElement;
let root: Root | undefined;

function Toggle() {
  const { collapsed, onCollapsedChange } = useSettingsNavCollapse();
  return createElement('button', {
    type: 'button',
    'aria-expanded': !collapsed,
    onClick: () => onCollapsedChange(!collapsed),
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.body.appendChild(document.createElement('div'));
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  container.remove();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function openSettings(width: number) {
  vi.stubGlobal('innerWidth', width);
  act(() => root?.unmount());
  const nextRoot = createRoot(container);
  root = nextRoot;
  act(() => nextRoot.render(createElement(Toggle)));
}

function resize(width: number) {
  vi.stubGlobal('innerWidth', width);
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
}

function toggle() {
  const button = container.querySelector('button');
  if (!button) throw new Error('Sidebar toggle did not render');
  return button;
}

function expectCollapsed(collapsed: boolean) {
  expect(toggle().getAttribute('aria-expanded'), `at ${window.innerWidth}px`).toBe(String(!collapsed));
}

describe('Settings sidebar collapse', () => {
  it.each([false, true])('restores the saved collapsed=%s preference after crossing 760px without writing to storage', (savedCollapsed) => {
    const stored = savedCollapsed ? '1' : '0';
    localStorage.setItem(preferenceKey, stored);
    const writes = vi.spyOn(Storage.prototype, 'setItem');

    openSettings(1040);
    expectCollapsed(savedCollapsed);
    resize(760);
    expectCollapsed(savedCollapsed);
    resize(759);
    expectCollapsed(true);
    resize(480);
    expectCollapsed(true);
    resize(1040);
    expectCollapsed(savedCollapsed);

    expect(localStorage.getItem(preferenceKey)).toBe(stored);
    expect(writes).not.toHaveBeenCalled();
  });

  it.each([false, true])('lets a narrow window expand temporarily with saved collapsed=%s', (savedCollapsed) => {
    const stored = savedCollapsed ? '1' : '0';
    localStorage.setItem(preferenceKey, stored);
    const writes = vi.spyOn(Storage.prototype, 'setItem');

    openSettings(480);
    expectCollapsed(true);
    act(() => toggle().click());
    expectCollapsed(false);
    expect(localStorage.getItem(preferenceKey)).toBe(stored);
    resize(759);
    expectCollapsed(false);
    resize(760);
    expectCollapsed(savedCollapsed);
    resize(759);
    expectCollapsed(true);
    act(() => toggle().click());
    act(() => toggle().click());
    expectCollapsed(true);

    expect(localStorage.getItem(preferenceKey)).toBe(stored);
    expect(writes).not.toHaveBeenCalled();
  });

  it('still saves wide-window toggle choices across Settings openings', () => {
    openSettings(1040);
    expectCollapsed(false);
    act(() => toggle().click());
    expectCollapsed(true);
    expect(localStorage.getItem(preferenceKey)).toBe('1');
    openSettings(1040);
    expectCollapsed(true);
    act(() => toggle().click());
    expectCollapsed(false);
    expect(localStorage.getItem(preferenceKey)).toBe('0');
    openSettings(1040);
    expectCollapsed(false);
  });
});
