import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { buildManifest, captureProblems } from './ui-screenshots/capture-data.mjs';
import { installDeterminism } from './ui-screenshots/determinism.mjs';
import { installTauriMock } from './ui-screenshots/tauri-mock.mjs';

const json = (value) => JSON.parse(JSON.stringify(value));

function mock() {
  const window = { structuredClone };
  const install = runInNewContext(`(${installTauriMock.toString()})`, window);
  install({
    label: 'detail',
    responses: { get_config: { locale: 'en' }, 'plugin:updater|check': null },
  });
  return window;
}

test('unknown IPC rejects and reports each distinct command, even when the app catches it', async () => {
  const window = mock();
  const { invoke, metadata } = window.__TAURI_INTERNALS__;
  assert.deepEqual(json(metadata.currentWindow), { label: 'detail' });
  const config = await invoke('get_config');
  config.locale = 'es';
  for (const command of ['new_command', 'toString', 'new_command']) {
    await assert.rejects(invoke(command), { message: `Unexpected Tauri invoke: ${command}` });
  }
  assert.equal(await invoke('plugin:updater|check'), null);
  assert.deepEqual(await invoke('get_config'), { locale: 'en' });
  assert.deepEqual(json(window.__quorbScreenshot.unknownInvokes()), ['new_command', 'toString']);
});

test('Tauri listen, emit, emit_to and both cleanup calls use the current window and real event shape', async () => {
  const window = mock();
  const { invoke, transformCallback } = window.__TAURI_INTERNALS__;
  const seen = [];
  const event = 'detail-state';
  const target = { kind: 'AnyLabel', label: 'detail' };
  const eventId = await invoke('plugin:event|listen', { event, handler: transformCallback((value) => seen.push(json(value))), target });
  assert.equal(window.__quorbScreenshot.hasListener(event), true);
  await invoke('plugin:event|emit_to', { target: { ...target, label: 'widget' }, event, payload: null });
  window.__quorbScreenshot.emit(event, { revision: 1 });
  await invoke('plugin:event|emit', { event, payload: { revision: 2 } });
  await invoke('plugin:event|emit_to', { target, event, payload: { revision: 3 } });
  window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(event, eventId);
  await invoke('plugin:event|unlisten', { event, eventId });
  assert.equal(window.__quorbScreenshot.hasListener(event), false);
  await invoke('plugin:event|emit', { event, payload: { revision: 4 } });
  assert.deepEqual(
    seen,
    [1, 2, 3].map((revision) => ({ event, id: eventId, payload: { revision } })),
  );
  assert.deepEqual(json(window.__quorbScreenshot.unknownInvokes()), []);
});

test('the simulated desktop relays targeted window events and applies frontend bounds at the window scale', async () => {
  const channels = [];
  class Channel {
    constructor() {
      channels.push(this);
    }
    postMessage(data) {
      for (const peer of channels) if (peer !== this) peer.onmessage({ data: structuredClone(data) });
    }
  }
  function windowAt(label) {
    const frameElement = { dataset: { captureWindow: label }, style: {} };
    const window = { structuredClone, frameElement, devicePixelRatio: 2, innerWidth: 1, innerHeight: 1, BroadcastChannel: Channel };
    runInNewContext(`(${installTauriMock.toString()})`, window)({ responses: {}, desktop: true });
    return { ...window.__TAURI_INTERNALS__, style: frameElement.style };
  }
  const widget = windowAt('widget');
  const detail = windowAt('detail');
  const seen = [];
  for (const window of [widget, detail]) {
    await window.invoke('plugin:event|listen', { event: 'detail-state', handler: window.transformCallback(({ payload }) => seen.push(payload)) });
  }
  await widget.invoke('plugin:event|emit_to', { target: { kind: 'AnyLabel', label: 'detail' }, event: 'detail-state', payload: 42 });
  assert.deepEqual(seen, [42]);
  assert.equal(await detail.invoke('plugin:window|is_visible'), false);
  const bounds = { x: 16, y: 80, w: 200, h: 400 };
  assert.deepEqual(json(await detail.invoke('set_detail_bounds', { bounds })), { status: 'applied', bounds, reason: null, read_back: true });
  assert.deepEqual(detail.style, { left: '8px', top: '40px', width: '100px', height: '200px' });
  assert.deepEqual(json(await detail.invoke('plugin:window|outer_position')), { x: 16, y: 80 });
  assert.deepEqual(json(await detail.invoke('plugin:window|outer_size')), { width: 200, height: 400 });
  await detail.invoke('plugin:window|show');
  assert.equal(await detail.invoke('plugin:window|is_visible'), true);
  await detail.invoke('plugin:window|hide');
  assert.equal(await detail.invoke('plugin:window|is_visible'), false);
  await assert.rejects(detail.invoke('unknown'), { message: 'Unexpected Tauri invoke: unknown' });
});

