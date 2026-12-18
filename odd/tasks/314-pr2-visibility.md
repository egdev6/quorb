# #314: la tira puede quedar fuera de las pantallas y no se recupera

> Qué es: la regla de visibilidad en píxeles físicos para que la tira y su panel de detalle nunca queden fuera de una pantalla en Linux/XWayland, con la verdad de lo que ve la persona (el compositor, Hyprland como implementación de referencia), eventos en vez de relojes y una puerta de arrastre.
> Estado: la **PR1** de este documento es la regla pura (`src-tauri/src/visibility.rs`) con su aplicación en los dos funnels de colocación (la tira y su panel de detalle) y en el evento `WindowEvent::Moved`, en Linux. La PR2 (el backend como escritor único de la pantalla, la observación de la dueña y la reacción del frontend) sigue pendiente.

## Specs

- **S1** (owner, punto 1 de los seis): «**Causa del desplazamiento.** Con la lectura ya fiable, repite la traza en la disposición que falla y explica el desfase de 4480 px entre la pantalla X11 y el escritorio de Hyprland: si viene del layout de XWayland, de la fuente de monitores (`available_monitors()` frente a lo que ve el compositor) o de nuestra conversión. Indica también si la medición original (`4142 + 2560 = 6702`) y la carrera de arranque se explican por la misma causa.»
  - Respuesta: no es un desfase por monitor: es el **corrimiento global de la pantalla X** (`compositor = X − 4480`), que **se mide en cada comprobación** porque cambia durante la sesión. La medición original `4142 + 2560 = 6702` y la carrera de arranque son otro caso: la disposición anterior, donde X y el compositor coincidían (corrimiento 0).
- **S2** (owner, punto 2): «**Regla de visibilidad.** Función pura en píxeles físicos: dado el rect pedido y los monitores conectados, visible o rect corregido. Con pruebas de origen distinto de cero, coordenadas negativas, DPI mixto y desconexión de monitores, aplicada en el funnel de colocación y sin tocar el gate de #180.»
  - Respuesta: `src-tauri/src/visibility.rs`, sin SO, sin frames y sin GDK; aplicada en los dos funnels (`widget_placement::place` y el del detalle) y en el evento de movimiento. El gate de #180 (la auditoría nativa del frontend) queda **intacto**.
- **S3** (owner, punto 3): «**Monitor de respaldo.** Propuesta de a qué monitor se recoloca la tira cuando queda fuera, coherente con el criterio de #113 (un monitor explícito disponible se respeta).»
  - Respuesta: el respaldo **no es un monitor fijo**: es la **pantalla alcanzable**, la que trasladada al marco del sistema con el corrimiento medido cae dentro de una pantalla del sistema. Sin alcanzables, **no se mueve nada** (inventar un destino es peor que dejar la ventana donde está).
- **S4** (owner, punto 4): «**Relanzar.** Si el bloque de instancia única (`lib.rs`, `show()` + `set_focus()`) debe volver a colocar la ventana.»
  - Respuesta: **sí**, y por el mismo camino: la colocación que la app ya dispara (no un camino nuevo). Pedir → (si esa pantalla no es alcanzable) corregir → el frontend recoloca → el siguiente arranque pide la pantalla correcta → nada que corregir.
- **S5** (owner, punto 5): «**Panel de detalle.** Si la recuperación se aplica también al detalle o solo a la tira.»
  - Respuesta: **entra**, con la **misma regla** y el mismo funnel (`detail_placement`), sin copia de la regla. El panel sale en la **pantalla de la tira**: es de la tira, así que no puede aparecer donde la persona no está mirando.
- **S6** (owner, punto 6): «**Alcance de plataformas.** Linux (X11/XWayland y Wayland nativo); macOS fuera salvo evidencia.»
  - Respuesta: X11/XWayland validado en vivo. Wayland nativo: sin read-back no hay posición real que leer → la regla **no decide y no mueve nada** (la colocación la tiene el compositor); el camino de la recuperación tampoco decide ahí, porque `window.move_` no mueve la ventana en Wayland nativo (decidir ahí sería un rechazo sin fin). Windows y macOS: el camino de #314 es de Linux (`#[cfg(target_os = "linux")]`), con un stub que no mueve nada. La auditoría de #180 no se toca.
- **S7** (contributor): la regla debe ser **una sola forma para todas las plataformas**: un proveedor de monitores y una regla, sin catálogo de comandos por compositor.
  - Aceptación: lo que cambia entre sistemas es **de dónde salen los números**, nunca la cuenta; `visibility.rs` no menciona SO, GDK ni frames.
- **S8** (contributor): la recuperación aplica **también al panel de detalle** (el detalle tiene su propio ciclo de colocación y el mismo defecto).
  - Aceptación: los dos lectores invocan el mismo helper, como se hizo con `rooted_origin` en la PR1.
- **S9** (contributor): **macOS queda fuera de alcance** pero el flujo se deja preparado para conectarlo, sin dejar un `TODO` ni una rama de plataforma dentro de la regla.
  - Aceptación: `grep -n "TODO" src-tauri/src/visibility.rs` no devuelve nada y no hay `cfg` de plataforma dentro de la regla.
- **S10** (contributor): «la C me gusta porque dejamos como responsable al backend más no el frontend» y «no me gusta que exista el timer».
  - Aceptación: el frontend **no interroga el sistema**: no hay `setInterval` para releer monitores; el backend vigila y avisa por evento (`monitors-changed` y `owner-changed`).
- **S11** (contributor, la spec del arrastre): «Durante el arrastre la app no corrige nada: no recorta, no re-ancla, no pelea. La persona manda.» / «Al soltar: la tira se pega al borde más cercano... y la config se actualiza con ese borde, ese offset y el monitor donde quedó».
  - Aceptación: con la persona arrastrando, el backend no mueve nada; la puerta la arma el frontend (`set_drag_active`) y **no puede quedar armada** (si lo hiciera, la regla quedaría muerta para el resto de la sesión).
