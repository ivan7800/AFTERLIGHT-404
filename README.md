# AFTERLIGHT-404 — Beyond the Last Horizon

**Complete Edition · v1.0.0 GOLD**

Una aventura original de conducción y exploración en motocicleta, ambientada en un valle posapocalíptico. Sigue una señal de radio a través de seis capítulos o elige ampliar la expedición a diez o catorce capítulos en un valle conectado. Investiga su origen, recupera documentos, habla con supervivientes y elige qué hacer con la Ciudadela. El escenario, la geometría y los sonidos se generan mediante código; no se incluyen recursos extraídos del anuncio que inspiró el proyecto.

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

## Historial de desarrollo

Las entradas RC y anteriores que siguen son registros históricos, conservados tal como se escribieron. Sus estados pendientes no describen la aceptación actual; consulta el apartado de Complete Edition para los resultados verificados.

## RC56 — The Last Horizon (candidate)

- Corrected the secret ending title in the epilogue HUD. Added full 14-chapter logical progression from a fresh expedition, exercising real interaction and backup APIs, and a restored-secret-ending UI regression. The test repositions the player between locations; it is not a continuous manual playthrough.
- Added seven native Chromium/WebGL captures of the new interiors at night, checking nonblank pixels and GL errors. Existing 21 regional/profile and seven anomaly checks retained. Physical GPU, listening, controller and artistic/manual acceptance still require evidence. No new content or physics changes.
- RC55 Quality run 46978502689 passed 253/253 tests. RC55 browser and deployment remain pending at time of writing. RC56 full CI pending.

## RC55 — Beyond the Signal (candidate, first expansion implementation)

- Playable optional continuation at the calibrated relay, with chapters XI–XIV, three document-based questions and a fourth conditional ending. Original six/ten-chapter routes and three endings remain available. Existing save format extended with optional beyond progress; evidence validation and one-time departure fuel reserve.
- World extended north to z=3300 (+900 m), two new regions, four connected secondary roads, ten authored locations, seven walkable rooms with documents, shared basin water collision and submerged building geometry, two original adaptive scores. Existing original 15 environmental memories and eight tapes retained.
- Initial architecture uses existing procedural building primitives and site types plus four new archive silhouettes; the railway tunnel is a closed entrance, not a traversable tunnel. Four northern survivors use the existing human rigs with individual costumes, accessories, dialogue and patrols. A 17 m walkable dead-end railway gallery replaces the small archive; additional interiors at the dam, motel and expedition camp complete the seven new rooms. The tunnel is not a through-route. Physical acceptance and complete playthrough remain pending.
- New tests cover all four endings, evidence and save migration; visual harness expanded to 21 region/profile combinations. Isolated campaign functions passed all four ending/restore cases, access-slope and basin checks. Full CI pending; do not merge until RC54 and RC55 validations pass.

## RC54 — The Wanderer (candidate)

- Foot flashlight on L / existing lamp button, short beam with no battery drain; real narrower camera projection for binoculars on Z / HUD, disabled by camera/mount/menu changes. Photos on P / HUD capture the actual rendered scene as JPEG thumbnails (480 px wide), up to 16 local browser entries, download/delete in inventory; no photos in JSON backup.
- Field signal log on K / HUD records discovered nearby anomalies once, persistent via optional save tools field; this is a field record, not recorded audio. Camping beside the parked motorcycle in dry, safe outdoor conditions restores limited stamina/fatigue and advances time by 15 minutes. Existing shelter rest unchanged.
- R3 on foot prioritizes tape, memory and new anomaly record, otherwise toggles optics; Y while using optics takes a photo. Other existing controls unchanged. Browser smoke now checks optics, light, actual JPEG decode and nonblank pixels, and album UI.
- Full native UI and CI still required; no physical controller or visual acceptance claim. RC53 dependencies pending its own PR checks.

## RC53 — The Lost Tapes (candidate)

- 60 catalogued licensed recordings, six musical FM stations with ten tracks each and the existing original score station. Midnight Blues includes blues, acoustic guitar and jazz; Electric Dreams features electronic road rhythms rather than claiming authentic 1980s recordings. All 30 earlier recordings preserved. New links sourced from Audionautix official genre/download pages; retrieval and native playback pending CI.
- Eight cassette discoveries in existing interiors (J / HUD / R3 on foot), four optional broadcast transcripts tied to progression and road locations, persistent journal and tape progress. Optional local Spanish device speech for bulletins and manual tape listening; no remote TTS, no guaranteed voice availability or human-recorded dialogue. Transcripts remain readable.
- Keep existing physics, campaign, save format and original adaptive score. RC51–52 fixes retain strict spatial checks with floating tolerance and allow slower software WebGL initialization. Full QA and publication pending.

## RC51–52 — The Forgotten World / Things Beyond the Road (candidate)

- 15 authored optional site inspections, one per existing location. H / HUD / R3 on foot, stationary within 8 m, chapter gated, one-time journal entry and save persistence through existing story IDs. Existing campaign, endings and radio story beats unchanged.
- Distinct wall exhibits in eight interiors and inspection plates on 15 existing marker posts; no new floor obstacles or collision footprints.
- Seven new localized sky phenomena (styles 3–9), for twelve total, with individually tuned spatial sound. New effects are stylized sky shader illusions, not physical vehicles, NPCs or reversed precipitation. Existing wildlife threat behavior preserved; no new campaign gates.
- Existing 30-track radio and all physics, routes, saves and controls preserved. New tests and native graphical acceptance pending CI. RC53–56, new map areas and extended campaign not yet implemented.

## RC50 — AFTERLIGHT FM: Ghost Frequencies (candidate)

- Optional four recorded-music stations plus original adaptive soundtrack station; 30 catalogued CC BY 4.0 recordings by Shane Ivers, Scott Buckley and Jason Shaw (8/8/8/6 by station). Preferences, volume, non-repeating selection, keyboard B/V/N, right-stick gamepad station cycle, pause/dismount/story silence and anomaly signal attenuation and bounded radio static; end-of-track fade-out and next-track fade-in. Original score unchanged; external radio is muted by default.
- Build-time download and digest manifest, native Chromium media decoding/playback gate and artifact reuse for Pages, no runtime third-party URLs. Para jugar localmente con radio: `python tools/fetch-radio.py`, `python tools/build-site.py site` (directorio vacío) y `python -m http.server 8080 --bind 127.0.0.1 --directory site`. El servidor directo del código fuente no contiene los MP3. See MUSIC-CREDITS.md. Source links verified; actual MP3 retrieval and CI pending, no claim of audio listening quality or successful file retrieval yet.

## RC49 — Pulido tras inspección visual (candidata)

- RC48 superó 234/234 tests y 15/15 vistas WebGL regionales/perfiles; artefacto 15642534603 de Actions 46951081250. RC47 desplegada en 46951894095. RC48 integrada en main 99e1dc0; su despliegue aún no confirmado.
- Inspección de las cinco vistas de calidad alta y captura de gameplay: guantes demasiado claros y frontera con escasa vegetación. Se oscurece el cuero y se añaden cuatro grupos de matorral bajo, con RNG independiente y máximo de 3.600 triángulos visuales adicionales, lejos de vías y accesos. Se mantienen los proxies y la simulación.
- Cockpit comprobado aisladamente: 63.056 triángulos, coordenadas finitas, mismo número de triángulos que RC48.
- El informe RC48 contiene tiempos de envío/sincronización demasiado pequeños para inferir FPS. La prueba RC49 incluye lectura síncrona de un píxel por muestra; mide latencia dibujo-lectura, no FPS físicos. Pendiente ejecución del CI y revisión de nuevas capturas.
- No se certifica aceptación artística, escucha humana, rendimiento en GPU física, partida manual completa ni versión 1.0.

## RC48 — Validación visual regional y animación de reposo (candidata)

- RC46: Quality, Chromium y Pages superados en 46940868693. RC47: 232/232 pruebas, sintaxis y Chromium superados en la PR 46946595977; fusionada en main f94e44b. Despliegue de RC47 aún pendiente de verificar.
- Animación sutil de cabeza en reposo de los personajes humanos; desactivada con reducción de movimiento. Comprobación aislada de 800 poses de los cinco tipos de rig con matrices finitas. Dos nuevas pruebas Node pendientes de CI.
- Nuevo visual-acceptance.py obligatorio en el workflow de navegador: cinco regiones, tres perfiles gráficos, 15 poses de cockpit, verificación de píxeles no uniformes y errores GL, tres tiempos de dibujo sincronizado por pose, estadísticas de geometría y capturas PNG. Se archiva el informe JSON y captura de gameplay de browser-smoke. Los tiempos de SwiftShader no equivalen a FPS en hardware físico. Nuevas comprobaciones todavía no ejecutadas; pendiente CI.
- Se preservan física, controles, mapa, campaña, guardados y banda sonora. No se certifica 1.0 ni aceptación estética sin revisar las capturas y probar hardware real.

## RC47 — Refinamiento de cockpit, atmósfera e interiores (candidata)

- Materiales de cuero y tejido diferenciados, microtextura de poros, refuerzos de muñeca, pliegues, correa y fijaciones del depósito. Cockpit de 63.056 triángulos, dentro de una envolvente acotada; sin cambios de pivotes ni de física.
- Corrección de niebla duplicada en shadeSurface: composición atmosférica única en render.js, también en materiales PBR exteriores.
- Detalles de paneles de avisos en los ocho interiores; no son nuevas pistas legibles ni modifican colisiones. Halo estacionario con borde antialias y eco secundario; sin nuevas modulaciones temporales. Lluvia con filtro interpolado al entrar/salir de refugios; no cambia el grafo musical.
- QA local: 38/38 pruebas seleccionadas (34 regresiones de 9 archivos de main y 4 nuevas), sobre runtime RC45 publicado reconstruido con los cambios RC46/47. Los cinco módulos modificados de esta fase y las pruebas contrastados por hash. Tres programas GLES compilados y enlazados en Mesa llvmpipe; sintaxis JS del runtime correcta. Se ejercitan los tres finales en ambas rutas y el acceso a pie a interiores de la frontera mediante simulación con doble WebGL; no es una partida manual ni prueba de GPU real.
- Chromium local sigue bloqueado por ERR_BLOCKED_BY_ADMINISTRATOR. No hay FPS medidos ni aceptación visual. CI completo y despliegue pendientes. No se declara 1.0 estable; faltan acabado artístico, animaciones, evaluación de audio, recorrido integral y rendimiento.

## RC46 — Atmósfera, vegetación y detalle visual (candidata, no estable)

- Niebla direccional y dependiente de la elevación visual, iluminación de nubes según lluvia, reflejos coherentes con el cielo nocturno y tratamiento cromático de las cinco regiones con transiciones suaves.
- Materiales PBR exteriores y mundo comparten la función atmosférica; se mantiene el tratamiento independiente del cockpit y el espejo.
- Pinos deterministas con perfiles irregulares, modelos cercanos y lejanos, rocas facetadas y seis grupos de vegetación baja en arcenes regionales. Se conservan las posiciones y los proxies de colisión, así como el RNG del mapa.
- Desgaste visual de caminos de tierra y grava, protecciones de nudillos y costuras adicionales de guantes.
- Validación local parcial sobre el artefacto Pages RC45: render.js y las cuatro pruebas nuevas coinciden por hash con la rama. 4/4 pruebas nuevas, sintaxis de todos los módulos de runtime y compilación/enlace de tres programas GLES en Mesa llvmpipe superados. No se ha ejecutado la suite completa localmente; Chromium local bloqueado por ERR_BLOCKED_BY_ADMINISTRATOR. No hay nuevas capturas ni FPS medidos.
- RC45: ejecución 46876222039, quality, browser y deploy correctos. RC46 requiere CI, comprobación del despliegue y aceptación visual/manual; no es una versión 1.0 estable.

## RC45 — Banda sonora original adaptativa (fase 33B)

- Cinco composiciones procedurales originales, una por región: La carretera vacía, Agua sin memoria, La frecuencia, Los ausentes y Más allá del horizonte. Cada una tiene cuatro acordes de ocho segundos y un motivo melódico propio de ocho posiciones, con notas y silencios. Armonía y motivos deterministas, sin recursos musicales externos.
- Cinco osciladores persistentes (tres voces armónicas, motivo y tensión disonante). Cambios de frecuencia y amplitud suavizados. Las anomalías reducen las voces melódicas y añaden tensión proporcional a la proximidad; el epílogo reduce la intensidad. Cuatro segundos de reposo de armonía y motivo al final de cada frase de 32 segundos; la tensión puede permanecer activa si hay una anomalía. Sin creación de nodos por fotograma.
- Controles independientes de efectos y música en ajustes, con persistencia en localStorage. Música al 25% por defecto; al migrar una configuración antigua se respeta el silencio y el límite de volumen anterior. Pausar detiene los objetivos de amplitud de ambas mezclas. Se mantienen los tres canales posicionales, sonidos de motor y pasos de RC44. No se altera la campaña, física ni formato de partida.
- QA local: 61/61 pruebas, cinco nuevas y 56 regresiones de 13 archivos coincidentes por hash con main. Runtime exacto del artefacto publicado RC44 (15599339394); se verifican regiones, acordes, motivos, tensión, silencio, volumen independiente, límites y reutilización de nodos con dobles de Web Audio. Sintaxis JS y build de 45 módulos superados; el ajuste posterior de migración de volumen pasó node --check. El intento de prueba local de Chromium se bloqueó al navegar por ERR_BLOCKED_BY_ADMINISTRATOR. Se amplía el smoke obligatorio de GitHub para comprobar migración, controles independientes, persistencia y siete osciladores nativos (dos de motor y cinco de música), sin eliminar pasos ni controles previos.
- RC44 superó Quality, Chromium y Pages en 46873419168. RC45 pendiente de suite completa (224 pruebas previstas), Chromium y Pages. La música se sintetiza en directo; no se ha escuchado ni equilibrado en hardware real y no equivale a una banda sonora orquestal producida. Pendiente: acabado artístico de audio, sonido binaural, iluminación cinematográfica, rendimiento y partida manual integral.

