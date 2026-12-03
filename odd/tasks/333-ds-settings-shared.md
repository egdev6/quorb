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
- [x] T2 | Migrate `src/settings/chrome.tsx` to DS components where covered; remove migrated allowlist entries. Verify: ds:doctor, typecheck, tests, biome. Evidence below. *(Supersession note: `SettingsNav` is already migrated to `NavList` in the PR #343 base `0b84ef8` and stays untouched here; the collapse-toggle exception points to `#676`. DS #605 is resolved; PR #344 keeps zero `#605` entries and removes its six own chrome allowlist entries.)*
- [x] T3 | Migrate `src/Settings.tsx` remaining locale `<select>` and error block (`Notice tone="danger"`); verify no `eg-*`/raw select remain in scope. Verify: ds:doctor, typecheck, tests, biome. Evidence below.
- [x] T4 | Capture before/after screenshots es/en, ds:report, WebView2 check note, PR evidence. Verify: ui:screenshots artifacts, check outputs. Local checks passed; WebView2 validation is PENDING (not available in this Linux environment). Evidence below.
- [x] R1 | Address the PR #343 maintainer review: restore the original `Section` markup (`ModuleCard` always renders a "Ready" badge and exposes no public prop to omit it), restore the `eg-field--range` readout label so the user accent still paints sliders, switch `Toggle` to `Field layout="choice-trailing"` with the switch on the right, and record the `hint` typing gap here instead of expanding the cast. The badge gap was escalated and published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). Verify: ds:doctor, typecheck, tests, biome, screenshots es/en, i18n inventory.
- [x] R2 (PR #343) | Address the second PR #343 maintainer review: make the `choice-trailing` Field full width so the switch sits at the row end, restore Quorb's 15px/13px type sizes through a theme-scoped rule, register the `ModuleCard` badge gap with a TODO and issue-backed allowlist entry, and refresh this evidence. Verify: ds:doctor --fail-on-pending, typecheck, tests, biome, i18n inventory, screenshots es/en.
- [x] R2 (PR #344) | Address PR #344 maintainer review on `chrome.tsx`: restore baseline `SettingsHeadTitles` markup because `SectionHeader` cannot reproduce Quorb spacing under its public className contract; keep DS `Switch` but restore baseline autostart typography/click target with `eg-check` + `useId()` + `<label htmlFor>`; make `AutostartNotice` show `summary={error}` with unread detail in children; convert `DesktopSessionNotice` children to inline content inside `Notice` and add explicit `role="status"`; add focused SSR regressions. Verify: ds:doctor, typecheck, tests, biome, ds:report, ui:screenshots vs `/tmp/opencode/333-before`, DOM checks, i18n inventory.

## Review feedback

- PR #343 `CHANGES_REQUESTED` (2026-11-29T21:44:14Z). Accepted: `neutral` for "Eliminar key".
- Badge gap: `ModuleCard` unconditionally renders a `Badge` with the default text "Ready"; the public API has no omit prop. The maintainer approved the Consumer request in PR #343 review and it is published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). `Section` keeps its original markup with a `TODO(egdev-design-system#624)` and an issue-backed `component-gap` allowlist entry; remove both when the DS supports a status-free panel.
- Range gap: the DS `Slider` uses a token-owned brand fill and `Field` root `className` is layout-only, so a consumer accent cannot be passed through the published DS contract. Keep the original readout `<label className="eg-field eg-field--range">` for those fields with its existing `quorb#333` allowlist entry.
- `hint` gap: DS `Field.hint` is typed `string`, not `ReactNode`. The local wrapper keeps its documented cast because `FieldMessage` renders children verbatim; record the limitation here rather than adding a new cast.
- PR #344 maintainer review (2026-11-29, `feat/333-chrome`): `SettingsHeadTitles` must match the baseline Quorb spacing; `SectionHeader` cannot reproduce it because its public contract allows only outer placement on `className` and owns inner typography. Restore the baseline `q-head__titles` markup from `668d379`. Keep the DS `Switch` for autostart (approved) but restore baseline typography/click target with `eg-check` + `useId()` + `<label htmlFor>` instead of `Field layout="choice"`. `AutostartNotice` must use `summary={error}` and place unread detail in `children` to avoid duplicated visible text. `DesktopSessionNotice` children must be inline inside `Notice` because `Notice` wraps children in `span.eg-notice__text`; block `<p>/<ul>/<li>` are invalid there. Preserve `role="status"` on the desktop notice.

## Checks / Evidence

- `npm run ds:doctor -- --fail-on-pending`
- `npm run typecheck`
- `npm test`
- `npx biome ci`
- `npm run ds:report`
- `npm run ui:screenshots` (es/en, before/after)
- WebView2: pending unless explicitly validated in Windows WebView2.

### T1 evidence (Node 24.15.0)

- Superseded for PR #343 by R1 below: `Section` is back to its original markup, `Toggle` uses `layout="choice-trailing"`, and the range readout keeps `eg-field--range`. The DS API notes here describe the original T1 attempt, not the current branch state.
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

### R2 evidence (PR #343, Node 24.15.0)

- Commit: `baa8aad1efd5bece5a9ea9234d900256e9e33b8f` `fix(settings): right-align switch rows and register ModuleCard badge gap` (PR1 second review-fix work unit, published on `feat/333-ui` at PR #343 head `74f6020`).
- `npm ci` → exit 0: `added 276 packages, and audited 277 packages in 5s`, 2 moderate vulnerabilities reported by `npm audit`.
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (release-only checks skipped without `--from`); no DS040/DS042 error or stale allowlist entry.
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 86 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: 0 errors, 227 warnings, 33 infos.
- `npm run ui:screenshots` → exit 0: build passed and `Captured 18 screenshots in screenshots/ (manifest.json).` The earlier `/tmp/opencode/333-before` baseline is gone; see the local pre-push validation below for the replacement comparison. The PNGs were not visually inspected by this agent.
- DOM verification of the freshly built app (Playwright, `alerts` panel in en and es): `.q-choice-row .eg-label` computes to `15px`, `.q-choice-row .eg-field-message` to `13px` where a hint is present, and the switch's right edge coincides with the Field root's right edge (`switchRightInset: 0` px) on every measured row.
- `node scripts/i18n-inventory.mjs --check` → exit 0 before regeneration. `node scripts/i18n-inventory.mjs` (unconditional, last mutation before the work-unit commit) → exit 0 and the agent reported no diff; the parent's later re-run did produce a diff from the new `#624` TODO, raw `<section>` tag and allowlist reason (React texts 1263 → 1266, sites 1473 → 1476). The regenerated `docs/i18n-inventory.md` is included in the evidence commit. Final `node scripts/i18n-inventory.mjs --check` → exit 0.
- Scope: `Toggle` keeps `Field layout="choice-trailing"` with `className="q-choice-row w-full"`; the theme-scoped rule sets only font sizes; `Section` markup is unchanged apart from the `egdev-design-system#624` TODO; the matching `component-gap` allowlist entry replaces no existing exception.
- WebView2: pending — native Windows WebView2 visual acceptance cannot be exercised on Linux; Playwright screenshots do not substitute for it.

### R2 local pre-push screenshot validation

- CI artifacts were downloaded for `main` (`668d379`, run `46297937828`, artifact `15324193836`) and the previous PR head (`07ec8a5`, run `46317896388`, artifact `15332278961`). Direct local-vs-CI pixel comparison showed environment noise in views untouched by this PR, so both baselines were regenerated locally with the same Node 24.15.0 / Chromium headless shell 1255 toolchain as R2.
- Local baselines: `/tmp/opencode/333-local-main` (`main` at `668d379`) and `/tmp/opencode/333-local-pr` (`07ec8a5`); R2 captures are in `screenshots/`. With the same environment, `detail`, `locale`, `main`, `overlay` and `settings-providers` are pixel-identical across all three states in both locales. R2 changes only `settings-alerts`, `settings-look`, `settings-shortcuts` and `settings-updates` relative to `07ec8a5`.
- DOM geometry probe on the freshly built `alerts` and `look` panels (en): `main` and R2 match exactly — label `15px`, hint `13px`, row widths `672`/`638`, `switchRightInset: 0` on every real toggle row. The previous PR head measured `11.2px`/`11.2px` with row widths between `104` and `585`. Both reviewer blockers are therefore resolved locally.
- Pixel difference against local `main`: `settings-look` improved from `11.336%` (previous PR head) to `8.607%` (R2); `settings-alerts` from `15.381%` to `14.911%`. The residual diff is the already-reviewed DS migration styling (including the DS `Switch` itself), not the two blockers. No global pixel shift was found (best alignment stays at `dy=0, dx=0`).
- Limitation: this agent cannot view PNG input, so the conclusion rests on deterministic capture hashes, pixel statistics and DOM geometry, not human visual inspection. WebView2 remains pending.
- Before this evidence commit, `node scripts/i18n-inventory.mjs` was rerun unconditionally after all source edits: it changed `docs/i18n-inventory.md` (`src/` hash `182dbd9` → `cd7760d`, React texts 1263 → 1266, sites 1473 → 1476), and that generated file is part of the commit. `node scripts/i18n-inventory.mjs --check` exits 0 afterwards.

### R2 evidence (PR #344, Node 24.15.0)

- Note: T2 evidence below is superseded by R2 and the rebased `feat/333-chrome` branch state; R2 is the current review-fix record for PR #344.
- `npm run ds:doctor -- --fail-on-pending`: exit 0, `0 errors, 0 warnings, 3 skipped`.
- `npm run typecheck`: exit 0.
- `npm test`: exit 0 (`223` test files, `1600` tests passed; node tests `392` pass/`0` fail).
- `npx biome ci`: exit 0, `Checked 267 files`, `No fixes applied`, `227 warnings`, `33 infos`.
- `npm run ds:report`: exit 0, overall `4.82%` (`15` DS / `187` custom / `109` raw interactive / `566` raw structural / `27` other / `904` total), interactive `9.17%`.
- `npm run ui:screenshots`: exit 0, `Captured 18 screenshots in screenshots/ (manifest.json)`. Comparison vs `/tmp/opencode/333-before/{en,es}`: changed only `en/es settings-alerts,settings-look,settings-providers,settings-shortcuts,settings-updates`; identical `detail,locale,main,overlay` in both locales.
- DOM checks (fresh dist served via Playwright, fixture with autostart error): ES 5 Settings pages (`providers,look,alerts,shortcuts,updates`) all `q-head` h1 `40px/800`, description `14px/500`. Alerts: DS Switch `[role=switch]` present with associated label `htmlFor===id`, label `15px/500`, AutostartNotice `role=alert`, warning/sm, summary=`"No se pudo activar el inicio automático"`, body contains error before detail, body does not duplicate summary. Providers: DesktopSessionNotice `role=status`, no `<p>/<ul>/<li>` in `.eg-notice__text`. EN DOM harness failed after ES pass with app `pageerror: Cannot read properties of undefined (reading 'alwaysOnTop')`; not used as pass evidence. EN parity evidenced by SSR regressions and captured EN screenshots.
- `node scripts/i18n-inventory.mjs`: exit 0 (pre-commit, working-tree-unaware by git ref; not final proof).
- `node scripts/i18n-inventory.mjs --check`: exit 0 (pre-commit, not final proof).
- Post-commit inventory proof (required by task): `docs/i18n-inventory.md` must be regenerated against the rebased HEAD (`0b84ef8..HEAD`) with the R2 lesson sequence (commit source first, then `--ref HEAD --out`, then `--check`); the inventory regeneration is the remaining step of this session.
- Commit: `71020b1` `fix(settings): restore PR 344 review chrome regressions` (rebase of `9b59b58` onto `0b84ef8`).

### R2 follow-up evidence (PR #344, autostart switch — SUPERSEDED, rejected markup)

- Applied fix at the time: `DsField layout="choice-trailing" className="q-choice-row w-full"` around the DS `Switch`. **Rejected by the maintainer (2026-11-30 review)**: the full-width row pushed the cards down. The final accepted markup is the R3 one below (`eg-check` + `<label htmlFor>` + `Switch`, header top-right); the historical checks in this section describe the rejected state and are kept only as history.
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped`.
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npx biome ci` → exit 0: `Checked 267 files in 369ms. No fixes applied. Found 227 warnings. Found 33 infos.`
- `npm test` → exit 0: Vitest `Test Files 86 passed (86)`, `Tests 1309 passed (1309)`; `node --test` `tests 392`, `pass 392`, `fail 0`.
- `npm run ui:screenshots` → exit 0: build passed (`✓ built in 3.55s`) and `Captured 18 screenshots in screenshots/ (manifest.json).`
- `node scripts/i18n-inventory.mjs --ref HEAD --check` → exit 1 on the first post-commit run: `docs/i18n-inventory.md is out of date in its header tree hashes only (the listed texts still match); refresh them with: node scripts/i18n-inventory.mjs --out docs/i18n-inventory.md`.
- `node scripts/i18n-inventory.mjs --ref HEAD --out docs/i18n-inventory.md` → exit 0; only the `src/` tree hash changed (`d6e9827` → `224b59c`), and the regenerated file is included in the amended work-unit commit.
- `node scripts/i18n-inventory.mjs --ref HEAD --check` → exit 0 after regeneration.
- Commit: `1aad09d` `fix(settings): restore autostart switch size and layout` (rebase of `68b6334` onto `0b84ef8`; historical, superseded markup — see the SUPERSEDED note above).
- DOM verification (built app, Playwright, es, 1040x920, native-settings zoom 0.85): the `.eg-label` for "Arrancar al iniciar sesión" computed `font-size: 15px`; field width `761.2px`, label left `244.8px`, switch left/right `981.53px/1006px`, field right `1006px`, right gap `0px`, grid `853.952px 28.7868px`. Exit 0: label is before the switch, the switch is flush with the field's right edge, and the row is full width.

### T2 evidence (Node 24.15.0)

- Commit: `920eb7e` `refactor(settings): migrate shared chrome to @egdev/ui` (rebase of `34b49f2` onto the PR #343 final head `0b84ef8`; #344 review fixes are recorded in the R2/R3 evidence below).
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (release-only checks skipped without `--from`).
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 86 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: 0 errors, 227 pre-existing warnings, 33 infos.
- `npm run ds:report` → exit 0 on the prior T2 head: overall 5.75%, interactive 8.47%; `src/settings/chrome.tsx` 81.82% overall and 71.43% interactive, with only the two DS-gap `SettingsNav` raw buttons remaining. Refresh after the #344 review fixes; see R2 evidence.
- `npm run ui:screenshots` → exit 0 on the prior T2 head: `build` passed and `Captured 18 screenshots in screenshots/ (manifest.json).` Before: `/tmp/opencode/333-t2-before/manifest.json` sha256 `43df493c034881ce15d60fe2530d96614c02f6965faf4ea33b76650acc8aeec3`; after: `screenshots/manifest.json` sha256 `204e6c43685a3f048910f7c9a1e34d23c43b5445d6bba53fe245d3a8868adec7`. Changed pairs: `settings-alerts`, `settings-look`, `settings-providers`, `settings-shortcuts`, `settings-updates` in both locales. Refresh after the #344 review fixes; see R2 evidence.
- DS APIs used: `Button variant="neutral" size="sm"` for Done/Close and `Button variant="primary" size="sm"` for Save changes; `<span className="eg-check">` + `useId()` + `Label htmlFor variant="choice"` + `Switch id size="lg"` for the autostart toggle; `Notice tone="warning" size="sm" role="alert" summary={error}` with unread detail in `children` for autostart errors; `Notice size="sm" role="status" summary=...` with inline `<span>` content for desktop-session information. `SettingsHeadTitles` keeps the baseline Quorb `q-head` markup from `main` (never migrated to `SectionHeader`); the nav is the base `NavList` from `0b84ef8`.
- Allowlist removals: six `src/settings/chrome.tsx` entries for `<button type="button" className="eg-btn eg-btn--ghost eg-btn--sm" onClick={onClose}>` (twice), `<button type="button" className="eg-btn eg-btn--primary eg-btn--sm" onClick={onSave} disabled={!dirty || saving}>`, `<label className="eg-check eg-check--switch">`, `<input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />`, and `<button type="button" className="eg-btn eg-btn--secondary eg-btn--sm" disabled={busy} onClick={onRetry}>`.
- Allowlist after the rebase: zero `#605` entries (the nav and the toggle come from the base; the toggle entry cites `#676`); the six own chrome entries stay removed; no `// TODO(egdev-design-system#605)` comments exist in `chrome.tsx`.
- `src/i18n/settings-nav.test.tsx` carries no #344 change: the `<h1>` regex tweak was noise from the rejected `SectionHeader` attempt and is reverted to the `0b84ef8` version.
- Risks to review: `Notice` adds an icon and renders summary/detail inside its text span; `Button` replaces project button styling; the autostart `role="alert"` is explicitly preserved because a warning `Notice` otherwise derives `role="status"`. WebView2 remains pending platform validation; the review items are addressed in the R2/R3 evidence.

## Delivery

- Three PR slices approved by the maintainer, in order: PR1 = #343 (head `0b84ef8`, CI 8/8 SUCCESS, closed in code), PR2 = #344 (head `0d96623`, CI 8/8 SUCCESS, visual acceptance recorded), PR3 = #345 (branch `feat/333-final`, rebased onto `0d96623`; slice = `git diff --stat 0d96623...HEAD` plus the evidence/inventory commits below). All three are open; none merged. #345 carries every #343 and #344 change via the base.
- Slice boundary: the whole-branch diff against `origin/main` includes the inherited #343/#344 chains; the reviewable #345 slice is the diff against its base `0d96623`, and the PR body's review budget must be recalculated against that base, not `main`.

### R3 (PR #344) header autostart switch position

- Maintainer review 2026-11-30 17:03 (`CHANGES_REQUESTED`): the "Arrancar al iniciar sesión" switch must return to the top-right of the Settings header, next to the title, as on `main`; keep Quorb header layout/spacing; no custom CSS overrides; if `Field`/`Switch` cannot do it, keep Quorb markup with the DS `Switch` or register a DS gap.
- Applied fix: `AutostartSwitch` drops `Field layout="choice-trailing" className="q-choice-row w-full"` (the full-width row under the description that pushed the cards down). It renders `<span className="eg-check">` with `useId()`, the DS `Label htmlFor variant="choice"` and the DS `Switch id size="lg"`. Label is before the switch. DS040 (new in the 0.15.0 guard run) is resolved without a new exception: `theme.css` extends the existing #668 row-type rule with `.q-head .eg-check .eg-label`, so the label renders at `--text-row-label` 15px/500 exactly like `.q-choice-row .eg-label`; `.eg-check` itself already sets `color: var(--color-fg-secondary)`, so the color is unchanged from the raw label. No new allowlist entry, no new issue, no TBD marker.
- Regression: `Settings-providers-i18n.test.tsx` asserts no `eg-field`/`w-full`, `eg-check` wrapper, label `for` matching the switch `id`, and label before `role="switch"`. RED observed on the previous `Field` markup, GREEN after the change.
- Local checks: `tsc --noEmit` OK; `vitest run --dir src` 86 files / 1309 tests pass; `biome check` on touched files OK; `ui:screenshots` (run.mjs) rebuilt `dist` and captured 18 screenshots.
- Visual (es, settings-alerts, local screenshots vs local `main` build): label width 281px in both (same 15px type); switch on the title row at top-right; cards start at the same height as `main`.
- Size residual resolved: DS 0.15.0 exposes `Switch size="lg"` (`w-11` = 35.75px with the app's 13px root font, matching the ~36px native input on `main`); the previous ~24px measurement was the 0.12.2 `md` default and no longer applies. No DS internals are selected.
- `ds:doctor` in this worktree reports DS015 because `node_modules` is a symlink to the main checkout (packages resolve outside the project). Not a code finding; the main checkout passes with 0 errors. Re-run from a real install before publishing.
- Commit: see the work-unit commit that carries this entry.

### R4 (PR #344) final review fix: own class and public-interface tests

- Maintainer review 2026-12-03 21:04/21:10 (visual acceptance of the header; two code changes requested): the handwritten `<span className="eg-check">` must become a project class because the guard only checks `button`/`input`/`a`/`label`, and the regression tests must not depend on DS internals.
- Applied fix: `AutostartSwitch` renders `<span className="q-autostart">`; `theme.css` adds the `.q-autostart` layout rule in tokens (inline-flex, `gap: var(--space-2)`, `min-height: 36px`, `color: var(--color-fg-secondary)`, cursor) and the #668 row-scale rule is repointed to `.q-autostart .eg-label` (same selector shape as `.q-choice-row`).
- Tests: `Settings-providers-i18n.test.tsx` now asserts the switch through its public interface only: `role="switch"`, `aria-checked`, label `for` → switch `id`, and label before switch. The `class="eg-check"` and `eg-switch[^>]*\bw-11\b` assertions were removed; the size is validated in the screenshots.
- Local checks (Node 24.15.0): `ds:doctor --fail-on-pending` 0 errors/0 warnings/3 skipped; `typecheck` OK; `npm test` 87 files / 1309 Vitest + 392 `node --test` pass; `biome ci` 0 errors (227 pre-existing warnings); `ui:screenshots` 18 captures, no visual diff against the committed baseline; `i18n-inventory --check` exit 0.
- Commits: `9c166a7` (fix) + `0d96623` (inventory). CI 8/8 SUCCESS on `0d96623`.

### R5 (PR #345) rebased onto the final PR #344 head

- Base: PR #344 head `0d96623` (CI-validated). The branch previously stacked on the pre-rebase #344 history; the duplicated old-stack commits were dropped because the final #344/#343 work lives in the base.
- Source commit: `6a32e06` `refactor(settings): migrate locale selector and error notice to @egdev/ui` cherry-picked as `3527bf3`. Verified: `git diff --name-only 0d96623 HEAD -- src src-tauri` → only `src/Settings.tsx` (+13/−9); `git diff c02bb85 HEAD -- src/Settings.tsx` → empty, so the T3 result is identical to the previously reviewed head.
- Local checks (Node 24.15.0, head after the evidence commit): `ds:doctor --fail-on-pending` 0 errors/0 warnings/3 skipped; `typecheck` OK; `npm test` 87 files / 1309 Vitest + 392 `node --test` pass; `biome ci` 0 errors (227 pre-existing warnings, 33 infos); `ds:report` overall 6.07%, interactive 10.08%; `src/Settings.tsx` 6.25% overall / 100.00% interactive (DS 2 [1], raw interactive 0).
- `ui:screenshots` → 18 captures, manifest sha256 `ee766347858d779b2d824269e445bce5bb505b83ee7990f1d41f7d22f4273059`, no diff against the committed baseline. WebView2: PENDING (not exercised in this Linux environment).
- Scope: `src/Settings.tsx` has no `<select>` and no `eg-*`/`eg-field`/`eg-notice` class; the DS derives `role="alert"` from `tone="danger"`. No allowlist entries existed for this file.

## Notes

- DS Consumer Request for NavList actions published: https://github.com/egdev6/egdev-design-system/issues/605
- Do not publish PR/comments/issues without explicit maintainer approval.
