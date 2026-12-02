// Original procedural score. Fixed oscillator graph; authored harmony and sparse motifs.
import {regionAt} from './world.js';
import {anomalyAt} from './anomalies.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const hz=n=>440*2**((n-69)/12);
export const score=Object.freeze([
 {region:'Valle violeta',name:'La carretera vacía',chords:[[45,52,60],[41,48,57],[48,55,64],[43,50,59]],motif:[69,null,72,76,null,71,69,null]},
 {region:'San Telmo y el lago',name:'Agua sin memoria',chords:[[50,57,65],[46,53,62],[53,60,69],[48,55,64]],motif:[74,null,77,null,69,72,null,null]},
 {region:'Montes del observatorio',name:'La frecuencia',chords:[[40,47,55],[41,48,56],[45,52,60],[43,50,58]],motif:[67,71,null,68,null,65,null,null]},
 {region:'Frontera norte',name:'Los ausentes',chords:[[47,54,62],[43,50,59],[46,53,61],[42,49,57]],motif:[71,null,74,73,null,66,null,null]},
 {region:'Cordillera Blanca',name:'Más allá del horizonte',chords:[[38,45,57],[46,53,65],[41,48,60],[43,50,62]],motif:[69,null,77,null,72,74,null,null]},
 {region:'Cuenca de Santa Lucía',name:'Las calles bajo el agua',chords:[[43,50,58],[39,46,55],[46,53,62],[41,48,57]],motif:[70,null,67,null,65,62,null,null]},
 {region:'Altiplano del horizonte',name:'El silencio que responde',chords:[[38,45,54],[42,49,57],[47,54,62],[38,45,57]],motif:[66,null,69,null,74,73,null,null]}
]);
export function musicTargets(s,volume,playing){
 const time=Math.max(0,Number.isFinite(s.elapsed)?s.elapsed:0),p=score.find(p=>p.region===regionAt(s.z))||score[0];
 const bar=Math.floor(time/8),within=time%8,slot=Math.floor(within),chord=p.chords[bar%4],note=p.motif[slot],a=anomalyAt(s),tension=a?.strength||0;
 const vol=playing&&Number.isFinite(volume)?clamp(volume/100,0,1):0;
 // A four-second silence at the end of each 32-second phrase. Epilogue settles into a quieter bed.
 const silence=bar%4===3&&within>=4,level=vol*(silence?0:s.campaign?.ending? .42:1);
 const pad=chord.map((n,i)=>({frequency:hz(n),gain:level*[.050,.032,.024][i]*(1-.35*tension)}));
 const lead={frequency:hz(note??chord[2]),gain:note===null?0:level*.034*(1-.65*tension)*Math.max(0,1-(within%1)*1.5)};
 const drone={frequency:hz(chord[0]-12+1),gain:vol*.035*tension};
 return {region:p.region,name:p.name,tension,voices:[...pad,lead,drone]};
}
export function createMusic(ctx,master){
 const voices=['sine','triangle','sine','sine','triangle'].map(type=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=110;gain.gain.value=0;osc.connect(gain).connect(master);osc.start();return {osc,gain};});
 return {update(target,t){for(const [i,{osc,gain}] of voices.entries()){const v=target.voices[i];osc.frequency.setTargetAtTime(v.frequency,t,i===3?.07:.45);gain.gain.setTargetAtTime(v.gain,t,v.gain===0?.12:i===3?.09:.45);}}};
}
