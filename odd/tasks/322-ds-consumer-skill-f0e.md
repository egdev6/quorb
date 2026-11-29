# #322 F0e — design-system consumer skill and migration guide
Branch: `feat/322-ds-consumer-skill` from `origin/main` `7226849` (F0c merged). Delivery: work-unit commits; push, PR and merge remain user decisions.
Risk: none expected (documentation and agent instructions only; no runtime code).

## Specs

- S1: #322 scope: "La skill de consumidor del DS en `.agents/skills/` (usar, pedir y registrar excepciones), enlazada desde `CONTRIBUTING.md`, con la guía para migrar una superficie."
- S2: #322 acceptance: "`CONTRIBUTING.md` explica cómo migrar una superficie: qué leer, cómo consultar el catálogo (MCP o `design/system.md`), cómo pedir un hueco y qué evidencia lleva la PR."
- S3: #322 F0e row: "Skill de consumidor y guía en `CONTRIBUTING.md`" — exit "Guía de migración publicada".
- S4: The skill `.agents/skills/ds-migrate/SKILL.md` follows the format of `.agents/skills/odd-contribute/SKILL.md`: frontmatter with `name`, a `description` that starts with `Trigger:` and has bilingual triggers, `license: MIT`, `metadata` with author `egdev6` and a version. Its sections are Activation Contract, Hard Rules, Decision Gates, Execution Steps, Output Contract and References. It is written for a contributor's agent **without** a local design-system checkout. It covers:
  - **use:** look the component up via the MCP in `.mcp.json` or in `design/system.md`; read the vendored `.d.ts`; exhaust the public API, including the props of child pieces, before calling something a gap;
  - **request:** open a "Consumer request" in `egdev6/egdev-design-system`, keep the element and turn its allowlist entry into a gap entry with `TODO(egdev-design-system#N)`; publishing needs the maintainer's approval;
  - **register exceptions:** the allowlist in `src/design-system-allowlist.ts` changes in the same commit as the element, and doctor codes DS040, DS041 and DS042 mean what they say;
  - **evidence:** before/after with `npm run ui:screenshots`, plus `npm run ds:report`, `npm run ds:doctor -- --fail-on-pending`, `npm test` and WebView2 for browser-dependent behaviour;
  - **hard limits:** never edit `vendor/`, `egdev-ds.json` or the `@egdev/*` lockfile entries; never override `.eg-*` outside `src/theme/`; never touch `src/theme/scale.css` (#323); visual decisions belong to the maintainer.

  The skill links to the ADR, `AGENTS.md` and `odd-contribute` instead of copying them.
- S5: `CONTRIBUTING.md` gains a step-by-step "Migrating a surface" guide in both the English and Spanish design-system sections, kept parallel: pick an issue (#326–#329), set up, find the component, replace the element and delete its entry, handle a gap, capture before/after, run the checks and list what the PR carries. It points to the new skill in the "Optional assistant skill" sections (EN and ES). The existing text stays coherent: no duplicated or contradictory instructions with the `egdev-ds:consumer-requests` block or the ADR.
- S6: Every path, command and doctor code the skill and the guide mention exists in the repository (or in `node_modules/@egdev/cli` for the codes). `npm test`, `npx biome ci` and `node scripts/i18n-inventory.mjs --check` pass.

## Tasks

- T1 | S1-S6 | worker | done | Skill, CONTRIBUTING guide and cross-checks. Commit: —

## Log

L1 — User verbatim: "mergeada" (F0c #331 merged at `7226849`; CI artifact `ui-screenshots` 3,371,088 bytes). F0d stays blocked: #303 is still open with changes requested.

L2 — T1: Added the portable `ds-migrate` skill and the parallel EN/ES surface guides and skill links (S1–S5). Verified the skill format, both eight-step guides and their local paths and anchors; the consumer-request block is unchanged. Delivery is local, not published.

- S4 discrepancy: the installed guard excludes `kind: 'component-gap'` when matching raw violations (`node_modules/@egdev/cli/src/guard.mjs:303–310`). A guarded raw tag therefore retains an entry without `kind`, with the upstream issue, TODO and removal condition; the typed form is for composition that no longer triggers the raw guard.
- S6 cross-check: `package.json` declares `test`, `ui:screenshots`, `ds:report` and `ds:doctor`; the report source and PR guard confirm `--json` and `--fail-on-pending`. The screenshot runner/workflow confirm generated PNG and manifest paths and Playwright setup. `.mcp.json`, the installed MCP and `.d.ts`, and the vendored catalog agree with the guide. `@egdev/cli` README lines 376–379 confirm DS040–DS043.
- Checks: `npx biome ci` exited 0 (245 files, 225 warnings, 33 infos); `node scripts/i18n-inventory.mjs --check` and `git diff --check` exited 0. The inventory is unchanged. `npm test` was not run by the writer: Vitest rewrites the existing results cache under `node_modules/.vite/vitest/`, outside the permitted edit surfaces (`node_modules/vitest/dist/chunks/cli-api.CnMVyzaz.js:13664`). S6 still needs the suite result.
- Parent: `npm test` passes (1300 + 378); the worker could not run it because vitest writes its cache in node_modules.
