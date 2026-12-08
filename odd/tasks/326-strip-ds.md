# 326 — Migrar la tira del widget al design system

- Issue: https://github.com/egdev6/quorb/issues/326
- Branch: `chore/326-strip-ds`
- Base: `origin/main` @ `6912080` — DS 0.30.0 (`@egdev/ui` 0.30.0 / `@egdev/system` 0.32.0 / `@egdev/mcp` 0.6.6); rebased and `npm ci` run (T6).
- Assigned: 2026-12-07 (issue comment 7475035360)
- Delivery strategy: `ask-on-risk` (default; small scope, ~7 raw elements)
- TDD mode: off (no test runner change requested; existing SSR tests updated as needed)
- TDD source: N/A (no sdd-init/strict-tdd context for this ODD task)

## Objective

Replace the 7 raw `<button>` elements in the widget strip (peek, 3 strip tools, 3 fallback actions) with `@egdev/ui` components, remove their `quorb#326` allowlist entries in the same change, and keep behavior/a11y/geometry unchanged.

## Problem / Why

Issue #326 tracks DS migration debt for the strip. The allowlist currently carries 7 `quorb#326` entries that must disappear when migrated. Maintainer also asked to report how many DS053 warnings in `src/styles.css` disappear.

## Scope

Includes:
- `src/Widget.tsx` peek button (1)
- `src/components/StripTools.tsx` update/refresh/settings buttons (3)
- `src/components/StripFallback.tsx` retry/retry-failed/configure buttons (3)
- `src/design-system-allowlist.ts` remove 7 `quorb#326` entries
- `src/styles.css` mechanical selector hooks for peek/tools (no `.eg-*` selectors outside theme)
- tests: `src/components/StripTools.test.tsx`, `src/components/StripFallback.test.tsx` (only as needed)

Excludes:
- native anchor/geometry/scale (#323), auto-hide logic, drag logic
- PRs #363 (#314) and #327/#383 coordination areas beyond careful non-conflict
- `.eg-*` overrides outside `src/theme/`
- any DS upstream change

## Constraints / Decisions

- **Peek uses `Pressable`** (decision 2026-12-07, aligns with maintainer hint): content-sized, native `aria-label` via `label` prop, children phrasing content (svg). StripTools keeps `IconButton`; StripFallback keeps `Button`.
- Do NOT pass semantic non-layout classNames to DS (`peek`, `icon-btn--update` are not layout). Use `data-peek` and `data-strip-tool="..."` as styling hooks.
- Keep `data-spin`, `aria-*`, `tabIndex`, refs, handlers, titles/labels, and transition behavior identical.
- Do not use DS `loading` prop for refresh/update (would change UX); keep existing spin mechanism.
- Remove all 7 `quorb#326` allowlist entries in the same work unit as the migration.
- Do NOT touch the orb (already migrated in #384) and do NOT publish new DS tarballs from this branch.
- Regenerate `docs/i18n-inventory.md` with `--ref HEAD` after the last code commit (Windows CI checks header hashes).
- Keep diff small; no unrelated formatting.

## Acceptance criteria

- [x] No raw `<button>` remain in `Widget.tsx` peek, `StripTools.tsx`, `StripFallback.tsx` (except none; pending span stays).
- [x] All 7 `quorb#326` allowlist entries removed; no obsolete allowlist entries.
- [x] `npm run ds:doctor` passes with no #326 exceptions.
- [x] `npm test` passes.
- [x] `npm run typecheck` passes.
- [x] `npx biome ci` passes.
- [x] `node scripts/i18n-inventory.mjs --ref HEAD --check` passes (or stop/report if unrelated failure).
- [x] Before/after screenshots noted for open/hidden/fallback strip (manual capture evidence to include in PR).
- [x] DS053 delta in `src/styles.css` reported.

## Tasks

- [x] T1. Create ODD task doc + Engram mirror.
- [x] T2. Migrate `StripFallback.tsx` to `@egdev/ui Button` (done, tests pass unchanged).
- [x] T3. Migrate `StripTools.tsx` to `@egdev/ui IconButton` (done, `StripTools.test.tsx` updated).
- [x] T4. Peek in `Widget.tsx`: switched from `IconButton` to **`Pressable`** (decision 2026-12-07), kept CSS hooks in `styles.css`; no dead `.strip [data-peek]` rules remained in `theme/theme.css`.
- [x] T5. Remove 7 `quorb#326` allowlist entries (allowlist now `[]`).
- [x] T6. Rebased onto `origin/main` @ `6912080` + `npm ci` (DS 0.30.0). Updated `auto-hide.test.ts` peek markup assertions for Pressable (`data-peek`/`label`) and ran checks.
- [x] T7. Faithful before/after screenshots vs real `origin/main` (open/hidden/fallback) captured and validated by user (`screenshots-326/faithful/`).
- [x] T8. Create work-unit commit(s) for #326 code changes: `52d561b` (migration + allowlist removal in the same commit, as the issue requires) and `65b10d6` (this task document).
- [x] T9. Regenerate `docs/i18n-inventory.md` after the last code commit: `6867cab`. Only the emptied allowlist section and the `src/` tree hash moved.
- [x] T10. Push `chore/326-strip-ds` to `fork` (`SrStamm/quorb`); Lefthook pre-push passed (biome ci + cargo fmt).
- [ ] T11. Open the PR with the prepared body (DS053 delta + manual before/after screenshots uploaded by the contributor).

## Evidence

- 2026-12-07 (pre-rebase, DS 0.26.0): typecheck ✅, biome ci ✅, ds:doctor 0 errors (119 DS053 warnings), npm test 1355 passed / **5 failed (all `auto-hide.test.ts`, stale peek markup assertions)**.
- 2026-12-08 (post-rebase, DS 0.30.0, branch rebased on `origin/main` @ `6912080`, `npm ci`): `npm run typecheck` ✅; `npm run ds:doctor` ✅ (0 errors, 119 warnings total, no #326 allowlist entries); `npx biome ci` ✅; `npm test` ✅ (392 passed, 0 failed); `npx vitest run` ✅ (1360 tests passed). `auto-hide.test.ts` peek assertions updated for Pressable.
- DS053 (`src/styles.css`): 121 warnings on `origin/main` build -> 119 on this branch = **-2**.
- Scope diff (code): `Widget.tsx`, `StripTools.tsx`, `StripFallback.tsx`, `design-system-allowlist.ts`, `styles.css`, `theme/theme.css`, `StripTools.test.tsx`, `ui-theme.test.ts`, `auto-hide.test.ts`.
- Screenshots (validated by user, kept out of the repository): `screenshots-326/faithful/before-open.png`, `after-open.png`, `before-hidden.png`, `after-hidden.png`, `before-fallback.png`, `after-fallback.png`.
- 2026-12-08 (delivery, same tree as the commits): `npm run typecheck` ✅; `npx biome ci` ✅ (192 warnings, 33 infos, none failing); `npm test` ✅ (vitest 1360 passed / 90 files, node tests 392 passed); `npm run ds:doctor` ✅ 0 errors, 119 warnings, 3 skipped; `node scripts/i18n-inventory.mjs --ref HEAD --check` ✅ after regeneration.
- DS053 re-measured on `origin/main` @ `6912080` (worktree, real guard): 121 warnings -> 119 on this branch = **-2**.

## Next step

1. T11: open the PR against `egdev6/quorb:main` with the drafted body, attaching the 6 manual PNGs (not committed).
2. Merge is the maintainer's decision; the branch does not publish DS tarballs.
