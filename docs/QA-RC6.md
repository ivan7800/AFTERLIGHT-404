# QA — AFTERLIGHT-404 v1.0.0-rc.6

## Alcance
Fase 13: mapa de profundidad direccional de 1024 × 1024 con filtrado PCF de 9 muestras, corrección de plano receptor, proyección ajustada a texeles y transición al borde. Sombras solares de geometría estática, moto y actores animados. Lluvia oscurece el suelo y modifica rugosidad/reflejo del cielo; revisión de iluminación y curva tonal. No se cambian simulación, guardado, campaña ni distribución del mundo.

## Validación reproducible
- `npm test`: 65 pruebas (62 anteriores más tres de proyección, clima/calidad y render/fallback). La prueba de render conserva la comprobación SHA-256 de los 1.118 obstáculos.
- `python tools/check-shaders.py`: tres programas compilados y enlazados en Mesa 25.0.7-2, OpenGL ES 3.2, llvmpipe.
- `node tools/trace-render.mjs /tmp/afterlight-rc6` y `python tools/replay-render.py /tmp/afterlight-rc6`: 26 poses, incluida comparación con/sin sombras, sin errores GL. Capturas nativas sin HUD; no equivalen a ejecución interactiva en navegador ni a benchmarks.
- `python tools/browser-smoke.py`: falta el binario Chromium de Playwright. Con `AFTERLIGHT_CHROMIUM=/usr/bin/chromium` la navegación local devuelve `ERR_BLOCKED_BY_ADMINISTRATOR`. No se ha certificado compatibilidad de navegador ni FPS.

## Decisiones y límites
- Sombras solares cercanas, no cascadas ni iluminación global. Resolución fija, filtrado aproximado, posibles bandas residuales, aliasing y separación en pendientes. Equilibrado actualiza cada tres fotogramas, alto cada uno; rendimiento sin sombras. El coste gráfico adicional no está medido en hardware real.
- Reflejo del cielo aproximado, sin SSR ni reflejos del escenario. Sin SSAO, bloom, sombras del faro ni materiales PBR. Modelos y texturas procedurales conservan el estilo low-poly. La corrección tonal no es una etapa HDR de posprocesado.
- El mapa, campaña, simulación y guardado no se han modificado. No publicado en GitHub. Informe RC5 conservado en docs/QA-RC5.md.

## Aceptación manual pendiente
Recorrer el valle y San Telmo con los tres perfiles, observar sombras de moto, edificios y animales al caminar/conducir, revisar cambios de lluvia y noche, comprobar sombras al cambiar de cámara y cargar partida, medir FPS y tiempos de fotograma en PC y Steam Deck, probar audio y mando físico. Ejecutar Browser smoke desde GitHub Actions.
