# Evidencia de Ajustes al 150 % (#404, S11)

Desde la raíz, con las dependencias y Chromium de Playwright instalados:

```sh
~/.local/share/kede/turnos/pesado.sh node scripts/ui-screenshots/run-settings-zoom.mjs
```

La variante construye la aplicación Vite en un directorio temporal del sistema y usa el mismo servidor, fixtures y navegación por secciones que el capturador habitual. No escribe en `dist/` ni en `screenshots/`, ni modifica `npm run ui:screenshots`.

- **Zoom 150 %:** 693×613 px CSS para 1040×920 y 480×520 para el mínimo nativo de 720×780 px lógicos, cuando el área de trabajo permite ese tamaño. El fixture muestra «150 %» en Apariencia; no ejecuta `set_zoom` nativo ni reproduce el límite de un monitor menor.
- **Texto grande:** se repiten ambos tamaños con fuentes y alturas de línea calculadas al 125 %, incluidas las definidas en `px`. Se comprueba que la cabecera creció sin cambiar el viewport. DPR solo cambia la densidad de la imagen en Playwright. El aumento de texto fuerza un reflujo dentro del espacio que deja el zoom; es una prueba de presión, no una réplica del DPR/zoom de WebView2 ni de las preferencias del sistema en WebKitGTK. S13 requiere los webviews nativos.
- **Comprobaciones:** solo se acusa recorte horizontal si un borde o una línea de texto queda fuera de un recorte `hidden`/`clip` y no se puede alcanzar desplazando el contenido. `scrollWidth` por sí solo no falla; la elipsis con título o nombre accesible tampoco. Se navega por las cinco secciones y se comprueba el acceso al botón de expansión. Se registra `scrollHeight`/`clientHeight` y se comprueba que cada control puede verse entero sin activar desplazamiento oculto ni taparlo con el pie fijo. El final del contenido debe verse al llegar al extremo inferior.

La ejecución genera `resultados.md` y dos PNG por sección y caso (inicio y fin del desplazamiento). Devuelve un código distinto de cero si falla una captura o una comprobación. La matriz corresponde a las cinco secciones de la barra lateral en español; no recorre todas las configuraciones posibles de cada sección.

## Estado de la revisión L5

Los PNG y `resultados.md` corresponden al comprobador anterior (0/20) y conservan la evidencia de 320×347. La revisión visual vio falsos positivos a 693×613 y recorte real en Apariencia a 320×347. La matriz nueva está pendiente del turno pesado.

Se comprobó la lógica de forma aislada con `node:test` y geometría simulada: perfiles, texto replegado, elipsis con y sin alternativa accesible, desplazamiento horizontal posible, recorte real, y controles que necesitan otra alineación o solo se ven con desplazamiento oculto. No se añadió un fichero de tests a la lista de `package.json`; esta comprobación no valida el layout real de Chromium.
