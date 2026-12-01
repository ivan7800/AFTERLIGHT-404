# QA — AFTERLIGHT-404 v1.0.0-rc.3

## Resultados de fase 10
- `npm test`: 55/55; dos pruebas nuevas de cordilleras y generador visual independiente. Se comprueba también la presencia de materiales 17, 18 y 19 en las mallas reales.
- `python tools/check-shaders.py`: 2/2 programas compilados y enlazados en Mesa 25.0.7-2, GLES 3.2, llvmpipe.
- `node tools/trace-render.mjs /tmp/rc3-final` y `python tools/replay-render.py /tmp/rc3-final`: 18 fotogramas nativos, cero errores GL. Poses sintéticas sin interfaz HTML; no partida real.
- Comparación directa del array de proxies RC2 y RC3: 1.118 en ambas, SHA-256 de JSON idéntico: `5f5ec7cc227345fc3a73702e51db714c23803ff9c18b9fa5ac0a7c7677b85711`.
- Mallas cargadas: 2.325.744 vértices (RC2: 2.081.175; +11,75 %). Mundo estático: 1.976.304, 520 sectores; cámara principal inicial: 1.219.494 vértices. No equivale a FPS medidos. Se conserva el recorte de vegetación baja por distancia; las bandas de color dan continuidad cuando desaparece su geometría.
- `python tools/browser-smoke.py`: bloqueado por ausencia del ejecutable Chromium de Playwright (`chromium_headless_shell-1200`); no llegó a abrir el navegador.

## Límites y decisiones
- Arte procedural estilizado, aún low-poly. Las montañas lejanas son mallas volumétricas fuera del espacio jugable, no regiones nuevas. No se altera el campo de altura físico. Las nubes no son volúmenes 3D y el agua refleja el cielo mediante una aproximación, no edificios ni árboles reales.
- Más detalle en el valle inicial y arcenes. No se han añadido modelos 3D externos, texturas PBR ni LOD de árboles. Se mantiene la optimización previa por sectores y distancia. No se certifica una mejora de rendimiento: la geometría ha aumentado.
- Código de simulación, campaña, exploración, controles y formato de guardado intactos. Pendiente completar una partida real de principio a fin, medir FPS, probar audio, mando y Steam Deck. Sin publicación en GitHub.
- `docs/QA-RC1.md` y `docs/QA-RC2.md`: informes históricos; `docs/previews/` contiene capturas nativas RC3.

## Aceptación manual
Ejecutar START-WINDOWS.bat o start-linux.sh. Recorrer valle inicial, ruta del lago y accesos en los tres perfiles de calidad. Comprobar continuidad de campos, caminos, transiciones meteorológicas, espejos, visibilidad nocturna, ausencia de obstáculos nuevos y estabilidad. Repetir pruebas de guardado, campaña, audio y mando. Ejecutar Browser smoke desde GitHub Actions tras subir el repositorio.
