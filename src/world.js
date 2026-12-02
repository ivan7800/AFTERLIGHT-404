// Authored cartography. All coordinates are metres; z increases north.
export const bounds=Object.freeze({minX:-410,maxX:410,minZ:-130,maxZ:3300});
export const roadX=z=>56*Math.sin(z/155)+25*Math.sin(z/67)+12*Math.sin(z/33);
export const roadSlope=z=>56/155*Math.cos(z/155)+25/67*Math.cos(z/67)+12/33*Math.cos(z/33);
const branch=(id,name,start,end,offset)=>Object.freeze({id,name,start,end,offset});
export const routes=Object.freeze([
 branch('main','Camino de la señal',bounds.minZ,bounds.maxZ,0),
 branch('west','Ruta del lago',305,665,-175),
 branch('east','Ruta de los talleres',450,895,180),
 branch('north','Paso del observatorio',845,1215,-165),
 branch('highland','Camino de la cantera',1260,1810,-185),
 branch('alpine','Travesía de las Agujas',1890,2390,185),
 branch('flood','Circuito del embalse',2440,2830,-135),
 branch('black','Ruta del horizonte',2870,3270,140),
 branch('dam-east','Camino de los canales',2490,2690,112),
 branch('plateau-west','Senda de los testigos',2875,3075,-112)
]);
export function routeX(r,z){const t=Math.max(0,Math.min(1,(z-r.start)/(r.end-r.start)));return roadX(z)+r.offset*Math.sin(Math.PI*t)**2;}
export function routeSlope(r,z){const t=(z-r.start)/(r.end-r.start);return roadSlope(z)+(t>0&&t<1?r.offset*Math.PI*Math.sin(2*Math.PI*t)/(r.end-r.start):0);}
export function roadDistance(x,z){let d=Math.abs(x-roadX(z))/Math.hypot(1,roadSlope(z));for(let i=1;i<routes.length;i++){const r=routes[i];if(z>=r.start&&z<=r.end)d=Math.min(d,Math.abs(x-routeX(r,z))/Math.hypot(1,routeSlope(r,z)));}return d;}
function site(id,name,kind,route,z,offset,detail){return Object.freeze({id,name,kind,route,z,x:routeX(routes.find(r=>r.id===route),z)+offset,detail});}
export const sites=Object.freeze([
 site('violet','Mirador Violeta','lookout','main',175,22,'Desde aquí se distinguen los campos y las luces del otro lado del valle.'),
 site('lake','Puesto del Eco','dock','west',382,-25,'Una inscripción en el antiguo puesto de vigilancia recuerda la última evacuación del lago.'),
 site('village','San Telmo','village','west',500,-38,'Las casas de San Telmo siguen cerradas. Un letrero anuncia el último mercado.'),
 site('fuel','Estación Kilómetro 47','fuel','east',590,30,'Una reserva de combustible sellada permite llenar el depósito una sola vez.'),
 site('workshop','Taller del Viaducto','workshop','east',715,32,'Herramientas oxidadas y un mapa de los caminos de servicio.'),
 site('gate','Pórtico de mantenimiento','gate','main',944,25,'La vía de mantenimiento continúa hacia las montañas.'),
 site('observatory','Observatorio del Norte','observatory','north',1050,-35,'El telescopio apunta hacia la Ciudadela, no hacia las estrellas.'),
 site('shelter','Refugio de la cresta','shelter','main',1170,24,'El último refugio conserva mantas y un cuaderno de viajeros.'),
 site('pump','Estación de bombeo','pump','highland',1430,-30,'El agua dejó de circular cuando sellaron la conducción del norte. Las marcas de inspección terminan de golpe.'),
 site('quarry','Cantera de la Umbría','quarry','main',1515,34,'Los bloques de piedra esperan un convoy que nunca llegó. En la pared queda una flecha hacia el apartadero.'),
 site('rail','Apartadero de la frontera','rail','highland',1665,-32,'Los raíles se pierden entre los pinos. El último vagón lleva pintado el número 47.'),
 site('frontier','Mirador de la frontera','frontier','main',1805,24,'Desde el límite del valle se distinguen otras montañas. La señal llega más débil, pero todavía responde.'),
 site('needles','Paso de las Agujas','needles','main',1950,-34,'Dos agujas de caliza marcan el paso. La antigua carretera desaparece bajo la piedra, pero una pista sigue hacia el este.'),
 site('chapel','Ermita del Deshielo','chapel','alpine',2150,34,'La campana lleva años inmóvil. En el dintel alguien grabó los nombres de los últimos caminantes.'),
 site('relay','Repetidor de la cordillera','relay','main',2350,34,'La antena domina la divisoria. Su caja de control conserva una fecha posterior al apagón.'),
 site('north-post','Puesto de la divisoria','frontier','main',2475,26,'El convoy dejó marcas de retorno. Más abajo, un embalse ocupa las calles de una ciudad evacuada.'),
 site('dam','Presa de Santa Lucía','pump','flood',2535,-30,'El agua quedó retenida para impedir que el sonido atravesara los conductos.'),
 site('sunken','Ciudad sumergida','archive-city','flood',2605,-28,'El archivo municipal conserva el último registro de llamadas.'),
 site('motel','Motel del regreso','village','main',2685,32,'En el tablón de huéspedes todas las habitaciones figuran ocupadas; nadie ha recogido las llaves.'),
 site('tunnel','Túnel de los ausentes','archive-tunnel','flood',2750,-28,'La caseta ferroviaria conserva un registro de la última circulación.'),
 site('weather','Estación meteorológica','lookout','main',2840,26,'Los instrumentos registraron oscuridad antes de que el sol se ocultara.'),
 site('camp-north','Campamento de la segunda expedición','shelter','black',2910,30,'Las pertenencias están ordenadas para una partida que nunca se produjo.'),
 site('zero','Estación de frecuencia cero','archive-zero','black',3005,30,'El receptor no necesita voces conocidas para demostrar que hay alguien al otro lado.'),
 site('cemetery','Cementerio de la divisoria','memorial','main',3115,-30,'Las placas llevan fechas pero no nombres. Una última línea dice: testigos, no ecos.'),
 site('horizon','El horizonte negro','archive-horizon','black',3230,30,'El último transmisor permite separar el archivo, la voz humana y la frecuencia profunda.')
]);
// A short gravel driveway links each authored arrival area to its parent road.
export function accessStart(p){return routeX(routes.find(r=>r.id===p.route),p.z);}
export function accessDistance(x,z){let d=Infinity;for(const p of sites){if(Math.abs(z-p.z)>8)continue;const a=accessStart(p),cx=Math.max(Math.min(a,p.x),Math.min(Math.max(a,p.x),x));d=Math.min(d,Math.hypot(x-cx,z-p.z));}return d;}
export const regionAt=z=>z>=2850?'Altiplano del horizonte':z>=2400?'Cuenca de Santa Lucía':z>=1850?'Cordillera Blanca':z>=1230?'Frontera norte':z>=845?'Montes del observatorio':z>=305?'San Telmo y el lago':'Valle violeta';
export const siteDistance=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z);
export function nearestSite(s,radius=Infinity){let best=null,d=radius;for(const p of sites){const n=siteDistance(s,p);if(n<d){best=p;d=n;}}return best;}
// Spatial index: only collision candidates near the vehicle are inspected.
export function collisionIndex(obstacles,cell=32){const buckets=new Map(),key=(x,z)=>`${x},${z}`;for(const o of obstacles){const r=o.r+.55;for(let x=Math.floor((o.x-r)/cell);x<=Math.floor((o.x+r)/cell);x++)for(let z=Math.floor((o.z-r)/cell);z<=Math.floor((o.z+r)/cell);z++){const k=key(x,z);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);}}return {near(x,z){return buckets.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[];},size:buckets.size};}
