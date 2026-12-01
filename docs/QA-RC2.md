# QA — AFTERLIGHT-404 v1.0.0-rc.2

## Resultados de fase 9
- `npm test`: 53/53; las 51 anteriores más dos pruebas de geometría del cockpit y ruedas. La prueba de renderizado simulado verifica el giro independiente y su desactivación con movimiento reducido.
- `python tools/check-shaders.py`: 2/2 programas GLSL compilados y enlazados en Mesa 25.0.7-2, GLES 3.2, llvmpipe.
- `node tools/trace-render.mjs /tmp/afterlight-rc2-final` y `python tools/replay-render.py /tmp/afterlight-rc2-final`: 18 fotogramas nativos, cero errores GL. Son poses sintéticas sin interfaz HTML; no partidas reales.
- 2.081.175 vértices totales de mallas cargadas, no enviados simultáneamente; 172.014 cockpit, 68.088 moto con motorista, 64.416 moto aparcada; 1.118 proxies de colisión, geometría estática y simulación sin cambios. No se han medido FPS. El aumento de detalle tiene coste gráfico.
- `python tools/browser-smoke.py`: salida 1, Playwright no dispone del binario `chromium_headless_shell-1200`; no llegó a abrir el navegador. En RC1 hubo además un intento con Chromium del sistema que falló en EGL/ANGLE; ver `docs/QA-RC1.md` para resultados históricos.

## Límites y decisiones
- RC2 sigue siendo arte procedural estilizado, no equivalente al anuncio. Los guantes tienen forma de agarre fija, no articulación de dedos; los movimientos del manillar son una aproximación visual que no modifica las físicas. La cámara trasera sigue compartida, sin reflejos independientes. Los materiales son sombreado procedural, no texturas PBR ni entorno de reflexión físicamente exacto.
- Conservados los seis capítulos, tres finales, cuatro misiones opcionales, ocho descubrimientos y tres interiores; no se ha completado una partida real de principio a fin. No se ha modificado la simulación ni el formato de guardado.
- Pendientes pruebas en navegador, FPS, sonido, mando físico y Steam Deck, accesibilidad y publicación. La siguiente revisión artística debe priorizar paisaje, vegetación y terreno; después arquitectura, personajes y luz.
- No se ha subido a GitHub. `docs/QA-RC1.md` conserva el informe anterior y `docs/previews/` contiene capturas nativas nuevas.

## Aceptación manual
Ejecutar START-WINDOWS.bat o start-linux.sh, conducir y girar en ambas direcciones, activar reducción de movimiento, revisar espejos y velocímetro, cambiar cámara, aparcar, caminar y remontar; comprobar una partida antigua y una nueva. Probar Chrome/Edge y Firefox, rendimiento en los tres niveles gráficos, sonido y mando físico. Ejecutar el workflow Browser smoke (manual) tras subir el repositorio.
