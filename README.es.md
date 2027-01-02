<!-- egdev:lang:start -->
<p align="right">
  <a href="./README.md"><img src="https://img.shields.io/badge/English-1F1F1F?style=for-the-badge&labelColor=0A0A0A&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MCAzMCI%2BPGNsaXBQYXRoIGlkPSJ0Ij48cGF0aCBkPSJNMzAsMTVoMzB2MTV6djE1aC0zMHpoLTMwdi0xNXp2LTE1aDMweiIvPjwvY2xpcFBhdGg%2BPHBhdGggZD0iTTAsMHYzMGg2MHYtMzB6IiBmaWxsPSIjMDEyMTY5Ii8%2BPHBhdGggZD0iTTAsMCA2MCwzME02MCwwIDAsMzAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI2Ii8%2BPHBhdGggZD0iTTAsMCA2MCwzME02MCwwIDAsMzAiIGNsaXAtcGF0aD0idXJsKCN0KSIgc3Ryb2tlPSIjQzgxMDJFIiBzdHJva2Utd2lkdGg9IjQiLz48cGF0aCBkPSJNMzAsMHYzME0wLDE1aDYwIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMTAiLz48cGF0aCBkPSJNMzAsMHYzME0wLDE1aDYwIiBzdHJva2U9IiNDODEwMkUiIHN0cm9rZS13aWR0aD0iNiIvPjwvc3ZnPg%3D%3D" alt="English" /></a>
  <img src="https://img.shields.io/badge/Espa%C3%B1ol-FF0036?style=for-the-badge&labelColor=0A0A0A&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3NTAgNTAwIj48cmVjdCB3aWR0aD0iNzUwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2M2MGIxZSIvPjxyZWN0IHdpZHRoPSI3NTAiIGhlaWdodD0iMjUwIiB5PSIxMjUiIGZpbGw9IiNmZmM0MDAiLz48L3N2Zz4%3D" alt="Español" />
</p>
<!-- egdev:lang:end -->

<!-- egdev:header:start -->
<img src="./.github/assets/banner.png" alt="Quorb banner" width="100%" />

<div align="center">

