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
