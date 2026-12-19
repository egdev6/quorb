# #314 PR2 · menores del owner (2, 3 y 4): término en los docs, socket de Hyprland y ruta del test

> Qué es: los tres «menores, si pasas por ahí» del comentario del owner en la PR #403 (2026-12-19): el término «pantalla elegida en Ajustes» en los documentos, la ruta vieja `/tmp/hypr/$SIG/` y la reconexión del socket de `hyprland_events`, y la ruta del test del socket con `TMPDIR` largo.
> Estado: implementado y verificado en `feat/314-pr2-un-escritor`, sobre `62c724f` más los slices de los puntos 1 y 2, la ventana de `config-changed` del arranque y este, sin commitear. Sin commit, sin push y sin PR.

## Specs

- **S1** (owner, #403, 2026-12-19, verbatim): «Los documentos de la reconciliación hablan de «pantalla elegida en Ajustes», pero Ajustes no tiene selector de pantalla: la elección solo llega al soltar la tira por `set_dock_placement`. Conviene corregir el término para no confundir.»
  - Aceptación: la prosa de los documentos de la reconciliación no dice «pantalla elegida en Ajustes»; donde se aclara, se dice que Ajustes no tiene selector de pantalla y que la elección llega al soltar la tira. La cita verbatim del owner en `314-pr2-reconciliacion.md:8` (S1 de ese doc) no se edita: es evidencia textual; se aclara en los límites de ese mismo doc.
- **S2** (owner, #403, 2026-12-19, verbatim): «`hyprland_events` solo busca `$XDG_RUNTIME_DIR/hypr/$SIG/.socket2.sock`, no la ruta antigua `/tmp/hypr/$SIG/` de versiones viejas de Hyprland. Tampoco se reconecta si el socket se cierra. Está declarado, así que puede quedar como límite.»
  - Aceptación (decisión del contributor, L2: implementarlo, no sólo declararlo): `hyprland_events` prueba primero `$XDG_RUNTIME_DIR/hypr/$SIG/.socket2.sock` y, si no existe, la ruta histórica `/tmp/hypr/$SIG/.socket2.sock`; si la conexión se cierra o falla, reintenta cada 5 s; sin firma de Hyprland no hace nada. Tests por efecto con sockets Unix reales.
- **S3** (owner, #403, 2026-12-19, verbatim): «El test del socket usa `temp_dir()/quorb-hypr-<pid>.sock`. Con un `TMPDIR` largo puede pasar el límite de 108 bytes de las rutas de socket.»
  - Aceptación: los tests de socket arman una ruta corta (`q<pid>-<tag>.sock`) y, si el directorio temporal es largo, usan `/tmp`; el test pasa con un `TMPDIR` de 95 bytes.

## Tasks

- T1 | S1-S3 | inline | hecho | — documento con specs, tareas y log.
- T2 | S2 | inline | hecho | — `hyprland_events.rs`: `socket_candidates` (XDG primero, `/tmp/hypr/$SIG` después; sin firma no hay candidatos), `forward_with_retry` con espera de 5 s y seam de parada, `start` con el bucle; tests de candidatos y de reconexión tras cierre del socket (socket Unix real, dos conexiones). RED: error de compilación por las funciones nuevas antes de implementarlas.
- T3 | S3 | inline | hecho | — helper `short_sock` (`q<pid>-<tag>.sock`, cae a `/tmp` si el temporal es largo) en los dos tests de socket. Comprobado con `TMPDIR` de 100 bytes: la ruta vieja falla («AF_UNIX path too long», 123 bytes) y el test pasa con el helper.
- T4 | S1 | inline | hecho | — `314-pr1.2-retries.md:95` corregido («pantalla elegida por la persona…; Ajustes no tiene selector de pantalla») y término aclarado en los límites de `314-pr2-reconciliacion.md` sin tocar la cita del owner.
- T5 | S1-S3 | inline | hecho | — `cargo test --lib hyprland_events::` 7/7; suite Rust completa (skip `email::tests::`) 889 OK; `cargo fmt --check` limpio. Tamaño: `hyprland_events.rs` +127/-23, docs +2/-1 y este documento. `Risk: item 3` (comportamiento compartido del módulo de eventos que dispara la revisión de monitores) y 4 (hilo con bucle de reconexión).

## Log

- L1 (owner, #403, 2026-12-19): los tres menores (verbatim en S1-S3).
- L2 (contributor, 2026-12-19): «siendo en caso para mi entran lo que va de una, mas menor 2, 3 y 4 por que la 3 por que de esa forma realmente tenemos garantizado el soporte a los hyprland events» — el 3 se implementa en código (no queda sólo como límite declarado).
- L3 (contributor, 2026-12-19): «la publicacion por lo tanto la correcion del pr body y los comentario no se hacen todavia... por el momento soolo lo que sea posible hacer local» — la edición del cuerpo de la PR (punto 3, cifras, límites) y los comentarios quedan para el final; este slice es sólo local.
- L4 (cierre 2026-12-19): límite que queda del bucle de reconexión: si el socket desaparece y no vuelve, el hilo reintenta cada 5 s en silencio; y sigue sin haber evento de posición, escala ni resolución (eso lo cubren GDK y el temporizador de 5 s). Verificación independiente: no pedida para este slice.

- L5 (commit): `405cc07`.
