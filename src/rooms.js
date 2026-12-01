import {sites,accessStart} from './world.js';
// Hand-authored interiors replacing existing building shells; coordinates shared by physics and renderer.
const room=(id,dx,dz,w,d,h,items)=>{const p=sites.find(p=>p.id===id),side=Math.sign(p.x-accessStart(p));return {id,x:p.x+side*dx,z:p.z+dz,w,d,h,items};};
export const rooms=[
 room('village',11,0,10,9,6,[['parts',-2,2,'Piezas de recambio'],['note',2,2,'Último mercado','El mercado cerró tras la tercera noche sin corriente. Los convoyes salieron hacia el norte.']]),
 room('fuel',14,13,10,8,4,[['fuel',-2,2,'Bidón sellado'],['note',2,2,'Registro de suministro','La reserva de Kilómetro 47 se destinó a quienes siguieran la señal de radio.']]),
 room('shelter',14,7,8,7,4,[['parts',-2,1.5,'Caja de herramientas'],['fuel',2,1.5,'Combustible de emergencia'],['note',0,2.4,'Cuaderno de viajeros','La luz de la Ciudadela nunca se apagó. Desde la cresta todavía se oye la llamada.']])
];
