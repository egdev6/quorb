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
- Respuestas del mantenedor (2026-12-08, comentario 7531668185): update → `variant="primary"` **y** punto pulsante en un `<span>` hermano del botón (no dentro ni pintando el `IconButton`), con `prefers-reduced-motion`; `data-spin` en un `<span className="q-strip-tool__icon">` propio pasado como `icon`; `.strip [data-strip-tool]` también se retira y hover/foco los pone el DS; el fondo del asa va por custom property de Quorb + Consumer request (el DS no publica token de superficie opaco: `--color-surface-overlay` tiene alfa fija 0.84 y el slider llega a 1); el guard se acota a `[data-peek]` y `[data-strip-tool]` con propiedades de pintura y tamaño; WebView2 lo valida él en Windows antes de integrar, sin job de CI.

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
- [x] T11. Open the PR with the prepared body — https://github.com/egdev6/quorb/pull/388 (el cuerpo todavía describe `data-peek`/`data-strip-tool` como hooks de estilo; ver T13/T19).
- [x] T12. Ronda de review 1 (2026-12-08, CHANGES_REQUESTED, review 6249351371): migración aceptada; pide capturas en orden + diferencias vs `main`, validación manual en WebView2, borrar el CSS muerto en esta PR, declarar nombres accesibles, marcar T11 y aclarar el conteo de commits.
- [x] T13. Ronda de review 2 (2026-12-08, comentario 7531164582): rechaza el estilo por `data-*` (DS046). Borrado sin commitear el CSS muerto de botones (`.btn*` y compuestos) y `[data-peek]` fuera de `theme.css`. Dudas 1–4 publicadas en el comentario 7531505399.
- [x] T14. Peek con markup propio: `Pressable` solo colocación + `<span className="q-peek">` con pintura, tamaño y radios desde tokens; `[data-peek]` queda como identificador. Sin commitear, verificado: typecheck ✅, biome 0 errores (format corregido), 173/173 en ui-theme+auto-hide, ds:doctor 0 errores / 102 DS053.
- [x] T14b. Tokenización del grafito: `--q-surface-graphite: 35 36 40` declarado una vez en `:root` de `theme.css` con `TODO(egdev-design-system#750)`; `.strip`, `.q-peek` y `.q-panel` leen de él; no queda `rgb(35 36 40` escrito a mano. Guard en `ui-theme.test.ts` lo afirma.
- [x] T14c. Consumer request publicado: egdev6/egdev-design-system#750 (superficie grafito a alfa controlada por la app; `--color-surface-overlay` tiene 0.84 fija y el slider llega a 1). Duplicados buscados (abierto+cerrado); el más cercano es #728 (contraste), no duplicado. Label del bot: `status:needs-review`.
- [x] T14d. Respuesta al mantenedor publicada (comentario 7533481710): enlaza #750 y confirma su ruling 1–4 (variante primary + punto hermano, `data-spin` en span, retiro de `.strip [data-strip-tool]`, alcance del guard, WebView2 a su cargo).
- [x] T15. Herramientas con props del DS: desbloqueado por el comentario 7531668185. `variant="primary"` con update disponible + punto pulsante en `<span>` hermano (`q-strip-tool__dot`, con `prefers-reduced-motion`), `data-spin` en `<span className="q-strip-tool__icon">` pasado como `icon`, retiro de `.strip__tools [data-strip-tool]` (styles.css) y `.strip [data-strip-tool]` (theme.css). Defecto corregido por el usuario en la captura: el engranaje salía negro (el writer dejó `icons.gear` sin el span propio y el DS no aplica `fill:none/stroke:currentColor` a svg ajeno); envuelto y con aserción nueva que exige las tres herramientas por el span.
- [x] T16. Guard anti-deriva en `ui-theme.test.ts`: cubre `[data-peek]` y `[data-strip-tool]` (solo pintura y tamaño; selector cuyo último término es markup propio no se marca).
- [x] T17. Capturas corregidas en el cuerpo del PR por el usuario (antes=`before-*`, después=`after-*`, alts correctos), diferencias vs `main` declaradas (open ~22 %, hidden byte-idéntica, fallback ~29 %), sin mención a #366, nombres accesibles con `label` y WebView2 a cargo del mantenedor.
- [x] T18. Evidencia WebView2: el mantenedor la valida él en Windows antes de integrar (comentario 7531668185); se declara así en el cuerpo del PR. El job de CI queda como issue aparte si procede.
- [x] T19. Work-unit commits + cuerpo del PR actualizado tras la validación del usuario: `a132cb3` (refactor ds), `4dda737` (evidencia), `25c225f` (inventario i18n regenerado y verificado).

