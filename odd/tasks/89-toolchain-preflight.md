# Issue #89 — feat: comprobar prerequisitos de toolchain antes de app:dev
Rama: `chore/89-toolchain-preflight`; base: `a44b29a` (`origin/main`).
Alcance: preflight local en Windows para `app:dev` y `app:build`.

## Specs

### S1

> Un preflight liviano y sin dependencias (`scripts/preflight.mjs`) enganchado a `app:dev`/`app:build` que verifique en Windows:

### S2

> - Node >= 22

### S3

> - `cargo` y `rustc` resolvibles en PATH (toolchain stable-msvc)

### S4

> - MSVC linker / VS Build Tools presentes

### S5

> - WebView2 runtime disponible

### S6

> Si falta algo: exit non-zero con un mensaje accionable por pieza, con los links de instalación (https://v2.tauri.app/start/prerequisites/ y https://rustup.rs).

### S7

> - Scope: solo detectar y reportar; envolver `app:dev` y `app:build`.
> - Non-goals: auto-instalar Rust/VS Build Tools, modificar el PATH del usuario, cubrir CI (ya instala su propia toolchain) ni detección macOS/Linux (el target actual es Windows).

### S8 — comentario en la issue

> - Tests con `node --test`, el mismo runner que usan los demás scripts, dados de alta en el script `test`.

## Tasks

| ID | Specs | Trabajo | Commit |
| --- | --- | --- | --- |
| T1 | S1–S8 | Registrar las especificaciones ODD de la issue. | `702a4c2` |
| T2 | S1–S8 | Observar RED y GREEN; integrar el preflight y documentar su uso en inglés y español. | `74bf174` |

## Log

L1 — Cuerpo original de [egdev6/quorb#89](https://github.com/egdev6/quorb/issues/89), verbatim:

~~~~markdown
### Pre-flight checks

- [x] Busqué en las issues existentes (estado all) y no encontré duplicados.
- [x] Entiendo que esta propuesta requiere revisión de producto antes de implementarse.

### Problem to solve

Un clon fresco en Windows sin toolchain de Rust hace fallar `npm run app:dev` con un error crudo del CLI de Tauri:

```
failed to run 'cargo metadata' command to get workspace directory:
failed to run command cargo metadata --no-deps --format-version 1: program not found
```

Los prerequisitos están documentados (README.md, README.es.md, CONTRIBUTING.md, todos con link a los prereqs de Tauri), pero nada los verifica antes de correr el comando. El error nunca menciona Rust ni el link de instalación, así que un contribuidor nuevo queda en un dead-end diagnosticando un problema de entorno solo.

### Proposed solution

Un preflight liviano y sin dependencias (`scripts/preflight.mjs`) enganchado a `app:dev`/`app:build` que verifique en Windows:

- Node >= 22
- `cargo` y `rustc` resolvibles en PATH (toolchain stable-msvc)
- MSVC linker / VS Build Tools presentes
- WebView2 runtime disponible

Si falta algo: exit non-zero con un mensaje accionable por pieza, con los links de instalación (https://v2.tauri.app/start/prerequisites/ y https://rustup.rs).

### Affected area

Build or tooling

### Scope and non-goals

- Scope: solo detectar y reportar; envolver `app:dev` y `app:build`.
- Non-goals: auto-instalar Rust/VS Build Tools, modificar el PATH del usuario, cubrir CI (ya instala su propia toolchain) ni detección macOS/Linux (el target actual es Windows).

### Alternatives considered

- Solo docs: ya está documentado en 3 lugares; quien se los salta igual muere en el mismo error críptico.
- Detectar tras el fallo del CLI de Tauri: string-matching frágil contra salida upstream, en vez de verificar los prerequisitos directo.
- `engines` en package.json: npm solo advierte por defecto y no puede expresar cargo/MSVC/WebView2.
~~~~

L2 — Los dos usos de `app:build` en CI están en jobs Linux (`release.yml:313`, `linux-ci.yml:189`); el job Windows usa `app:release` (`release.yml:116`). El alcance Windows del chequeo deja pasar los jobs Linux sin agregar un bypass para CI.

L3 — Verificación (2026-12-26): RED 10 de 13 tests fallando contra la base (el preflight no existía y los comandos no lo llamaban); GREEN `node --test --test-concurrency=2 scripts/preflight.test.mjs` 13/13. `node scripts/preflight.mjs` en Linux: exit 0, sin salida. `biome check` e `i18n-inventory --check` en verde. Pendiente: ejecución nativa en Windows (detección de MSVC sin Developer Prompt y de WebView2 en el registro); los tests simulan `vswhere` y `reg.exe`.
