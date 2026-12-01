import {validateSave} from './sim.js';
export const MAX_SAVE_BYTES=64*1024;
export function encodeSave(state){const restored=validateSave({version:1,state});if(!restored)throw new Error('Partida no válida.');return JSON.stringify({version:1,state:restored},null,2);}
export function decodeSave(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_SAVE_BYTES)throw new Error('El archivo supera el límite de 64 KiB.');let value;try{value=JSON.parse(text);}catch{throw new Error('El archivo no contiene JSON válido.');}const state=validateSave(value);if(!state)throw new Error('Formato o contenido de partida incompatible.');return state;}
