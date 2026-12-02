import {roomDark,switchPoint} from './room-controls.js';
// Authored interior identity, fixtures and bounded local lighting. All dimensions in metres.
const profiles=Object.freeze({
 village:{floor:['78664c','8a765b','938066','6c604d'],material:44,body:'796650',top:'ad9675',tint:[1,.79,.51]},
 fuel:{floor:['656b64','777c72','696e68','858779'],material:40,body:'576568',top:'92988d',tint:[.83,.93,1]},
 shelter:{floor:['65523c','79674e','826e50','706048'],material:44,body:'654d38',top:'9d8460',tint:[1,.68,.39]},
 pump:{floor:['606b6a','6e7775','757d79','58635f'],material:40,body:'536d70',top:'899d99',tint:[.68,.88,1]},
 quarry:{floor:['777366','8b8371','726e62','9a8b74'],material:40,body:'655e50',top:'a4977c',tint:[1,.80,.52]},
 rail:{floor:['655e52','796f60','817564','6e6556'],material:44,body:'566962',top:'8c9a89',tint:[.78,1,.85]},
 chapel:{floor:['999384','b0a697','817d70','a29b8c'],material:40,body:'765f49',top:'a29073',tint:[1,.73,.45]},
 relay:{floor:['4f5c60','69757a','606d71','81898a'],material:40,body:'49585c',top:'819298',tint:[.66,.86,1]},
 sunken:{floor:['4f6260','65776e','526c69','78817a'],material:40,body:'586866',top:'90978b',tint:[.68,.88,.84]},
 tunnel:{floor:['554c44','6b6156','66584a','817261'],material:40,body:'555b58',top:'8c7761',tint:[1,.73,.47]},
 zero:{floor:['404d56','596773','505e67','6c7880'],material:40,body:'485866',top:'7f9a9c',tint:[.62,.82,1]},
 horizon:{floor:['625d68','77717a','5d5763','88808a'],material:40,body:'5a505d',top:'a99c9e',tint:[.88,.75,.98]},
 dam:{floor:['4e5556','687677','60706e','85837b'],material:40,body:'586865',top:'a5a29a',tint:[.72,.92,.89]},
 motel:{floor:['77514b','916b57','846450','a17e69'],material:44,body:'654c48',top:'ae8971',tint:[1,.73,.60]},
 'camp-north':{floor:['5d6655','747d65','8b8871','656b58'],material:44,body:'535d48',top:'9c9b79',tint:[.92,.94,.71]}
});
export const interiorProfile=id=>profiles[id]||profiles.village;
export const fixtureHeight=r=>Math.min(r.h-.28,2.95);
export function interiorLight(rooms,eye,height,enabled=true,roomControls={}){
 if(!enabled)return null;
 const r=rooms.find(r=>Math.abs(eye[0]-r.x)<=r.w/2+2&&Math.abs(eye[2]-r.z)<=r.d/2+3);
 if(!r||roomDark(roomControls,r.id))return null;
 const y=height(r.x,r.z);if(eye[1]<y-.4||eye[1]>y+r.h+1)return null;
 return {id:r.id,origin:[r.x,y+fixtureHeight(r)-.10,r.z],center:[r.x,y+r.h/2,r.z],half:[r.w/2+.10,r.h/2+.10,r.d/2+.10],tint:interiorProfile(r.id).tint,strength:.86};
}
const c=(h,material)=>Object.assign([0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),{material});
export function furnishInterior(m,r,y,furniture){
 const p=interiorProfile(r.id),metal=c('52605c',43),wood=c(p.top,44),lamp=c('eed3a2',48),dark=c('393f3e',43),at=fixtureHeight(r);
 // Suspended light, contained above walking height.
 m.box(r.x,y+at,r.z,1.30,.10,.26,metal);m.box(r.x,y+at-.065,r.z,1.10,.055,.18,lamp);
 for(const sign of [-1,1])m.tube([r.x+sign*.44,y+at+.10,r.z],[r.x+sign*.44,y+r.h-.09,r.z],.018,.018,dark,6);
 const sw=switchPoint(r);m.box(sw.x,y+1.25,sw.z-.09,.18,.24,.055,metal);m.box(sw.x,y+1.31,sw.z-.06,.07,.10,.045,c('c6c3a9',43));
 // Wall-mounted relay console, above the central aisle.
 if(r.id==='relay'){const back=r.z+r.d/2-.23;m.box(r.x,y+1.97,back,1.42,.55,.18,metal);m.box(r.x,y+2.10,back-.11,.96,.26,.035,dark);m.box(r.x,y+2.19,back-.14,.22,.07,.025,c('91c3aa',49));for(const sign of [-1,1])m.box(r.x+sign*.55,y+2.15,back-.14,.09,.13,.04,wood);}
 // Distinct props are on the existing furniture tops, not on the floor.
 for(const [i,f] of furniture.entries()){
  const top=y+f.h+.14;
  if(r.id==='village'){for(let j=0;j<3;j++){const zz=f.z+(j-1)*.27;m.box(f.x,top,zz,.42,.055,.19,c(['b49366','867568','a4a17e'][j],44));m.box(f.x,top+.055,zz,.39,.025,.17,c('c6b99b',41));}}
  else if(r.id==='shelter'){m.box(f.x,top,f.z,.48,.12,.58,c(i?'75795e':'8f7860',44));for(let j=0;j<3;j++)m.box(f.x,top+.12,f.z+(j-1)*.16,.47,.025,.035,c('b3a78a',44));}
  else if(r.id==='fuel'){for(let j=0;j<2;j++){const zz=f.z+(j-.5)*.37;m.tube([f.x,top,zz],[f.x,top+.22,zz],.12,.12,metal,12);m.box(f.x,top+.22,zz,.16,.035,.16,dark);}}
  else if(r.id==='motel'){m.box(f.x,top,f.z,.49,.075,.36,wood);m.box(f.x,top+.075,f.z,.36,.025,.27,c('dac9a7',41));for(let j=0;j<3;j++){const zz=f.z+(j-1)*.09;m.box(f.x,top+.10,zz,.21,.012,.025,c('aa8e58',43));}}
  else if(r.id==='camp-north'){m.box(f.x,top,f.z,.48,.23,.55,c('636d4f',44));for(const sign of [-1,1])m.box(f.x,top+.23,f.z+sign*.17,.46,.032,.055,c('b5a27c',44));}
  else if(r.id==='pump'||r.id==='dam'){m.box(f.x,top,f.z,.49,.25,.44,metal);for(let j=0;j<3;j++)m.box(f.x+(j-1)*.12,top+.25,f.z,.065,.045,.10,c(j===1?'c6a363':'637e75',43));}
  else if(r.id==='quarry'){for(let j=0;j<3;j++){const zz=f.z+(j-1)*.24;m.tube([f.x-.24,top+.04,zz],[f.x+.24,top+.04,zz],.035,.035,metal,8);m.box(f.x+.18,top,zz,.13,.09,.13,wood);}}
  else if(r.id==='chapel'){m.box(f.x,top,f.z,.52,.085,.48,wood);m.box(f.x,top+.085,f.z,.38,.055,.34,c('b4a58c',41));for(let j=0;j<2;j++)m.box(f.x+(j-.5)*.24,top+.14,f.z,.035,.23,.035,c('dfc69a',44));}
  else if(r.id==='relay'){m.box(f.x,top,f.z,.49,.30,.48,metal);m.box(f.x,top+.30,f.z,.40,.06,.36,dark);for(let j=0;j<3;j++)m.box(f.x+(j-1)*.12,top+.36,f.z,.06,.035,.09,c('afbdab',43));}
  else if(['sunken','tunnel','zero','horizon'].includes(r.id)){m.box(f.x,top,f.z,.48,.20,.42,metal);m.box(f.x,top+.20,f.z,.38,.04,.32,dark);for(let j=0;j<3;j++)m.box(f.x+(j-1)*.12,top+.245,f.z,.07,.045,.09,c(j===1?'cdb17a':'749190',43));}
  else if(r.id==='rail'){m.box(f.x,top,f.z,.48,.25,.42,dark);m.box(f.x,top+.25,f.z,.36,.045,.33,metal);for(let j=0;j<3;j++)m.box(f.x+(j-1)*.10,top+.30,f.z,.06,.035,.11,c('aeb29c',43));}
 }
}
