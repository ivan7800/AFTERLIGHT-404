# QA — AFTERLIGHT-404 v1.0.0-rc.4

## Fase 11: arquitectura
- `npm test`: 57/57. Dos pruebas nuevas comprueban las dimensiones de los detalles, el sentido de las fachadas, el paso de las puertas y el pasillo central. La prueba de render existente exige los seis materiales nuevos y la huella exacta de los 1.118 proxies de colisión, SHA-256 `5f5ec7cc227345fc3a73702e51db714c23803ff9c18b9fa5ac0a7c7677b85711`.
- `python tools/check-shaders.py`: 2/2 programas compilados y enlazados en Mesa 25.0.7-2, GLES 3.2, llvmpipe.
- `node tools/trace-render.mjs /tmp/rc4-release` y `python tools/replay-render.py /tmp/rc4-release`: 20 fotogramas nativos sin errores GL; incluye dos encuadres nuevos de arquitectura. Son poses sintéticas sin interfaz HTML, no una partida real. Se detectaron interferencias de profundidad en carpinterías superpuestas y se aumentó su separación; la última captura muestra la mejora, no garantiza ausencia de artefactos en todas las distancias.
- `python tools/browser-smoke.py`: bloqueado por ausencia del ejecutable Chromium de Playwright (`chromium_headless_shell-1200`). No se ha medido FPS.
- Mallas: 2.660.142 vértices (RC3: 2.325.744); mundo estático: 2.310.702 vértices; 520 sectores. El aumento de geometría puede reducir rendimiento. Se mantiene el recorte de sectores.

## Decisiones y límites
- Materiales procedurales de piedra, revoco, teja, metal envejecido, madera y cristal; no son PBR ni texturas fotográficas. Las ventanas son ornamentales, no transparentes ni aberturas físicas. Las piezas decorativas están próximas a paredes, techos o mobiliario existente; pueden sobresalir ligeramente de los proxies. No se amplía el número de interiores ni se añaden puentes o túneles transitables.
- No se modifica la simulación, los contenidos de campaña, el guardado ni la distribución física del mundo. Se conservan las pruebas de caminos, interacciones y fauna. Los edificios siguen siendo estilizados; falta validación integral en navegador, FPS, audio, mando y Steam Deck. No publicado en GitHub.
- `docs/QA-RC3.md` conserva el informe anterior y `docs/previews/` contiene los fotogramas nativos RC4.

## Aceptación manual
Abrir mediante los lanzadores, recorrer San Telmo, Kilómetro 47, taller, observatorio y refugio. Verificar los tres interiores a pie, las puertas, recursos y muebles, las fachadas desde varios ángulos y distancias y las luces de la Ciudadela en cada final. Comprobar rendimiento en los tres perfiles de calidad. Ejecutar Browser smoke desde GitHub Actions tras subir el repositorio.