## RC44 — Sonido ambiental posicional (fase 33A)

- Cuatro focos sonoros ambientales fijos (lago, estación de bombeo, apartadero y repetidor), ruido de movimiento de la fauna según especie y velocidad, e interferencia de radio diferenciada por estilo de anomalía. Tres canales persistentes seleccionan la fuente ambiental y animal dominante y la anomalía activa; volumen dependiente de distancia, orientación estéreo relativa al jugador y transiciones suavizadas. Se reutiliza el generador de ruido original; sin descargas, muestras externas, voces grabadas ni banda sonora todavía.
- Los interiores atenúan lluvia y viento y filtran el viento; la interferencia y otras fuentes tienen menor intensidad bajo techo. Pausa, silencio y ausencia de fuentes ponen a cero los objetivos de mezcla. Salida mono alternativa si el navegador no ofrece StereoPannerNode. No es aún audio binaural HRTF, reverberación geométrica ni oclusión por rayos.
- QA local: 65/65 pruebas (cuatro nuevas, 56 regresiones originales y cinco de audio-feedback, verificadas contra los hashes de main). Validación de orientación, atenuación, fuentes y especies, condiciones de campaña, interiores, pausa, silencio, tres canales y alternativa mono; también pasos, montaje, colisiones y motor. Se partió del artefacto publicado RC42 y se reconstruyeron anomalies.js y life.js de RC43 con hashes exactos; el renderizador local sigue siendo RC42, por lo que las comprobaciones gráficas RC43/44 corresponden a CI, no a esta selección. Sintaxis JS y build estático de 44 módulos superados en esa copia. Los tres archivos de audio/pruebas publicados coinciden con los hashes locales.
- RC43 superó Quality en 46869299295, pero volvió a fallar el smoke de Chromium por tiempo de espera del audio de pasos; Pages quedó bloqueado. RC44 mantiene el despliegue condicionado a Quality y Chromium. Se refuerza el smoke: cuenta sonidos de pasos nativos por duración específica (no cualquier efecto), exige desplazamiento real y tres panners nativos, comprueba AudioContext en ejecución, amplía el margen de pasos a 90 s bajo SwiftShader y registra diagnósticos al fallar. Chromium local bloqueado por ERR_BLOCKED_BY_ADMINISTRATOR; no se ha confirmado la causa del fallo previo ni que estos cambios lo resuelvan. Suite completa prevista: 219 pruebas.
- Pendiente: escuchar y equilibrar la mezcla en navegador/hardware real, banda sonora original adaptativa, acústica 3D avanzada, voces, pulido visual y campaña completa.

## RC43 — Niebla inmóvil y velo de la cordillera (fase 32B)

- Dos fenómenos nuevos de emplazamiento fijo, desde el capítulo VI: niebla verdosa en el ramal de la cantera (z=1600, 10 m de desplazamiento lateral de roadX) y velo vertical de luz pálida en la cordillera (z=2240, mismo desplazamiento). Cinco anomalías en total, con tres estilos de shader: halo, bruma localizada y velo luminoso. Se mantienen los radios, el registro persistente y la desactivación en epílogo de RC42.
- La bruma usa una aproximación cromática dependiente de la distancia de los fragmentos y la proximidad a la anomalía, junto con un banco en el cielo. El velo es una forma angular luminosa en el shader del cielo, anclada a una dirección calculada desde un punto elevado del mundo. No son niebla volumétrica real ni fuentes de luz físicas. Sin parpadeos, cambios de cámara ni nuevas alteraciones de controles.
- Los animales cercanos a las dos nuevas anomalías pueden huir de su centro (18 m para la bruma, 24 m para el velo) cuando el fenómeno está activo cerca del jugador. Se reutilizan la memoria de amenaza, las rutas de escape y las colisiones existentes; la amenaza directa del jugador tiene prioridad. No se altera el comportamiento de los NPC ni de los tres halos anteriores. No se añade ninguna condición a los finales.
- QA local: 63/63 pruebas en selección de regresión, tres nuevas pruebas de estilo, progresión, persistencia y reacción de fauna. Dos ensayos de 400 pasos de 0,05 s con nueve actores y colisiones del mapa generado (7.200 comprobaciones de posiciones, sin penetraciones detectadas). Se ha comprobado la reacción del zorro de la cantera y el ciervo de la cordillera. Los seis archivos funcionales nuevos/modificados coinciden por hash con los probados. Sintaxis JS, build de 43 módulos y tres shaders GLES en Mesa llvmpipe correctos. Cuatro capturas nativas comparativas sin errores GL; se añade un modo PHENOMENA_ONLY al trazador actual. No se ha ejecutado localmente toda la suite ni una partida manual.
- RC42 superó Quality inicialmente, pero Chromium agotó el tiempo de espera del audio de pasos. La repetición de los trabajos fallidos en 46867570611 superó Quality, Chromium y Pages sin cambiar el código ni relajar las pruebas. No se conoce la causa exacta del primer timeout. RC43 pendiente de suite completa (215 pruebas previstas), Chromium y Pages.
- Pendiente: sonido espacial y banda sonora, niebla volumétrica y luz física, apariciones más elaboradas, pulido artístico, equilibrio de campaña y rendimiento en hardware real.

## RC42 — Halos y anomalías ambientales (fase 32A)

- Tres fenómenos sobrenaturales de emplazamiento fijo: El halo del lago (azul, Puesto del Eco, desde el capítulo II), La corona del pórtico (violeta, desde el IV), El último testigo (ámbar, Mirador de la frontera, desde el VI). Se activan al acercarse a 80 m, alcanzan intensidad máxima a 40 m y se registran a 30 m. Pueden volver a verse al regresar antes del desenlace, pero se anotan una sola vez. No bloquean campaña, física ni controles.
- Efecto angular de halo en shader de cielo, anclado a un punto 18 m sobre el terreno, más mezcla cromática local en shader de materiales del mundo. Sin parpadeos, cambios de cámara ni animación añadida; compatible con movimiento reducido. No es una fuente luminosa física, no tiene reflejos de halo ni sombras propias, y no modifica las rutas tempranas de sombreado PBR de moto y bidón. Se añade opción diagnóstica interna anomalies:false. Los fenómenos se desactivan en el epílogo.
- Registro persistente en campo opcional anomalies del guardado v1, validación de identificadores y progreso, cola de avisos narrativos con señal sonora existente y diario. Los guardados anteriores siguen funcionando. No se añaden requisitos para los finales.
- QA local: 60/60 pruebas (7,38 s), cuatro nuevas y 56 regresiones de 13 archivos verificados por hash contra main. Runtime del artefacto Pages RC41 (15596061326); los seis archivos funcionales nuevos/modificados coinciden con los hashes locales. Sintaxis JS, build de 43 módulos y compilación/enlace de tres shaders GLES en Mesa llvmpipe correctos. Seis capturas nativas (tres comparaciones con/sin efecto) sin errores GL; diferencias visuales comprobadas. Se utilizó un trazador diagnóstico local adaptado de RC14; se añade el mismo modo ANOMALIES_ONLY al trazador actual del repositorio. Sin pruebas de GPU física ni partida manual.
- RC41 superó Quality, Chromium y Pages en 46865159111. RC42 pendiente de suite completa (212 pruebas previstas), smoke Chromium y Pages. Pendiente: anomalías con mayor variedad visual, efectos interactivos, sonido espacial y música, pulido artístico, rendimiento y prueba integral.

## RC41 — Resistencia, fatiga y exposición (fase 31B)

- Supervivencia ligera con resistencia, fatiga y humedad del equipo, valores acotados de 0 a 100. La carrera real consume resistencia; caminar, conducir y parar permiten recuperarla. Al agotarse se bloquea temporalmente la carrera hasta recuperar 30 puntos, pero se conserva la marcha normal. La fatiga aumenta con la actividad y la lluvia aumenta la humedad; ambas reducen la recuperación. No hay muerte, hambre, sed ni consumibles obligatorios.
- Los ocho interiores protegen de la lluvia y permiten secar el equipo. Permanecer quieto dentro reduce fatiga. Cuatro puntos de descanso (San Telmo, Kilómetro 47, refugio de la cresta y ermita) permiten recuperar los tres indicadores desde la mochila y avanzar el reloj 30 minutos de juego (180 s de reloj de simulación). Requiere estar a pie, dentro y detenido; no consume suministros ni altera el progreso, la moto o los inventarios. El clima sigue el reloj; no se simulan las rutinas completas de NPC durante el salto temporal.
- HUD de resistencia a pie y aviso de agotamiento, indicadores completos y botón de descanso en la mochila. Guardado v1 con campo opcional survival, restauración acotada y compatibilidad con partidas anteriores. La recuperación de emergencia garantiza al menos 50 puntos de resistencia. No se modifican las misiones, capítulos, finales, controles ni mejoras de motocicleta.
- QA local: 69/69 pruebas (8,41 s), seis nuevas (cinco de lógica y una de interfaz con dobles DOM/WebGL/almacenamiento), más 63 regresiones de la copia local RC40. Los archivos editados coinciden por hash con main antes de aplicar cambios, y los siete archivos nuevos/modificados coinciden con las versiones probadas. Un primer ensayo dio 68/69 porque el aparcamiento del fixture de interfaz estaba dentro de un proxy de colisión del edificio; se comprobó el mapa generado y se trasladó la moto a una posición válida antes de repetir. Sintaxis JS y build Pages de 42 módulos correctos. No se ha ejecutado localmente toda la suite ni una partida manual completa.
- RC40: Quality, Chromium y Pages superados en 46863881126. RC41 pendiente de suite completa (208 pruebas previstas), smoke Chromium y Pages. Pendiente: equilibrio de supervivencia en expedición completa, anomalías, nuevas animaciones/efectos, fidelidad artística, audio y pruebas con hardware real.

## RC40 — Mantenimiento y mejoras de motocicleta (fase 31A)

- Tres estados de componentes (motor, neumáticos y suspensión) con desgaste ligado a desplazamiento real, acelerador, frenada y superficie. No se desgastan al caminar o permanecer inmóvil. El motor desgastado pierde hasta un 25% de fuerza motriz y consume hasta un 30% más; neumáticos desgastados reducen el multiplicador de agarre hasta un 25%; suspensión desgastada aumenta la amplitud de las irregularidades hasta un 50%. Son parámetros de equilibrio arcade, no mediciones mecánicas. El estado general por impactos se mantiene independiente.
- Tres mejoras permanentes instalables en el Taller del Viaducto desde la mochila: motor eficiente (multiplicador de consumo 0,82), neumáticos mixtos (multiplicador de agarre 1,16, limitado al agarre máximo 1), suspensión reforzada (multiplicador de irregularidades y desgaste de suspensión 0,65). Cada una consume una caja de piezas, restaura ese componente y no puede repetirse. Requiere moto detenida a menos de 26 m del taller y, si se está a pie, a menos de 2,6 m de la moto. Las piezas existentes compiten con la reparación y los encargos; no se introducen recursos infinitos.
- La reparación con piezas recupera hasta 45 puntos del estado general y de cada componente, incluso si el estado general ya está al máximo. Se añaden indicadores de componentes y botones de mejora en la mochila. Se mantiene la escala de combustible 0–100, las recompensas existentes y el límite de velocidad original. Guardado v1 con campo opcional maintenance, valores acotados, mejoras únicas y número limitado por piezas recogidas; los guardados anteriores empiezan con los componentes al 100% y sin mejoras. No se altera el modelo 3D ni se simula la instalación física.
- QA local: 62/62 pruebas en una ejecución y 1/1 de interfaz en otra (63/63 en total). Siete nuevas pruebas y 56 regresiones, obtenidas de la copia original y verificadas por hash contra main; runtime exacto del artefacto Pages RC39 (15594256313). Se comprueba desgaste por terreno y distancia, ausencia de desgaste en reposo/a pie, consumo durante conducción simulada, requisitos y costes de instalación, límites, reparación y restauración. La prueba de interfaz utiliza los manejadores reales de main con dobles DOM, almacenamiento y WebGL. Sintaxis JS y build de 41 módulos correctos. Los siete archivos nuevos/modificados coinciden con los hashes locales probados. No se ha medido distancia de frenado, oscilaciones reales de la cámara o rendimiento físico con las mejoras; la suite completa y Chromium quedan pendientes de CI.
- RC39 superó Quality, Chromium y Pages en 46861655150. RC40 pendiente de suite completa (202 pruebas previstas), smoke Chromium y Pages. Pendiente: equilibrio mediante una expedición completa, mejoras visuales y personalización, depósito ampliado si se revisa el sistema de capacidad, supervivencia del protagonista, nuevas anomalías, fidelidad artística, audio y pruebas manuales.

## RC39 — El circuito de los ausentes (fase 30B)

