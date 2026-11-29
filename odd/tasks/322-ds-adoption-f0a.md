# #322 F0a — vendor the design system and swap the temporary copy
Branch: `feat/322-ds-adoption` from `origin/main` `1ca0dd0`. DS release `22d8c04` (clean, on DS `origin/main`). Delivery: work-unit commits on the branch; push, PR and merge remain user decisions.
Risk: item 5 (new vendored dependencies and lockfile); item 6 (visual regressions are not caught by unit tests; verified by computed-style/screenshot comparison).

## Specs

- S1: Issue #322 F0a row: "ADR, vendorizado, cambio de la copia temporal por los paquetes y capa de tema" — validation "Clon limpio, build, tests y capturas antes/después"; exit "Sin diferencias visuales no aceptadas".
- S2: #322 acceptance: "Un clon limpio sin `egdev-design-system` al lado ejecuta `npm ci`, `npm run build`, `npm test` y `npm run ds:doctor` sin errores." (`ds:doctor` RED baseline belongs to F0b; F0a only installs the script.)
- S3: #322 acceptance: "`src/ds/` no existe y `src/main.tsx` importa los estilos de los paquetes vendorizados."
- S4: #322 scope: "Llevar los estilos que tocan clases del DS a la capa de tema (`src/theme/`, la ruta que espera el freno)."
- S5: User decision (scale): "Dos pasos (recomendado)" — "F0a cambia la copia por los paquetes sin cambio visual: un override temporal en src/theme/ mantiene la escala vieja, con su issue y su condición de retiro." Retirement issue: #323.
- S6: Tailwind utility `.ring` shipped by `@egdev/ui` collides with Quorb's `className="ring"` in `RingGauge`; Quorb's class is renamed so the DS utility never applies.
- S8: Minimal lockfile, the same rule asked of PR #303's `Cargo.lock`: compared with `origin/main`, `package-lock.json` only **adds** entries (the `@egdev/*` packages, their transitive dependencies and the root `dependencies`/`devDependencies`/`overrides` metadata). No existing package changes version and none is removed.
- S7: ADR in `docs/decisions/` with the adoption rules listed in #322 scope.

## Tasks

- T1 | S7 | parent inline | done (uncommitted) | ADR `docs/decisions/0001-adopt-egdev-design-system.md`. Commit: —
- T2 | S2, S8 | parent inline → worker | done (uncommitted) | `egdev-ds init` ran (vendor tgz, package.json, egdev-ds.json, .mcp.json, AGENTS.md, CONTRIBUTING, `@import` lines at the top of `src/styles.css`). S8 proven: lockfile only adds 164 packages; 3 unavoidable `dev`→`devOptional` flips (`@types/react`, `@types/react-dom`, `csstype`, now peers of `@radix-ui/*`). Commit: —
- T3 | S3-S6 | worker | done (uncommitted; parent ran `git rm -r src/ds`) | Swap imports, delete `src/ds/`, move `theme.css` to `src/theme/`, scale override (#323), rename `.ring`, Biome includes. Commit: —
- T4 | S1-S2 | parent inline | done | Clean clone (no DS checkout): `npm ci`, `npm run build`, `npm test`, `npx biome ci` all exit 0. `ds:doctor` exits 1 with 111 errors: that is the F0b baseline, as #322 plans (the guard RED). `design/system.md` generated at 22d8c04 (`egdev-system-md --check` OK; DS051 resolved). Computed-style comparison: see L5. Pending outside F0a: manual WebView2 check (#322 acceptance). Commits: `baf24bd`, `e4371da`, inventory refresh, and the `design/system.md` commit.

Slice boundary: F0a is one PR. Authored diff excluding vendor and lockfile: +423/−1980 (the deletions are the `src/ds/` copy); `design/system.md` is generated.

## Log

L1 — User verbatim: "vamos a ello" (start Fase 0 of #322 after publishing milestone 9, issue #322 and the #45 revision).
L2 — Evidence: package `legacy/bundle.css` is the copy plus web-only classes (37 differing lines); tokens are a superset, but 26 declarations differ (spacing/radius ×0.8, `--icon-size` 20→16, `--nav-height` 68→54.4, `--content-max`, `--gutter`, `--effect-grid-size`, `--color-fg-brand-raised` red-300→red-neon, `--gradient-hot`). Package CSS is in `@layer components`; Tailwind v4.3.3 utilities included.
L4 — `egdev-ds init . --css native --css-entry src/styles.css --local-repo quorb` ran OK (5 integrities verified). Its `npm install` rewrote existing lockfile entries (194 removed lines, e.g. `@rollup/rollup-*` 4.64.2 and `@rolldown/pluginutils`), so it violates S8.
L5 — Worker evidence (T3): package CSS in `@layer components` lost to Quorb's unlayered generic rules (`button { font: inherit; color: inherit }` beat `.eg-btn`, etc.): 1,531 computed-style differences on SSR fixtures (detail 164, Settings 1,367). Fixes: generic rules of `src/styles.css` moved to `@layer base`; four theme rules scoped with `:not(...)` so the DS current, hover and pressed states still apply. After the fixes: widget and detail 0 differences in static, hover and pressed; Settings only `th.eg-table__acts` text-align on visually-hidden text (accepted). PostCSS rule diff over the 155 package rules Quorb can match: 155 identical with `scale.css`, 42 differing without it. Extra package files (gauge, gauge-group, tabs, status-dot) are inert for Quorb's markup. Not covered by that comparison: the overlay and locale windows, the Providers panels, the drawer and focus-visible; real WebView2 is pending (#322 acceptance). `ds:doctor` baseline without `src/ds`: 116 errors (111 DS040, 5 DS015; 92 in `Settings.tsx`) → F0b. CSS bundle 189 → 388 kB (gzip 32 → 59).
L3 — User verbatim decision: "Dos pasos (recomendado)". Issue #323 created for retiring the override.
L6 — Verifier (item 5): the trusted-baseline `check-repository.mjs` exits 2 because the 5 `.tgz` files are binary coverage gaps, and CI loads both checker and policy from `TRUSTED_BASELINE` `246dcf77…`. User verbatim: "PR de seguridad previa (recomendado)". Prerequisite branch `fix/322-vendor-archive-scan` (`../quorb-322-sec`, see its `odd/tasks/322-vendor-archive-scan.md`). With it, F0a exits 0 (5 approved archives, 496 entries, no findings). Pending in F0a after that PR merges: bump `TRUSTED_BASELINE` to its merge commit in `.github/workflows/code-safety.yml` and `.github/security-drafts/code-safety.yml` (byte-identical).
