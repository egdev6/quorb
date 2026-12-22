# Code signing policy

[Español](./code-signing.md) · [Privacy policy](./privacy.en.md)

## Current status

Quorb is MIT-licensed and its source is public. Windows, macOS ARM64 and Linux
x64 installers are on [GitHub Releases](https://github.com/egdev6/quorb/releases).
This page describes signing configuration and historical macOS evidence; it does
not certify the current state of external accounts or services.

[Release](../.github/workflows/release.yml) requires Tauri minisign signing for
Windows updater artifacts and prepares a draft from a validated source SHA.
That signature protects updater integrity; **it is not Windows Authenticode**.
The workflow does not configure Authenticode for the app or installers; Windows
may show an unknown-publisher warning.

The [preview workflow](../.github/workflows/macos-preview.yml) prepares a preview
without Developer ID or notarization; its configuration does not prove execution,
an available download or validated GUI. Minisign does not replace those controls.

[Issue #20](https://github.com/egdev6/quorb/issues/20), approved as signing background,
does not establish a completed integration. This document does not apply to
SignPath or establish sponsorship, an Authenticode certificate, compliance or
closure of that issue.

## macOS Developer ID release

Historical evidence (2026-10-31, before the unified workflow):
[v0.8.0](https://github.com/egdev6/quorb/releases/tag/v0.8.0) includes the signed,
notarized ARM64 DMG and `.dmg.sha256`, for **macOS 15+, Apple Silicon (M1+)**.
[Producer 41067808525](https://github.com/egdev6/quorb/actions/runs/41067808525)
prepared and submitted the checkpoint. [Diagnostics 41230153171](https://github.com/egdev6/quorb/actions/runs/41230153171)
confirmed `Accepted`, `jobId` `e7b22172-716e-4176-a023-2d1d916d6823` and submitted-DMG SHA-256:
`224b37f9b3e6d134f7d408ed06995792af73fa05c41ee79eb2e20edc476800be`.
[Resume 41233474221](https://github.com/egdev6/quorb/actions/runs/41233474221)
completed verification, stapling, final staging and DMG attachment, including
Gatekeeper on the CI runner, not a real-Mac GUI test.

The signed macOS build now runs in **Actions → [Release](../.github/workflows/release.yml)**.
Dispatch it on `main` with the stable `version` (no `v` prefix) and the full
lowercase `source_sha` of the merged release commit. Preflight validates that
source before the Windows, macOS and Linux jobs start. If Windows succeeds,
the final job prepares one draft and attaches the Windows assets and verified
Linux bundles/checksums when available. It still prepares the Windows draft
if macOS or Linux fails, and reports those job results in the run summary.

The dependent signing job retains the protected `macos-signing` environment
(reviewer `egdev6`, branch `main`), without changing its rules. The build receives
only `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD` and
`APPLE_SIGNING_IDENTITY`. Its child environment removes all `APPLE_API_*`,
`APPLE_ID`, `APPLE_PASSWORD` and `APPLE_TEAM_ID` credentials: Tauri signs but skips
automatic notarization. Builds target ARM64 and minimum macOS 15.0.

After verifying app and DMG Developer ID signatures, authority and team
`SRD8T33RU5`, it retains only the signed DMG and strict manifest **before** writing
any `.p8` or submitting to Apple. Immutable checkpoint:
`macos-notary-checkpoint-<run_id>-<attempt>`, retention **14 days**. It then submits
the outer DMG once without `--wait`, storing the UUID and a separate
`macos-notary-receipt-<run_id>-<attempt>` with checkpoint artifact ID/digest.
**Submitting is not completing the release.** Release submits only on the
first attempt; reruns skip the macOS job and never submit again.
Only the submit step receives `APPLE_API_KEY_P8`, `APPLE_API_KEY` and
`APPLE_API_ISSUER`; exclusive `0600` key under `RUNNER_TEMP`, cleanup on exit and
`always()` fallback. No secrets at job/workflow level.

After Apple reports `Accepted`, run **Actions → [macOS notarization resume](../.github/workflows/macos-release-resume.yml)**
on `main` with `source_run_id` and `source_run_attempt` from the Release
checkpoint (attempt `1`), the same `version` and `source_sha`, and `publish`
checked. Approve `macos-signing` when prompted. Preflight locates and pins the
draft by version and exact source SHA. Before Apple credentials are used,
resume checks producer provenance and workflow content, rejects ZIP digest
mismatches, limits extraction to expected files and checks the manifest
against external trusted values. It needs no private Developer ID certificate
and never rebuilds, re-signs or resubmits. `In Progress` or `Accepted` without
an available log is **pending**, with no attachment; rejection reports
sanitized issues and fails. `Accepted` requires Apple log `jobId` and `sha256`
to match the UUID and original DMG. Both are required; the v0.8.0 diagnostics
and resume demonstrated this binding on Apple and GitHub Actions.

It staples only the retained DMG, checks signature/ticket and Gatekeeper, mounts
readonly using a real plist parser, and verifies the contained `Quorb.app`
(authority/team, bundle ID, version, ARM64, minimum OS, paths/symlinks and
Gatekeeper). It always attempts detach, never repackages the app. Final SHA256 is
separate from input DMG hash and artifact ZIP digest. The documented certificate
expires **2027-11-28**, without asserting current validity.

`publish` defaults to **false** and authorizes attachment, not release
publication. The jobs that check the draft need `contents: write` to see it.
Only the attachment job uploads, after explicit `publish: true`, a verified
`Accepted` outcome and environment approval. It checks the final artifact
ID/digest and revalidates the draft ID, source and asset names before adding
`Quorb_<version>_aarch64.dmg` and its `.sha256` without overwrite. Rollback
can delete only its own newly uploaded DMG asset ID.

**Do not publish the draft before resume attaches both files. Resume rejects
an already-published release.** The owner reviews the full set of assets and
publishes the draft after attachment. Neither workflow makes it public.

A canceled producer with a valid checkpoint and a verifiable Apple submission
can be resumed. If submit was interrupted before the receipt, investigate via
diagnostics/history/info/log: **never resubmit or link by name**. Optional
`submission_id` is for recovery and requires the Apple log UUID/hash match.
Expired/deleted artifacts or an Apple rejection require a separate recovery
decision, not an automatic rebuild. See [macOS recovery](./build-macos.md#cancelación-ambigüedad-y-expiración)
and [Linux recovery](./release-linux.md#recover-a-linux-failure) for failed jobs.

Native evidence complements the simulated Linux tests; first browser download,
quarantine, installation and GUI on a real Mac remain pending in
[#118](https://github.com/egdev6/quorb/issues/118); do not remove quarantine.
CI success does not certify universal or future certificate validity, nor imply
new secrets or Environment changes. Future runs and publication require separate
approval.

## Responsibilities

The maintainer is [Enrique Gómez Navarro (@egdev6)](https://github.com/egdev6).
For a future Authenticode integration, confirm who reviews external contributions
and who approves each signing request; no operational Authenticode approver is
designated here. The macOS environment is described above.
MFA for the repository and signing service must be verified as a prerequisite:
this local review does not check whether it is enabled on any account.

## Signing commitments

Proposed requirements for a future Authenticode integration, **not controls
already implemented**:

- Sign only project-owned binaries built from the public repository, not
  third-party executables as if they were Quorb.
- Review external contributions, including build scripts and CI.
- Bind each request to a verifiable automated build and its source commit.
- Require manual approval by the confirmed responsible person for each request.
- Enforce product name `Quorb` and consistent version metadata.
- Verify returned signatures before publishing; produce updater signatures and
  checksums from final Authenticode-signed artifacts, not earlier bytes.
- Keep signing credentials out of the repository and application.

If SignPath approves the project, publish its required attribution on the home
and download/release pages: “Free code signing provided by
[SignPath.io](https://about.signpath.io), certificate by
[SignPath Foundation](https://signpath.org)”.
This is **future attribution**, not a statement of current sponsorship.

## Before applying or integrating

Confirm dependency licenses, [privacy](./privacy.en.md), installation disclosures
and uninstall behavior against [SignPath's conditions](https://signpath.org/terms.html).
Verify current requirements and publish the policy on the home and download/release
pages before claiming compliance. External links have not been checked over the
network. Integration and publication require separate approval.

SignPath decides acceptance; under that arrangement, the publisher would be
SignPath Foundation, not the maintainer personally. A valid signature does not
guarantee the absence of every Windows warning.

## Contact

[egdev6@gmail.com](mailto:egdev6@gmail.com) for signing or security concerns.
Do not include private keys, passwords or provider tokens.
