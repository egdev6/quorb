# Seguridad estática — preparada localmente, no activada

Esta capa analiza blobs Git como datos, sin ejecutar el código objetivo. La preparación y las pruebas
locales no autorizan publicar ni instalar el workflow. CI, Security/Gitleaks y Release actuales no se modifican.
El checkout original con cambios UI permanece intacto; todo este candidato vive en el worktree aislado.
**Revisión por unidades:** la revisión agregada se detuvo por `lens_context_budget_exceeded`, sin crear autoridad.
Los commits locales encadenados fueron autorizados; checker, inventarios, runtimes, provisionador,
normalizadores y hosts tienen revisiones nativas cerradas. El auditor zizmor completo se reagrupó
con excepción de tamaño autorizada y recuperación auditada. El cierre local requiere revisión de cada
unidad y comprobaciones del conjunto; nunca autoriza por sí mismo publicación o activación.

## Qué bloquea y qué informa

| Control | Resultado |
| --- | --- |
| Política de Git, Unicode, manifests y cobertura | Infracciones y errores bloquean |
| Imágenes binarias | Solo 18 rutas y hashes aprobados, modo regular no ejecutable |
| Semgrep CE 1.180.0 | Tres reglas JS/TS; hallazgos contextuales, no veredictos |
| Precheck de parseo | Cada archivo debe pasar el parser coincidente; error, timeout o integridad desconocida bloquean |
| zizmor 1.30.1 offline | Workflows directos de `.github/workflows`; hallazgos advisory, errores operativos bloquean |

Rust, dataflow, exfiltración, auditorías remotas de zizmor, historial de secretos y ausencia general de malware
**no** quedan certificados. Los hooks transitivos esbuild/fsevents tampoco son hooks raíz de la política.
Una PR puede editar su workflow: las protecciones y la revisión obligatoria siguen siendo requisitos externos.

## Ejecutar desde una baseline confiable

Requisitos: Linux x86_64, usuario no-root, Docker local en `unix:///var/run/docker.sock`, Node 24 y
la imagen fijada ya descargada. Para los tests locales, además Python 3; no instalar los wheels en el Python del host.
Los comandos siguientes pertenecen a la copia **confiable**, nunca al checkout objetivo:

```sh
# Preparación con red: solo artefactos fijados, tamaño y SHA-256 verificados.
node scripts/security/code-safety.mjs provision /ruta/privada/nueva/wheels
# La política lee HEAD; comprobar previamente que coincide con el commit esperado.
node scripts/security/check-repository.mjs --repo /ruta/target --policy /ruta/trusted/.github/security/policy.json
# Análisis: commit completo de 40/64 hex; directorio padre existente y privado.
node scripts/security/code-safety.mjs scan /ruta/target COMMIT_COMPLETO /ruta/privada/nueva/wheels /ruta/privada
```

El provisionador rechaza destinos existentes. Los scanners usan mounts readonly, red deshabilitada,
capabilities eliminadas, no-new-privileges, límites de CPU/memoria/procesos y tmpfs efímero.
El runner elimina sus temporales y contenedores; el operador elimina el wheelhouse cuando termine.
Una creación Docker que termine tarde tras un timeout no tiene garantía absoluta de ausencia de residuos.

## Códigos de salida y diagnóstico (criterios de #276)

`code-safety.mjs scan` sale con `0` solo cuando el análisis se resuelve, tenga o no findings
(los hallazgos son advisory y nunca cambian el exit). Ante un fallo:

| Exit | Clase | Etapas |
| --- | --- | --- |
| `2` | Contrato (determinista; relanzar no sirve) | `argv`, `bad-command`, `input`, `platform`, `uid`, `trusted-files`, `trusted-lock`, `snapshot`, `mount-path`, `wheelhouse`, `control`, `control-hash`, `snapshot-hash`, `trusted-manifest`, `provision-result`, `report-normalize`, `tamper`, `unknown` |
| `3` | Infraestructura (relanzar puede servir) | `docker-create`, `scanner`, `report-parse`, `cleanup`, `provision` |