- [x] T20. Corrección del mantenedor (comentario 7533898757): DS#750 cerrada **sin token nuevo** — el grafito ES `--color-surface-2`. Revertida la custom property: relleno `color-mix(in srgb, var(--color-surface-2) calc(var(--panel-alpha) * 100%), transparent)` en `.strip`/`.q-peek`/`.q-panel`, nivel 2 sólido bajo `prefers-reduced-transparency: reduce` y `forced-colors: active` (selectores repetidos, emitidos después). Capturas byte-idénticas (md5). Commits: `4007a2e` + `abbd8cc`.

## Evidence

- 2026-12-07 (pre-rebase, DS 0.26.0): typecheck ✅, biome ci ✅, ds:doctor 0 errors (119 DS053 warnings), npm test 1355 passed / **5 failed (all `auto-hide.test.ts`, stale peek markup assertions)**.
- 2026-12-08 (post-rebase, DS 0.30.0, branch rebased on `origin/main` @ `6912080`, `npm ci`): `npm run typecheck` ✅; `npm run ds:doctor` ✅ (0 errors, 119 warnings total, no #326 allowlist entries); `npx biome ci` ✅; `npm test` ✅ (392 passed, 0 failed); `npx vitest run` ✅ (1360 tests passed). `auto-hide.test.ts` peek assertions updated for Pressable.
- DS053 (`src/styles.css`): 121 warnings on `origin/main` build -> 119 on this branch = **-2**.
- Scope diff (code): `Widget.tsx`, `StripTools.tsx`, `StripFallback.tsx`, `design-system-allowlist.ts`, `styles.css`, `theme/theme.css`, `StripTools.test.tsx`, `ui-theme.test.ts`, `auto-hide.test.ts`.
- Screenshots (validated by user, kept out of the repository): `screenshots-326/faithful/before-open.png`, `after-open.png`, `before-hidden.png`, `after-hidden.png`, `before-fallback.png`, `after-fallback.png`.
- 2026-12-08 (delivery, same tree as the commits): `npm run typecheck` ✅; `npx biome ci` ✅ (192 warnings, 33 infos, none failing); `npm test` ✅ (vitest 1360 passed / 90 files, node tests 392 passed); `npm run ds:doctor` ✅ 0 errors, 119 warnings, 3 skipped; `node scripts/i18n-inventory.mjs --ref HEAD --check` ✅ after regeneration.
- DS053 re-measured on `origin/main` @ `6912080` (worktree, real guard): 121 warnings -> 119 on this branch = **-2**.
- 2026-12-08 (ronda de review, sin commitear): CSS muerto de botones y pintura del peek fuera de `styles.css` → DS053 119 → **106**; peek en markup propio (`theme.css` no entra en DS053) → **102** final; typecheck ✅, biome 0 errores / 187 warnings, `vitest --dir src` **1370/1370**, node tests 392/392, ds:doctor 0 errores.
- Capturas faithful regeneradas sobre el árbol actual (`es`): `after-hidden` sigue byte-idéntico a `before` (el asa con markup propio pinta igual); `after-open` difiere ~22 % (IconButton sm del DS ~25,6 px vs 20 px crudo → tira 238×60 → 246×65; herramientas pintadas por el DS); `after-fallback` difiere ~29 % (Button primary del DS). Las `before-*` son de `origin/main` y no se tocaron. Las `after-open/hidden` VIEJAS eran copias byte-idénticas a las `before` (no reflejaban el árbol migrado) — la declaración previa «open/hidden idénticas» era falsa para open. Script de captura: `/tmp/opencode/capture-strip.mjs` (reusa `scripts/ui-screenshots`); sonda de estilos: `/tmp/opencode/probe-gear.mjs`.
- Consumer request egdev6/egdev-design-system#750 publicado (7533481710 es la respuesta en el PR que lo enlaza).

## Next step

1. T11: open the PR against `egdev6/quorb:main` with the drafted body, attaching the 6 manual PNGs (not committed).
2. Merge is the maintainer's decision; the branch does not publish DS tarballs.
