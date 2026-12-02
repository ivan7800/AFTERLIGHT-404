import {sites,accessStart} from './world.js';
// Hand-authored interiors replacing existing building shells; coordinates shared by physics and renderer.
const room=(id,dx,dz,w,d,h,items)=>{const p=sites.find(p=>p.id===id),side=Math.sign(p.x-accessStart(p));return {id,x:p.x+side*dx,z:p.z+dz,w,d,h,items};};
export const rooms=[
 room('village',11,0,10,9,6,[['parts',-2,2,'Piezas de recambio'],['note',2,2,'Último mercado','El mercado cerró tras la tercera noche sin corriente. Los convoyes salieron hacia el norte.']]),
 room('fuel',14,13,10,8,4,[['fuel',-2,2,'Bidón sellado'],['note',2,2,'Registro de suministro','La reserva de Kilómetro 47 se destinó a quienes siguieran la señal de radio.']]),
 room('shelter',14,7,8,7,4,[['parts',-2,1.5,'Caja de herramientas'],['fuel',2,1.5,'Combustible de emergencia'],['note',0,2.4,'Cuaderno de viajeros','La luz de la Ciudadela nunca se apagó. Desde la cresta todavía se oye la llamada.']]),
 room('pump',14,13,10,8,4,[['fuel',-2,2,'Reserva de la estación'],['note',2,2,'Registro de presión','03:17. Cerramos la válvula norte. La presión subió con las bombas detenidas. El ingeniero dejó su copia del registro en la cantera.']]),
 room('quarry',14,-13,8,6,3.8,[['parts',-1.8,1.4,'Repuestos de la cantera'],['note',1.8,1.4,'Parte del turno nocturno','No era una vibración de las máquinas. La roca devolvía nuestras conversaciones. Mandamos la última cinta al apartadero antes de abandonar el turno.']]),
 room('rail',14,-16,6,5,3.5,[['note',0,1.2,'Manifiesto del vagón 47','El vagón salió vacío de San Telmo. En la frontera aparecieron cuarenta y siete nombres escritos por dentro. La vía quedó clausurada. No llevamos la cinta más allá.']]),
 room('chapel',14,13,8,7,4.7,[['note',0,1.4,'Cuaderno del campanero','La campana marca el retorno, no las horas. Diecinueve abre el circuito; cuarenta y siete separa la voz del eco. El operador dejó instrucciones en el repetidor.']]),
 room('relay',14,15,7,7,3.4,[['note',1.8,1.3,'Instrucciones del repetidor','Activa la iluminación de emergencia y ajusta la frecuencia de escucha según el cuaderno de la ermita. Si la portadora se estabiliza, conserva el canal.']]),
 room('sunken',14,13,9,7,4.2,[['note',1.8,1.3,'Registro de llamadas','Las voces archivadas repiten lo que saben. Para distinguirlas, pregunta algo que no puedan recordar: MAÑANA.']]),
 room('tunnel',14,17,9,17,4.0,[['note',1.8,6.6,'Libro de circulación','La vía segura se identifica por una señal fija. La luz que parpadea imita las señales del convoy. Selecciona la señal FIJA.']]),
 room('zero',14,13,10,8,4.5,[['note',1.8,1.3,'Protocolo de frecuencia cero','La portadora de la montaña es el eco. El canal humano no está numerado: selecciona SILENCIO y espera una respuesta nueva.']]),
 room('horizon',14,13,9,7,4.2,[['note',1.8,1.3,'Testamento del horizonte','No destruyas el archivo solo porque imita a los muertos. Las pruebas reunidas permiten separar los recuerdos de la entidad y confiar el canal a testigos vivos.']]),
 room('dam',14,13,10,8,4,[['note',0,2,'Parte de las compuertas','El nivel del agua no varió durante el apagón. Aun así, los instrumentos registraron una segunda corriente bajo las calles.']]),
 room('motel',11,0,10,9,6,[['note',0,2,'Registro del motel','Habitación 12: una llave devuelta por alguien que nunca se alojó aquí. Dejaron instrucciones para no abrir si llama su propia voz.']]),
 room('camp-north',14,7,8,7,4,[['note',0,2,'Diario de la expedición','Queda suficiente combustible para regresar. Mara y Vera recomiendan contrastar los registros con los testigos antes de transmitirlos.']])
];