`tamper` es un fallo de integridad: nunca debe relanzarse automáticamente, aunque un
consumidor tenga política de reintentos. `report-parse` se distingue de `report-normalize`
porque la salida truncada del scanner es infraestructura, mientras que normalizar un JSON
válido es contrato.

Un fallo de limpieza (`cleanup`) no sustituye al fallo principal: si el scanner ya había
fallado, se reporta ese, porque su clase es la que decide si relanzar puede servir. Así un
`tamper` sigue siendo exit 2 aunque además el contenedor se quede sin eliminar, y no baja a
infraestructura reintentable. `cleanup` solo se reporta cuando no hay otro fallo, y entonces
el run tampoco sale con `0`.

El diagnóstico se imprime en stderr como una única línea: el identificador fijo
`code-safety-failed` seguido de un objeto JSON con solo campos cerrados —`label`, `scanner`
(`semgrep`/`zizmor`/`null`), `stage` (tabla anterior), `class`
(`contract`/`infrastructure`), `exit` (código de la herramienta interna, `null` si no
aplica) y `durationMs`—, con la forma `code-safety-failed {…}`.

El workflow publica en `$GITHUB_STEP_SUMMARY` únicamente la línea que cumpla
`^code-safety-failed \{.*\}$`; si el paso falla sin producirla, escribe una línea fija que
remite al log. Así el summary nunca reproduce otro contenido de stderr. No se propaga
stdout/stderr del scanner, rutas, commits, dependencias ni snippets, y no se suben
artefactos.

## Cobertura e integridad

- Inventario independiente desde Git: rutas originales, bytes, SHA-256 y exclusiones explícitas.
- Semgrep: `.js/.jsx/.mjs/.cjs` usan JavaScript; `.ts/.tsx` usan TypeScript, conservando TSX.
  `.mts/.cts` se exportan con sufijo `.ts`, sin modificar bytes, hashes ni identidad original.
  No se usa `--scan-unknown-extensions`; el precheck y el scan comparten selección de analizador.
- Los nombres planos evitan configuración e ignores del target; `.min.js` y `.d.ts` también se analizan.
- El precheck usa dos workers para las dos CPU del contenedor y un presupuesto definido por código
  confiable: `min(300 s, 120 s + 0,25 s × número de archivos)`, incluidas las verificaciones de integridad.
  Cada invocación conserva su máximo de 10 s. El tope deja 300 s del límite de 600 s de la etapa
  para instalación, scan y demás trabajo; no los garantiza individualmente. Timeout, error o cobertura
  incompleta bloquean; el target no puede configurar la fórmula ni excluir archivos. Tras cada parseo
  se termina su grupo POSIX, incluso si tuvo éxito; ante fallo o timeout se aplica SIGTERM y después SIGKILL.
  La limpieza completa tiene un máximo compartido de 0,75 s: si no termina, el gate falla sin esperar a
  zombies indefinidamente. Fuera de POSIX se termina el proceso directo.
- Cada workflow se pasa explícitamente a zizmor con `--strict-collection --no-config --no-ignores`.
  `--no-exit-codes` conserva los fallos operativos; comentarios de supresión no eliminan avisos.
- Versiones, locks, fuentes y cinco archivos de control se comprueban; el resultado se liga al inventario.
  Solo salen regla, ruta, línea, advisory y cobertura: no AST, mensajes, snippets ni stderr del scanner.
- Un repositorio sin JS/TS o sin workflows falla por alcance vacío; no se presenta como análisis completo.

## Artefactos y pruebas

