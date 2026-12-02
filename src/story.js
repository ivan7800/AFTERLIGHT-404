// Authored, optional narrative beats. No cutscene lock or campaign gate.
import {roadX,sites} from './world.js';
const road=z=>({x:roadX(z),z});
const at=id=>sites.find(p=>p.id===id);
const progress=s=>s.stage+(s.campaign?.progress||0);
const frontier=s=>Number.isInteger(s.campaign?.frontier)?s.campaign.frontier:-1;
const beat=(id,title,point,chapter,text,north=-1)=>Object.freeze({id,title,x:point.x,z:point.z,chapter,north,text});
export const storyScenes=Object.freeze([
 beat('key','La llave',road(220),1,'Radio: «La llave está en el bolsillo izquierdo». Palpas el bolsillo. No hay ninguna llave. Recuerdas haber cerrado una puerta, pero no recuerdas en qué casa.'),
 beat('empty-convoy','El convoy vacío',road(690),2,'Radio: «No cuentes los vehículos. Cuenta los asientos vacíos». La emisión se corta. En la carretera no hay nadie que pueda haber hablado.'),
 beat('gate-call','Una llamada adelantada',at('gate'),3,'Radio: «Cuando llegues al pórtico, no respondas». El mensaje termina con el ruido de tu propia motocicleta, como si alguien hubiera grabado tu llegada antes de que ocurriera.'),
 beat('receiver','La voz prestada',at('observatory'),4,'Radio: «No te pido que me recuerdes. Te pido que me dejes salir». La frase se repite con voces diferentes. Todas terminan en la misma respiración.'),
 beat('pressure','El turno de las 03:17',at('pump'),5,'Radio: «Bomba norte detenida. Operador presente». Una segunda voz contesta: «Operador ausente». Las dos leen el mismo registro con la misma entonación.',0),
 beat('stone','La conversación de mañana',at('quarry'),5,'Radio: «Mañana dirás que la piedra no habla». Reconoces la pausa antes de la última palabra. Es una pausa que tú haces cuando dudas.',1),
 beat('carriage','El nombre borrado',at('rail'),5,'Radio: «Cuarenta y siete pasajeros. Cuarenta y seis nombres». Durante unos segundos la portadora queda limpia. Alguien ha elegido no figurar en la lista.',2),
 beat('bell','La campana inmóvil',at('chapel'),5,'Radio: tres golpes metálicos. La campana permanece inmóvil. Una voz de mujer cuenta hasta cuarenta y seis y espera, como si la última respuesta te correspondiera.',3),
 beat('answer','Una pregunta humana',at('relay'),5,'Radio: «¿Me recibes? No sé quién eres. Dime si necesitas ayuda». Por primera vez la voz no parece conocer tu pasado.',3)
]);
export const witnessScenes=Object.freeze([
 Object.freeze({id:'ines-memory',title:'Inés: el último suministro',person:'ines',chapter:1,note:'fuel-1',text:'Inés: Mi hermano llevó el último bidón al convoy. Volvió su voz, no él. Por eso dejé combustible para cualquiera que quisiera comprobar la señal. Si la apagas, no me prometas que vas a traerlo de vuelta.'}),
 Object.freeze({id:'tomas-memory',title:'Tomás: el nombre de la cresta',person:'tomas',chapter:4,note:'shelter-2',text:'Tomás: La primera noche oí a mi hija pedir que encendiera la luz. La segunda me llamó por un nombre que nunca había usado. Desde entonces escribo lo que recuerdo antes de escuchar la radio. No quiero que la montaña decida quién fui.'})
]);
// Optional, explicitly inspected site records; existing radio beats remain unchanged.
const exhibit=(id,title,site,chapter,text)=>beat('env-'+id,title,at(site),chapter,text);
export const environmentScenes=Object.freeze([
 exhibit('violet','El mapa del regreso','violet',1,'En el plano del mirador alguien marcó una ruta de vuelta. Las flechas terminan en la palabra CASA, escrita sobre una parcela sin edificio.'),
 exhibit('lake','La lista de embarque','lake',1,'La placa del puesto enumera las familias evacuadas. Al lado de un nombre hay dos fechas de salida; ninguna de llegada.'),
 exhibit('village','La última fotografía','village',1,'Una fotografía del mercado muestra a las familias delante de las casas. En el reverso: «Si vuelve la señal, no abras hasta que amanezca».'),
 exhibit('fuel','El surtidor sellado','fuel',1,'El registro de combustible distingue viajeros de emisiones. Alguien tachó la segunda columna y escribió: «Una voz no necesita gasolina».'),
 exhibit('workshop','La reparación pendiente','workshop',2,'La orden de reparación describe una motocicleta con el cuentakilómetros detenido. El cliente pidió que no se borrara la distancia recorrida.'),
 exhibit('gate','La segunda placa','gate',3,'Bajo la numeración oficial del pórtico se distingue una chapa antigua: «ENTRADA DE PERSONAL». No hay ninguna indicación de salida.'),
 exhibit('observatory','El calendario invertido','observatory',4,'En una tabla de calibración las observaciones están ordenadas desde mañana hacia ayer. La última columna contiene intervalos en lugar de fechas.'),
 exhibit('shelter','La taza que espera','shelter',4,'En el refugio quedó una taza junto a un mapa doblado. Una nota pide al siguiente viajero que deje la luz apagada y la puerta abierta.'),
 exhibit('pump','El manómetro sin agua','pump',5,'El registro de presión tiene una línea marcada a lápiz: el instrumento seguía subiendo cuando las tuberías ya estaban vacías.'),
 exhibit('quarry','La muestra número cero','quarry',5,'La ficha de una muestra de piedra dice que fue extraída dos días después de su análisis. El campo de procedencia está en blanco.'),
 exhibit('rail','El equipaje sin dueño','rail',5,'La lista del equipaje asigna maletas a cuarenta y seis pasajeros. La última casilla dice únicamente: «Devolver al que escucha».'),
 exhibit('frontier','Las luces de regreso','frontier',5,'Un pequeño panel indica las luces que debían permanecer encendidas para orientar al convoy. Ninguna de las fechas coincide con la salida.'),
 exhibit('needles','El camino borrado','needles',5,'Una marca de topografía señala una carretera que el mapa antiguo no reconoce. Alguien ha dibujado un círculo alrededor del punto donde estás.'),
 exhibit('chapel','La promesa del campanero','chapel',5,'El registro de la ermita tiene una última anotación: «No tocaré la campana por los muertos hasta saber quién responde».'),
 exhibit('relay','La voz de prueba','relay',5,'El inventario del repetidor conserva una instrucción: «Grabar primero el silencio. Si responde, cambiar de canal».')
]);
const all=[...storyScenes,...witnessScenes,...environmentScenes];
export function nearEnvironment(s){if(!s.onFoot||Math.abs(s.walkSpeed||0)>.55)return null;return environmentScenes.find(b=>!s.story?.includes(b.id)&&reached(s,b)&&Math.hypot(s.x-b.x,s.z-b.z)<=8)||null;}
export function inspectEnvironment(s){const b=nearEnvironment(s);return b?record(s,b):null;}
export function environmentProgress(s){return {count:environmentScenes.filter(b=>s.story?.includes(b.id)).length,total:environmentScenes.length};}
function reached(s,b){return progress(s)>=b.chapter&&(b.north===undefined||b.north<0||frontier(s)>=b.north)&&(!b.note||s.collected.includes(b.note)&&s.met.includes(b.person))&&(b.id!=='answer'||s.relayAligned===true);}
function record(s,b){s.story??=[];if(s.story.includes(b.id))return null;s.story.push(b.id);return b;}
export function discoverStory(s){if(s.campaign?.ending)return null;const p=progress(s),n=frontier(s);const b=storyScenes.find(b=>!s.story?.includes(b.id)&&reached(s,b)&&p===b.chapter&&(b.north<0?n<0:n===b.north)&&Math.hypot(s.x-b.x,s.z-b.z)<=34);return b?record(s,b):null;}
export function witnessStory(s,id){if(s.campaign?.ending)return null;const b=witnessScenes.find(b=>b.person===id&&reached(s,b));return b?record(s,b):null;}
export function restoreStory(s,value){return Array.isArray(value)?[...new Set(value)].filter(id=>all.some(b=>b.id===id&&reached(s,b))):[];}
export function storyJournal(s){return (s.story||[]).map(id=>all.find(b=>b.id===id)).filter(Boolean);}
