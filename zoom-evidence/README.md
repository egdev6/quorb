# Evidencia de Ajustes al 150 % (#404, S11)

Desde la raíz, con las dependencias y Chromium de Playwright instalados:

```sh
~/.local/share/kede/turnos/pesado.sh node scripts/ui-screenshots/run-settings-zoom.mjs
```

La variante construye la aplicación Vite en un directorio temporal del sistema y usa el mismo servidor, fixtures y navegación por secciones que el capturador habitual. No escribe en `dist/` ni en `screenshots/`, ni modifica `npm run ui:screenshots`.

- **Zoom 150 %:** 693×613 px CSS para 1040×920 y 480×520 para el mínimo nativo de 720×780 px lógicos, cuando el área de trabajo permite ese tamaño. El fixture muestra «150 %» en Apariencia; no ejecuta `set_zoom` nativo ni reproduce el límite de un monitor menor.
- **Texto grande:** se repiten ambos tamaños con fuentes y alturas de línea calculadas al 125 %, incluidas las definidas en `px`. Se comprueba que la cabecera creció sin cambiar el viewport. DPR solo cambia la densidad de la imagen en Playwright. El aumento de texto fuerza un reflujo dentro del espacio que deja el zoom; es una prueba de presión, no una réplica del DPR/zoom de WebView2 ni de las preferencias del sistema en WebKitGTK. S13 requiere los webviews nativos.
- **Comprobaciones:** solo se acusa recorte horizontal si se pierde un control, texto o contenido pintado fuera de un recorte `hidden`/`clip` que no se puede alcanzar desplazando el contenido. `scrollWidth` por sí solo no falla; la elipsis con título o nombre accesible tampoco. La barra plegada conserva cada icono visible y con nombre accesible; se comprueba el acceso al botón de expansión. Se registra `scrollHeight`/`clientHeight` y se comprueba que cada control puede verse entero sin activar desplazamiento oculto ni taparlo con el pie fijo. El final del contenido debe verse al llegar al extremo inferior.

La ejecución genera `resultados.md` y dos PNG por sección y caso (inicio y fin del desplazamiento), más `minimum-text125-look-rings.png` con «Anillos» desplazado a la vista. Devuelve un código distinto de cero si falla una captura o una comprobación. La matriz corresponde a las cinco secciones de la barra lateral en español; no recorre todas las configuraciones posibles de cada sección.

## Estado de la revisión L6

20/20 en Chromium, sin recortes ni controles inalcanzables. A 480×520 con texto al 125 %, el PNG desplazado confirma que la vista previa de anillos, el deslizador y el botón de restablecer caben. La lista de lecturas de muestra está oculta solo visualmente por diseño; el escenario comprueba los tres medidores por su nombre accesible. Después del PNG se introducen temporalmente dos fallos en la barra plegada, uno de recorte y otro de accesibilidad, para comprobar que no se silencian. No se cambiaron estilos de Ajustes. La comprobación de los webviews nativos sigue pendiente.
