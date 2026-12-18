# #314 PR2 · T9: el backend vigila los monitores y avisa por evento

> Qué es: el segundo slice de la PR2 de #314. El backend compara una firma de los monitores y emite `monitors-changed` sólo si cambió; el frontend deja de releer cada 15 s y escucha el evento.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre el commit de T23, commit `c3efc60`. Sin push y sin PR; cada commit se pide antes al contributor. El plan completo sigue en `314-pr2-visibility.md`.

## Specs

- **S1** (contributor, S10 de `314-pr2-visibility.md`): «no me gusta que exista el timer»
  - Aceptación: el frontend no relee los monitores por reloj: sin `setInterval` de 15 s en `Widget.tsx`; el backend vigila y avisa por `monitors-changed`.
- **S2** (contributor, L1): «quiero que si hay algún cambio automáticamente se sepa» y «si no hay eventos en el sistema ... el contador se queda pero se está moviendo al backend y solo cuando hay cambios reales el con el evento le notifica al frontend»
  - Aceptación: en Linux la señal de GDK (`monitor-added`, `monitor-removed`) y `ScaleFactorChanged` disparan la revisión al instante; el temporizador de respaldo vive en el backend, cada 5 s, en todas las plataformas.
- **S3** (contributor, L1): «no está constantemente validando el frontend y de pronto disparando un cambio en el frontend cuando realmente no existió el cambio»
  - Aceptación: sin cambio real no hay evento. Un evento repetido no emite dos veces, una lectura fallida no emite ni mueve la línea base, y la primera lectura sólo la registra.
- **S4** (contributor, L1): «tenemos un tope de 1500 líneas máximo ... solo dejando el porqué de los comentarios lo más conciso y preciso»
  - Aceptación: los comentarios dicen sólo el porqué; el slice no pasa de unas 330 líneas con documentos.
- **S5** (contributor, L2): «T9 + reacción del frontend, sin T40, temporizador de 5 s»
  - Aceptación: no entra el cliente del socket de Hyprland (T40); el período es de 5 s.

## Restricciones heredadas (de la PR2 anterior, `quorb/314/pr2-regresiones-plataforma`)

- La firma cubre **todo lo que el frontend consume**: nombre, rectángulo, área de trabajo y factor de escala (`geoOf`, `Widget.tsx`). Con menos, un cambio de barra de tareas o de escala deja la geometría vieja en Windows y macOS.
- `gtk` y `gdk` son dependencias sólo de Linux: todo lo que las use va detrás de `#[cfg(target_os = "linux")]`, o el CI de Windows no compila. Un módulo de tests sin filtro de plataforma compila en todas.
- `tokio` del crate sólo tiene `rt` y `time`: se espera con `tokio::time::sleep`, no hay `tokio::sync`.
- La auditoría nativa de #180 (cada 5 s, sólo Windows) no se toca.

## Fuera de alcance

- T40 (cliente del socket de Hyprland): Hyprland no emite ningún evento de cambio de posición, escala o resolución, y GDK ya cubre altas y bajas. Queda como acelerador opcional.
- T13 y T47 (evidencia en vivo con el HDMI): necesitan el equipo del contributor.
- Lo que el owner pidió resolver con el escritor único (la reconciliación) sigue pendiente, ver `314-pr2-t23-un-escritor.md`.

## Tasks

- T1 | S1-S5 | worker | hecho | c3efc60 — Backend: `monitor_watch.rs` con la firma, la puerta de cambio (primera lectura sólo registra, lectura fallida no emite), `check_and_notify` con lector y emisor inyectables y la tarea de 5 s; disparadores de GDK (sólo Linux) y de `ScaleFactorChanged`; cableado en `lib.rs`.
- T2 | S1, S3 | worker | hecho | c3efc60 — Frontend: `Widget.tsx` escucha `monitors-changed` en vez de `setInterval(…, 15_000)` y mantiene la lectura inicial; tests por comportamiento.
- T3 | S1-S5 | inline | hecho | c3efc60 — Checks, línea `Risk`, verificación independiente, y T9 hecho en el plan (T40 queda pendiente por decisión).
- T4 | — | inline | hecho | c3efc60 — Avisar al contributor y pedir el OK del commit.

## Log

