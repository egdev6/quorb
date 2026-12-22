# Unified Quorb release (Antena model)
One manual `Release` dispatch builds Windows, macOS (sign + notarization submit) and Linux in parallel and produces one draft with every installer; a separate macOS resume attaches the notarized DMG to that draft; the owner publishes.
Branch: ci/unified-release. Risk: item 2 (signing permissions, environments) and item 5 (release CI).

## Specs
- S1: Owner request, verbatim: "podríamos unificar el despliegue de release en quorb como tenemos en antena?" Approved proposal, verbatim answer: "si".
- S2: A single `workflow_dispatch` of `.github/workflows/release.yml` (inputs `version`, `source_sha`) runs Windows, macOS signing + one-time notarization submit, and Linux build in parallel, then one final job creates the draft release and attaches EXE, MSI, their `.sig`, `latest.json`, `.deb`, `.AppImage` and their `.sha256`. The release stays a draft; nothing in CI publishes it or pushes a tag.
- S3: If the macOS or Linux job fails, the Windows draft is still produced (Antena: `always() && build-windows == success`, antena/.github/workflows/release.yml:305), and the failure is visible in the run.
- S4: A rerun of the same Release run never submits to Apple again (Antena gate `run_attempt == '1'`, antena release.yml:122); the existing submit-once guarantee (`macos-notary-submit.mjs`, "never retry submit") is kept.
- S5: `macos-release-resume.yml` attaches the stapled DMG and `.sha256` to the existing **draft** (not only a published release), finding it by version; jobs that must see drafts get `contents: write` (drafts are invisible to read-only tokens; antena macos-release-resume.yml:71,99). The Linux "tag must exist" requirement is removed for drafts.
- S6: Kept safeguards: validated `source_sha` input and separate trusted-tools checkout at `github.sha`; checkpoint uploaded before the signing key is written; artifact ID + ZIP digest validation; POST-only uploads, never overwrite; Linux clean-container check and sha256 verification; explicit `publish` gate on resume; `macos-signing` environment; least-privilege permissions per job.
- S7: The standalone `macos-release.yml` and `linux-release.yml` dispatch flows are folded into `release.yml` (removed or reduced to non-release use); security drafts in `.github/security-drafts/` and the workflow contract tests (`scripts/*-workflow.test.mjs`) are updated to the new structure, never weakened to pass.
- S8: Out of scope: macOS/Linux auto-updater (`latest.json` keeps Windows only), Authenticode, universal macOS build.
- S9: Release docs and the operator steps (docs describing how to cut a release) describe the new two-dispatch flow: `Release` → (Apple) → `macOS notarization resume` with `publish` → owner publishes the draft.

## Tasks
- T1 (S5, S6) worker: preflight/resume scripts see and target drafts (macos-release-preflight, linux-release-preflight, resume publish), tests first. Commit: b6767bd.
- T2 (S2-S4, S6, S7) worker: unified release.yml with parallel jobs and final draft job; fold macos-release/linux-release; update security drafts and workflow contract tests, tests first. Commit: 8019fbe.
- T3 (S9) worker: docs and operator steps. Commit: 595beef.
- T4 (S1-S9) gentle-ai-verify: independent verification (Risk items 2, 5). Done: S1,S3,S4,S7,S8 pass; S5 unproven offline (needs live run); blocker 1 (Linux doc caveats dropped, failing linux-release-workflow test) fixed; blocker 2 resolved as spec-intended (see L6). Commit: n/a.

## Log
- L1: Owner (2026-12-10): "podríamos unificar el despliegue de release en quorb como tenemos en antena?"
- L2: Owner approved the proposal: "si". Proposal: one release.yml (Windows + macOS submit + Linux in parallel, final draft job with write permission, always() so the Windows draft survives, run_attempt gate), resume stays separate and attaches to the draft found by version, owner publishes; keep all current safeguards; updater for macOS/Linux out of scope.
- L3: Evidence from v0.10.0: macOS preflight failed twice with "Release v0.10.0 must already exist" while the draft existed (contents: read cannot list drafts); the release had to be published before macOS/Linux, leaving it public ~1h without DMG/Linux assets; 5 manual dispatches with copied run IDs.
- L4: Exploration: workflow contract tests pin whole files by sha256 against .github/security-drafts/*.yml (scripts/macos-release-workflow.test.mjs:11,24-25; macos-release-resume-workflow.test.mjs:13-17); linux-release-preflight.mjs:111 requires the tag; macos-release-preflight.mjs:114-116 has an unreachable draft branch.
- L5: T4 verifier found two blockers: (1) docs/release-linux.md lost the manual-update and no-`latest.json` caveat, failing scripts/linux-release-workflow.test.mjs:155-171, which release.yml runs via npm test, so a candidate source could not build Windows; fixed by restoring the caveat, focused suite 138/138. (2) macos-release-resume grants contents: write to preflight and resume as well as publish.
- L6: Parent decision on blocker 2: kept. S5 requires jobs that must see drafts to get contents: write (drafts are invisible to read-only tokens, the v0.10.0 failure in L3); preflight and resume only read and revalidate the pinned draft, and only publish uploads, behind the explicit publish gate and macos-signing. Same pattern as antena macos-release-resume.yml:71,99.
