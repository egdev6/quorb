# #113 · Acople de la tira al monitor principal

> Alcance: selección del monitor al acoplar la tira, sin política nueva de avisos.
> Base: #403 ya centraliza la configuración y la corrección nativa en el backend.

## Specs

Criterios acotados por @egdev6 (2026-10-14):

- **S1**: «`dockMonitor: null`: usar el principal por defecto.»
- **S2**: «Monitor explícito disponible: respetar la elección, aunque sea externo; no recolocar ni avisar solo por no ser el principal.»
- **S3**: «Monitor guardado desconectado/no disponible: fallback al principal y, si se añade un aviso, una sola vez por transición, no en cada sondeo.»
- **S4**: «Si no se detecta principal: fallback defensivo al actual y después al primero disponible, sin fallar si no hay ninguno.»
- **S5**: «Cubrir selección automática y explícita, desconexión/reconexión, coordenadas negativas y escalas Retina diferentes.»

## Tasks

| ID | Specs | Commit propuesto | Trabajo |
| --- | --- | --- | --- |
| T1 | S1–S5 | `docs(#113): registrar el alcance del acople al monitor principal` | Documento ODD y diagnóstico. |
| T2 | S1–S5 | `fix(#113): priorizar el monitor principal al acoplar la tira` | Pruebas RED/GREEN y de preservación; ordenar los destinos de la geometría del widget. |

## Log

- L1: [egdev6/quorb#113](https://github.com/egdev6/quorb/issues/113) — «feat(widget): dockear al monitor principal por defecto y avisar si el widget queda en otro display».
- L2: En `a44b29a`, `src/Widget.tsx:108–113` decide el monitor de la solicitud: si no encuentra el nombre guardado, prueba actual antes que principal. `src/Widget.tsx:733–758` vuelve a resolver al cambiar la configuración o recibir `monitors-changed` y `src/Widget.tsx:888–916` envía el rectángulo físico. `src-tauri/src/monitor_watch.rs:100–116` vigila la topología, no elige el monitor. `src-tauri/src/widget_placement.rs:1948–2000` aplica el rectángulo pedido y en X11 corrige la visibilidad respetando el config. La propuesta explícita y la reconciliación siguen en el backend (`src-tauri/src/lib.rs:586–615`, `src-tauri/src/widget_placement.rs:628–681`); elegir un respaldo para la solicitud no equivale a guardarlo.
- L3: Pregunta abierta, separada del arreglo: ¿se quiere avisar al desconectar el monitor guardado y qué significa «no visible» aparte de «no disponible»? No se añade aviso ni se recoloca una tira solo por estar en un monitor externo conectado.
- L4: `npx vitest run src/lib/auto-hide.test.ts src/lib/widget-placement.test.ts src/lib/widget-recovery.test.ts --maxWorkers=2 --no-cache --configLoader runner`: RED (exit 1, 225/227): S1 pedía el peek en `y=-1692` a escala 1 en vez de `y=48` a escala 2; S3 pedía la tira en el monitor lateral al desconectar el guardado. S2 y los tres casos de S4 ya pasaban. GREEN (exit 0, 227/227) al resolver en orden: guardado disponible → principal → actual → primero de la lista. Las pruebas de S5 comprueban los rectángulos físicos que se envían al backend; siguen verdes el drop por propuesta y la vigilancia por eventos de #314.
- L5: `npx tsc --noEmit -p .`: exit 0. `npx biome check src/Widget.tsx src/lib/auto-hide.test.ts`: exit 0, 40 avisos. Sin cambios en Rust ni ejecución de Cargo; el inventario de i18n queda para después del commit.
- L6: Pendiente en un equipo real: arrancar con `dockMonitor: null` y un externo sobre/a la izquierda del Retina principal; comprobar el peek y repetir en modo visible. Acoplar explícitamente al externo, desconectarlo y volver a conectarlo: comprobar respaldo, retorno y ausencia de avisos nuevos. Los mocks no verifican la posición que concede el compositor ni sustituyen la validación de #69/#112.