- Una investigación de campo opcional de tres etapas disponible tras calibrar el observatorio: inspeccionar el cuadro de presión de la estación de bombeo, comprobar el circuito de la cantera y decidir el destino del circuito de iluminación del apartadero. Requiere recuperar los documentos correspondientes y acercarse a pie a cada punto interior en orden. Se añade un marcador propio al mapa, un objetivo en el diario y un botón contextual (G o cruceta abajo). No sustituye la interacción principal ni modifica la progresión de campaña.
- Dos resoluciones definitivas: aislar el circuito apaga permanentemente la iluminación interior del apartadero, inutiliza su interruptor y recupera hasta 30 puntos del estado de la motocicleta; conservar la iluminación mantiene operativo su interruptor, enciende la luz y recupera hasta 25 puntos de combustible. La elección exige la moto aparcada a menos de 30 m. Se permite cancelar y volver posteriormente. Recompensa única, limitada al 100 %. La extracción de componentes y la reserva son narrativas, no objetos nuevos ni una red eléctrica simulada.
- Persistencia mediante el campo opcional fieldMission del esquema v1. Se valida el progreso contra la evidencia documental y se restablece el apagado del apartadero si la decisión fue aislar. No se repiten recompensas al cargar. Se conservan las puertas, el repetidor, los tres finales y los dos encargos de RC38. La investigación es adicional a las seis misiones secundarias previas; se registra aparte en el diario. No se abre ninguna misión de campo nueva tras finalizar la campaña.
- QA local: 64/64 pruebas (6,71 s), ocho nuevas (siete de lógica, persistencia, iluminación y acceso, una de interfaz con dobles DOM/WebGL/almacenamiento) y 56 regresiones cuyos archivos se comprobaron por hash contra main. Runtime exacto del artefacto Pages RC38 (15593258633). La prueba de acceso usa el renderizador real con doble WebGL, planificación local y controles step() para caminar desde las entradas hasta las tres posiciones de inspección; se reposiciona entre edificios y se suministran las evidencias en el fixture, no es una partida continua. Se comprueba interiorLight y el estado del interruptor, no se realizaron capturas nuevas. La interfaz valida marcador, cancelación, botón, teclado y guardado. Sintaxis JS y build de 40 módulos correctos.
- RC38 superó Quality, Chromium y Pages en 46860134989. RC39 pendiente de CI completo (195 pruebas previstas), smoke Chromium y Pages. Pendiente: más misiones de campo, nuevos modelos/objetos de interacción, consecuencias ambientales de mayor alcance, nuevos personajes, validación manual y rendimiento físico.

## RC38 — Encargos y decisiones de suministros (fase 30A)

- Dos encargos opcionales con diálogo de elección y consecuencias persistentes: «Una radio para los que quedan» (Inés) y «La última noche de guardia» (Tomás). Se desbloquean después del encuentro, documento y testimonio personal correspondientes. Compartir suministros consume una caja de piezas o un bidón respectivamente y recupera hasta 40 puntos de combustible o 55 puntos de estado de la moto. Se requiere llevar el recurso y tener la motocicleta aparcada a menos de 20 m, con margen para la recompensa. Conservar los suministros cierra el encargo sin recompensa; volver sin elegir permite reconsiderarlo.
- Conversación explícita independiente de la interacción general (T, cruceta arriba o botón contextual visible cerca de un NPC). Reutiliza el menú de decisiones accesible por teclado, mando y ratón/táctil. Mantiene prioridad de E/X para la campaña y evita que una conversación pendiente bloquee el desenlace del refugio. La elección revalida cercanía, visibilidad, estado de campaña y recursos.
- Diario con estado de ambos encargos, textos diferenciados tras aceptar o rechazar y conservación del resultado en el campo opcional favors del esquema v1. Se validan identificadores, testimonios y evidencia de recursos; las recompensas no se vuelven a aplicar al cargar. Los encargos sin resolver se cierran al terminar la campaña. Se conservan las seis misiones secundarias originales, ambas rutas y los tres finales; los dos encargos se contabilizan aparte. La reparación del receptor y el generador es narrativa, no una simulación eléctrica o un cambio visual del edificio.
- QA local: 64/64 pruebas (6,37 s), ocho nuevas (siete de lógica y una de interfaz con dobles DOM/WebGL/almacenamiento) y 56 regresiones cuyos archivos se verificaron por hash contra main. Se utilizó el runtime exacto del artefacto Pages RC37 (15589370092); los tres módulos editados/nuevos y el HTML con el nuevo botón coincidieron con los probados. La primera prueba de interfaz situaba la moto en la carretera principal, a más de 20 m de Inés; se corrigió el emplazamiento de prueba a una posición de aparcamiento cercana y segura y se repitió. Pruebas de consumo, recompensa única, rechazo, cancelación, oclusión, guardado, restauración y final no bloqueado correctas. Sintaxis JS y build de 39 módulos correctos. No se ejecutó localmente toda la suite ni se probó con mando físico.
- RC37 superó Quality, Chromium y Pages en 46849499077. RC38 pendiente de suite completa (187 pruebas previstas), smoke Chromium y Pages. Pendiente: encargos encadenados con objetivos de campo, consecuencias físicas/visuales, nuevos personajes, diálogos más ricos, supervivencia, anomalías y pruebas manuales.

## RC37 — Escenas de radio y testimonios personales (fase 29B parcial)

- Nueve acontecimientos narrativos originales vinculados a la posición y al capítulo activo: cuatro en la ruta clásica y cinco exclusivos de la expedición norte. Incluyen recuerdos incongruentes, anticipaciones de la señal, registros del convoy y una respuesta humana tras calibrar el repetidor. Se presentan como texto contextual y una señal sonora sintetizada existente, no como voces grabadas, nuevas secuencias animadas o cambios físicos del escenario.
- Dos testimonios personales nuevos de Inés y Tomás, disponibles al volver a conversar a pie tras el encuentro original y la recuperación de su documento correspondiente. Amplían la historia del hermano de Inés y la hija de Tomás. No sustituyen los primeros diálogos ni los requisitos de los tres finales.
- Cola de avisos narrativos para no interrumpir el aviso activo; las escenas detectadas quedan registradas y pueden releerse en el diario aunque se abandone la sesión antes de mostrarse el aviso. El campo opcional story del guardado v1 conserva identificadores válidos, sin duplicados, coherentes con progreso, rama y documentos. Los guardados antiguos se restauran sin escenas registradas. El epílogo conserva los descubrimientos y no activa escenas nuevas.
- QA local: 50/50 pruebas seleccionadas (7,90 s), cuatro nuevas pruebas de escenas, persistencia, requisitos y testimonios; interfaz ampliada para comprobar detección, autoguardado y diario, y regresiones de ambas rutas, vida, simulación, recuperación y guardados. Un intento anterior dio 47/48 por una copia antigua de campaign.test.js que esperaba cuatro misiones secundarias; se recuperó la versión exacta de main (f84c18a) y se repitió la selección completa. Los seis blobs modificados/nuevos coinciden con los archivos locales probados. Sintaxis de módulos JS y build Pages de 38 módulos correctos. No se ejecutó localmente toda la suite ni se probó manualmente el audio.
- RC36 superó Quality, Chromium y Pages en 46848144212. RC37 pendiente de suite completa (179 pruebas esperadas), smoke Chromium y Pages. Se mantienen los diez capítulos disponibles, seis misiones secundarias, tres finales, nueve actores y el mapa. Pendiente: conversaciones con decisiones, nuevos personajes, escenas cinematográficas, voces y acontecimientos con efectos visuales/físicos, pruebas manuales y rendimiento real.

## RC36 — Campaña ampliada: más allá del refugio (fase 29A)

- Se incorpora una ruta principal opcional de diez capítulos. En el capítulo VI, el jugador puede conservar cualquiera de los tres desenlaces originales o escoger «Investigar más allá del refugio» para abrir los capítulos VII–X. No se altera ni se obliga a repetir una campaña clásica ya finalizada.
- VII: La presión de los ausentes (estación de bombeo); VIII: La piedra que escucha (cantera); IX: El vagón de los nombres (apartadero); X: Más allá del último horizonte (ermita y repetidor). Los objetivos enlazan el registro de presión, la grabación de la cantera, el manifiesto del vagón 47, el cuaderno del campanero y las instrucciones del operador. Reutilizan los interiores, documentos y mecanismo interactivo existentes, añadiendo contexto narrativo, objetivos ordenados y confirmación de hallazgos. Recoger el documento de un capítulo activo a pie permite avanzar; los documentos ya recogidos se confirman al volver a examinarlos dentro del edificio.
- El último capítulo guía al jugador hasta los documentos pendientes, la consola del repetidor y, tras calibrar el canal 47, el acceso exterior para elegir uno de los tres desenlaces. Los tres tienen textos finales específicos de la nueva ruta; el desenlace broadcast conserva los requisitos de los tres documentos originales y dos testimonios. No se añade un cuarto final.
- HUD, mapa, diario, resumen final e importación reflejan el número real de capítulos (6 o 10). El esquema v1 se conserva, con campo opcional campaign.frontier; la restauración valida el progreso según los documentos y calibración. Los guardados clásicos conservan su estructura y final. La ruta ampliada no modifica el mapa ni la física, no añade nuevos NPC ni coleccionables.
- QA local: 36/36 pruebas en una ejecución (8,06 s), siete nuevas pruebas de campaña y 29 regresiones, incluida interfaz ampliada con doble DOM/WebGL. Se verifican los tres finales extendidos, ruta clásica, guardado/exportación/importación lógica, evidencias fuera de orden, rechazo de decisiones anticipadas y progreso del HUD/mapa/diario. Una prueba adicional incluida en las siete usa el renderizador real con doble WebGL, planificación local y controles peatonales step() para entrar en cinco edificios, recuperar los documentos y calibrar el repetidor. Se reposiciona el estado entre emplazamientos; no constituye una partida continua en carretera ni prueba manual. Los cinco blobs modificados/nuevos coinciden con los probados. Sintaxis JS/MJS y build de 37 módulos correctos.
- RC35 superó Quality, Chromium y Pages en 46846337796. RC36 pendiente de suite completa (175 pruebas esperadas), smoke Chromium y Pages. Se usó el runtime local RC35 con hashes de archivos editados y regresiones comprobados contra main, no toda la suite local. Pendiente: escenas narrativas propias, personajes adicionales, decisiones intermedias, mayor densidad de acontecimientos, prueba integral manual, fidelidad artística, audio y rendimiento.

## RC35 — Ecosistema ampliado y liebre articulada (fase 28B)

- Cuatro hábitats fijos nuevos: liebre del valle (z=240–265), liebre de la frontera (z=1380–1405), zorro de la cantera (z=1590–1615) y ciervo de la cordillera (z=2230–2255). Siete animales en tres especies (tres ciervos, dos zorros, dos liebres) y dos NPC; nueve actores. Se conservan identificadores, puntos y orden de los cinco actores originales. Los doce puntos nuevos y sus ocho conexiones son practicables sobre el mapa generado y los puntos están a más de 8 m de las carreteras. Sin aparición aleatoria.
- Liebre original con pelaje pardo estilizado, orejas largas, ojos, cola corta y patas posteriores más robustas. Rig específico de 15 huesos, IK y skinning, marcha y carrera con fases de pares de patas diferenciadas, pose de alimentación; no es una simulación física de saltos. Percepción, velocidades y hábitos propios; se integra en el sistema de huida de RC34.
- Malla compartida entre las dos liebres: 27.432 vértices cercanos y 7.410 lejanos (-73,0 %), 34.842 vértices almacenados en un buffer de 48 bytes por vértice (1.672.416 bytes lógicos adicionales). Se conserva LOD, culling, pases de sombra y retrovisor. No equivale a una medición de VRAM total, RAM o FPS.
- QA local sobre el artefacto publicado de RC34 (15582094237): 64/64 pruebas, 61 regresiones verificadas contra main y tres nuevas. Las pruebas nuevas comprueban identificadores, guardados, perfil, mallas, LOD, deformación, dibujo y cuatro hábitats. En el mapa generado con 1.340 proxies: 4.800 iteraciones de 0,05 s en cuatro condiciones fijas, 43.200 comprobaciones de posiciones de nueve actores sin colisión estática. Los cuatro animales nuevos recorren entre 110,2 y 191,6 m durante el ensayo agregado. Sintaxis JS/MJS, build de 37 módulos y tres shaders GLES correctos. Dos capturas nativas Mesa llvmpipe de liebre en reposo y carrera sin errores GL; trazador diagnóstico local adaptado, se añade HARE_ONLY al trazador del repositorio. La comprobación de buffers de tests/render.test.js se adapta al nuevo buffer y se conserva la suite completa para CI.
- RC34 superó Quality, Chromium y Pages en 46838289483. RC35 pendiente de suite completa (168 pruebas esperadas) y smoke Chromium; no se ha ejecutado localmente la suite completa del repositorio. Sin cambios de campaña, mapa, arquitectura estática, controles ni esquema de guardado. Las posiciones de fauna siguen siendo transitorias.
- Pendiente: más especies y hábitats, acabado artístico, sonidos propios de la fauna, cadena trófica, rendimiento real y partida manual. Continuar con fase 29: expansión narrativa y capítulos sin romper los tres finales actuales.

## RC34 — Fauna: percepción, huida y hábitos (fase 28A)

- Perfiles diferenciados de ciervo y zorro: visión, campo visual, sensibilidad al ruido, reacción al motor y a la carrera del jugador, velocidad de fuga y duración de pánico. La niebla, lluvia y noche reducen la visión; el zorro conserva mejor la visión nocturna. La detección visual usa colisiones bidimensionales, el ruido es una aproximación por RPM y velocidad, no propagación acústica.
- Huida mediante evaluación de corredores cortos libres de obstáculos (4 o 1,5 m), separación respecto a la última posición detectada de la amenaza y preferencia moderada por alejarse de la carretera. Si no hay salida válida espera, sin teletransporte. Mantiene comprobaciones dinámicas de colisión, giros graduales y velocidad de cada especie. Se permite salir de un solapamiento inicial con el jugador aumentando la separación.
- Los dos ciervos descansan de noche y el zorro al mediodía; con lluvia fuerte buscan puntos de resguardo de su hábitat. Alternan desplazamiento y alimentación simulada en puntos existentes, con una pose de cabeza inclinada suavizada. No hay alimento consumible ni guaridas modeladas, ni cadenas tróficas, depredación o reproducción. Las posiciones y estados transitorios se reinician al cargar como antes.
- QA local: 28/28 pruebas específicas y de regresión iniciales; 112/112 en selección ampliada con archivos de prueba existentes verificados por SHA contra main y cinco pruebas nuevas. Un intento de ejecutar todos los tests de la copia local dio 123/133 por diez fallos de fixtures obsoletos de arquitectura, renderizado, interfaz y cartografía, que todavía esperaban materiales y números de versiones antiguas. No se altera ni se publica ninguna de esas copias; faltan pruebas de main en la copia local. La suite completa real de GitHub (165 previstas) sigue siendo obligatoria.
- Diagnóstico del mapa: tools/check-npc-world.mjs superó 4.800 iteraciones de 0,05 s en cuatro estados meteorológicos/horarios, 24.000 comprobaciones de posición de los cinco actores sobre los 1.340 proxies reales sin colisión. Los tres animales se desplazan durante el tramo inicial, con menor actividad según hora y lluvia. Ensayo de huida con obstáculo sintético y persistencia de última amenaza superado. Sintaxis JS/MJS, build de 37 módulos y tres shaders GLES en Mesa llvmpipe correctos. Sin nuevas capturas ni mediciones de FPS.
- RC33 superó Quality, Chromium y Pages en 46837268830. RC34 pendiente de CI remoto. Se mantienen los tres animales (dos ciervos, un zorro), dos NPC, 15 lugares, ocho interiores, seis capítulos, seis misiones secundarias y tres finales. Próxima fase: ampliar fauna y hábitats mediante emplazamientos comprobados; pendiente navegación global, fidelidad artística, sonidos animales, rendimiento y pruebas manuales.

