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
