# #333 — Migrate shared Settings pieces to EGDEV design system

Branch: `feat/333-ds-settings-shared` from `main`.
Issue: [egdev6/quorb#333](https://github.com/egdev6/quorb/issues/333)
DS gaps: [egdev6/egdev-design-system#605](https://github.com/egdev6/egdev-design-system/issues/605) (NavList action entries) and [egdev6/egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624) (status-free panel) were resolved by the DS 0.15.0 release (`a115bba`) and adopted here (`Section` uses the DS `SectionPanel`, the nav uses `NavList` action entries). Open: [egdev6/egdev-design-system#676](https://github.com/egdev6/egdev-design-system/issues/676) (collapsed rail; retire the internal rules when the DS ships it) and [egdev6/egdev-design-system#682](https://github.com/egdev6/egdev-design-system/issues/682) (rich secondary text next to a field; published R5 with the maintainer's OK). Out of #343: [quorb#355](https://github.com/egdev6/quorb/issues/355) (InDrawer `eg-eyebrow` branch).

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
- [ ] T2 | Migrate `src/settings/chrome.tsx` to DS components where covered; keep `SettingsNav` custom buttons with DS gap exception/TODO #605; remove migrated allowlist entries. Verify: ds:doctor, typecheck, tests, biome. *(Superseded: R3 migrated the nav to `NavList` action entries — #605 resolved — and re-pointed the collapse-toggle exception to #676; the remaining chrome.tsx scope is tracked with PR #344.)*
- [ ] T3 | Migrate `src/Settings.tsx` remaining locale `<select>` and error block (`Notice tone="danger"`); verify no `eg-*`/raw select remain in scope. Verify: ds:doctor, typecheck, tests, biome.
- [ ] T4 | Capture before/after screenshots es/en, ds:report, WebView2 check note, PR evidence. Verify: ui:screenshots artifacts, check outputs.
- [x] R1 | Address the PR #343 maintainer review: restore the original `Section` markup (`ModuleCard` always renders a "Ready" badge and exposes no public prop to omit it), restore the `eg-field--range` readout label so the user accent still paints sliders, switch `Toggle` to `Field layout="choice-trailing"` with the switch on the right, and record the `hint` typing gap here instead of expanding the cast. The badge gap was escalated and published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). Verify: ds:doctor, typecheck, tests, biome, screenshots es/en, i18n inventory.
- [x] R2 | Address the second PR #343 maintainer review: make the `choice-trailing` Field full width so the switch sits at the row end, restore Quorb's 15px/13px type sizes through a theme-scoped rule, register the `ModuleCard` badge gap with a TODO and issue-backed allowlist entry, and refresh this evidence. Verify: ds:doctor --fail-on-pending, typecheck, tests, biome, i18n inventory, screenshots es/en.
- [x] R3 | Address the 2026-12-02 maintainer decisions on PR #343 (08:16 review plus the 08:32 correction): revert the `look.tsx`/`alerts.tsx` sliders to `main` with the minimal `hint`→`aside` fix for the `Field.hint` typing, restore the four slider allowlist entries (`quorb#336`×3, `quorb#337`×1) and `rangeFill`, keep `Field` shared and the `.q-slider-row` rules once for #351/#347, scope `destructive-buttons.test.ts` to the visitor plus the «Eliminar key» assertion only, associate the `aside` with the control through child-first `aria-describedby` (the DS `Field` Slot preserves it), publish the collapsed-rail Consumer request as [egdev-design-system#676](https://github.com/egdev6/egdev-design-system/issues/676) and mark the rail rules plus the `q-nav-toggle` exception with it. Verify: ds:doctor --fail-on-pending, typecheck, biome, full vitest, i18n inventory --check.

## Review feedback

- PR #343 `CHANGES_REQUESTED` (2026-11-29T21:44:14Z). Accepted: `neutral` for "Eliminar key".
- Badge gap: `ModuleCard` unconditionally renders a `Badge` with the default text "Ready"; the public API has no omit prop. The maintainer approved the Consumer request in PR #343 review and it is published as [egdev-design-system#624](https://github.com/egdev6/egdev-design-system/issues/624). `Section` keeps its original markup with a `TODO(egdev-design-system#624)` and an issue-backed `component-gap` allowlist entry; remove both when the DS supports a status-free panel. *(Superseded: DS 0.15.0 resolved #624 with the status-free panel; `Section` now uses the DS `SectionPanel` directly, so no TODO or allowlist entry remains.)*
- Range gap: the DS `Slider` uses a token-owned brand fill and `Field` root `className` is layout-only, so a consumer accent cannot be passed through the published DS contract. Keep the original readout `<label className="eg-field eg-field--range">` for those fields with its existing `quorb#333` allowlist entry. *(Out of #343 since R3: the sliders reverted to `main`'s markup and the consumer-accent gap is owned by #336/#337 via PRs #351/#347.)*
- `hint` gap: DS `Field.hint` is typed `string`, not `ReactNode`. The local wrapper keeps its documented cast because `FieldMessage` renders children verbatim; record the limitation here rather than adding a new cast. *(Resolved by the maintainer's 2026-12-01 decision: the JSX hints were restructured into the `aside` branch. R5: the rich-text gap is published as egdev-design-system#682 and the aside carries `TODO(egdev-design-system#682)` with a `component-gap` allowlist entry.)*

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

- Commit: `baa8aad1efd5bece5a9ea9234d900256e9e33b8f` `fix(settings): right-align switch rows and register ModuleCard badge gap` (PR1 second review-fix work unit, unpushed).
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

### R3 evidence (PR #343, Node 24.15.0)

- Scope decisions: [PR #343 maintainer comment 2026-12-02 08:16](https://github.com/egdev6/quorb/pull/343#issuecomment-7339221833) and the [08:32 correction](https://github.com/egdev6/quorb/pull/343#issuecomment-7339584825); the correction wins where they conflict.
- Sliders out of #343: `src/settings/alerts.tsx` is byte-identical to `main` again; `src/settings/look.tsx` differs only in the ring-size reset button moving from `hint` to `aside` (the branch `Field.hint` is typed `string`), which the 08:32 correction allows as the minimal compile fix. The four slider allowlist entries are back verbatim (3× `quorb#336` in `look.tsx`, 1× `quorb#337` in `alerts.tsx`), so the remaining allowlist diff vs `main` is only the eight `quorb#333` removals of the #343 migration. `rangeFill` is restored in `src/settings/ui.tsx` for `main`'s slider markup.
- Destructive test: `src/lib/destructive-buttons.test.ts` keeps the `<Button variant>` visitor and only the «Eliminar key» assertion; «Desconectar» and «Eliminar esta cuenta» return with quorb#352.
- `aside` association (08:16 point 6, done in-app): the DS `Field` Slot preserves child-first `aria-describedby` (verified in the vendored `useField`/Slot merge), so the wrapper injects the aside id on the control through `cloneElement` and renders `<small className="eg-field__hint" id={asideId}>`. New focused SSR regressions in `src/settings/ui-aside-a11y.test.tsx` (2 tests) assert the association with and without `hint`.
- Collapsed rail (08:16 point 1): Consumer request published as [egdev-design-system#676](https://github.com/egdev6/egdev-design-system/issues/676). `src/theme/theme.css` carries `TODO(egdev-design-system#676)` with the retirement condition on the internal rail rules (`.eg-nav-list button/svg`, `.eg-menu__label`), and the two consecutive `q-nav-toggle` comments collapsed into one that no longer cites the resolved DS #605. The `q-nav-toggle` allowlist entry is re-pointed from `quorb#333` to `egdev6/egdev-design-system#676` with a reason tied to that release. `.eg-menu__label` rules stay: the collapse toggle at `chrome.tsx` still renders them.
- Rich secondary text (08:16 point 3, deferred): `FieldMessage.children` is `string` in 0.15.0, so no published component covers the rich aside. Per the user's decision the Consumer request B is not filed yet; the usage carries the local pending marker `TODO(egdev-design-system#TBD-rich-field-hint)` and the draft lives outside the repo at `.claude/plans/333-ds-settings/consumer-request-b-rich-field-hint.md`. The maintainer hears the proposal at the end of the chain.
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped`.
- `npx biome check` on every touched file → exit 0, no findings.
- `npm test` → exit 0: 87 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `node scripts/i18n-inventory.mjs --check` → exit 0 after all source edits. Regeneration of `docs/i18n-inventory.md` stays deferred to the last pre-push commit, per the plan's rule 2.
- Uncommitted worktree state on `feat/333-ui-stack` (commits await the user): `git status` shows only `src/settings/look.tsx`, `src/settings/alerts.tsx`, `src/settings/ui.tsx`, `src/settings/ui-aside-a11y.test.tsx`, `src/lib/destructive-buttons.test.ts`, `src/design-system-allowlist.ts`, `src/theme/theme.css` and this document.
- Pending after the `a4211bc` push: the B request decision with the maintainer (question posted 2026-12-02 15:02, unanswered), the `.eg-menu__label` deviation notice for the 08:16 point 2, and the maintainer's re-review of #343 (reviewDecision still `CHANGES_REQUESTED`). The PR description + Chain Context update, the screenshots comparison vs `main` and the final inventory regeneration happened with the `a4211bc` push.

### R4 evidence (PR #343 correction round, Node 24.15.0)

- Commit: `6e38231` `fix(settings): remove dead row rules, restore range accent and mark rich-aside gap`. Small follow-up slice on top of the pushed `a4211bc` R3 unit; the branch's main slices remain T1 and R1–R3.
- Scope: post-push corrections from an internal audit of the `a4211bc` head. (1) `src/theme/theme.css`: removed the stale `choice-trailing Field: keep Quorb's row type sizes` comment (superseded by the `#668` token rule comment) and the unused `.q-row__text/.q-row__label/.q-row__hint` rules; only `.q-row`/`.q-rows` remain in use (`ui.tsx` `Toggle`/`Rows`). (2) `src/styles.css`: restored `.s-field input[type='range'] { accent-color: var(--red); }` — R3 had removed it although `.s-field` is unused in the migrated settings tree and the sliders belong to #336/#337 (PRs #351/#347), so the line stays out of #343's diff. (3) `src/settings/ui.tsx`: the deferred rich-aside marker promised in the R3 evidence now exists in code: `TODO(egdev-design-system#TBD-rich-field-hint)` next to the hand-written `<small className="eg-field__hint">`. (4) `.eg-menu__label` rules stay per the user's decision: the collapse toggle at `chrome.tsx` still renders the span, so the maintainer's 08:16 point 2 premise does not hold; the deviation is communicated in the follow-up PR comment instead of deleting the rules. (5) This document's stale sections updated: header DS gaps (#605/#624 resolved in DS 0.15.0), T2 supersession note, Review feedback bullets (#624, range, hint), the pending list, and the Delivery push state.
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (the `TBD` marker passes; `eg-field__hint` has no guard finding, DS040 covers raw controls only).
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm test` → exit 0: 87 test files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` → exit 0: `Checked 268 files`, `No fixes applied`, `227 warnings, 33 infos` (pre-existing).
- `npm run ui:screenshots` → exit 0: build passed, `Captured 18 screenshots in screenshots/ (manifest.json)`. The changes are visually inert (dead rules, a comment, an unused-rule restore), so the captures match the R3 state.
- `node scripts/i18n-inventory.mjs --check` → exit 0 while the R4 edits were still uncommitted — misleading: the script is working-tree-unaware and hashed the pre-R4 `src/` tree, and the unconditional regeneration therefore showed no diff. The Windows CI leg caught it on the committed state (`docs/i18n-inventory.md is out of date in its header tree hashes only`) because the new `ui.tsx` comment changed the `src/` tree hash while the listed texts stayed identical. Fixed post-commit with `node scripts/i18n-inventory.mjs --ref HEAD --out docs/i18n-inventory.md`: one header line (`src/` `ca32d85b…` → `da35a6b1…`), commit `3399ede` `docs(i18n): refresh inventory header tree hashes after R4 comment`. Lesson (already noted in R2/R3 evidence, now enforced): the inventory proof is only valid against the committed ref, after the work-unit commit.

### R5 evidence (PR #343 final round, maintainer comments 2026-12-03 16:18/16:31, Node 24.15.0)

- Scope: the maintainer's final checklist. (1) Raw range branch restored in the shared `Field` (`<label className="eg-field eg-field--range">` + `<output>`), allowlist entry `issue: 'quorb#336'` with reason naming quorb#337 and PRs #351/#347; the guard consumes one entry per source occurrence, so the second identical entry the maintainer's wording suggests would be flagged stale (DS042) — the single entry covers both surfaces and the code comment names both issues. (2) Rich aside registered: Consumer request published as [egdev-design-system#682](https://github.com/egdev6/egdev-design-system/issues/682) (maintainer OK, 2026-12-03 16:31 point 2); the `<small>` moved to the own class `q-field-aside` with the DS description treatment (`--text-row-*` tokens), the marker is a `// TODO(egdev-design-system#682)` line the guard reads, and the allowlist gained a `component-gap` entry with the identical comment. (3) `theme.css` narrow-window rules (`.eg-nav-list > ul` / `.eg-nav-list li` in the max-width 760px block) are now named in the `#676` TODO comment. (4) Collapse-toggle label renamed `eg-menu__label` → `q-nav-toggle__label` (markup + the three rules), per the 16:18 correction the `.q-brand__text` rules and the toggle label fade stay. (5) InDrawer/`eg-eyebrow` out of #343: registered as [quorb#355](https://github.com/egdev6/quorb/issues/355) with a `// TODO(quorb#355)` marker in `Section`; no allowlist entry because the guard marks a plain entry for a non-DS040 `<p>` as stale (DS042, verified empirically) and `component-gap` only accepts egdev-design-system issues — the Quorb issue records that the migrating PR adds the entry. (6) `.q-row` lost `cursor: pointer` (it is a `div` now). (7) `ui-aside-a11y.test.tsx` asserts the second `aria-describedby` id is the DS hint element's id. (8) PR description + Chain Context drafted for the push: checks commit, the missing test rows (`Settings-*-i18n`, `settings-nav.test.tsx`, `ui-theme.test.ts`) and the tooltip-loss blocker (#676) — the live body edit waits for the push commit hash.
- `npm run typecheck` → exit 0 (`tsc --noEmit`).
- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped`.
- `npm test` → exit 0: 87 files / 1309 Vitest tests passed, plus 392 `node --test` checks passed; 0 failed.
- `npx biome ci` on the touched files → exit 0: 8 warnings, all pre-existing (the stale `biome-ignore` for `noLabelWithoutControl` was removed; the raw label does not trigger it in this shape).
- `npm run ds:report` → overall 2.90 %, interactive 4.20 % (raw range markup back until #351/#347).
- `npm run ui:screenshots` → exit 0, 18 vistas es/en, same toolchain as the local `main` baseline (`71c39d1`, rebuilt in `/tmp/quorb-main-shots`). `detail`, `locale`, `main`, `overlay` byte-identical to `main`; `settings-shortcuts`, `settings-updates`, `settings-providers` differ by ~5 px each vs the branch head (noise-level, no visual change expected: only a class rename and an inert comment touch them). Slider verification (the 16:31 point 1): at the pre-R5 head the four raw `<input type="range">` rendered with no DS track (no red fill rows detectable); after R5 the `.eg-field--range` red tracks reappear with the same x-extents as `main` in both locales (look: 524–810, ~543–1622, ~526–1970; alerts: 1338–1798; one 3 px gradient-edge rounding on the third track, row extents identical 420–2011). Residual view diffs vs `main` are the already-reviewed DS restyling (nav, SectionPanel, Switch, row type scale), which the maintainer said he reviews himself in CI.
- `node scripts/i18n-inventory.mjs --check` → exit 0 on the working tree (no text changed). Per the R4 lesson, after the work-unit commit the header tree hash must be refreshed (`node scripts/i18n-inventory.mjs --ref HEAD --out docs/i18n-inventory.md`); deferred to the commit the user will authorize.
- Uncommitted worktree state on `feat/333-ui-stack` (per the user's instruction, no commits yet): `src/settings/ui.tsx`, `src/settings/chrome.tsx`, `src/settings/ui-aside-a11y.test.tsx`, `src/settings/ui.tsx` tests, `src/design-system-allowlist.ts`, `src/theme/theme.css` and this document.
- WebView2: pending — native Windows WebView2 visual acceptance cannot be exercised on Linux.



## Delivery

- Three PR slices approved by the maintainer, in order: PR1 = T1 (`3b19a48`, PR #343), PR2 = T2 (PR #344), PR3 = T3 (PR #345). All three are open; none merged. The chain's head was pushed to `feat/333-ui` through `e1bf170` (CI green); re-review of #343 is pending. R5 (the maintainer's 2026-12-03 final checklist) is implemented in the worktree, uncommitted per the user's instruction; push and the PR-body edit follow the user's commit authorization.

## Notes

- DS Consumer Requests published: NavList actions https://github.com/egdev6/egdev-design-system/issues/605 · rich secondary text https://github.com/egdev6/egdev-design-system/issues/682 · Quorb follow-up https://github.com/egdev6/quorb/issues/355
- Do not publish PR/comments/issues without explicit maintainer approval.