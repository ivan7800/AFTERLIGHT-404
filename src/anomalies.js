// Authored spatial phenomena. Visual effects never change physics or gate the campaign.
import {sites} from './world.js';
const at=id=>sites.find(p=>p.id===id);
const make=(id,site,chapter,tint,text)=>Object.freeze({id,site,chapter,tint:Object.freeze(tint),text,x:at(site).x,z:at(site).z});
export const anomalies=Object.freeze([
 make('lake-halo','lake',1,[.28,.75,.94],'El halo del lago: una circunferencia azul permanece suspendida sobre la orilla. No se refleja como una luz normal.'),
 make('gate-halo','gate',3,[.78,.40,.96],'La corona del pórtico: una luz violeta dibuja un círculo imposible sobre la instalación.'),
 make('frontier-halo','frontier',5,[.94,.64,.27],'El último testigo: un halo ámbar marca la divisoria. La señal parece proceder del cielo y de la tierra a la vez.')
]);
const eligible=(s,a)=>s.stage+(s.campaign?.progress||0)>=a.chapter;
export function anomalyAt(s){if(s.campaign?.ending)return null;let best=null,d=80;for(const a of anomalies){const n=Math.hypot(s.x-a.x,s.z-a.z);if(eligible(s,a)&&n<d){best=a;d=n;}}return best?{...best,strength:Math.min(1,(80-d)/40),distance:d}:null;}
export function discoverAnomaly(s){const a=anomalyAt(s);if(!a||a.distance>30)return null;s.anomalies??=[];if(s.anomalies.includes(a.id))return null;s.anomalies.push(a.id);return a;}
export function restoreAnomalies(s,value){return Array.isArray(value)?anomalies.filter(a=>value.includes(a.id)&&eligible(s,a)).map(a=>a.id):[];}
export function anomalyJournal(s){return anomalies.filter(a=>s.anomalies?.includes(a.id));}
