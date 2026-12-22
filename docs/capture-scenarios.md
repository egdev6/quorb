# Quorb capture scenarios

[`escenarios/manifest.json`](../escenarios/manifest.json) declares the capture inputs. Its
`pantallas` IDs are also published as `scenario` capabilities in
[`capabilities.json`](../capabilities.json). The manifest names the startup hook and
the ordered sections exported by [`scripts/ui-screenshots/scenarios.mjs`](../scripts/ui-screenshots/scenarios.mjs).

The browser sections use the production frontend and a synthetic Tauri bridge.
They serve the exported build on loopback, use reproducible sample data, and
block external browser requests. They do not use real accounts, credentials,
provider endpoints, desktop windows, or the native backend. They publish
still screens only; the app's confetti capture is one frozen frame.

- Every [screenshot view](../scripts/ui-screenshots/views.mjs) is available in
  Spanish and English, including the first-run picker and all Settings panels.
- The Spanish contextual scenarios show the four-orb strip and a detail panel,
  the fitted detail before and after opening history, and the Settings menu
  expanded, collapsed, and hovered. They also show the provider form and
  API cards in separate crops and Appearance with the menu collapsed.

## Capture and verify

The manifest declares an install and a production build for an exported source
tree. Its startup hook serves that tree's `dist/`; the capture runner supplies
Chromium and handles the PNGs. For local visual checks, the existing
`npm run ui:screenshots` command still produces the regular two-language
matrix under `screenshots/`, including a manifest of dimensions and hashes.
That generated output is not the capture input.

If you have the v1 validator, set `CAPABILITIES_VALIDATOR` to the path to its
`.mjs` entry point and run from the Quorb root:

```sh
node "$CAPABILITIES_VALIDATOR" validate capabilities.json
node "$CAPABILITIES_VALIDATOR" validate-scenarios escenarios/manifest.json
```

The validator checks structure. `npm test` checks that the published IDs,
viewports and hooks match the harness and that the startup hook serves and
closes correctly. To render all published sections against the real production
frontend with an installed Chromium-compatible browser, also run:

```sh
QUORB_CAPTURE_CHROMIUM=/path/to/chromium node --test scripts/capture-scenarios.test.mjs
```

## Update the contract

Update the manifest and executable sections when a screenshot view changes.
When preparing a new app version, keep the manifest's `version` in sync with
`package.json`. Refresh the capability snapshot from the definitions using the
Git SHA of the app source being built. The SHA identifies the app source, not
the commit that stores the snapshot.

```sh
source_sha=$(git rev-parse --verify HEAD)
node scripts/ui-screenshots/capabilities.mjs "$source_sha" > capabilities.json
```

The generator writes JSON to stdout; it does not install, build or publish
anything. Validate both JSON files after changes.
