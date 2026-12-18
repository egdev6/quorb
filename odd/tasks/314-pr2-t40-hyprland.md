# #314 PR2 · T40: el vigilante de monitores también escucha los eventos de Hyprland

> Qué es: el cuarto slice de la PR2 de #314. El backend se suscribe al socket de eventos de Hyprland y un evento de monitores dispara la revisión que ya hacía el vigilante (T9).
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre los commits de T23, T9 y la reconciliación, commit `81f2338`; sin prueba en vivo (decisión del contributor, ver L6). Sin push y sin PR; cada commit se pide antes al contributor.

## Specs

- **S1** (contributor, L1): «si quiero agregar lo de hiperlán en esta misma rama» y «un soporte por eventos para hiperland sí es lo que en serio se está agregando, o sea no es decirle eso por decirle eso»
  - Aceptación: el backend lee el socket `.socket2.sock` de Hyprland y cada evento de monitores (`monitoradded`, `monitoraddedv2`, `monitorremoved`, `monitorremovedv2`, `configreloaded`) dispara la revisión; sin Hyprland (sin variables de entorno o sin socket) no pasa nada y siguen GDK y el temporizador.
- **S2** (contributor, L1): «propongo trabajar en esta sola y ya con esto cerrar» y «no es necesario eh seguir eh aplazando la ceremonia o agrandando la ceremonia»
  - Aceptación: todo va en esta rama y en esta PR; no se abren ramas nuevas.
- **S3** (contributor, L1 de T9): «tenemos un tope de 1500 líneas máximo ... solo dejando el porqué de los comentarios lo más conciso y preciso»
  - Aceptación: el slice suma unas 170 líneas netas con tests; si no cabe, se recortan tests existentes (los 5 de la firma pasan a uno).
- **S4** (contributor, L1): «lo de la dueña memoria ... él se dará cuenta cuando haga el review»
  - Aceptación: la dueña en memoria (`window_owner`, `owner-changed`) no entra.

## Restricciones (de la investigación del 2026-12-18)

- El socket de Hyprland sólo avisa de monitores que se agregan o quitan y de recargas de la config. **No hay evento de posición, escala ni resolución**: eso sigue cubierto por GDK y el temporizador de 5 s. No se debe decir otra cosa en la PR.
- El evento significa «revisá ya»; la verdad sigue siendo la firma. Un evento repetido o ruidoso no puede dar un aviso falso.
- El socket puede avisar **antes** de que `tao`/GDK actualice su lista (bajo XWayland, el RandR de Xwayland): por eso, tras un evento, la revisión se repite escalonada (al instante, +500 ms y +2 s) y la firma filtra lo repetido.
- `std::os::unix` no existe en Windows: todo el módulo va detrás de `#[cfg(target_os = "linux")]`. `tokio` sólo tiene `rt` y `time` (sin `net`): el socket se lee con `std::os::unix::net::UnixStream` en un hilo.
- Ruta del socket verificada en Hyprland 0.57.2: `$XDG_RUNTIME_DIR/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket2.sock` (acepta conexión).

## Fuera de alcance

- Reconectar el socket si se cierra: si Hyprland termina, la sesión también; quedan GDK y el temporizador.
- Otros compositores (sway, GNOME, KDE): cada uno exigiría su propio mecanismo; la firma ya los cubre con el temporizador.

## Tasks

- T1 | S1, S3 | worker | hecho | 81f2338 — Módulo `hyprland_events.rs` (Linux): ruta del socket, filtro de eventos de monitores, lectura de líneas tolerante a bytes inválidos, hilo; sin Hyprland no hace nada. Tests por comportamiento, también contra un socket Unix de prueba.
- T2 | S1, S3 | worker | hecho | 81f2338 — `monitor_watch.rs`: escalera de reintentos tras un evento de Hyprland, cableado en `start`; los 5 tests de la firma pasan a uno.
- T3 | S1-S4 | inline | hecho | 81f2338 — Checks, línea `Risk`, verificador independiente y T40 hecho en el plan.
- T4 | S1 | contributor | descartada | — — Prueba en vivo con el HDMI: el contributor decidió no hacerla; la PR la declara como no probada.

## Log

