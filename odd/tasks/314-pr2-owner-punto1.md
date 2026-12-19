# #314 PR2 · punto 1 del owner: Ajustes no desalinea el acople y ve la verdad del backend

> Qué es: el arreglo del punto 1 del comentario del owner en la PR #403 (2026-12-19): el guardado de Ajustes desalineaba borde y offset con el monitor; Ajustes además no releía la config con `config-changed`.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre `62c724f`. Sin commit, sin push y sin PR: el commit se pide antes al contributor.

## Specs

- **S1** (owner, #403, 2026-12-19, verbatim): «**El guardado de Ajustes desalinea borde y offset con el monitor.** `apply_saved_config` conserva `dock_monitor`, pero toma `dockEdge` y `dockOffset` de la copia de Ajustes. Ajustes no relee la config con `config-changed`, y `withCanonicalLive` solo superpone los campos vivos que guardó él mismo (`settings-dirty.ts:30`, `:78-80`). Por eso, tras soltar la tira, un guardado completo de Ajustes deja el monitor nuevo con el borde y el offset viejos. Antes los tres quedaban viejos juntos y al menos eran coherentes entre sí. Lo reconoces en el documento ODD (T23, L4 punto 4), pero falta en los límites de la descripción. Propuesta: que Ajustes también conserve, o relea, `dockEdge` y `dockOffset`, igual que `dockMonitor`, o que se refresque con `config-changed`.»
  - Aceptación: (a) el guardado completo de Ajustes no escribe el acople de la tira (`dockEdge`, `dockOffset`, `dockMonitor`): lo conserva el backend, como ya conservaba `dockMonitor`; (b) Ajustes relee con `config-changed` y adopta la verdad del backend sin pisar los campos manuales que la persona todavía no guardó; (c) el guardado manual arma su instantánea sobre una lectura fresca del backend, no sobre una foto; (d) el límite queda declarado en los documentos de la PR.
- **S2** (contributor, 2026-12-19, L2-L3): «seleccionado vale por mí me iría a la opción B» y «y no se puede asolapar ambas en muchos casos no se cambian el mismo atributo no ??» — se hacen las dos cosas: la suscripción a `config-changed` (opción B) **y** la conservación del acople en el backend (la propuesta A del owner); la prioridad se resuelve por campo: campos disjuntos ganan los dos, el mismo campo lo gana el último que escribió.
  - Aceptación: las dos piezas conviven; la carrera del guardado contra un arrastre no pierde el acople.
- **S3** (contributor, 2026-12-19, L6): «Listo tienes autorizacion de iniciar solo con el punto 1 del comentario del owner cuando termines me notificas y nos vamos con analsis y comprencion del punto 2»
  - Aceptación: sólo el punto 1; los puntos 2 y 3 y los menores quedan fuera de este slice; sin push, sin PR y el commit se pide antes.

## Límites declarados (para la descripción de la PR)

- El acople de la tira (`dockEdge`, `dockOffset`, `dockMonitor`) ya no lo escribe el guardado completo de Ajustes: sólo el arrastre y la observación del backend. Consecuencia: un patch vivo de `dockEdge`/`dockOffset` que falló ya no se rescata con «Guardar cambios»; la recuperación es el reintento del propio campo vivo.
- Cada cambio externo adoptado mueve `baseline`, y el paso de comprobación de proveedores depende de `saved` (`settings/providers/health.tsx:89`): con el panel de un proveedor abierto, soltar la tira dispara un `api.checkProvider` de ese paso.
- Si la lectura de `getConfig` de un aviso falla, ese aviso se pierde hasta el siguiente `config-changed` (las lecturas viejas en vuelo se descartan igual).
- Un aviso que llega antes de que Ajustes termine de cargar se descarta; la carga inicial lee la config, pero un cambio ocurrido en esa ventana no se ve hasta el próximo aviso.
- Un arrastre de la tira ocurrido entre la lectura fresca del guardado y el IPC del `save_config` sólo queda a salvo por la conservación del acople en el backend; para campos no vivos no hay red en esa ventana.
- Ajustes no tiene selector de pantalla y no muestra `dockMonitor`.

## Tasks

- T1 | S1-S3 | inline | hecho | — documento con specs, tareas y log.
- T2 | S1 | inline | hecho | — `apply_saved_config` conserva el acople completo (borde, offset y pantalla); test `apply_saved_config_keeps_current_dock_placement_and_takes_the_rest` (`config.rs:1157`), RED observado antes del cambio.
- T3 | S1, S2 | inline | hecho | — `applyExternalConfig` en `settings-dirty.ts` (`:94`); 5 tests en `settings-dirty.test.ts` (eco de autosaves → `null`, arrastre, edición manual preservada, vivo confirmado viejo no tapa lo externo, vivo optimista respetado).
- T4 | S1 | inline | hecho | — `createConfigSync` en `settings-config-sync.ts`; 6 tests en `settings-config-sync.test.ts` (aviso, lectura vieja descartada, sin config cargada, eco, desuscripción con lectura en vuelo, desuscripción antes de que resuelva `listen`).
- T5 | S1, S2 | worker | hecho | — `Settings.tsx`: `listen('config-changed')` vía `createConfigSync` con `syncStateRef` (efecto de deps `[]`, ~`:371-389`) y `save()` con lectura fresca del backend + `applyExternalConfig` (~`:421-445`); cuando hubo fusión no se vuelve a superponer `latestLive`.
- T6 | S1-S3 | inline | hecho | — checks: `tsc --noEmit` limpio; `biome check` sin warnings nuevos (los 3 son preexistentes); `vitest run --dir src`; `cargo test --lib config::` 50/50; suite Rust completa omitiendo `email::tests::` 888 OK, 0 fallidos; `cargo fmt --check` limpio.
- T7 | S1, S2 | inline | hecho | — verificación independiente (`gentle-ai-verify`): bloqueante B1 (con cambio externo fusionado se apagaba la superposición del canónico vivo y un vivo confirmado en la cola se perdía) y A1 (`isDirty` contra el baseline viejo ensuciaba el guardado sin ediciones manuales). Arreglo: `liveConfirmedAfter(foto, cola)` puro en `settings-dirty.ts` (sólo superpone los vivos confirmados después de la foto) y `isDirty(merged.baseline, snapshot)`; 4 tests nuevos (uno replica la sonda del verificador). Re-chequeado: vitest 1407/1407, tsc limpio, biome sin warnings nuevos.

## Log

- L1 (owner, #403, 2026-12-19): punto 1 del comentario (verbatim en S1).
- L2 (contributor): «seleccionado vale por mí me iría a la opción B». Pidió antes exploración y análisis del radio de impacto.
- L3 (contributor): «y no se puede asolapar ambas en muchos casos no se cambian el mismo atributo no ??» — decidido el solapamiento de S2; pedido explícito de ejemplos con datos reales de la carrera y de la regla de prioridad.
- L4 (análisis, sin código): la carrera del punto B sola es un guardado manual que lee `cfg` de Ajustes mientras un arrastre acaba de escribir en el backend pero su evento todavía no llegó: quedaba `{dockMonitor: "HDMI-A-1", dockEdge: "bottom", dockOffset: 0.5}` en vez de `{HDMI-A-1, right, 0.25}`. Regla de prioridad acordada: el guardado no tiene voz sobre el acople (lo conserva el backend, propuesta A del owner), el guardado afirma sólo lo que la persona tocó vía lectura fresca, y `config-changed` converge la vista sin pisar el borrador; mismo campo → gana el último que escribió.
- L5 (análisis): el snapshot manual reemplaza `withCanonicalLive` por la fusión contra la lectura fresca cuando hay cambio externo; `withCanonicalLive` queda para el caso sin cambio (la ventana de siempre, para los campos vivos confirmados).
- L6 (contributor): «Listo tienes autorizacion de iniciar solo con el punto 1 del comentario del owner cuando termines me notificas y nos vamos con analsis y comprencion del punto 2».
- L7 (cierre 2026-12-19): tamaño `config.rs` +22/-8 (2 de código, 20 de test), `Settings.tsx` +41/-4, `settings-dirty.ts` +31, `settings-dirty.test.ts` +112/-1, `settings-config-sync.ts` 67 nuevos, `settings-config-sync.test.ts` 156 nuevos, este documento 32. **`Risk: item 3`** (`apply_saved_config` cambia de semántica en dos campos más y la ventana de Ajustes pasa a escuchar y fusionar config: código compartido con el guardado manual y el autosave vivo). Verificación independiente (`gentle-ai-verify`): S1(a), S1(b), S3 PASS; S1(c) y S2 FAIL por B1 y A1, corregidos en T7 y cubiertos por tests; no se corrió una segunda pasada del verificador. La ventana de StrictMode deja una sola suscripción (sonda del verificador).

- L8 (commit): `f5b7b4c`.
