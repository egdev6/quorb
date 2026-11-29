# #322 F0b — design-system guard in CI and adoption baseline
Branch: `feat/322-ds-guard` from `origin/main` `77d00e6` (F0a merged). Delivery: work-unit commits; push, PR and merge remain user decisions.
Risk: item 5 (new CI job with Node 24); item 6 (the allowlist could hide real violations if it is mis-generated, so it is pinned by doctor's stale/missing checks).

## Specs

- S1: #322 F0b row: "Freno y métrica con el inventario de partida" — validation "`ds:doctor` en CI y el reporte"; exit "Lista sin `TBD` e inventario publicado".
- S2: #322 acceptance: "`ds:doctor` corre en el CI de PR y falla ante una violación nueva no registrada." and "Ninguna excepción de la lista queda en `TBD`: cada una tiene su issue."
- S3: #322 acceptance: "El inventario de partida (violaciones por archivo y adopción global y por archivo) queda publicado en esta issue."
- S4: `src/design-system-allowlist.ts` (typed with `GuardAllowlistEntry`, `import type` only) has one entry per baseline `DS040` occurrence (111) with its exact whitespace-normalized opening tag. Each entry's `issue` follows the surface map (`localRepo` is `quorb`):
  - `quorb#326`: `src/Widget.tsx`, `src/components/StripTools.tsx`, `src/components/StripFallback.tsx`;
  - `quorb#327`: `src/DetailPanel.tsx`, `src/components/ProviderCard.tsx`, `src/components/ProviderDetails.tsx`, `src/components/ProviderGauge.tsx`;
  - `quorb#328`: `src/LocalePicker.tsx`;
  - `quorb#329`: `src/Settings.tsx`, `src/components/CodexInstall.tsx`.

  Each `reason` states the removal condition: replaced by an `@egdev/ui` component in that issue. These are migration debt, not DS gaps, so no `component-gap` kind and no TODO comments.
- S5: `npm run ds:doctor` exits 0 on the branch. A new raw `<button>` in any `src/**/*.tsx` file fails it, and removing a baselined element without deleting its entry fails it too (stale entry).
- S6: A CI job runs `npm run ds:doctor` on Node 24 for pull requests and pushes to `main`, with actions pinned by SHA like the existing workflows. Builds keep Node 22.
- S7: `scripts/ds-adoption-report.mjs` (adapted from Nexo's `apps/hub/scripts/ds-adoption-report.mjs`, with its test) reports adoption globally and per file. Its baseline numbers are recorded in the Log and published on #322.

## Tasks

- T1 | S4-S5 | worker | done | Allowlist generated from the doctor inventory plus doctor proof. Commit: —
- T2 | S6 | worker | done | CI job and workflow test. Commit: —
- T3 | S7 | worker | done | Adoption report script, test and baseline. Commit: —
- T4 | S1-S3 | parent | done | Independent verify: S4-S7 met. The parent re-ran `npm test` (1300 + 369) and the real-CLI probes: raw input → DS040, duplicated allowlisted tag → DS040, deleted element → DS042, `.eg-btn` in styles.css → DS041, all exit 1; restored tree → 0 errors. Baseline published on #322: https://github.com/egdev6/quorb/issues/322#issuecomment-7254733608. Commits: `426a578`, `368a0ef`, plus this record.

## Log

L1 — User verbatim: "mergeada" (F0a #325 merged, `77d00e6`); continuing Fase 0.
L2 — Baseline `npx egdev-ds doctor . --json` on `77d00e6`: 111 errors, all `DS040`. By file: Settings.tsx 92 (button 46, input 37, label 8, a 1), CodexInstall 5, StripTools 3, StripFallback 3, DetailPanel 2, ProviderCard 2, Widget 1, ProviderDetails 1, ProviderGauge 1, LocalePicker 1.
L3 — User verbatim: "Sí, publicalas así" → issues #326 (strip), #327 (detail), #328 (locale picker), #329 (Settings umbrella), plus revision `ds-migration-v1` on #45.
L4 — Worker evidence: allowlist with 111 entries (#326: 7, #327: 6, #328: 1, #329: 97); `ds:doctor -- --fail-on-pending` gives 0 errors. Probes: a new raw button → DS040, exit 1; a baselined element changed → DS042 stale entry, exit 1. New workflow `ds-guard.yml` (Node 24, pinned SHAs, read-only). Adoption baseline (`npm run ds:report`): **0.00 % overall (0/139)** and **0.00 % interactive (0/120)** across 16 non-test TSX files. The report also counts 9 `<select>` elements that DS040 does not guard.

Slice boundary: one PR. About 700 of its lines are the generated allowlist; the authored code is the workflow, the report script and their tests.