## RC33 — Percepción y conversación contextual (fase 27B)

- Inés y Tomás disponen de percepción local con campo visual, alcance diferenciado, reducción por lluvia, niebla y noche, y comprobación de visibilidad mediante segmentos sobre colisiones peatonales. La detección sonora se aproxima mediante velocidad y RPM de la moto y velocidad de marcha. No se simula propagación acústica ni visibilidad tridimensional.
- Estado temporal de alerta y orientación hacia el jugador cuando lo detectan; conversación solo a pie y sin obstáculos interpuestos. El HUD y la interacción emplean las mismas colisiones del mundo. Se conserva la navegación A* de RC32 y el destino al retomar la rutina.
- Gestos esqueléticos de brazos para vigilancia, resguardo, descanso y alerta, suavizados y subordinados a locomoción y conversación. Se preserva el primer diálogo original, con nuevas respuestas posteriores según meteorología, repetidor y desenlace. Encuentros y campaña compatibles con el esquema de guardado v1.
- QA local: 57/57 pruebas seleccionadas de percepción, navegación, rig, vida, campaña, simulación y exploración; seis pruebas nuevas. La prueba de rig que bloqueó RC32 (153/154 pruebas en Quality, Chromium correcto, despliegue omitido en 46836356824) ahora sitúa al jugador a pie durante la conversación. La prueba de reanudación considera el nuevo estado de alerta. Se recuperó la prueba de campaña exacta de main antes de repetir la selección. Los ocho blobs modificados/nuevos coinciden con los probados.
- Diagnóstico del mapa: 4.800 iteraciones de 0,05 s en cuatro estados meteorológicos/horarios fijos mediante tools/check-npc-world.mjs y doble WebGL; 24.000 comprobaciones de posiciones de cinco actores sobre los 1.340 proxies reales sin colisión. Ambos NPC conservan su patrulla, descanso y vigilancia. Sintaxis JS, build de 36 módulos y tres shaders GLES en Mesa llvmpipe correctos. No se realizaron nuevas capturas ni pruebas manuales de animación.
- RC31 publicado correctamente. RC33 pendiente de suite completa de CI (160 pruebas esperadas), smoke Chromium y Pages. No se relajan las condiciones de publicación. Pendiente: percepción 3D, navegación global e interior, posiciones de NPC persistentes, fauna más variada, fidelidad artística, audio y pruebas físicas de rendimiento.

## RC32 — Navegación local y rutinas de supervivientes (fase 27A)

- Inés y Tomás usan planificación determinista A* local de ocho direcciones sobre una cuadrícula de 0,75 m, con línea directa cuando es viable, comprobación de segmentos cada 0,20 m y simplificación de rutas. Búsqueda limitada a destinos a 32 m y 1.600 nodos expandidos; rutas transitorias en caché, reintento tras bloqueo y ausencia de teletransporte. Se comprueban obstáculos estáticos, puertas, moto aparcada, jugador y otros actores.
- Los NPC conservan el destino cuando no existe ruta; esperan y vuelven a intentar, en lugar de avanzar arbitrariamente el índice de patrulla. Inés patrulla la estación, vuelve al punto exterior de resguardo con lluvia y descansa por la noche. Tomás patrulla el refugio, usa otro punto con lluvia y vigila la carretera de noche. Las posiciones se mantienen en los tres puntos originales de cada personaje; no se simula entrada en un refugio cubierto.
- Conversación únicamente con el jugador a pie, con histéresis de proximidad. Al alejarse, el NPC reanuda su rutina. Se conservan textos, encuentros persistentes, campaña, esquema de guardado y fauna. Los planes se recalculan tras cargar; no se guardan las posiciones individuales de los NPC.
- QA local: 44/44 pruebas seleccionadas, seis nuevas y 38 regresiones de vida, simulación, exploración, puertas y protagonista. Comprobación adicional con los 1.340 proxies reales generados por el renderizador mediante doble WebGL: 4.800 iteraciones de 0,05 s en cuatro estados meteorológicos/horarios fijos, 24.000 comprobaciones de posición de los cinco actores sin colisión. Ambos NPC patrullan más de 41 m por minuto simulado en el tramo despejado inicial; descansan o vigilan en sus puntos durante la noche, y vuelven a patrullar de día. Diagnóstico reproducible en tools/check-npc-world.mjs. Sintaxis JS y build de 35 módulos correctos.
- RC31 superó Quality, Chromium y Pages en 46834459968. RC32 pendiente de la suite completa en GitHub (154 pruebas previstas) y smoke Chromium; no se afirma validación manual ni FPS. No se modifica la geometría ni los recursos existentes.
- Pendiente: percepción con línea de visión, rutinas interiores reales, diálogos contextuales, animaciones de tareas, navegación global y fauna avanzada. La búsqueda local no garantiza encontrar todas las rutas del mapa.

## RC31 — Protagonista visible y cámara exterior a pie (fase 26D)

- Cámara exterior opcional a pie con C/Y; primera persona sigue siendo la predeterminada. Se comprueba el espacio detrás del jugador con colisiones peatonales, puertas y motocicleta aparcada; si no hay dos metros libres se vuelve temporalmente a primera persona. Distancia máxima 3,25 m. Es una aproximación conservadora 2D con altura de terreno, no una cámara con raycast 3D completo.
- Modelo procedural original del protagonista con casco claro, visor azul oscuro, ropa de expedición, mochila y guantes. Reutiliza el esqueleto humano y el skinning existente; animación de brazos y piernas basada en el ciclo de marcha, velocidad, retroceso y orientación lateral. Malla propia en cámara exterior y sombras solares asociadas. No se modifica la malla de los NPC ni del motorista sentado.
- Transición visual de montaje/desmontaje mediante un leve descenso de cámara de hasta 7 cm durante 0,42 s, desactivado con movimiento reducido. No es una animación corporal de subida/bajada de la moto. Se conservan las comprobaciones físicas de montaje, controles y guardado v1; cámara peatonal y transición son estados transitorios y se reinician al cargar o recuperar.
- QA local: 52/52 pruebas, cuatro nuevas y 48 regresiones verificadas contra main (incluidos controles de puertas, audio, exploración, recuperación, simulación, vida y guardados). Se detectó una copia antigua del test de coleccionables local; se sustituyó por el test exacto de main antes de repetir la suite. Sintaxis JS, build de 34 módulos y tres shaders GLES correctos. Tres capturas nativas Mesa llvmpipe de quieto, caminar y correr sin errores GL; malla y poses finitas comprobadas. La captura local usa un trazador diagnóstico adaptado; se incorpora PLAYER_ONLY al trazador del repositorio. La prueba de renderizado y el smoke Chromium se amplían para comprobar cámara exterior; pendientes de CI remoto.
- RC30 superó Quality, Chromium y Pages en 46833022409. RC31 pendiente de suite completa (148 pruebas esperadas) y smoke. Pendiente: animaciones corporales de montaje, pulido de marcha y modelo artístico, cámara 3D avanzada, mando físico y rendimiento real. No se afirma calidad 9,5/10.

## RC30 — Puertas animadas y colisiones sincronizadas (fase 26C parcial)

- Las ocho puertas correderas completan su recorrido en 0,55 segundos de simulación. El panel se desliza dentro de la pared; se ajusta el grosor de la hoja y sus molduras para que no sobresalgan durante el desplazamiento. La vista principal, retrovisor y sombras usan la misma posición y las cachés se invalidan cuando cambia.
- El obstáculo dinámico ocupa la porción realmente cerrada del hueco, con margen de seguridad peatonal. El cierre se invierte si el jugador, un NPC o la moto ocupan el umbral durante el movimiento. Se puede invertir el movimiento manualmente sin saltos; el interruptor de luz conserva la posición de la puerta. Los mensajes indican apertura/cierre en curso.
- El esquema de guardado v1 conserva el estado objetivo y no restaura posiciones transitorias; sigue abriendo puertas que coinciden con la posición peatonal guardada. No hay cambios en campaña, mapa, recursos, controles ni geometría estática.
- QA local: 41/41 pruebas (cuatro nuevas de animación, cuatro de controles de habitaciones actualizadas y 33 regresiones de audio, simulación, vida, recuperación y guardado). Se usaron módulos de RC29 y las pruebas de regresión coinciden por hash con main. Sintaxis JS, build Pages de 33 módulos y tres shaders GLES correctos. Tres capturas nativas Mesa llvmpipe de puerta abierta, intermedia y cerrada sin errores GL; tras ajustar el grosor, las diferencias de píxeles respecto a la puerta abierta quedan dentro del hueco. Se añade modo DOORS_ONLY al trazador del repositorio para reproducir estas vistas; la captura local se ejecutó con un trazador diagnóstico adaptado.
- RC29 superó Quality, Chromium (incluido el audio nativo) y Pages en 46828087714. RC30 queda pendiente de la suite completa en GitHub (144 pruebas esperadas) y smoke Chromium.
- Pendiente: animación corporal visible del protagonista, transiciones de montaje, respuesta visual adicional, audio espacial, IA, fidelidad artística, sombras locales, streaming y pruebas con hardware real. No se afirma calidad 9,5/10 ni rendimiento medido.

## RC29 — Pisadas y respuesta sonora (fase 26B parcial)

- Pisadas procedurales discretas sincronizadas con la distancia recorrida: un pulso por cada medio ciclo del paso de RC28, aproximadamente 0,785 m. Cinco perfiles: camino, grava, terreno irregular, madera y piedra; la lluvia modifica el timbre exterior y la velocidad modifica la intensidad. Se sustituye la capa de ruido peatonal continuo, manteniendo motor, viento, lluvia, rodadura de moto e impactos.
- Siete perfiles de interacción: recogida, puerta, interruptor, repetidor, montaje/desmontaje, acción correcta y acción bloqueada. Los sonidos usan ruido filtrado y tonos originales, con envolventes cortas, límite de frecuencia de disparo y liberación de nodos al terminar. No se incorporan archivos de audio externos.
- El rastreador evita duplicar pisadas en fotogramas inmóviles, pausas, silencio, cambios de sesión, discontinuidades y cambios de montaje. El volumen se controla mediante la configuración existente; las señales de texto permanecen. Se silencia la nueva capa al salir del juego activo.
- QA local: 66/66 pruebas (cinco nuevas y 61 regresiones de audio, simulación y otros subsistemas), ejecutadas sobre los módulos reales de RC28 recuperados del artefacto publicado de Pages 15546941283 y los archivos modificados, con tests de regresión que coinciden por hash con main. Incluye caminata real de simulación, parada por obstáculo, perfiles, reinicios y doble de Web Audio. Sintaxis JS y build Pages de 33 módulos correctos. Los cuatro blobs JS modificados/nuevos coinciden con los probados.
- RC28 superó Quality, Chromium y Pages en 46757953242. En RC29 se añade al smoke Chromium un contador de llamadas nativas de inicio de fuentes de duración corta y una caminata real después de desmontar. Se permite autoplay en el navegador de CI únicamente. El navegador local impide navegar al servidor de pruebas (ERR_BLOCKED_BY_ADMINISTRATOR); por tanto, el smoke ampliado y la suite completa (140 pruebas esperadas) quedan pendientes de CI remoto. Las pruebas de sonido no sustituyen una escucha real.
- Pendiente: animación corporal visible del protagonista, animación de puertas, audio espacial, mezcla musical, mayor fidelidad de efectos, mando físico y rendimiento real. Sin cambios de mapa, geometría, campaña, guardados ni controles.

## RC28 — Exploración peatonal precisa (fase 26A)

- Aceleración progresiva al caminar y correr; reducción inmediata de la velocidad al reducir o soltar el mando para conservar precisión cerca de objetos. Velocidad máxima normal 2,6 m/s, carrera hacia delante 4,5 m/s, marcha atrás 2 m/s. Movimiento diagonal normalizado.
- Desplazamiento lateral Q/R y cruceta izquierda/derecha; se mantienen W/S, A/D, gatillos y botones anteriores. A pie, el eje vertical izquierdo permite avanzar/retroceder, el eje horizontal derecho girar y L3 correr. No se modifican los controles de conducción.
- Colisiones peatonales comprueban primero la posición combinada y permiten deslizarse por ejes si está bloqueada. El ciclo de pasos avanza solo con distancia real recorrida. Oscilación suave de cámara vertical y lateral, desactivable con movimiento reducido. No se añade todavía un modelo corporal visible del protagonista ni nuevos clips de animación esquelética.
- Estados transitorios reiniciados al montar, desmontar, cargar y recuperar; esquema de guardado v1, puertas, interruptores, inventario, misión del repetidor y finales conservados.
- QA local: 135/135 pruebas (75,90 s), cuatro nuevas pruebas de entrada, locomoción, ciclo de pasos y reinicio; las 15 pruebas específicas de exploración, puertas y locomoción también superadas. Recorrido completo de campaña y rutas norte/alpina, sintaxis JS/MJS, build de 32 módulos y compilación/enlace de tres shaders GLES en Mesa llvmpipe correctos. RC27 superó Quality, Chromium y Pages en 46756616462. RC28 pendiente de CI remoto.
- Pendiente: validación física de mando y táctil, sensaciones de cámara, respuesta de audio, animaciones visibles, nuevas mecánicas de interacción y optimización de hardware. No hay medición de FPS ni nueva captura visual en esta fase.

