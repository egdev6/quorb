# Code signing policy — Política de firma de código

[English](./code-signing.en.md) · [Política de privacidad](./privacy.md)

## Estado actual

Quorb tiene licencia MIT y su código es público. Los instaladores de Windows,
macOS ARM64 y Linux x64 están en [GitHub Releases](https://github.com/egdev6/quorb/releases).
Esta página describe la configuración de firma y la evidencia histórica de
macOS; no certifica el estado actual de cuentas ni servicios externos.

[Release](../.github/workflows/release.yml) exige firma minisign de Tauri para
los artefactos del updater de Windows y prepara un borrador desde un SHA
validado. Esa firma protege la integridad del updater; **no es Authenticode de
Windows**. El workflow no configura Authenticode para la app ni los
instaladores; Windows puede mostrar un aviso de editor desconocido.

El [workflow de preview](../.github/workflows/macos-preview.yml) prepara una preview
sin Developer ID ni notarización; su configuración no prueba que se haya ejecutado
ni que exista una descarga o una GUI validada. Minisign no sustituye esos controles.

La [issue #20](https://github.com/egdev6/quorb/issues/20), aprobada como antecedente
de firma, no acredita una integración completada. Este documento no solicita
SignPath ni acredita patrocinio, certificado Authenticode, cumplimiento o cierre
de esa issue.

## Release macOS con Developer ID

Evidencia histórica (2026-10-31, anterior al workflow unificado):
[v0.8.0](https://github.com/egdev6/quorb/releases/tag/v0.8.0) publica el DMG ARM64
firmado/notarizado y `.dmg.sha256`, para **macOS 15+, Apple Silicon (M1+)**.
El [productor 41067808525](https://github.com/egdev6/quorb/actions/runs/41067808525)
preparó y envió el checkpoint. El [diagnóstico 41230153171](https://github.com/egdev6/quorb/actions/runs/41230153171)
confirmó `Accepted`, `jobId` `e7b22172-716e-4176-a023-2d1d916d6823` y SHA-256 del DMG enviado:
`224b37f9b3e6d134f7d408ed06995792af73fa05c41ee79eb2e20edc476800be`.
El [resume 41233474221](https://github.com/egdev6/quorb/actions/runs/41233474221)
completó verificación, stapling, staging final y adjunto del DMG, incluido
Gatekeeper en el runner CI, no la prueba GUI en un Mac real.

La compilación firmada de macOS ahora corre en **Actions → [Release](../.github/workflows/release.yml)**.
Ejecuta Release en `main` con la `version` estable sin `v` y el `source_sha`
completo en minúscula del commit fusionado. El preflight valida la fuente
antes de lanzar los jobs de Windows, macOS y Linux. Si Windows termina bien,
el job final prepara un único borrador y adjunta los assets de Windows y los
paquetes y checksums de Linux si se verificaron. El borrador de Windows se
prepara aunque fallen macOS o Linux; el resumen muestra el resultado de ambos.

El job de firma depende de ese preflight y conserva el Environment protegido
`macos-signing` (reviewer `egdev6`, rama `main`), sin cambiar sus reglas. El build
solo recibe `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD` y
`APPLE_SIGNING_IDENTITY`. Elimina del proceso hijo todas las credenciales
`APPLE_API_*`, `APPLE_ID`, `APPLE_PASSWORD` y `APPLE_TEAM_ID`: Tauri firma pero
omite su notarización automática. Build ARM64, mínimo macOS 15.0.

Verifica firmas Developer ID de app y DMG, autoridad y team `SRD8T33RU5`, y retiene
solo DMG firmado y manifiesto estricto **antes** de escribir `.p8` o enviar a Apple.
Checkpoint inmutable `macos-notary-checkpoint-<run_id>-<attempt>`, retención **14 días**.
Después envía el DMG exterior una vez sin `--wait`, guarda UUID y recibo separado
`macos-notary-receipt-<run_id>-<attempt>` con artifact ID/digest.
**Enviar a Apple no completa la release.** Release solo envía en el primer
intento; las reejecuciones omiten el job de macOS y no vuelven a enviar.
`APPLE_API_KEY_P8`, `APPLE_API_KEY` y `APPLE_API_ISSUER` solo llegan al step de envío;
clave exclusiva `0600` en `RUNNER_TEMP`, cleanup al salir y `always()`.

Cuando Apple indique `Accepted`, ejecuta **Actions → [macOS notarization resume](../.github/workflows/macos-release-resume.yml)**
en `main` con `source_run_id` y `source_run_attempt` del checkpoint de Release
(intento `1`), la misma `version` y el mismo `source_sha`, y marca `publish`.
Aprueba `macos-signing` cuando se solicite. El preflight localiza y fija el
borrador por versión y SHA exacto. Antes de usar credenciales de Apple, resume
valida la procedencia y el contenido del workflow productor, exige que coincida
el digest del ZIP, limita la extracción a archivos esperados y contrasta el
manifiesto con valores externos. No necesita el certificado privado ni
recompila, re-firma o reenvía. `In Progress` o `Accepted` sin log disponible
queda **pending**, sin adjuntar archivos. Un rechazo muestra issues saneados
y falla. `Accepted` exige `jobId` y `sha256` del log iguales al UUID y el DMG
original. Ambos son obligatorios; el diagnóstico y resume de v0.8.0
verificaron ese vínculo con Apple en CI.

Solo grapa el DMG retenido, verifica firma/ticket y Gatekeeper, monta readonly con
plist real y valida la `Quorb.app` contenida (autoridad/team, bundle ID, versión,
ARM64, mínimo macOS, rutas/symlinks y Gatekeeper); siempre intenta desmontar. No
repaqueta la app. Calcula SHA256 final distinto del hash de entrada y digest ZIP.
El certificado documentado caduca **2027-11-28**, sin certificar su validez actual.

`publish` es **false** por defecto y autoriza adjuntar archivos, no publicar
la release. Los jobs que consultan el borrador necesitan `contents: write`
para verlo. Solo el job de adjunto sube archivos, con `publish: true`, un
resultado `Accepted` verificado y el entorno aprobado. Comprueba el ID y
digest del artefacto final y revalida el ID del borrador, la fuente y los
nombres de assets antes de añadir `Quorb_<version>_aarch64.dmg` y su `.sha256`
sin sobrescribir. El rollback solo puede borrar el ID propio del DMG recién
subido.

**No publiques el borrador antes de que resume adjunte ambos archivos.
Resume rechaza una release ya publicada.** Después del adjunto, el propietario
revisa todos los assets y publica el borrador. Ningún workflow lo hace público.

Un productor cancelado con checkpoint válido y envío verificable se puede
reanudar. Si el envío se interrumpió antes del recibo, investiga con
diagnostics/history/info/log: **no reenvíes ni enlaces por nombre**.
`submission_id` es opcional, solo para recuperar con UUID y hash coincidentes
en el log de Apple. Si se ha perdido el artefacto o Apple rechaza el DMG, hay
que acordar la recuperación por separado; no hay rebuild automático. Consulta
[la recuperación de macOS](./build-macos.md#cancelación-ambigüedad-y-expiración)
y [la de Linux](./release-linux.md#recover-a-linux-failure) si fallan sus jobs.

La evidencia nativa complementa los tests Linux simulados; no demuestra la primera
descarga por navegador, cuarentena, instalación ni GUI en un Mac real, pendientes
en [#118](https://github.com/egdev6/quorb/issues/118); no quitar cuarentena.
El éxito en CI no certifica validez universal o futura del certificado ni implica
secretos nuevos o cambios de Environment. Futuras ejecuciones y publicaciones
requieren autorización separada.

## Responsabilidades

El mantenedor es [Enrique Gómez Navarro (@egdev6)](https://github.com/egdev6).
Para una futura integración Authenticode hay que confirmar quién revisa las
contribuciones externas y quién aprueba cada solicitud; no se presenta aquí un
aprobador operativo de Authenticode. El entorno macOS se describe arriba.
MFA para el repositorio y el servicio de firma debe verificarse como requisito
previo: esta revisión local no comprueba que esté activado en ninguna cuenta.

## Compromisos de firma

Requisitos propuestos para una futura integración Authenticode, **no controles
ya implantados**:

- Firmar solo binarios propios compilados desde el repositorio público, no
  ejecutables de terceros como si fueran Quorb.
- Revisar contribuciones externas, incluidos scripts de build y CI.
- Vincular cada solicitud a una compilación automatizada verificable y su commit.
- Exigir aprobación manual del responsable confirmado para cada solicitud.
- Exigir producto `Quorb` y versiones coherentes en los metadatos.
- Verificar las firmas recibidas antes de publicar; generar firmas del updater y
  checksums sobre los artefactos finales con Authenticode, no los bytes anteriores.
- Mantener credenciales de firma fuera del repositorio y la aplicación.

Si SignPath aprueba el proyecto, publicar su atribución requerida en las páginas
principal y de descarga/release: «Free code signing provided by
[SignPath.io](https://about.signpath.io), certificate by
[SignPath Foundation](https://signpath.org)».
Es una **atribución futura**, no una declaración de patrocinio actual.

## Antes de solicitar o integrar

Confirmar licencias de dependencias, [privacidad](./privacy.md), avisos de instalación
y desinstalación frente a las [condiciones de SignPath](https://signpath.org/terms.html).
Verificar sus requisitos vigentes y publicar la política en las páginas principal
y de descarga/release antes de afirmar cumplimiento. Los enlaces externos no se
han comprobado por red. Integración y publicación requieren aprobación separada.

SignPath decide la aceptación; bajo esa modalidad, el editor sería SignPath
Foundation, no el mantenedor personalmente. Una firma válida no garantiza la
ausencia de todos los avisos de Windows.

## Contacto

[egdev6@gmail.com](mailto:egdev6@gmail.com) para dudas sobre firma o seguridad.
No incluyáis claves privadas, contraseñas ni tokens de proveedores.
