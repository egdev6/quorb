# #314 PR2 · ventana de `config-changed` en el arranque del widget

> Qué es: cierra la misma clase de carrera que el punto 2 del owner (registro del `listen` sin esperar antes de la lectura inicial) en `src/lib/use-widget-startup.ts:91`, donde el listener de `config-changed` y la lectura inicial de config salen en paralelo. No lo pidió el owner: se detectó al mapear el punto 2 y el contributor lo autorizó como slice propio.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre `62c724f` más los slices de los puntos 1 y 2 sin commitear. Sin commit, sin push y sin PR.

## Specs

- **S1** (contributor, 2026-12-19, L1): «estoy de acuerdo puedes por favor aplicar la opcion 2 con el retry como lo propones»
  - Aceptación (opción 2: relectura posterior al registro): cuando el registro de `config-changed` resuelve, se relee la config una vez **sin tocar** la lectura inicial ni sus reintentos; la lectura inicial sigue arrancando en el montaje y sigue siendo la única que marca `configFailed`.
  - Aceptación (retry acotado): la relectura —y el aviso de `config-changed`, que comparte el mismo camino— reintenta `api.getConfig()` hasta 3 veces con espera 400/800 ms, cancelable con el `signal` del efecto; al agotar los intentos se traga el error y **no** marca `configFailed`. El resultado tardío se descarta si mientras tanto se aplicó una config más nueva (`generation`).
  - Aceptación (registro fallido): si `listen` se rechaza, la carga inicial sigue funcionando igual; si `listen` resuelve después del cleanup, el `unlisten` se llama igual.
- **S2** (contrato del hook, `use-widget-startup.ts:9-19`): `configFailed` sólo lo marca el fallo definitivo de la cadena de arranque; una config que llega tarde limpia `configFailed`/`configError` (`applyConfig`).

## Límites declarados (para la descripción de la PR)

- Si la relectura y el aviso de `config-changed` agotan sus 3 intentos, el cambio de esa ventana queda sin verse hasta el próximo aviso (o el reintento manual).
- El registro del `listen` (`@tauri-apps/api/event`) no se espera antes de la lectura inicial: la ventana se cubre con la relectura posterior al registro, no con un orden de llamadas.

## Tasks

- T1 | S1 | inline | hecho | — documento con specs, tareas y log.
- T2 | S1 | inline | hecho | — 4 tests nuevos en `use-widget-startup.test.ts` (relectura tras el registro con `listen` pendiente; suscripción rechazada no frena la carga inicial; la relectura reintenta y aplica; un arranque que aplica en medio no descarta una relectura más nueva) y adaptación del test de carrera existente (la relectura consume una lectura más). RED observado para los dos tests de comportamiento.
- T3 | S1, S2 | inline | hecho | — `use-widget-startup.ts`: `REFRESH_RETRY` (3/400/2000), `refresh` compartido con guarda «última relectura emitida gana» (`issued`/`applied`), `listen(...).then` con relectura posterior al registro y `unlisten` diferido, cleanup `controller.abort(); off?.()`.
- T4 | S1, S2 | inline | hecho | — `vitest run --dir src` 1412/1412; `tsc --noEmit` limpio; `biome` sin warnings nuevos (los 5 de `use-widget-startup.test.ts` y 0 en el hook son preexistentes). Tamaño: `use-widget-startup.ts` +38/-13, `use-widget-startup.test.ts` +93/-2, este documento 42. `Risk: item 3` (arranque del widget: todo lo que depende de `configPending`/`configFailed`) y 4 (orden de suscripción y lecturas).

## Log

- L1 (contributor, 2026-12-19): «estoy de acuerdo puedes por favor aplicar la opcion 2 con el retry como lo propones» — después de analizar la opción 2 y el límite de la relectura fallida, se elige la recuperación acotada con `retryWithBackoff` en lugar del `.catch(() => {})` mudo.
- L2 (análisis previo): la opción 1 (esperar el registro antes de arrancar los reintentos) se descartó porque hace depender la carga inicial —la que decide si el widget muestra la tira o queda «config pendiente»— de otra promesa; la opción 2 conserva el camino crítico y cubre la ventana con la relectura (el backend escribe antes de emitir, así que la relectura posterior al registro ve cualquier cambio emitido en la ventana).
- L3 (cierre 2026-12-19): durante la implementación apareció que la guarda por `generation` no sirve para la relectura: el arranque, emitido antes, puede aplicar en medio e invalidar una relectura más nueva (su dato es más viejo, pero la guarda la descartaba igual). Se cambió por un contador por efecto donde gana la última relectura emitida (`issued`/`applied`), con un test que lo fija; el arranque conserva su guarda por `generation` (`startedAt`). El cleanup pasó de `off.then((f) => f())` a `off?.()` con `if (controller.signal.aborted) { unlisten(); return; }` en el `.then` (cubre el StrictMode y el desmontaje con el registro en vuelo).

- L4 (commit): `c254b2f`.
