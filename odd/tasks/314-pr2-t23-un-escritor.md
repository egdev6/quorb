# #314 PR2 · T23: el backend es el único escritor de `dockMonitor`

> Qué es: el primer slice de la PR2 de #314. El frontend deja de escribir `dockMonitor` y sólo propone al soltar la tira; el backend valida y escribe.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor` (sobre `main` 9dded2b), commit `e836128`. Sin push y sin PR; el commit sólo con el OK del contributor. El plan completo de la PR2 sigue en `314-pr2-visibility.md`.

## Specs

- **S1** (owner, #402, 2026-12-14): «La condición es que **la primera tarea de la PR2 deje un solo escritor**, como ya propones, y que la PR2 lo haga explícito en su descripción»
  - Aceptación: ninguna vía del frontend escribe `dockMonitor`: ni `patch_config` ni el guardado completo de la config (`save_config`, que hoy hace `*current = config`).
- **S2** (contributor, S14 de `314-pr2-visibility.md`): «tenemos una sola varible y un camino bi dereccional a esa verdad del backend al frontend y de frontend al backend con caminos claros»
  - Aceptación: el frontend propone (`set_dock_placement`), el backend valida y escribe borde, desplazamiento y pantalla en **una** transacción, y el cambio sale por `config-changed`. Una propuesta inválida se rechaza y no toca la config.
- **S3** (owner, #402, 2026-12-18): «Con un solo escritor debería quedar una única fuente de nombres; conviene comprobarlo con nombres reales.»
  - Aceptación: evidencia con nombres reales. Medido el 2026-12-18 en Hyprland: `hyprctl monitors -j` da `eDP-1` y `HDMI-A-1`; `xrandr --listmonitors` (XWayland) da los mismos dos. Las posiciones sí difieren (el corrimiento de #314), los nombres no.
- **S4** (contributor, L2): «Por el momento quiero que trabajemos son el en t23 por favor luego de eso miro que como trabajamos la siguiente parte... no push no pr y para commits por favor avisarme»
  - Aceptación: no entra la reconciliación ni T9/T40; ni push ni PR; el commit se pide antes de hacerlo.

## Fuera de alcance (decisión pendiente del contributor)

- Owner, #402, 2026-12-18: «**La PR2 tiene que resolverlo**, junto con el escritor único de `dockMonitor`: o la reconciliación no pisa una elección explícita, o la pantalla efectiva se guarda aparte de la elegida.» (`decide_config_reconcile`, `widget_placement.rs:534-557`.) Hoy la reconciliación escribe la pantalla observada **antes** de intentar la corrección: con la pantalla elegida desconectada, la config pasa a la que quedó.
- Del mismo comentario: reintentos con la ventana oculta, un test de comportamiento para la reconciliación y tres menores (comentario de `:825`, dos `watch_gate_expiry`, `write_dock_monitor` sin acotar a Linux).

## Tasks

- T1 | S1 | worker | hecho | e836128 — `WidgetPatch` sin `dock_monitor` y `apply_saved_config`: el guardado completo conserva `dock_monitor`. Pruebas en `config.rs` por efecto.
- T2 | S2 | worker | hecho | e836128 — `DockPlacement` + `apply_dock_placement` (valida; la entrada rechazada deja la config intacta) y el comando `set_dock_placement` registrado.
- T3 | S1, S2 | worker | hecho | e836128 — Frontend: `api.setDockPlacement`, `WidgetPatch` sin `dockMonitor`, y el drop de `Widget.tsx` propone en vez de escribir. `auto-hide.test.ts` adaptado.
- T4 | S3 | inline | hecho | e836128 — Nombres reales comparados (ver S3).
- T5 | S1-S4 | inline | hecho | e836128 — Checks (cargo test, vitest, tsc, biome), línea `Risk`, y T23 pasa a hecho en `314-pr2-visibility.md`.
- T6 | S4 | inline | hecho | e836128 — Avisar al contributor y pedir el OK del commit.

## Log

- L1: «Vale vamos con t23 que es la que me preocupa por que actualemtne en main ahi dos escritores para una variable y eso puede causar mas problemas que soluciones»
- L2: «Por el momento quiero que trabajemos son el en t23 por favor luego de eso miro que como trabajamos la siguiente parte... no push no pr y para commits por favor avisarme»
- L3: se leyó el código de `main` para T23. Dos hallazgos: (1) `save_config` (`lib.rs:498-511`) hace `*current = config` y pisa `dockMonitor` con la foto vieja de Ajustes: un tercer camino de escritura que el frontend puede usar sin saberlo; (2) las ramas viejas `feat/314-pr2{a,b,c}-*` no se pueden reutilizar tal cual (base `9038a4f`, conflictos en 12 archivos; 2b pesa +3151): se reutilizan ideas, no commits.
- L4: verificación independiente (`gentle-ai-verify`, ítem 3): S1, S2 y S4 PASS por lectura de código. La primera pasada no entregó veredicto (lanzó un `cargo` en segundo plano y cerró el turno, y un subagente no recibe ese aviso); se continuó la misma sesión sin procesos en segundo plano. Mutación del verificador: al devolver el drop a `patchConfig`, 16 tests del frontend fallan, incluido el nuevo. Hallazgos: (1) `validate` medía el nombre recortado pero `apply_dock_placement` lo guardaba sin recortar: RED observado (`Some("  HDMI-A-1 ")`), corregido y con test; (2) un `dockMonitor` enviado por `patch_config` o `save_config` se ignora sin error: es el contrato de S1 y los tests lo fijan; (3) `choose_locale` lee, suelta el lock y asigna la config completa (`lib.rs:1438-1450`): ya era así antes de este cambio; (4) `apply_saved_config` sigue tomando `dockEdge` y `dockOffset` de la foto de Ajustes (`withCanonicalLive` acota el riesgo): S1 sólo cubre la pantalla.
- L5: estado verificado el 2026-12-18, sin commit. `cargo test --lib config::` 50/50; suite Rust completa 882 OK omitiendo `email::tests::ambiguous_meters_and_readable_providers_over_http`, inestable por sí mismo (pasó 2 de 3 veces aislado, no usa ningún símbolo tocado; no se probó contra `main`); `cargo fmt --check` limpio; `vitest run --dir src` 1387/1387; `tsc --noEmit` limpio; `biome` sin warnings nuevos (40 previos, ninguno en líneas cambiadas). Tamaño: +329/-36 en código y tests (`config.rs` +266, `lib.rs` +16, `api.ts` +15, `auto-hide.test.ts` +31/-18, `Widget.tsx` +1/-1) más este documento. **Límite declarado:** el orden `validate` → transacción de `set_dock_placement` no se prueba por efecto (el crate no usa `tauri::test`; habilitarlo toca `Cargo.toml`). `Risk: item 3` (`save_config` y la IPC de `patch_config` cambian de semántica en un campo; verificador independiente; tests por comportamiento, sin `include_str!`).
- L6: para la descripción de la PR2 (condición del owner): el escritor único de `dockMonitor` es **lo primero** que hace la PR. Sigue pendiente, por decisión del contributor, lo que el owner pidió resolver "junto con" él (ver "Fuera de alcance").
