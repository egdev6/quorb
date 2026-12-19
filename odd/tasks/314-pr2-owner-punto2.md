# #314 PR2 · punto 2 del owner: la lectura inicial espera al registro de `monitors-changed`

> Qué es: el arreglo del punto 2 del comentario del owner en la PR #403 (2026-12-19): el efecto de monitores del widget llamaba a `update()` sin esperar a que el `listen('monitors-changed')` terminara, así que un aviso emitido en esa ventana se perdía y `ChangeGate` ya había movido su referencia.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre `62c724f` más el slice del punto 1 sin commitear. Sin commit, sin push y sin PR; el commit se pide antes al contributor.

## Specs

- **S1** (owner, #403, 2026-12-19, verbatim): «**La suscripción a `monitors-changed` no se espera antes de la lectura inicial** (efecto de monitores en `Widget.tsx`). Si el backend emite entre la lectura y el registro del listener, el aviso se pierde, y el backend no vuelve a emitir porque `ChangeGate` ya movió su referencia. El comentario dice que no se pierde ningún evento, pero el test solo comprueba el orden de las llamadas (`invocationCallOrder`), no que el registro haya terminado. Basta con esperar al `listen` antes de llamar a `update()`.»
  - Aceptación: la lectura inicial de monitores arranca recién cuando el registro de `monitors-changed` terminó; si el registro falla, la lectura inicial se hace igual; un aviso que llega entre el registro y la lectura no rompe nada (dedup de `setGeo`); el test lo prueba por efecto con un `listen` pendiente de resolver.
- **S2** (contributor, 2026-12-19, L2): «Vale claro con el finally realmente se tiene cuando la promesa termina aprobado ese cambio»
  - Aceptación: el `update()` inicial va en el `finally` de la promesa del `listen` (corre también si el registro se rechaza), con el guard `alive`.

## Tasks

- T1 | S1, S2 | inline | hecho | — documento con specs, tareas y log.
- T2 | S1, S2 | inline | hecho | — en `auto-hide.test.ts` el test de orden (`invocationCallOrder`) pasa a probar el efecto con un `listen` pendiente (no se lee hasta que resuelve; se lee una vez) más un test de registro rechazado (la lectura se hace igual); RED observado antes del cambio.
- T3 | S1, S2 | inline | hecho | — `Widget.tsx:715-727`: el `update()` inicial va en el `.finally` del registro con guard `alive`; comentario reescrito.
- T4 | S1, S2 | inline | hecho | — `vitest run --dir src` 1408/1408; `tsc --noEmit` limpio; `biome` de los dos archivos con los 40 warnings preexistentes de `auto-hide.test.ts` y ninguno en líneas cambiadas (0 en `Widget.tsx`). Tamaño: `Widget.tsx` +6/-3, `auto-hide.test.ts` +22/-4, este documento 30. `Risk: item 3` (efecto compartido: se re-ejecuta en cada cambio de `dockMonitor`, el camino del arrastre) y 4 (orden de suscripción y lectura).

## Log

- L1 (owner, #403, 2026-12-19): punto 2 del comentario (verbatim en S1).
- L2 (contributor): «Vale claro con el finally realmente se tiene cuando la promesa termina aprobado ese cambio».
- L3 (cierre 2026-12-19): el `finally` cubre el `listen` rechazado (la lectura inicial se hace igual y `update` ya tiene su guard `alive`). Un aviso que llega entre el registro y la lectura del `finally` dispara dos lecturas; es inocuo por la dedup de `setGeo` (`Widget.tsx:712-714`). No se tocó `use-widget-startup.ts:91` (`config-changed` sin esperar, lectura de config en paralelo): es otra ventana, fuera de este punto. Verificación independiente: no pedida para este slice; los tests nuevos prueban el efecto, no el orden de llamadas.

- L3 (commit): `64934a0`.
