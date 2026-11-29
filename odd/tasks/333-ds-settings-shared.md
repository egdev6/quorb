# #333 — Migrate shared Settings pieces to EGDEV design system

Branch: `feat/333-ds-settings-shared` from `main`.
Issue: [egdev6/quorb#333](https://github.com/egdev6/quorb/issues/333)
DS gap: [egdev6/egdev-design-system#605](https://github.com/egdev6/egdev-design-system/issues/605) (NavList action entries)

## Objective

Migrate shared Settings shell pieces to `@egdev/ui` / DS patterns, removing `eg-*` markup and raw controls where DS covers the case, while preserving behavior and accessibility.

## Scope

- Includes: `src/settings/ui.tsx`, `src/settings/chrome.tsx`, `src/Settings.tsx` (scope ds-scope-v2).
- Excludes: panel modules (#334-#338), behavior/persistence changes, scale (#323), `Section` `InDrawer` branch (`q-*`, out of scope by maintainer), NavList button support (DS gap #605).
- Maintainer decisions:
  - `ghost` -> `neutral`; `secondary` stays `secondary`.
  - `Notice` `summary` always has visible text; unread/read-error detail goes in `children`.
  - `Settings.tsx:690` error uses `Notice tone="danger"`.
  - `SettingsNav` stays as-is until DS #605 resolves; add exception/TODO pointing to #605 when touched.

## Tasks

- [x] T1 | Migrate `src/settings/ui.tsx` to DS components where covered; remove corresponding allowlist entries in same commit; keep `InDrawer` branch behavior/markup as out-of-scope. Verify: ds:doctor, typecheck, tests, biome. Evidence below.
- [ ] T2 | Migrate `src/settings/chrome.tsx` to DS components where covered; keep `SettingsNav` custom buttons with DS gap exception/TODO #605; remove migrated allowlist entries. Verify: ds:doctor, typecheck, tests, biome.
- [ ] T3 | Migrate `src/Settings.tsx` remaining locale `<select>` and error block (`Notice tone="danger"`); verify no `eg-*`/raw select remain in scope. Verify: ds:doctor, typecheck, tests, biome.
- [ ] T4 | Capture before/after screenshots es/en, ds:report, WebView2 check note, PR evidence. Verify: ui:screenshots artifacts, check outputs.

## Checks / Evidence

- `npm run ds:doctor -- --fail-on-pending`
- `npm run typecheck`
- `npm test`
- `npx biome ci`
- `npm run ds:report`
- `npm run ui:screenshots` (es/en, before/after)
- WebView2: pending unless explicitly validated in Windows WebView2.

### T1 evidence (Node 24.15.0)

- Commit: `3b19a48` `refactor(settings): migrate shared UI to @egdev/ui` (PR1 work unit).
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (release-only checks skipped without `--from`).
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 86 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: 0 errors, 227 pre-existing warnings, 33 infos.
- `npm run ds:report` → exit 0: overall 2.90%, interactive 4.20%, DS 9 instances. The remaining raw `a` at `src/settings/ui.tsx:61` is the anchor that `Link asChild` composes to preserve the `openUrl` click handler.
- `npm run ui:screenshots` → exit 0: `build` passed and `Captured 18 screenshots in screenshots/ (manifest.json).` Baseline copies live outside the repo in `/tmp/opencode/333-before/{en,es}`. Changed pairs: `settings-alerts`, `settings-look`, `settings-shortcuts`, `settings-updates` in both locales; provider/drawer, main, locale, detail and overlay pairs unchanged.
- DS APIs used: `ModuleCard variant="banded"` for the non-drawer `Section`; `Field layout="choice"` + `Switch` for `Toggle`; `Field` with `readout` for `Field`; `Link asChild arrow={false}` over the original anchor for `Link`; `Field` + `Input type="password"` + `Button` (`primary` save, `neutral` remove) for `SecretInput`. The `InDrawer` branch is unchanged.
- Test assertions updated only where they pinned the old markup: `src/Settings-accounts-i18n.test.tsx`, `src/Settings-api-panels-i18n.test.tsx`, `src/Settings-email-i18n.test.tsx`, `src/lib/destructive-buttons.test.ts`.
- Risks to review: `ModuleCard` always renders a `Ready` badge; `Field layout="choice"` places the switch before the label; DS `Button` has no destructive variant, so key removal uses `neutral`; `Field.hint` is typed `string` but callers pass `ReactNode` (links/code), so the wrapper keeps a documented cast because DS `FieldMessage` renders children verbatim.

## Delivery

- Three PR slices approved by the maintainer, in order: PR1 = T1 (`3b19a48`), PR2 = T2, PR3 = T3. No PR has been published.

## Notes

- DS Consumer Request for NavList actions published: https://github.com/egdev6/egdev-design-system/issues/605
- Do not publish PR/comments/issues without explicit maintainer approval.
