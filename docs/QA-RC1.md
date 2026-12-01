# QA — AFTERLIGHT-404 v1.0.0-rc.1

## Resultados ejecutados
- `npm test`: 51/51. Se conservan las 49 pruebas anteriores, con adaptación de las aserciones del renderizador a sectores y ampliación de la integración de interfaz (confirmación de sobrescritura, cancelación y pérdida de contexto sin alterar el guardado desde el menú). Dos pruebas nuevas verifican integridad de triángulos y recorte conservador de cajas.
- `node --check`: módulos, pruebas y trazador. Compilación sintáctica de los scripts Python.
- `python tools/check-shaders.py`: 2/2 programas GLSL compilados y enlazados con Mesa 25.0.7-2, OpenGL ES 3.2, llvmpipe.
- `node tools/trace-render.mjs` y `python tools/replay-render.py`: 18 fotogramas de la RC1 final con cero errores GL. Capturas de poses sintéticas, no partidas de navegador. `docs/previews/` contiene estas capturas.
- 451 sectores, 1.731.735 vértices del mundo estático. En la pose inicial se envían 1.081.476 en cámara principal (37,55 % menos) y 163.317 en el pase de retrovisor. En las 21 llamadas de dibujo de la traza, mínimo 108.321, mediana 1.078.977 y máximo 1.135.491 vértices del mundo en cámara principal. No se incluyen las mallas dinámicas. Esto mide geometría enviada, no FPS ni tiempo de GPU.
- Comparación nativa antes del último ajuste cosmético del cockpit: `FULL_WORLD=1 node tools/trace-render.mjs /tmp/afterlight-full` y reproducción GLES; comparados los 18 fotogramas con el recorte activo, como máximo 0,004 % de píxeles superaron una diferencia de ocho niveles por canal RGB. El ajuste posterior solo modificó geometría del cockpit (no sectores del mundo), se volvió a renderizar la versión final.
- Intento real de Chromium headless con ANGLE/SwiftShader: salida 124 por timeout, errores EGL_NOT_INITIALIZED y xcb_connect. No se obtuvo DOM ni una partida real. No se ha medido rendimiento en navegador, escuchado audio ni probado mando físico.

## Decisiones y límites
- RC1, no versión 1.0 estable. Motor WebGL2 sin dependencias de ejecución, física arcade y arte low-poly procedural. Los cambios de sombreado y detalles de moto no alcanzan el anuncio original. Sin mallas de alta fidelidad, streaming, LOD multinivel, física acuática ni puentes/túneles transitables. El recorte de vegetación baja puede mostrar transiciones de sector.
- Las seis etapas, los tres desenlaces, las cuatro misiones secundarias, los ocho descubrimientos y los tres interiores se mantienen. No se ha medido duración de campaña. Guardado local v1 compatible; los NPC reinician posiciones al cargar. La lluvia sigue siendo CSS y el faro no proyecta sombras.
- Menús con navegación básica de mando (cruceta y A/B para botones, no para modificar los selectores de ajustes); foco de teclado y reducción de movimiento mejorados, no auditoría WCAG. El HUD de diagnóstico muestra FPS aproximados a partir de intervalos de requestAnimationFrame y vértices, no benchmarking GPU.
- `Browser smoke (manual)` es un workflow adicional para probar en GitHub con Playwright/Chromium; no se ha ejecutado. El workflow de Pages existente mantiene su puerta de calidad Node. No se ha publicado ni verificado el despliegue remoto.

## Aceptación manual pendiente
1. Edge/Chrome y Firefox: iniciar y continuar; inspeccionar consola, HUD, menús, lluvia, cámara, sonido, FPS, rendimiento de espejo y reducción de movimiento. Verificar cambios de sector en campo abierto y al cambiar calidad.
2. Completar capítulos I–VI conduciendo y caminando; calibrar radio mal y bien, completar documentos, conversaciones y misiones secundarias, comprobar tres finales en partidas independientes.
3. Probar restauración de partida v0.7, cancelación de reemplazo, guardar, recargar, almacenamiento bloqueado y pérdida de contexto. Verificar que salir al menú no destruye el guardado.
4. Mando físico y Steam Deck, táctil, accesibilidad, tamaño de texto, teclado, audio y mediciones de FPS en hardware objetivo. Publicación de prueba y ejecución de Browser smoke desde Actions.

Resultado: candidata verificable mediante lógica, interfaz simulada y GLES nativo; no certificación integral de producto.