- **S12** (contributor): «a» — la corrección **se persiste**: si el config dice una pantalla que no es la dueña real, se corrige.
  - Aceptación: la escritura va por `crate::update_config` (transacción atómica, nunca el archivo a mano) y emite `config-changed`; sólo para la ventana de la tira.
- **S13** (contributor): «la B no se puede porque la estás enfocando a lo Hyprland».
  - Aceptación: el compositor entra como una **capacidad** (`trait CompositorFrame`), Hyprland es la implementación de referencia (`hyprctl monitors -j`, `hyprctl clients -j`) y `Unavailable` es la degradación (donde no hay compositor, la regla decide en el marco del sistema). La detección es **por capacidad**, no por nombre de compositor.
- **S14** (contributor; **no es un requisito del owner**): una sola verdad y un solo escritor. Verbatim: «tenemos una sola varible y un camino bi dereccional a esa verdad del backend al frontend y de frontend al backend con caminos claros». Y sobre qué guarda el config cuando la persona suelta donde no cabe: «lo correcto es b» — el config dice **dónde terminó la barra**, no lo que la persona pidió.
  - Modelo: el frontend **propone** (al soltar el arrastre), el backend **decide y escribe**, y todo cambio sale por `config-changed`. El frontend **no escribe** `dockMonitor` y **no tiene** variable propia de dueña.
  - En el **drop no se observa nada**: se escribe la propuesta de la persona, sin corroborar («considero que hay deberia no validar eso hasta qeu se suelta»). La observación conserva su papel en la **reconciliación posterior** (camino `Moved`, con la puerta ya abajo y la ventana asentada).
  - Capacidad, no plataforma: donde el backend puede observar la ventana **su observación manda** sobre la propuesta; donde no puede **acepta la propuesta**. Es el mismo camino con distinta fuente de verdad, no dos modelos.
- **S15** (owner, ronda 3, antes del merge): «**Evidencia en vivo después del arreglo.** No hay ningún comentario con log o grabación posterior a la segunda ronda. En tu Hyprland, con el código de esta PR: la tira y el detalle fuera de pantalla vuelven a una pantalla alcanzable, y un arrastre del compositor no llena el log. Un fragmento de log o una grabación corta en un comentario basta.»
  - Aceptación: un comentario en la PR #363 con el fragmento de log de la corrección aplicada (de dónde estaba → a dónde quedó → en qué pantalla) y la evidencia de que un arrastre del compositor no genera rechazos.
- **S16** (owner, ronda 3, antes del merge): «**La secuencia del front se reinicia y la del backend no.** `dragGate.seq` empieza en 0 cada vez que se carga el módulo (`src/Widget.tsx`), pero `DragGate.seq` del backend es estático para todo el proceso, y `set_dragging` descarta `seq < gate.seq`. Tras recargar el webview, el backend ignora todos los mensajes de la puerta hasta que el contador del front lo alcance: la puerta no se arma y vuelve la pelea durante el arrastre. Usa un valor que solo crezca (por ejemplo `performance.timeOrigin + performance.now()`) o reinicia la secuencia del backend cuando el front arranca, con su prueba.»
  - Aceptación: el número que manda el front **sólo crece** dentro y entre recargas del webview (o el backend se reinicia cuando el front arranca), y hay una prueba que lo cubre.
  - Respuesta: el **backend dice la semilla** y el front la pide al montar (`drag_session_seq` → `mint_drag_seq()`): la semilla es `max(now_in_ms, gate.seq + 1)`, así que **nunca baja** (ni aunque el reloj del sistema salte hacia atrás) y el front sigue contando por encima de lo que el backend ya aplicó. El front se guarda **el máximo** de las semillas y su número sale de `max(anterior + 1, base)`: dentro de una sesión los números suben de a uno (el orden de D14 queda intacto) y la base los pone por encima de lo aplicado. La red del front es el reloj del sistema (`Date.now() + 1000`): si el pedido al backend falla, el front igual manda números válidos. La regla del backend **no cambia**: `seq < gate.seq` se descarta, si es mayor se ajusta.
- **S17** (owner, ronda 3, antes del merge): «**La caducidad de los 10 s no reintenta.** Cuando `dragging()` encuentra el plazo vencido, solo lo limpia; no llama a `retry_watched_windows`. Es justo el caso del desarme perdido, y la ventana que quedó fuera sigue necesitando un `Moved` nuevo. Al detectar la caducidad, programa el reintento (fuera del lock).»
  - Aceptación: al expirar el plazo, cada ventana vigilada programa su intento; la prueba lo comprueba por efecto (un intento programado), no leyendo el texto.
- **S18** (owner, ronda 3, **recomendado**, no bloqueante): «**Reintentos sin tope:** rechazo → reintento a los 2 s → rechazo… indefinidamente mientras el gestor no conceda. No inunda el log, pero conviene un máximo por episodio o un retroceso creciente.» / «**Limpieza al cerrar la ventana:** `MoveWatch` guarda el handle y la entrada no se borra nunca. Quítala en `WindowEvent::Destroyed`.» / «**Pruebas por comportamiento:** `el_intento_consulta_la_puerta_antes_de_corregir` y las nuevas comprobaciones de `los_cables_de_la_regla_estan_puestos` leen el texto del código (`include_str!`). Mejor probar el efecto: con la puerta armada, `attempt_correction` no mueve nada.»
  - Aceptación: un máximo por episodio o un retroceso creciente; la entrada de la ventana vigilada se borra al destruirse la ventana; los cables se prueban por efecto y no por texto.
  - Respuesta: el enfriamiento **crece** con los rechazos del episodio (2 s → 4 s → 8 s → 16 s → 30 s, con tope) y **no se abandona** el reintento: si el gestor concede más tarde, la ventana vuelve; el aviso sigue siendo uno por episodio. La ventana destruida se olvida (`WindowEvent::Destroyed` → `forget_window`), así que su entrada y su handle no quedan para siempre. La guarda del intento y el camino del movimiento se prueban **por efecto** (`puede_actuar` es una decisión de valores; el camino con datos planos deja un intento programado). Los cables que no se pueden observar sin una app de Tauri real (el handler del `Moved` y el registro en el `invoke_handler`) siguen siendo estructurales, y el test dice por qué; **otros cables se comprueban todavía leyendo el texto** (el `place` de la tira y del detalle, el `schedule_retry`, el `attempt_correction` y el `recover_after_move`): son observables por efecto, pero pasarlos a efecto es trabajo pendiente.
