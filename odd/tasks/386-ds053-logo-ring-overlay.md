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
- [x] T3 | Merge de `main` `6912080` (#384, DS 0.30.0) + regeneración de `docs/i18n-inventory.md`. Verify: i18n `--check`, doctor, tests.
- [x] R2 | Segundo review: inventario i18n regenerado con `--ref HEAD --out` tras el último commit que toca `src/`; doc ODD en `100644`; `core.fileMode false` en el clon. Merge de `main` `7ed3930` (#388/#390/#392): 7 entradas del allowlist de componentes quedaron stale (DS042) y se eliminaron; quedan las 10 de `styles.css`. Verify: checks abajo.
- [x] R3 | egdev6/egdev-design-system#752 resuelta en ui-v0.31.0 (`AppIcon`, xs = text-micro 10px): el monograma de la tarjeta de detalle y la pestaña de ajustes pasa a `<AppIcon size="xs">` (`ProviderLogo icon`), se retiran las 4 reglas fijas 10px/8px de `styles.css` y las 4 entradas del allowlist que apuntaban a #752. Elegida la opción "en esta PR" porque ui 0.31.0 ya está en `main` (`48c51b6`). Verify: doctor sin DS042, 16/18 capturas idénticas a main (solo `settings-providers` cambia, donde va el AppIcon), tests.

## Review feedback

- PR #387, review del mantenedor: los 17 avisos del alcance resueltos y validados contra `@egdev/tokens`; 5 ajustes pedidos (permisos, reason de 10px/8px, seguimiento vía Consumer request, comentario de pesos, documento ODD). Todos aplicados en R1.

## Checks / Evidence

- `npm run ds:doctor -- --fail-on-pending` → exit 0: `0 errors, 85 warnings, 3 skipped` (0 DS053 en el alcance; 0 entradas stale tras retirar las 4 de #752).
- `npm run ui:screenshots` → 16/18 byte-idénticas a `main` `48c51b6`; solo difieren `es|en/settings-providers.png`, donde el monograma pasa a `AppIcon` (cambio previsto). Baseline: `/tmp/opencode/shots-386-main5/{es,en}`.
- `npm test` → exit 0: 90 archivos, 1372/1372 tests.
- `npm run typecheck` → exit 0. `npx biome ci` → exit 0. `node scripts/i18n-inventory.mjs --ref HEAD --check` → exit 0.
- WebView2: pendiente — no se puede ejercitar desde Linux; las capturas no lo sustituyen.

## Delivery

- PR [#387](https://github.com/egdev6/quorb/pull/387), rama `feat/386-ds053-logo-ring-overlay` en `sosan/quorb`.
- Commits: `867a2cb` (cambio principal), `a8c0034` (merge main 6912080), `1f65b6b` (inventario), `a02d4f7` (review R1 + este doc), `8405b46` (modos), `4f1ec26` (hashes doc), `d9af649`/`76b5b07` (inventario R2 + modos), `5f05a97` (retrigger CI), `d4ec214` (merge main 7ed3930), `34c3793` (inventario tras merge).
