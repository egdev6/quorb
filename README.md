<!-- egdev:lang:start -->
<p align="right">
  <img src="https://img.shields.io/badge/English-FF0036?style=for-the-badge&labelColor=0A0A0A&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MCAzMCI%2BPGNsaXBQYXRoIGlkPSJ0Ij48cGF0aCBkPSJNMzAsMTVoMzB2MTV6djE1aC0zMHpoLTMwdi0xNXp2LTE1aDMweiIvPjwvY2xpcFBhdGg%2BPHBhdGggZD0iTTAsMHYzMGg2MHYtMzB6IiBmaWxsPSIjMDEyMTY5Ii8%2BPHBhdGggZD0iTTAsMCA2MCwzME02MCwwIDAsMzAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI2Ii8%2BPHBhdGggZD0iTTAsMCA2MCwzME02MCwwIDAsMzAiIGNsaXAtcGF0aD0idXJsKCN0KSIgc3Ryb2tlPSIjQzgxMDJFIiBzdHJva2Utd2lkdGg9IjQiLz48cGF0aCBkPSJNMzAsMHYzME0wLDE1aDYwIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMTAiLz48cGF0aCBkPSJNMzAsMHYzME0wLDE1aDYwIiBzdHJva2U9IiNDODEwMkUiIHN0cm9rZS13aWR0aD0iNiIvPjwvc3ZnPg%3D%3D" alt="English" />
  <a href="./README.es.md"><img src="https://img.shields.io/badge/Espa%C3%B1ol-1F1F1F?style=for-the-badge&labelColor=0A0A0A&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3NTAgNTAwIj48cmVjdCB3aWR0aD0iNzUwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2M2MGIxZSIvPjxyZWN0IHdpZHRoPSI3NTAiIGhlaWdodD0iMjUwIiB5PSIxMjUiIGZpbGw9IiNmZmM0MDAiLz48L3N2Zz4%3D" alt="Español" /></a>
</p>
<!-- egdev:lang:end -->

<!-- egdev:header:start -->
<img src="./.github/assets/banner.png" alt="Quorb banner" width="100%" />

<div align="center">

