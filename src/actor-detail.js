// Original actor accessories in the existing joint-local coordinate system.
// Every detail inherits the appropriate bone and the existing skinning path.
export function refineActor(m,kind,rgb,sweep){
 const human=kind==='ines'||kind==='tomas',ines=kind==='ines',deer=kind==='deer';
 const bone=i=>{m.material=50+i;};
 const E=(p,r,c,n=12,k=8)=>m.ellipsoid(p,r,rgb(c),n,k);
 const T=(a,b,r,q,c,n=8)=>m.tube(a,b,r,q,rgb(c),n);
 const B=(x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,rgb(c));
 if(human){
  bone(0);
  const fabric=ines?'b7a17b':'756d5c',edge=ines?'344c49':'493a2e';
  // Collar and folded scarf; contrasting shoulder straps and worn pack seams.
  sweep(m,[[0,1.43,0],[0,1.48,0],[0,1.53,0]],[[.105,.10],[.095,.098],[.083,.080]],rgb(fabric),14);
  for(const s of [-1,1]){
   T([s*.13,1.42,.10],[s*.14,1.38,-.16],.021,.021,'514d3b');
   T([s*.15,1.35,-.29],[s*.15,1.12,-.29],.009,.009,'b2a183');
   B(s*.115,1.18,.164,.045,.026,.014,'a79c86');
   T([s*.15,1.05,.11],[s*.10,1.04,.15],.008,.008,edge);
  }
  if(ines){B(.15,1.04,-.23,.075,.16,.075,'6f8079');E([.15,1.21,-.23],[.034,.025,.034],'424d4b');}
  else{B(-.14,1.13,.14,.075,.075,.035,'b39a69');T([-.17,1.18,.16],[-.11,1.18,.16],.005,.005,'4d4536');}
  bone(9);
  // Distinct silhouettes: Ines wears a headband, Tomas a knitted cap.
  if(ines){sweep(m,[[0,.184,-.006],[0,.205,-.006]],[[.106,.108],[.106,.108]],rgb('607c76'),18);}
  else{E([0,.222,-.012],[.112,.065,.108],'4d5550',20,10);sweep(m,[[0,.185,-.01],[0,.205,-.01]],[[.112,.108],[.112,.108]],rgb('646d60'),20);}
  for(let i=0;i<2;i++){
   bone(6+i*2);T([0,-.213,0],[0,-.24,0],.049,.047,edge,12);
   bone(11+i);for(const s of [-1,1])T([s*.054,-.057,-.01],[s*.054,-.057,.135],.005,.005,'6a6255');
  }
 }else{
  bone(9);
  if(deer){
   // Brow, dark nostrils, additional antler branches and ear rims.
   for(const s of [-1,1]){
    E([s*.036,.145,.422],[.012,.009,.006],'2a2420');
    T([s*.082,.245,.21],[s*.115,.241,.205],.009,.007,'67513a');
    T([s*.17,.56,-.012],[s*.26,.62,.105],.010,.003,'b9a17c');
    T([s*.22,.67,-.034],[s*.31,.68,-.10],.008,.003,'b9a17c');
   }
  }else{
   for(const s of [-1,1]){
    E([s*.025,.042,.301],[.007,.006,.004],'211e1d');
    T([s*.045,.061,.23],[s*.085,.084,.21],.007,.004,'e7c39a');
   }
  }
  // Smooth coat variation on the existing body surface, not random fur spikes.
  // Limit tint to the original base-coat colour and preserve eyes, paws and markings.
  const base=rgb(deer?'8c6847':'ba6336');
  for(let i=0;i<m.a.length;i+=10){
   if(m.a[i+9]!==50||base.some((v,k)=>Math.abs(v-m.a[i+6+k])>1e-6))continue;
   const y=m.a[i+1],z=m.a[i+2],mid=deer?1:.39;
   const t=Math.max(-.12,Math.min(.10,(mid-y)*(deer?.65:1.2)))+.025*Math.cos(z*11);
   for(let k=0;k<3;k++)m.a[i+6+k]=Math.max(0,Math.min(1,base[k]*(1+t)));
  }
 }
}