test('the manifest has stable order, dimensions read from PNGs and SHA-256 of the exact bytes', () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWSsAAAAASUVORK5CYII=', 'base64');
  const captures = [
    { locale: 'es', view: 'main', png },
    { locale: 'en', view: 'settings-look', png },
    { locale: 'en', view: 'main', png },
  ];
  const sha256 = createHash('sha256').update(png).digest('hex');
  const expected = {
    screenshots: [
      { view: 'main', locale: 'en', width: 1, height: 1, sha256 },
      { view: 'settings-look', locale: 'en', width: 1, height: 1, sha256 },
      { view: 'main', locale: 'es', width: 1, height: 1, sha256 },
    ],
  };
  assert.deepEqual(buildManifest(captures), expected);
  assert.deepEqual(buildManifest(captures.toReversed()), expected);
  assert.deepEqual(
    captures.map(({ view }) => view),
    ['main', 'settings-look', 'main'],
  );
});

test('the per-view failure report includes errors and all unknown IPC instead of accepting an empty root', () => {
  assert.deepEqual(
    captureProblems({
      unknownInvokes: ['new_command', 'another_command'],
      pageErrors: ['Uncaught error', 'console.error: Render failed'],
      networkErrors: ['Blocked external request'],
      emptyRoot: true,
      renderError: 'No visible content',
    }),
    [
      'Unexpected Tauri invokes: another_command, new_command',
      'Page error: Uncaught error',
      'Page error: console.error: Render failed',
      'Blocked external request',
      'Empty #root',
      'Render failed: No visible content',
    ],
  );
  assert.deepEqual(captureProblems({ unknownInvokes: [], pageErrors: [], networkErrors: [], emptyRoot: false }), []);
});

function deterministicWindow(seed, manualFrames = false) {
  const window = { performance: { now: () => -1 } };
  runInNewContext(`(${installDeterminism.toString()})`, window)({ now: 1735732800000, seed, manualFrames });
  return window;
}

test('the init script freezes Date without breaking explicit timestamps and seeds reproducible random numbers', () => {
  const inspect = (seed) =>
    json(
      runInNewContext(
        '({ now: Date.now(), constructed: new Date().toISOString(), called: Date(), expectedCall: new Date(Date.now()).toString(), explicit: +new Date(123), parsed: Date.parse("2025-01-01"), utc: Date.UTC(2025, 0, 1), instance: new Date() instanceof Date, random: [Math.random(), Math.random(), Math.random()] })',
        deterministicWindow(seed),
      ),
    );
  const first = inspect(42);
  assert.equal(first.now, 1735732800000);
  assert.equal(first.constructed, '2025-01-01T12:00:00.000Z');
  assert.equal(first.called, first.expectedCall);
  assert.equal(first.explicit, 123);
  assert.equal(first.parsed, 1735689600000);
  assert.equal(first.utc, 1735689600000);
  assert.equal(first.instance, true);
  assert.ok(first.random.every((n) => n >= 0 && n < 1));
  assert.equal(new Set(first.random).size, 3);
  assert.deepEqual(first, inspect(42));
  assert.notDeepEqual(first.random, inspect(43).random);
  assert.equal(deterministicWindow(42).performance.now(), -1);
});

test('canvas animation advances only on request, with timestamps and cancellation', () => {
  const window = deterministicWindow(42, true);
  const seen = [];
  const cancelled = window.requestAnimationFrame(() => seen.push('cancelled'));
  window.cancelAnimationFrame(cancelled);
  window.requestAnimationFrame((time) => {
    seen.push(time);
    window.requestAnimationFrame((next) => seen.push(next));
  });
  assert.equal(window.__quorbScreenshotFrames.hasPending(), true);
  assert.deepEqual(seen, []);
  window.__quorbScreenshotFrames.advance(1);
  assert.deepEqual(seen, [1000 / 60]);
  window.__quorbScreenshotFrames.advance(1);
  assert.deepEqual(seen, [1000 / 60, 2000 / 60]);
  assert.equal(window.performance.now(), 2000 / 60);
  assert.equal(window.__quorbScreenshotFrames.hasPending(), false);
});

test('the fixture scale factor matches the capture DPR so text-scale compensation stays at 1', async () => {
  const { makeFixture } = await import('./ui-screenshots/fixtures/app.mjs');
  const { captureDpr, VIEWS } = await import('./ui-screenshots/views.mjs');
  for (const view of VIEWS) {
    const dpr = captureDpr(view);
    assert.equal(dpr, view.viewport.width > 1100 ? 1 : 2, view.name);
    const fixture = makeFixture('en', view, '0.0.0');
    assert.equal(fixture.responses['plugin:window|scale_factor'], dpr, view.name);
    assert.equal(fixture.responses['plugin:window|current_monitor'].scaleFactor, dpr, view.name);
    assert.equal(fixture.detail.scaleFactor, dpr, view.name);
  }
});