`tool-artifacts.json` fija las 67 URLs, tamaños y SHA-256 (66 wheels Semgrep y uno zizmor).
`semgrep-linux-py312.lock` y `zizmor-linux.lock` exigen instalación offline, hashes, wheels-only y sin resolución.
Runtime: `docker.io/library/python@sha256:2ed6491b93cd49272ee6de2b5a38440c3448360322c089fc23e370722d74179d`.
La procedencia y los límites originales están en `tool-distributions.json`, `semgrep-resolution.json` y
[la investigación del parser](parser-investigation-report.md). Integridad no significa benignidad ni build attestation.

Resultados locales de esta preparación:

- Matriz real Semgrep: ocho extensiones válidas, ocho rechazos malformados y ocho avisos positivos esperados.
- Cinco fixtures: once avisos exactos, incluidos archivo oculto, `nosemgrep` y `.semgrepignore` hostiles.
- Baseline ajustada: 66 fuentes, 101 exclusiones, cero hallazgos. Candidato de borradores: 87 fuentes,
  122 exclusiones, cero hallazgos en ese snapshot temporal.
- `ProviderLogo.tsx` recibió únicamente el cambio equivalente de regexp autorizado por el usuario;
  su literal original disparaba un rechazo del parser. Pruebas de equivalencia y re-scan correctos.
- CLI E2E real del candidato: 87 fuentes Semgrep y tres workflows zizmor, cero hallazgos y limpieza comprobada.
- zizmor aislado: tres workflows actuales sin hallazgos; fixture positivo conservado pese a supresión;
  sintaxis incorrecta, esquema inválido y archivo vacío rechazados. Workflow candidato: cero hallazgos.
- CLI real de provisionado: 67 descargas HTTPS verificadas de nuevo desde disco, sin ejecutar artefactos.
- Frontend: 219 tests; suite Node y build correctos en las comprobaciones registradas. Verificar nuevamente
  cualquier candidato posterior. Las pruebas no equivalen a una ejecución de este workflow en GitHub.

El entrypoint zizmor tiene pruebas funcionales, pero su autor escribió implementación y tests juntos;
la sustitución temporal por un stub **no** se acredita como TDD. Las correcciones posteriores sí conservan
RED→GREEN observado. No se recortan pruebas para reducir el tamaño de revisión.

## Adopción pendiente

1. Revisar y publicar las unidades del [plan de integración](integration-plan.md), con sus tests y docs.
2. Elegir el SHA completo e inmutable que contiene el runner/política/herramientas revisados.
3. Sustituir `UNPUBLISHED_REVIEW_REQUIRED` en `code-safety.yml`, volver a verificar y regenerar el plan bootstrap.
4. Obtener aprobación aparte para push/PR y para el apply exacto; los commits locales ya están autorizados. No auto-merge.

`code-safety.yml` está fuera de `.github/workflows` y falla con exit 2 sin una baseline revisada.
`bootstrap.json` únicamente declara la copia futura con `ensure`; no ejecutarlo con apply ahora.
Los pins de checkout/setup-node son los previamente revisados. El runner hospedado y el major Node son
plataforma administrada, no pins herméticos. Rollback futuro: retirar solo esta capa mediante cambio revisado.

## Migración para consumidores (baseline fijada)

Quienes consuman `code-safety.mjs` desde un `TRUSTED_BASELINE` (p. ej. cadencia) deben
actualizar esa baseline a un commit que incluya este cambio. Al hacerlo:

- `0` continúa significando run resuelto (con o sin findings); no se añade un exit de hallazgo.
- `2` pasa a significar error de contrato determinista: relanzar no ayudará.
- El nuevo `3` indica infraestructura: relanzar puede servir, si la política del consumidor
  lo permite. `tamper` (exit 2) no debe reintentarse jamás.
- El workflow de ejemplo ahora escribe el diagnóstico de campos cerrados en
  `$GITHUB_STEP_SUMMARY` además de stderr. Los consumidores que subían artefactos con el
  detalle deben retirarlos: el contrato no incluye texto libre ni salidas del scanner.