## RC27 — La voz al otro lado (fase 25C)

- Ermita del Deshielo y Repetidor de la cordillera convertidos en interiores explorables, con perfiles de materiales y luz propios, mobiliario, puertas e interruptores persistentes. Se conserva el exterior de la ermita; el edificio técnico del repetidor usa una cubierta plana. Ocho interiores, ocho puertas y ocho interruptores en total.
- Investigación opcional «La voz al otro lado»: recupera el cuaderno del campanero y las instrucciones del operador; accede a la consola del repetidor a pie, enciende su iluminación de emergencia y sintoniza el canal indicado. Tres frecuencias cíclicas, respuesta de error y confirmación de portadora estable, indicador de estado verde y entrada de diario. La iluminación sirve de requisito de alimentación simplificado, no de simulación eléctrica. La voz se comunica mediante texto, no mediante grabación.
- Dos documentos adicionales, 14 coleccionables (ocho documentos, tres bidones y tres cajas de piezas) y seis misiones secundarias. La calibración y su canal se conservan en guardados v1 y copias exportadas, con validación de evidencias y tipos. Las partidas anteriores y los tres finales originales no requieren los documentos alpinos ni completar esta misión.
- Se mantienen 15 localizaciones, seis capítulos, tres finales, 2,0746 km² brutos y 1.340 proxies de colisión; las dos construcciones alpinas cambian su proxy de edificio cerrado por el de habitación transitable. Hash de los 1.239 obstáculos anteriores a la cordillera idéntico. Almacenamiento lógico de geometría estática 81.023.232 → 81.329.224 bytes, aproximadamente +0,38 %.
- QA local: 131/131 pruebas (77,69 s), incluidas dos pruebas nuevas de investigación alpina y acceso a los controles; nueve pruebas específicas repetidas tras endurecer la validación del guardado, 9/9. Campaña continua, rutas norte y alpina, sintaxis JS/MJS y build de 31 módulos correctos. Tres shaders Mesa GLES 3.2 compilados y enlazados, cinco capturas ALPINE_ROOMS_ONLY sin errores GL; indicador verde visible en el repetidor calibrado. El render software no acredita rendimiento de GPU física ni partida manual.
- Publicación: RC26 superó Quality y Chromium, pero su primer despliegue falló porque deploy-pages no encontró el artefacto pese a estar visible mediante la API. Reintento 2 de 46754968804 completado con éxito. Se añade una espera de propagación de 20 segundos tras detectar el artefacto, sin relajar las pruebas obligatorias; efectividad pendiente de CI de RC27.
- Pendiente: habitaciones secretas específicas, animación de puertas, puzles más elaborados, sombras locales, acabado artístico, streaming/instancing, audio de voces, pruebas de mando físico y rendimiento real. No se amplía la superficie ni la campaña principal en esta entrega.

## RC26 — Puertas e interruptores persistentes (fase 25B parcial)

- Seis puertas correderas con estados abierto/cerrado, malla compartida, colisión peatonal y de NPC cuando están cerradas. Pueden operarse desde ambos lados mediante E/X o el botón de interacción; el HUD identifica la acción contextual. Se impide cerrar sobre el jugador, una moto aparcada o un personaje. El cambio entre estados es instantáneo, sin animación de desplazamiento.
- Seis interruptores junto a las entradas interiores; apagan y encienden independientemente la iluminación local y la apariencia emisiva de las luminarias. No simulan una red eléctrica. La malla de puertas se incluye en vista principal, retrovisor y pase de sombras solares; los cambios invalidan las cachés correspondientes.
- Estados por habitación guardados y exportados en el esquema v1. Las partidas anteriores conservan puertas abiertas y luces encendidas por defecto; se descartan identificadores y tipos inválidos y se abre una puerta si el jugador restaurado ocupa el umbral. La recogida de recursos mantiene prioridad. No se modifican los 1.340 obstáculos estáticos ni los contenidos de campaña.
- QA local: 129/129 pruebas (74,48 s), cuatro nuevas pruebas de puertas, bloqueo de paso, seguridad, iluminación, persistencia y restauración. Se repitieron las cuatro pruebas específicas tras reforzar la comprobación de accesibilidad del interruptor; 4/4 correctas. Suite de campaña y rutas completa, sintaxis JS/MJS y build Pages de 31 módulos correctos. Tres shaders compilados y enlazados en Mesa GLES 3.2, cuatro capturas CONTROLS_ONLY sin errores GL (puerta abierta/cerrada de día y luz encendida/apagada de noche). RC25 superó Quality, Chromium y Pages en 46753335585. RC26 pendiente de CI remoto.
- Pendiente: animaciones de puertas, mecanismos eléctricos y equipamiento más complejos, nuevos interiores de la cordillera, calidad artística, sombras locales, streaming/instancing, rendimiento y partida manual en hardware real. No se han añadido capítulos ni ampliado el mapa.

## RC25 — Identidad interior e iluminación localizada (fase 25A parcial)

- Seis perfiles de interior diferenciados por suelo, material, paleta de muebles y temperatura de luz. Los muebles conservan sus colisiones y dimensiones; se sustituyen los objetos genéricos por libros, mantas, recipientes, instrumentos, herramientas y paneles específicos de cada lugar. Luminarias suspendidas sobre la altura de paso.
- Iluminación local aproximada en shader, con atenuación por distancia, componente direccional y volumen de habitación; se activa cerca del edificio y se limita a ese volumen. Opción de diagnóstico interiorLighting:false. No es iluminación global, no proyecta sombras locales y los materiales PBR con salida temprana no reciben esta contribución. Las luces no son aún interruptores interactivos ni dependen de la alimentación eléctrica.
- Se conservan seis interiores, doce coleccionables, cinco misiones secundarias, campaña de seis capítulos y tres finales. No se altera el mapa ni el esquema de guardado. Se mantienen los 1.340 obstáculos; el hash de los 1.239 anteriores a la cordillera coincide con RC24. Almacenamiento lógico estático 80.976.048 → 81.023.232 bytes (+0,058 %).
- QA local final: 125/125 pruebas (79,13 s), dos nuevas pruebas de perfiles/volúmenes y seguridad de decoración, verificación adicional del envío de uniformes y desactivación de luz en el test de renderizado, campaña continua y rutas norte/alpina. Sintaxis JS/MJS y build de 30 módulos correctos; tres shaders compilados y enlazados con Mesa GLES 3.2. Doce capturas nocturnas INTERIORS_ONLY (seis pares con luz desactivada/activada) sin errores GL; aumenta el brillo medio RGB en los seis pares. RC24 superó Quality, Chromium y Pages en 46750638574. RC25 pendiente de CI remoto.
- Pendiente: acabado artístico de alta fidelidad, puertas y elementos realmente interactivos, luz con oclusión/sombras locales, variación espacial del mobiliario, interiores de la cordillera, streaming/instancing, rendimiento y partida manual en hardware real. No se afirma calidad 9,5/10 ni FPS medidos.

## RC24 — Cordillera Blanca (fase 24C)

- Límite norte ampliado de z=1850 a z=2400: 820 × 2530 m, área rectangular bruta de 2,0746 km² (+27,78 % respecto a RC23). El eje principal añade 609,94 m y la Travesía de las Agujas 759,44 m de trazado aproximado, medidos integrando la pendiente horizontal; total aproximado de carreteras 5,83 km.
- Nueva región de caliza clara, pendiente gradual y relieves laterales. El mapa identifica cinco franjas regionales por posición. Paso de las Agujas con pináculos de roca irregulares, Ermita del Deshielo con portal arqueado, rosetón, cruz y campanario, Repetidor de la cordillera con torre de aproximadamente 32 m; cinco agrupaciones de derrubios rocosos deterministas. Tres descubrimientos nuevos (15 en total). Los edificios nuevos son exteriores cerrados, no interiores ni nuevos capítulos.
- Se preservan los 1.239 obstáculos anteriores con hash SHA-256 22208209179b496213170cac8913a013d03b27c078ba58b56b25d297a256c9c6; 1.340 obstáculos en total. El valle conserva terreno, trazados, guardados y campaña; la cordillera distante se desplaza para quedar fuera del mapa jugable. La cartografía amplía el objetivo de descubrimientos.
- Almacenamiento lógico del VBO+EBO estático: 77.858.720 → 80.976.048 bytes (+4,00 %); no equivale a memoria total ni a FPS. La región conserva resolución longitudinal de malla de 5 m; no se ha implementado streaming.
- QA local final: 123/123 pruebas (73,32 s), dos nuevas pruebas de región y conducción continua, 1.765 pasos de simulación de 0,05 s desde z=1860 hasta z>=2395, sin teletransporte durante el recorrido, sin bloqueo ni pérdida de guardado. Se conserva recorrido completo de campaña. Sintaxis JS/MJS y build de 29 módulos correctos; tres shaders compilados y enlazados, tres capturas ALPINE_ONLY sin errores GL (Mesa GLES 3.2 llvmpipe). Se repitió la suite completa tras mejorar la ermita y los pináculos. RC23 superó Quality, Chromium y Pages en 46745221998. RC24 pendiente de CI remoto.
- Pendiente: densidad y calidad artística de la nueva región, interiores y misiones nuevas, streaming/instancing, medidas reales de hardware y validación manual. Se mantiene una estructura cartográfica longitudinal, todavía lejos del objetivo de 8–12 km².

## RC23 — El convoy que no llegó (fase 24B, contenido de la frontera)

- La estación de bombeo, la cantera y el apartadero pasan de edificios cerrados a interiores accesibles a pie. Tres espacios con puertas abiertas, mobiliario, suelo y equipamiento ambiental específico: manómetros y conducción elevada, herramientas de cantera y panel ferroviario. Las estructuras reutilizan el sistema existente de colisiones interiores; no hay nuevos obstáculos exteriores ni cambios de coordenadas del valle.
- Cinco coleccionables adicionales: tres documentos vinculados entre sí (registro de presión, parte del turno nocturno y manifiesto del vagón 47), un bidón y repuestos. Total: seis interiores, doce coleccionables (seis documentos, tres bidones y tres cajas de piezas) y cinco misiones secundarias. La nueva investigación «El convoy que no llegó» usa el diario y progreso persistente, sin imponer un orden de recogida.
- Compatibilidad: se mantienen los tres documentos originales y dos testimonios como requisito del desenlace broadcast. Las nuevas pistas no invalidan finales ni partidas existentes. Se conserva el formato v1 y la campaña principal de seis capítulos; la nueva investigación no es un capítulo ni un final adicional.
- QA local: 121/121 pruebas en una ejecución de npm test (63,24 s), incluidas las dos nuevas pruebas de compatibilidad del final original y equipamiento interior, la campaña continua y el recorrido norte. Sintaxis JS/MJS y build Pages de 29 módulos correctos. Seis capturas de las entradas/interiores con Mesa GLES 3.2 llvmpipe; todas las llamadas GL completadas sin errores. Se conservan 1.239 proxies y el hash de los 1.118 del valle original. RC22 superó Quality, Chromium y Pages en 46740993499. RC23 pendiente de CI remoto.
- Pendiente: acabado artístico de mayor fidelidad, mobiliario más diverso, iluminación interior localizada y nuevas regiones. No se amplía superficie en RC23 (1,6236 km² brutos). El contenido actual es una investigación documental, no una cadena de puzles complejos ni una simulación funcional de equipos. FPS, memoria y mando físico pendientes.

## RC22 — La frontera norte (fase 24A)

- Ampliación del límite norte de z=1230 a z=1850; área rectangular bruta de 1,1152 a 1,6236 km² (+45,59 %). Se conserva la anchura de 820 m. Nuevo terreno elevado de forma progresiva y cordillera desplazada fuera del espacio jugable.
- Prolongación del eje principal (682,75 m de trazado aproximado) y nuevo Camino de la cantera (795,93 m); ambas conexiones conservan continuidad. Cuatro nuevos lugares de interés con arquitectura diferenciada, accesos, descripciones e integración en mapa: estación de bombeo, cantera, apartadero y mirador de la frontera. Cinco agrupaciones de vegetación determinista con LOD.
- Se conservan las coordenadas del valle original y el hash de sus 1.118 obstáculos; total 1.239 proxies de colisión. La cartografía pasa de 8 a 12 descubrimientos: las partidas antiguas conservan los ocho anteriores pero el objetivo de cartografía se amplía. Se mantiene el esquema de guardado y la campaña original de seis capítulos; no se han añadido interiores, personajes ni capítulos.
- QA local: 118/118 regresiones y 1/1 nueva prueba de conducción continua de la frontera y restauración (119 pruebas en total ejecutadas en dos invocaciones), sintaxis JS/MJS y build Pages de 29 módulos. Se comprueba la accesibilidad de carreteras y accesos, la conservación de obstáculos y un recorrido desde z=1240 hasta z>=1830 con controles reales de simulación, sin teletransporte durante el recorrido. Renderizador verificado mediante doble WebGL, no captura visual de navegador ni validación artística. RC21 superó Quality, Chromium y Pages en 46739147626. RC22 pendiente de CI remoto.
- Pendiente: densidad y calidad artística de la frontera, interiores interactivos, nuevas misiones, streaming, memoria/FPS de hardware físico y partida manual. La expansión se mantiene por debajo del objetivo de 8–12 km².