- **S19** (owner, punto 1 de los cambios del 2026-12-04): «**No reescribir la elección de la persona en el config.**… La regla corrige **la posición de la ventana en tiempo de ejecución**; el config solo cambia cuando la persona arrastra o elige otra pantalla.»
  - Aceptación: la recuperación devuelve la ventana a la **pantalla dueña** (la que contiene la posición observada), no al monitor del config; el config queda sólo como respaldo cuando no hay observación del compositor.
- **S20** (owner, punto 2 de los cambios del 2026-12-04): «…la regla tiene que asumir corrimiento 0 y comportarse como hoy, y eso debe tener su prueba.»
  - Aceptación: sin compositor, la decisión se toma en el marco del sistema con el monitor elegido (como hoy), con su prueba.
- **S21** (contributor, de la revisión interna): una lectura fallida («no pude leer») **no** dice que la ventana esté en el vacío: se conserva la observación anterior.
  - Aceptación: tras una lectura fallida, la vigilancia sigue sabiendo dónde está la ventana y el plazo no se reinicia.
- **S22** (contributor, de la revisión interna): el intento **se reprograma solo**: la cadena no depende de que pase un evento externo.
  - Aceptación: un intento que no puede actuar (enfriamiento, ventana moviéndose, lectura fallida) deja el siguiente programado; y si hay un intento más reciente, ése manda y no hay dos cadenas.

- **S23** (owner, ronda 4, bloqueante): «**`hyprctl` puede colgar la colocación.** `src-tauri/src/compositor.rs:163` lo ejecuta con `std::process::Command::output()`, sin límite de tiempo, en un camino que llega a `place()` de la tira, al detalle y a cada `Moved`. Si `hyprctl` no responde, la colocación se queda colgada con él. Usa el patrón que ya tiene el repo: `spawn_blocking` y una sonda con límite (`wm_compat.rs:843-873`, `providers/claude.rs:78`). Si no contesta a tiempo, se comporta como «sin compositor».»
  - Aceptación: cada consulta al compositor tiene un límite de tiempo y corre fuera de los workers async; vencido el límite, la regla decide como sin compositor.
- **S24** (owner, ronda 4, bloqueante): «**Tamaño.** Para PR1 aceptamos unas +916 líneas de producción y ahora son **+2379** (más +2708 de tests).» / «Comentarios: deja el *porqué* imprescindible y saca el resto al documento ODD.» / «Si `MoveWatch` (reintentos y backoff) no es imprescindible para que la regla funcione en PR1, sepáralo en su propia PR, encadenada a esta.» / «Objetivo orientativo: volver a la cifra acordada para producción. Si crees que no se puede, cuéntame qué no se puede quitar y por qué antes de recortar.»
  - Aceptación: los comentarios de producción dicen sólo el porqué; los reintentos y el retroceso salen a la PR 1.2; la PR dice qué queda por encima de la cifra y por qué.
- **S25** (owner, ronda 4, mejora): «**Identificadores en inglés en Rust** (`monitor_elegido`, `contain_elegido`, `Destino`, `Recuperacion`, `Paso`, `la_regla_manda_en`, `registra_movimiento`, `no_supo`…): el resto del crate está en inglés, como pedí para `Widget.tsx`. Los comentarios pueden seguir en español.»
- **S26** (owner, ronda 4, mejora): «**Efectos laterales en funciones de decisión:** `dragging()` limpia el plazo y lanza `retry_watched_windows()`, y lo llaman `decide_visible_bounds` y `decide_despues_del_movimiento`. Separa la consulta del efecto, para que las funciones `decide_*` sean puras.»
- **S27** (owner, ronda 4, mejora): «**Código muerto:** `compositor::window_owner` con `#[allow(dead_code)]`, y `decide_after_move`, que solo existe para tests. Quítalos o úsalos.»
- **S28** (owner, ronda 4, mejora): «**Evidencia:** el log muestra solo la tira (x 2343 → 1772). Añade el detalle recuperado y que el arrastre con el compositor ya no inunda el log (punto 1 de la ronda 3).» / «**DPI mixto con Hyprland:** el JSON de `hyprctl` puede mezclar coordenadas lógicas y tamaños físicos, y `window_position` compara el `size` del cliente con el read-back físico. Si no lo has probado en vivo con escalas distintas, decláralo en la PR.»

## Decisiones

