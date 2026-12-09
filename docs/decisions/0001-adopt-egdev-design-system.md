# ADR 0001: Adopt the EGDEV design system packages

## Status

Accepted (2026-11-29, [#322](https://github.com/egdev6/quorb/issues/322)). Adapted from Nexo's ADR 0001.

## Context and decision

Until now, Quorb has styled its UI with a raw copy of the EGDEV Foundation CSS in `src/ds/egdev/`. That copy was taken from the October 2026 redesign and is not versioned. Quorb now consumes the versioned [EGDEV design system](https://github.com/egdev6/egdev-design-system) packages instead, so the widget, panels and Settings share the same tokens and components as the other EGDEV apps. App-specific composition remains Quorb's responsibility.

The packages are vendored in `vendor/egdev/` as `egdev-<pkg>-<version>-<dscommit>.tgz`, committed to the repository and installed with exact `file:` specifiers. **A clean clone builds, tests and checks the UI without a local design-system checkout.** The vendored release, its commit and the doctor options live in `egdev-ds.json`. Run `npx egdev-ds status . --json` to see which versions are installed.

| Package | Role |
| --- | --- |
| `@egdev/tokens` | Visual tokens and CSS. |
| `@egdev/ui` | Shared components and their CSS. |
| `@egdev/system` | Dev dependency that supplies the generated agent reference. |
| `@egdev/mcp` | Dev dependency that supplies the agents' MCP server (`.mcp.json`). |
| `@egdev/cli` | Dev dependency that supplies `egdev-ds`, run as `npm run ds:doctor`. |

## Rules

1. Use `@egdev/ui` for shared UI and `@egdev/tokens` for visual values. Do not add local tokens or components that duplicate the design system. Before writing JSX, look up the component through `@egdev/mcp` or `design/system.md`.
2. Exhaust the public API before asking for something new. Check the component's props in the vendored `.d.ts`, including those of the elements it accepts as children. If something is still missing, request it in [egdev-design-system](https://github.com/egdev6/egdev-design-system/issues) instead of maintaining a parallel implementation in Quorb. Every temporary workaround needs three things:
   - a `TODO(egdev-design-system#N)` comment in the code;
   - an entry in the guard allowlist that links the issue;
   - a condition for removing it.
3. Do not override `.eg-*` classes outside `src/theme/`. Overrides that already exist there are migration debt, not permission for new ones.
4. Pin exact versions. Each design-system bump is its own reviewed change, made by the maintainer with `egdev-ds upgrade`. Contributors never vendor from a local checkout.
5. Verify behavior that depends on the browser in the real Tauri WebView (WebView2 on Windows), not only in Chrome or jsdom.

The native window chrome, the edge-docked strip geometry and the ring gauges' data mapping are specific to Quorb, not general-purpose design-system components.

## Upgrading (maintainer)

The design-system maintainers pack each release into `../egdev-design-system/release/`, where `release.json` records the commit, whether the tree was dirty and the sha256 of each tarball. To preview an upgrade and then apply it as a separate change:

```sh
node ../egdev-design-system/packages/cli/bin/egdev-ds.mjs upgrade . --dry-run
node ../egdev-design-system/packages/cli/bin/egdev-ds.mjs upgrade .
npx egdev-system-md --write
npm run ds:doctor
```

`design/system.md` is generated from `@egdev/system`; never edit it by hand. Regenerate it on every upgrade, and check it with `npx egdev-system-md --check`. After upgrading, restart Vite with `--force`.

## Current overrides and migration

- Quorb uses the design-system scale as `@egdev/tokens` ships it. Version 0.7.0 shrank spacing and radii by 20 % and changed `--icon-size`, `--nav-height`, `--content-max`, `--gutter`, `--effect-grid-size`, `--color-fg-brand-raised` and `--gradient-hot`. The temporary `src/theme/scale.css`, which kept the previous values, was removed in [#323](https://github.com/egdev6/quorb/issues/323). Neither `src/theme/` nor `src/styles.css` may redeclare those tokens; guard tests in `src/lib/ui-theme.test.ts` pin this.
- The package CSS lives in `@layer components`, so Quorb's generic element rules in `src/styles.css` sit in `@layer base` (below it), and a few theme rules are scoped with `:not(...)`. That way the design system's current, hover and pressed states still apply, as they did with the unlayered copy. Guard tests in `src/lib/ui-theme.test.ts` pin this.
- The other `.eg-*` overrides in `src/theme/theme.css` predate this decision. They are audited in the F0b guard baseline of [#322](https://github.com/egdev6/quorb/issues/322) and in the per-surface migration issues.
- [`src/design-system-allowlist.ts`](../../src/design-system-allowlist.ts) records one entry per existing raw element, linked to Quorb migration issues [#326](https://github.com/egdev6/quorb/issues/326), [#327](https://github.com/egdev6/quorb/issues/327), [#328](https://github.com/egdev6/quorb/issues/328) and the Settings issues [#333](https://github.com/egdev6/quorb/issues/333)–[#338](https://github.com/egdev6/quorb/issues/338), children of [#329](https://github.com/egdev6/quorb/issues/329). Delete the matching entry as soon as the element is replaced by an `@egdev/ui` component. Run `npm run ds:doctor` with Node 24: it fails on new violations and stale entries. The CI guard also rejects placeholder issues; build jobs stay on Node 22. Run `npm run ds:report` for global and per-file adoption, including the interactive percentage.

## Screenshot evidence

Use `npm run ui:screenshots` to rebuild the production UI and capture the same fixture in `es` and `en`. It runs headless Chromium with mocked Tauri IPC, a fixed clock, seeded randomness and no external requests. The workflow publishes the PNGs and SHA-256 manifest as the `ui-screenshots` artifact on PRs and pushes to `main`.

| Capture | Viewport (CSS px; DPR 2, overlay DPR 1) |
| --- | --- |
| `main` | 256 × 72, a representative open strip with three providers |
| `detail` | 330 × 260, the Rust builder size; the open card fits this height with history expanded |
| `overlay` | 1920 × 1080, the full fixture monitor; confetti paused after 22 frames |
| `locale` | 420 × 240, the bilingual first-run picker before a choice |
| `settings-{providers,look,alerts,shortcuts,updates}` | 1040 × 920, the native width and height cap, at scale 1 (the native 85% zoom was retired in #390) |

For the migration issues ([#326](https://github.com/egdev6/quorb/issues/326)–[#328](https://github.com/egdev6/quorb/issues/328) and [#333](https://github.com/egdev6/quorb/issues/333)–[#338](https://github.com/egdev6/quorb/issues/338)), attach the relevant before/after PNGs in both languages using the same capture environment. Follow [the local setup in CONTRIBUTING](../../CONTRIBUTING.md#design-system). These artifacts compare frontend styling; they do not verify native window chrome, compositor behavior or real provider integrations.