## RC21 — Adherencia combinada y suspensión por ejes (fase 23B)

- Presupuesto arcade de adherencia: la demanda lateral consume parte de la reserva de frenado y tracción. Lluvia, grava y terreno irregular reducen la adherencia; la pérdida progresiva de dirección usa el indicador de deslizamiento existente. No simula dinámica lateral independiente ni neumáticos físicos.
- Suspensión delantera y trasera con muelles amortiguados independientes, rugosidad muestreada a cada lado longitudinal de la moto y compresión según transferencia de peso. Su promedio y diferencia alimentan la elevación y el cabeceo existentes; no hay animación independiente de horquillas ni simulación de contacto físico de ruedas.
- Reinicio de estados transitorios al montar, desmontar, cargar o recuperar partida. Se conservan controles, mapa, colisiones y formato de guardado.
- Ensayo reproducible de frenada: newState(), speed=15 m/s, elapsed=0 (seco) o 120 (lluvia), step con brake:1, reverse:false y dt=.01 hasta parar. Seco 7,82 m en 1,06 s; lluvia 9,42 m en 1,28 s. Valores de equilibrio del juego, no distancias reales de seguridad vial.
- QA local: 118/118 pruebas (cuatro nuevas), recorrido continuo de los seis capítulos superado, sintaxis JS/MJS y build Pages de 29 módulos correctos. RC20 superó Quality, Chromium y Pages en 46737997335. RC21 pendiente de CI remoto.
- Pendiente: sensaciones con mando físico, sonido, derrape lateral y suspensión visual articulada si las pruebas de juego lo justifican. La siguiente fase prioriza expansión cartográfica y contenido jugable; el instancing/streaming y benchmark de hardware siguen abiertos.

## RC20 — Transmisión automática y transferencia de peso (fase 23A)

- Cinco marchas arcade con histéresis (subidas a 18/35/53/72 km/h y bajadas a 14/30/47/65 km/h), cambio de 160 ms y reducción de par máxima del 28 %, recuperada progresivamente. Revoluciones diferenciadas por marcha y marcha atrás acotada. Las relaciones son parámetros ficticios de juego, no una simulación mecánica validada.
- Transferencia de peso suavizada durante aceleración/frenado, aplicada al cabeceo existente de la motocicleta. Los estados transitorios se reinician al montar, desmontar, restaurar partidas y recuperar la expedición. Se conservan límite de velocidad, terreno, controles, colisiones y formato de guardado.
- Corregida una interacción de campaña que la nueva temporización del recorrido reveló: cerca de Tomás, el diálogo repetido podía ocultar la decisión final. Se conserva el primer diálogo, se prioriza el objetivo activo en la siguiente interacción y se permite volver a hablar cuando no hay objetivo cercano. HUD coherente con la prioridad; recogida de objetos sigue siendo prioritaria.
- QA local: primera suite 112/113, fallo al acceder a la decisión final; tras corregirlo, 114/114, incluido recorrido continuo de seis capítulos y prueba específica de Tomás. Cinco pruebas nuevas de transmisión, RPM, transferencia de peso y reinicio; una nueva de campaña. Sintaxis JS/MJS y build de 28 módulos correctos. RC19 superó Quality, Chromium y Pages en 46737000351. RC20 pendiente de CI remoto.
- Pendiente: adherencia combinada, frenado y derrapes, suspensión avanzada, validación de sensaciones con mando físico, sonido y rendimiento. No se ha ampliado el mundo.

## RC19 — Geometría estática indexada (fase 22C parcial)

- Reutilización exacta de vértices Float32 por sector: posición, normal, color y material deben coincidir bit a bit. Índices Uint32 y drawElements en los pases principal, espejo y sombras; se conservan orden de triángulos, rangos, LOD, colisiones y materiales.
- Datos de geometría estática: 2.668.770 vértices originales → 1.543.396 almacenados y 2.668.770 índices. VBO + EBO: 106.750.800 → 72.410.920 bytes (101,81 → 69,06 MiB; -32,17 %). Es almacenamiento lógico de buffers, no uso total de VRAM ni RAM. La indexación añade trabajo y memoria temporal al arranque.
- Ocho capturas WORLD_ONLY de RC18 y RC19 idénticas píxel a píxel en RGB con Mesa llvmpipe. Los contadores anteriores de triángulos enviados, llamadas y sectores coinciden en las ocho escenas; se añaden storedWorldVertices y worldGeometryBytes. No se ha medido el aumento de FPS.
- QA local: 108/108 pruebas; comprobación adicional de UI con el main.js remoto (hash f10851f); sintaxis JS/MJS, tres shaders GLES y build de 27 módulos. El código de juego modificado y las pruebas coinciden por hash con los probados. RC18 superó CI y Pages en 46733468853. RC19 pendiente de CI remoto.
- Benchmark opcional: instalar Playwright (python -m pip install playwright; python -m playwright install chromium) y ejecutar python tools/benchmark-browser.py --frames 30. Mide inicio, mediana/p95 de envío y finalización sincronizada con gl.finish en nueve combinaciones de escena y perfil, con resolución y renderer identificados. --software fuerza SwiftShader; no representa FPS jugables ni permite comparar GPU con software. Validación sintáctica correcta; la ejecución local se bloqueó por ERR_BLOCKED_BY_ADMINISTRATOR al navegar al servidor local, antes del benchmark.
- Instancing y streaming siguen pendientes; la indexación no es equivalente a ellos. Conviene avanzar en la física y retomar el streaming al ampliar el mapa, medir carga y memoria de arranque y validar el benchmark en hardware real.

## RC18 — LOD de pinos y detalles arquitectónicos (fase 22B parcial)

- Pinos con geometría cercana original y alternativa distante de menor complejidad: tronco y cinco niveles de copa, sin ramas pequeñas. Posiciones, semilla, terreno y obstáculos conservados. Ventanas y contraventanas mantienen su forma base; travesaños y lamas pequeñas se omiten en sectores lejanos.
- LOD estático por sectores de 64 m y distancia al sector de 75/110/160 m según perfil. Alternativas mutuamente excluyentes, empaquetadas en un VBO; orden por nivel y fila espacial para reducir fragmentación de rangos. Vista principal, espejo y sombras usan el mismo origen y política. Diagnóstico worldLOD:false conserva nivel cercano.
- Ocho escenas idénticas a RC17 (WORLD_ONLY): suma de vértices del mundo 9.122.013 → 6.803.754 (-25,41 %); espejo 1.025.220 → 943.092 (-8,01 %); sombras 2.362.914 → 2.166.552 (-8,31 %, incluye objetos). Llamadas de dibujo del mundo 205 → 285 (+39,02 %); primera implementación descartada: 1.224. El VBO del mundo añade 228.240 vértices (8,71 MiB). No se demuestra una mejora de FPS; puede aumentar el coste CPU y la memoria.
- QA local: 105/105 pruebas, tres shaders Mesa GLES 3.2, ocho fotogramas nativos sin errores GL, sintaxis JS/MJS y build de 26 módulos. Hash de los 1.118 obstáculos conservado. RC17 superó CI y Pages en 46731151049. RC18 pendiente de CI remoto.
- Pendiente: instancing, streaming, transiciones suaves de LOD y medición de tiempos de fotograma/memoria en navegador y hardware físico. No se ha ampliado el mapa ni se ha añadido una nueva campaña.

## RC17 — Niveles de detalle geométrico de actores (fase 22A)

- Dos mallas por tipo de actor, con el mismo esqueleto y un único búfer GPU por tipo. La malla cercana es idéntica a RC16 (hash de los vértices float32); la lejana reduce la teselación radial y de elipsoides, conservando accesorios, huesos y pesos de deformación.
- Distancias nominales de cambio de 22/32/45 m para Rendimiento/Equilibrado/Alto, con histéresis de 3 m a cada lado. Selección compartida entre vista principal, retrovisor y sombras al renderizar cada pase. Contadores separados de vértices de actores por pase; opción de diagnóstico actorLOD:false.
- Comparación reproducible a 40 m: Inés 50.214 → 15.360 vértices (-69,41 %); Tomás 47.244 → 14.838 (-68,59 %); ciervo 42.864 → 12.492 (-70,86 %); zorro 32.166 → 9.006 (-72,00 %). No equivale a una mejora de FPS del juego completo. Las mallas adicionales ocupan aproximadamente 2,36 MiB en los VBO (51.696 vértices de 48 bytes).
- QA local: 103/103 pruebas, sintaxis JS/MJS, tres shaders Mesa GLES 3.2, ocho capturas nativas comparativas y build Pages de 26 módulos. Las diferencias de píxeles de los pares se limitan a las pequeñas regiones de los actores. Sin cambios en física, colisiones, guardados, mapa ni campaña. RC16 superó CI y Pages en 46728437539. RC17 pendiente de CI remoto.
- Pendiente: LOD de vegetación y arquitectura, instancing, streaming y benchmark de FPS/memoria en navegador y hardware físico. No se ha ampliado el mapa.

## RC16 — Identidad visual de personajes y fauna (fase 21B)

- Inés y Tomás tienen equipamiento diferenciado, pañuelo, correas y detalles de ropa y mochila; cinta de pelo para Inés y gorro para Tomás. Ciervo y zorro incorporan rasgos faciales; el ciervo gana ramificaciones de cornamenta. Variación continua del color del pelaje sobre la superficie existente.
- Accesorios vinculados a los huesos existentes y validados en pose. Sin cambios en IA, navegación, colisiones, campaña ni guardados. Recursos procedurales originales, no modelos escaneados ni pelaje físico.
- QA local: 100/100 pruebas; sintaxis JS/MJS correcta; tres programas gráficos compilados y enlazados con Mesa GLES 3.2; ocho poses renderizadas sin errores GL; build Pages de 25 módulos. Dos pruebas nuevas verifican identidad, huesos, deformación, límite de 65.000 vértices por malla y variación cromática. Rendimiento físico y revisión artística manual pendientes. CI remoto pendiente para RC16.

## RC15 — Moto y motorista de expedición (fase 21A)

- Nueva postura sentada con brazos y piernas continuos, guantes junto a los puños, botas junto a reposapiés, casco, protecciones y mochila. Barras de protección, mandos, tapas, parrilla y equipaje en la moto aparcada y en marcha.
- Geometría procedural original, integrada en las rutas existentes de materiales, sombras y cámaras. Sin modificar física, guardados, mapa ni campaña. No es un modelo profesional importado ni una animación esquelética del conductor.
- QA local: 98/98 pruebas, sintaxis JS correcta, 3/3 shaders Mesa GLES y seis vistas nativas sin errores. Build Pages de 24 módulos. Coste geométrico exterior: 121.044 vértices aparcada y 138.306 con motorista (antes 107.076 y 110.748). No equivale a una medición de FPS. CI remoto pendiente para este commit. RC14 sí superó el despliegue de GitHub Actions en la ejecución 46723291138.

## RC14 — Optimización y auditoría (fase 20)

- El lago utiliza una única definición de límites y nivel compartida por el renderizador, el mapa y la detección de agua. La motocicleta y el personaje se detienen antes de entrar en zonas sumergidas; el rescate existente recupera partidas antiguas bloqueadas conservando su progreso. La detección usa altura analítica y superficie triangulada, con muestreo del radio de colisión. No añade natación, física de agua ni reflejos reales.
- Generación del terreno con dos filas de vértices en caché, liberación anticipada del array de geometría y reutilización de las poses de actores por fotograma. No se altera la altura física ni el formato de guardado.
- Sectores de vegetación de 48 m (antes 96 m); sectores restantes de 96 m. Agrupación de rangos visibles contiguos del mismo VBO en los tres pases (principal, retrovisor y sombra). El diagnóstico distingue lotes de dibujo y sectores visibles. No se han creado mallas LOD geométricas nuevas.
- Comparación de ocho escenas idénticas con RC13: 2.076 → 205 llamadas de dibujo del mundo en el pase principal (-90,13 %); 9.580.689 → 9.122.013 vértices enviados (-4,79 %); retrovisores -15,75 % y sombras -22,14 % de vértices enviados. No son mediciones de FPS ni de memoria. Véase `docs/QA-RC14-comparison.json` y `QA.md`.
- `npm test` (97 pruebas); `python tools/check-shaders.py`; `WORLD_ONLY=1 node tools/trace-render.mjs /tmp/afterlight-rc14` y `python tools/replay-render.py /tmp/afterlight-rc14`. Chromium sigue bloqueado por la política del entorno; no se certifica una versión estable. La publicación continúa pendiente.

## RC13 — Deformación esquelética (fase 19 parcial)

Los cuatro modelos originales (Inés, Tomás, ciervo y zorro) emplean skinning lineal de dos huesos por vértice, pose de reposo y matrices inversas de bind. Las extremidades continuas se generan con anillos de transición alrededor de rodillas y codos; los pesos varían suavemente. Las botas, cara y accesorios conservan un anclaje rígido. La cinemática inversa y la IA anteriores se conservan; el mismo shader de vértices se utiliza en la vista, retrovisores y mapa de sombras. La nueva malla usa 48 bytes por vértice en lugar de 40 exclusivamente para actores. El resto de la geometría mantiene su formato.

Pruebas: `npm test`; `python tools/check-shaders.py`; `SKIN_ONLY=1 node tools/trace-render.mjs /tmp/afterlight-skin` y `python tools/replay-render.py /tmp/afterlight-skin`. Los ocho fotogramas auténticos están en `docs/previews/rc13/`. Se conserva el estilo procedural; no se ha incorporado una malla profesional, importación glTF con skins/animaciones, nuevos clips ni PBR específico para piel y pelaje. No se garantiza que no existan intersecciones en articulaciones extremas ni deslizamiento del pie. Véase QA.md.