- L1: «listo con lo de un solo escritor ahora vamos con lo con el con lo pesado que es por eventos yo lo pensé así por razones de que me parecía mejor que un contador veo con esperando cambios o sea entender el contador se queda pero quiero que si hay algún cambio automáticamente se sepa no que hasta que después de los 400 milisegundos o hasta después de los 5 segundos o 15 segundos porque pues está ese caso ahora eso de los eventos también ayuda a que se pueda mover los contadores del frontend al backend y así sea el back en el que le notifique al frontend cuando hay un cambio real que quiere decir si no hay eventos en el sistema porque por ejemplo hyperland y algunos de linux si lo tienen si no hay eventos el contador se queda pero se está moviendo al backend y solo cuando hay cambios reales el con el evento le notifica al frontend que está toque un cambio si no entender así no está constantemente validando el frontend y de pronto disparando un cambio en el frontend cuando realmente no existió el cambio por eso fue que lo inventé quisiera que bajo esa idea o esa aclaración de contexto miraras si si es si es viable si era lo que tú tenías pensado y que tanto nos afecta o sea cuán porque esto subió si no estoy mal como 300 y algo de líneas tenemos un tope de 1500 líneas máximo para que no er no nos podemos bajar en comentarios quitando comentarios o sea entender solo dejando el porqué de los comentarios lo más conciso y preciso»
- L2: elección del contributor: «1. T9 + reacción del frontend, sin T40, temporizador de 5 s (recomendada)». Siguen vigentes sus reglas anteriores: sin push, sin PR y los commits se avisan antes.
- L3: investigación de eventos (2026-12-18, Hyprland 0.57.2): el socket de Hyprland tiene `monitoradded/removed` y `configreloaded` pero no hay evento de posición, escala ni resolución; GDK en X11 bajo XWayland depende de RandR de Xwayland (fallos conocidos, no verificado en vivo). Por eso el evento significa «revisá ya» y el temporizador de 5 s es la red de seguridad. El timer de 15 s de `main` ya deduplica con `JSON.stringify` (`Widget.tsx:705-719`): no dispara cambios falsos; su costo es la consulta periódica y hasta 15 s de latencia.
- L4: hallazgos propios durante la revisión. (a) La revisión leía los monitores **antes** de tomar el candado: con el temporizador y GDK a la vez, una lectura vieja podía pisar la base nueva. RED observado (el test fallaba porque la lectura corría con el candado libre), arreglado leyendo bajo el candado. (b) La primera pasada de `start` entraba a la puerta por un camino propio que podía tragarse un cambio real; ahora pasa por `recheck`.
- L5: verificación independiente (`gentle-ai-verify`, ítem 4, sin `cargo` ni procesos en segundo plano): PASS sin bloqueos en S1-S5. Mutaciones del verificador: los 5 tests nuevos del frontend fallan contra el `Widget.tsx` base, y cada mutación puntual (leer antes de suscribir, quitar `disposed`, quitar `unlisten`, quitar el dedup) rompe un solo test. Observaciones y qué se hizo: (1) las revisiones bloqueaban workers async con el candado tomado: pasan a `spawn_blocking`, el patrón del repo [hecho]; (2) comentarios que narraban: recortados a sólo el porqué [hecho]; (3) tests de concurrencia (8 hilos, un solo aviso) y de lista vacía [añadidos]; (4) la comparación es sensible al orden de los monitores y puede dar un aviso de más, que el dedup por JSON del frontend absorbe [sin cambio]; (5) una lista vacía transitoria da dos avisos y el frontend ignora la lista vacía [sin cambio, con test]; (6) **estrechamiento menor**: con `dockMonitor` nulo o no encontrado, `resolveGeo` cae a `currentMonitor()` o `primaryMonitor()`, que dependen de la posición de la ventana y no de la firma; el reloj de 15 s lo reubicaba y ahora sólo lo hace un cambio de monitores o de `dockMonitor`; en Linux lo mitiga T23, porque la reconciliación escribe `dockMonitor` [sin cambio]; (7) no hay un test de concurrencia real de la lectura bajo el candado: lo cubre `check_and_notify_reads_while_holding_the_lock`.
- L6: estado verificado el 2026-12-18, sin commit. `cargo test --lib monitor_watch::` 17/17; suite Rust completa omitiendo `email::` 880 OK (ese módulo falla de forma intermitente en esta máquina y pasa en el CI, confirmado por el contributor); `cargo fmt --check` limpio; `cargo check` sólo con el warning previo `first_from`; `cargo check` y `cargo check --tests` en una copia con los `cfg` de Linux invertidos (equivale a compilar sin `gtk`): 0 errores; `vitest run --dir src` 1392/1392; `tsc --noEmit` limpio; `biome` sin warnings nuevos (40 previos). **Tamaño:** +157/-3 en archivos existentes y 360 líneas nuevas de `monitor_watch.rs` (165 de producción y 195 de tests), más este documento: ~560 líneas, **sobre la estimación de ~330** de S4 (los tests son 333 de ellas; la producción son ~185). Acumulado de la PR2 desde `main`: ~930 de 1500. **Límite declarado:** GDK en vivo, `ScaleFactorChanged` y el caso del HDMI no se ejercitaron (T13 y T47), y GDK bajo XWayland depende del RandR de Xwayland, sin verificar. `Risk: item 4` (concurrencia: un candado global compartido por el temporizador, GDK y `ScaleFactorChanged`; verificador independiente; tests por comportamiento, sin `include_str!`).
- L7: para la descripción de la PR2: el escritor único de `dockMonitor` (T23) va primero, el vigilante por evento (T9) va segundo, y T40 queda fuera por decisión (Hyprland no emite evento de cambio de layout).
