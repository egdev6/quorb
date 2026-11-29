# Repository safety policy

[`check-repository.mjs`](../../scripts/security/check-repository.mjs) checks the Git `HEAD` snapshot, not uncommitted files. It reports exit 0 with no blocks or coverage gaps, exit 1 for a block, and exit 2 for a coverage gap without a block or an operational error.

The optional `approvedVendorArchives` key in [`policy.json`](policy.json) lists objects containing only `path` and `sha256`. List each path once, as a repository-relative POSIX path beginning with `vendor/` and ending with `.tgz`. Do not use empty segments, `.`, `..`, backslashes, or colons. The digest is 64 lowercase hexadecimal characters. A missing path in the target snapshot is ignored.

Unlike `approvedBinaryImages`, an archive approval is **not** a scan exemption. The checker requires a Git mode of `100644` and the exact SHA-256, then scans the tar in memory without extraction. A different digest or executable blob mode blocks with `archive-approval-mismatch`. The limits are 4 MiB compressed and 32 MiB decompressed. The optional `maxArchiveTextBytes` is a nonnegative integer byte limit for scanning individual files inside approved archives. It defaults to `maxTextBytes` when omitted; the repository policy sets it to 2 MiB and keeps `maxTextBytes` at 1 MiB for ordinary blobs. Malformed archives and content over a limit block as `archive-unreadable`. Unapproved tarballs still produce ordinary `binary` or `large` gaps.

Reports include `approvedArchives` with the path, digest, and `entryCount` of each matching archive that could be parsed, excluding PAX metadata and zero padding from the count. UTF-8 text gets the same bidi and format-control checks as tracked files, and archive `package.json` files cannot declare npm lifecycle hooks even if those hooks are allowed for the root manifest. Unsafe member paths and types (such as absolute paths, traversal, links, devices, and FIFOs) block. Findings and `archive-binary` coverage gaps inside an archive use `<archive>!<entry>` paths.

The checker understands ustar and GNU tar headers with octal sizes and checksums, regular files and directories, and PAX `x`/`g` metadata. PAX path overrides are limited to 4,096 bytes. Other metadata is not scanned as content; extensions that override the layout or member type are not supported. The checker does not run code, recursively open nested archives, scan binaries, or certify that vendored code is free of malware.

## Approve a design-system upgrade

1. For each new DS tarball, take its digest from the release's `release.json` or compute it with `sha256sum` on the exact tarball being vendored. Verify the downloaded bytes against the release digest when available.
2. Add each new `vendor/egdev/*.tgz` path and digest to `approvedVendorArchives` in a reviewed policy change that lands in `main` before the DS upgrade PR.
3. Bump `TRUSTED_BASELINE` to the full, reviewed commit SHA in `main` that contains the approvals, before relying on them for the upgrade. Change it in both [`.github/workflows/code-safety.yml`](../workflows/code-safety.yml) and [`.github/security-drafts/code-safety.yml`](../security-drafts/code-safety.yml), which must stay byte-identical (`cmp` them). CI loads both the checker and the policy from that immutable commit, not from the target branch.