## RC12 — Materiales del paisaje y vegetación (fase 18 parcial)

- Textura original lineal RGBA de 256 × 256 con cuatro canales (suelo, grava, roca, corteza), repetición y mipmaps. Mapeo triplanar y microrrelieve por derivadas; mezcla del BRDF PBR con el sombreado anterior para preservar el color. Activo en Equilibrado/Alto y con transición entre 65 y 115 m; Rendimiento mantiene el sombreado legado. No es PBR completo para todo el mundo.
- Ramas adicionales, rocas con más segmentos, etiquetas visuales propias y hierba con puntas animadas por viento. La opción de movimiento reducido desactiva el viento en ambos pases (visible y sombras). La animación afecta solo a una parte de las hojas de hierba, no a todas las plantas.
- Interpolación exacta de los triángulos del terreno para anclar vegetación y rocas; sin cambios en altura física, distribución de obstáculos, campaña ni guardado.
- Ondulación adicional del lago y modulación por lluvia; reflejo aproximado del cielo, no reflejo de escena ni simulación de agua.

Pruebas: `npm test`; `python tools/check-shaders.py`; `WORLD_ONLY=1 node tools/trace-render.mjs /tmp/afterlight-world` y `python tools/replay-render.py /tmp/afterlight-world`. Véase QA.md y las capturas auténticas en `docs/previews/rc12/`. No incorpora modelos botánicos importados, instancing ni nuevos niveles de detalle geométricos. El estilo sigue siendo low-poly.

## RC11 — Motocicleta con materiales PBR (fase 17)

La moto procedural existente utiliza el mismo BRDF GGX/Schlick del bidón, con parámetros independientes de cromado, acero, pintura, goma y tejido. Una textura original de 128 × 128 con cuatro canales lineales aporta microdetalle: metal cepillado, cuero, pintura y tejido. El mapeo triplanar en coordenadas del objeto evita depender de UV nuevas y mantiene el detalle al girar el manillar o las ruedas; las derivadas producen un relieve aparente sutil. La lluvia altera rugosidad y color. El material se activa únicamente en la motocicleta (cockpit, exterior y aparcada) y conserva el dial, aguja y retrovisores originales. Los guardabarros, discos de freno, muelles, escape y alforjas se han revisado. La geometría continúa siendo procedural, sin nuevo modelo GLB de alta fidelidad ni HDR real. La campaña, colisiones y guardado no se han modificado. Para comparar, ejecutar `BIKE_ONLY=1 node tools/trace-render.mjs /tmp/afterlight-bike` y `python tools/replay-render.py /tmp/afterlight-bike` en Linux con Mesa y Pillow. Véase `QA.md`.

## RC10 — Materiales de alta fidelidad (fase 16)

El bidón interactivo utiliza `src/assets/fuel-can-pbr.glb` y tres mapas originales de 256 × 256: color base, normales y ORM (R oclusión, G rugosidad, B metalicidad). El importador admite un subconjunto estático y opaco de glTF 2.0 con `TEXCOORD_0` float, factores metallic-roughness, color base y emisivo y referencias a imágenes PNG/JPEG embebidas. El renderizador PBR usa GGX/Schlick, normales tangentes reconstruidas por derivadas, sRGB para color y datos lineales para normales/ORM, mipmaps y texturas blancas de reserva. El ambiente se aproxima con el cielo procedural; no hay IBL HDR completo.

El recurso incluido trae sus píxeles RGBA precalculados, generados de las mismas imágenes GLB, para mantener el arranque síncrono sin bibliotecas externas. Otros modelos necesitan aportar píxeles decodificados compatibles al cargador de materiales; todavía no hay decodificador automático de imágenes arbitrarias ni integración de mallas animadas. Se conserva el importador legado RC9. En RC10, el resto del mundo y la moto mantenían sus materiales anteriores; RC11 amplía la ruta PBR a la motocicleta. No se ha medido el rendimiento físico. Reproducción del recurso: `python tools/make-pbr-fuel.py`. Véase `docs/PBR-PIPELINE.md` y `QA.md`.

## Ejecutar en Windows 11

1. Descomprime el ZIP en una carpeta local.
2. Si tienes Python 3 instalado, ejecuta `START-WINDOWS.bat`. Si no, instálalo desde python.org (opción Add Python to PATH) o mediante `winget install -e --id Python.Python.3.11`.
3. Abre `http://127.0.0.1:8080` en Edge, Chrome o Firefox con WebGL 2 y aceleración gráfica habilitada.
4. Pulsa Iniciar expedición.

No se necesitan Node.js, npm, servidores remotos, claves API ni descargas de modelos para jugar. No abras `index.html` por doble clic: los módulos ES requieren un servidor HTTP. Si el puerto 8080 está ocupado, utiliza `python -m http.server 8081 --bind 127.0.0.1` y abre el puerto 8081.

En Linux: `./start-linux.sh` (o `sh start-linux.sh`). En cualquier sistema con Python 3: `python -m http.server 8080 --bind 127.0.0.1` desde la carpeta del juego.

## Controles

| Acción | Teclado | Mando estándar (durante la partida) |
|---|---|---|
| Acelerar | W / ↑ | RT / A |
| Frenar y marcha atrás | S / ↓ | LT / B |
| Solo frenar (sin marcha atrás) | Espacio | — |
| Girar | A/D / ←/→ | Stick izquierdo |
| Cambiar cámara (también a pie) | C | Y |
| Interactuar | E | X |
| Hablar / encargos cerca de un NPC | T | Cruceta arriba |
| Investigación de campo (botón contextual) | G | Cruceta abajo |
| Mapa | M | Ratón / teclado |
| Pausa | Esc | Start |
| Bajar / subir a la motocicleta | F | LB |
| Mochila y diario | I | RB |
| Encender / apagar faro | L | Back / View |
| Caminar / retroceder | W / S | RT / LT, A / B o eje vertical izquierdo |
| Girar a pie | A / D | Stick izquierdo |
| Correr a pie | Shift | L3 |
| Desplazamiento lateral a pie | Q / R | Cruceta izquierda/derecha |
| Giro adicional a pie | A / D | Eje horizontal derecho (también se conserva el izquierdo) |

Hay botones táctiles de conducción para pantallas con puntero grueso. Para menús usa teclado, ratón o toque. El mando físico y la pantalla táctil no se han probado en este entorno. Para interactuar con un punto de la ruta debes estar a menos de 22 m y circular a menos de 3 m/s.

**Recuperación de emergencia:** Esc → Recuperación de emergencia → Confirmar. Vuelves al inicio de la carretera con al menos 25 % de combustible y 40 % de estado mecánico, sin perder progreso, inventario ni descubrimientos. También se ofrece al cargar una posición bloqueada.

## Qué contiene

- Motor WebGL 2 nativo con materiales procedurales diferenciados, terreno alineado a carretera, iluminación de estilo cinematográfico aproximada, niebla atmosférica, cielo procedural y sol.
- Carretera sinuosa, campos de lavanda estilizados, pinos, lago, rocas, refugios y una ciudadela industrial lejana.
- Mundo determinista: geometría original generada desde funciones de altura y una semilla fija. Área rectangular bruta de 820 × 2530 m (2,07 km², incluida la zona de lago). No es un mapa de 16 km².
- Motocicleta procedural, cockpit con manos, manillar, velocímetro analógico animado según velocidad y retrovisores con vista trasera renderizada a 320 × 180 compartida (aproximación, no reflexión óptica individual), cámara exterior con motorista.
- Simulación arcade con subpasos de hasta 1/120 s, aceleración progresiva, tres superficies, adherencia, frenada, marcha atrás, inclinación, suspensión amortiguada, combustible y colisiones simplificadas.
- Campaña de seis capítulos, cuatro objetivos secundarios, tres desenlaces, mapa, distancia, interfaz, sonido sintetizado de motor, viento, rodadura e impactos, pausa, opciones gráficas y de reducción de movimiento, guardado local y autoguardado.

## Exploración y supervivencia (v0.5.0)

- Detén la motocicleta con Espacio, pulsa F para bajar. La moto permanece aparcada y aparece en el mapa. Vuelve a acercarte a menos de 2,6 m para montar. No consume combustible mientras caminas. W/S avanza/retrocede, A/D gira, Q/R permite desplazarse lateralmente y Shift permite correr hacia delante.
- Hay ocho interiores con puertas interactivas: una casa central de San Telmo, la tienda de Kilómetro 47, el Refugio de la cresta, la estación de bombeo, la cantera, el apartadero, la ermita y el repetidor. Los objetos son visibles a pie y desaparecen al recogerlos. Acércate a menos de 1,9 m y pulsa E. Hay tres bidones, tres cajas de piezas y ocho documentos únicos, sin regeneración.
- Pulsa I para consultar la mochila y el diario. Los bidones recuperan 35 puntos de combustible; las piezas, 45 de condición (máximo 100). Debes estar detenido en la moto o junto a ella. Los impactos reducen su condición y la aceleración, pero no provocan un bloqueo definitivo.
- El guardado local conserva la posición de la moto, la exploración a pie, los recursos, el estado mecánico y los documentos. Las partidas anteriores conservan el progreso existente y empiezan con inventario vacío.
- Los controles de mando y táctiles se ofrecen sin validación física; usa el botón visible o I/Esc para cerrar la mochila.

## Mundo vivo (v0.6.0)

- Clima continuo: despejado al comenzar, lluvia a partir de 65 s, niebla después y retorno gradual a despejado. El ciclo meteorológico dura 480 segundos de juego activo; no es aleatorio. La lluvia reduce hasta un 18,7 % la adherencia seca, oscurece el terreno y añade sonido sintetizado y una capa de lluvia CSS (desactivada al reducir movimiento).
- El reloj parte de las 19:15 y avanza un minuto del juego por cada seis segundos reales de partida activa. Noche con estrellas, amanecer y luz diurna; la opción de ciclo de iluminación fija la hora y luz visual, pero no detiene la meteorología ni las rutinas.
- Faro encendido por defecto; pulsa L, el botón de pantalla o Back/View del mando durante la conducción. Ilumina terreno y modelos del mundo delante de la motocicleta, sin sombras proyectadas ni oclusión por paredes; se desactiva al bajar de la moto.
- Dos ciervos y un zorro patrullan rutas establecidas y huyen del jugador cercano. Inés (Kilómetro 47) y Tomás (Refugio de la cresta) recorren sus zonas, se detienen al acercarse el jugador y descansan de noche. Baja de la moto y pulsa E a menos de 3,2 m para conversar. Los supervivientes aparecen en el mapa.
- Dos sucesos ambientales por proximidad a la carretera; sus textos y las conversaciones se guardan en el diario. Las posiciones de los actores se reinician al cargar, no las conversaciones ni los sucesos ya vistos. Son modelos procedurales sencillos y movimiento por puntos de paso con evitación local, no IA avanzada.

## La última señal (v0.7.0)

- Seis capítulos: tres hitos originales y tres etapas nuevas en el pórtico, el observatorio y el refugio de la cresta. El mapa resalta el destino actual. En los nuevos hitos detén la moto (máximo 0,5 m/s), acércate a menos de 22 m y pulsa E/X. Los tres hitos originales conservan su tolerancia anterior.
- Calibración del receptor: usa el registro del pórtico para elegir el canal correcto. Una elección errónea no bloquea la partida ni consume recursos. Puedes salir del panel, consultar el diario con I y volver a interactuar.
- Seis misiones secundarias con progreso persistente: documentos originales, testigos, cartografía, ecos ambientales, investigación de la frontera y calibración del repetidor alpino. Las dos primeras permiten desbloquear el tercer desenlace; no son necesarias para los otros dos. Los documentos nuevos no son requisito del final original.
- Tres finales originales con epílogo, resultado persistente y cambio de color/intensidad en las luces de la Ciudadela. El final elegido no se puede sustituir en esa partida; para ver otro, inicia una nueva. Puedes seguir explorando tras el epílogo. No hay cinemáticas ni cambios de mapa específicos de cada final.
- Menús de decisión con ratón, teclado (Tab/Enter, Esc) y control de mando estándar (cruceta arriba/abajo, A/B; pendiente de mando físico). Diario y mapa muestran avance. Las partidas v1 que completaron los tres hitos anteriores empiezan automáticamente en el capítulo IV; no se pierde el inventario ni el progreso anterior.
- No se ha estimado ni medido la duración de la campaña. Esta versión no añade regiones ni amplía la superficie del mapa.

## Publicar en GitHub Pages

Crea un repositorio llamado `AFTERLIGHT-404`. Sube los contenidos de esta carpeta, incluida la carpeta oculta `.github`, a la raíz del repositorio. No subas el ZIP sin extraer.

```bash
git init
git add .
git commit -m "AFTERLIGHT-404 v1.0.0-rc.14"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/AFTERLIGHT-404.git
git push -u origin main
```

En Settings → Pages → Build and deployment → Source selecciona **GitHub Actions**. Ejecuta el workflow `Quality and GitHub Pages` desde Actions si la configuración se hizo después del primer push. El despliegue depende de las pruebas unitarias y de Chromium (Browser smoke), que usa el mismo contenido generado por `python tools/build-site.py site`. Si alguna falla, no se despliega. Usa rutas relativas para funcionar dentro de un repositorio de Pages. La URL esperada es `https://TU-USUARIO.github.io/AFTERLIGHT-404/`.

## Validación de publicación RC7

68 pruebas automatizadas superadas localmente; los tres programas gráficos compilan. El navegador real sigue bloqueado por la política del entorno de pruebas. Consulta `QA.md` antes de declarar la versión estable. Las capturas incluidas corresponden al motor RC6, que se conserva sin cambios gráficos.

## Desarrollo

