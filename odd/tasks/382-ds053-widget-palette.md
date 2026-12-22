# #382 — DS053 restante del widget: paleta a `src/theme/`, colores fijos a tokens y allowlist de lo proporcional a `--k`

Branch: `feat/382-ds053-widget-palette` from `main` (`6a6af55`).
Issue: [egdev6/quorb#382](https://github.com/egdev6/quorb/issues/382)

## Objective

Dejar `ds:doctor` en **0 avisos DS053** en `src/styles.css` (85 en `main` @ `6a6af55`), sin cambiar el render. El mantenedor aprobó la propuesta completa con la opción (a) para el punto 3 (comentario en #382, 2026-12-10).

## Scope

- Includes: mover el bloque `:root` de `styles.css` a `src/theme/theme.css` (15 avisos); 6 colores fijos del widget → tokens `--color-*` con equivalente exacto; 64 entradas nuevas en `src/design-system-allowlist.ts` bajo `quorb#382` (33 proporcionales a `--k`, 31 fijos sin token exacto en el alcance aprobado); regeneración de `docs/i18n-inventory.md`.
- Excludes: logo/anillo/overlay (los cubre #387, PR abierta aparte).

## Tasks

- [x] T1 | Paleta `:root` → `src/theme/theme.css` (15 avisos: 14 colores + `font-size: 13px` base). El bloque entero pasa al `:root` de theme.css; `--font-body` se conserva con su valor exacto (theme.css ya define `--font-display/--font-sans/--font-mono` y carga después, así que sus fuentes siguen ganando). Verify: doctor 85 → 70.
- [x] T2 | Colores fijos con token exacto (6 avisos): `rgb(255 255 255 / 0.08)` ×3 → `var(--color-alpha-white-08)`; `rgb(255 255 255 / 0.07)` → `var(--color-alpha-white-07)`; `#0a0a0a` → `var(--color-primitive-neutral-950)`; `#fff` → `var(--color-primitive-white)`. Verify: doctor 70 → 64.
- [x] T3 | Allowlist `quorb#382` (64 entradas, una por ocurrencia): 33 valores que escalan con `--k` (misma razón que #386) + 31 fijos sin equivalente exacto (`#555`, `#fbbf24` ×2, `rgb(255 255 255 / 0.05)`, `rgb(255 255 255 / 0.06)`, `rgb(0 0 0 / 0.6)`, espaciados 2/3/4/6/8/14px, `font-size: 16px`, `font-weight: 700` ×2, radios 4px/6px/999px). Verify: doctor 0 warnings, 0 DS042, `--fail-on-pending` exit 0.

## Checks / Evidence

- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 0 warnings, 3 skipped` (antes: `0 errors, 85 warnings, 3 skipped` en `main` @ `6a6af55`).
- `npm run ui:screenshots` → 18/18 capturas byte-idénticas (`cmp`) a `main` `6a6af55` (baseline en worktree limpio `/tmp/wt-382base/screenshots/{es,en}`).
- `npm test` → 90 archivos, 1372/1372. `npm run typecheck` exit 0. `npx biome ci` exit 0. `node scripts/i18n-inventory.mjs --ref HEAD --check` exit 0.
