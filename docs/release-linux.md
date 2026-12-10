# Linux installers in the unified release

1. Run **Actions → [Release](../.github/workflows/release.yml)** on `main`
   with the stable `version` (without `v`) and the full 40-character lowercase
   `source_sha` of the merged release commit. Approve `macos-signing` for the
   macOS signing and one-time Apple submission. Release builds all three
   platforms in parallel and prepares one draft when Windows succeeds. Do not
   create a tag or dispatch a separate Linux workflow.
2. After Apple reports `Accepted`, run **Actions → [macOS notarization resume](../.github/workflows/macos-release-resume.yml)**
   on `main` with `source_run_id` and `source_run_attempt` from the Release
   attempt that produced the checkpoint (`1`), the same `version` and
   `source_sha`, and `publish` checked. Approve `macos-signing` when prompted.
   This attaches the stapled DMG and its `.sha256` to the same draft, without
   publishing it.
3. The owner reviews the assets and publishes. **Keep the draft unpublished
   until the DMG and its checksum are attached: resume rejects a published
   release.** See the [maintainer checklist](../CONTRIBUTING.md#releasing-maintainers).

The Linux job checks AppImage launch via FUSE and verifies both bundles in a
clean Ubuntu 22.04 container. The draft job checks the artifact ZIP digest and
bundle checksums before attaching `Quorb_<version>_amd64.deb`,
`Quorb_<version>_amd64.AppImage`, and a `.sha256` file for each. The `.deb` is
recommended on Debian/Ubuntu. The AppImage requires FUSE (`libfuse2`) and may
fail on some desktops even with FUSE installed.

Linux updates are manual: download and install a newer release yourself; there
is no Linux entry in `latest.json`.

## Recover a Linux failure

If either Linux or macOS fails, Release still prepares the draft with the
Windows assets when Windows succeeds and reports both platform results in
the run summary. Leave the draft unpublished and inspect the failing job or
attachment step. For a retryable Linux failure, use **Re-run failed jobs** in
the original Release run so the same source can complete the existing draft.
The upload step reuses identical assets and adds only the missing files.
It never overwrites or rolls back existing assets. If an upload is ambiguous
or an asset conflicts, inspect the draft before retrying; the owner must
resolve the conflict first. If a fix requires a new `source_sha`, prepare a
new release candidate rather than changing the source of the existing draft.

A Release rerun does not submit again to Apple. If macOS failed, follow the
[notarization recovery guide](./build-macos.md#cancelación-ambigüedad-y-expiración)
using the original checkpoint, not the Linux retry's attempt.