- `src/sim.js`: estado, terreno, física arcade, colisiones y objetivos; lógica pura reutilizable.
- `src/render.js`: geometría, shaders, matrices, carga de buffers y cámaras.
- `src/main.js`: entrada, HUD, menús, mapa y persistencia.
- `src/explore.js`: interiores, colisiones a pie, recursos, inventario y lógica de montaje.
- `src/world.js`: carreteras, lugares e índice espacial.
- `src/life.js`: ciclo meteorológico, iluminación, entidades, conversaciones y sucesos.
- `src/campaign.js`: capítulos, misiones secundarias, sintonización, finales y migración de la campaña.
- `src/audio.js`: mezcla procedural de audio en Web Audio y cálculo de parámetros independiente.
- `style.css` / `index.html`: interfaz y accesibilidad básica.
- `tests/`: pruebas de simulación y prueba de construcción del renderizador con GL simulado.

Con Node.js 18+ ejecuta `npm test` (sin `npm install`). No hay dependencias de npm. Las pruebas no sustituyen una partida en navegador con GPU. `src/visibility.js` contiene el agrupamiento y recorte conservador de sectores.

## Estado y alcance

Campaña breve jugable con lógica completa y tres desenlaces, todavía no certificada en navegador ni con calidad AAA. Las mallas son estilizadas/procedurales, no modelos Blender de alta fidelidad. El lago no dispone de física acuática, ocho edificios tienen interiores básicos, los espejos comparten una cámara trasera y en modo Rendimiento usan una aproximación del cielo. No existe reflejo óptico individual. No hay combate, navegación global, suspensión multicuerpo real ni simulación de hambre o sed. Los NPC usan planificación A* local y rutinas meteorológicas; la fauna conserva rutas y evasión local. Los dos NPC tienen una conversación cada uno. Las ventanas interiores son decorativas y las lámparas no proyectan luces dinámicas. La geometría estática se carga de una vez en un VBO, pero se dibuja por sectores visibles; la vegetación baja tiene recorte por distancia. Hay LOD geométrico de actores y árboles; no hay streaming. No se ha medido FPS. Consulta `QA.md` antes de declarar la versión lista para producción.

## Mundo abierto — v0.4.0

- Límites de conducción: x de -410 a 410 m; z de -130 a 1230 m. Área rectangular bruta de 1,1152 km² (no toda es transitable).
- Seis carreteras conectadas, aproximadamente 5,83 km sumando los ejes, más quince accesos cortos. Las cinco rutas alternativas salen del eje principal y regresan a él.
- Ocho lugares opcionales con posiciones diseñadas: Mirador Violeta, Puesto del Eco, San Telmo, Estación Kilómetro 47, Taller del Viaducto, Pórtico de mantenimiento, Observatorio del Norte y Refugio de la cresta.
- Explanadas y accesos con grava; descubrimiento automático a menos de 26 m, interacción con E/X a baja velocidad. La estación opcional reposta una sola vez. Tres de esos lugares forman ahora la segunda mitad de la campaña. Los demás son opcionales.
- Mapa actualizado con rutas alternativas, accesos, símbolos y leyenda de descubrimientos. Los descubrimientos y el repostaje se conservan en el guardado v1, con valores predeterminados para partidas antiguas.
- Índice espacial de colisiones por celdas de 32 m; reduce candidatos de colisión, pero no es LOD ni streaming gráfico. Desde RC1 el renderizador agrupa los triángulos por sectores visibles.

## RC3 — Fase 10: paisaje cinematográfico

- Tres cordilleras lejanas con volumen real y relieve estratificado, fuera del mapa jugable.
- Variaciones de tierra y roca según pendiente, rodadas y material propio para rutas secundarias.
- Campos de lavanda con bandas de color persistentes a distancia, vegetación baja y flores cerca de la ruta inicial, y siluetas de pinos refinadas.
- Nubes procedurales de cuatro escalas, agua con dos ondas y reflejo del cielo aproximado.
- Se mantiene el recorte de vegetación baja por distancia según calidad; no se ha implementado streaming ni LOD de mallas de árboles. Mayor coste de geometría, sin FPS medidos.
- No se cambia la altura física, la distribución de obstáculos, las misiones ni el guardado. Las pruebas comparativas confirman 1.118 proxies idénticos a RC2.

## RC2 — Fase 9: motocicleta y cockpit

- Manillar de malla continua con giro independiente de hasta ±6,9°; los controles, espejos y guantes acompañan el giro, el depósito y el velocímetro permanecen fijos respecto al cockpit. Reducción de movimiento desactiva el giro visual adicional y la vibración de ralentí.
- Guantes procedurales con palma de sección variable, cuatro dedos curvados y pulgar, puños, paneles y costuras. No hay esqueleto de dedos ni captura de movimiento.
- Velocímetro graduado 0–90 km/h, marcas intermedias y aguja calibrada. Los retrovisores tienen carcasa y superficies planas con UV locales; mantienen una cámara trasera compartida.
- Motocicleta exterior y aparcada con neumáticos anulares, llantas abiertas, radios, motor con aletas, horquilla, faro, asiento y retrovisores. Nuevos materiales de tela, pintura y metal cepillado. Todo generado por código, sin dependencias externas.
- 53 pruebas Node, dos programas GLSL y 18 poses nativas comprobadas. La calidad artística y la experiencia real en navegador siguen pendientes de validación. Véase QA.md.

## Optimización heredada de RC1

- Geometría estática en 451 sectores con recorte conservador por frustum, también en espejos. Vegetación baja recortada por distancia (110/180/260 m según calidad, medidos al límite del sector). Se conservan colisiones y geometría original. No es streaming ni reducción de polígonos de modelos.
- Tamaño interno de render limitado a 2560 × 1440, render bajo demanda en menús y pausa, diagnóstico opcional de FPS aproximados y vértices enviados en la cámara principal.
- Materiales de terreno, cielo y detalles del cockpit ajustados; sigue siendo arte procedural low-poly.
- Confirmación antes de reemplazar una partida, guardado inicial y al abandonar la página; pérdida del contexto en el menú sin sobrescribir el guardado.
- Navegación básica de menús con cruceta y A/B; los ajustes de entrada de selección y volumen requieren teclado/ratón/táctil. Respeta la preferencia del sistema de reducir movimiento por defecto.
- Prueba de navegador opcional en Actions → Browser smoke (manual) → Run workflow, o `pip install playwright`, `python -m playwright install chromium`, `python tools/browser-smoke.py`. Esta prueba aún no se ha completado en el entorno de desarrollo.
- Para declarar 1.0 estable: ejecutar aceptación manual, prueba de navegador, medición de rendimiento, prueba física de mando y audio. Continúan pendientes arte de mayor fidelidad, puentes y túneles transitables.

## Cambios de v0.2.0 — Fase 2

- Materiales de metal, tela, goma, tierra, vegetación, agua y luces; sombreado procedural, cielo más contrastado, niebla azulada y lomas lejanas continuas.
- Manillar curvo, mandos, cables, tornillería, puños, guantes, cuadro y equipamiento exterior más detallados.
- Vista trasera compartida, actualizada cada cuatro fotogramas en Equilibrada y cada dos en Alta; desactivada en Rendimiento o si el framebuffer no es compatible.
- Aguja analógica controlada por la velocidad real; conserva el HUD numérico.
- Se conserva la simulación arcade, el guardado v1, los controles y los tres objetivos. La distribución de vegetación puede variar frente a v0.1.0.

## Cambios de v0.3.0 — Fase 3

- Superficies: tierra, arcén de grava y campo irregular; distintos valores de adherencia, resistencia, frenada y velocidad objetivo. Las transiciones de velocidad son progresivas.
- Suspensión arcade basada en altura de terreno y rugosidad sintética, con resorte amortiguado; cabeceo, inclinación en curva, respuesta longitudinal y deslizamiento aproximado (reduce autoridad de giro, no simula neumáticos independientes).
- Giro de radios de ruedas, postura de moto exterior y movimiento del cockpit. La opción de reducción de movimiento elimina cabeceo, balanceo y vibración de cámara; la moto exterior sigue animada.
- Cinco marchas automáticas aproximadas, indicador de RPM y sonido sintetizado de motor dependiente de carga y revoluciones, viento, rodadura e impactos. No incluye grabaciones de una moto real.
- Freno de espacio sin marcha atrás. Se mantiene la compatibilidad con partidas v1 y los tres objetivos.

Capturas reales del renderizador (sin interfaz HTML), generadas con Mesa por software: `docs/previews/`. No representan una prueba de navegador ni una imagen objetivo de calidad AAA.

Comprobaciones nativas opcionales en Linux con Mesa/EGL, Node y Python 3 (Pillow solo para capturas):

```bash
python tools/check-shaders.py
node tools/trace-render.mjs /tmp/afterlight-trace
python tools/replay-render.py /tmp/afterlight-trace
```

La traza genera unos 72 MB temporales; no es necesaria para jugar y no se incluye en el ZIP.

## RC4 — Fase 11: arquitectura

Fachadas, tejados, carpinterías, materiales arquitectónicos procedurales, interiores decorados y detalles de las instalaciones existentes. Conserva los tres interiores, todos los obstáculos y la campaña. Consulta QA.md para resultados y limitaciones.

## RC5 — Fase 12: personajes y fauna

Los cinco actores del valle usan cuatro modelos articulados (Inés, Tomás, ciervo y zorro), con 15 matrices de articulación por modelo, ciclos de apoyo y balanceo, rodillas y pies independientes mediante IK analítica, y adaptación limitada al relieve. Los NPC gesticulan al conversar y la fauna conserva una memoria temporal de huida. El giro y la velocidad cambian gradualmente. No se modifican la campaña, el mapa, el formato de guardado ni los controles.

Ver `QA.md` para resultados reproducibles y `docs/previews/` para poses reales del motor. El rig es de segmentos rígidos, no de malla deformable ponderada; los modelos siguen siendo estilizados. No se han certificado FPS ni la naturalidad de las animaciones en una partida real de navegador.

## RC6 — Fase 13: iluminación

- Sombras solares dinámicas por mapa de profundidad de 1024 × 1024, filtrado PCF de nueve muestras y corrección de pendiente. Alcance lateral de 48 m (equilibrado) o 65 m (alto) respecto al centro de la proyección; se suavizan en los bordes. Edificios, terreno, vegetación, actores y moto proyectan sombras.
- Perfil equilibrado: actualización cada tres fotogramas o desplazamiento apreciable; alto: cada fotograma. Rendimiento: desactivadas. Las sombras solares desaparecen de noche y se atenúan con lluvia/niebla; fallback si el framebuffer no está completo.
- Iluminación difusa y especular revisada, suelo mojado con Fresnel y reflejo del cielo aproximado, curva tonal suave. La moto exterior y los objetos aparcados reciben iluminación en coordenadas mundiales.
- No hay SSAO, sombras del faro, trazado de rayos, bloom ni reflejos reales del paisaje. Ver QA.md.
- `AFTERLIGHT_CHROMIUM=/usr/bin/chromium python tools/browser-smoke.py` permite elegir un ejecutable del sistema en Linux, sin cambiar el comportamiento de CI.

## RC8 — Copias de seguridad y recorrido continuo

Desde pausa, **Exportar copia de partida** descarga `AFTERLIGHT-404-partida.json`, aunque el navegador no pueda guardar localmente. Desde el menú principal se puede exportar la partida local o importar una copia. La importación valida JSON v1, limita el archivo a 64 KiB y exige confirmar antes de reemplazar la partida local. No transmite datos por red. El guardado restaura la moto detenida y las rutinas ambientales se reinician, como en RC7.

Si se carga una posición bloqueada, cancelar el rescate devuelve al menú sin sobrescribir la partida. Se puede recuperar o importar otra copia.

La prueba automatizada continua recorre los seis capítulos: tres en motocicleta, tres a pie, y elige el final Silencio. Los otros finales y las secundarias tienen pruebas lógicas, no recorridos físicos completos. Consulta `QA.md` para los resultados y los criterios pendientes.

## RC9 — Fase 15: importación de modelos estáticos

El motor incorpora `src/gltf.js`, un lector de un subconjunto de glTF 2.0 y GLB. `loadGLB(bytes)` procesa contenedores binarios; `loadGLTF(json, buffers)` procesa el documento JSON y los buffers explícitamente suministrados. El motor convierte los triángulos al formato de vértices existente y utiliza las transformaciones jerárquicas de la escena. El bidón recogible de Kilómetro 47 y del refugio utiliza `src/assets/fuel-can.glb`, un recurso original de 14 componentes y 840 triángulos. La versión embebida en `fuel-can.js` evita peticiones adicionales durante el arranque. Ambos archivos se regeneran con `python tools/make-fuel-model.py` y las pruebas verifican que coincidan. No se requieren descargas ni dependencias nuevas.

### Contrato del importador
- Geometría triangular estática, posiciones y normales FLOAT, índices de 8/16/32 bits o geometría no indexada; offsets y strides; normales planas calculadas si faltan.
- Escena seleccionada, nodos jerárquicos, matrices o TRS, inversión de winding con escalado negativo y normales corregidas por inversa transpuesta.
- Color base opaco de materiales; todavía no se representan los parámetros metálico/rugosidad de glTF ni las texturas.
- Rechaza animación, skinning, morph targets, materiales texturados, transparencia, extensiones requeridas y colores por vértice. No es un importador glTF general. No descarga URIs, ni permite importar archivos de modelos desde la interfaz del jugador. Límites: 32 MiB de buffers, 600.000 vértices expandidos, 4.096 nodos, profundidad 64.
- Integración sin cambiar colisiones, recogida, campaña, guardado ni shaders. El resto de los modelos continúa siendo procedural.

Prueba gráfica reproducible en Linux/Mesa: `ASSET_ONLY=1 node tools/trace-render.mjs /tmp/afterlight-asset` y `python tools/replay-render.py /tmp/afterlight-asset`. Captura auténtica en `docs/previews/afterlight-gltf-fuel.png`. Consulte QA.md: navegador real todavía bloqueado.
