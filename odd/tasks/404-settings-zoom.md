# feat(settings): zoom configurable del panel de Ajustes, con mínimo y máximo

Fuente: [egdev6/quorb#404](https://github.com/egdev6/quorb/issues/404)

## Specs

### S1

> Un **zoom de Ajustes** configurable por la persona, aplicado con el zoom nativo de la WebView (`set_zoom`), el mismo mecanismo que Quorb ya usó con `SETTINGS_ZOOM = 0.85` hasta #390.

### S2

> 1. **Rango cerrado**: mínimo 100 %, máximo 150 %, en pasos de 10 %. Nunca por debajo del 100 %, para no volver a la doble reducción que corrigió #390.

### S3

> 2. **Persistencia**: un campo **opcional** nuevo en la configuración (p. ej. `settingsZoom`), con 1 por defecto. Las configuraciones existentes siguen siendo válidas y se abren igual que hoy.

### S4

> 3. **Validación en el backend**: un valor fuera del rango, no numérico o no finito se acota o se descarta, nunca se aplica tal cual.

### S5

> 4. **Aplicación**: al abrir Ajustes y **en vivo** al cambiar el valor, sobre la ventana abierta, sin reabrirla.

### S6

> 5. **Control en Ajustes**: un selector construido con componentes de `@egdev/ui`, sin estilos de tipografía ni tamaños escritos a mano.

### S7

> 6. **Composición con el sistema**: el zoom se multiplica con el tamaño de texto del sistema (en Windows, WebView2 ya lo aplica vía `devicePixelRatio`, #228). Con valores altos de ambos, el contenido tiene que poder desplazarse sin cortarse: el alto de la ventana está limitado a la pantalla (`SETTINGS_HEIGHT`, `lib.rs`).

### S8

> - Con la configuración por defecto, Ajustes se ve exactamente como hoy y las capturas `settings-*` no cambian.

### S9

> - El valor elegido se aplica en vivo y se conserva tras reiniciar.

### S10

> - Valores fuera de rango o inválidos en el config no se aplican.

### S11

> - Al 150 % y con el tamaño de texto del sistema alto, todo el contenido de Ajustes sigue siendo accesible con desplazamiento.

### S12

> - La tira y el panel de detalle no cambian de tamaño ni de posición.

### S13

> - Comprobado en Windows (WebView2) y Linux (WebKitGTK).

### S14

> - **Scope**: zoom de la ventana de Ajustes, con rango cerrado, persistido y aplicado en vivo.
> - **Non-goals**:
>   - La tira y el panel de detalle: su geometría depende de la escala real (`src/lib/text-scale.ts`) y un zoom ahí rompería la colocación.
>   - Cambiar tokens tipográficos o tamaños de fuente del design system.
>   - Zoom por debajo del 100 %.

## Tasks

| ID | Specs | Trabajo | Commit |
| --- | --- | --- | --- |
| T1 | S1–S5, S7, S9, S10, S12, S14 | Cubrir con pruebas y añadir la configuración, su validación y la aplicación del zoom nativo al abrir Ajustes y en vivo. | `f13a09d` |
| T2 | S2–S6, S8, S9, S14 | Probar e incorporar el selector del sistema de diseño; actualizar los textos de ayuda, la documentación y los catálogos ES/EN. | `5702b3c` |
| T3 | S7–S13 | Verificar capturas por defecto, desplazamiento con escalas altas y alcance del cambio en WebView2 y WebKitGTK. | Parcial: capturas en el CI de la PR; WebView2, WebKitGTK y escalas altas, pendientes en vivo |
| T4 | S6 | Regenerar y comprobar el inventario de i18n a partir del código comprometido. | `1ee2a9f` |

## Log

### L1 — [Cuerpo de egdev6/quorb#404](https://github.com/egdev6/quorb/issues/404)

```markdown
### Pre-flight checks

- [x] I searched existing issues and found no duplicate.
- [x] I understand that this proposal requires product review before implementation.

### Problem to solve

El tamaño del panel de Ajustes depende solo de la escala del sistema operativo. Desde #390, Ajustes se abre a escala 1 y los componentes del design system se ven a su tamaño de token, ya compactado (×0.8). A quien le resulte pequeño no tiene forma de agrandarlo dentro de Quorb sin cambiar el tamaño de texto de todo su sistema.

### Proposed solution

Un **zoom de Ajustes** configurable por la persona, aplicado con el zoom nativo de la WebView (`set_zoom`), el mismo mecanismo que Quorb ya usó con `SETTINGS_ZOOM = 0.85` hasta #390.

1. **Rango cerrado**: mínimo 100 %, máximo 150 %, en pasos de 10 %. Nunca por debajo del 100 %, para no volver a la doble reducción que corrigió #390.
2. **Persistencia**: un campo **opcional** nuevo en la configuración (p. ej. `settingsZoom`), con 1 por defecto. Las configuraciones existentes siguen siendo válidas y se abren igual que hoy.
3. **Validación en el backend**: un valor fuera del rango, no numérico o no finito se acota o se descarta, nunca se aplica tal cual.
4. **Aplicación**: al abrir Ajustes y **en vivo** al cambiar el valor, sobre la ventana abierta, sin reabrirla.
5. **Control en Ajustes**: un selector construido con componentes de `@egdev/ui`, sin estilos de tipografía ni tamaños escritos a mano.
6. **Composición con el sistema**: el zoom se multiplica con el tamaño de texto del sistema (en Windows, WebView2 ya lo aplica vía `devicePixelRatio`, #228). Con valores altos de ambos, el contenido tiene que poder desplazarse sin cortarse: el alto de la ventana está limitado a la pantalla (`SETTINGS_HEIGHT`, `lib.rs`).

### Acceptance criteria

- Con la configuración por defecto, Ajustes se ve exactamente como hoy y las capturas `settings-*` no cambian.
- El valor elegido se aplica en vivo y se conserva tras reiniciar.
- Valores fuera de rango o inválidos en el config no se aplican.
- Al 150 % y con el tamaño de texto del sistema alto, todo el contenido de Ajustes sigue siendo accesible con desplazamiento.
- La tira y el panel de detalle no cambian de tamaño ni de posición.
- Comprobado en Windows (WebView2) y Linux (WebKitGTK).

### Affected area

Application behavior

### Scope and non-goals

- **Scope**: zoom de la ventana de Ajustes, con rango cerrado, persistido y aplicado en vivo.
- **Non-goals**:
  - La tira y el panel de detalle: su geometría depende de la escala real (`src/lib/text-scale.ts`) y un zoom ahí rompería la colocación.
  - Cambiar tokens tipográficos o tamaños de fuente del design system.
  - Zoom por debajo del 100 %.

### Alternatives considered

- **Escalar la tipografía** (tokens o `rem` en la raíz): exige que el DS soporte una escala de usuario, toca contratos de `@egdev/tokens` y solo agranda el texto, no los controles ni el espaciado.
- **Depender solo del tamaño de texto del sistema**: afecta a todas las aplicaciones de la persona y no existe igual en todas las plataformas.


```

### L2 — Interpretación técnica de S8 para S6 (a confirmar en la PR)

S6:

> 5. **Control en Ajustes**: un selector construido con componentes de `@egdev/ui`, sin estilos de tipografía ni tamaños escritos a mano.

S8:

> - Con la configuración por defecto, Ajustes se ve exactamente como hoy y las capturas `settings-*` no cambian.

Un selector visible en Apariencia cambia necesariamente la captura de esa vista. La decisión del orquestador es mantener la escala del 100 % y la disposición existente de Ajustes por defecto. En las capturas de Apariencia solo se admite la diferencia de la nueva fila del selector; el resto de las capturas debe ser idéntico. Señalar esta interpretación en la PR para que el mantenedor pueda confirmarla o revocarla; no modifica el texto aprobado de S6 ni S8.

### L3 — Verificación (2026-12-26)

Suite completa con el turno de pruebas pesadas: `cargo test --lib` 917 passed, 0 failed, 10 ignored; vitest 1434/1434 (92 archivos); tests de scripts de Node 415/415. `tsc`, `biome`, `cargo fmt --check` e `i18n-inventory --check` en verde. Pendiente en vivo: 150 % con texto del sistema alto (desplazamiento sin cortes), persistencia tras reiniciar y que la tira y el detalle no cambien, en WebView2 y WebKitGTK.

### L4 — Revisión de la PR #412 (2026-12-26)

- **S7/S11 (AC4):** la variante optativa documentada en `zoom-evidence/README.md` recorre las cinco secciones en 693×613 y 320×347 px CSS, con texto normal y al 125 %. Comprueba recortes, navegación y desplazamiento hasta los controles finales. Los dos intentos con `pesado.sh` agotaron el tiempo de espera del agente (300 s y 720 s) con la cola ocupada: no se obtuvieron PNG ni resultados de recorte/alcance. No se modificaron los estilos ni el capturador por defecto. S11 sigue sin verificar; la simulación tampoco sustituye la comprobación nativa de S13.
- **S4/S10:** se separó el caso `1e999` en una prueba de archivo ilegible. `serde_json` rechaza el número antes de descartar el campo: `load` devuelve los valores de un archivo existente ilegible, no conserva los campos hermanos y tampoco reescribe el archivo. Los tipos representables de tipo incorrecto, como texto y `null`, sí conservan los hermanos. No se cambió el lector ni se compiló Rust en esta revisión.

### L5 — Mínimo nativo ligado al zoom (PR #412)

- **S7/S11 (AC4):** la primera captura terminó en 0/20. La revisión visual distinguió falsos positivos en Proveedores a 693×613 px CSS del recorte real en Apariencia a 320×347 px CSS.
- Ajustes conserva el mínimo de diseño de 480×520 px CSS: al abrir y al cambiar el zoom se usa un mínimo nativo de 480×zoom por 520×zoom, limitado por eje al área de trabajo del monitor. Si hace falta, se amplía la ventana abierta. Al 150 %, el mínimo pasa a 720×780 px lógicos: 320×347 px CSS ya no se alcanza redimensionando en un monitor que puede alojarlo. En pantallas demasiado pequeñas prevalece el límite físico.
- El escenario optativo mantiene 693×613 y prueba 480×520 px CSS, ambos con texto al 100 % y al 125 %. Distingue la elipsis con texto accesible del recorte no desplazable, y comprueba el alcance de los controles sin usar el desplazamiento oculto. La cabecera y la fila de tamaño del anillo pueden envolver en el ancho estrecho, sin cambiar los componentes del DS ni el ancho del capturador por defecto.
- Pendientes: repetir la captura optativa, compilar y ejecutar las pruebas Rust del mínimo, y verificar S11/S13 en WebView2 y WebKitGTK. Los PNG y los resultados de la primera ejecución no validan el mínimo nuevo.

### L6 — Captura optativa al 150 % (PR #412)

- **S7/S11 (AC4):** 20/20 en Chromium: 5/5 a 693×613 y a 480×520 px CSS, tanto con texto al 100 % como al 125 %. Sin recortes ni controles inalcanzables en las cinco secciones del fixture. `zoom-evidence/resultados.md` enlaza los PNG de inicio y fin y la captura de «Anillos» desplazada al mínimo con texto grande.
- **Barra lateral:** dos cajas de envoltura anidadas sobresalían 2 px del área de recorte, pero los iconos estaban enteros. El filtro anterior contaba como pérdida el cruce geométrico de la caja interior. Ahora resuelve las cajas desde dentro; solo acepta ocultar el rótulo de la barra plegada si el control es completamente visible y tiene nombre accesible. Las pruebas desplazan un botón fuera del recorte y le retiran el nombre del árbol de accesibilidad por separado: ambos se siguen detectando.
- **Anillos:** los avisos se reproducían en los cuatro perfiles de Apariencia; venían de los descendientes de la lista de muestra de `GaugeGroup hideList`, oculta visualmente en una caja de 1×1 px. El PNG desplazado muestra la vista previa, el deslizador y el botón de restablecer completos; las tres lecturas conservan su nombre accesible. No se cambiaron estilos ni componentes de Ajustes.
- Esta prueba usa el espacio que deja el zoom y simula el reflujo de texto; no ejecuta el zoom nativo. Queda pendiente la comprobación en WebView2 y WebKitGTK (S13).

### L7 — Prueba en vivo en Linux (WebKitGTK 2.52.6, WSLg/X11, 2026-12-26)

Binario de depuración de esta rama, con HOME, XDG y config aislados (sin cuentas; el llavero del host bloqueado y un D-Bus privado sin Secret Service). Las evidencias quedaron locales, fuera del repositorio.
- **Primera ronda (antes de L5):** al cambiar a 150 % con el selector, el cambio se aplica en la misma ventana: el mismo XID, sin desmapearse ni reabrirse. La config pasa a `"settingsZoom": 1.5`. Tras cerrar y reiniciar, Ajustes abre al 150 %. La tira (189×66) y el detalle (314×403) conservan la misma geometría en cada paso.
- **Segunda ronda (con L5):** al 100 %, `WM_NORMAL_HINTS` anuncia un mínimo de 480×520. Al pasar a 150 % en vivo, el mínimo sube a 720×780 y la ventana crece de 500×560 a 720×780. Tras reiniciar, se mantienen el 150 % y el mínimo de 720×780. La tira y el detalle no cambian.
- **Límite:** un `XResizeWindow` hecho por otro cliente pudo encoger la ventana a 500×560 aunque la ventana anunciaba 720×780. En X11, el mínimo lo aplica el gestor de ventanas cuando la persona arrastra el borde; no impide que otro cliente redimensione la ventana. En WSLg no se pudo simular el arrastre manual del borde.
- **Pendiente:** Windows (WebView2) y el texto del sistema grande en una plataforma nativa.