- L1: «eh no le veo importancia o necesario eh lo de la dueña memoria él se dará cuenta cuando haga el review pero si quiero agregar lo de hiperlán en esta misma rama y decirle que deber de seguir abriendo ramas eh propongo trabajar en esta sola y ya con esto cerrar eh una mejor arquitectura eh un soporte por eventos para hiperland sí es lo que en serio se está agregando, o sea no es decirle eso por decirle eso, pero sí mi intención es decirle eh buenas como vamos eh yo sé que haya nos ha afectado tres eh PR pero considero que es con esta PR dos alcanzamos a cerrar el ar la rama totalmente teniendo esas ventajas el totalmente teniendo esas ventajas y no es necesario eh seguir eh aplazando la ceremonia o agrandando la ceremonia»
- L2: el asistente propuso una línea de log con el origen de la revisión para la prueba en vivo; se quitó el 2026-12-18 (ver L6).
- L3: verificación independiente (`gentle-ai-verify`, ítems 4 y 6, sin `cargo` ni procesos en segundo plano): PASS sin bloqueos en S1-S4 y en las restricciones. Revisó el filtro exacto de eventos (primer `>>`, datos con `>>`, CRLF), la salida limpia ante EOF o error de lectura, que ningún camino toma el candado en el hilo de UI y la etiqueta de origen de cada llamador. Estimó para un enchufado ~8-12 revisiones en ~2,5 s, serializadas por el candado y con 3-4 hilos del pool bloqueante esperando como máximo. Hallazgos y qué se hizo: (1) la etiqueta de origen del log nombraba la revisión que *vio primero* el cambio, no el evento que lo causó (bajo XWayland, `gdk` casi seguro al enchufar); el log se quitó (L6), y queda la lección: el socket aporta de verdad en `configreloaded`, donde un cambio de posición o escala hecho desde la config llega en ≤2 s en vez de ≤5 s; (2) las esperas de la escalera eran acumulativas (0, 0,5 y 2,5 s): corregido a 0, 0,5 y 2 s; (3) el comentario de cabecera decía que posición y resolución siguen en GDK, y GDK sólo avisa altas y bajas: corregido; (4) pruebas nuevas del primer `>>` y del error de lectura (evita un bucle que gira sin parar sobre un error persistente); (5) sin cambio: `panic = "abort"` en release (patrón ya presente en todo el código), el fallo silencioso al crear el hilo y los títulos de ventana con saltos de línea (peor caso: una revisión de más).
- L4: estado verificado el 2026-12-18, sin commit. `cargo test --lib hyprland_events::` 6/6; `monitor_watch::` 13/13; suite Rust completa omitiendo `email::` 888 OK; `cargo fmt --check` limpio; `cargo check` sólo con el warning previo; `cargo check --tests` con los `cfg` de Linux invertidos: 0 errores y 0 warnings reales. **Tamaño:** ver L6. `Risk: items 4 y 6` (hilo que lee un socket, escalera de reintentos y candado compartido; el comportamiento real del socket de Hyprland no lo cubre ningún test unitario; verificador independiente; tests por comportamiento, sin `include_str!`).
- L5: lo que este soporte NO da en Hyprland, para decirlo igual en la PR: avisa de monitores agregados o quitados y de recargas de la config; no hay evento de posición, escala ni resolución (eso lo ve el temporizador de 5 s y, para la escala, `ScaleFactorChanged`). No hay prueba en vivo con el HDMI ni con un Hyprland real (T4 descartada): el soporte está probado contra un socket Unix local y la PR lo declara.
- L6: el contributor (2026-12-18) fijó dos reglas: los logs sólo van en caminos de error que no se pueden mostrar en la UI, una línea y sólo cuando no hay reintento; y no se commitean logs de prueba. Auditoría de los `print` de la rama: quedan 6, todos de error sin reintento (aviso de monitores que no se pudo emitir, porque la línea base ya avanzó y ese cambio no se reintenta; sin display GDK; señales de GDK que no se pudieron conectar; el hilo de Hyprland que no conecta o termina; el hilo de Hyprland que no se pudo crear, **añadido**, antes fallaba en silencio; y `console.warn` si el frontend no puede suscribirse a `monitors-changed`). Se quitó el log informativo de origen y el `enum Origin` que sólo lo alimentaba (servía a la prueba en vivo que el contributor no hará). No queda `dbg!`, `println!` ni `QUORB-DEBUG`. **Tamaño tras el cambio:** este slice +204/-31 de código (neto 173, en el objetivo de S3); la PR2 completa, implementación más tests +1273/-71 = **1344 de 1500** y ~1520 estilo GitHub con los documentos.
