import { spawnSync } from 'node:child_process';
import { win32 } from 'node:path';
import { pathToFileURL } from 'node:url';

const TAURI_PREREQUISITES = 'https://v2.tauri.app/start/prerequisites/';
const RUST_HELP = `https://rustup.rs (see ${TAURI_PREREQUISITES})`;
const WEBVIEW_KEY = String.raw`SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}`;

function hasMsvcLinker(probe, env) {
  // vswhere includes Build Tools installations even outside a VS Developer Prompt.
  for (const root of new Set([env['ProgramFiles(x86)'], env.ProgramFiles])) {
    if (!root) continue;
    const vswhere = win32.join(root, 'Microsoft Visual Studio', 'Installer', 'vswhere.exe');
    const result = probe(vswhere, ['-nologo', '-products', '*', '-prerelease', '-find', String.raw`VC\Tools\MSVC\**\bin\Host*\*\link.exe`]);
    if (/\\link\.exe\s*$/im.test(result ?? '')) return true;
  }
  // Git and other toolchains can supply an unrelated link.exe.
  return /\bMicrosoft\b[^\r\n]*\bLinker\b/i.test(probe('link.exe', ['/?']) ?? '');
}

function hasWebView2(probe) {
  // EdgeUpdate puts the machine registration in the 32-bit registry view.
  return ['HKLM', 'HKCU'].some((hive) => {
    const view = hive === 'HKLM' ? ['/reg:32'] : [];
    const result = probe('reg.exe', ['query', `${hive}\\${WEBVIEW_KEY}`, '/v', 'pv', ...view]);
    const version = result?.match(/^[ \t]*pv[ \t]+REG_SZ[ \t]+(\d+(?:\.\d+){3})[ \t]*\r?$/im)?.[1];
    return version?.split('.').some((part) => Number(part) > 0);
  });
}

export function runPreflight({
  platform = process.platform,
  nodeVersion = process.versions.node,
  env = process.env,
  spawn = spawnSync,
  stderr = process.stderr,
} = {}) {
  if (platform !== 'win32') return 0;

  const probe = (command, args, probeEnv = env) => {
    const result = spawn(command, args, {
      encoding: 'utf8',
      env: probeEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 3_000,
      windowsHide: true,
    });
    return result.error || result.status !== 0 ? null : `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  };

  const missing = [];
  if (!(Number(nodeVersion.split('.')[0]) >= 22)) {
    missing.push(`Node.js 22+ is required (found ${nodeVersion}). Install or activate Node.js 22+: ${TAURI_PREREQUISITES}`);
  }

  // A probe of a Rustup shim must not request installation of a missing toolchain.
  const rustEnv = { ...env, RUSTUP_AUTO_INSTALL: '0' };
  const rustInstall = `Install Rust with rustup and select the stable MSVC toolchain: ${RUST_HELP}`;
  if (probe('cargo.exe', ['--version'], rustEnv) === null) {
    missing.push(`cargo could not run from PATH. ${rustInstall}`);
  }
  const compiler = probe('rustc.exe', ['-vV'], rustEnv);
  if (compiler === null) {
    missing.push(`rustc could not run from PATH. ${rustInstall}`);
  } else if (!/^host: \S+-pc-windows-msvc\r?$/m.test(compiler) || !/^release: \d+\.\d+\.\d+\r?$/m.test(compiler)) {
    missing.push(`rustc is not the stable Windows MSVC toolchain. Select it with \`rustup default stable-msvc\`: ${RUST_HELP}`);
  }

  if (!hasMsvcLinker(probe, env)) {
    missing.push(`MSVC linker not found. Install Visual Studio Build Tools with "Desktop development with C++": ${TAURI_PREREQUISITES}`);
  }
  if (!hasWebView2(probe)) {
    missing.push(`WebView2 Runtime not found. Install the Microsoft Edge WebView2 Evergreen Runtime: ${TAURI_PREREQUISITES}`);
  }

  if (missing.length === 0) return 0;
  stderr.write(missing.map((message) => `[preflight] ${message}\n`).join(''));
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = runPreflight();
}
