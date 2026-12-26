import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const preflight = new URL('./preflight.mjs', import.meta.url);
const scripts = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts;
const env = { Path: String.raw`C:\Rust\bin;C:\Windows\System32`, 'ProgramFiles(x86)': String.raw`C:\Program Files (x86)` };
const registryKey = String.raw`SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}`;
const command = (...argv) => JSON.stringify(argv);
const cargo = command('cargo.exe', '--version');
const rustc = command('rustc.exe', '-vV');
const link = command('link.exe', '/?');
const vswhere = command(
  String.raw`C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe`,
  '-nologo',
  '-products',
  '*',
  '-prerelease',
  '-find',
  String.raw`VC\Tools\MSVC\**\bin\Host*\*\link.exe`,
);
const machineRuntime = command('reg.exe', 'query', `HKLM\\${registryKey}`, '/v', 'pv', '/reg:32');
const userRuntime = command('reg.exe', 'query', `HKCU\\${registryKey}`, '/v', 'pv');
const ok = (stdout) => ({ status: 0, stdout });
const compiler = (host, release) => ok(`rustc ${release}\r\nhost: ${host}\r\nrelease: ${release}\r\n`);
const runtime = (version) => ok(`\r\n    pv    REG_SZ    ${version}\r\n\r\n`);
const workingTools = {
  [cargo]: ok('cargo 1.94.0\r\n'),
  [rustc]: compiler('x86_64-pc-windows-msvc', '1.94.0'),
  [vswhere]: ok(String.raw`C:\Program Files\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.40.33809\bin\Hostx64\x64\link.exe`),
  [machineRuntime]: runtime('134.0.3124.85'),
};

const driver = `
import { runPreflight } from ${JSON.stringify(preflight.href)};
const { platform, nodeVersion, env, replies } = JSON.parse(process.argv[1]);
Object.freeze(env);
process.exitCode = runPreflight({
  platform, nodeVersion, env,
  spawn: (id, args, options) => {
    if (platform !== 'win32') throw new Error('unexpected non-Windows probe: ' + id);
    if (options.shell || !(options.timeout > 0) || options.env.Path !== env.Path) throw new Error('unsafe probe: ' + id);
    if (['cargo.exe', 'rustc.exe'].includes(id) && options.env.RUSTUP_AUTO_INSTALL !== '0') throw new Error('Rustup auto-install is enabled');
    return replies[JSON.stringify([id, ...args])] ?? { status: null, error: { code: 'ENOENT' } };
  },
});
`;

function check({ platform = 'win32', nodeVersion = '22.0.0', replies = {} }, ...errors) {
  const fixture = { platform, nodeVersion, env, replies: { ...workingTools, ...replies } };
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', driver, JSON.stringify(fixture)], { encoding: 'utf8', timeout: 5_000 });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  assert.deepEqual(
    { status: result.status, stdout: result.stdout, stderr: result.stderr },
    { status: errors.length ? 1 : 0, stdout: '', stderr: errors.map((message) => `${message}\n`).join('') },
  );
}

const errors = {
  node: '[preflight] Node.js 22+ is required (found 21.7.3). Install or activate Node.js 22+: https://v2.tauri.app/start/prerequisites/',
  cargo:
    '[preflight] cargo could not run from PATH. Install Rust with rustup and select the stable MSVC toolchain: https://rustup.rs (see https://v2.tauri.app/start/prerequisites/)',
  rustc:
    '[preflight] rustc could not run from PATH. Install Rust with rustup and select the stable MSVC toolchain: https://rustup.rs (see https://v2.tauri.app/start/prerequisites/)',
  toolchain:
    '[preflight] rustc is not the stable Windows MSVC toolchain. Select it with `rustup default stable-msvc`: https://rustup.rs (see https://v2.tauri.app/start/prerequisites/)',
  linker: '[preflight] MSVC linker not found. Install Visual Studio Build Tools with "Desktop development with C++": https://v2.tauri.app/start/prerequisites/',
  webview: '[preflight] WebView2 Runtime not found. Install the Microsoft Edge WebView2 Evergreen Runtime: https://v2.tauri.app/start/prerequisites/',
};

test('rejects Node earlier than 22 on Windows', () => check({ nodeVersion: '21.7.3' }, errors.node));
test('rejects missing cargo on Windows', () => check({ replies: { [cargo]: null } }, errors.cargo));
test('rejects missing rustc on Windows', () => check({ replies: { [rustc]: null } }, errors.rustc));
test('rejects a GNU Rust host on Windows', () => check({ replies: { [rustc]: compiler('x86_64-pc-windows-gnu', '1.94.0') } }, errors.toolchain));
test('rejects a nightly Rust release on Windows', () =>
  check({ replies: { [rustc]: compiler('x86_64-pc-windows-msvc', '1.94.0-nightly') } }, errors.toolchain));
test('rejects missing MSVC tools even with a non-Microsoft link.exe on PATH', () => {
  check({ replies: { [vswhere]: null, [link]: ok('link (GNU coreutils) 9.5') } }, errors.linker);
});
test('rejects a zero-version WebView2 registration with no user runtime', () => {
  check({ replies: { [machineRuntime]: runtime('0.0.0.0') } }, errors.webview);
});
test('reports every missing prerequisite in one run', () => {
  const replies = Object.fromEntries(Object.keys(workingTools).map((id) => [id, null]));
  check({ nodeVersion: '21.7.3', replies }, errors.node, errors.cargo, errors.rustc, errors.linker, errors.webview);
});
test('passes silently on Node 22 with MSVC Build Tools and a machine WebView2 runtime', () => check({}));
test('passes with a Microsoft linker on PATH and a per-user WebView2 runtime', () => {
  check({
    replies: {
      [vswhere]: null,
      [link]: ok('Microsoft (R) Incremental Linker Version 14.40.33809.0\r\n'),
      [machineRuntime]: null,
      [userRuntime]: runtime('134.0.3124.85'),
    },
  });
});
test('Linux and macOS pass silently without probing even with an older Node', () => {
  for (const platform of ['linux', 'darwin']) check({ platform, nodeVersion: '21.7.3' });
});
test('app:dev and app:build run the preflight before their existing Tauri command', () => {
  assert.equal(scripts['app:dev'], 'node scripts/preflight.mjs && tauri dev');
  assert.equal(scripts['app:build'], 'node scripts/preflight.mjs && tauri build');
});
test('npm test keeps Vitest and the existing Node test runner and includes the preflight tests', () => {
  assert.match(scripts.test, /^vitest run --dir src && node --test /);
  assert.ok(scripts.test.split(' ').includes('scripts/preflight.test.mjs'));
});
