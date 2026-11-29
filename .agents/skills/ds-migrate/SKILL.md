---
name: ds-migrate
description: "Trigger: migrar una superficie de Quorb, usar componentes EGDEV, pedir un hueco del DS, registrar una excepción; migrate a Quorb surface, use EGDEV components, request a missing DS capability, register a DS exception."
license: MIT
metadata:
  author: egdev6
  version: "1.0"
---

## Activation Contract

Actívate al cambiar UI de Quorb con el design system de EGDEV (DS). Trabaja con la versión vendorizada de Quorb, sin checkout del DS. Lee la guía de migración, `AGENTS.md` y el ADR; para elegir o tomar una issue ODD, usa `odd-contribute`.

## Hard Rules

- Consulta el DS antes de escribir UI. Usa `@egdev/ui` y `@egdev/tokens`; respeta el contrato de `className` de `AGENTS.md` y no dependas del DOM interno.
- No edites `vendor/`, `egdev-ds.json` ni las entradas `@egdev/*` de `package-lock.json`. No sobrescribas `.eg-*` fuera de `src/theme/` ni toques `src/theme/scale.css` ([#323](https://github.com/egdev6/quorb/issues/323)). Las decisiones visuales son del mantenedor.
- No publiques issues, comentarios ni PR sin aprobación del mantenedor. No inventes un número de issue ni cierres una excepción pendiente como resuelta.

## Decision Gates

| Situación | Acción |
| --- | --- |
| La API pública cubre el caso, sola o en composición | Usa el DS y retira la excepción del elemento sustituido. |
| No hay solución con la API pública | Conserva el elemento y prepara un Consumer request. Registra la excepción por hueco con la issue real. |
| El comportamiento es propio de Quorb según el ADR | No lo propongas como componente del DS; respeta el alcance de la issue. |

## Execution Steps

1. Confirma la superficie y sus entradas en `src/design-system-allowlist.ts`. Sigue la preparación de CONTRIBUTING y guarda el antes con `npm run ui:screenshots`.
2. Busca por intención con `list_components` y `get_component` en `egdev-design-system` (`.mcp.json`), o consulta `design/system.md` si el MCP no está disponible. Parte de `node_modules/@egdev/ui/dist/index.d.ts` y sigue los tipos del componente: revisa variantes, props de las piezas hijas y composición antes de declarar un hueco.
3. Si el DS lo cubre, sustituye el elemento preservando comportamiento y accesibilidad. Borra su entrada exacta en el mismo commit; las entradas distinguen ocurrencias, incluso con tags iguales.
4. Ante un hueco real, busca issues relacionadas en `egdev6/egdev-design-system`. Prepara un **Consumer request** con la necesidad en Quorb, las alternativas descartadas y criterios de aceptación observables. Usa la plantilla que enlaza `AGENTS.md`; abre la issue o comenta una existente solo con aprobación. Mientras falte la issue real, deja la conversión de la entrada pendiente.
5. Con la issue real, conserva el elemento y actualiza su excepción en el mismo commit que el `// TODO(egdev-design-system#N): …`. Usa `file`, el `pattern` de apertura exacto normalizado en espacios, `issue: 'egdev6/egdev-design-system#N'` y un `reason` que indique cuándo retirarla. Un tag crudo sigue necesitando su entrada sin `kind`; `kind: 'component-gap'` no lo cubre. Si una mitigación con piezas del DS ya no infringe el guard pero aún depende del hueco, usa `kind: 'component-gap'` y un `comment` idéntico al TODO. Retira el TODO y la entrada al adoptar la solución.
6. Captura el después con `npm run ui:screenshots` en el mismo entorno y compara `es` y `en`. Ejecuta `npm run ds:report`, `npm run ds:doctor -- --fail-on-pending` (Node 24) y `npm test`. Comprueba lo que dependa del navegador en WebView2 de Tauri en Windows; las capturas no lo sustituyen.

   - **DS040**: `<button>`, `<input>`, `<a>` o `<label>` crudos en `.tsx` que no son tests, salvo una excepción registrada, un hijo único de `asChild` o un `<a>` en un archivo que renderiza `Prose`.
   - **DS041**: selectores CSS `.eg-*` o `[role=tab]` fuera de `src/theme/`, o CSS que no se puede analizar.
   - **DS042**: allowlist que no carga o entrada obsoleta o inválida (issue, motivo vacío o TODO que no coincide).
   - **DS043**: marcadores `quorb#TBD-*`; `--fail-on-pending` los convierte en errores.

## Output Contract

Devuelve la issue de la superficie, componentes usados, entradas retiradas o pendientes (issue upstream y condición de retiro), PNG del antes/después por idioma, adopción y resultados de los checks. Distingue WebView2 comprobado, pendiente o no aplicable; no declares publicada una solicitud en borrador.

## References

- [Migrar una superficie](../../../CONTRIBUTING.md#migrar-una-superficie)
- [Reglas del repositorio](../../../AGENTS.md)
- [ADR 0001: adopción del DS](../../../docs/decisions/0001-adopt-egdev-design-system.md)
- [odd-contribute](../odd-contribute/SKILL.md)
