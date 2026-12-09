# #386 — Tokens del DS en el CSS del logo, el anillo y el overlay (DS053)

Branch: `feat/386-ds053-logo-ring-overlay` from `main`.
Issue: [egdev6/quorb#386](https://github.com/egdev6/quorb/issues/386)
DS gap: [egdev6/egdev-design-system#752](https://github.com/egdev6/egdev-design-system/issues/752) (no hay token `--text-*` por debajo de 12.8px para los monogramas fijos de 10px/8px del logo)

## Objective

Resolver los 17 avisos DS053 del alcance en `src/styles.css` (`.logo`/`.logo__*`: 14, `.quorb-ring*`: 2, `.fx-*`: 1) sin cambiar el render: tokens equivalentes donde existen, allowlist con issue donde no.

## Scope

- Includes: sustituciones por token en `src/styles.css` (strokes del anillo, gradiente y color del logo, font-weight del logo, `box-shadow` de `.fx-glow`), 10 entradas en `src/design-system-allowlist.ts`, pin de CSS en `src/components/RingGauge.test.tsx`, regeneración de `docs/i18n-inventory.md` tras mergear `main` `6912080`.
- Excludes: reglas del widget (`.strip`, `.dock`, `.pace`, `.card`, `.panel`, `.details`) — las cubre #382, bloqueada por #326; la paleta `:root`; MeterBar/ValidityBadge.

## Tasks

- [x] T1 | Tokens de valor idéntico (7 avisos): `.quorb-ring__track` → `var(--color-alpha-white-08)`; track muted → `color-mix(in srgb, var(--color-primitive-white) 20%, transparent)`; gradiente del logo → `color-mix` 12% white sobre black + `var(--color-primitive-neutral-950)`; `.logo__art` → `var(--color-primitive-white)`; font-weight 700/800 → `var(--text-label-eyebrow--font-weight)` / `var(--text-display-stat--font-weight)`; `.fx-glow` → `color-mix` 90% `--color-primitive-red-neon` + `var(--color-alpha-red-65)` + `var(--color-alpha-red-30)`. Verify: ds:doctor, screenshots byte-idénticas.
- [x] T2 | Allowlist (10 avisos): 6 tamaños proporcionales a `--k` → `quorb#386`; 4 tamaños fijos 10px/8px (tarjeta y pestaña) → `egdev6/egdev-design-system#752`. Verify: ds:doctor sin DS042 (entradas obsoletas).
- [x] T3 | Merge de `main` `6912080` (#384, DS 0.30.0) + `npm ci` + regeneración de `docs/i18n-inventory.md`. Verify: i18n `--check`, doctor, tests.
- [x] R1 | Review de PR #387: permisos 100755→100644 (`git update-index --chmod=-x` en los 4 archivos), `reason` corregido de los 10px/8px (tamaño fijo; el contenedor escala con `--k`, no el texto; el `--text-*` más chico es 12.8px), comentario en `styles.css` sobre los pesos tomados de otros recipes, y este documento ODD. Verify: checks completos abajo.

## Review feedback

- PR #387, review del mantenedor: los 17 avisos del alcance resueltos y validados contra `@egdev/tokens`; 5 ajustes pedidos (permisos, reason de 10px/8px, seguimiento vía Consumer request, comentario de pesos, documento ODD). Todos aplicados en R1.

## Checks / Evidence

- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 104 warnings, 3 skipped` (121→104 en main; 0 DS053 en el alcance; 0 entradas stale).
- `npm run ui:screenshots` → 18/18 capturas byte-idénticas (`cmp`) a `main` `6912080` (baseline en worktree limpio: `/tmp/opencode/shots-386-main3/{es,en}`).
- `npm test` → exit 0: 90 archivos, 1360/1360 tests.
- `npm run typecheck` → exit 0, 0 errores. `npx biome ci` → exit 0. `node scripts/i18n-inventory.mjs --check` → exit 0.
- WebView2: pendiente — no se puede ejercitar desde Linux; las capturas no lo sustituyen.

## Delivery

- PR [#387](https://github.com/egdev6/quorb/pull/387), rama `feat/386-ds053-logo-ring-overlay` en `sosan/quorb`.
- Commits: `867a2cb` (cambio principal), `a8c0034` (merge main), `1f65b6b` (inventario i18n), `a02d4f7` (review fixes + este doc), `8405b46` (modos 100644).
