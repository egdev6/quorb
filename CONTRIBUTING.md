# Contributing / Contribuir

**English** · [Español](#español)

---

## English

Thanks for taking the time to improve Quorb. Issues and pull requests are welcome, especially new provider integrations.

### Before you start

Quorb currently targets Windows as its main platform; Linux has published `.deb` and `.AppImage` installers since v0.9.1 (see the README Linux notes). For Windows you need Node 22+, Rust with the MSVC toolchain, Microsoft C++ Build Tools and WebView2. See the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

**Linux contributors**: the native port was delivered through issues [#105](https://github.com/egdev6/quorb/issues/105)–#108 and its baseline, support matrix and known limits are documented in [docs/build-linux.md](./docs/build-linux.md). For Linux build and tests, use the included devcontainer (`make up` then `make test`) — it provisions Node 22, Rust stable and the Tauri Linux system dependencies without touching the host. Automatic Linux checks (`.github/workflows/linux-pr-ci.yml`) run `npm ci`, `npm test`, `npm run build` and `cargo test --locked` (in `src-tauri`) on `ubuntu-22.04` for pull requests and pushes to `main`, reporting `Tests and build (Linux)` without making it a required check. The separate manual workflow (`.github/workflows/linux-ci.yml`) runs tests by default via `workflow_dispatch`; selecting `with_bundle: bundle` also builds the decided local formats (`.deb` and `.AppImage`) and verifies them. It does not trigger on tags, pull requests or pushes; CI artifacts stay private to the run; the **Release** workflow builds and attaches the public Linux installers to the shared draft (see [docs/release-linux.md](./docs/release-linux.md)). Passing tests and compilation does not validate the real desktop or Wayland experience. Do not claim support for a distro or compositor that is not marked as measured in [the matrix](./docs/build-linux.md#6-matriz-de-8-entornos-l0b--qué-funciona-y-qué-degrada).

```powershell
git clone https://github.com/egdev6/quorb
cd quorb
npm install
npm run hooks:install   # once per clone: Lefthook pre-push hook (Biome + cargo fmt)
npm run app:dev
```

### Commands

Common development commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Frontend development server |
| `npm run build` | Type-check and build the frontend |
| `npm run typecheck` | TypeScript checks |
| `npm test` | Vitest tests plus the scripts' Node tests |
| `cd src-tauri; cargo test` | Rust tests |
| `npm run check` | Biome lint + format check (CI runs `npx biome ci`) |
| `npm run check:fix` | Apply Biome safe fixes and formatting |
| `npm run lint` / `npm run format` | Biome lint only / write formatting only |
| `npm run hooks:install` | Install the Lefthook `pre-push` hook (once per clone) |
| `node scripts/i18n-inventory.mjs` | Regenerate `docs/i18n-inventory.md` (CI runs it with `--check`); `--sites` prints `path:line \| text` rows |
| `node scripts/preflight.mjs` | Check Windows prerequisites without starting Tauri |
| `npm run app:dev` | Run the desktop app with hot reload after the Windows preflight |
| `npm run app:build` | Build a local (unsigned) installer after the Windows preflight |

On Windows, the preflight reports missing prerequisites with installation links before Tauri starts. It never installs anything or changes `PATH`. On Linux and macOS it exits silently without checking.

### Design system

Read [AGENTS.md](./AGENTS.md) and [ADR 0001](./docs/decisions/0001-adopt-egdev-design-system.md)
before changing UI. Quorb ships the design system (DS); no DS checkout is needed.

#### Migrating a surface

1. **Pick a surface.** Confirm scope and assignment for [#326](https://github.com/egdev6/quorb/issues/326),
   [#327](https://github.com/egdev6/quorb/issues/327), [#328](https://github.com/egdev6/quorb/issues/328)
   or one of the Settings issues [#333](https://github.com/egdev6/quorb/issues/333)–[#338](https://github.com/egdev6/quorb/issues/338)
   (children of [#329](https://github.com/egdev6/quorb/issues/329); start with #333, the shared pieces) via the [ODD flow](#contributing-with-odd).
   Identify its entries in the [allowlist](./src/design-system-allowlist.ts).
2. **Set up and capture the base.** Use Node 24 for the guard. Run `npm ci` and
   `npx playwright install --only-shell chromium` (add `--with-deps` on Linux if system
   libraries are missing). Run `npm run ui:screenshots` on the base to rebuild and capture
   the UI in Spanish and English, without a Tauri build or credentials. Save the PNGs
   outside `screenshots/` before capturing again.
3. **Find the component.** Query `egdev-design-system` in `.mcp.json` or read
   [design/system.md](./design/system.md). Check the vendored `@egdev/ui` `.d.ts`, including
   variants and child props; try composing public pieces before declaring a gap.
4. **Replace the element.** Use `@egdev/ui` and `@egdev/tokens`, preserving behavior and
   accessibility. Delete that occurrence's allowlist entry in the same commit.
5. **Handle a gap.** Keep the existing element. Follow the [Consumer request policy](#design-system-changes):
   search upstream and draft the need, alternatives and acceptance criteria. Publish a request
   or comment only with maintainer approval. With a real upstream issue, update the entry and
   source `// TODO(egdev-design-system#N): …` together; record when to remove them. A raw tag
   still needs its entry without `kind`. Any mitigation must compose DS pieces.
6. **Capture the change.** Rerun `npm run ui:screenshots` with the same browser, OS and fonts.
   Generated PNGs are in `screenshots/<locale>/<view>.png`; dimensions and SHA-256 values
   are in `screenshots/manifest.json`. The PR's **UI screenshots** workflow also provides
   the `ui-screenshots` artifact. Do not commit PNGs.
7. **Verify.** Run `npm run ds:report` for global and per-file adoption, including interactive
   elements (`npm run ds:report -- --json` for JSON), `npm run ds:doctor -- --fail-on-pending`
   (also run in PR CI), and `npm test`. Check browser-dependent behavior in Tauri's WebView2
   on Windows; Chromium captures do not replace it.
8. **Prepare the PR.** In the [PR template](./.github/PULL_REQUEST_TEMPLATE.md), link the surface
   issue and any upstream issues, describe remaining exceptions and their removal conditions,
   attach relevant before/after PNGs for both locales, and include the adoption report and
   check results. Mark WebView2 validation as done, pending or not applicable.

### Lint and formatting (Biome + Lefthook)

TypeScript and JavaScript under `src/`, `scripts/` and `vite.config.ts` are linted and formatted by [Biome](https://biomejs.dev) (`biome.json`); CSS is linted but not formatted, because tests assert literal CSS text. Excluded: the provider logos in `src/assets/logos/` (raw SVGs checked by security tests). CI runs `npx biome ci` in `ci.yml` and `linux-pr-ci.yml`; any lint error or unformatted file fails the check, warnings do not.

After `npm install`, run `npm run hooks:install` once per clone to install the [Lefthook](https://lefthook.dev) `pre-push` hook (`lefthook.yml`; it is not automatic because the repository policy allows no npm lifecycle scripts). The hook runs `npx biome ci` and the Rust format check before every push. If it fails, run `npm run check:fix` (and `cargo fmt` for Rust), commit, and push again. Skipping it with `--no-verify` only moves the failure to CI.

The repository-wide Biome formatting landed as a formatting-only commit listed in `.git-blame-ignore-revs`; run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once so `git blame` skips it. If you had a branch open before that commit, rebase it on `main` and run `npm run check:fix` to resolve formatting conflicts.

### Rust formatting

Rust formatting is checked by CI (`cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check` in `ci.yml` and `linux-pr-ci.yml`). Locally: `cd src-tauri && cargo fmt --all`, then commit the result as a formatting-only commit such as `chore(style): cargo fmt`, so functional changes stay reviewable.

The formatter is deliberately mobile: both workflows install `stable` via `dtolnay/rust-toolchain`, and `stable` is resolved at run time, so a rustfmt update can change formatting without any change in this repository. The format gate catches that on the integrated tree: if CI fails after a `stable` bump, run `cargo fmt --manifest-path src-tauri/Cargo.toml --all` and land the diff as its own formatting-only commit; if a PR is open, coordinate before rebasing on that diff. No `rustfmt.toml`: defaults apply.

`docs/i18n-inventory.md` lists the distinct user-facing texts of each file, sorted and deduplicated, read from the committed `src/` and `src-tauri/src/` trees. It carries no line numbers, so its diff only moves when a text actually changes — not when lines shift (a shift still moves the two tree-hash lines in the header, because the document is anchored to the content-addressed trees). To locate a text in the code, run `node scripts/i18n-inventory.mjs --sites` for `path:line | text` rows on stdout. CI fails when the committed document no longer matches the trees, with the exact command to run; its message distinguishes hashes-only drift (the listed texts still match, refreshing is mechanical) from real text changes (with a merge-ref note when `main` moved): commit your change, then run `node scripts/i18n-inventory.mjs` and commit the regenerated document. If `main` moved meanwhile, update your branch first and regenerate again; never edit the document by hand.

### Contributing with ODD

ODD work follows a maintainer-approved GitHub roadmap: milestones describe outcomes,
issues define accepted work, and the index links the current approved scope.
The official index has not been published/configured yet; ask the maintainer for
its link before choosing ODD work. README ideas are not an approved order.

1. Read the index, issue and current accepted revision. Check dependencies and readiness.
2. Choose open, unassigned work without overlapping PR or claim comments.
   Tasks assigned only to you are resumable, not free work. Check both issues and PR.
3. Communicate a clear start request. The assistant verifies your GitHub identity,
   adds you as assignee and checks the result before implementation. If you do not
   use an assistant, request assignment from the maintainer before starting.
4. If another contributor owns the work or assignment fails, coordinate explicitly.
   Do not remove others or assume reservation: GitHub assignments are not locks.
5. Follow accepted ODD phases and criteria. Propose scope changes for approval;
   changes to existing tasks are recorded as revision comments linked from the index.
6. Recheck scope, ownership and related PR before submitting. Include acceptance
   and real validation evidence in the PR template; merge is a separate decision.

Independent lower-priority work is allowed with a warning; blocked work needs
coordination. Bugs and small tasks without ODD use the usual contribution flow.
Browsing, planning or reviewing a PR does not assign it to you.

#### Optional assistant skill

The portable skill lives in [`.agents/skills/odd-contribute/`](./.agents/skills/odd-contribute/SKILL.md).
In Pi, open the checkout containing it, review/trust the project resources when
requested, then run `/reload` and `/skill:odd-contribute`. A natural-language
request such as “I want to contribute to an ODD issue in Quorb” can also select it.
Explicit invocation is more reliable; other agents can read the same contract.
No global skills are required for contributors. Without an assistant, follow the
steps above; the skill is guidance, not enforcement.

For a UI migration, use [`ds-migrate`](./.agents/skills/ds-migrate/SKILL.md) with the
[surface migration guide](#migrating-a-surface).

Maintainers can use their global `odd-roadmap-plan` and `odd-roadmap-continue`
skills to publish/review the roadmap. After publishing, replace the “not yet
published” status in both language sections with the canonical index link.
Refresh `/skill-registry:refresh` when available after changing project skills.
The `.atl/` skill index/cache is local and ignored by Git; it is not the official roadmap.

### Adding a provider

Each provider is a single Rust file in `src-tauri/src/providers/<name>.rs` that returns a `UsageReport` through `pub async fn fetch(<config>, http) -> UsageReport`. It never returns `Err`: report a failure on the report itself.

1. Create `src-tauri/src/providers/<name>.rs` with `pub async fn fetch(...) -> UsageReport`.
2. Add its configuration in `src-tauri/src/config.rs` and its branch in `providers::fetch_all`.
3. Mirror the fields in `src/lib/types.ts` and add its section in `src/settings/providers/panels.tsx`.

### Pull requests

Run the checks that cover your change before opening a PR: `npm test`, `npm run typecheck` and `cd src-tauri; cargo test`. Keep the change focused on the provider or fix you are contributing.

### Uninstalling and choosing whether to keep data

The **EXE (NSIS)** uninstaller keeps data by default. If you explicitly select
**Delete app data**, the uninstaller closes the app and removes only Quorb's
AppData (`es.egdev.quorb`), managed home (`.quorb`, including additional account
sessions and CLI tools), and known Credential Manager entries. It never reads
credential values or follows configured session-folder paths. Foreign app data,
external Claude/Codex/Gemini sessions, custom folders, signing keys, downloaded
installers and legacy `es.egdev.ai-usage` data are preserved. Filesystem deletion
does not revoke provider-side OAuth access or tokens.

Updates, installer-driven reinstalls (`_?=`), passive/silent uninstall and an
unchecked checkbox preserve data. If cleanup encounters a link/junction,
inaccessible path, locked file or vault error, uninstall stops with an error;
partial cleanup is possible and is not reported as success. Close the app and
retry, or uninstall while keeping data. Only the current Windows user is affected;
this is not an all-users purge. **MSI does not implement this cleanup option** and
still preserves user data. Linux and macOS packaging and cleanup are unchanged.

This behavior applies to EXEs built with this change. Already-installed older
uninstallers cannot be changed retroactively: install a corrected EXE before
expecting its delete-data option to perform full cleanup. Maintainers must test
keep/delete, isolation from foreign app data, update preservation and failure
handling on Windows before delivery, using synthetic account and credential
fixtures. Path checks reject existing links but are not an atomic filesystem
snapshot; do not modify the data directories concurrently with cleanup.

### Releasing (maintainers)

Version bumping uses the existing script:

```powershell
npm run bump 0.2.0
```

That updates `package.json`, `package-lock.json`, `src-tauri/Cargo.toml` and the
`quorb` entry in `src-tauri/Cargo.lock`. Include non-empty release notes in
`docs/releases/v<version>.md` and merge the preparation PR before dispatching.
Do not create a release tag in advance.

Builds:

- `npm run app:build` builds an unsigned local installer and needs no keys.
- `npm run app:release` builds a signed update and needs signing credentials.

**Sensitive operation — code signing.** Signing keys must never be committed or shared. The one-time setup is:

```powershell
npm run setup:signing
```

That script generates the signing key in `%USERPROFILE%\.tauri\quorb.key` (it never overwrites an existing key), writes the public key to `src-tauri/tauri.conf.json` and, if GitHub CLI is authenticated, uploads `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` as repository secrets. Keep a backup of the private key and its password: if they are lost, installed versions will not accept updates signed with a different key.

1. On `main`, run **Actions → [Release](./.github/workflows/release.yml)** with a
   stable `version` (no `v` prefix) and `source_sha` (the full 40-character
   lowercase SHA of the merged release commit). After preflight, Windows,
   macOS and Linux build in parallel. Approve the `macos-signing` environment:
   macOS signs and submits the DMG to Apple once without waiting.
   When Windows succeeds, Release prepares one **draft** with EXE, MSI, their
   `.sig` files and `latest.json`, plus the verified Linux `.deb` and `.AppImage`
   with their `.sha256` files if Linux succeeds. The macOS checkpoint stays in
   the run artifacts, not in the draft.
2. After Apple reports `Accepted`, run **Actions → [macOS notarization resume](./.github/workflows/macos-release-resume.yml)**
   on `main`. Enter `source_run_id` and `source_run_attempt` from the Release
   attempt that produced the checkpoint (attempt `1`, even after reruns), the
   same `version` and `source_sha`, and check `publish`. Approve `macos-signing`
   when prompted for verification and attachment. Resume staples the retained
   DMG and attaches it and its `.sha256` to the same draft. `publish` authorizes
   attachment only, not public release.
3. The owner reviews the draft and all expected installers, signatures and
   checksums, then publishes it. **Do not publish before resume attaches the
   DMG and its checksum: resume rejects an already-published release.** Neither
   workflow publishes the release or pushes a tag.

**If a platform fails:** the Release run summary shows the macOS and Linux job
results. A failure in either does not block the Windows draft. If Linux failed,
keep the draft and [rerun the failed jobs](./docs/release-linux.md#recover-a-linux-failure)
for the same source. If macOS failed after retaining a checkpoint,
[recover the original submission](./docs/build-macos.md#cancelación-ambigüedad-y-expiración)
and resume from that attempt. A rerun cannot resubmit to Apple. If there is no
usable checkpoint or Apple rejects the DMG, keep the draft unpublished and
resolve the cause with the owner before starting a new release candidate.

---

## Español

Gracias por dedicar tiempo a mejorar Quorb. Se aceptan issues y pull requests, especialmente nuevas integraciones de proveedores.

### Antes de empezar

Quorb está dirigido actualmente a Windows como plataforma principal; Linux tiene instaladores `.deb` y `.AppImage` publicados desde v0.9.1 (ver las notas de Linux del README). Para Windows se necesitan Node 22+, Rust con el toolchain MSVC, Microsoft C++ Build Tools y WebView2. Consultad los [requisitos de Tauri](https://v2.tauri.app/start/prerequisites/).

**Contribuidores de Linux**: el port nativo se entregó con las issues [#105](https://github.com/egdev6/quorb/issues/105)–#108 y su baseline, matriz de soporte y límites conocidos están documentados en [docs/build-linux.md](./docs/build-linux.md). Para compilar y testear en Linux, usad el devcontainer incluido (`make up` y luego `make test`) — aprovisiona Node 22, Rust estable y las dependencias de sistema de Tauri sin tocar el host. Las comprobaciones automáticas de Linux (`.github/workflows/linux-pr-ci.yml`) ejecutan `npm ci`, `npm test`, `npm run build` y `cargo test --locked` (en `src-tauri`) sobre `ubuntu-22.04` para pull requests y pushes a `main`, con el check `Tests and build (Linux)` sin convertirlo en obligatorio. El workflow manual separado (`.github/workflows/linux-ci.yml`) ejecuta tests por defecto mediante `workflow_dispatch`; seleccionar `with_bundle: bundle` también compila los formatos locales decididos (`.deb` y `.AppImage`) y los verifica. No se dispara con tags, pull requests ni pushes; los artefactos del CI quedan privados al run; **Release** compila y adjunta los instaladores públicos de Linux al borrador común (ver [docs/release-linux.md](./docs/release-linux.md)). Pasar los tests y compilar no valida la experiencia real de escritorio ni de Wayland. No afirmar soporte de ninguna distro o compositor que no esté marcado como medido en [la matriz](./docs/build-linux.md#6-matriz-de-8-entornos-l0b--qué-funciona-y-qué-degrada).

```powershell
git clone https://github.com/egdev6/quorb
cd quorb
npm install
npm run hooks:install   # una vez por clon: hook pre-push de Lefthook (Biome + cargo fmt)
npm run app:dev
```

### Comandos

Comandos habituales de desarrollo:

| Comando | Función |
| --- | --- |
| `npm run dev` | Servidor de desarrollo del frontend |
| `npm run build` | Comprobar tipos y compilar el frontend |
| `npm run typecheck` | Comprobar TypeScript |
| `npm test` | Tests de Vitest y tests Node de los scripts |
| `cd src-tauri; cargo test` | Tests de Rust |
| `npm run check` | Lint y comprobación de formato con Biome (CI ejecuta `npx biome ci`) |
| `npm run check:fix` | Aplicar los arreglos seguros y el formato de Biome |
| `npm run lint` / `npm run format` | Solo lint de Biome / solo escribir el formato |
| `npm run hooks:install` | Instalar el hook `pre-push` de Lefthook (una vez por clon) |
| `node scripts/preflight.mjs` | Comprobar los requisitos de Windows sin iniciar Tauri |
| `npm run app:dev` | Ejecutar la app de escritorio con hot reload tras comprobar los requisitos de Windows |
| `npm run app:build` | Compilar un instalador local (sin firma) tras comprobar los requisitos de Windows |

En Windows, la comprobación indica qué requisitos faltan y enlaza las instrucciones de instalación antes de iniciar Tauri. No instala nada ni modifica `PATH`. En Linux y macOS termina sin comprobar ni mostrar nada.

### Sistema de diseño

Lee [AGENTS.md](./AGENTS.md) y el [ADR 0001](./docs/decisions/0001-adopt-egdev-design-system.md)
antes de cambiar la interfaz. Quorb incluye el sistema de diseño (DS); no necesitas su checkout.

#### Migrar una superficie

1. **Elige una superficie.** Confirma el alcance y la asignación de [#326](https://github.com/egdev6/quorb/issues/326),
   [#327](https://github.com/egdev6/quorb/issues/327), [#328](https://github.com/egdev6/quorb/issues/328)
   o una de las issues de Ajustes [#333](https://github.com/egdev6/quorb/issues/333)–[#338](https://github.com/egdev6/quorb/issues/338)
   (hijas de [#329](https://github.com/egdev6/quorb/issues/329); empieza por #333, las piezas compartidas) con el [flujo ODD](#contribuir-con-odd).
   Identifica sus entradas en la [lista de excepciones](./src/design-system-allowlist.ts).
2. **Prepara el entorno y captura la base.** Usa Node 24 para el guard. Ejecuta `npm ci` y
   `npx playwright install --only-shell chromium` (añade `--with-deps` en Linux si faltan
   librerías del sistema). Ejecuta `npm run ui:screenshots` sobre la base para recompilar y
   capturar la interfaz en español e inglés, sin compilar Tauri ni usar credenciales. Guarda
   los PNG fuera de `screenshots/` antes de volver a capturar.
3. **Busca el componente.** Consulta `egdev-design-system` en `.mcp.json` o lee
   [design/system.md](./design/system.md). Revisa los `.d.ts` vendorizados de `@egdev/ui`, incluidas
   variantes y props de las piezas hijas; prueba la composición pública antes de declarar un hueco.
4. **Sustituye el elemento.** Usa `@egdev/ui` y `@egdev/tokens`, preservando comportamiento y
   accesibilidad. Borra la entrada de esa ocurrencia en el mismo commit.
5. **Gestiona un hueco.** Conserva el elemento existente. Sigue la [política Consumer request](#design-system-changes):
   busca upstream y redacta la necesidad, alternativas y criterios de aceptación. Publica una
   solicitud o comentario solo con aprobación del mantenedor. Con la issue upstream real,
   actualiza la entrada y el `// TODO(egdev-design-system#N): …` del código juntos; indica cuándo
   retirarlos. Un tag crudo mantiene su entrada sin `kind`. Mitiga solo componiendo piezas del DS.
6. **Captura el cambio.** Repite `npm run ui:screenshots` con el mismo navegador, sistema y fuentes.
   Los PNG generados están en `screenshots/<idioma>/<vista>.png`; sus dimensiones y huellas SHA-256
   están en `screenshots/manifest.json`. El workflow **UI screenshots** de la PR también ofrece
   el artefacto `ui-screenshots`. No subas los PNG al repositorio.
7. **Verifica.** Ejecuta `npm run ds:report` para ver la adopción global y por archivo, incluidos
   los elementos interactivos (`npm run ds:report -- --json` para JSON),
   `npm run ds:doctor -- --fail-on-pending` (también en el CI de las PR) y `npm test`.
   Comprueba en WebView2 de Tauri en Windows lo que dependa del navegador; las capturas en
   Chromium no lo sustituyen.
8. **Prepara la PR.** En la [plantilla de PR](./.github/PULL_REQUEST_TEMPLATE.md), enlaza la issue
   de la superficie y las de upstream, describe las excepciones que quedan y cuándo retirarlas,
   adjunta los PNG relevantes del antes/después en ambos idiomas e incluye el informe de
   adopción y los resultados de los checks. Indica si WebView2 está comprobado, pendiente o no aplica.

### Lint y formato (Biome + Lefthook)

El TypeScript y JavaScript de `src/`, `scripts/` y `vite.config.ts` se analizan y formatean con [Biome](https://biomejs.dev) (`biome.json`); el CSS se analiza pero no se formatea, porque hay tests que comprueban su texto literal. Se excluyen los logos de `src/assets/logos/` (SVG crudos validados por tests de seguridad). CI ejecuta `npx biome ci` en `ci.yml` y `linux-pr-ci.yml`: cualquier error de lint o archivo sin formatear hace fallar el check; los warnings no.

Después de `npm install`, ejecutá una vez por clon `npm run hooks:install` para instalar el hook `pre-push` de [Lefthook](https://lefthook.dev) (`lefthook.yml`; no es automático porque la política del repositorio no admite scripts de ciclo de vida de npm). El hook ejecuta `npx biome ci` y la comprobación de formato de Rust antes de cada push. Si falla, ejecutá `npm run check:fix` (y `cargo fmt` para Rust), commiteá y volvé a hacer push. Saltarlo con `--no-verify` solo traslada el fallo a CI.

El formato de Biome de todo el repositorio entró como commit solo-formato, listado en `.git-blame-ignore-revs`; ejecutá una vez `git config blame.ignoreRevsFile .git-blame-ignore-revs` para que `git blame` lo ignore. Si tenías una rama abierta antes de ese commit, rebaseala sobre `main` y ejecutá `npm run check:fix` para resolver los conflictos de formato.

### Formato de Rust

El formato de Rust se controla en CI (`cargo fmt --manifest-path src-tauri/Cargo.toml --all -- --check` en `ci.yml` y `linux-pr-ci.yml`). Localmente: `cd src-tauri && cargo fmt --all` y commiteá el resultado como commit solo-formato, por ejemplo `chore(style): cargo fmt`, para que los cambios funcionales sigan siendo revisables.

El formatter es deliberadamente móvil: ambos workflows instalan `stable` vía `dtolnay/rust-toolchain`, y `stable` se resuelve en tiempo de ejecución, así que una actualización de rustfmt puede cambiar el formato sin ningún cambio en este repositorio. El gate de formato lo detecta sobre el árbol integrado: si CI falla tras un cambio de `stable`, corré `cargo fmt --manifest-path src-tauri/Cargo.toml --all` y aterrizá ese diff como su propio commit solo-formato; si hay una PR abierta, coordiná antes de rebasar sobre él. Sin `rustfmt.toml`: valen los defaults.

### Contribuir con ODD

El trabajo ODD sigue un roadmap aprobado por el mantenedor en GitHub: los
milestones describen resultados, las issues definen trabajo aceptado y el índice
enlaza el alcance vigente. El índice oficial aún no se ha publicado/configurado;
pide su enlace antes de elegir trabajo ODD. Las ideas del README no son un orden aprobado.

1. Lee el índice, la issue y su revisión aceptada. Comprueba dependencias y preparación.
2. Elige trabajo abierto, sin asignar y sin PR o comentarios de toma solapados.
   Lo asignado solo a ti se puede retomar, pero no está libre. Revisa issues y PR.
3. Comunica claramente que empiezas. El asistente verifica tu identidad de GitHub,
   te añade como assignee y comprueba el resultado antes de implementar. Si no
   usas asistente, solicita la asignación al mantenedor antes de empezar.
4. Si otra persona lo lleva o falla la asignación, coordina explícitamente.
   No retires responsables ni supongas reserva: las asignaciones no son bloqueos.
5. Sigue fases y criterios ODD aceptados. Propón cambios de alcance para aprobación;
   los de tareas existentes quedan como comentarios de revisión enlazados desde el índice.
6. Revisa alcance, responsables y PR relacionadas antes de entregar. Incluye aceptación
   y evidencia real de validación en la plantilla de PR; el merge es otra decisión.

Se permite trabajo independiente de menor prioridad con un aviso; lo bloqueado
requiere coordinación. Los bugs y tareas pequeñas sin ODD siguen el flujo habitual.
Consultar, planificar o revisar una PR no te la asigna.

#### Skill opcional para asistentes

La skill portable vive en [`.agents/skills/odd-contribute/`](./.agents/skills/odd-contribute/SKILL.md).
En Pi, abre el checkout que la contiene, revisa/acepta los recursos del proyecto
cuando lo solicite y ejecuta `/reload` y `/skill:odd-contribute`. También puede
activarse con «quiero contribuir a una issue ODD en Quorb».
El comando explícito es más fiable; otros agentes pueden leer el mismo contrato.
Los colaboradores no necesitan skills globales. Sin asistente, sigue los pasos
anteriores; la skill orienta, no garantiza cumplimiento.

Para migrar la interfaz, usa [`ds-migrate`](./.agents/skills/ds-migrate/SKILL.md) con la
[guía de migración de una superficie](#migrar-una-superficie).

El mantenedor puede usar sus globales `odd-roadmap-plan` y `odd-roadmap-continue`
para publicar/revisar el roadmap. Después de publicarlo, sustituye el estado
«aún no publicado» de ambos idiomas por el enlace canónico del índice.
Refresca `/skill-registry:refresh` cuando esté disponible tras cambiar las skills.
El índice/caché de skills en `.atl/` es local y Git lo ignora; no es el roadmap oficial.

### Añadir un proveedor

Cada proveedor es un solo archivo Rust en `src-tauri/src/providers/<nombre>.rs` que devuelve un `UsageReport` mediante `pub async fn fetch(<config>, http) -> UsageReport`. Nunca devuelve `Err`: el fallo se refleja en el propio informe.

1. Cread `src-tauri/src/providers/<nombre>.rs` con `pub async fn fetch(...) -> UsageReport`.
2. Añadid su configuración en `src-tauri/src/config.rs` y su rama en `providers::fetch_all`.
3. Reflejad los campos en `src/lib/types.ts` y añadid su sección en `src/settings/providers/panels.tsx`.

### Pull requests

Ejecutad las comprobaciones que cubran vuestro cambio antes de abrir una PR: `npm test`, `npm run typecheck` y `cd src-tauri; cargo test`. Mantened el cambio centrado en el proveedor o la corrección que aportáis.

### Desinstalar y elegir si conservar los datos

El desinstalador **EXE (NSIS)** conserva los datos por defecto. Si marcas
explícitamente **Borrar datos de la app**, cierra la app y elimina solo los
AppData de Quorb (`es.egdev.quorb`), su carpeta gestionada (`.quorb`, incluidas
sesiones de cuentas adicionales y herramientas CLI) y sus entradas conocidas del
Administrador de credenciales. No lee valores de credenciales ni sigue rutas de
sesión configuradas. Conserva los datos de otras apps, sesiones externas de
Claude/Codex/Gemini, carpetas personalizadas, claves de firma, instaladores
descargados y datos legacy de `es.egdev.ai-usage`. El borrado local no revoca
tokens ni accesos OAuth remotos.

Las actualizaciones, reinstalaciones del instalador (`_?=`), desinstalaciones
pasivas/silenciosas y la opción sin marcar conservan los datos. Si hay enlaces o
junctions, rutas inaccesibles, archivos bloqueados o errores del almacén de
credenciales, la desinstalación se detiene con un error; puede haber limpieza
parcial y nunca se presenta como éxito. Cierra la app y reintenta, o desinstala
conservando datos. Solo afecta al usuario Windows actual: no purga otros perfiles.
**El MSI no incorpora esta opción de limpieza** y conserva los datos del usuario.
El empaquetado y la limpieza en Linux y macOS no cambian.

Esto se aplica a los EXE compilados con este cambio. No modifica retroactivamente
los desinstaladores antiguos: instala un EXE corregido antes de esperar una
limpieza completa. Antes de entregar, hay que probar en Windows conservar/borrar,
aislamiento de datos ajenos, conservación al actualizar y errores, usando cuentas
y credenciales sintéticas. Las comprobaciones rechazan enlaces existentes, pero
no son una instantánea atómica del sistema de archivos: no modifiques las carpetas
de datos mientras se limpian.

### Publicar (mantenedores)

El cambio de versión usa el script existente:

```powershell
npm run bump 0.2.0
```

Actualiza `package.json`, `package-lock.json`, `src-tauri/Cargo.toml` y la entrada
`quorb` de `src-tauri/Cargo.lock`. Incluye notas no vacías en
`docs/releases/v<version>.md` y fusiona la PR de preparación antes de ejecutar
el workflow. No crees el tag de la release de antemano.

Compilaciones:

- `npm run app:build` compila un instalador local sin firma y no necesita claves.
- `npm run app:release` compila una actualización firmada y necesita credenciales de firma.

**Operación sensible — firma de código.** Las claves de firma nunca deben subirse al repositorio ni compartirse. La preparación (una sola vez) es:

```powershell
npm run setup:signing
```

Ese script genera la clave de firma en `%USERPROFILE%\.tauri\quorb.key` (nunca sobrescribe una clave existente), escribe la clave pública en `src-tauri/tauri.conf.json` y, si GitHub CLI tiene sesión iniciada, sube `TAURI_SIGNING_PRIVATE_KEY` y `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` como secretos del repositorio. Guardad una copia de la clave privada y su contraseña: si se pierden, las versiones instaladas no aceptarán actualizaciones firmadas con otra clave.

1. En `main`, ejecuta **Actions → [Release](./.github/workflows/release.yml)**
   con la `version` estable (sin prefijo `v`) y el `source_sha` (SHA completo de
   40 caracteres hexadecimales en minúscula del commit ya fusionado). Tras el
   preflight, Windows, macOS y Linux compilan en paralelo. Aprueba el entorno
   `macos-signing`: macOS firma y envía el DMG a Apple una sola vez, sin esperar.
   Si Windows termina bien, Release prepara un único **borrador** con el EXE,
   el MSI, sus `.sig` y `latest.json`, más el `.deb` y el `.AppImage` verificados
   con sus `.sha256` si Linux termina bien. El checkpoint de macOS se queda en
   los artefactos del run, no en el borrador.
2. Cuando Apple indique `Accepted`, ejecuta **Actions → [macOS notarization resume](./.github/workflows/macos-release-resume.yml)**
   en `main`. Indica `source_run_id` y `source_run_attempt` del intento de
   Release que produjo el checkpoint (intento `1`, incluso tras reejecuciones),
   la misma `version` y el mismo `source_sha`, y marca `publish`. Aprueba
   `macos-signing` cuando se solicite para verificar y adjuntar los archivos.
   Resume grapa el ticket al DMG retenido y adjunta el DMG y su `.sha256` al
   mismo borrador. `publish` solo autoriza adjuntar archivos, no hacer pública
   la release.
3. El propietario revisa el borrador y todos los instaladores, firmas y sumas
   esperados antes de publicarlo. **No publiques antes de que resume adjunte el
   DMG y su suma: resume rechaza una release ya publicada.** Ninguno de los dos
   workflows publica la release ni sube un tag.

**Si falla una plataforma:** el resumen de Release muestra el resultado de
macOS y Linux. Si falla alguno, se conserva el borrador de Windows. Si falla
Linux, mantén el borrador y [reejecuta los jobs fallidos](./docs/release-linux.md#recover-a-linux-failure)
con la misma fuente. Si macOS falla después de guardar un checkpoint,
[recupera el envío original](./docs/build-macos.md#cancelación-ambigüedad-y-expiración)
y reanuda desde ese intento. Una reejecución no vuelve a enviar el DMG a Apple.
Si no hay un checkpoint válido o Apple rechaza el DMG, deja el borrador sin
publicar y resuelve la causa con el propietario antes de preparar otro candidato.

<!-- egdev:contact:start -->
## Contact

<div align="center">

[![Web](https://img.shields.io/badge/egdev.es-FF0036?style=for-the-badge&logo=googlechrome&logoColor=white)](https://egdev.es)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/egdev6)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:egdev6@gmail.com)

</div>
<!-- egdev:contact:end -->

<!-- egdev-ds:consumer-requests -->
## Design system changes

Do not edit vendored tarballs, `egdev-ds.json` or `@egdev/*` lockfile entries.
Request design system changes with a "Consumer request" issue in `egdev6/egdev-design-system`.
Optional local mitigations use the guard allowlist tied to the DS issue; the maintainer upgrades the DS in a separate PR.
See https://github.com/egdev6/egdev-design-system/blob/main/docs/distribution/consumer-requests.md.
<!-- /egdev-ds:consumer-requests -->
