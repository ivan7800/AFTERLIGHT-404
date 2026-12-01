# QA — AFTERLIGHT-404 v1.0.0-rc.5

## Fase 12: personajes y fauna
- `npm test`: 62/62 pruebas superadas. Se añaden cinco pruebas de cinemática inversa de dos eslabones (incluidos objetivos inalcanzables), continuidad apoyo/balanceo, correspondencia entre vértices y articulaciones, adaptación al suelo/movimiento reducido y transición de huida/conversación. Se mantienen las pruebas previas de rutas de los cinco actores contra colisiones, progreso y guardado.
- `python tools/check-shaders.py`: 2/2 programas compilados y enlazados en Mesa 25.0.7-2, GLES 3.2, llvmpipe.
- `node tools/trace-render.mjs /tmp/rc5-final` y `python tools/replay-render.py /tmp/rc5-final`: 24 fotogramas nativos sin errores GL. Incluyen poses nuevas de ciervo corriendo, zorro en marcha, Inés caminando y Tomás conversando. Se trata de poses sintéticas sin interfaz HTML, no de una sesión interactiva ni de una medición de animación continua.
- `python tools/browser-smoke.py`: bloqueado por ausencia del ejecutable Chromium de Playwright (`chromium_headless_shell-1200`). FPS no medidos.
- Mallas: 2.797.758 vértices (RC4: 2.660.142). Se mantienen los 520 sectores estáticos y los 1.118 proxies de colisión, SHA-256 `5f5ec7cc227345fc3a73702e51db714c23803ff9c18b9fa5ac0a7c7677b85711` comprobado por el test de render.

## Decisiones y límites
- Cuatro modelos para cinco actores. Rig de 15 matrices, con partes rígidas, sin deformación de piel ponderada ni animación capturada. Las patas y piernas tienen dos eslabones y pies separados; la cola y la cabeza pueden moverse independientemente. La altura de apoyo se corrige hasta 16 cm y se limita el alcance de las extremidades; puede haber deslizamiento o penetración en pendientes, especialmente durante giros y huida. No se simulan contactos físicos dinámicos ni sombras de contacto.
- IA basada en rutas y evitación local: orientación gradual, reacción a velocidad/proximidad, memoria temporal de huida, separación local y gestos. No hay navegación global, planificación compleja ni percepción con línea de visión. El sistema de conversación y el formato de guardado permanecen compatibles; la posición transitoria de los actores se reinicia al cargar, igual que en RC4.
- Las capturas muestran modelos procedurales estilizados, no fotorrealistas. Falta validar naturalidad de movimientos en tiempo real, FPS, audio, mando y Steam Deck. No publicado en GitHub. El informe RC4 se conserva en `docs/QA-RC4.md`.

## Aceptación manual
Ejecutar el lanzador, acercarse despacio y en moto al ciervo y al zorro, comprobar huida y retorno, caminar junto a Inés y Tomás, conversar y observar sus gestos al alejarse. Revisar apoyos sobre pendientes, cambios de dirección y obstáculos, activar movimiento reducido y los tres perfiles de calidad. Ejecutar Browser smoke desde GitHub Actions tras subir el repositorio.
