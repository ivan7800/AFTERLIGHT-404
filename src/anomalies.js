// Authored spatial phenomena. Visual effects never change physics or gate the campaign.
import {sites,roadX} from './world.js';
const at=id=>sites.find(p=>p.id===id);
const make=(id,site,chapter,tint,text)=>Object.freeze({id,site,chapter,tint:Object.freeze(tint),text,style:0,x:at(site).x,z:at(site).z});
const phenomenon=(id,z,offset,style,tint,text,chapter=5)=>Object.freeze({id,site:null,chapter,style,tint:Object.freeze(tint),text,x:roadX(z)+offset,z});
export const anomalies=Object.freeze([
 make('lake-halo','lake',1,[.28,.75,.94],'El halo del lago: una circunferencia azul permanece suspendida sobre la orilla. No se refleja como una luz normal.'),
 make('gate-halo','gate',3,[.78,.40,.96],'La corona del pórtico: una luz violeta dibuja un círculo imposible sobre la instalación.'),
 make('frontier-halo','frontier',5,[.94,.64,.27],'El último testigo: un halo ámbar marca la divisoria. La señal parece proceder del cielo y de la tierra a la vez.'),
 phenomenon('quarry-mist',1600,-10,1,[.42,.70,.64],'La niebla inmóvil: una bruma verdosa ocupa el ramal de la cantera. Los animales se apartan de ella incluso cuando no hay nadie cerca.'),
 phenomenon('alpine-veil',2240,-10,2,[.68,.78,1.0],'El velo de la cordillera: una columna de luz pálida se eleva sobre la ladera. No parece tener una fuente visible.'),
 phenomenon('false-dawn',40,14,3,[.94,.39,.23],'El falso amanecer: un disco oscuro aparece rodeado de un resplandor rojizo, lejos de la posición del sol.',2),
 phenomenon('double-lights',205,-14,4,[.96,.89,.55],'Los faros: dos luces suspendidas sobre la ladera dibujan la distancia de un vehículo que no existe.',2),
 phenomenon('dead-frequency',575,12,5,[.39,.93,.79],'La emisora muerta: bandas luminosas repiten una frecuencia sin ninguna antena visible.',3),
 phenomenon('procession',755,-14,6,[.64,.55,.92],'La procesión: cinco columnas estrechas y oscuras se recortan contra una luz violeta, como una fila que no avanza.',3),
 phenomenon('folded-sky',1130,16,7,[.84,.54,.73],'La carretera repetida: tres arcos iguales ocupan el mismo horizonte. La perspectiva no cambia como debería.',4),
 phenomenon('upward-rain',1360,-13,8,[.46,.78,.92],'La lluvia inversa: trazos de luz parecen suspendidos boca arriba en una cortina inmóvil, incluso cuando no llueve.',5),
 phenomenon('black-horizon',2020,13,9,[.75,.71,.58],'El horizonte negro: una franja oscura corta el cielo y borra por un instante el color de la montaña.',5)
]);
const eligible=(s,a)=>s.stage+(s.campaign?.progress||0)>=a.chapter;
export function anomalyAt(s){if(s.campaign?.ending)return null;let best=null,d=80;for(const a of anomalies){const n=Math.hypot(s.x-a.x,s.z-a.z);if(eligible(s,a)&&n<d){best=a;d=n;}}return best?{...best,strength:Math.min(1,(80-d)/40),distance:d}:null;}
export function anomalyThreat(a,active){return active&&(active.style===1||active.style===2)&&Math.hypot(a.x-active.x,a.z-active.z)<(active.style===1?18:24)?active:null;}
export function discoverAnomaly(s){const a=anomalyAt(s);if(!a||a.distance>30)return null;s.anomalies??=[];if(s.anomalies.includes(a.id))return null;s.anomalies.push(a.id);return a;}
export function restoreAnomalies(s,value){return Array.isArray(value)?anomalies.filter(a=>value.includes(a.id)&&eligible(s,a)).map(a=>a.id):[];}
export function anomalyJournal(s){return anomalies.filter(a=>s.anomalies?.includes(a.id));}
