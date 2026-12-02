// Authored spatial phenomena. Visual effects never change physics or gate the campaign.
import {sites,roadX} from './world.js';
const at=id=>sites.find(p=>p.id===id);
const make=(id,site,chapter,tint,text)=>Object.freeze({id,site,chapter,tint:Object.freeze(tint),text,style:0,x:at(site).x,z:at(site).z});
const phenomenon=(id,z,offset,style,tint,text)=>Object.freeze({id,site:null,chapter:5,style,tint:Object.freeze(tint),text,x:roadX(z)+offset,z});
export const anomalies=Object.freeze([
 make('lake-halo','lake',1,[.28,.75,.94],'El halo del lago: una circunferencia azul permanece suspendida sobre la orilla. No se refleja como una luz normal.'),
 make('gate-halo','gate',3,[.78,.40,.96],'La corona del pórtico: una luz violeta dibuja un círculo imposible sobre la instalación.'),
 make('frontier-halo','frontier',5,[.94,.64,.27],'El último testigo: un halo ámbar marca la divisoria. La señal parece proceder del cielo y de la tierra a la vez.'),
 phenomenon('quarry-mist',1600,-10,1,[.42,.70,.64],'La niebla inmóvil: una bruma verdosa ocupa el ramal de la cantera. Los animales se apartan de ella incluso cuando no hay nadie cerca.'),
 phenomenon('alpine-veil',2240,-10,2,[.68,.78,1.0],'El velo de la cordillera: una columna de luz pálida se eleva sobre la ladera. No parece tener una fuente visible.')
]);
const eligible=(s,a)=>s.stage+(s.campaign?.progress||0)>=a.chapter;
export function anomalyAt(s){if(s.campaign?.ending)return null;let best=null,d=80;for(const a of anomalies){const n=Math.hypot(s.x-a.x,s.z-a.z);if(eligible(s,a)&&n<d){best=a;d=n;}}return best?{...best,strength:Math.min(1,(80-d)/40),distance:d}:null;}
export function anomalyThreat(a,active){return active&&active.style>0&&Math.hypot(a.x-active.x,a.z-active.z)<(active.style===1?18:24)?active:null;}
export function discoverAnomaly(s){const a=anomalyAt(s);if(!a||a.distance>30)return null;s.anomalies??=[];if(s.anomalies.includes(a.id))return null;s.anomalies.push(a.id);return a;}
export function restoreAnomalies(s,value){return Array.isArray(value)?anomalies.filter(a=>value.includes(a.id)&&eligible(s,a)).map(a=>a.id):[];}
export function anomalyJournal(s){return anomalies.filter(a=>s.anomalies?.includes(a.id));}
