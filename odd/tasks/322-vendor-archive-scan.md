# #322 — let the repository safety check scan approved vendored archives
Branch: `fix/322-vendor-archive-scan` from `origin/main` `5609cbe` (worktree `../quorb-322-sec`). Prerequisite of #322 F0a (branch `feat/322-ds-adoption`), whose vendored `vendor/egdev/*.tgz` make `check-repository.mjs` exit 2 with `reason:"binary"` coverage gaps. Delivery: work-unit commits; push, PR and merge remain user decisions. After the merge, F0a bumps `TRUSTED_BASELINE`.
Risk: item 2 (security gate: repository safety checker and its policy); item 5 (CI gate).

## Specs

- S1: User decision verbatim: "PR de seguridad previa (recomendado)" — "Una PR aparte que enseña a check-repository a abrir los .tgz de vendor/egdev/ y escanear su contenido (bidi, hooks de npm), con aprobación por path + sha256 en la política. Se revisa, se integra y se sube TRUSTED_BASELINE; después F0a pasa. Se conserva la cobertura y cada subida del DS queda aprobada por hash."
- S2: New optional policy key `approvedVendorArchives`: an array of `{ path, sha256 }` objects (exactly those keys). Each `path` must be a relative POSIX path under `vendor/` ending in `.tgz`, with no `..`, `.`, empty segments, backslashes or colons. Each `sha256` is 64 lowercase hex characters, and paths are not duplicated. Anything else makes `validatePolicy` throw, so the CLI fails with `policy-load-failed`. A policy without the key behaves exactly as today.
- S3: An approved archive whose bytes match its sha256 (mode `100644`, within an explicit archive size limit) is not a coverage gap. It is gunzipped, with a bounded output size, and its tar entries are scanned. Results are reported in a new `approvedArchives` list of the report, with path, sha256 and entry count.
  - Text entries get the same bidi and cf-format checks as repository files. Findings use the path `<archive>!<entry>`.
  - Each `package.json` inside the archive is rejected (`block`, `lifecycle-hook`) if it declares any of the lifecycle hooks in `ROOT_HOOKS`, regardless of `allowedRootLifecycleHooks`.
  - Unsafe entries are `block` findings: symlinks, hard links, devices, FIFOs, absolute paths, `..` and non-regular types other than directories.
  - A binary entry inside the archive is a coverage gap, `reason: "archive-binary"`.
  - A malformed gzip or tar, or exceeding the size limit, is a `block` finding (`archive-unreadable`) and never crashes.
- S4: An approved path whose sha256 does not match is a `block` finding (`archive-approval-mismatch`), like the existing `image-approval-mismatch`. A `.tgz` without an approval keeps today's behavior: a binary or large coverage gap and exit 2.
- S5: `.github/security/policy.json` approves the five F0a tarballs:
  - `vendor/egdev/egdev-cli-0.7.0-22d8c04.tgz` `6dbf2e07929029e255d42b34177b811793c289d246a3906a4e11205ac5f68e15`
  - `vendor/egdev/egdev-mcp-0.4.17-22d8c04.tgz` `7d4f9f7d3112417d0d1b1ec994c3c9126f1eed85506be510e2e828a0119409bb`
  - `vendor/egdev/egdev-system-0.15.2-22d8c04.tgz` `de43d6e6b42dcdf3c5244db07380cf36a0bb9feeac89e89a332d8745d856b558`
  - `vendor/egdev/egdev-tokens-0.7.0-22d8c04.tgz` `b42d01a7b2efd0a07980cd8c56ade3e54e60ee87439e2a495c1c3cdb9ead0bfd`
  - `vendor/egdev/egdev-ui-0.12.2-22d8c04.tgz` `12bd02aa1566c19e4abb6c46e4b3f3374cbbe97f2823bc9a2c77109c2396ff5a`

  Approvals for paths absent from the tree are ignored, as for images today. Running the checker of this branch on the F0a branch (`feat/322-ds-adoption`, head `bf4a052`) exits 0.
- S6: The existing behavior and tests stay unchanged: images, symlinks, gitlinks, hooks, bidi, sizes and exit codes 0, 1 and 2. Docs that describe the policy and the checker (README or comments in `scripts/security/` and `.github/security/`) document the new key and how to approve a design-system upgrade.

## Tasks

- T1 | S2-S6 | worker | done | Checker, policy (`approvedVendorArchives`, `maxArchiveTextBytes` 2 MiB), 23 new tests (44 total), README. Commit: see git log
- T2 | S1-S6 | gentle-ai-verify | done | S1-S6 met; hostile fixtures fail closed; D1 (README second YAML) fixed by parent; A1 DRAFT header restored. Commit: n/a

## Log

L1 — Verifier evidence on F0a `bf4a052`: `node scripts/security/check-repository.mjs --repo . --policy .github/security/policy.json` exits 2 with 0 findings and 5 coverage gaps `reason:"binary"`, one per `vendor/egdev/*.tgz`. The baseline `5609cbe` exits 0. `code-safety.yml` runs the checker **and** the policy from `TRUSTED_BASELINE` `246dcf77…`, and its `validatePolicy` rejects unknown keys and only approves image extensions. The fix therefore has to land in `main` first.
L2 — User verbatim: "PR de seguridad previa (recomendado)".
L3 — Worker evidence: on F0a, `vendor/egdev/egdev-ui-0.12.2-22d8c04.tgz!package/dist/index.js.map` is 1,348,347 bytes, above `maxTextBytes` 1,048,576 → `archive-unreadable` block. Parent decision (option A): optional policy key `maxArchiveTextBytes` (integer ≥ 0, defaults to `maxTextBytes`), set to 2097152 in the policy; ordinary repository size limits unchanged.

Slice boundary: one PR, one commit (704 authored lines, ~60% tests). It is a high-risk unit (item 2), so it goes alone, ahead of F0a.
