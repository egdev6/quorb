# Compilación y comprobación de macOS ARM64

## Estado y alcance

El workflow está en `.github/workflows/macos-ci.yml`, materializado desde
`.github/security-drafts/macos-ci.yml` mediante un plan de bootstrap aprobado.
Las pruebas exigen igualdad exacta entre esa fuente revisada y el workflow.
No cambia CI de Windows, Rust ni los iconos.

**Evidencia del 2026-10-31, anterior al workflow unificado:** [v0.8.0](https://github.com/egdev6/quorb/releases/tag/v0.8.0)
publica `Quorb_0.8.0_aarch64.dmg` y `Quorb_0.8.0_aarch64.dmg.sha256`,
con Developer ID y notarización, para **Apple Silicon (M1+), macOS 15+**.
El [productor 41067808525](https://github.com/egdev6/quorb/actions/runs/41067808525)
preparó y envió el checkpoint firmado. El [diagnóstico 41230153171](https://github.com/egdev6/quorb/actions/runs/41230153171)
confirmó `Accepted`, `jobId` `e7b22172-716e-4176-a023-2d1d916d6823` y SHA-256 del DMG enviado:
`224b37f9b3e6d134f7d408ed06995792af73fa05c41ee79eb2e20edc476800be`.
El [resume 41233474221](https://github.com/egdev6/quorb/actions/runs/41233474221)
completó verificación, stapling, staging final y publicación. Gatekeeper pasó en
el runner CI; no equivale a descarga por navegador, cuarentena, instalación ni GUI
en un Mac real, pendientes en [#118](https://github.com/egdev6/quorb/issues/118).

## Primer arranque: idioma antes de la interfaz (#234)

El formato de instalación sigue siendo **DMG**. En un primer arranque sin elección
previa, la primera UI propia de Quorb es el selector explícito **Español / English**:
la tira, el panel, la bandeja, Ajustes y los asistentes esperan a que se elija.
Los diálogos del sistema operativo quedan fuera de este orden.

La elección se guarda y se aplica con el mismo flujo de selector que en Linux,
antes de abrir la interfaz principal. Cerrar sin elegir termina Quorb sin guardar
la elección; el selector reaparece al volver a abrir. Una actualización o
reinstalación que conserve la configuración con una elección guardada no vuelve a
preguntar. El idioma se puede cambiar después en **Ajustes**.

**Comprobaciones automatizadas:** los tests de Rust cubren el gate de arranque
para macOS/Linux/Windows, la elección previa, la prioridad del selector ante una
segunda instancia y la creación diferida de la tira; los tests de frontend cubren
el selector reutilizado. No acreditan ejecución de la GUI de macOS.

**Comprobación manual en macOS (modo de desarrollo, configuración aislada):**
confirmados el selector inicial sin tira, panel ni bandeja previos; persistencia
al reabrir con la misma configuración; cierre sin elegir y nueva aparición del
selector; cambio Español / English desde Ajustes conservado al reiniciar.
Esta evidencia no equivale a instalar un DMG ni a realizar una actualización o
reinstalación. No se ha ejecutado esa comprobación de distribución.

## Actualizaciones en macOS

Todos los builds actuales de macOS usan actualización manual: Ajustes muestra la
versión actual, sin buscar, instalar ni sondear actualizaciones. La política viene
del binario; el plugin updater no se registra y sus permisos solo se conceden en
Windows/Linux. Windows conserva su updater nativo. Si la política no se puede
resolver, las acciones quedan bloqueadas hasta reiniciar.
Esta política de actualizaciones no publica por sí misma una preview ni acredita funcionamiento de la GUI.

## Fundamentos del mecanismo de preview unsigned

La configuración macOS fija `bundle.macOS.minimumSystemVersion` en **15.0**.
El verificador exige el mismo `LSMinimumSystemVersion` en `Info.plist` y lo reporta.
Es un objetivo de compilación macOS 15+, no evidencia de instalación ni de GUI; no acredita soporte para macOS 12.
La biblioteca pura `scripts/macos-preview-policy.mjs` valida datos inyectados de fuente y checks,
construye un manifiesto determinista unsigned-preview y compara readback y SHA-256 de bytes del DMG.
Exige main, versión exacta y SHA fuente = workflow = HEAD; solo autoriza los cuatro checks nombrados,
completos, únicos, exitosos y de GitHub Actions. No verifica todas las protecciones de GitHub.
El adaptador `scripts/macos-preview-preflight.mjs` obtiene HEAD real y checks REST antes de autorizar la fuente.
El contrato fija ARM64, actualización manual, sin Developer ID ni notarización y retención de 14 días:
la retención del artifact/manifiesto no implica que la aplicación expire; el digest del ZIP no es el hash del DMG.
Pruebas sin red ni GUI: `node --test scripts/macos-preview-policy.test.mjs scripts/verify-macos-bundle.test.mjs scripts/macos-ci.test.mjs`.
El workflow de preview solo se materializa tras aprobar su plan; uploads y readback real requieren ejecución autorizada.
Este contrato de preview unsigned es independiente de la release firmada descrita arriba; sus pruebas no acreditan por sí mismas una preview macOS lista.

## Preflight de fuente: CLI preparatoria

`node scripts/macos-preview-preflight.mjs` requiere `GITHUB_REPOSITORY=egdev6/quorb`, `GITHUB_REF=refs/heads/main`,
`GITHUB_SHA`, `PREVIEW_SOURCE_SHA`, `PREVIEW_VERSION` y `GH_TOKEN` de solo lectura suministrado en runtime al futuro step.
Exige SHA iguales a HEAD y versión estable exacta de `package.json`; consulta una vez los checks de GitHub, sin redirects.
La lectura tiene límite de 1 MiB y plazo de 10 segundos; falla cerrada ante respuestas incompletas o checks no válidos.
Devuelve únicamente JSON con `sourceSha` y `version`, o error saneado con salida no cero; no escribe archivos.
Las pruebas usan Git/API inyectados, sin red real: no acreditan por sí mismas una consulta GitHub real.
No habilita workflows ni entrega una preview operativa; no crea tokens, artifacts, manifiestos ni uploads.

## Staging y readback local: CLI preparatoria

`node scripts/macos-preview-artifact.mjs stage` prepara solo un bundle ya compilado y verificado; no construye ni sube nada.
El modo `readback` solo lee una descarga ya existente: no descarga artifacts ni consulta GitHub.
Ambos exigen las variables de fuente del preflight (sin `GH_TOKEN`), HEAD real y versión exacta de `package.json`.
Productor fijo: `src-tauri/target/macos-preview-upload`; descarga separada: `src-tauri/target/macos-preview-download`.
Exigen DMG, `manifest.json` y `README.md` sin extras/symlinks; staging exclusivo, sin sobrescribir ni limpiar fallos parciales.
El README fuente es [la guía bilingüe de preview](macos-preview-README.md); staging copia sus bytes sin alterarlos.
Readback compara manifiesto canónico, bytes/hash DMG y README con la fuente; devuelve solo SHA y versión validados.
Estas pruebas de filesystem simulado no acreditan uploads, descargas reales, GUI ni una preview operativa.

## Preview manual: activación controlada por plan

`.github/security-drafts/macos-preview.yml` es la fuente revisable; el destino
`.github/workflows/macos-preview.yml` solo puede crearse tras aprobar el plan/hash de bootstrap.
El contrato exige igualdad byte a byte entre fuente y activo, sin omitir la integración.
Solo ejecución manual en main, versión estable exacta de `package.json` y SHA completo de HEAD main.
Preflight antes de Rust/instalación/build exige los cuatro checks del SHA exacto; no espera ni repite suites.
`npm run app:build:mac` usa Tauri; `beforeBuildCommand` ya ejecuta `npm run build` (TypeScript/Vite).
Después: staging, upload inmutable de tres archivos, download por nombre en el mismo run y readback.
Solo `contents: read`/`checks: read`; `GH_TOKEN` solo en preflight, checkout sin persistencia y retención de 14 días.
La configuración y las pruebas de este mecanismo de preview no acreditan por sí solas su ejecución ni uploads/descargas reales. No confundirlo con la release firmada.
La guía enlazada describe cómo obtener/verificar/informar sin quitar cuarentena; no acredita seguridad.

## Release macOS reanudable: operación y evidencia

[Release](../.github/workflows/release.yml) y
[macOS notarization resume](../.github/workflows/macos-release-resume.yml)
tienen fuentes revisables byte a byte en `.github/security-drafts/`. Se
ejecutan manualmente desde `main` y conservan el entorno protegido
`macos-signing` (reviewer `egdev6`, rama `main`).

### 1. Preparar el borrador y enviar una vez

Ejecuta **Actions → Release** en `main` con `version` estable sin `v` y
`source_sha` completo (40 caracteres hexadecimales en minúscula) del commit
fusionado. El preflight valida ancestría en `origin/main`, manifiestos, notas,
colisión de tag y clave pública del updater de Windows antes de compilar o
firmar. No crees el tag de antemano.

Windows, macOS y Linux compilan en paralelo. Aprueba `macos-signing` para el
job de macOS. Si Windows tiene éxito, el job final prepara un único borrador
`v<version>` ligado al `source_sha` con los instaladores y firmas de Windows y
`latest.json`. Adjunta también los paquetes Linux verificados y sus `.sha256`
si Linux tiene éxito. Si macOS o Linux falla, el borrador de Windows se
prepara igualmente y el fallo queda visible en el run. Para un fallo de Linux,
[reejecuta los jobs fallidos](./release-linux.md#recover-a-linux-failure)
con la misma fuente; el reintento no vuelve a enviar el DMG a Apple.

El build ARM64 nativo usa macOS 15, Node 22, Rust stable y mínimo macOS **15.0**.
Solo recibe certificado, contraseña e identidad Developer ID. El helper elimina
del entorno hijo **todas** las variables `APPLE_API_*`, `APPLE_ID`,
`APPLE_PASSWORD` y `APPLE_TEAM_ID`, incluso si fueran heredadas. Según el código
Tauri CLI 2.12.1 / bundler 2.10.1 revisado, la app se firma antes de detectar
credenciales ausentes y omitir notarización; el DMG se firma por separado.

Tras verificar metadata/ARM64, integridad del DMG y firmas Developer ID de app y
DMG (team `SRD8T33RU5`), guarda solo DMG firmado + `manifest.json` en
`macos-notary-checkpoint-<run_id>-<attempt>`. Upload inmutable, retención **14 días**,
antes de escribir `.p8` o llamar a Apple. El manifiesto liga repositorio, workflow
path/SHA, source SHA, versión, run/attempt, nombre, tamaño y SHA-256 de los bytes
enviados. No contiene claves ni certificado privado.

Solo después del upload, `notarytool submit` envía ese mismo DMG sin `--wait`,
sin polling ni reintentos. **Solo ocurre en el intento `1` del run de
Release**; el job de macOS se omite en reejecuciones. El UUID se registra en el
resumen y el artefacto separado `macos-notary-receipt-<run_id>-<attempt>`
guarda UUID, hash del DMG y el ID/digest del checkpoint. La `.p8` exclusiva
`0600` en `RUNNER_TEMP` se elimina al salir y mediante cleanup `always()`.
El job de macOS no tiene `contents: write`. Release no espera a Apple ni
adjunta el checkpoint al borrador.

### 2. Reanudar y adjuntar sin compilar ni volver a enviar

Cuando Apple indique `Accepted`, ejecuta **Actions → macOS notarization resume**
en `main` con `source_run_id` y `source_run_attempt` del intento de Release que
retuvo el checkpoint (`1` aunque se hayan reejecutado otros jobs), la misma
`version` y el mismo `source_sha`. Marca `publish` y deja `submission_id` vacío
salvo para recuperación. Aprueba `macos-signing` cuando se solicite para los
jobs de verificación y adjunto. Resume no requiere el certificado Developer ID
privado, solo las tres credenciales API en el paso de consulta.

El preflight localiza por versión y fija el ID del borrador de GitHub. Debe
coincidir el `target_commitish` con el SHA exacto y no pueden existir ya el DMG
ni su checksum. El borrador puede no tener tag; si lo tiene, debe apuntar al
SHA validado. Los jobs que consultan el borrador necesitan `contents: write`
para verlo. Una release ya publicada no es un destino válido.

Antes de usar credenciales de Apple, resume valida el run propio/headrepo,
`main`, evento, workflow path/ID y SHA ancestro aprobado; exige además que los
bytes del workflow productor de Release coincidan con los actuales. No acepta
un productor antiguo/incompatible. Resuelve artefactos por run/attempt, nombre
único, ID, vínculos API, tiempos de intento y expiración; **un run cancelado con
checkpoint válido es recuperable** si se puede vincular al envío. Exige run
terminado, no conclusión `success`. Descarga el ZIP crudo con API autenticada,
verifica su digest antes de extraer y admite solo archivos esperados: sin rutas,
symlinks, duplicados, extras, bombas o tamaños excesivos (DMG ≤512 MiB).
Compara el manifiesto con valores externos del run, no con sus propias
declaraciones.

- `In Progress` o `Accepted` sin log disponible: **pending**, no adjunta el
  DMG; reanuda más tarde con el mismo run e intento.
- `Invalid`/`Rejected`: muestra issues JSON acotados/saneados y falla; no reenvía.
- `Accepted`: el log debe contener `jobId` igual al UUID y `sha256` igual al DMG
  **previo** al staple. Ausente o distinto falla cerrado. Además del fixture
  sintético, el diagnóstico de v0.8.0 confirmó ese campo y resume verificó el
  vínculo UUID/hash; no se puede omitir esa comprobación.

Después de `Accepted` grapa el ticket **solo al DMG retenido**. No recompila,
re-firma, pega tickets a la app ni reempaqueta. Verifica firma/ticket del DMG
y Gatekeeper; lo monta con `hdiutil attach -readonly -nobrowse -plist` en un
directorio controlado. Analiza el plist real y valida la `Quorb.app` contenida:
rutas/symlinks, Developer ID/team, bundle ID `es.egdev.quorb`, versión, ARM64,
mínimo macOS 15.0 y Gatekeeper. Siempre intenta desmontar. Un error de
red/Gatekeeper o cleanup falla cerrado.

`publish` es `false` por defecto. Sin marcarlo se retiene el resultado
verificado como artefacto privado; para adjuntar, ejecuta otro resume con
`publish` marcado. Solo `publish: true`, un resultado `Accepted` verificado y
la aprobación del entorno habilitan el adjunto. El job verifica de nuevo el
ZIP final por ID/digest y el hash final ligado a la salida del job verificador.
Revalida el ID del borrador y la ausencia de colisiones inmediatamente antes
de adjuntar `Quorb_<version>_aarch64.dmg` y su `.sha256` sin sobrescribir. Si
falla la suma, el rollback solo puede borrar el ID del DMG subido por esa
invocación. Una respuesta ambigua requiere inspeccionar los assets antes de
reintentar. Son tres hashes distintos: **ZIP del artefacto**, **DMG enviado**
y **DMG final con ticket**.

### 3. Revisar y publicar el borrador

`publish` solo autoriza adjuntar archivos al borrador; no publica la release.
**No hagas público el borrador antes de que resume adjunte el DMG y su
`.sha256`: resume rechaza una release ya publicada.** El propietario revisa
el conjunto de assets de Windows, Linux y macOS y publica después, según el
[procedimiento para mantenedores](../CONTRIBUTING.md#publicar-mantenedores).

### Cancelación, ambigüedad y expiración

Conserva el run ID/attempt, ID/digest del checkpoint y UUID. Si el envío se
interrumpe antes del recibo pero ya existe el checkpoint, usa
[macOS notarization diagnostics](#consultar-una-notarización-sin-reenviarla)
para consultar `history`, `info` y `log`. **No reenvíes el DMG** ni des por
válido un vínculo por nombre o fecha. Si localizas el UUID, indícalo como
`submission_id` de recuperación en resume con el run e intento originales.
Solo un log de Apple con UUID y hash coincidentes autoriza continuar.

Si falta el checkpoint (retención de **14 días**) o Apple rechaza el DMG,
deja el borrador sin publicar. Resume no reconstruye ni sustituye bytes.
Tras diagnosticar la causa y aclarar el estado del envío con Apple, el
propietario puede autorizar un nuevo **Release**; reejecutar el run no sirve
para volver a compilar macOS. No hagas otro envío para resolver un estado
ambiguo. Si cambia el `source_sha`, prepara una nueva versión en lugar de
reutilizar el borrador ligado al SHA anterior.

El intento 3 del run `40949608906`, anterior a este protocolo, esperó en
Tauri `Notarizing` hasta cancelación y no publicó DMG; no se presume que
tenga un checkpoint recuperable.

Las pruebas Linux con procesos/HTTP/filesystem y ZIP/plist sintéticos se complementan
con la ejecución nativa de v0.8.0 enlazada arriba: firma, Apple, artefactos y
Gatekeeper en CI. Certificado documentado: caduca **2027-11-28**; el éxito de
ese run no certifica su validez universal o futura. Siguen pendientes primera
descarga por navegador, cuarentena, instalación y GUI en Mac real de
[#118](https://github.com/egdev6/quorb/issues/118), sin retirar cuarentena.
Esta evidencia no implica secretos nuevos ni cambios de entorno; futuras
ejecuciones y publicaciones requieren autorización separada.

## Consultar una notarización sin reenviarla

El workflow manual `.github/workflows/macos-notary-diagnostics.yml` consulta
Apple sin compilar, firmar, enviar nuevos paquetes ni publicar assets. Solo corre
en `main`, con `contents: read`, aprobación del Environment `macos-signing` y
las tres credenciales de API existentes; no recibe el certificado de firma.

1. Ejecuta **Actions → macOS notarization diagnostics** en `main`, dejando
   `submission_id` vacío para listar hasta 20 envíos recientes con sus IDs,
   fechas, nombres y estados. Requiere aprobación separada para usar las
   credenciales; preparar el workflow no autoriza ejecutarlo.
2. Localiza el envío por UUID. Si falta el recibo, usa nombre y fecha solo para
   buscar un candidato. Ejecuta de nuevo con ese UUID en `submission_id` para
   consultar `info` y, si terminó (`Accepted`, `Invalid` o `Rejected`), su `log`.
3. Si sigue `In Progress`, conserva el ID y consulta más tarde, sin reenviar.
   Si Apple lo acepta, comprueba el UUID y el SHA-256 del log contra el DMG
   retenido antes de reanudar. Si lo rechaza, revisa el log antes de cambiar
   firma o credenciales.

Cada consulta tiene un límite de 120 segundos; el job, 10 minutos. La clave `.p8`
temporal se crea con permisos `0600` y se elimina al salir y en un step de limpieza
`always()`. No se imprimen credenciales ni stderr crudo de la herramienta. Los
resultados de Apple quedan en el log del job (visibilidad del repositorio): no
pegues allí ni en los inputs claves o valores secretos. Un resultado `Accepted`
solo describe ese envío: no adjunta el DMG ni reemplaza las verificaciones de
resume ni Gatekeeper en un Mac real. El diagnóstico de v0.8.0 confirmado arriba
obtuvo `Accepted` con UUID/hash; el resume de aquel run adjuntó el DMG. Los tests
locales requieren Python 3 además de Node y simulan `notarytool`, sin usar
secretos reales ni acceder a la red.

## Ejecución prevista de CI macOS (sin cambios)

- PR (incluidos forks), push a `main` y ejecución manual; permiso `contents: read`.
- Runner `macos-15` nativo ARM64, Node 22 y Rust stable; límite de 30 minutos.
- Cancela ejecuciones obsoletas del mismo workflow/ref; sin caché ni credenciales persistidas.
- Registra SHA, sistema y versiones; exige `uname -m = arm64`, Node `arm64` y host Rust `aarch64-apple-darwin` antes de instalar dependencias.
- Ejecuta `npm ci`, `npm test`, `npm run typecheck`, `npm run build` y `cargo test --locked` en `src-tauri`.
- Construye con `npm run app:build:mac`, sin sustituir sus targets; después ejecuta `node scripts/verify-macos-bundle.mjs`.
- No firma, publica, sube artifacts ni usa secretos. No configura ni desbloquea Keychain.
- Los tests existentes de Keychain usan su propia clave y deben fallar normalmente si encuentran un problema.

## Evidencia y límites

El verificador exige exactamente una `.app` y una `.dmg` en `src-tauri/target/release/bundle`.
Comprueba versión de `package.json`, identificador `es.egdev.quorb`, nombre seguro del ejecutable y cabecera Mach-O ARM64 nativa; rechaza symlinks en las rutas comprobadas.
Lee `Info.plist` con `plutil`; ejecuta `hdiutil verify` sin montar el DMG y registra su SHA-256 junto al SHA fuente de 40 hexadecimales (`GITHUB_SHA`).
No abre ni ejecuta la aplicación. La integridad del DMG **no demuestra** que contenga esa `.app`, ni que funcione la GUI.
Las pruebas locales usan fixtures en memoria y comandos inyectados: `node --test scripts/verify-macos-bundle.test.mjs scripts/macos-ci.test.mjs`.
La release enlazada aporta compilación y herramientas nativas en CI, no ejecución local de la GUI. Un workflow configurado no acredita por sí solo un resultado verde.
Este verificador aislado no acredita un rango de versiones de macOS soportadas ni constituye por sí mismo una preview o release.