[![Version](https://img.shields.io/github/package-json/v/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036&label=version)](https://github.com/egdev6/quorb/blob/main/package.json)
[![Stars](https://img.shields.io/github/stars/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](https://github.com/egdev6/quorb/stargazers)
[![Issues](https://img.shields.io/github/issues/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](https://github.com/egdev6/quorb/issues)
[![License](https://img.shields.io/github/license/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](./LICENSE)

</div>
<!-- egdev:header:end -->

# Quorb

Your AI quotas, always in sight: usage, remaining capacity and spending across your AI subscriptions and APIs on Windows, macOS and Linux.

## Downloads

| Platform | Installer (latest release) |
| --- | --- |
| Windows x64 | [Download .exe](https://github.com/egdev6/quorb/releases/latest) |
| macOS 15+ · Apple Silicon (M1+) | [Download .dmg](https://github.com/egdev6/quorb/releases/latest) |
| Linux x64 · Debian/Ubuntu | [Download .deb](https://github.com/egdev6/quorb/releases/latest) |
| Linux x64 · other distributions | [Download .AppImage](https://github.com/egdev6/quorb/releases/latest) |

Run the Windows installer, or open the macOS DMG and copy Quorb to Applications.
On Linux, install the `.deb` (`sudo apt install ./Quorb_<version>_amd64.deb`, recommended on Debian/Ubuntu) or run the `.AppImage` (needs FUSE, `libfuse2`). Linux needs a running Secret Service (GNOME Keyring or KWallet) to store credentials, and Linux updates are **manual**; see [docs/build-linux.md](./docs/build-linux.md) for supported desktops and known limits.
Since v0.9.0, an interactive Windows installer can ask for Español or English, continue in that language and open a fresh install of Quorb in it; new MSI or silent installations ask on Quorb's first start instead. Automatic updates never show the language dialog, and updates and reinstalls keep your saved language, which you can change in Settings.
The macOS release uses Developer ID signing and Apple notarization; updates are **manual**.
First browser download, quarantine, installation and GUI checks on a real Mac remain pending in [#118](https://github.com/egdev6/quorb/issues/118); do not remove quarantine to bypass a warning.
These links always open the **latest release**, where you pick the installer for your platform; see [all releases](https://github.com/egdev6/quorb/releases) for other versions.

## What is it

Quorb brings your AI limits into one local desktop utility. Check how much you have used, how fast you are consuming it and when your limits reset, without opening a separate dashboard for every provider.

Its edge-docked widget is compact, transparent and always on top. Hover over a provider for its limits, plan, spending, pace and history.

## Linux

Linux installers (`.deb` and `.AppImage`) are published since v0.9.1. The current baseline, support matrix (distros, X11/Wayland, tray, secrets, package format) and known limits live in [docs/build-linux.md](./docs/build-linux.md), tracked under [issue #105](https://github.com/egdev6/quorb/issues/105). **Do not claim support for a distro or compositor that is not marked as measured there** — compilation does not equal a working experience.

<!-- egdev:stack:start -->
## Stack
<div align="center">
<a href="https://github.com/Gentleman-Programming/gentle-ai">
  <img width="220" src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png" alt="Built with Gentle-AI" />
</a>
</div>

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

![Tauri](https://img.shields.io/badge/Tauri-24C8D8?style=for-the-badge&logo=tauri&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)

</div>
<!-- egdev:stack:end -->

## Developer quick start

Quorb currently targets Windows as its main platform. Linux has published installers since v0.9.1 (see the [Linux notes](#linux-development-notes)); macOS has been integrated separately for Apple Silicon.

On Windows you need Node 22+, stable Rust with the MSVC toolchain, Microsoft C++ Build Tools and WebView2. See the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). `npm run app:dev` and `npm run app:build` check these prerequisites before starting Tauri; run `node scripts/preflight.mjs` to check them on their own.

```powershell
git clone https://github.com/egdev6/quorb
cd quorb
npm install
npm run hooks:install   # once per clone: Lefthook pre-push hook (Biome + cargo fmt)
npm run app:dev
```

Open Settings and enable the providers you use. Claude, Codex, Gemini and Cursor read existing sessions from their official tools; other providers require the credentials listed below.

To enlarge Settings, go to **Settings → Appearance → Settings zoom**. Choose 100% (the default) to 150% in 10% steps. The value applies immediately and is kept after restart. It combines with the system text size without resizing or moving the strip or detail panel.

To build a local installer, run `npm run app:build`. Outputs are written under `src-tauri/target/release/bundle`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Frontend development server |
| `npm run build` | Type-check and build the frontend |
| `node scripts/preflight.mjs` | Check Windows prerequisites without starting Tauri |
| `npm run app:dev` | Run the desktop app with hot reload after the Windows preflight |
| `npm run app:build` | Build a local installer after the Windows preflight |
| `npm run typecheck` | TypeScript checks |
| `npm test` | Vitest tests plus the scripts' Node tests |
| `cd src-tauri; cargo test` | Rust tests |
| `npm run check` | Biome lint + format check (CI runs `npx biome ci`) |
| `npm run ui:screenshots` | Capture the two-language UI matrix; see [capture scenarios](./docs/capture-scenarios.md) |
| `npm run check:fix` | Apply Biome safe fixes and formatting |
| `npm run hooks:install` | Install the Lefthook `pre-push` hook (once per clone) |
| `npm run bump x.y.z` | Update the version |
| `npm run setup:signing` | Maintainer signing setup; creates keys and can upload GitHub secrets |
| `npm run app:release` | Build a signed update; requires signing credentials |

## Architecture

React 19 and TypeScript handle the widget, settings and overlays. Tauri 2 and Rust handle windows, provider requests, local configuration, history and Windows Credential Manager.

- `src/Widget.tsx` and `src/DetailPanel.tsx`: docked strip and usage details.
- `src/Settings.tsx` and `src/Overlay.tsx`: settings and notification effects.
- `src/lib/`: palette, pace, ordering, updater and tests.
- `src-tauri/src/providers/`: provider integrations.
- `src-tauri/src/history.rs`, `config.rs` and `secrets.rs`: local data and credentials.

### Supported providers

| Provider | Data | Connection |
| --- | --- | --- |
| Claude Pro / Max | Session and weekly limits | Official Claude Code login |
| ChatGPT Plus / Pro · Codex | Session and weekly limits | Official Codex CLI login |
| Gemini | Daily quota per model | Gemini CLI login |
| Cursor | Plan usage and on-demand spend | Read-only app session |
| GitHub Copilot | Premium requests | Fine-grained token with Plan read access |
| OpenRouter | Spend, key limit and credits | API key |
| NaN Builders | Plan quota and daily tokens | Email magic link or API key |
| Anthropic API / OpenAI API | Monthly cost | Admin API keys |
| z.ai | GLM Coding Plan: 5-hour and weekly coding quotas, monthly web tools, manual reset balance | API key |
| OpenCode Go | Go / Go Plus: 5-hour, weekly and billing-cycle quotas | Go API key |
| Antigravity | Agent quota by model (IDE) or group (CLI) | Desktop IDE first. If no server is detected on macOS, Quorb runs `~/.local/bin/agy usage --json`. The CLI may contact the service using a different account from the IDE. |

Some integrations use undocumented endpoints, which may change or stop working. Copilot, OpenRouter and the cost APIs use official APIs; NaN combines documented API access with undocumented dashboard endpoints, z.ai reads undocumented quota and reset endpoints, and Antigravity reads the internal `GetUserStatus` endpoint of the IDE's local language server.

### Features

- Drag the strip to any screen edge; it becomes vertical on the sides.
- Hover for percentages, reset times, plan and spending.
- Track consumption pace and local history over 24 hours, 7 days or 30 days.
- Receive Windows notifications and configurable effects at the threshold and when limits reset.
- Adjust size, RGB accent, opacity, order, hidden providers and auto-hide.
- Use remappable global shortcuts: `Ctrl+Alt+U`, `Ctrl+Alt+I`, `Ctrl+Alt+R`.
- On Windows, the updater checks GitHub releases on startup and every six hours and verifies Tauri updater signatures (not Authenticode). macOS updates are manual.

### Connect and check accounts

Settings guides you through connecting your primary and additional accounts:

- For Claude, Codex and Gemini, use the official CLI login. On Windows, Quorb
  can install Codex with your confirmation using existing Node/npm; signing in
  remains a separate step. For Claude and Gemini, copy and run the install command.
- Check one account from Settings, even when it is hidden from the widget.
  The check uses saved settings, not unsaved form values.
- Save pending account settings, including inherited provider settings, before
  opening CLI login. A failed configuration save does not start login.
- A session file being found does not prove that authentication is still valid;
  use the connection check to see the account's current status.

See the [connection guide](./docs/account-onboarding.en.md)
([Español](./docs/account-onboarding.md)) for the steps, status messages and
partial-save errors.

### Visual overview

Promotional illustrations, not raw screenshots.

<table width="100%">
  <tr>
    <td width="50%" align="center"><strong>Usage overview</strong><br /><img src="./.github/assets/01-cuotas.png" alt="Usage overview with quotas and remaining capacity" width="100%" /></td>
    <td width="50%" align="center"><strong>Usage detail</strong><br /><img src="./.github/assets/02-detalle.png" alt="Usage detail panel" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Pace and history</strong><br /><img src="./.github/assets/03-ritmo.png" alt="Consumption pace and history" width="100%" /></td>
    <td width="50%" align="center"><strong>Vertical strip</strong><br /><img src="./.github/assets/04-vertical.png" alt="Vertical strip on a screen edge" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Accent colors</strong><br /><img src="./.github/assets/05-colores.png" alt="Accent color options" width="100%" /></td>
    <td width="50%" align="center"><strong>Global shortcuts</strong><br /><img src="./.github/assets/06-atajos.png" alt="Remappable global shortcuts" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Appearance</strong><br /><img src="./.github/assets/09-apariencia.png" alt="Size, opacity and auto-hide settings" width="100%" /></td>
    <td width="50%" align="center"><strong>Providers</strong><br /><img src="./.github/assets/10-proveedores.png" alt="Provider list and visibility" width="100%" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><strong>Configurable alerts</strong><br /><img src="./.github/assets/quorb-configura-avisos.png" alt="Configurable alerts with confetti, edge glow or custom effects" width="50%" /></td>
  </tr>
</table>

### Privacy and local data

API keys and the NaN session are stored in the system's secure store (Windows Credential Manager; on Linux, a persistent Secret Service store with kernel keyutils as a cache; on macOS, Keychain). Linux requires a running Secret Service such as GNOME Keyring or KWallet. Credentials saved by earlier versions only in keyutils are copied into Secret Service the first time Quorb reads them, as long as that happens before a reboot. Official CLI/app session files are read without writing to them or rotating refresh tokens. Gemini refreshes its short-lived access token in memory. If a CLI login expires, sign in again through the official tool.

Configuration and history are stored under the platform user directory (`%APPDATA%\es.egdev.quorb` on Windows, `~/.config/es.egdev.quorb` on Linux). Quorb calls provider endpoints directly; no separate backend is required. History covers up to 30 days.

For WSL sessions, select the distro in Settings and configure credential file paths as **POSIX paths inside the distro** — the guest cannot read `\\wsl.localhost\…` (UNC) or `C:\…` paths; for example `/home/YOUR_USER/.codex/auth.json` for a WSL user named `YOUR_USER`. Set the login command to `codex login` or `claude` as appropriate; Quorb runs it inside the selected distro. An explicitly wrapped command such as `wsl codex login` is only for host mode.

### Roadmap

Windows Authenticode signing and winget distribution, click-through mode and NaN's GLM four-hour window remain roadmap items, not current capabilities. A signed, notarized macOS ARM64 release is available above, with manual updates. Linux `.deb` and `.AppImage` installers are published with each release since v0.9.1, with manual updates; a Linux updater is not part of the project yet. Linux local development is covered in the section below.

## Linux development notes

The native Linux port was delivered through issues #105–#108 of the ODD project `quorb-linux-local-v1`. Since v0.9.1 the `.deb` and `.AppImage` are published in each release; for local development:

- Requirements: Node 22+, Rust, and the usual Linux system libraries of Tauri (`libwebkit2gtk-4.1-dev`, `libdbus-1-dev`, `pkg-config`, `build-essential`, `curl`, `wget`, `file`, `libxdo-dev`, `libssl-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`). Run from source with `npm install` + `npm run hooks:install` + `npm run app:dev`. The Windows preflight is skipped on Linux.
- Local installable bundles are decided: `.deb` for Debian/Ubuntu and `.AppImage` for Arch and the rest (see [`docs/build-linux.md`](./docs/build-linux.md)). They are built and verified by the manual Linux workflow (`.github/workflows/linux-ci.yml`, `with_bundle: bundle`) or locally with `npm run app:build` + the `.testcontainer/verify-*.sh` scripts. CI artifacts stay private to each run; the **Release** workflow builds and attaches the public Linux installers to the shared draft (see [docs/release-linux.md](./docs/release-linux.md)).
- Session and behaviour limits depend on the desktop session, and Settings shows them per surface in the «Sesión de escritorio» block:
  - X11: complete behaviour of always-on-top, tray icon, global shortcuts and transparency (the last only with a compositing WM).
  - GNOME on Wayland: AppIndicator extension needed to see the tray icon; always-on-top and click-through are limited by Mutter; global shortcuts are not global here (the X11 registration only responds while an X11 window has the keyboard focus).
  - KDE on Wayland: tray and always-on-top supported; global shortcuts are not global here (the X11 registration only responds while an X11 window has the keyboard focus).
  - WLR-based compositors (Hyprland, sway): very strict always-on-top; no tray if your bar has no StatusNotifier support.
- Quick diagnostics: `echo $XDG_SESSION_TYPE` (session type), `echo $XDG_CURRENT_DESKTOP` (current desktop), `$ quorb` debug from the terminal, plus Settings › Atajos for the shortcut errors and warnings.
- First run and config: if `config.json` exists but cannot be read, Quorb uses default values and does not show the first-run language selector; the first save from Settings replaces that file.
- Uninstalling Quorb on Linux does not delete `~/.config/es.egdev.quorb/config.json`. To see the first-run language selector again, delete that file.

## Contributing

Issues and PRs are welcome, especially provider integrations. A provider lives in `src-tauri/src/providers/<name>.rs`; wire its configuration and frontend settings as well.

The existing technical documentation is preserved in the [original English guide](./docs/original-readme.en.md) and [original Spanish guide](./docs/original-readme.es.md). These are historical copies, not the current release guide.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup and provider integration. For maintainers, [the release procedure](./CONTRIBUTING.md#releasing-maintainers) starts with **Release** on `main` and then **macOS notarization resume** with `publish` after Apple accepts. The owner reviews and publishes the draft only after the DMG and its checksum are attached.

## Resources

- [Source code](https://github.com/egdev6/quorb)
- [Issues](https://github.com/egdev6/quorb/issues)
- [Releases](https://github.com/egdev6/quorb/releases)
- [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

## License

[MIT](./LICENSE) © Enrique Gómez Navarro. Quorb is not affiliated with Anthropic, OpenAI, Google, Anysphere, GitHub, OpenRouter or NaN Builders; trademarks belong to their respective owners.

<!-- egdev:contact:start -->
## Contact
<div align="center">

[![Web](https://img.shields.io/badge/egdev.es-FF0036?style=for-the-badge&logo=googlechrome&logoColor=white)](https://egdev.es)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@egdev6)
[![Twitch](https://img.shields.io/badge/Twitch-9146FF?style=for-the-badge&logo=twitch&logoColor=white)](https://twitch.tv/egdev6)
[![X](https://img.shields.io/badge/X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/egdev66)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/egdev6/)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/egdev6/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/egdev6)
![Discord](https://img.shields.io/badge/Egdev5285-5865F2?style=for-the-badge&logo=discord&logoColor=white)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:egdev6@gmail.com)

</div>
<!-- egdev:contact:end -->

<!-- egdev:footer:start -->
---

<div align="center">

**⭐ If you find this project useful, consider giving it a star on GitHub ⭐**

</div>
<!-- egdev:footer:end -->