[![Version](https://img.shields.io/github/package-json/v/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036&label=version)](https://github.com/egdev6/quorb/blob/main/package.json)
[![Stars](https://img.shields.io/github/stars/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](https://github.com/egdev6/quorb/stargazers)
[![Issues](https://img.shields.io/github/issues/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](https://github.com/egdev6/quorb/issues)
[![License](https://img.shields.io/github/license/egdev6/quorb?style=for-the-badge&labelColor=0A0A0A&color=FF0036)](./LICENSE)

</div>
<!-- egdev:header:end -->

# Quorb

Tus cuotas de IA, siempre a la vista: consumo, capacidad disponible y gasto de tus suscripciones y APIs de IA en Windows, macOS y Linux.

## Descargas

| Plataforma | Instalador (última release) |
| --- | --- |
| Windows x64 | [Descargar .exe](https://github.com/egdev6/quorb/releases/latest) |
| macOS 15+ · Apple Silicon (M1+) | [Descargar .dmg](https://github.com/egdev6/quorb/releases/latest) |
| Linux x64 · Debian/Ubuntu | [Descargar .deb](https://github.com/egdev6/quorb/releases/latest) |
| Linux x64 · otras distribuciones | [Descargar .AppImage](https://github.com/egdev6/quorb/releases/latest) |

Ejecutad el instalador de Windows, o abrid el DMG de macOS y copiad Quorb a Aplicaciones.
En Linux, instalad el `.deb` (`sudo apt install ./Quorb_<versión>_amd64.deb`, recomendado en Debian/Ubuntu) o ejecutad el `.AppImage` (necesita FUSE, `libfuse2`). Linux necesita un Secret Service en ejecución (GNOME Keyring o KWallet) para guardar las credenciales, y las actualizaciones en Linux son **manuales**; consultad [docs/build-linux.md](./docs/build-linux.md) para los escritorios soportados y los límites conocidos.
Desde v0.9.0, un instalador interactivo de Windows puede preguntar primero Español o English, continuar en ese idioma y abrir una instalación nueva de Quorb en él; las instalaciones nuevas por MSI o silenciosas lo preguntan en el primer inicio de Quorb. Las actualizaciones automáticas nunca muestran el diálogo de idioma, y las actualizaciones y reinstalaciones conservan el idioma guardado, que podéis cambiar en Ajustes.
La release macOS usa firma Developer ID y notarización de Apple; las actualizaciones son **manuales**.
La primera descarga por navegador, cuarentena, instalación y GUI en un Mac real siguen pendientes en [#118](https://github.com/egdev6/quorb/issues/118); no retiréis la cuarentena para eludir un aviso.
Estos enlaces abren siempre la **última release**, donde elegís el instalador de vuestra plataforma; consultad [todas las releases](https://github.com/egdev6/quorb/releases) para otras versiones.

## Qué es

Quorb reúne tus límites de IA en una herramienta local de escritorio. Podéis consultar cuánto habéis consumido, a qué ritmo y cuándo se reinician los límites, sin abrir el panel de cada proveedor.

Su widget se pega al borde de la pantalla: es compacto, transparente y permanece por encima de las ventanas. Al pasar el ratón por un proveedor, muestra sus límites, plan, gasto, ritmo e historial.

## Linux

Los instaladores de Linux (`.deb` y `.AppImage`) se publican desde v0.9.1. El baseline, la matriz de soporte (distros, X11/Wayland, bandeja, secretos, formato de paquete) y los límites conocidos viven en [docs/build-linux.md](./docs/build-linux.md), dentro de la [issue #105](https://github.com/egdev6/quorb/issues/105). **No afirmar soporte de ninguna distro o compositor que no esté marcado como medido allí** — compilar no equivale a una experiencia funcional.

<!-- egdev:stack:start -->
## Stack
<div align="center">
<a href="https://github.com/Gentleman-Programming/gentle-ai">
  <img width="220" src="https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/docs/assets/brand/built-with-gentle-ai.png" alt="Built with Gentle-AI" />
</a>
</div>

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

![Tauri](https://img.shields.io/badge/Tauri-24C8D8?style=for-the-badge&logo=tauri&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)

</div>
<!-- egdev:stack:end -->

## Inicio rápido para desarrollo

Quorb está dirigido actualmente a Windows como plataforma principal. Linux tiene instaladores publicados desde v0.9.1 (ver [Notas de Linux](#notas-de-desarrollo-linux)); macOS está integrado aparte para Apple Silicon.

En Windows necesitáis Node 22+, Rust estable con el toolchain MSVC, Microsoft C++ Build Tools y WebView2. Consultad los [requisitos de Tauri](https://v2.tauri.app/start/prerequisites/). `npm run app:dev` y `npm run app:build` comprueban estos requisitos antes de iniciar Tauri; para comprobarlos por separado, ejecutad `node scripts/preflight.mjs`.

```powershell
git clone https://github.com/egdev6/quorb
cd quorb
npm install
npm run hooks:install   # una vez por clon: hook pre-push de Lefthook (Biome + cargo fmt)
npm run app:dev
```

Abrid Ajustes y activad los proveedores que utilizáis. Claude, Codex, Gemini y Cursor leen las sesiones de sus herramientas oficiales; los demás requieren las credenciales indicadas más abajo.

Para ampliar Ajustes, id a **Ajustes → Apariencia → Zoom de Ajustes**. Podéis elegir del 100 % (por defecto) al 150 % en pasos de 10 %. El valor se aplica al instante y se conserva al reiniciar. Se combina con el tamaño de texto del sistema sin cambiar el tamaño ni la posición de la tira o del panel de detalle.

Para compilar un instalador local, ejecutad `npm run app:build`. Los archivos se guardan bajo `src-tauri/target/release/bundle`.

## Scripts

| Comando | Función |
| --- | --- |
| `npm run dev` | Servidor de desarrollo del frontend |
| `npm run build` | Comprobar tipos y compilar el frontend |
| `node scripts/preflight.mjs` | Comprobar los requisitos de Windows sin iniciar Tauri |
| `npm run app:dev` | Ejecutar la app de escritorio con hot reload tras comprobar los requisitos de Windows |
| `npm run app:build` | Compilar un instalador local tras comprobar los requisitos de Windows |
| `npm run typecheck` | Comprobar TypeScript |
| `npm test` | Tests de Vitest y tests Node de los scripts |
| `cd src-tauri; cargo test` | Tests de Rust |
| `npm run check` | Lint y comprobación de formato con Biome (CI ejecuta `npx biome ci`) |
| `npm run ui:screenshots` | Capturar la matriz de vistas en ambos idiomas; ver los [escenarios de captura](./docs/capture-scenarios.md) |
| `npm run check:fix` | Aplicar los arreglos seguros y el formato de Biome |
| `npm run hooks:install` | Instalar el hook `pre-push` de Lefthook (una vez por clon) |
| `npm run bump x.y.z` | Actualizar la versión |
| `npm run setup:signing` | Preparar la firma: crea claves y puede subir secretos a GitHub |
| `npm run app:release` | Compilar una actualización firmada; requiere credenciales de firma |

## Arquitectura

React 19 y TypeScript gestionan el widget, los ajustes y los overlays. Tauri 2 y Rust gestionan las ventanas, las consultas a proveedores, la configuración local, el historial y el Administrador de credenciales de Windows.

- `src/Widget.tsx` y `src/DetailPanel.tsx`: tira y detalle de consumo.
- `src/Settings.tsx` y `src/Overlay.tsx`: ajustes y efectos de aviso.
- `src/lib/`: paleta, ritmo, orden, actualizaciones y tests.
- `src-tauri/src/providers/`: integraciones con proveedores.
- `src-tauri/src/history.rs`, `config.rs` y `secrets.rs`: datos locales y credenciales.

### Proveedores compatibles

| Proveedor | Datos | Conexión |
| --- | --- | --- |
| Claude Pro / Max | Límites de sesión y semanales | Login oficial de Claude Code |
| ChatGPT Plus / Pro · Codex | Límites de sesión y semanales | Login oficial de Codex CLI |
| Gemini | Cuota diaria por modelo | Login de Gemini CLI |
| Cursor | Consumo del plan y gasto bajo demanda | Sesión de la app en solo lectura |
| GitHub Copilot | Peticiones premium | Token fine-grained con permiso Plan de lectura |
| OpenRouter | Gasto, límite de la key y créditos | API key |
| NaN Builders | Cuota del plan y tokens diarios | Enlace por correo o API key |
| Anthropic API / OpenAI API | Coste mensual | Admin API keys |
| z.ai | GLM Coding Plan: cuota de 5 h y semanal de coding, mensual de web tools y saldo de resets | API key |
| OpenCode Go | Go / Go Plus: cuotas de 5 h, semanal y del ciclo de facturación | API key de Go |
| Antigravity | Cuota del agente por modelo (IDE) o grupo (CLI) | Primero se consulta el IDE. Si no se detecta el servidor en macOS, Quorb ejecuta `~/.local/bin/agy usage --json`. El CLI puede consultar el servicio con una cuenta distinta de la del IDE. |

Algunas integraciones usan endpoints no documentados, que pueden cambiar o dejar de funcionar. Copilot, OpenRouter y las APIs de coste usan APIs oficiales; NaN combina la API documentada con endpoints no documentados del dashboard, z.ai lee endpoints de cuotas y resets no documentados, y Antigravity lee el endpoint interno `GetUserStatus` del servidor de lenguaje local del IDE.

### Funcionalidades

- Arrastrad la tira a cualquier borde; en los laterales se coloca en vertical.
- Consultad porcentajes, reinicios, plan y gasto al pasar el ratón.
- Revisad el ritmo de consumo y el historial local de 24 horas, 7 días o 30 días.
- Recibid notificaciones de Windows y efectos configurables al superar el umbral y al reiniciarse los límites.
- Ajustad tamaño, acento RGB, opacidad, orden, proveedores ocultos y ocultación automática.
- Usad atajos globales reasignables: `Ctrl+Alt+U`, `Ctrl+Alt+I`, `Ctrl+Alt+R`.
- En Windows, el updater consulta las releases de GitHub al arrancar y cada seis horas y verifica firmas del updater Tauri (no Authenticode). En macOS las actualizaciones son manuales.

### Conectar y comprobar cuentas

Ajustes os guía para conectar cuentas principales y adicionales:

- Para Claude, Codex y Gemini, usad el login oficial del CLI. En Windows, Quorb
  puede instalar Codex con vuestra confirmación usando Node/npm ya instalados;
  iniciar sesión sigue siendo otro paso. Para Claude y Gemini, copiad y ejecutad
  la orden de instalación.
- Comprobad una cuenta desde Ajustes, aunque esté oculta en el widget.
  La consulta usa lo guardado, no los valores pendientes del formulario.
- Guardad los cambios de la cuenta, incluidos los ajustes heredados del
  proveedor, antes de abrir el login del CLI. Un fallo al guardar la configuración
  no inicia el login.
- Encontrar el fichero de sesión no demuestra que la autenticación siga siendo
  válida; consultad la comprobación de conexión para ver el estado de la cuenta.

Consultad la [guía de conexión](./docs/account-onboarding.md)
([English](./docs/account-onboarding.en.md)) para los pasos, mensajes de estado y
errores de guardado parcial.

### Vista visual

Ilustraciones promocionales, no capturas directas.

<table width="100%">
  <tr>
    <td width="50%" align="center"><strong>Vista de consumo</strong><br /><img src="./.github/assets/01-cuotas.png" alt="Vista de consumo con cuotas y capacidad disponible" width="100%" /></td>
    <td width="50%" align="center"><strong>Detalle de consumo</strong><br /><img src="./.github/assets/02-detalle.png" alt="Panel de detalle de consumo" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Ritmo e historial</strong><br /><img src="./.github/assets/03-ritmo.png" alt="Ritmo de consumo e historial" width="100%" /></td>
    <td width="50%" align="center"><strong>Tira vertical</strong><br /><img src="./.github/assets/04-vertical.png" alt="Tira vertical en un borde de pantalla" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Colores de acento</strong><br /><img src="./.github/assets/05-colores.png" alt="Opciones de color de acento" width="100%" /></td>
    <td width="50%" align="center"><strong>Atajos globales</strong><br /><img src="./.github/assets/06-atajos.png" alt="Atajos globales reasignables" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Apariencia</strong><br /><img src="./.github/assets/09-apariencia.png" alt="Ajustes de tamaño, opacidad y ocultación automática" width="100%" /></td>
    <td width="50%" align="center"><strong>Proveedores</strong><br /><img src="./.github/assets/10-proveedores.png" alt="Lista de proveedores y visibilidad" width="100%" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><strong>Avisos configurables</strong><br /><img src="./.github/assets/quorb-configura-avisos.png" alt="Avisos configurables con confeti, glow en los bordes o efectos propios" width="50%" /></td>
  </tr>
</table>

### Privacidad y datos locales

Las API keys y la sesión de NaN se guardan en el almacén seguro del sistema (Windows Credential Manager; en Linux, un almacén persistente Secret Service con keyutils del kernel como caché; en macOS, Keychain). Linux requiere un Secret Service en ejecución, como GNOME Keyring o KWallet. Las credenciales que versiones anteriores guardaron solo en keyutils se copian a Secret Service la primera vez que Quorb las lee, siempre que sea antes de un reinicio. Los archivos de sesión de las herramientas oficiales se leen sin escribir en ellos ni rotar refresh tokens. Gemini renueva su token de acceso de corta duración en memoria. Si caduca el login de una CLI, iniciad sesión de nuevo con la herramienta oficial.

La configuración y el historial se guardan en la carpeta de usuario de cada plataforma (`%APPDATA%\es.egdev.quorb` en Windows, `~/.config/es.egdev.quorb` en Linux). Quorb consulta directamente los endpoints de los proveedores; no requiere un backend separado. El historial cubre hasta 30 días.

Para sesiones en WSL, elegid la distro en Ajustes y configurad las rutas de credenciales como **rutas POSIX dentro de la distro** — el guest no puede leer `\\wsl.localhost\…` (UNC) ni `C:\…`; por ejemplo `/home/YOUR_USER/.codex/auth.json` para un usuario de WSL llamado `YOUR_USER`. Indicad el comando de login `codex login` o `claude` según corresponda; Quorb lo ejecuta dentro de la distro elegida. Un comando que ya incluya `wsl`, como `wsl codex login`, es solo para el modo host.

### Hoja de ruta

La firma Authenticode de Windows y distribución por winget, el modo click-through y la ventana de cuatro horas de GLM en NaN siguen siendo objetivos, no funcionalidades actuales. La release macOS ARM64 firmada y notarizada está enlazada arriba, con actualizaciones manuales. Los instaladores `.deb` y `.AppImage` de Linux se publican en cada release desde v0.9.1, con actualizaciones manuales; el updater de Linux no forma parte del proyecto por ahora. El desarrollo local de Linux está recogido en la sección siguiente.

## Notas de desarrollo Linux

El port nativo de Linux se entregó con las issues ODD #105–#108 del proyecto `quorb-linux-local-v1`. Desde v0.9.1 el `.deb` y el `.AppImage` se publican en cada release; para desarrollo local:

- Requisitos: Node 22+, Rust y las librerías de sistema habituales de Tauri (`libwebkit2gtk-4.1-dev`, `libdbus-1-dev`, `pkg-config`, `build-essential`, `curl`, `wget`, `file`, `libxdo-dev`, `libssl-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`). Para ejecutar desde fuente, `npm install` + `npm run hooks:install` + `npm run app:dev`. En Linux se omite la comprobación de requisitos de Windows.
- Los formatos de bundle local instalable ya están decididos: `.deb` para Debian/Ubuntu y `.AppImage` para Arch y el resto (ver [`docs/build-linux.md`](./docs/build-linux.md)). Se construyen y verifican con el workflow manual de Linux (`.github/workflows/linux-ci.yml`, `with_bundle: bundle`) o localmente con `npm run app:build` + los scripts `.testcontainer/verify-*.sh`. Los artefactos del CI quedan privados a cada run; **Release** compila y adjunta los instaladores públicos de Linux al borrador común (ver [docs/release-linux.md](./docs/release-linux.md)).
- Las limitaciones de sesión y comportamiento dependen del escritorio, y Ajustes las muestra por superficie en el bloque «Sesión de escritorio»:
  - X11: comportamiento completo de siempre-encima, icono de bandeja, atajos globales y transparencia (esta última solo con un compositor).
  - GNOME sobre Wayland: hace falta la extensión AppIndicator para ver el icono de bandeja; siempre-encima y click-through limitados por Mutter; los atajos no son globales (el registro por X11 solo responde si el foco de teclado está en una ventana X11).
  - KDE sobre Wayland: bandeja y siempre-encima soportados; los atajos no son globales (el registro por X11 solo responde si el foco de teclado está en una ventana X11).
  - Compositores tipo WLR (Hyprland, sway): siempre-encima muy estricto; sin bandeja si tu barra no soporta StatusNotifier.
- Diagnóstico rápido: `echo $XDG_SESSION_TYPE` (tipo de sesión), `echo $XDG_CURRENT_DESKTOP` (escritorio actual), `quorb` en consola para ver el debug, además de Ajustes › Atajos para los errores y avisos de registro de atajos.
- Primer arranque y configuración: si `config.json` existe pero no se puede leer, Quorb usa valores por defecto y no muestra el selector de idioma del primer arranque; el primer guardado desde Ajustes reemplaza ese archivo.
- Desinstalar Quorb en Linux no borra `~/.config/es.egdev.quorb/config.json`. Para volver a ver el selector de idioma del primer arranque, borrad ese archivo.

## Contribuir

Se aceptan issues y PRs, especialmente nuevas integraciones. Cada proveedor vive en `src-tauri/src/providers/<name>.rs`; hay que conectar también su configuración y sus ajustes en el frontend.

La documentación técnica existente se conserva en la [guía original en inglés](./docs/original-readme.en.md) y la [guía original en español](./docs/original-readme.es.md). Son copias históricas, no la guía vigente de publicación.

Consultad [CONTRIBUTING.md](./CONTRIBUTING.md) para el entorno local y la integración de proveedores. Para mantenedores, [el procedimiento de publicación](./CONTRIBUTING.md#publicar-mantenedores) empieza con **Release** en `main` y sigue con **macOS notarization resume** con `publish` cuando Apple acepte el DMG. El propietario revisa y publica el borrador solo después de que se adjunten el DMG y su suma.

## Recursos

- [Código fuente](https://github.com/egdev6/quorb)
- [Issues](https://github.com/egdev6/quorb/issues)
- [Releases](https://github.com/egdev6/quorb/releases)
- [Requisitos de Tauri](https://v2.tauri.app/start/prerequisites/)

## Licencia

[MIT](./LICENSE) © Enrique Gómez Navarro. Quorb no está afiliado con Anthropic, OpenAI, Google, Anysphere, GitHub, OpenRouter ni NaN Builders; las marcas pertenecen a sus respectivos propietarios.

<!-- egdev:contact:start -->
## Contacto
<div align="center">

[![Web](https://img.shields.io/badge/egdev.es-FF0036?style=for-the-badge&logo=googlechrome&logoColor=white)](https://egdev.es)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@egdev6)
[![Twitch](https://img.shields.io/badge/Twitch-9146FF?style=for-the-badge&logo=twitch&logoColor=white)](https://twitch.tv/egdev6)
[![X](https://img.shields.io/badge/X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/egdev66)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/egdev6/)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/egdev6/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/egdev6)
![Discord](https://img.shields.io/badge/Egdev5285-5865F2?style=for-the-badge&logo=discord&logoColor=white)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:egdev6@gmail.com)

</div>
<!-- egdev:contact:end -->

<!-- egdev:footer:start -->
---

<div align="center">

**⭐ Si este proyecto te resulta útil, considera darle una estrella en GitHub ⭐**

</div>
<!-- egdev:footer:end -->