- **D1**: la regla es una función pura de números, sin SO, sin frames y sin GDK (`src-tauri/src/visibility.rs`). El proveedor de monitores y la traducción de marcos viven afuera: lo que cambia entre sistemas es de dónde salen los números, nunca la cuenta.
- **D2**: la regla toma **un** monitor —el que la persona eligió— y recorta dentro de él; no necesita la lista completa (#113: un monitor explícito disponible se respeta, y el anclaje decide contra qué borde se pega la ventana).
- **D3**: sin monitores conocidos la regla devuelve `NoMonitor` y **no se mueve nada**: inventar un destino es peor que dejar la ventana donde estaba.
- **D4**: el detalle entra (S8) pero **no** con una copia de la regla: el helper es compartido y lo invocan los dos lectores (`widget_placement` y `detail_placement`).
- **D5**: la puerta del arrastre es un **plazo**, no una bandera: el backend la caduca a los 10 s si el front deja de renovarla, y el front la renueva cada 3 s mientras dura el gesto. Sin caducidad, un desarme perdido dejaba la regla sin corregir hasta el siguiente gesto; sin renovación, un arrastre largo perdería la puerta a mitad y el backend corregiría la ventana con la persona arrastrándola.
- **D6**: la corrección **se difiere**: sólo se intenta cuando la ventana lleva quieta 400 ms (`MOVE_STILL_FOR`). Mientras la persona la mueve —el grip de la app, el arrastre nativo del compositor o un movimiento con el teclado— el gestor de ventanas tiene su propio agarre e ignora nuestra posición, así que corregir ahí no sólo no sirve: se repite el rechazo. La ventana que quedó fuera y se queda quieta **sí** se corrige, un momento después; el camino de arranque (`place()`) no se difiere.
- **D7**: tras una corrección rechazada hay un enfriamiento de 2 s (`MOVE_COOLDOWN`) antes de volver a intentarlo: un rechazo significa que otro tiene el control de la ventana.
- **D8**: con el marco del compositor delante pero nuestra ventana **no** en él, no se mueve nada: «no está en el compositor» no es «está en el vacío», y sin compositor la regla sigue decidiendo en el marco del sistema.
- **D9**: el aviso de fallo se emite **una vez por episodio** de corrección, no en cada intento: el motivo se dice una vez.
- **D10**: la puerta se desarma en los **dos caminos que terminaban el arrastre sin desarmarla**: el fallback del modo compositor (`pointermove` con `buttons === 0`) y el `catch` de `startDragging()`. Sin eso el front seguía renovando cada 3 s y la regla quedaba muda hasta el siguiente clic o el `blur`.
- **D11**: un rechazo y un desarme **programan un intento nuevo por ventana vigilada** — al terminar el enfriamiento y en el acto del desarme, respectivamente. Antes, la ventana fuera de las pantallas sólo se reintentaba si volvía a moverse, y una ventana que no se ve cuesta de mover.
- **D12**: el intento de corrección **consulta la puerta antes de corregir**: agarrar el grip dentro de los 400 ms de espera ya no produce una corrección en mitad del arrastre.
- **D13**: `MoveWatch` lleva un **número de intento por ventana**: si dos `Moved` en la misma posición lanzan dos tareas, sólo actúa la más reciente, y una lectura que llega desordenada respecto de la del intento más nuevo se descarta.
- **D14**: `set_drag_active` lleva **número de secuencia** y el backend descarta los avisos con una secuencia más vieja que la última aplicada: una renovación ya en vuelo no puede rearmar la puerta después de un desarme.

- **D15**: el destino de la **recuperación** es la **pantalla dueña** (la que contiene la posición observada por el compositor); el monitor que la persona eligió es sólo el respaldo cuando no hay observación. La **colocación** sigue respetando la elección del config: son dos caminos con distinta fuente de verdad, no dos modelos.
- **D16**: una lectura fallida («no pude leer») **no dice nada**: se conserva la observación anterior. Un `None` no es «está en el vacío» (una ventana fuera de pantalla sigue siendo visible para el gestor y se lee bien).
- **D17**: el intento **se reprograma solo** cuando no puede actuar (al final del enfriamiento, a los 400 ms si la ventana se mueve, a los 2 s si no se pudo leer); si hay un intento más reciente, ése manda. Y una lectura fallida **no** cierra el episodio: lo reprograma.
- **D18**: la regla es de la **tira y de su panel de detalle**: las demás ventanas no se leen, no se vigilan y no se corrigen (Ajustes es una ventana normal, y el ciclo de corrección fija el tamaño).
- **D19**: «no lo puedo decidir» **no** es «está donde debe»: si el compositor no lista nuestra ventana (lo que pasa durante un arrastre del compositor), el episodio queda abierto y el intento se reprograma. No se cae al marco del sistema como respaldo: durante un arrastre el corrimiento no es 0.
- **D20**: una ventana movida **sólo durante el gesto** se registra en la vigilancia (sin anotar la posición): el desarme y la caducidad del plazo la encuentran.
- **D21**: el reintento por «no supe»: si la ventana **no está visible** el ciclo **para** (una ventana oculta no está fuera de pantalla; al volver a estar visible, el recálculo lo pide la colocación); si está visible pero no se pudo decidir, se reintenta con el retroceso creciente y con un **tope por episodio** (6 intentos). Ese tope es de la cadena de «no supe»: la de rechazos no se abandona, y los dos contadores son independientes.
- **D22**: en el **vacío**, el destino es el monitor elegido si es alcanzable y, si no, el de más solape con un desempate estable por nombre: el destino no puede depender del orden de la lista del compositor (que es el orden crudo del proveedor).
- **D23** (S23): cada consulta a `hyprctl` pasa por `cli_process::run_inherited_env` con 750 ms (el mismo límite que las sondas de bandeja) y la observación del compositor se lee en `spawn_blocking`. Vencido el límite o fallida la consulta, el marco es `Unavailable`.
  - El marco del compositor existe sólo si **las dos** consultas (`monitors` y `clients`) responden: a medias es «sin compositor», no «el compositor no lista nuestra ventana» (S23, D8/D19).
- **D24** (S24): en PR1 la corrección por movimiento es **un intento diferido**: cada `Moved` (y el desarme de la puerta) programa un intento a `MOVE_STILL_FOR`; sólo el más reciente actúa, así que actúa cuando la ventana lleva quieta ese tiempo, y antes de corregir mira la puerta. Un rechazo se avisa una vez por episodio y **no** se reintenta: lo reintenta el siguiente `Moved` o el siguiente desarme. Pasan a la **PR 1.2** (encadenada a esta): el enfriamiento y su crecimiento, el reintento tras un rechazo, el reintento al caducar la puerta, la cadena de «no supe» con su tope y el intento que se reprograma solo (S17, S18 en su parte de reintentos, S21, S22; D7 en su parte de enfriamiento, D17, D21).
- **D25** (S26): `dragging()` es una consulta pura (no limpia el plazo ni programa nada); la puerta la miran los caminos async que van a mover la ventana, y las funciones `decide_*` reciben sólo valores.
- **D26** (S27): `window_owner` sale (vuelve con PR2, T40) y la decisión de la recuperación de tres estados es la que usan a la vez la producción y las pruebas.

Límites conocidos (después de D15-D18 y D24, que cerraron los de las rondas anteriores):

- Un rechazo **no** se reintenta: se avisa **una vez** por episodio y lo reintentan el siguiente `Moved` o el siguiente desarme. El enfriamiento que crece con los rechazos (2 s → 4 s → 8 s → 16 s → 30 s, con tope) y el reintento tras un rechazo son de la **PR 1.2** (D24).
- La caducidad del TTL **no** programa reintento: la puerta vencida es una puerta desarmada y `dragging()` es una consulta pura. El reintento por caducidad es de la **PR 1.2** (S17, D24).
- No hay cadena que se reprograme sola: cada `Moved` y cada desarme programan **un** intento diferido (`MOVE_STILL_FOR`) y sólo el más reciente actúa. La cadena de «no supe» con su tope y el reintento tras una lectura fallida son de la **PR 1.2** (D17, D21, D24).
- Con observación del compositor pero **sin pantalla alcanzable**, no se mueve nada (S3): no hay destino. Sin observación, el destino es el monitor elegido (el respaldo).
- La ventana se identifica en el compositor por **clase y tamaño exactos**: con escala ≠ 1 el camino del compositor puede no encontrar la ventana (queda sin medir).
- Con un arrastre **del compositor**, el **config no se actualiza**: la persona movió la tira y el config sigue diciendo la pantalla anterior. La tira vuelve a la **pantalla dueña** (donde el compositor la soltó) y su **panel de detalle se queda en la del config**: la tira y su panel quedan en pantallas distintas hasta que PR2 lo reconcilie (el backend como único escritor de `dockMonitor`). Es el único hueco conocido que queda entre la persona y la app después de esta PR. — **Cerrado en parte por la PR 1.2** (T11 y T41): el backend observa la pantalla dueña y **escribe** el `dockMonitor` que le corresponde (transacción atómica + `config-changed`), así que el panel va con la tira. **Lo que sigue abierto**: la observación sólo existe en el camino del compositor (sin compositor, o en Wayland nativo, no hay dueña que seguir), la observación permanente y el backend que vigila las pantallas siguen siendo T9/T40 de PR2, y el frontend sigue sondeando la config (la escritura del backend llega al momento por `config-changed`, pero el sondeo no desaparece).

## Mecanismo (medido)

Máquina: Hyprland, eDP-1 1920×1080 + HDMI-A-1 2560×1080, app con `GDK_BACKEND=x11` (XWayland).

Los dos marcos, con la misma API (GDK 0.18.2) en la misma sesión:

| | marco del SISTEMA (X) | marco del COMPOSITOR (lo que ve la persona) |
|---|---|---|
| eDP-1 | 0..1920 | 0..1920 (coinciden) |
| HDMI-A-1 | 1920..4480 | **−2560..0** (no coinciden) |

El backend corre con `GDK_BACKEND=x11` (`docs/build-linux.md:310`), o sea que razona en el marco equivocado justo donde hay que decidir.

El corrimiento medido sobre las **ventanas reales** de la app (no inferido):

| ventana | posición en X | posición en el compositor | corrimiento |
|---|---|---|---|
| widget (2560×1080) | (1920, 0) | (−2560, 0) | **−4480** |
| panel de detalle (48×194) | (4432, 192) | (−48, 192) | **−4480** |
| panel de detalle con `dockMonitor=eDP-1` | (1872, 595) | (−2608, 595) | **−4480** |

Tres ventanas, tres medidas, un solo número.

La correspondencia es **un único corrimiento global**: la pantalla X va de 0 a 4480 y el compositor de −2560 a 1920, así que `compositor = X − 4480`. El compositor **sigue** a la ventana (al moverla de 1843 a 0, `hyprctl` pasó de −2637 a −4480), o sea que no es una lectura vieja.

Con el corrimiento 4480, de las dos pantallas **sólo una es alcanzable** para una ventana X11:

| región en X | región en el compositor | ¿alcanzable? |
|---|---|---|
| eDP-1 `0..1920` | −4480..−2560 | **no**: es el vacío (el compositor no tiene pantalla ahí) |
| HDMI-A-1 `1920..4480` | −2560..0 | sí |

De ahí la extensión del compositor: un cliente X11 no tiene conexión `wl_output`, así que no hay API estándar que cruce los dos marcos.

**La regla sola no arregla nada:** con la regla pura y los monitores del **sistema**, el simulador de los cinco escenarios medidos dice «visible» o «corregido» en cuatro de los cinco, mientras la persona sigue sin ver la ventana:

| escenario | regla en el marco que el backend conoce (X) | regla en el marco del usuario (compositor) |
|---|---|---|
| 1. dock en eDP-1 (el caso reportado) | «visible» → compositor **−2608** → no se ve | «corregido» → compositor **1872** → se ve |
| 2. dock en HDMI-A-1 (hoy funciona) | «visible» → compositor −48 → se ve | «visible» → compositor −48 → se ve |
| 3. el monitor elegido se desconectó | «corregido» → compositor **−2608** → no se ve | «corregido» → compositor **1872** → se ve |
| 4. el eDP-1 pasó de 1920 a 1280 | «corregido» → compositor **−3248** → no se ve | «corregido» → compositor **1232** → se ve |
| 5. relanzar con posición guardada obsoleta | «corregido» → compositor **−2608** → no se ve | «corregido» → compositor **1872** → se ve |

Lo que faltaba no era más regla: era **el marco del usuario**.

**La puerta de arrastre, medida en vivo**: durante el arrastre la ventana no aparece en `hyprctl clients` («no hay ninguna ventana de clase Quorb y tamaño 194x48»), así que el compositor no puede leer su posición → sin dato, la regla no mueve nada. Con la puerta de S11, además, no observa ni avisa.

**Verificación en vivo (Hyprland)**: un arrastre iniciado por el **compositor** (no por el grip de la app) inundaba el log con `PositionRefused` y `Superseded`. La puerta del arrastre sólo la arma el grip de la app, así que en un arrastre del compositor `dragging()` era falso en los tres guards y **cada** `WindowEvent::Moved` hacía la corrección entera (leer monitores, leer la posición, decidir, mover). El gestor de ventanas tiene su propio agarre e ignora nuestra posición, así que el read-back no cuadraba y cada intento se rechazaba: un rechazo por evento de movimiento, sin espera ni límite.

## De dónde salen los números (APIs, todas OS-agnósticas)

| qué | API | versión fijada |
|---|---|---|
| qué monitor es el dueño de la ventana | `window.current_monitor()` (tao) · `getCurrentWindow().currentMonitor()` (JS) | tao 0.37.1 · tauri 2.12.1 · @tauri-apps/api 2.8 |
| la lista de monitores | `window.available_monitors()` · `availableMonitors()` | tauri 2.12.1 |
| el rect del monitor (en **físicos**) | `Monitor::position()` · `size()` · `work_area()` | tauri 2.12.1 |
| evento de monitor agregado/quitado | `gdk::Display::connect_monitor_added` · `connect_monitor_removed` | gdk 0.18.2 |
| la posición de la ventana | `window.outer_position()` (tao) · el read-back de X11 (ya existe en #319) | tao 0.37.1 |

**Ninguna de estas es de Hyprland:** el monitor «dueño» lo contesta el sistema operativo y el evento lo emite GDK. El compositor es la **capacidad** opcional de S13 (S7: un proveedor de monitores y una regla).

## Lo que no se midió (límites conocidos)

- El corrimiento se mantuvo constante en las tres ventanas medidas: no se probó con una tercera disposición (tres monitores, o el externo a la derecha en el compositor). Por eso se **mide** en cada comprobación y no se supone.
- Una ventana X11 sintética no sirve de instrumento: X la reubica (la misma petición dio 3206 y 1932 en dos corridas) y al moverle la ventana a la app viva, GTK murió con `SIGBUS`. Las medidas valiosas son las de las ventanas reales de la app.
- `monitor_at_point` no devuelve `None` fuera de los monitores: clampea al más cercano. No puede, por sí sola, detectar «estás fuera».

## La capacidad del compositor

- Una **capacidad**, no un catálogo: `trait CompositorFrame { monitors(); window_position(class, w, h) }`.
- Implementación de referencia **Hyprland**: `hyprctl monitors -j` (name, x, y, width, height) y `hyprctl clients -j` (class, at[], size[]). La **escala no se deserializa**: con escala ≠ 1 la ventana puede no identificarse en la lista de clientes (queda sin medir).
- Nuestra ventana se identifica por **clase + tamaño**; si hay varias con la misma clase y tamaño → `None` (**no se adivina**).
- `Unavailable` es la **degradación**: donde no hay compositor, la regla decide en el marco del sistema, como antes.
- La elección es **por capacidad** (que un compositor conteste el marco del usuario), no por nombre de compositor.

**Regla que no hay que romper**: para llevar la **intención** al marco del compositor y para **volver** al marco del sistema (donde la ventana se coloca de verdad) se usa el **corrimiento medido** en cada comprobación. Los offsets **por monitor** (comparar las dos listas) quedaron borrados: la pantalla X es un rectángulo, así que su correspondencia con el compositor es un único corrimiento global; un offset por monitor es un snapshot de otra sesión y mete la ventana en el vacío.

**El nombre del monitor se casa por nombre de conector**: hace falta que el compositor y el sistema lo llamen igual (medido: sí). Si no coincidieran, el monitor elegido se trataría como no disponible y se caería al respaldo: seguro por diseño, pero con la intención perdida.

## Archivos

| archivo | qué hace |
|---|---|
| `src-tauri/src/visibility.rs` | la regla pura: `Rect`, `Monitor`, `Anchor`, `Verdict`, `contain`, `contain_in_chosen_monitor`, `owner_of`. Sin SO, sin frames, sin GDK. |
| `src-tauri/src/visibility_test.rs` | los tests de la regla pura. |
| `src-tauri/src/compositor.rs` | la capacidad `CompositorFrame` (+ `Unavailable`), Hyprland como implementación de referencia y el corrimiento medido. |
| `src-tauri/src/widget_placement.rs` | la regla en el funnel de colocación de la tira, la puerta de arrastre y el camino del movimiento. |
| `src-tauri/src/widget_placement_test.rs` | los tests de la regla por el camino vivo y los cables que la conectan. |
| `src-tauri/src/detail_placement.rs` | el detalle usa la misma regla, en la pantalla de la tira. |
| `src-tauri/src/lib.rs` | el comando `set_drag_active` y el enganche del evento de movimiento. |
| `src/Widget.tsx` | la puerta del arrastre (`onGripDown`/`onGripUp`) y su red de seguridad. |
| `src/lib/api.ts` | el comando `setDragActive` del front al backend. |
| `src/lib/auto-hide.test.ts` | los tests del front de la puerta del arrastre. |
| `odd/tasks/314-pr2-visibility.md` | este documento. |

## El corte de esta PR1

- PR1 es **una** unidad de trabajo: los commits `e3ccba4` (la regla pura), `4284f4b` (aplicarla en los dos funnels y en el movimiento), `459283f` (este documento), `08b1211` (la puerta que caduca y la corrección que no pelea con quien mueve la ventana), `be5d563` (el documento y el inventario tras el re-corte), `f69506c` (los caminos de fallo de la puerta y del reintento) y `114e439` (las decisiones de la segunda ronda y el inventario regenerado), más el inventario regenerado tras el rebase, `a0890ef` (la semilla de la secuencia, S16), `e1f3563` (la caducidad programa el reintento y el enfriamiento crece), `632c4f8` (los cables probados por efecto) y `c4edc2e` (la recuperación va a la pantalla dueña y el intento se reprograma solo).
- **Rebase sobre `upstream/main`** (`6912080`, la migración a `@egdev/ui` 0.30.0): la rama estaba **121 commits atrás** y la PR quedó en `CONFLICTING`. El conflicto real era `docs/i18n-inventory.md` (se regenera con el script); `src/Widget.tsx` y `src/lib/auto-hide.test.ts` se auto-fusionaron porque nuestro cambio es lógica de la puerta y los del DS son selectores y props. **Upstream no tocó el Rust de esta PR** (`visibility.rs`, `compositor.rs`, `widget_placement.rs`, `detail_placement.rs`, `lib.rs`): no hubo conflicto ahí.
- Su diff contra `upstream/main`, medido en `cc41cee`, era **+5478/−26**: producción +2379, tests +2708, docs +391.
- **Ronda 4** (medido en `79ecb45`): producción **+1393/−20** (código 1071, comentarios 202, líneas en blanco 120), tests +2366. Bajó con los reintentos fuera (D24, a la PR 1.2, encadenada a esta) y los comentarios reducidos al porqué (T46). Lo que queda por encima de las +916 es el movimiento: el handler de `WindowEvent::Moved` con su puerta de arrastre (sin ella la regla pelea con quien arrastra), la semilla de la secuencia (S16) y el límite de `hyprctl` (S23).
- Pasa a propósito de la referencia de ~400 líneas del mantenedor: pidió que PR1 aplicara la regla en los funnels de Linux de la tira **y** del panel de detalle **y** en `WindowEvent::Moved`, y con `WindowEvent::Moved` la puerta de arrastre es obligatoria (sin ella el backend mueve la ventana mientras la persona arrastra).
- Fuera de Linux no cambia ningún comportamiento, y el cambio del front es sólo lógica (una llamada nueva, `setDragActive`): sin markup, sin estilos y sin componentes del sistema de diseño.

## Tasks

- T1 | S1 | inline | hecho | — — la causa medida: el corrimiento global de la pantalla X.
- T2 | S2 | inline | hecho | — — la regla pura `visibility.rs` y sus tests (origen ≠ 0, coordenadas negativas, DPI mixto, monitor desconectado, sin monitores, anclaje, monitor elegido).
- T3 | S3 | inline | hecho | — — el monitor de respaldo: la pantalla alcanzable.
- T4 | S4 | inline | hecho | — — el relanzar por el camino de siempre: pedir → corregir → recolocar.
- T5 | S5 | inline | hecho | — — el panel de detalle con la misma regla, en la pantalla de la tira.
- T6 | S6 | inline | hecho | — — el camino de #314 acotado a Linux (`#[cfg(target_os = "linux")]`), stub en las demás plataformas y el gate de #180 intacto.
- T7 | S7, S9, S13 | inline | hecho | — — el compositor como capacidad (`CompositorFrame`, Hyprland de referencia, `Unavailable` como degradación); el corrimiento **medido** en cada comprobación y las pantallas alcanzables.
- T8 | S8 | inline | hecho | — — el detalle entra con el helper compartido, sin copia de la regla.
- T9 | S10 | worker | hecho | c3efc60 — el backend vigila las pantallas y avisa por evento (`monitors-changed`). Detalle en `314-pr2-t9-eventos.md`.
- T10 | S11 | inline | hecho | — — la puerta de arrastre en el backend (`set_drag_active`) y en el front (`onGripDown`/`onGripUp`), con red de seguridad.
- T21 | S11 | inline | hecho | — — la puerta caduca sola a los 10 s y el front la renueva cada 3 s mientras dura el gesto.
- T22 | S11 | inline | hecho | — — la corrección no pelea con quien mueve la ventana: difiere 400 ms, enfriamiento de 2 s tras un rechazo, nada se mueve si el compositor no lista la ventana y el aviso sale una vez por episodio.
- T28 | S11 | inline | hecho | `f69506c` — la puerta se desarma en todos sus caminos de salida, el rechazo y el desarme programan el intento siguiente, el intento consulta la puerta y lleva número (sólo el más reciente actúa) y el IPC del arrastre se ordena por secuencia (D10-D14).
- T11 | S12 | inline | hecho | la PR 1.2 (`odd/tasks/314-pr1.2-retries.md`, T11) — la reconciliación del config con la dueña real (escritura atómica + `config-changed`).
- T12 | S1-S13 | inline | hecho | — — checks: `cargo test --locked --lib`, `npm test`, `npx biome ci`, `node scripts/i18n-inventory.mjs --check`, `cargo fmt --all -- --check`.
- T13 | S11 | inline | pendiente | — — validar en vivo el arrastre cruzando de pantalla: durante el arrastre la regla no dice nada; al soltar, la tira queda en la pantalla nueva. Los ids del compositor: **0 = eDP-1 (la chica)**, **1 = HDMI-A-1 (la grande)**.
- T14 | S1-S6 | inline | hecho | — — la propuesta de los seis puntos publicada en #314.
- T15 | S1-S13 | inline | hecho | — — el ruido de fallo reducido a lo que describe un fallo.
- T16 | S1-S13 | inline | hecho | — — revisión del diff: el documento como especificación, los comentarios reducidos a la invariante y los tests que no validaban nada revisados.
- T18 | S6 | inline | hecho | — — la firma del monitor incluye el área de trabajo y la escala: lo que el frontend usa para colocar.
- T19 | S6 | inline | hecho | — — los tests que dependen de la regla quedan `#[cfg(target_os = "linux")]`, para que `cargo test --locked` compile en Windows y macOS.
- T20 | S11 | inline | hecho | — — la puerta vive en la regla y se consulta **antes** de decidir.
- T23 | S14 | inline | hecho | e836128 — el backend como único escritor de `dockMonitor`: el frontend propone, el backend decide y escribe. **Ahora importa más**: con T11 y T41 hecha en la PR 1.2 hay **dos escritores** de `dockMonitor` (el frontend al soltar el arrastre propio y el backend al observar la pantalla dueña); el owner lo sabe por el texto de la PR y esta tarea es la que lo deja en uno.
- T25 | S1-S13 | inline | hecho | — — el corte en tres unidades encadenadas: la regla pura, el backend como autoridad y la reacción del frontend.
- T27 | S1-S13 | inline | hecho | — — la verificación de cada unidad por separado.
- T29 | S1-S13 | inline | hecho | `2821e85` — rebase sobre `upstream/main` (121 commits): conflictos resueltos, checks verdes (`cargo test --locked --lib`, `npm test` 392, `npx biome ci`, inventario i18n, `cargo fmt --check`).
- T30 | S15 | inline | hecho | **sin commitear** — la instrumentación para la grabación: `move_window_to` devuelve si la colocación quedó aplicada y `recover_after_move` informa de dónde estaba, a dónde quedó y en qué pantalla. Vive en el working tree, **no en el merge**: sirve para producir la evidencia de S15 y después se descarta.
- T31 | S16 | inline | hecho | `a0890ef` — el backend mintea la semilla (`max(ahora, secuencia + 1)`) y el front la pide al montar: su número sólo crece dentro y entre recargas del webview; la red del reloj cubre un pedido fallido.
- T32 | S17 | inline | hecho | `e1f3563` — al vencer el plazo de la puerta, `dragging()` programa el reintento de las ventanas vigiladas (fuera del lock); como el plazo queda en `None`, sólo la primera consulta que descubre la caducidad lo programa.
- T33 | S15 | inline | hecho | — — la evidencia en vivo, en Hyprland (XWayland, `GDK_BACKEND=x11`): la tira (148×48) quedó en x=2343, que es el **hueco entre los dos monitores** (eDP-1 ocupa 0..1920 y HDMI-A-1 2560..4480) → fuera de toda pantalla; el backend la devolvió a x=1772, el **borde derecho de eDP-1** (1772+148=1920), en la pantalla donde el compositor la soltó. Log: `quorb:#314: ventana fuera de pantalla devuelta: (x:2343,y:1032,w:148,h:48) -> (x:1772,y:1032,w:148,h:48) en eDP-1`. Grabación de 34 s en el hilo de la PR #363.
- T34 | S18 | inline | hecho | `e1f3563` (el enfriamiento crece con los rechazos del episodio y la ventana destruida se olvida) y `632c4f8` (la guarda del intento y el camino del movimiento probados por efecto; los cables que no son observables quedan estructurales, con el porqué).
- T35 | S19 | inline | hecho | `c4edc2e` — la recuperación va a la pantalla dueña; el monitor del config queda sólo como respaldo.
- T36 | S21 | inline | hecho | `c4edc2e` — una lectura fallida no toca la vigilancia.
- T37 | S22 | inline | hecho | `c4edc2e` — el intento se reprograma solo; una lectura fallida no cierra el episodio.
- T38 | D18 | inline | hecho | `c4edc2e` — la regla es de la tira y de su panel de detalle (filtro por etiqueta en el handler del `Moved` y en el camino de la vigilancia).
- T39 | S19-S22 | inline | hecho | `82a68a7` — «no supe» no cierra el episodio; la ventana del gesto también se vigila; la ventana oculta para el ciclo y el «no supe» tiene retroceso y tope; en el vacío el destino es el monitor elegido con desempate estable. Y los cuatro menores: el camino de la recuperación decide sólo en X11/XWayland, `Superseded` es cancelación, el detalle se recupera sin anclaje y una ventana destruida no vuelve a la vigilancia.
- T40 | S19 | worker | hecho | 81f2338 — **entró en la PR2** (detalle en `314-pr2-t40-hyprland.md`; el socket sólo avisa de altas, bajas y recargas de config): la capacidad del compositor gana una suscripción a sus cambios (el socket de eventos de Hyprland) para que la recuperación no espere al retroceso. Es el trabajo de PR2 (T9: el backend vigila las pantallas y avisa por evento) y encaja en `compositor.rs`, junto a la capacidad de la dueña (`window_owner()`), que sale con esta PR (D26) y vuelve con PR2.
- T41 | S14 | inline | hecho | la PR 1.2 (`odd/tasks/314-pr1.2-retries.md`, T41) — **PR2**: la reconciliación del config. Cuando la persona arrastra la tira con el compositor, el backend escribe `dockMonitor` (la pantalla dueña) → el config sigue a la realidad y el panel de detalle va con la tira. Es el punto 1 del owner («el config solo cambia cuando la persona arrastra o elige otra pantalla») y la pieza que hoy falta para que la tira y su panel no se separen.
- T42 | S23, D23 | inline | hecho | `fe127f4` — `hyprctl` con límite de tiempo y fuera de los workers async, con su prueba.
- T43 | S24, D24 | worker | hecho | `85d9548` — los reintentos y el retroceso salen a la PR 1.2; queda el intento diferido.
- T44 | S26, S27, D25, D26 | worker | hecho | `85d9548` — `dragging()` puro, `decide_*` puras y el código muerto fuera.
- T45 | S25 | worker | hecho | `3e54c36` — identificadores de Rust en inglés (producción y pruebas).
- T46 | S24 | worker | hecho | `79ecb45` — comentarios de producción reducidos al porqué; lo demás, a este documento.
- T47 | S28 | contributor | pendiente | — — la evidencia en vivo del detalle recuperado y del arrastre del compositor sin ruido en el log; el DPI mixto se declara no probado si no se prueba.
- T48 | S19 | worker | hecho | 9b8a177 — lo que el owner pidió el 18/12: la reconciliación no pisa la pantalla elegida (desconectada o con un rechazo abierto), los reintentos paran con la ventana oculta y tres menores. Detalle y límites en `314-pr2-reconciliacion.md`.

## Riesgo

- **item 3** — el contrato compartido que cambia es el de la **petición de colocación** (`WidgetPlacementRequest`): para corregir sin ambigüedad, la petición tiene que llevar el **nombre del monitor** que la persona eligió (hoy el nombre no viaja). Es un campo opcional en un tipo interno entre el front y el backend, sin cambio de API pública ni de formato de configuración.
- Verificación: la regla pura con sus tests, el compositor, la puerta de arrastre, la prueba en vivo y una verificación independiente sobre el diff antes de publicar la PR.
- Lo que no se cubre: la ejecución real en Windows y macOS, otras disposiciones de monitores y el panel del compositor.
