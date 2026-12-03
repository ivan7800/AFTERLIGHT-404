# AFTERLIGHT-404 — Informe de lanzamiento 1.0.0 GOLD

## Complete Edition — 1.0.0 GOLD

Edición final de contenido aprobada por el propietario del proyecto. Se conserva íntegramente la jugabilidad de RC56 (commit `c50d278c03e392f8054a7ecd12fc7856d7898df0`): esta promoción cambia exclusivamente la etiqueta de versión visible, la versión del paquete y la documentación de lanzamiento.

- 14 capítulos (rutas opcionales de 6, 10 o 14), 4 finales, 7 regiones, 25 lugares de interés, 15 interiores, 10 carreteras y ramales.
- 6 personajes humanos, 12 anomalías, 8 cintas coleccionables, 15 memorias ambientales, 4 boletines FM adicionales y herramientas de exploración (linterna, prismáticos, álbum, registro de señales y descanso).
- 60 grabaciones acreditadas en `MUSIC-CREDITS.md` y 7 composiciones originales adaptativas; 7 emisoras. Sin cambios en el catálogo, controles, física, geometría, simulación, narrativa, recursos ni formato de guardado v1.
- RC56 publicada y verificada: [GitHub Actions 46982404748](https://github.com/ivan7800/AFTERLIGHT-404/actions/runs/46982404748), Quality 254/254, Chromium/WebGL2, reproducción nativa de 60 pistas, 21 vistas regionales/perfiles, 7 comparaciones de anomalías y 7 capturas de interiores; despliegue Pages correcto. [Validación de RC56 en PR](https://github.com/ivan7800/AFTERLIGHT-404/actions/runs/46979668017).
- La aceptación GOLD es la decisión de cerrar el contenido, no una certificación de ausencia de errores. No se ha medido el rendimiento en GPU física ni certificado una partida manual completa, la escucha humana, mandos físicos o todos los dispositivos. La campaña completa se verifica con interacciones y guardados automatizados, reposicionando al jugador entre localizaciones. La versión 1.0.0 debe superar su propio workflow antes de afirmar que está publicada.
- El build conserva la descarga y validación de MP3 de RC56; los archivos externos se obtienen nuevamente en CI y no se presume identidad binaria entre descargas independientes. El código y catálogo de origen permanecen iguales.

**Jugar:** https://ivan7800.github.io/AFTERLIGHT-404/

En adelante, mantenimiento y corrección de errores; no se prevén ampliaciones del contenido en esta edición.

## Informes históricos

# AFTERLIGHT-404 — RC56 acceptance candidate

RC53 published; RC54 merged to main f7d5cb05. RC55 commit 0dc0106 Quality 253/253 in 46978502689; browser pending. RC56 fixes secret-ending HUD and adds a full logical campaign backup regression and seven northern interior captures. Tests and visual checks not yet run on RC56. No new content. Scope now 14 chapters, 7 regions, 25 sites, 15 rooms, 10 routes, 6 humans, 4 endings, 12 anomalies, 60 recorded tracks plus seven original compositions. The tunnel is a dead-end gallery. Physical GPU, listening, controller, complete manual campaign and public deployment remain unverified. No stable 1.0 claim.

# AFTERLIGHT-404 — RC55 northern content update

RC53 main deployment 46975119551 succeeded. RC54 corrected CI 46975146010 succeeded (247/247 tests, native browser and 22 visual comparisons), merged to main f7d5cb05ceca59b3c583f51a0235d05832ba7b5c; push deployment pending verification. RC55 initial Quality 46976886856 failed one obsolete total obstacle count assertion (actual 1370 vs old 1340). The assertion now checks the legacy 1340 and 30 new proxies separately. Added Mara, Elías, Vera and Bruno, using two existing human models with named individual dialogues and local navigation, and enlarged the railway archive to a 17 m walkable dead-end gallery. Added tests of witness persistence, collision-free patrol points and gallery access. New CI pending; not a through-tunnel, no unique new human meshes, no hardware or manual acceptance. Remaining planned scope includes three more interiors and two roads; do not claim complete edition yet.

# AFTERLIGHT-404 — RC55 candidate

RC53 CI 46972268993 succeeded: 243/243 tests, 60 radio recordings and 22 visual comparisons. Merged main 26d3aa0. RC54 46973479327 Quality passed, browser failed at final screenshot timeout; screenshot now taken with simulation paused and 90-second limit. RC55 is stacked on that corrected branch. Implementation: 4 chapters, 2 regions, 10 sites, 4 interiors, 2 scores, fourth ending. Isolated checks: all four endings and restoreCampaign, no wet or steep samples at new driveways, wet basin centre, 25 sites and 8 routes. No additional NPCs, walkable tunnel or artistic acceptance claim. Full native CI and public deployment pending.

# AFTERLIGHT-404 — RC54 candidate

RC52 corrected CI 46971572178 succeeded. RC53 Quality passed at 46972268993; browser and 60-track playback still pending at last check. RC54 stacked on RC53, not merged. Actual code adds flashlight, binocular FOV, JPEG album, field signal logs and camp, without changing collision or driving simulation. Four new tests and native browser photo and optics checks added; not yet executed in CI. Album local to browser, limited to 16; field records are not audio recordings. No stable 1.0 claim.

# AFTERLIGHT-404 — RC52 acceptance (candidate)

## Verified previous release
RC50: main 84e0af4f0979516591e624ab585c2cdbd04a5371. GitHub run 46966752955 completed Quality, Chromium and Pages deployment: 238/238 tests, 30/30 native MP3 playback checks, 15/15 regional render comparisons. No claim of physical listening or GPU acceptance.

## RC51–52 changes
- Fifteen optional authored site records, inspectable on foot using H, HUD or R3; save compatibility via existing story IDs and journal.
- Fifteen marker plaques and distinct rear-wall exhibits in eight interiors; no new collision footprints.
- Seven new sky shader phenomena (12 total) and seven corresponding frequency profiles, no new wildlife threat behavior or campaign gates. Visual effects are stylized sky illusions.
- Isolated execution of actual world/story/anomaly functions verified all 15 inspections, one-time records and restoration, all 12 anomalies, unique tints and exact attenuation at 60/81 m. JS function-body syntax checked for edited runtime files (not a full Node suite).
- New automated tests cover environmental inspection and anomaly behavior. Existing UI regression extended with journal/save check. Native visual acceptance now renders 7 additional enabled/disabled comparisons with pixel differences and screenshots.
- Full Node suite and actual Chromium, screenshots and Pages deployment pending CI. No claim that proposed RC53–56, new map areas, additional songs or chapters XI–XIV exist.
- Existing physics, routes, saves, 10-chapter campaign, 3 endings, 30-track radio and original soundtrack preserved.

## Prior report

# AFTERLIGHT-404 — RC50 Ghost Frequencies acceptance report (candidate)

- RC48 Pages: successful run 46954622994. RC49 PR #5: Quality and Chromium successful in 46954945485; merged as e41126fd0c6864c4a3409451cbeb083fb3648487. RC49 Pages push not yet independently verified.
- RC50 radio: four recorded-music stations (8/8/8/6), 30 CC BY 4.0 source recordings catalogued, plus five existing original procedural scores. Credits and source URLs recorded; game settings include artist/title/license/source. No binary MP3 downloaded by the local environment (DNS unavailable); GitHub build-time fetch is required. Initial digest is measured on retrieval, not pinned upstream. The same tested artifact is used for deployment.
- Isolated V8 execution: 4/4 new radio tests passed using small assertion and file-URL/media doubles; not a full native Node suite. Function-body parse passed for edited JS after import/export stripping. Native browser, MP3 retrieval/decoding, UI integration and full regression suite pending CI.
- New tests cover catalog, preference bounds, no immediate repeat, lazy playback, pause, original score station, retry gating and end fades; browser workflow tests all 30 recordings and game radio controls. Radio off by default. Physics, collision, saves and soundtrack compositions unchanged.
- Remaining acceptance: CI and public deployment, manual music selection/listening and balance, physical GPU and controller, complete manual campaign. No stable 1.0 claim.

## Prior report

# AFTERLIGHT-404 — FINAL-QA-REPORT (RC49 candidate)

RC48: PR #4, 234/234 tests, browser and 15/15 native WebGL views passed, no GL errors. Artifact 15642534603 (15 regional views and one gameplay image), run 46951081250. RC47 push 46951894095 deployed successfully. RC48 merged as 99e1dc0d40df4843c606ac718728790d015f8577; deployment pending verification.

Five high-profile views and gameplay capture inspected. Strengths: sky, visible road, coherent cockpit. Remaining visual defects: overly pale gloves, sparse northern verge. RC49 changes glove palette and adds four bounded low scrub pockets (at most 3600 extra triangles, no collision changes). Isolated cockpit geometry check: 63056 triangles, finite positions and attributes. JavaScript function-body syntax check passed. No new browser result yet.

Timing correction: old RC48 draw times 0.2–2.1 ms cannot be interpreted as physical FPS. New harness includes synchronous pixel readback per draw, measuring draw-to-readback latency only. Physical GPU performance, audio listening, full manual campaign and artistic acceptance remain pending. Do not tag 1.0 until accepted.

## Prior report

# AFTERLIGHT-404 — FINAL-QA-REPORT (RC48, parcial)

## Evidencias confirmadas

- RC46: main 869e738b943ff87de6871bd621df2c5aafad1590; quality, browser y deploy correctos en [46940868693](https://github.com/ivan7800/AFTERLIGHT-404/actions/runs/46940868693).
- RC47: PR #3, head 86ba64054d02517ace38e14735dab41b30093ca2; [46946595977](https://github.com/ivan7800/AFTERLIGHT-404/actions/runs/46946595977), 232/232 tests, 0 fallos (73,136 s de suite), sintaxis correcta, smoke Chromium real correcto. Deploy omitido en PR por diseño. Fusionada en main f94e44b7405b07ec10b47ba22dca5a5bfff2ce82. El push de fusión todavía no devolvía ejecución de CI al consultar.
- RC48: modificación de rig f6970a03af9c6fef3174bf3be59198c7cc92be58; comprobación aislada en V8 de 800 poses finitas (5 actores, 2 perfiles de accesibilidad y 80 estados); no equivale a npm test completo. Dos nuevos tests de rig añadidos.

## Comprobaciones pendientes y automatización añadida

| Área | Estado |
|---|---|
| Calidad completa RC47 | Superada, 232/232 |
| Chromium RC47 | Superada |
| Pages RC46 | Desplegada según CI |
| Pages RC47 | Pendiente comprobación del push |
| 15 vistas regionales / perfiles RC48 | Prueba implementada; pendiente ejecución |
| Métricas RC48 | 3 muestras sincronizadas por vista; pendiente ejecución |
| Capturas PNG y reporte JSON | Artefacto afterlight-visual-qa previsto; pendiente ejecución |
| Animación RC48 | 800 poses finitas en comprobación aislada; tests nuevos pendientes |
| Aceptación artística y audio escuchado | Pendiente revisión humana |
| FPS en GPU física, mando y partida continua completa | Pendiente hardware y partida manual |
| 1.0 estable | No certificada |

## Método visual

El workflow browser-smoke ejecuta primero la prueba de juego existente, después un harness nativo con Chromium y WebGL2 real por software (SwiftShader), sobre el build estático servido bajo /AFTERLIGHT-404/. Captura cinco regiones en calidad baja/media/alta, comprueba error GL, variedad de píxeles y lotes visibles. Guarda tres duraciones de dibujo sincronizado y mediana; no mide FPS reales ni representa una GPU física. Añade captura de gameplay del smoke y archiva los PNG y report.json. El timeout del trabajo aumenta a 15 minutos para incluir estas comprobaciones; no se elimina ningún control anterior. Pages sigue condicionado a quality y browser.

No se han modificado física, motor de renderizado, guardado, controles, mapa, campaña ni música original. La mejora de rig no añade estado persistente. El acceso git directo local sigue bloqueado por DNS; no se afirma haber ejecutado localmente la suite nueva ni haber revisado capturas aún no generadas.

## Informe anterior (RC47)

# AFTERLIGHT-404 — FINAL-QA-REPORT (RC47, parcial)

Base main: 869e738b943ff87de6871bd621df2c5aafad1590.
Base runtime: artefacto Pages RC45 15600734320, reconstruido con render RC46 y los cinco módulos RC47. Blobs finales comprobados localmente:
- render.js b8ee6d62e09d46c58282f8b2382f81662f6fd74c
- pbr.js 14ac4705ce025edf4c1bb657e6191f23f2fae9e8
- bike-material.js 991d8079319b0dfa1aaff38e07464bf3691a00fc
- architecture.js 51ccd75f735f2a91de01feb4cc7ff61d1bbf0ea4
- audio.js 5ca3d3a1e0bf4a5c7228bd7989af9cc6356bcb47
- tests/rc47-refinement.test.js a14d1c102cec4d75cf95fb43f2ec0fb9d53d9cef

## Matriz de verificación RC47

| Área | Estado | Evidencia |
|---|---|---|
| Cockpit, materiales y PBR | Parcial validado | 63.056 triángulos finitos, presupuesto y envolvente; material determinista; niebla única |
| Arquitectura e interiores | Parcial validado | Ocho habitaciones, paneles decorativos, regresión de puertas y pasillos |
| Anomalías y audio | Parcial validado | Halo estacionario antialias y filtro de lluvia interior; pruebas de parámetros y silencio |
| Campaña | Lógica superada | Rutas 6 y 10 capítulos, tres finales por ruta, guardados; simulación de cinco accesos interiores del norte con doble GL |
| Sintaxis | Superada | node --check en todos los módulos del runtime local |
| Shaders | Superada en Mesa | 3/3 programas compilados y enlazados, GLES 3.2 llvmpipe |
| Regresiones | 38/38 | 34 existentes y 4 nuevas; nueve archivos de main y uno nuevo verificados por hash |
| Suite completa | Pendiente | 52 archivos de tests previos en main; no se recuperó la suite completa en local |
| Chromium | Bloqueado localmente | ERR_BLOCKED_BY_ADMINISTRATOR |
| Rendimiento | Pendiente | No hay FPS medidos ni GPU física |
| Arte y animaciones | Pendiente aceptación | No hay nuevas capturas; acabado de escenario, modelos y animaciones no certificado |
| Publicación | Pendiente | CI completo y comprobación de Pages de RC47 |

No se modifica el modelo físico, mapa de colisiones, campaña, guardado, controles ni música original. No se declaran completos RC48–51 o versión 1.0. No se ha certificado calidad 9,5/10.

## Comprobaciones reproducibles

En un checkout completo: npm test; node --check en módulos; python tools/check-shaders.py; python tools/browser-smoke.py. Mantener el despliegue condicionado a quality y browser.

## Informe anterior (RC46)

# AFTERLIGHT-404 — FINAL-QA-REPORT (RC46, parcial)

Base main: 3a35c47884eb1135c194f3d6f81f016230067cb3.
Base publicada RC45: 30835bb0d8c935107ba64a1f6417caebea70533f; Actions 46876222039, quality/browser/deploy correctos. Artefacto 15600734320.
Cambios funcionales de esta rama: 1551571069497eae7f3ce033d4d5df133a78acb0 y c74ae004509eac37c37f5468538d74d7a30fa1cc. Pruebas: ca6068795ffaafe3eeba1235cabbe42b62a1ac14.
Render probado: blob 5345289375815ed9b08e120fc19b327efaffd637. Test probado: f5e6beafbde9de88f54c165a3beba4d6abff03b6.

## Matriz de verificación

| Área | Estado | Evidencia |
|---|---|---|
| Atmósfera, PBR, cielos, color regional | Parcial | Shader compilado y enlazado; falta comparación visual |
| Pinos, rocas, LOD | Parcial | Pruebas de determinismo, finitud y menor coste lejano; falta inspección visual |
| Carreteras y arcenes | Parcial | Cambios de material y vegetación baja; falta recorrido real |
| Cockpit | Parcial | Malla finita y completa; no se certifica ausencia de intersecciones |
| Sintaxis runtime | Superada | Node 22, todos los módulos JS del artefacto RC45 con render de rama |
| Shaders | Superada en Mesa | GLES 3.2, llvmpipe, 3/3 programas compilados y enlazados |
| Nuevas pruebas | 4/4 | node --test tests/final-visual.test.js; archivos contrastados por hash |
| Suite completa | Pendiente | No disponible en artefacto estático, acceso git bloqueado por DNS |
| Chromium RC46 | Bloqueado localmente | ERR_BLOCKED_BY_ADMINISTRATOR al navegar a localhost |
| Física, colisiones y guardados | Pendiente regresión | Código de simulación y persistencia sin cambios en esta rama |
| Campaña, tres finales, accesibilidad | Pendiente | No se ha recorrido una campaña completa de RC46 |
| Arquitectura, animaciones, anomalías y audio premium | Pendiente | No se han completado las fases restantes |
| Rendimiento | Pendiente | No hay medición de FPS en GPU física |
| Seguridad y licencias | Pendiente auditoría global | No se añadieron dependencias ni recursos externos en esta rama |
| Publicación RC46 | Pendiente | No se certifica despliegue hasta CI y comprobación pública |

No se afirma una puntuación artística ni se etiqueta 1.0 estable. La publicación RC45 se verificó mediante sus trabajos de Actions, no mediante navegación pública en este entorno. Se conserva el bloqueo de Pages condicionado a quality y browser.
