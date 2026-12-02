// Authored architectural detail. Coordinates in metres; the simulation owns footprints.
export const materials=Object.freeze({stone:40,plaster:41,tile:42,metal:43,wood:44,glass:45});
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const c=(h,material)=>Object.assign(rgb(h),{material});
const stone=c('9c927d',40),trim=c('746d60',40),timber=c('62503d',44),steel=c('53636b',43),glass=c('536c79',45),dark=c('30393c',43),tile=c('875950',42);
const shade=c('3c3b39',44);
// Facing wall coordinates; depth is measured outwards from wall surface.
export function wallFrame(x,z,w,d,face){
 const [nx,nz]=[[0,-1],[1,0],[0,1],[-1,0]][face];
 const width=nx?d:w;
 return {width,point:(u,v,depth=0)=>[x+nx*(w/2+depth)+nz*u,v,z+nz*(d/2+depth)-nx*u],box:(m,u,v,width,h,depth,col,offset=0)=>{const [a,b,e]=[x+nx*(w/2+offset+depth/2)+nz*u,v,z+nz*(d/2+offset+depth/2)-nx*u];m.box(a,b,e,nx?depth:width,h,nx?width:depth,col);}};
}
function window(m,f,u,y,w=1.2,h=1.3,shutters=true){
 f.box(m,u,y-.10,w+.30,h+.22,.10,trim);f.box(m,u,y,w,h,.16,shade);f.box(m,u,y+.08,w-.16,h-.16,.21,glass);
 const detail=draw=>{const [x,,z]=f.point(u,y);if(m.minor)m.minor(x,z,draw);else draw();};
 detail(()=>{f.box(m,u,y+.04,.065,h-.08,.27,timber);f.box(m,u,y+h*.54,w-.08,.065,.27,timber);});f.box(m,u,y-.10,w+.4,.12,.19,stone);
 if(shutters)for(const s of [-1,1]){f.box(m,u+s*(w/2+.24),y,.37,h,.14,timber);detail(()=>{for(let j=1;j<6;j++)f.box(m,u+s*(w/2+.24),y+h*j/6,.34,.035,.20,shade);});}
}
export function facade(m,{x,z,w,d,y,h,open=false,style='village'}){
 const rural=!['fuel','industrial','pump','quarry'].includes(style), sill=style==='shelter'?timber:stone;
 for(let face=0;face<4;face++){
  const f=wallFrame(x,z,w+(open?.25:0),d+(open?.25:0),face),half=(face%2?d:w)/2;
  // Room doorway is 1.8 m wide and 2.35 m high. Keep all trim outside the opening.
  const entrance=face===0;
  if(entrance){for(const s of [-1,1]){f.box(m,s*(half+1.02)/2,y+.06,half-1.02,.34,.07,sill);f.box(m,s*1.01,y+.04,.16,2.38,.13,trim);}f.box(m,0,y+2.35,2.18,.18,.16,trim);if(!open){f.box(m,0,y+.04,1.35,2.25,.13,timber);for(let j=-2;j<=2;j++)f.box(m,j*.23,y+.1,.025,2.11,.16,shade);f.box(m,.48,y+1.02,.11,.08,.2,steel);}}
  else f.box(m,0,y+.06,f.width,.34,.07,sill);
  for(const s of [-1,1]){f.box(m,s*(half-.13),y+.40,.25,h-.55,.09,rural?stone:steel);}
  f.box(m,0,y+h-.25,f.width,.17,.12,rural?trim:steel);
  const slots=Math.max(2,Math.floor(f.width/2.5));
  for(let i=0;i<slots;i++){let u=(i+.5)*f.width/slots-half;if(entrance&&Math.abs(u)<1.9)continue;window(m,f,u,y+1.25,Math.min(1.05,f.width/slots*.50),1.25,rural);}
  if(h>=5.2)for(let i=0;i<slots;i++){let u=(i+.5)*f.width/slots-half;window(m,f,u,y+h-1.95,.85,1.12,false);}
 }
}
export function pitchedRoof(m,{x,z,w,d,y,h}){
 const a=x-w*.56,b=x+w*.56,front=z-d*.55,back=z+d*.55,base=y+h,ridge=base+1.65;
 const roof=c('805a50',42), edge=c('59483e',44),gable=c('a49b88',41);
 m.quad([a,base,front],[x,ridge,front],[x,ridge,back],[a,base,back],roof);
 m.quad([x,ridge,front],[b,base,front],[b,base,back],[x,ridge,back],roof);
 m.tri([a,base,front],[b,base,front],[x,ridge,front],gable);m.tri([a,base,back],[x,ridge,back],[b,base,back],gable);
 for(const xx of [a,b]){m.box(xx,base-.12,z,.15,.15,d*1.12,edge);m.tube([xx,base-.02,front],[xx,base-.02,back],.06,.06,steel,8);}
 m.tube([x,ridge+.03,front],[x,ridge+.03,back],.12,.12,tile,10);
 // Chimney sits over solid roof, away from walkable interior.
 m.box(x+w*.16,ridge-.67,z+d*.24,.65,1.15,.72,stone);m.box(x+w*.16,ridge+.48,z+d*.24,.80,.13,.86,trim);
}
export function roomDetails(m,r,y,furniture){
 const {x,z,w,d,h,id}=r,back=z+d/2-.16;
 // All low objects remain within the existing furniture collision rectangles.
 for(const [i,f] of furniture.entries()){
  const wood=id==='fuel'?steel:timber;
  for(let j=0;j<3;j++){const zz=f.z+(j-1)*f.d*.28;m.box(f.x,y+.12,zz,f.w+.015,.25,f.d*.25,wood);m.box(f.x+(i?-.44:.44)*f.w,y+.23,zz,.07,.045,.22,steel);}

 }
 for(let j=0;j<4;j++){let xx=x+(j-1.5)*w*.19;m.box(xx,y+h-.15,z,.14,.12,d-.32,timber);}
 for(const s of [-1,1]){m.box(x+s*(w/2-.15),y+.10,z,.08,.14,d-.28,timber);}
 m.box(x,y+.10,back,w-.32,.14,.08,timber);
 // Interior shutters and window recesses are decorative, not actual holes in the collision wall.
 for(const sign of [-1,1]){const xx=x+sign*w*.29;const y0=y+1.25;
  m.box(xx,y0-.12,back-.08,1.58,1.46,.12,timber);m.box(xx,y0,back-.24,1.30,1.22,.05,c('72818a',45));
  m.box(xx,y0,back-.32,.075,1.22,.035,timber);m.box(xx,y0+.57,back-.32,1.30,.075,.035,timber);m.box(xx,y0-.12,back-.24,1.65,.10,.26,stone);
 }
 // Wall battens and top rail; every piece is against the wall, outside the free aisle.
 for(let j=1;j<5;j++){const xx=x-w/2+j*w/5;m.box(xx,y+.25,back,.065,.66,.05,timber);}
 m.box(x,y+.91,back,w-.32,.075,.075,timber);
 for(const sign of [-1,1]){const xx=x+sign*(w/2-.16);m.box(xx,y+.91,z,.075,.075,d-.32,timber);}
 
 // Wall-mounted notice board and shelves, no new floor blockers.
 m.box(x,y+1.35,back-.045,1.5,.9,.09,timber);m.box(x,y+1.44,back-.105,1.28,.72,.025,c('b5a58b',41));
 for(let j=0;j<4;j++)m.box(x+(j-1.5)*.24,y+1.60+(j%2)*.24,back-.127,.19,.18,.02,c(['e3d3ad','c6baa0','d9c49a','a8a58d'][j],41));
 // Environmental storytelling on the existing notice board: no new floor geometry.
 // Paper colours and marks differ by room function; not new readable clues.
 const paperColors={village:['ded0ac','a49b88'],fuel:['c8b58c','a59478'],shelter:['c6c1a8','8e988c'],pump:['a3b6b5','c3c0a3'],quarry:['bda783','958a72'],rail:['c5b194','8f9690'],chapel:['c4b8a0','aa9989'],relay:['b7c8c9','8fa1a6']};
 const papers=paperColors[id]||paperColors.village;
 for(let j=0;j<4;j++){
  const xx=x+(j-1.5)*.24,yy=y+1.60+(j%2)*.24;
  m.box(xx,yy+.135,back-.141,.145,.018,.009,c(papers[j%2],41));
  for(let k=0;k<3;k++)m.box(xx-.015,yy+.035+k*.027,back-.143,.095-(k%2)*.025,.008,.007,shade);
 }
 // Small, room-specific exhibits fixed to the back wall above the floor.
 // These are decoration, not collectible mission items or collision bodies.
 const exhibit={village:['a08a69','c7bca2'],fuel:['ab704b','7e9290'],shelter:['87745f','d6b88a'],pump:['617d80','b6a679'],quarry:['77746b','b8a797'],rail:['765c45','9ca1a1'],chapel:['8f8571','d0c3a5'],relay:['536c79','b7c8c9']}[id];
 if(exhibit){
  for(const sign of [-1,1]){
   const xx=x+sign*w*.16, yy=y+2.28;
   m.box(xx,yy,back-.11,.47,.32,.075,timber);
   m.box(xx,yy+.035,back-.157,.39,.25,.018,c(exhibit[sign>0?1:0],41));
   for(let j=0;j<3;j++)m.box(xx,yy+.065+j*.058,back-.17,.29-j*.04,.012,.008,shade);
  }
  if(id==='village'||id==='shelter'||id==='chapel'){
   m.box(x,y+2.38,back-.14,.22,.21,.03,c('a58d63',44));
   m.box(x,y+2.415,back-.16,.15,.14,.012,c('4d5b5e',45));
  }else{
   m.box(x,y+2.38,back-.14,.28,.18,.035,steel);
   for(let j=0;j<3;j++)m.box(x-.08+j*.08,y+2.42,back-.17,.035,.035,.012,c(j===1?'be9b61':'547371',43));
  }
 }
 // A wall-mounted compact cassette in each interior, within the clear aisle.
 if(['village','fuel','shelter','pump','quarry','rail','chapel','relay'].includes(id)){
 m.box(x,y+1.12,back-.10,.29,.19,.075,steel);
 m.box(x,y+1.145,back-.153,.255,.145,.028,c('3d4442',44));
 m.box(x,y+1.225,back-.171,.205,.048,.009,c('c5a77c',41));
 for(const side of [-1,1])m.box(x+side*.065,y+1.17,back-.172,.052,.045,.009,c('9a9d8c',43));
 }
 // Northern interiors have distinct functional equipment, fixed against the rear wall.
 if(id==='pump'){
  m.box(x,y+2.02,back-.28,2.4,.62,.20,steel);
  for(const sign of [-1,1]){const xx=x+sign*.65;m.tube([xx,y+2.33,back-.42],[xx,y+2.33,back-.54],.20,.20,trim,16);m.tube([xx,y+2.33,back-.55],[xx,y+2.45,back-.55],.018,.018,c('e0b76b',43),6);}
  m.tube([x-w*.35,y+2.85,back-.25],[x+w*.35,y+2.85,back-.25],.09,.09,c('71848a',43),10);
 }else if(id==='quarry'){
  m.box(x,y+2.02,back-.13,2.6,.65,.09,timber);
  for(let j=0;j<5;j++){const xx=x+(j-2)*.44;m.box(xx,y+2.16,back-.20,.045,.36,.065,steel);m.box(xx,y+2.45,back-.20,.24,.08,.08,steel);}
 }else if(id==='rail'){
  m.box(x,y+2.03,back-.14,2.0,.62,.10,steel);
  for(let j=0;j<4;j++){const xx=x+(j-1.5)*.39;m.box(xx,y+2.19,back-.22,.28,.22,.07,c(j===2?'ae8052':'607d76',43));}
 }
}
export function industrialFacade(m,{x,z,w,d,y,h}){
 for(let face=0;face<4;face++){
  const f=wallFrame(x,z,w,d,face);for(let u=-f.width/2+1;u<f.width/2;u+=3.1)f.box(m,u,y+.3,.23,h-.4,.13,steel);
  for(let level=3;level<h-2;level+=5){f.box(m,0,y+level,f.width,.19,.14,steel);for(let u=-f.width/2+1.5;u<f.width/2-1;u+=3.1)window(m,f,u,y+level+.50,1.3,1.65,false);}
  f.box(m,0,y+h-.3,f.width,.25,.18,steel);
 }
 m.box(x,y+h,z,w*.64,.65,d*.66,steel);for(let s of [-1,1]){m.box(x+s*w*.20,y+h+.65,z,w*.10,.85,d*.22,dark);}
}
export function canopy(m,x,y,z,w=10,d=10){
 m.box(x,y-.22,z,w,.21,d,c('a65f49',43));m.box(x,y-.27,z,w,.07,d,c('d1b890',43));
 for(let i=-1;i<=1;i++)m.box(x+i*w*.28,y-.35,z,.12,.08,d-.5,steel);
 for(let s of [-1,1])m.box(x+s*(w/2-.3),y-.34,z,.22,.055,d*.76,c('c1bba4',45));
}
export function observatoryDetails(m,x,y,z){
 for(let k=0;k<16;k++){const a=k*Math.PI/8,xx=x+5.88*Math.cos(a),zz=z+5.88*Math.sin(a);m.tube([xx,y+.25,zz],[xx,y+4.9,zz],.10,.10,steel,6);}
 for(let k=0;k<16;k++){let a=k*Math.PI/8,b=(k+1)*Math.PI/8;for(let j=0;j<8;j++){let t=j*Math.PI/16,u=(j+1)*Math.PI/16;const p=(angle,el)=>[x+6.025*Math.cos(el)*Math.cos(angle),y+5+5.025*Math.sin(el),z+6.025*Math.cos(el)*Math.sin(angle)];m.tube(p(a,t),p(a,u),.035,.035,steel,5);if(j===0||j===4)m.tube(p(a,t),p(b,t),.045,.045,steel,5);}}
}
