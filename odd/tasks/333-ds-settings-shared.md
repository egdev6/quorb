# #333 — Migrate shared Settings pieces to EGDEV design system

Branch: `feat/333-ds-settings-shared` from `main`.
Issue: [egdev6/quorb#333](https://github.com/egdev6/quorb/issues/333)
DS gaps: [egdev6/egdev-design-system#605](https://github.com/egdev6/egdev-design-system/issues/605) (NavList action entries), [egdev6/egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624) (status-free `ModuleCard` panel)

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
- [x] R1 | Address the PR #343 maintainer review: restore the original `Section` markup (`ModuleCard` always renders a "Ready" badge and exposes no public prop to omit it), restore the `eg-field--range` readout label so the user accent still paints sliders, switch `Toggle` to `Field layout="choice-trailing"` with the switch on the right, and record the `hint` typing gap here instead of expanding the cast. The badge gap was escalated and published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). Verify: ds:doctor, typecheck, tests, biome, screenshots es/en, i18n inventory.
- [x] R2 | Address the second PR #343 maintainer review: make the `choice-trailing` Field full width so the switch sits at the row end, restore Quorb's 15px/13px type sizes through a theme-scoped rule, register the `ModuleCard` badge gap with a TODO and issue-backed allowlist entry, and refresh this evidence. Verify: ds:doctor --fail-on-pending, typecheck, tests, biome, i18n inventory, screenshots es/en.

## Review feedback

- PR #343 `CHANGES_REQUESTED` (2026-11-29T21:44:14Z). Accepted: `neutral` for "Eliminar key".
- Badge gap: `ModuleCard` unconditionally renders a `Badge` with the default text "Ready"; the public API has no omit prop. The maintainer approved the Consumer request in PR #343 review and it is published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). `Section` keeps its original markup with a `TODO(egdev-design-system#624)` and an issue-backed `component-gap` allowlist entry; remove both when the DS supports a status-free panel.
- Range gap: the DS `Slider` uses a token-owned brand fill and `Field` root `className` is layout-only, so a consumer accent cannot be passed through the published DS contract. Keep the original readout `<label className="eg-field eg-field--range">` for those fields with its existing `quorb#333` allowlist entry.
- `hint` gap: DS `Field.hint` is typed `string`, not `ReactNode`. The local wrapper keeps its documented cast because `FieldMessage` renders children verbatim; record the limitation here rather than adding a new cast.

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

### R1 evidence (Node 24.15.0)

- Commit: `754e1533ed0dd8e75543bbb64b77b60322fa9589` `fix(settings): restore Section markup and range accent from review` (PR1 review-fix work unit).
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (release-only checks skipped without `--from`).
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 86 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: 0 errors, 227 pre-existing warnings, 33 infos.
- `npm run ds:report` → exit 0: overall 2.27%, interactive 4.17%; `src/settings/ui.tsx` has 7 DS instances (5 interactive) and 2 remaining raw interactive elements (the range readout label and the composed anchor).
- `npm run ui:screenshots` → exit 0: build passed and `Captured 18 screenshots in screenshots/ (manifest.json).` Compared against `/tmp/opencode/333-before/{en,es}`: changed pairs are `settings-alerts`, `settings-look`, `settings-shortcuts`, `settings-updates` in both locales; `detail`, `locale`, `main`, `overlay`, `settings-providers` are byte-identical in both locales. The changed pairs retain the remaining T1 DS `Link`/`SecretInput` conversions and the `choice-trailing` toggle placement.
- DOM verification of the freshly built app (Playwright, all five Settings panels in es and en): no "Ready"/"Listo" badge text in any of the 10 combinations; `label.eg-field--range` wraps 3 sliders in `look` and 1 in `alerts` per locale, with readouts `48 px`, `94 %`, `50 %`, `90 %` and inline `--v` fill values. `--color-fg-brand-default` resolves to `#FF0036`, and the bundled track rule uses `linear-gradient(90deg, var(--color-fg-brand-default) var(--v), ...)`; the user accent therefore still paints slider fills.
- `node scripts/i18n-inventory.mjs` → exit 0; regeneration produced no diff. `node scripts/i18n-inventory.mjs --check` → exit 0.
- Only the range-readout allowlist entry was restored (`quorb#333`), with a reason tied to a future public consumer-accent API. The upstream badge issue was not yet published at that point; it was approved in review and registered in R2 as #624.
- WebView2: pending — native Windows WebView2 visual acceptance cannot be exercised on Linux; Playwright screenshots do not substitute for it.

### R2 evidence (Node 24.15.0)

- Commit: `4fc74b3e50e716949913ab9c645bb3dda3742f4b` `fix(settings): right-align switch rows and register ModuleCard badge gap` (PR1 second review-fix work unit, unpushed).
- `npm ci` → exit 0: `added 276 packages, and audited 277 packages in 5s`, 2 moderate vulnerabilities reported by `npm audit`.
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (release-only checks skipped without `--from`); no DS040/DS042 error or stale allowlist entry.
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 86 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: 0 errors, 227 warnings, 33 infos.
- `npm run ui:screenshots` → exit 0: build passed and `Captured 18 screenshots in screenshots/ (manifest.json).` No pixel baseline exists here: `/tmp/opencode/333-before` is absent, and the PNGs were not visually inspected by this agent.
- DOM verification of the freshly built app (Playwright, `alerts` panel in en and es): `.q-choice-row .eg-label` computes to `15px`, `.q-choice-row .eg-field-message` to `13px` where a hint is present, and the switch's right edge coincides with the Field root's right edge (`switchRightInset: 0` px) on every measured row.
- `node scripts/i18n-inventory.mjs --check` → exit 0 before final regeneration. `node scripts/i18n-inventory.mjs` (unconditional, last mutation before the commit) → exit 0, no diff. Final `node scripts/i18n-inventory.mjs --check` → exit 0.
- Scope: `Toggle` keeps `Field layout="choice-trailing"` with `className="q-choice-row w-full"`; the theme-scoped rule sets only font sizes; `Section` markup is unchanged apart from the `egdev-design-system#624` TODO; the matching `component-gap` allowlist entry replaces no existing exception.
- WebView2: pending — native Windows WebView2 visual acceptance cannot be exercised on Linux; Playwright screenshots do not substitute for it.

## Delivery

- Three PR slices approved by the maintainer, in order: PR1 = T1 (`3b19a48`, PR #343), PR2 = T2 (PR #344), PR3 = T3 (PR #345). All three are open; none merged. The R2 work unit `4fc74b3` is local on `feat/333-ui` and unpushed; push is the user's decision.

## Notes

- DS Consumer Request for NavList actions published: https://github.com/egdev6/egdev-design-system/issues/605
- Do not publish PR/comments/issues without explicit maintainer approval.
