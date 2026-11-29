# #322 F0c — window screenshots in CI
Branch: `feat/322-ds-screenshots` from `origin/main` `4e6d03e` (F0b merged). Delivery: work-unit commits; push, PR and merge remain user decisions.
Risk: item 5 (new dev dependency and browser download in CI, new workflow).

## Specs

- S1: #322 scope: "Las capturas en CI de cada ventana (widget, detalle, Ajustes por panel, overlay y selector de idioma), sobre Vite con el IPC de Tauri simulado y en los dos idiomas, subidas como artefacto de la PR."
- S2: #322 F0c row: "Capturas por ventana en CI" — validation "Artefacto en la PR"; exit "Todas las ventanas y los dos idiomas".
- S3: The app is the real production build (`npm run build` → `dist/`), served locally and rendered in headless Chromium. Each window is selected through the Tauri window label (`main.tsx` reads `getCurrentWindow().label`). The Tauri IPC is simulated in the page (`window.__TAURI_INTERNALS__`: `invoke`, `metadata.currentWindow.label`, `transformCallback`, the event plugin's `listen`/`unlisten`/`emit`) with **deterministic fixture data** and no network: a fixed config in `es` and `en`, two or three providers with usage at varied levels, history, and an email/secret status. Time, animations and randomness are frozen so that two runs produce identical PNGs.
- S4: Captured views:
  - `main` (widget strip, open);
  - `detail`;
  - `overlay`;
  - `locale` (first-run picker);
  - `settings`, one capture per navigation panel.

  Every view is captured in `es` and `en`, at a fixed viewport and device scale factor that match the window size the app uses. The output is `screenshots/<locale>/<view>.png` plus a `manifest.json` listing the views, their size and their sha256.
- S5: A run fails (non-zero exit, clear message) if a view throws, logs a page error, makes an unexpected `invoke` (a command without a fixture), or renders an empty root. Unknown commands are listed, never silently answered with `null`.
- S6: The workflow `.github/workflows/ui-screenshots.yml` runs on pull requests and on pushes to `main`. It builds, captures and uploads the PNGs and the manifest with `actions/upload-artifact`, with actions pinned by SHA, `permissions: contents: read`, `persist-credentials: false` and no secrets. It installs only the Chromium that Playwright needs. A structural workflow test pins this, in the style of `scripts/ds-guard-workflow.test.mjs`.
- S7: `npm run ui:screenshots` reproduces the capture locally, and `CONTRIBUTING.md` explains how to use it to bring before/after evidence for the migration issues (#326–#329). The existing tests, Biome, the build and `ds:doctor` stay green.

## Tasks

- T1 | S3-S5, S7 | worker | done | Capture harness, fixtures and npm script. Commit: —
- T2 | S6 | worker | done | Workflow, workflow test and docs. Commit: —
- T3 | S1-S7 | gentle-ai-verify | done (D1 fixed by parent) | Independent verification (item 5); determinism check. Commit: n/a

## Log

L1 — User verbatim: "Sí, F0c" (and "Sí, las tres": #326, #327 and #328 opened to contributors with `status:approved`).
L2 — Tauri commands invoked by the frontend (non-test sources): updater_mode, show_detail, shortcut_warnings, shortcut_errors, set_widget_bounds, set_tray_tooltip, set_surface_clip, set_secret, set_detail_bounds, session_stamp, send_email_alert, secret_status, save_config, play_effect, patch_config, overlay_done, open_settings, open_login, nine_router_logout, nine_router_login, nan_probe, nan_login_request, nan_login_complete, install_codex, get_wm_info, get_history, get_config, fetch_usage, email_status, codex_setup_status, choose_locale, check_provider, cancel_widget_placement, account_session. Events listened to: config-changed, email-status, open-peak, play-effect, refresh-now, widget-hidden, widget-shown. Plugins in use: autostart, dialog, notification, opener, process and updater (their IPC also needs mocks).
L3 — T1/S3–S4: Playwright 1.65.1, Chromium headless shell 1255. Two consecutive `npm run ui:screenshots` runs exited 0, each rebuilding `dist/` and emitting 18 PNGs. The manifests were byte-identical (`sha256: eb1a1d8e57ac6f167f709bc7773ec6a990d0c21c49d501ee451a3829defd9f5c`); all 18 file SHA-256 values matched the manifest on both runs. DPR 1 in both locales: `main` 256×72, `detail` 330×260, `overlay` 1920×1080, `locale` 420×240, `settings-{providers,look,alerts,shortcuts,updates}` 1040×920. The picker and confetti are language-neutral, and the widget localizes accessible labels rather than the logos.
L4 — Visual spot-check: widget showed Claude, Codex and OpenRouter rings; detail showed Claude meters, pace and the open localized history chart; overlay showed the confetti frame; picker showed Español and English with no choice made. Settings showed the provider cards, ring/dock/language controls, Resend and alert controls, shortcut bindings, and the installed version and project card. Coverage is a viewport snapshot of each selected panel, not a full scroll, native WebView/compositor validation, or a survey of transient, error and provider-drawer states.
L5 — S5: The first capture exited 1 with `Unexpected Tauri invokes: plugin:window|show, set_surface_clip, set_tray_tooltip` when Playwright omitted `undefined` fixture fields. Explicit JSON `null` now represents known native unit results. Unknown calls still reject and are deduplicated in the view error even if the UI catches the rejection. Page exceptions, console errors and empty roots also fail the capture.
L6 — T2/S6–S7: workflow structure passes locally, including SHA pins, read-only access, Chromium-only install and 14-day artifact retention. It has not yet run on GitHub. `npm test`: 1300 Vitest + 377 Node passes (8 new contracts); RED from absent harness/workflow, GREEN after implementation. `npm run typecheck`, `npx biome ci`, `npm run build`, and `npm run ds:doctor -- --fail-on-pending` exited 0. Biome reported 225 warnings and 33 infos; Vite reported the existing chunk-size warning. The repository policy checker passed against HEAD (zero findings/gaps); `node scripts/i18n-inventory.mjs --check` passed without regeneration.
L7 — Additive lockfile proof versus `git show origin/main:package-lock.json`: +30/-0; removing only the root Playwright pin and the `playwright` / `playwright-core` records yields deep equality with the base. Screenshots are ignored; no files staged or committed.
L3 — Parent change: DPR 2 for every view narrower than 1100 CSS px (strip 512×144, detail 660×520, picker 840×480 in PNG px), so the small windows are legible; the overlay stays at DPR 1. Two consecutive runs give the same manifest (`c9bebefb…`). `npm test` (1300 + 377) and `biome ci` pass.
L4 — Finding for the owner (not fixed here; scope #329): in the `es` Providers panel of Settings, the "PROVEEDORES" header overlaps the "Refrescar cada … min" control at the emulated 85 % zoom with Linux fonts (Liberation Sans Narrow / DejaVu, because the DS fonts are not bundled). Check on Windows whether the real window shows it too. Captures are evidence for before/after comparison in the same environment, not a pixel reference for Windows.
L5 — Independent verify: S1, S2, S5, S6 and S7 met; D1 blocker: the DPR 2 change (L3) left the fixture's `plugin:window|scale_factor` and `detail.scaleFactor` at 1, so `useTextScale` read it as 200 % Windows text and shrank the detail card to a quarter of the image. Fix: `captureDpr(view)` in `views.mjs` feeds both the browser DPR and the fixture scale factors, pinned by a unit test. The test was written after the fix and was not observed failing first; the verifier reproduced the defect and confirmed the same fix in its scratch. After the fix the detail card fills the full height (301×520 of 660×520). Two runs give the same manifest (`052c1b1f…`). `npm test` (1300 + 378), `biome ci` and typecheck pass. ADR table updated (D2). D3 (npm reordering the `@egdev/*` keys in package.json) is left as npm writes it. Not verified: `npm audit` against origin/main, which needs network.

Slice boundary: one PR (about 1,000 authored lines: harness, fixtures, workflow and tests).
