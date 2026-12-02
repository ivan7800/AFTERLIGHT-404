import {anomalyAt} from './anomalies.js';
import {binocularFov} from './wanderer.js';
import {playerActor,chaseDistance,mountDip} from './player-view.js';
import {pedestrianCamera} from './pedestrian.js';
import {doorTravel,doorPanelX,doorZ,doorWidth,doorDepth} from './room-controls.js';
import {interiorProfile,interiorLight,furnishInterior} from './interiors.js';
import {indexWorld} from './world-index.js';
import {selectActorLOD,packActorLOD} from './actor-lod.js';
import {refineActor} from './actor-detail.js';
import {expeditionDetails} from './bike-model.js';
import {lake,basin} from './terrain.js';
import {bindSkeleton,skinMatrices,skinMesh} from './skinning.js';
import {WORLD_GLSL,uploadWorldDetail,WORLD_DETAIL_UNIT} from './world-material.js';
import {BIKE_GLSL,uploadBikeDetail} from './bike-material.js';
import {loadGLB} from './gltf.js';
import {pbrFuelBytes,pbrFuelPixels} from './assets/fuel-can-pbr.js';
import {PBR_GLSL,PBR_UNIFORMS,PBR_SAMPLERS,createMaterialTextures,bindMaterial} from './pbr.js';
import {shadowSettings,shadowWeight,shadowMatrix} from './lighting.js';
import {profiles,poseActor,BONE_COUNT} from './rig.js';
import {facade,pitchedRoof,roomDetails,industrialFacade,canopy,observatoryDetails} from './architecture.js';
import {ridgePoint,visualRandom,terrainOffsets,meshSurfaceHeight} from './landscape.js';
import {sectorize,frustum,visibleRanges} from './visibility.js';
import {climate,actors,newLife} from './life.js';
import {rooms,resources,roomWalls,roomFurniture} from './explore.js';
import {bounds,routes,routeX,routeSlope,sites,collisionIndex,accessStart,accessDistance} from './world.js';
import {height,roadX,roadSlope,distRoad,clamp,landmarks} from './sim.js';
const V=(x,y,z)=>[x,y,z], add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>mul(a,1/(Math.hypot(...a)||1));
const rgb=(hex)=>[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);let seed=31283;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const tag=(c,m)=>Object.assign([...c],{material:m});
class Mesh{constructor(){this.a=[];this.material=0;}tri(a,b,c,col,na,nb,nc){const n=norm(cross(sub(b,a),sub(c,a)));for(const [p,k] of [[a,na],[b,nb],[c,nc]])this.a.push(...p,...(k||n),...col,col.material??this.material);}triColors(a,b,c,cols,ns){for(let i=0;i<3;i++)this.a.push(...[a,b,c][i],...ns[i],...cols[i],this.material);}blade(a,b,c,col){this.tri(a,b,c,col);let i=this.a.length;this.a[i-21]=70;this.a[i-11]=70;this.a[i-1]=71;}quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col);}box(x,y,z,w,h,d,col){let a=V(x-w/2,y,z-d/2),b=V(x+w/2,y,z-d/2),c=V(x+w/2,y,z+d/2),e=V(x-w/2,y,z+d/2),A=add(a,V(0,h,0)),B=add(b,V(0,h,0)),C=add(c,V(0,h,0)),E=add(e,V(0,h,0));this.quad(a,b,B,A,col);this.quad(b,c,C,B,col);this.quad(c,e,E,C,col);this.quad(e,a,A,E,col);this.quad(A,B,C,E,col);}tube(a,b,r1,r2,col,n=10){let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?V(1,0,0):V(0,1,0))),v=cross(axis,u);for(let i=0;i<n;i++){let p=t=>add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),p0=p(i*2*Math.PI/n),p1=p((i+1)*2*Math.PI/n),a0=add(a,mul(p0,r1)),a1=add(a,mul(p1,r1)),b0=add(b,mul(p0,r2)),b1=add(b,mul(p1,r2));this.tri(a0,a1,b1,col,p0,p1,p1);this.tri(a0,b1,b0,col,p0,p1,p0);this.tri(a,a1,a0,col,mul(axis,-1),mul(axis,-1),mul(axis,-1));this.tri(b,b0,b1,col,axis,axis,axis);}}ellipsoid(c,s,col,n=14,m=8){const p=(i,j)=>{const a=i*2*Math.PI/n,b=j*Math.PI/m;let u=V(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a));return [add(c,u.map((v,k)=>v*s[k])),norm(u.map((v,k)=>v/s[k]))]};for(let j=0;j<m;j++)for(let i=0;i<n;i++){let [a,na]=p(i,j),[b,nb]=p(i+1,j),[c,nc]=p(i+1,j+1),[d,nd]=p(i,j+1);this.tri(a,b,c,col,na,nb,nc);this.tri(a,c,d,col,na,nc,nd);}}}
// A continuous swept surface: shared ring centres, smoothly varying normals,
// no overlapping cylindrical caps at the bends. Optional elliptical section.
function sweep(m,points,radii,col,n=24){
 if(m.actorDetail)n=Math.max(6,Math.ceil(n*m.actorDetail));
 const rings=points.map((p,i)=>{const axis=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]));let u=norm(cross(axis,Math.abs(axis[1])>.94?V(1,0,0):V(0,1,0))),v=cross(axis,u);const [rx,ry]=Array.isArray(radii[i])?radii[i]:[radii[i],radii[i]];return Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a);return [add(p,add(mul(u,c*rx),mul(v,q*ry))),norm(add(mul(u,c/rx),mul(v,q/ry)))];});});
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){let [a,na]=rings[i][j],[b,nb]=rings[i][(j+1)%n],[c,nc]=rings[i+1][(j+1)%n],[d,nd]=rings[i+1][j];m.tri(a,b,c,col,na,nb,nc);m.tri(a,c,d,col,na,nc,nd);}
 for(const i of [0,rings.length-1]){const k=i===0?1:-1,nn=norm(sub(points[i],points[i+k]));for(let j=0;j<n;j++)m.tri(points[i],rings[i][j][0],rings[i][(j+1)%n][0],col,nn,nn,nn);}
}
function curvedTube(m,points,r,col){const path=[];for(let i=0;i<points.length-1;i++){let p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];for(let j=0;j<8;j++){let t=j/8;path.push(p1.map((v,k)=>.5*((2*v)+(-p0[k]+p2[k])*t+(2*p0[k]-5*v+4*p2[k]-p3[k])*t*t+(-p0[k]+3*v-3*p2[k]+p3[k])*t*t*t)));}}path.push(points.at(-1));sweep(m,path,path.map(()=>r),col,24);}
function ringXY(m,x,y,z,rx,ry,width,col,n=64){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const p=(t,r)=>V(x+Math.cos(t)*(rx-r),y+Math.sin(t)*(ry-r),z);m.quad(p(a,0),p(b,0),p(b,width),p(a,width),col);}}
function discXY(m,x,y,z,rx,ry,col,n=64){for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;m.tri(V(x,y,z),V(x+rx*Math.cos(a),y+ry*Math.sin(a),z),V(x+rx*Math.cos(b),y+ry*Math.sin(b),z),col,V(0,0,1),V(0,0,1),V(0,0,1));}}
const digitSegments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
function digits(m,value,x,y,z,h,col){const str=String(value),w=h*.55,advance=w*1.35;const seg={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,0,0,.5],f:[0,.5,0,1],g:[0,.5,1,.5]};for(let k=0;k<str.length;k++)for(const key of digitSegments[Number(str[k])]){let [a,b,c,d]=seg[key],x0=x-(str.length-1)*advance/2+k*advance-w/2;const p=V(x0+a*w,y+(b-.5)*h,z),q=V(x0+c*w,y+(d-.5)*h,z);m.tube(p,q,h*.055,h*.055,col,6);}}
// Tyre and hollow rim; the radial cross-section is revolved about the axle.
function wheelRing(m,z,r,minor,halfWidth,col,n=64,k=12){const point=(a,b)=>{const u=Math.cos(b),v=Math.sin(b),rr=r+minor*u;return [V(halfWidth*v,.34+rr*Math.cos(a),z+rr*Math.sin(a)),norm(V(v/halfWidth,u*Math.cos(a)/minor,u*Math.sin(a)/minor))];};for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,c=j*2*Math.PI/k,d=(j+1)*2*Math.PI/k;const [p,np]=point(a,c),[q,nq]=point(b,c),[r,nr]=point(b,d),[t,nt]=point(a,d);m.tri(p,q,r,col,np,nq,nr);m.tri(p,r,t,col,np,nr,nt);}}
export const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in float mat;layout(location=4) in vec2 skinWeight;
uniform mat4 vp,worldModel,actorBones[15];uniform bool worldObject;uniform float speed,wheelAngle,cockpitSteer,time,windAmount;out vec3 pos;out vec3 localPos;out vec3 localNormal;out vec3 normal;out vec3 color;flat out int material;
void main(){vec3 v=p;int code=int(mat+.5);material=code==100?100:code==70||code==71?18:code>=50?0:code>=40?code:code%20;localPos=p;localNormal=n;if(material==8){float a=-clamp(speed/90.,0.,1.)*4.4;vec2 q=p.xy-vec2(0.,-.30);v.xy=vec2(cos(a)*q.x-sin(a)*q.y,sin(a)*q.x+cos(a)*q.y)+vec2(0.,-.30);}vec3 nn=n;if(code==71){float phase=p.x*.51+p.z*.38;v.x+=windAmount*(.053*sin(time*1.7+phase)+.022*sin(time*3.1+phase*.6));v.z+=windAmount*.036*sin(time*1.4+phase*.8);}if(code>=20&&code<40){float ca=cos(cockpitSteer),sa=sin(cockpitSteer);vec2 q=v.xz-vec2(0.,-1.05);v.xz=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y)+vec2(0.,-1.05);nn.xz=vec2(ca*n.x+sa*n.z,-sa*n.x+ca*n.z);}if(material==10||material==11){float z0=p.z>0.? .76:-.77;float ca=cos(wheelAngle),sa=sin(wheelAngle);vec2 q=p.yz-vec2(.34,z0);v.yz=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y)+vec2(.34,z0);nn.yz=vec2(ca*n.y-sa*n.z,sa*n.y+ca*n.z);}if(code>=50&&code<65){mat4 joint=actorBones[code-50];mat4 next=actorBones[int(skinWeight.x+.5)];float weight=skinWeight.y;v=mix((joint*vec4(v,1.)).xyz,(next*vec4(v,1.)).xyz,weight);nn=normalize(mix(mat3(joint)*nn,mat3(next)*nn,weight));}pos=worldObject?(worldModel*vec4(v,1.)).xyz:v;normal=worldObject?mat3(worldModel)*nn:nn;color=c;gl_Position=vp*vec4(v,1.);}`;
// Regional grading shares the world.js region boundaries, with 120 m transitions.
const REGIONAL_GLSL=`
uniform float regionZ;
vec3 regionalGrade(vec3 c){
 vec3 tint=vec3(1.055,.96,1.055);
 tint=mix(tint,vec3(.94,1.035,1.045),smoothstep(245.,365.,regionZ));
 tint=mix(tint,vec3(.96,.99,1.075),smoothstep(785.,905.,regionZ));
 tint=mix(tint,vec3(.96,1.035,.96),smoothstep(1170.,1290.,regionZ));
 tint=mix(tint,vec3(.96,1.015,1.10),smoothstep(1790.,1910.,regionZ));
 tint=mix(tint,vec3(.87,1.04,1.01),smoothstep(2400.,2520.,regionZ));
 tint=mix(tint,vec3(.98,.90,1.12),smoothstep(2790.,2910.,regionZ));
 return clamp(c*tint,0.,1.);
}
`;
export const FS=`#version 300 es
precision highp float;precision highp int;in vec3 pos;in vec3 localPos;in vec3 localNormal;in vec3 normal;in vec3 color;flat in int material;
uniform vec3 eye,sun,lampOrigin,lampDir,interiorOrigin,interiorCenter,interiorHalf,interiorTint;uniform float interiorStrength,relayAligned,anomalyStrength,anomalyStyle;uniform vec3 anomalyPoint,anomalyTint;uniform float dusk,time,night,rain,fogAmount,lampOn,signalState;uniform bool cockpit,mirrorReady;uniform sampler2D rearView,shadowDepth;uniform mat4 lightVP;uniform float shadowStrength,shadowTexel;out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
vec3 skyColor(vec3 r){float h=max(r.y,0.);vec3 c=mix(mix(vec3(.96,.57,.43),vec3(.31,.38,.59),dusk),mix(vec3(.095,.23,.62),vec3(.045,.09,.26),dusk),pow(h,.32));float s=max(0.,dot(r,sun));c+=vec3(1.,.43,.17)*pow(s,14.)*.28*(1.-dusk*.8);c=mix(c,mix(vec3(.10,.14,.24),vec3(.012,.024,.065),pow(h,.35)),night);return mix(c,mix(vec3(.39,.43,.49),vec3(.065,.09,.15),night),rain*.46+fogAmount*.23);}
float solarVisibility(vec3 n,vec3 l){
 if(cockpit||shadowStrength<=0.||material==7||material==13)return 1.;
 vec4 clip=lightVP*vec4(pos,1.);vec3 q=clip.xyz/clip.w*.5+.5;
 // Receiver-plane correction keeps PCF taps on the local surface, reducing
 // self-shadow stripes on inclined roads without detaching contact shadows.
 vec3 dx=dFdx(q),dy=dFdy(q);float det=dx.x*dy.y-dx.y*dy.x;
 vec2 grad=abs(det)>1e-10?clamp(vec2(dx.z*dy.y-dy.z*dx.y,dx.x*dy.z-dy.x*dx.z)/det,vec2(-3.),vec2(3.)):vec2(0.);
 if(any(lessThanEqual(q,vec3(0.)))||any(greaterThanEqual(q,vec3(1.))))return 1.;
 float bias=.00065+.0007*(1.-max(0.,dot(n,l)));float lit=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 off=vec2(float(x),float(y))*shadowTexel;float d=texture(shadowDepth,q.xy+off).r;lit+=step(q.z+dot(grad,off)-bias,d);}
 float edge=smoothstep(0.,.10,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
 return mix(1.,lit/9.,shadowStrength*edge);
}
${PBR_GLSL}
${BIKE_GLSL}
${WORLD_GLSL}
${REGIONAL_GLSL}
vec3 applyAtmosphere(vec3 surface){if(!cockpit){vec3 ray=pos-eye;float distanceToEye=length(ray);float elevation=abs(ray.y)/max(distanceToEye,.001);float layer=mix(1.25,.72,smoothstep(.02,.65,elevation));float fog=1.-exp(-distanceToEye*(.00115+fogAmount*.005*layer+rain*.0015));vec3 fc=mix(vec3(.65,.48,.48),vec3(.31,.38,.59),dusk);float scatter=pow(max(0.,dot(ray/max(distanceToEye,.001),sun)),8.)*(1.-night)*(1.-rain*.75);fc+=vec3(.22,.10,.035)*scatter;fc=mix(fc,vec3(.055,.085,.16),night);surface=mix(surface,fc,clamp(fog,0.,.96));}if(!cockpit&&anomalyStrength>0.){float field=anomalyStrength*(1.-smoothstep(8.,65.,length(pos.xz-anomalyPoint.xz)));if(anomalyStyle>0.5&&anomalyStyle<1.5){float haze=field*(.30+.55*(1.-exp(-length(pos-eye)*.035)));surface=mix(surface,anomalyTint*(.45+.35*(1.-night)),haze);}else surface=mix(surface,surface*.55+anomalyTint*.45,field*.58);}return surface;}
void main(){vec3 n=normalize(normal),v=normalize(eye-pos),l=normalize(sun);if(dot(n,v)<0.)n=-n;
if(material==100){vec3 surface=shadePBR(n,v,l,color.xy);outColor=vec4(cockpit?surface:regionalGrade(applyAtmosphere(surface)),1.);return;}
if(bikeSurface&&material!=5&&material!=8&&material!=9){vec3 surface=shadeBike(n,v,l);outColor=vec4(cockpit?surface:regionalGrade(applyAtmosphere(surface)),1.);return;}
float diff=max(0.,dot(n,l)),top=max(0.,n.y),spec=max(0.,dot(n,normalize(l+v)));vec3 base=color;
float coarse=noise(pos.xz*.72),fine=mix(noise(pos.xz*11.),.5,smoothstep(.04,.20,length(fwidth(pos.xz))));float rough=.45;
if(material==1){
 float patches=noise(pos.xz*.13), strata=noise(pos.xz*.043)*.65+noise(pos.xz*.17)*.35;
 base*=.65+.31*coarse+.20*fine+.22*patches;
 float rock=smoothstep(.22,.62,1.-abs(n.y))*smoothstep(.26,.65,strata);
 base=mix(base,mix(vec3(.32,.33,.32),vec3(.55,.48,.41),strata),rock*.75);
 // Persistent agricultural bands remain visible beyond the close vegetation range.
 float z=pos.z;float center=56.*sin(z/155.)+25.*sin(z/67.)+12.*sin(z/33.);
 float slope=56./155.*cos(z/155.)+25./67.*cos(z/67.)+12./33.*cos(z/33.);
 float off=abs(pos.x-center)/sqrt(1.+slope*slope);
 float field=smoothstep(10.,14.,off)*(1.-smoothstep(63.,68.,off))*smoothstep(-112.,-100.,z)*(1.-smoothstep(300.,315.,z));
 float row=1.-smoothstep(.17,.43,abs(fract((off-12.)/3.1+.5)-.5));
 row=mix(row,.52,smoothstep(.22,.9,length(fwidth(pos.xz))));
 base=mix(base,mix(vec3(.29,.34,.23),vec3(.49,.34,.66),row),field*(.48+.19*patches)*(1.-rock));rough=.85;
}
if(material==2){float z=pos.z;float center=56.*sin(z/155.)+25.*sin(z/67.)+12.*sin(z/33.);float slope=56./155.*cos(z/155.)+25./67.*cos(z/67.)+12./33.*cos(z/33.);float off=abs(pos.x-center)/sqrt(1.+slope*slope);float track=1.-smoothstep(.20,.80,abs(off-1.7)+.13*(coarse-.5));float rut=noise(vec2(pos.x*3.,pos.z*.24));float erosion=smoothstep(.48,.78,noise(vec2(pos.x*1.7,z*.31)));float verge=smoothstep(3.1,4.7,off);base*=.75+.24*coarse+.20*fine+.10*rut-.25*track-.10*erosion;base=mix(base,base*vec3(.86,.91,.76),verge*.55);rough=.92;}
if(material==3){base*=.77+.30*noise(pos.xz*2.+pos.y*.8)+.13*coarse;rough=.85;}
if(material==17){float stratum=noise(vec2(pos.x*.025+pos.y*.065,pos.z*.04));base*=.73+.40*stratum+.10*coarse;rough=.95;}
if(material==18){base*=.89+.15*noise(pos.xz*3.+pos.y);rough=.92;}
if(material==19){float gravel=smoothstep(.50,.80,noise(pos.xz*4.2));float erosion=noise(pos.xz*.19);base*=.79+.18*coarse+.16*fine+.10*gravel-.09*erosion;rough=.91;}
if(material==46){base*=.82+.27*noise(vec2(pos.x*8.+pos.z*8.,pos.y*.8));rough=.87;}
if(material==47){base*=.78+.38*noise(pos.xz*1.8+pos.y*.7);rough=.93;}
// Architectural surface shaders: world-aligned masonry, plaster, roof tiles, metal and timber.
vec2 wallUV=abs(n.x)>abs(n.z)?pos.zy:pos.xy;
if(material==40){vec2 uv=wallUV*vec2(1.7,3.8);uv.x+=mod(floor(uv.y),2.)*.5;vec2 f=fract(uv);float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float edge=smoothstep(.025,.075+min(.12,length(fwidth(uv))*.4),seam);float far=smoothstep(.22,.85,length(fwidth(uv)));edge=mix(edge,.86,far);float block=hash(floor(uv));base*=mix(.54,.87+.23*block,edge)*(.87+.22*coarse);rough=.94;}
if(material==41){float chips=smoothstep(.60,.78,noise(wallUV*1.5))*.65;float streak=noise(vec2(wallUV.x*5.,wallUV.y*.38));base*=.88+.09*streak+.12*fine+.09*noise(wallUV*.63);base=mix(base,vec3(.39,.30,.23),chips*.24);rough=.91;}
if(material==42){vec2 uv=pos.xz*vec2(2.4,2.8);uv.y+=mod(floor(uv.x),2.)*.5;vec2 f=fract(uv);float groove=smoothstep(.025,.12, min(f.y,1.-f.y));groove*=.73+.27*sin(f.x*3.14159);groove=mix(groove,.85,smoothstep(.25,.95,length(fwidth(uv))));base*=groove*(.77+.28*hash(floor(uv))+.12*coarse);rough=.87;}
if(material==43){float streak=noise(vec2(wallUV.x*8.,wallUV.y*.45));float rust=smoothstep(.62,.85,noise(wallUV*1.9));base=mix(base*(.76+.30*streak),vec3(.42,.22,.13),rust*.55);rough=.58;}
if(material==44){float grain=noise(vec2(wallUV.x*29.,wallUV.y*1.2));base*=.71+.30*grain+.15*coarse;rough=.82;}
if(material==45){rough=.14;}
if(material==4||material==10)rough=.17;
if(material==5)rough=.09;
if(material==6||material==11){base*=.83+.28*noise(pos.xz*17.+pos.y*21.);rough=.88;}
if(material==14){vec2 weaveUV=pos.xz*105.+pos.y*70.;float weave=mix(noise(weaveUV),.5,smoothstep(.35,1.3,length(fwidth(weaveUV))));base*=.94+.10*weave;rough=.82;}
if(material==15)rough=.23;
if(material==16){base*=.90+.15*noise(vec2(pos.x*8.+pos.z*55.,pos.y*180.));rough=.30;}
vec3 warm=mix(vec3(1.,.72,.47),vec3(.65,.71,.94),dusk);vec3 ambient=mix(vec3(.50,.62,.86),vec3(.24,.35,.64),dusk);
vec3 natural=vec3(0.);float naturalMix=0.;if(worldSurface&&naturalSurface()){float d=length(pos-eye);if(d<115.){float moisture=rain*(material==1||material==2||material==19?.8:.32);natural=shadeNatural(n,v,l,base,rough,moisture);naturalMix=.54*(1.-smoothstep(65.,115.,d));}}
float wet=0.;if(material==1||material==2||material==19){wet=rain*mix(.45,1.,smoothstep(.26,.65,coarse))*smoothstep(.65,.97,top);base*=1.-wet*.35;rough=mix(rough,.21,wet);}
float lit=solarVisibility(n,l);float direct=(1.-rain*.54)*(1.-fogAmount*.30)*lit;
vec3 c=base*(ambient*(.52+.58*top)+warm*(.12+.85*diff*direct));
c+=warm*pow(spec,mix(105.,9.,rough))*(1.-rough)*.68*direct;
if(wet>0.){float fres=.06+.64*pow(1.-max(0.,dot(n,v)),4.);c=mix(c,skyColor(reflect(-v,n)),wet*fres*.38);}

if(material==4||material==10){vec3 reflected=skyColor(reflect(-v,n));float f=pow(1.-max(0.,dot(n,v)),3.);c=mix(c,reflected*(.65+.35*base),.48+.38*f);c+=pow(spec,96.)*vec3(.8,.65,.49);}
if(material==15){float f=pow(1.-max(0.,dot(n,v)),4.);c=mix(c,skyColor(reflect(-v,n)),.10+.35*f);c+=warm*pow(spec,68.)*.48;}
if(material==16){c=mix(c,skyColor(reflect(-v,n))*(.62+.38*base),.24);}
if(material==45){c=mix(c,skyColor(reflect(-v,n))*.65,.30+.30*pow(1.-max(0.,dot(n,v)),3.));}
if(material==5){vec2 uv=vec2(.5-(abs(localPos.x)-.91)/.368*sign(localPos.x),.5+(localPos.y-.10)/.202);uv=clamp(uv,vec2(.025),vec2(.975));c=mirrorReady?texture(rearView,uv).rgb*.88:skyColor(vec3(0.,uv.y-.4,1.));c=mix(c,vec3(.62,.72,.83),.06);}
if(material==7){float a=sin(pos.x*.74+pos.z*.42+time*.75),b=cos(pos.z*1.17-pos.x*.3-time*.83);vec3 ripple=normalize(vec3(.027*a+.018*b,1.,.021*b-.016*a));if(worldSurface){float nearWater=1.-smoothstep(15.,100.,length(pos-eye));float c1=sin(dot(pos.xz,vec2(2.4,1.9))-time*2.1),c2=sin(dot(pos.xz,vec2(-3.1,2.7))+time*2.8);ripple=normalize(ripple+vec3(c1*.022+c2*.011,0.,c1*.012-c2*.024)*nearWater*(1.+rain));}float fres=.18+.80*pow(1.-max(0.,dot(ripple,v)),4.);vec3 deep=mix(base*.50,vec3(.17,.35,.37),noise(pos.xz*.033));c=mix(deep,skyColor(reflect(-v,ripple)),fres);c+=warm*pow(max(0.,dot(ripple,normalize(l+v))),72.)*.72;}
c*=mix(vec3(1.),vec3(.22,.25,.32),night);
if(material==49)c=relayAligned>0.5&&interiorStrength>0.?vec3(.35,.91,.65):vec3(.16,.18,.17);
if(material==48)c=base*(interiorStrength>0.&&all(lessThanEqual(abs(pos-interiorCenter),interiorHalf))?1.12:.14);
if(material==8||material==9)c=base*(.85+.22*diff)+base*.18;
if(material==13){if(signalState<.5)c=base*.07;else if(signalState>1.5)c=vec3(.30,.92,1.)*(.75+.25*sin(time*2.));else c=base*(.84+.16*sin(time*1.7));}
if(!cockpit&&lampOn>.5){vec3 delta=pos-lampOrigin;float dist=length(delta);float beam=smoothstep(lampOn>1.5?.92:.88,.985,dot(normalize(delta),lampDir))*max(0.,1.-dist/(lampOn>1.5?32.:65.));c+=base*vec3(1.,.85,.61)*beam*beam*(.35+.65*max(0.,dot(n,-normalize(delta))))*(.4+night*1.6);}
// Local emergency lighting: restrict the contribution to the room volume.
if(!cockpit&&interiorStrength>0.&&all(lessThanEqual(abs(pos-interiorCenter),interiorHalf))){vec3 delta=interiorOrigin-pos;float d=length(delta);float falloff=1./(1.+d*d*.16);float facing=.22+.78*max(0.,dot(n,delta/max(d,.001)));if(material!=9&&material!=48&&material!=49){c*=.66;c+=base*interiorTint*interiorStrength*falloff*facing*(.65+night*.9);}}
if(cockpit)c=max(c,base*.22);

// Gentle filmic shoulder, preserving dark detail without a separate postprocess.
c=max(c,vec3(0.));c=c/(1.+.16*c);c=pow(c,vec3(.94));
vec3 finalColor=mix(c,natural,naturalMix);finalColor=applyAtmosphere(finalColor);outColor=vec4(cockpit||material==5?clamp(finalColor,0.,1.):regionalGrade(finalColor),1.);}`;
export const SHADOWF=`#version 300 es
precision highp float;out vec4 outColor;void main(){outColor=vec4(0.);}`;
export const SKYV=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p*2.-1.;gl_Position=vec4(uv,0.,1.);}`;
export const SKYF=`#version 300 es
precision highp float;in vec2 uv;uniform vec3 forward,right,up,sun,anomalyDirection,anomalyTint;uniform float aspect,tanF,dusk,time,night,rain,fogAmount,anomalyStrength,anomalyStyle;out vec4 outColor;${REGIONAL_GLSL}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}void main(){vec3 r=normalize(forward+right*uv.x*aspect*tanF+up*uv.y*tanF);float h=max(0.,r.y);vec3 horizon=mix(vec3(.96,.57,.43),vec3(.31,.38,.59),dusk);vec3 zenith=mix(vec3(.095,.23,.62),vec3(.045,.09,.26),dusk);vec3 c=mix(horizon,zenith,pow(h,.32));float s=max(0.,dot(r,sun));c+=vec3(1.,.43,.17)*pow(s,14.)*.28*(1.-dusk*.8);c+=vec3(1.,.80,.44)*smoothstep(.9984,.9995,s)*(1.-dusk*.8);vec2 p=r.xz/(max(.06,r.y)+.18)*3.+vec2(time*.004,0.);vec2 warp=vec2(noise(p*.75),noise(p*.75+vec2(13.,7.)))-.5;p+=warp*.75;float n=noise(p)*.52+noise(p*2.7)*.26+noise(p*6.)*.14+noise(p*12.)*.08;float cloud=smoothstep(mix(.45,.32,rain),mix(.69,.60,rain),n)*smoothstep(.015,.12,r.y);float rim=smoothstep(.43,.64,n)-smoothstep(.56,.78,n);vec3 shade=mix(vec3(.44,.29,.48),vec3(.12,.17,.35),dusk);float cloudLight=clamp(.5+(n-noise(p+sun.xz*.22))*1.6,0.,1.);shade=mix(shade,shade+vec3(.20,.12,.08)*(1.-dusk),cloudLight*(1.-rain));c=mix(c,shade,cloud*.83);c+=rim*vec3(.45,.19,.12)*(1.-dusk)*(.18+.82*pow(s,3.));vec3 noct=mix(vec3(.10,.14,.24),vec3(.012,.024,.065),pow(h,.35));float star=step(.997,hash(floor(r.xz/(max(.03,r.y)+.08)*310.)))*smoothstep(.12,.35,r.y);noct+=star*(1.-cloud)*(1.-rain)*.65;c=mix(c,noct,night);c=mix(c,mix(vec3(.39,.43,.49),vec3(.065,.09,.15),night),rain*.46+fogAmount*.23);if(anomalyStrength>0.){float angle=acos(clamp(dot(r,anomalyDirection),-1.,1.));if(anomalyStyle<.5){float edge=max(.0015,fwidth(angle));float ring=1.-smoothstep(.004,.008+edge,abs(angle-.085));float echo=1.-smoothstep(.001,.003+edge,abs(angle-.108));float glow=exp(-abs(angle-.085)*22.);c=mix(c,anomalyTint,clamp(anomalyStrength*(ring*.72+glow*.20+echo*.10),0.,1.));}else if(anomalyStyle<1.5){float bank=exp(-angle*angle*3.)*(1.-smoothstep(.10,.36,r.y));c=mix(c,anomalyTint*.76,anomalyStrength*bank*.65);}else if(anomalyStyle<2.5){float horizontal=length(normalize(r.xz+vec2(.00001))-normalize(anomalyDirection.xz+vec2(.00001)));float vertical=abs(r.y-anomalyDirection.y);float veil=exp(-horizontal*horizontal*2100.)*(1.-smoothstep(.08,.27,vertical));c=mix(c,anomalyTint,anomalyStrength*veil*.82);}
 else {
  vec3 axis=normalize(cross(vec3(0.,1.,0.),anomalyDirection)+vec3(.00001,0.,0.));
  vec3 vertical=normalize(cross(anomalyDirection,axis));vec2 p=vec2(dot(r,axis),dot(r,vertical));
  float front=smoothstep(.70,.96,dot(r,anomalyDirection)),a=anomalyStrength*front;
  float aa=max(.002,length(fwidth(p)));float mask=0.;
  if(anomalyStyle<3.5){float disk=1.-smoothstep(.069,.069+aa,length(p));float rim=exp(-abs(length(p)-.079)*38.);c=mix(c,anomalyTint,a*rim*.76);c=mix(c,vec3(.025,.018,.032),a*disk*.95);}
  else if(anomalyStyle<4.5){float l=length(p-vec2(-.037,0.)),rr=length(p-vec2(.037,0.));mask=max(exp(-l*l*2700.),exp(-rr*rr*2700.));c=mix(c,anomalyTint,a*mask*.91);}
  else if(anomalyStyle<5.5){float q=abs(p.y);mask=(1.-smoothstep(.11,.18,abs(p.x)))*(1.-smoothstep(.06,.12,q))*(.5+.5*cos(p.y*160.));c=mix(c,anomalyTint,a*mask*.67);}
  else if(anomalyStyle<6.5){float band=(1.-smoothstep(.11,.16,abs(p.x)))*(1.-smoothstep(.10,.18,abs(p.y)));float stripes=1.-smoothstep(.10,.17,abs(fract(p.x*19.+.5)-.5));c=mix(c,anomalyTint,a*band*.50);c=mix(c,vec3(.035,.025,.05),a*band*stripes*.9);}
  else if(anomalyStyle<7.5){float q=length(p*vec2(.82,1.));mask=max(max(exp(-abs(q-.045)*75.),exp(-abs(q-.090)*75.)),exp(-abs(q-.135)*75.));c=mix(c,anomalyTint,a*mask*.65);}
  else if(anomalyStyle<8.5){float streak=1.-smoothstep(.08,.20,abs(fract(p.x*49.)-.5));float envelope=(1.-smoothstep(.07,.12,abs(p.x)))*(1.-smoothstep(.08,.18,abs(p.y)));mask=streak*envelope;c=mix(c,anomalyTint,a*mask*.72);}
  else{float stripe=(1.-smoothstep(.022,.048,abs(p.y)))*(1.-smoothstep(.18,.30,abs(p.x)));c=mix(c,anomalyTint*.15,a*stripe*.92);}
 }}outColor=vec4(regionalGrade(c),1.);}`;
function program(gl,vs,fs){const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function upload(gl,m){let vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.a instanceof Float32Array?m.a:new Float32Array(m.a),gl.STATIC_DRAW);const stride=m.stride||10;for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,stride*4,i*12);}if(stride===12){gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,48,40);}if(m.indices){const indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);}return {vao,n:m.indices?m.indices.length:m.a.length/stride,storedVertices:m.a.length/stride,bytes:m.a.length*4+(m.indices?.byteLength||0)};}
const matmul=(a,b)=>{let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
function view(eye,f,r,u){return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1]);}
function proj(aspect,fov=.55){let t=1/Math.tan(fov),n=.045,f=1800;return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function groundColor(x,z){const d=distRoad(x,z);let v=.5+.3*Math.sin(x*.09+z*.06)+.2*Math.cos(z*.17-x*.03);let col=blend(rgb('405b49'),rgb('818259'),clamp(v,0,1));if(d<8)col=blend(rgb('817059'),col,clamp((d-5)/3,0,1));if(d>11&&d<75&&z<310&&z>-110&&Math.sin(z*.035+x*.07)>.05)col=blend(col,rgb('75619b'),.52);const alpine=clamp((z-1850)/135,0,1),rock=blend(rgb('656c6e'),rgb('bdc1bb'),clamp(v,0,1));col=blend(col,rock,alpine*clamp((d-6)/20,0,1));return col;}
// Deterministic silhouettes: no calls to the world RNG and no collision changes.
export function sculptPine(m,x,y,z,h,r,variant,far=false){
 const key=variant+x*.017+z*.013,style=Math.abs(Math.floor(variant))%3;
 const phase=key*2.399,leanX=Math.cos(phase)*r*.15,leanZ=Math.sin(phase)*r*.15;
 const center=t=>V(x+leanX*t*t,y+h*t,z+leanZ*t*t);
 const bark=tag(rgb('5c453a'),46);
 m.tube(center(0),center(.84),.19,.055,bark,far?5:8);
 if(!far)for(let k=0;k<2;k++){
  const t=.23+k*.23,a=phase+k*2.4,p=center(t),len=r*(.66-k*.12);
  m.tube(p,add(p,V(Math.cos(a)*len,h*.055,Math.sin(a)*len)),.073,.018,bark,5);
 }
 const n=far?6:8;
 for(let j=0;j<5;j++){
  const t=.15+j*.15,base=center(t),top=center(Math.min(1,t+.32));
  const rr=r*(1-j*.16)*(style===1?.83:1);
  const c=blend(rgb(z>=1230?'24443d':'193e35'),rgb(z>=1230?'52695a':'59764c'),.22+.35*(.5+.5*Math.sin(key+j*2.7)));
  const rim=k=>{
   const a=phase+j*.91+k*2*Math.PI/n;
   const wave=.78+.15*Math.sin(a*3+key)+.07*Math.cos(a*5-j);
   return add(base,V(Math.cos(a)*rr*wave,h*.025*Math.sin(a*3+j),Math.sin(a)*rr*wave));
  };
  for(let k=0;k<n;k++){
   const p=rim(k),q=rim((k+1)%n),shade=.82+.17*Math.sin(k*1.7+j+key);
   if(far){m.tri(p,q,top,mul(c,shade));m.tri(p,base,q,mul(c,.66));}
   else{
    const mid=add(center(t+.115),V((p[0]+q[0]-2*base[0])*.28,0,(p[2]+q[2]-2*base[2])*.28));
    m.tri(p,q,mid,mul(c,shade*.83));m.tri(p,mid,top,mul(c,shade));m.tri(mid,q,top,mul(c,1.08));
    if(j<4)m.tri(p,base,q,mul(c,.65));
   }
  }
 }
}
export function sculptRock(m,x,y,z,r,alpine=false){
 const n=8,seed=x*.037+z*.029,col=alpine?rgb('999f9c'):rgb('747078');
 const point=(k,t,scale)=>{
  const a=k*2*Math.PI/n+seed,ir=.82+.18*Math.sin(a*3+seed);
  return V(x+Math.cos(a)*r*scale*ir,y+r*t,z+Math.sin(a)*r*scale*ir*.78);
 };
 const top=V(x+r*.08*Math.sin(seed),y+r*(alpine?.98:.78),z+r*.09*Math.cos(seed));
 for(let k=0;k<n;k++){
  const a=point(k,-.15,.62),b=point(k+1,-.15,.62),c=point(k+1,.30,1),d=point(k,.30,1),e=point(k,.62,.56),f=point(k+1,.62,.56);
  const shade=.77+.24*(.5+.5*Math.sin(k*2.3+seed));
  m.quad(a,b,c,d,tag(mul(col,shade*.83),47));m.quad(d,c,f,e,tag(mul(col,shade),47));m.tri(e,f,top,tag(mul(col,shade*1.12),47));
 }
}
function world(){seed=31283;const m=new Mesh(),obs=[],lodRanges=[];
 const lod=(start,x,z,level)=>{if(m.a.length>start)lodRanges.push({start,end:m.a.length,x,z,level});};
 m.minor=(x,z,draw)=>{const start=m.a.length;draw();lod(start,x,z,'near');};const normal=(x,z)=>norm(V(height(x-1,z)-height(x+1,z),2,height(x,z-1)-height(x,z+1)));// A road-aligned terrain grid keeps the visible road on the same height field.
m.material=1;const offsets=terrainOffsets(),visualY=(x,z)=>meshSurfaceHeight(x,z,height,roadX,roadSlope,offsets);
// Cache two adjacent rows: identical vertices, normals and colours, fewer height evaluations.
const terrainRow=z=>{const centre=roadX(z),scale=Math.sqrt(1+roadSlope(z)**2);return offsets.map(o=>{const x=centre+o*scale;return {p:V(x,height(x,z),z),n:normal(x,z),c:groundColor(x,z)};});};
let row=terrainRow(-220);for(let z=-220;z<bounds.maxZ+230;z+=5){const next=terrainRow(z+5);for(let i=0;i<offsets.length-1;i++){const a=row[i],b=row[i+1],c=next[i+1],d=next[i];m.triColors(a.p,b.p,c.p,[a.c,b.c,c.c],[a.n,b.n,c.n]);m.triColors(a.p,c.p,d.p,[a.c,c.c,d.c],[a.n,c.n,d.n]);}row=next;}m.material=2;
// Secondary roads share the exact same height field and surface classifier as the bike.
const northRoadRandom=visualRandom(42047),alpineRoadRandom=visualRandom(82407);
for(const r of routes){m.material=r.id==='main'?2:19;const roadP=(z,o,l)=>{let x=routeX(r,z)+o*Math.hypot(1,routeSlope(r,z));return V(x,height(x,z)+l,z);};const lift=r.id==='main'?.14:.24;
for(let z=r.start;z<r.end;z+=2.5){let next=Math.min(z+2.5,r.end);if(r.id!=='main'&&Math.abs(routeX(r,z)-roadX(z))<1&&Math.abs(routeX(r,next)-roadX(next))<1)continue;for(let [a,b,col] of [[-5.8,-4.8,'8f8067'],[-4.8,4.8,r.id==='main'?'bc9b70':'a99b80'],[4.8,5.8,'8f8067']]){let c=mul(rgb(col),.97+(z>=1850?alpineRoadRandom():z>=1230?northRoadRandom():rand())*.06);m.quad(roadP(z,a,lift),roadP(z,b,lift),roadP(next,b,lift),roadP(next,a,lift),c);}}}
// Short service drives are sampled directly on the same terrain.
m.material=19;
for(const p of sites){let start=accessStart(p),lo=Math.min(start,p.x),hi=Math.max(start,p.x);for(let x=lo;x<hi;x+=2){let end=Math.min(x+2,hi),z=p.z;if(distRoad((x+end)/2,z)<4)continue;const at=(x,z)=>V(x,height(x,z)+.29,z);m.quad(at(x,z-2.6),at(end,z-2.6),at(end,z+2.6),at(x,z+2.6),rgb('998a73'));}}
m.material=0;
// Volumetric distant ranges, outside the playable boundary. Shared triangle normals
// retain a rocky profile; no new obstacles or changes to the height field.
m.material=17;
for(let layer=0;layer<3;layer++)for(let x=-1456;x<1456;x+=28)for(let j=0;j<10;j++){
 let a=ridgePoint(x,j/10,layer),b=ridgePoint(x+28,j/10,layer),c=ridgePoint(x+28,(j+1)/10,layer),d=ridgePoint(x,(j+1)/10,layer);
 let col=blend(rgb(['53647a','526386','65769e'][layer]),rgb('a1a0af'),.22*Math.sin(Math.PI*j/10));m.quad(a,b,c,d,col);
}
m.material=0;
// lake occupies terrain depression
m.material=7;for(const w of [lake,basin])m.quad(V(w.minX,w.y,w.minZ),V(w.maxX,w.y,w.minZ),V(w.maxX,w.y,w.maxZ),V(w.minX,w.y,w.maxZ),rgb('426a8a'));m.material=3;
for(let i=0;i<1190;i++){let z=-135+rand()*1350,x=(rand()-.5)*810,d=distRoad(x,z),y=height(x,z);if(d<10||accessDistance(x,z)<4||y<2||d<22&&z<315||landmarks.some(p=>Math.hypot(p.x-x,p.z-z)<18)||sites.some(p=>Math.hypot(p.x-x,p.z-z)<46))continue;y=visualY(x,z)-.06;let h=5+rand()*12,r=h*(.17+rand()*.07),start=m.a.length;sculptPine(m,x,y,z,h,r,i,false);lod(start,x,z,'near');const farStart=m.a.length;sculptPine(m,x,y,z,h,r,i,true);
 lod(farStart,x,z,'far');obs.push({x,z,r:.45});}
const detailStart=m.a.length;m.material=18;
// lavender rows near first route; individual low-poly stems and clustered blossoms
for(let i=0;i<4200;i++){let z=-110+rand()*420,side=rand()<.5?-1:1,offset=12+Math.floor(rand()*18)*3.1+(rand()-.5)*1.5,x=roadX(z)+side*offset*Math.sqrt(1+roadSlope(z)**2),y=height(x,z);if(y<2||accessDistance(x,z)<4||distRoad(x,z)<8||sites.some(p=>Math.hypot(p.x-x,p.z-z)<30)||landmarks.some(p=>Math.hypot(p.x-x,p.z-z)<15))continue;y=visualY(x,z)-.04;let h=.42+rand()*.54,w=.23+rand()*.28;for(let j=0;j<3;j++){let a=j*2.094+rand()*.6,dx=Math.cos(a)*w,dz=Math.sin(a)*w;let p=V(x+dx,y+h*.58,z+dz),q=V(x+dx*.6,y+h,z+dz*.6);m.tri(V(x,y,z),add(p,V(-.065,0,0)),add(p,V(.065,0,0)),rgb('48654a'));m.tube(p,q,.082,.041,blend(rgb('7355a6'),rgb('c5a1df'),rand()),5);}}
for(let i=0;i<1700;i++){let z=-130+rand()*1360,x=roadX(z)+(rand()<.5?-1:1)*(7+rand()*58),y=height(x,z);if(y<2||accessDistance(x,z)<4||distRoad(x,z)<6||sites.some(p=>Math.hypot(p.x-x,p.z-z)<25))continue;y=visualY(x,z)-.03;let h=.15+rand()*.55;for(let j=0;j<2;j++){let a=rand()*6.28,dx=Math.sin(a)*.25,dz=Math.cos(a)*.25;m.blade(V(x-dx,y,z-dz),V(x+dx,y,z+dz),V(x+dx*.9,y+h,z+dz*.9),blend(rgb('53634a'),rgb('a5a36d'),rand()*.6));}}
// Additional low-cost meadow clumps; separate stream protects existing layout.
const vr=visualRandom();m.material=18;
for(let i=0;i<6200;i++){let z=-128+vr()*1354,x=roadX(z)+(vr()<.5?-1:1)*(8+vr()*37),y=height(x,z);if(y<1.4||distRoad(x,z)<8||accessDistance(x,z)<5||sites.some(p=>Math.hypot(p.x-x,p.z-z)<40)||landmarks.some(p=>Math.hypot(p.x-x,p.z-z)<18))continue;y=visualY(x,z);
 let h=.12+vr()*.32,w=.06+vr()*.07,col=blend(rgb('465f37'),rgb('a6a56d'),vr()*.75);
 for(let k=0;k<4;k++){let a=vr()*Math.PI*2,dx=Math.sin(a),dz=Math.cos(a);m.blade(V(x-dz*w,y-.06,z+dx*w),V(x+dz*w,y-.06,z-dx*w),V(x+dx*h*.55,y+h,z+dz*h*.55),col);}
 if(i%11===0){let a=vr()*6.28,dx=Math.cos(a)*.12,dz=Math.sin(a)*.12,fl=rgb(i%2?'dec795':'ede4cf');m.tri(V(x-dx,y+h,z-dz),V(x+dx,y+h,z+dz),V(x-dz,y+h+.035,z+dx),fl);m.tri(V(x-dx,y+h,z-dz),V(x+dx,y+h,z+dz),V(x+dz,y+h+.035,z-dx),fl);}
}
// Denser verge in the opening valley: layered grass and lavender clusters rather than a bare stripe.
for(let z=-120;z<305;z+=.85)for(const side of [-1,1])for(let row=0;row<5;row++){
 let zz=z+(vr()-.5)*.8,off=8.1+row*2.7+vr()*1.25,x=roadX(zz)+side*off*Math.hypot(1,roadSlope(zz)),y=height(x,zz);
 if(y<1.4||distRoad(x,zz)<8||accessDistance(x,zz)<5||sites.some(p=>Math.hypot(p.x-x,p.z-zz)<40)||landmarks.some(p=>Math.hypot(p.x-x,p.z-zz)<18))continue;y=visualY(x,zz);
 let h=.24+vr()*.32,w=.10+vr()*.10,col=blend(rgb('3c5939'),rgb('8d9a64'),vr()*.8);
 for(let k=0;k<3;k++){let a=vr()*6.283,dx=Math.sin(a),dz=Math.cos(a);m.tri(V(x-dz*w,y-.07,zz+dx*w),V(x+dz*w,y-.07,zz-dx*w),V(x+dx*h*.45,y+h,zz+dz*h*.45),col);
 if(row>0&&vr()>.25){let tip=V(x+dx*h*.55,y+h+.22,zz+dz*h*.55),p=V(x+dx*h*.45,y+h*.68,zz+dz*h*.45),q=V(x+dx*h*.49,y+h+.05,zz+dz*h*.49),purple=blend(rgb('655097'),rgb('b88ad6'),vr());m.tri(add(q,V(-dz*.08,0,dx*.08)),add(q,V(dz*.08,0,-dx*.08)),tip,purple);m.tri(add(p,V(-dx*.06,0,-dz*.06)),add(p,V(dx*.06,0,dz*.06)),tip,purple);}}
}
// Authored regional verge pockets: independent random stream, no new collision proxies.
const regionalVergeRandom=visualRandom(35047);
for(const [center,span,palette] of [
 [410,62,['526b47','9caa78']],[735,70,['52654a','a3a17a']],
 [1005,85,['465b40','7a8a65']],[1420,85,['3e5440','7e8864']],
 [1735,65,['485b44','899171']],[2080,65,['6b7772','afb4aa']]
])for(let i=0;i<180;i++){
 const zz=center+(regionalVergeRandom()-.5)*span,side=regionalVergeRandom()<.5?-1:1;
 const off=9+regionalVergeRandom()*12,x=roadX(zz)+side*off*Math.hypot(1,roadSlope(zz));
 if(distRoad(x,zz)<8||accessDistance(x,zz)<5||height(x,zz)<2||sites.some(p=>Math.hypot(p.x-x,p.z-zz)<40)||landmarks.some(p=>Math.hypot(p.x-x,p.z-zz)<18))continue;
 const y=visualY(x,zz),h=(.14+regionalVergeRandom()*.26)*(zz>1850?.66:1),w=.07+regionalVergeRandom()*.05;
 const col=blend(rgb(palette[0]),rgb(palette[1]),regionalVergeRandom()*.8);
 for(let k=0;k<3;k++){
  const angle=regionalVergeRandom()*Math.PI*2,dx=Math.sin(angle),dz=Math.cos(angle);
  m.blade(V(x-dz*w,y-.05,zz+dx*w),V(x+dz*w,y-.05,zz-dx*w),V(x+dx*h*.45,y+h,zz+dz*h*.45),col);
 }
}
// Northern low scrub pockets: visual-only, outside travel and site access corridors.
const northScrub=visualRandom(49031);
for(const [center,span] of [[1510,90],[1630,100],[1690,95],[1800,80]]){
 for(let i=0;i<180;i++){
  const zz=center+(northScrub()-.5)*span,side=northScrub()<.5?-1:1;
  const offset=11+northScrub()*28,x=roadX(zz)+side*offset*Math.hypot(1,roadSlope(zz));
  if(distRoad(x,zz)<10||accessDistance(x,zz)<7||height(x,zz)<2||sites.some(p=>Math.hypot(p.x-x,p.z-zz)<55)||landmarks.some(p=>Math.hypot(p.x-x,p.z-zz)<22))continue;
  const y=visualY(x,zz),h=.23+northScrub()*.44,r=.16+northScrub()*.27;
  const col=blend(rgb('354b37'),rgb('778365'),northScrub()*.65);
  for(let k=0;k<5;k++){
   const a=k*2.399+northScrub()*.4,dx=Math.cos(a),dz=Math.sin(a);
   m.blade(V(x-dz*r*.22,y-.04,zz+dx*r*.22),V(x+dz*r*.22,y-.04,zz-dx*r*.22),V(x+dx*r,y+h*(.62+northScrub()*.38),zz+dz*r),col);
  }
 }
}
const detailEnd=m.a.length;
m.material=0;for(let i=0;i<250;i++){let z=-125+rand()*1350,x=roadX(z)+(rand()<.5?-1:1)*(7+rand()*90),y=height(x,z);if(y<2||accessDistance(x,z)<4||distRoad(x,z)<9||sites.some(p=>Math.hypot(p.x-x,p.z-z)<46)||landmarks.some(p=>Math.hypot(p.x-x,p.z-z)<12))continue;y=visualY(x,z);let r=.25+rand()*1.7;sculptRock(m,x,y,z,r);if(r>.8)obs.push({x,z,r:r*.75});}
function foundation(x,z,w,d){let bottom=height(x,z);for(let dx of [-w/2,0,w/2])for(let dz of [-d/2,0,d/2])bottom=Math.min(bottom,height(x+dx,z+dz));return bottom-1;}
function house(x,z,w,d,h,col){const y=height(x,z),bottom=foundation(x,z,w,d),room=rooms.find(r=>Math.abs(r.x-x)<.01&&Math.abs(r.z-z)<.01);const style=room?.id||'village';const body=tag(col,style==='shelter'?44:41),foundationCol=tag(rgb('817968'),40);
 if(room){const interior=interiorProfile(style);m.box(x,y-.22,z,w,.24,d,foundationCol);for(let i=0;i<Math.floor(w/.55);i++){let xx=x-w/2+.275+i*.55;m.box(xx,y+.023,z,.535,.025,d-.25,tag(rgb(interior.floor[i%4]),interior.material));}for(const wall of roomWalls(room)){m.box(wall.x,bottom,wall.z,wall.w,y+h-bottom,wall.d,body);}m.box(x,y+2.35,z-d/2,1.8,h-2.35,.25,body);m.box(x,y+h-.08,z,w-.25,.07,d-.25,tag(rgb('514b45'),44));const furniture=roomFurniture(room);for(const f of furniture){m.box(f.x,y+.02,f.z,f.w,f.h,f.d,tag(rgb(interior.body),interior.material===40?43:44));m.box(f.x,y+f.h+.02,f.z,f.w+.04,.12,f.d+.04,tag(rgb(interior.top),interior.material===40?43:44));}roomDetails(m,room,y,furniture);furnishInterior(m,room,y,furniture);m.box(x,y+2.63,z-d/2-.19,1.4,.16,.05,tag(rgb('e3af67'),9));obs.push({x,z,r:Math.hypot(w,d)/2+.2,room:room.id});}
 else {m.box(x,bottom,z,w,y+.40-bottom,d,foundationCol);m.box(x,y+.40,z,w,h-.40,d,body);obs.push({x,z,r:Math.max(w,d)*.49});}
 facade(m,{x,z,w,d,y,h,open:!!room,style});if(['fuel','pump','quarry','relay'].includes(style)){m.box(x,y+h,z,w+.40,.30,d+.40,tag(rgb('5c615d'),43));m.box(x,y+h-.08,z-d/2-.16,w-.5,.20,.16,tag(rgb('a66b50'),43));}else pitchedRoof(m,{x,z,w,d,y,h});
}
for(let i=0;i<landmarks.length;i++){let p=landmarks[i];house(p.x+(i===1?-6:6),p.z+4,7,6,3.8,rgb('8b7864'));let y=height(p.x,p.z);m.tube(V(p.x,y,p.z),V(p.x,y+3.2,p.z),.14,.11,rgb('5c5550'));m.box(p.x,y+2.5,p.z,1.3,.55,.13,rgb('efc38b'));if(i===1){m.tube(V(p.x-9,y,p.z+8),V(p.x-9,y+19,p.z+8),.25,.1,rgb('8e8d8c'));for(let a=0;a<3;a++)m.tube(V(p.x-13,y+15+a,p.z+8),V(p.x-5,y+15+a,p.z+8),.06,.06,rgb('b2aaa0'));}}
// Sites are deliberately arranged around a clear arrival area; their marker is also the interaction point.
const stone=rgb('9a9382'),roof=rgb('555963'),steel=rgb('65737d'),wood=rgb('79654d'),amber=tag(rgb('e6b56c'),9);
function solid(x,z,w,d,h,col){const y=height(x,z),bottom=foundation(x,z,w,d);m.box(x,bottom,z,w,y+h-bottom,d,tag(col,40));if(w>=3&&d>=3)industrialFacade(m,{x,z,w,d,y,h});obs.push({x,z,r:Math.hypot(w,d)/2});return y;}
function post(x,z,h=2.2){let y=height(x,z);m.tube(V(x,y,z),V(x,y+h,z),.12,.10,wood,8);return y;}
function signal(x,z){let y=post(x,z,3);m.box(x,y+2.25,z,1.8,.7,.18,steel);m.box(x,y+2.4,z-.11,1.4,.15,.06,amber);m.box(x,y+1.70,z,.54,.36,.15,tag(rgb('676154'),43));m.box(x,y+1.74,z-.09,.43,.27,.025,tag(rgb('b8a886'),41));m.box(x,y+1.84,z-.11,.30,.025,.012,tag(rgb('474944'),44));m.box(x,y+1.78,z-.11,.23,.025,.012,tag(rgb('474944'),44));}
for(const p of sites){let {x,z,kind}=p,side=Math.sign(x-routeX(routes.find(r=>r.id===p.route),z));signal(x,z);
 const px=x+side*14;let y=height(px,z);
 if(kind==='lookout'){for(let i=-1;i<=1;i++){let zz=z+i*4;let yy=post(px,zz,1.2);m.box(px,yy+.88,zz,.16,.13,4,wood);}m.box(px-side*3,y+.15,z,2.4,.45,1.1,wood);m.box(px-side*3,y+.7,z+.5,2.4,.35,.1,wood);}
 if(kind==='dock'){house(px,z+8,7,6,3.8,stone);let yy=solid(px+side*8,z-5,3.5,3.5,6.8,steel);m.box(px+side*8,yy+6.6,z-5,5,.5,5,roof);}
 if(kind==='village'){for(let [dx,dz,w,d,h,c] of [[5,-17,9,10,5,'b09b85'],[11,0,10,9,6,'a68d7a'],[3,19,8,7,4,'a99e87'],[25,-8,8,9,4,'887e6e']])house(x+side*dx,z+dz,w,d,h,rgb(c));let xx=x+side*20,zz=z+18,yy=solid(xx,zz,4,5,10,stone);m.tube(V(xx,yy+10,zz),V(xx,yy+14,zz),3,0,roof,4);}
 if(kind==='fuel'){let zz=z+13;house(px,zz,10,8,4,stone);let xx=px-side*5,yy=height(xx,z-5);m.box(xx,yy+3.8,z-5,10,.4,10,tag(rgb('b66a52'),43));canopy(m,xx,yy+3.8,z-5);for(let dx of [-4,4])for(let dz of [-4,4]){let qx=xx+dx,qz=z-5+dz,qy=height(qx,qz);m.tube(V(qx,qy,qz),V(qx,yy+3.8,qz),.15,.15,steel,8);obs.push({x:qx,z:qz,r:.22});}for(let dz of [-2,2]){let qy=solid(xx+side*2,z-5+dz,1,.65,1.5,rgb('ad7a5a'));m.box(xx+side*2,qy+.95,z-5+dz-.36,.7,.42,.1,amber);}}
 if(kind==='workshop'){let yy=solid(px,z+10,14,10,5,stone);m.box(px,yy+5,z+10,15,.35,11,roof);for(let dx of [-4,2]){m.box(px+dx,yy+.2,z+4.9,4.5,3.5,.18,steel);for(let j=0;j<7;j++)m.box(px+dx,yy+.4+j*.44,z+4.78,4.5,.045,.045,roof);}for(let i=0;i<3;i++){let zz=z-7+i*4;let xx=px+side*6;let h=height(xx,zz);m.tube(V(xx,h,zz),V(xx,h+1.5,zz),.7,.7,rgb('7d5144'),12);obs.push({x:xx,z:zz,r:.7});}}
 if(kind==='gate'){let xx=px,zz=z+9;let yy=solid(xx,zz,6,6,5,stone);m.box(xx,yy+5,zz,7,.4,7,roof);m.box(xx,yy+3,zz-3.1,3,1,.15,amber);for(let i=0;i<4;i++){let qx=px+side*8,qz=z-8+i*5,qy=post(qx,qz,2.5);m.box(qx,qy+1,qz,.15,.1,5,steel);m.box(qx,qy+2,qz,.15,.1,5,steel);}}
 if(kind==='observatory'){let yy=height(px,z+10);m.tube(V(px,yy-2,z+10),V(px,yy+5,z+10),6,6,stone,24);m.ellipsoid(V(px,yy+5,z+10),V(6,5,6),tag(rgb('b0b3b0'),43),40,24);observatoryDetails(m,px,yy,z+10);m.tube(V(px,yy+7,z+10),V(px+side*5,yy+13,z+13),1.2,.9,steel,16);obs.push({x:px,z:z+10,r:6});house(px+side*14,z-7,7,6,3.8,stone);}
 if(kind==='pump'){const zz=z+13;house(px,zz,10,8,4,steel);for(const dz of [-5,5]){const xx=px+side*9,qz=z+dz,qy=height(xx,qz);m.tube(V(xx,qy-1,qz),V(xx,qy+3,qz),1.6,1.6,steel,16);m.tube(V(xx,qy+3,qz),V(xx,qy+3.6,qz),1.6,.6,roof,16);obs.push({x:xx,z:qz,r:1.6});}}
 if(kind==='quarry'){for(let i=0;i<4;i++){const xx=px+side*(4+i*5),zz=z+12+(i%2)*8;solid(xx,zz,4,4,2+i*.55,stone);}const zz=z-13;house(px,zz,8,6,3.8,stone);}
 if(kind==='rail'){const xx=px+side*8;for(let i=0;i<9;i++){const zz=z-24+i*6,yy=height(xx,zz);m.box(xx,yy+.08,zz,3.4,.15,.35,wood);}for(const dx of [-.9,.9])for(let i=0;i<24;i++){const a=z-25+i*2,b=a+2;m.tube(V(xx+dx,height(xx+dx,a)+.23,a),V(xx+dx,height(xx+dx,b)+.23,b),.045,.045,steel,6);}const zz=z+8,yy=solid(xx,zz,4,12,3,steel);m.box(xx,yy+3,zz,4.4,.3,12.4,roof);house(px,z-16,6,5,3.5,stone);}
 if(kind==='frontier'){const zz=z+10,yy=solid(px,zz,4,4,5,stone);m.box(px,yy+5,zz,5,.3,5,roof);for(const dz of [-4,0,4]){const xx=px-side*5,qy=post(xx,z+dz,1.1);m.box(xx,qy+.83,z+dz,.14,.12,3.5,wood);}}
 if(kind==='needles'){
  // Paired eroded rock pinnacles, clear of the service drive.
  for(const [dx,dz,h,r] of [[11,-13,15,2.4],[15,16,21,3.0],[23,23,9,1.8]]){const xx=px+side*dx,zz=z+dz,yy=height(xx,zz);const profile=[[0,1.08],[.23,.94],[.48,.78],[.72,.59],[.91,.37],[1,.16]],ring=(level,k)=>{const [t,scale]=profile[level],a=k*Math.PI/4,rr=r*scale*(.86+.14*Math.sin(k*2.7+level*.9));return V(xx+side*t*.9+Math.cos(a)*rr,yy-1+t*(h+1)+Math.sin(k*3.1+level)*.22,zz+Math.sin(a)*rr+t*.45);};for(let level=0;level<profile.length-1;level++)for(let k=0;k<8;k++){const a=ring(level,k),b=ring(level,k+1),c=ring(level+1,k+1),d=ring(level+1,k),col=tag(rgb(['777f7e','9ca49f','b8bdb8'][(k+level)%3]),47);m.quad(a,b,c,d,col);}for(let k=0;k<8;k++)m.tri(ring(5,k),ring(5,k+1),V(xx+side*.9,yy+h+.10,zz+.45),tag(rgb('b8bdb8'),47));obs.push({x:xx,z:zz,r:r+1});}
  for(const dz of [-5,5]){const xx=px,qz=z+dz,yy=post(xx,qz,1.15);m.box(xx,yy+.88,qz,.15,.12,3,wood);}
 }
 if(kind==='chapel'){
  const zz=z+13,base=height(px,zz),front=zz-3.5;house(px,zz,8,7,4.7,rgb('b5b6ad'));
  // Distinct chapel front: stone arch, rose window and a ridge cross.
  const limestone=tag(rgb('c2c0b1'),40),darkGlass=tag(rgb('424d56'),45),arch=[];
  for(let k=0;k<=16;k++){const a=k*Math.PI/16;arch.push(V(px+1.15*Math.cos(a),base+1.65+1.15*Math.sin(a),front-.32));}
  for(let k=0;k<16;k++)m.tube(arch[k],arch[k+1],.11,.11,limestone,8);
  for(const sign of [-1,1])m.box(px+sign*1.15,base+.04,front-.32,.22,1.63,.18,limestone);
  discXY(m,px,base+3.68,front-.21,.57,.57,darkGlass,24);ringXY(m,px,base+3.68,front-.26,.70,.70,.12,limestone,24);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;m.tube(V(px,base+3.68,front-.29),V(px+.54*Math.cos(a),base+3.68+.54*Math.sin(a),front-.29),.025,.025,limestone,6);}
  m.box(px,base+6.32,front+.15,.11,.90,.11,steel);m.box(px,base+6.86,front+.15,.61,.11,.11,steel);
  const xx=px+side*7,qz=zz-3,yy=solid(xx,qz,2.8,2.8,9,rgb('9b9c94'));
  m.tube(V(xx,yy+9,qz),V(xx,yy+11,qz),2.1,0,tag(rgb('5c6568'),43),4);
  m.box(xx,yy+7.6,qz-1.49,1.2,1.15,.10,tag(rgb('30393c'),43));m.ellipsoid(V(xx,yy+8.05,qz-1.59),V(.29,.40,.20),tag(rgb('96805d'),43),12,8);
  for(const dz of [-12,11]){const qx=px+side*14,qz=z+dz,qy=height(qx,qz);m.box(qx,qy-.15,qz,2.1,1.2,1.1,stone);obs.push({x:qx,z:qz,r:1.2});}
 }
 if(kind==='relay'){
  const zz=z+15;house(px,zz,7,7,3.4,steel);
  const xx=px+side*12,qz=z+12,qy=height(xx,qz),top=qy+27;
  for(const sx of [-1,1])for(const sz of [-1,1]){m.tube(V(xx+sx*2.0,qy-1,qz+sz*2),V(xx+sx*.48,top,qz+sz*.48),.12,.09,steel,8);}
  for(let i=0;i<6;i++){const a=qy+i*4.4,b=a+4.4,r=2-i*.25,q=r-.25;for(const sign of [-1,1]){m.tube(V(xx-r,a,qz+sign*r),V(xx+q,b,qz+sign*q),.075,.075,steel,6);m.tube(V(xx+sign*r,a,qz-r),V(xx+sign*q,b,qz+q),.075,.075,steel,6);}}
  m.tube(V(xx,top-1,qz),V(xx,top+5,qz),.08,.04,steel,8);m.ellipsoid(V(xx,top+4.6,qz),V(.18,.22,.18),tag(rgb('d8ac79'),9),12,8);
  for(const dy of [0,2]){m.box(xx+1,top-5+dy,qz,2,.8,.25,tag(rgb('b8c0bb'),43));}
  obs.push({x:xx,z:qz,r:3.1});
 }
 if(kind.startsWith('archive-')){
  const room=rooms.find(r=>r.id===p.id);house(room.x,room.z,room.w,room.d,room.h,kind==='archive-city'?rgb('81918a'):kind==='archive-tunnel'?rgb('8a7f6d'):kind==='archive-zero'?rgb('637783'):rgb('746979'));
  const xx=px+side*13,zz=z+12;
  if(kind==='archive-city'){for(let i=0;i<3;i++){const qx=xx+side*i*5,qz=zz+i*5,qy=solid(qx,qz,3.5,4,2.4+i*.3,stone);m.box(qx,qy+2.4+i*.3,qz,4,.2,4.5,roof);}}
  if(kind==='archive-tunnel'){const ry=height(room.x,room.z),front=room.z-room.d/2;for(let i=0;i<5;i++){const zc=front+1.6+i*3;for(const sign of [-1,1])m.box(room.x+sign*(room.w/2-.20),ry+2.55,zc,.16,.18,.24,tag(rgb('676d69'),43));m.box(room.x,ry+room.h-.30,zc,room.w-.48,.16,.22,tag(rgb('66645e'),43));}for(const dx of [-.67,.67])m.box(room.x+dx,ry+.055,room.z,.055,.025,room.d-.65,tag(rgb('696f71'),43));let yy=solid(xx,zz,8,10,5.7,stone);m.box(xx,yy+.15,zz-5.06,5.5,3.7,.16,tag(rgb('20292b'),43));m.tube(V(xx-3,yy+4.0,zz-5.17),V(xx+3,yy+4.0,zz-5.17),.16,.16,steel,10);for(const d of [-2,2])m.box(xx+d,yy+4.5,zz-5.18,.25,.25,.12,tag(rgb(d<0?'a94e46':'86b5a2'),9));}
  if(kind==='archive-zero'){let yy=solid(xx,zz,5,5,4,steel);m.tube(V(xx,yy+4,zz),V(xx,yy+18,zz),.18,.10,steel,10);for(let j=0;j<3;j++)m.tube(V(xx-4+j,yy+13+j*1.5,zz),V(xx+4-j,yy+13+j*1.5,zz),.06,.06,steel,8);}
  if(kind==='archive-horizon'){let yy=solid(xx,zz,5,6,6,steel);m.box(xx,yy+6,zz,7,.35,7,roof);for(let k=0;k<8;k++){let a=k*Math.PI/4,b=(k+1)*Math.PI/4;m.tube(V(xx+3*Math.cos(a),yy+9,zz+3*Math.sin(a)),V(xx+3*Math.cos(b),yy+9,zz+3*Math.sin(b)),.14,.14,steel,8);}m.tube(V(xx,yy+6,zz),V(xx,yy+9,zz),.19,.12,steel,10);}
 }
 if(kind==='memorial'){for(let i=0;i<6;i++){const xx=px+side*(4+(i%3)*3),zz=z+8+Math.floor(i/3)*4;solid(xx,zz,.8,.55,1.25,stone);}}
 if(kind==='shelter'){house(px,z+7,8,7,4,wood);let xx=px+side*7,zz=z-6;let yy=height(xx,zz);m.tube(V(xx,yy,zz),V(xx,yy+.55,zz),1.1,1.1,roof,12);m.tube(V(xx,yy+.55,zz),V(xx,yy+.9,zz),.42,.22,amber,10);obs.push({x:xx,z:zz,r:1.1});}
}
for(let i=0;i<14;i++){let x=190+(rand()-.5)*80,z=690+(rand()-.5)*72,y=height(x,z),w=12+rand()*12,d=12+rand()*8,h=12+rand()*21;if(distRoad(x,z)<Math.hypot(w,d)/2+7||sites.some(p=>Math.hypot(p.x-x,p.z-z)<40))continue;let bottom=foundation(x,z,w,d);m.box(x,bottom,z,w,y+h-bottom,d,tag(rgb('696a77'),41));industrialFacade(m,{x,z,w,d,y,h});m.box(x,y+5,z-d/2-.1,5,1.2,.2,tag(rgb('e6b56c'),13));obs.push({x,z,r:Math.hypot(w,d)/2});}
let x=260,z=720,y=height(x,z);let bottom=foundation(x,z,25,22);m.box(x,bottom,z,25,y+28-bottom,22,tag(rgb('6e6974'),40));industrialFacade(m,{x,z,w:25,d:22,y,h:28});obs.push({x,z,r:17});m.tube(V(x,y+25,z),V(x,y+92,z),5,3.2,rgb('777580'),16);for(let j=0;j<6;j++){let h=30+j*10,r=5-(h-25)*1.8/67+.09;m.tube(V(x,y+h,z),V(x,y+h+.24,z),r,r,tag(rgb('62616a'),43),24);}m.tube(V(x,y+87,z),V(x,y+92,z),3.7,3.7,rgb('bca18b'),16);m.tube(V(x,y+91,z),V(x,y+94,z),2.8,2.8,tag(rgb('ffb85c'),13),16);for(let i=0;i<14;i++)m.ellipsoid(V(x+i*2.4,y+95+i*3.4,z+i*.7),V(3+i*.65,3+i*.6,3+i*.55),blend(rgb('a9a7b3'),rgb('cebdc3'),i/20),10,6);
// Authored northern groves; a separate stream cannot change the legacy valley.
m.material=3;const groveRandom=visualRandom(24047);
for(const [cx,cz] of [[-280,1340],[225,1400],[-310,1540],[200,1660],[-250,1770]])for(let i=0;i<22;i++){
 const x=cx+(groveRandom()-.5)*100,z=cz+(groveRandom()-.5)*90,h=6+groveRandom()*8,r=h*.22;
 if(distRoad(x,z)<13||accessDistance(x,z)<5||sites.some(p=>Math.hypot(p.x-x,p.z-z)<55))continue;
 const y=visualY(x,z)-.06,start=m.a.length;
 sculptPine(m,x,y,z,h,r,i,false);lod(start,x,z,'near');const farStart=m.a.length;sculptPine(m,x,y,z,h,r,i,true);
 lod(farStart,x,z,'far');obs.push({x,z,r:.45});
}
// Alpine scree clusters are authored by location, with their own deterministic stream.
m.material=0;const screeRandom=visualRandom(84047);
for(const [cx,cz] of [[-220,1930],[230,1980],[-250,2100],[315,2260],[-180,2350]])for(let i=0;i<20;i++){
 const x=cx+(screeRandom()-.5)*95,z=cz+(screeRandom()-.5)*80,r=.5+screeRandom()*2.2;
 if(distRoad(x,z)<13||accessDistance(x,z)<5||sites.some(p=>Math.hypot(p.x-x,p.z-z)<55))continue;
 const y=visualY(x,z);sculptRock(m,x,y,z,r,true);if(r>.8)obs.push({x,z,r:r*.75});
}
// Authored submerged ruins, outside the road corridors, with their actual obstacles.
for(const [x,z,w,d,h] of [[-361,2578,8,8,8],[-347,2601,11,7,10],[-373,2619,7,10,9]]){if(distRoad(x,z)>24&&accessDistance(x,z)>12){const y=basin.y-4;m.box(x,y,z,w,h,d,tag(rgb('768680'),40));m.box(x,y+h,z,w+.45,.22,d+.45,tag(rgb('626f6a'),43));obs.push({x,z,r:Math.hypot(w,d)/2});}}
return {m,obs,detailStart,detailEnd,lodRanges};}
export function cockpit(){
 const m=new Mesh(),metal=tag(rgb('8594a2'),16),dark=tag(rgb('232830'),6),rubber=tag(rgb('141a20'),6),chrome=tag(rgb('c2cbd0'),4),glove=tag(rgb('41494c'),14),seam=tag(rgb('333a3c'),14),coat=tag(rgb('9a672b'),14),cuff=tag(rgb('d2a353'),14),paint=tag(rgb('263f51'),15),ink=tag(rgb('e5e2ce'),9);
 // Sculpted fuel tank, centre stripe, cap and steering head.
 m.ellipsoid(V(0,-.87,-1.34),V(.40,.40,.73),paint,48,28);
 m.ellipsoid(V(0,-.52,-1.52),V(.105,.024,.12),dark,32,12);m.ellipsoid(V(0,-.498,-1.52),V(.085,.012,.097),metal,32,12);m.box(0,-.487,-1.52,.045,.009,.018,dark);
 m.ellipsoid(V(0,-.52,-1.07),V(.19,.07,.12),dark,28,12);
 // Small fasteners around fuel cap; do not extend into camera or steering group.
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3;
  m.ellipsoid(V(Math.cos(a)*.075,-.485,-1.52+Math.sin(a)*.083),V(.007,.003,.007),chrome,10,6);
 }

 for(let side of [-1,1]){
  const P=(x,y,z)=>V(side*x,y,z);const groupStart=m.a.length;
  curvedTube(m,[P(0,-.48,-1.05),P(.20,-.47,-1.08),P(.36,-.39,-1.11),P(.48,-.29,-1.15),P(.63,-.27,-1.13),P(.85,-.27,-1.12)],.031,chrome);
  // Grips and rounded control housings, switchgear, throttle collar and reservoir.
  m.tube(P(.53,-.27,-1.12),P(.87,-.27,-1.12),.061,.061,rubber,32);
  for(let j=0;j<11;j++){const x=.54+j*.027;m.tube(P(x,-.27,-1.12),P(x+.009,-.27,-1.12),.065,.065,dark,24);}
  m.tube(P(.52,-.27,-1.12),P(.54,-.27,-1.12),.075,.075,dark,32);m.tube(P(.85,-.27,-1.12),P(.88,-.27,-1.12),.069,.069,metal,32);
  m.ellipsoid(P(.49,-.27,-1.12),V(.090,.076,.085),dark,28,16);
  m.box(side*.485,-.246,-1.048,.053,.041,.018,tag(rgb(side>0?'af3c37':'c1aa73'),9));m.box(side*.485,-.296,-1.043,.040,.021,.014,metal);
  curvedTube(m,[P(.49,-.30,-1.19),P(.58,-.32,-1.22),P(.72,-.34,-1.24),P(.82,-.33,-1.23)],.011,metal);m.ellipsoid(P(.82,-.33,-1.23),V(.016,.016,.016),chrome,16,8);
  if(side>0){m.box(.52,-.194,-1.19,.115,.076,.095,dark);m.box(.52,-.117,-1.19,.123,.012,.103,metal);for(let i of [-1,1])m.ellipsoid(V(.52+i*.043,-.102,-1.19),V(.009,.004,.009),chrome,12,6);}
  for(let i=0;i<2;i++)curvedTube(m,[P(.46+i*.025,-.32,-1.16),P(.36+i*.035,-.44,-1.32),P(.27+i*.035,-.62,-1.43),P(.18+i*.035,-.76,-1.58)],.008,rubber);
  // Mirror shell with recessed glass; UV mapping remains centred on the two original mirrors.
  curvedTube(m,[P(.56,-.22,-1.15),P(.64,-.10,-1.18),P(.78,.045,-1.22),P(.86,.09,-1.26)],.014,metal);
  m.ellipsoid(P(.91,.10,-1.269),V(.204,.121,.046),dark,48,24);m.ellipsoid(P(.91,.10,-1.247),V(.199,.115,.025),metal,48,18);
  ringXY(m,side*.91,.10,-1.218,.195,.112,.011,chrome);discXY(m,side*.91,.10,-1.217,.184,.101,tag(rgb('4e7395'),5));
  for(let i=groupStart+9;i<m.a.length;i+=10)m.a[i]+=20;
  // Fork stanchions with rubber gaiters and machined top clamps.
  m.tube(P(.15,-.52,-1.27),P(.18,-.89,-1.75),.052,.049,metal,28);
  for(let j=0;j<9;j++){let t=j/10,a=P(.15+.03*t,-.52-.37*t,-1.27-.48*t);m.tube(a,add(a,P(.003,-.018,-.024)),.069,.075,dark,24);}
  m.ellipsoid(P(.15,-.487,-1.25),V(.058,.034,.058),metal,28,14);m.ellipsoid(P(.15,-.456,-1.25),V(.023,.013,.023),chrome,20,10);
  // Tapered fabric sleeve, layered cuff and anatomically arranged gloved grip.
  const handStart=m.a.length;const arm=[P(1.19,-.66,-.48),P(1.06,-.55,-.61),P(.97,-.44,-.74),P(.87,-.36,-.88),P(.81,-.32,-.97)];
  sweep(m,arm,[[.15,.135],[.142,.125],[.127,.106],[.105,.09],[.084,.071]],coat,32);
  sweep(m,[P(.91,-.39,-.82),P(.87,-.36,-.89),P(.83,-.335,-.95)],[[.112,.096],[.107,.090],[.093,.079]],cuff,32);
  sweep(m,[P(.85,-.35,-.92),P(.81,-.32,-.97),P(.77,-.30,-1.00)],[[.090,.078],[.084,.071],[.092,.075]],dark,28);
  // Palm tapers into the knuckles instead of a single sphere. Four separate curved fingers wrap the grip.
  sweep(m,[P(.80,-.31,-.96),P(.765,-.275,-1.015),P(.746,-.247,-1.075),P(.74,-.248,-1.122)],[[.071,.078],[.079,.115],[.068,.119],[.051,.109]],glove,32);
  for(let j=0;j<4;j++){const x=.655+j*.054,off=[.005,.014,.009,-.005][j],r=[.028,.030,.029,.024][j];const pts=[P(x,-.224,-1.082),P(x+off,-.220,-1.124),P(x+off,-.247,-1.172),P(x+off,-.296,-1.183),P(x+off*.5,-.333,-1.155)];sweep(m,pts,[r,r,r*.94,r*.87,r*.64],glove,18);m.ellipsoid(pts.at(-1),V(r*.64,r*.75,r*.64),glove,16,10);m.ellipsoid(P(x,-.195,-1.111),V(r*.78,.009,.027),seam,16,8);}
  // Opposable thumb follows the inside of the grip; stitched wrist and dorsal panels.
  const thumb=[P(.69,-.30,-.99),P(.625,-.31,-1.025),P(.609,-.338,-1.075),P(.64,-.346,-1.111)];sweep(m,thumb,[.039,.035,.030,.021],glove,20);m.ellipsoid(thumb.at(-1),V(.021,.025,.021),glove,16,10);
  curvedTube(m,[P(.70,-.218,-1.013),P(.75,-.206,-1.025),P(.80,-.23,-1.001)],.003,seam);
  m.ellipsoid(P(.762,-.212,-1.044),V(.069,.010,.042),tag(rgb('535d5f'),14),28,12);
  for(let j=0;j<6;j++){const x=.704+j*.021;m.tube(P(x,-.201,-1.046),P(x+.010,-.201,-1.051),.0025,.0025,ink,6);}
  // Shallow protective knuckle pads and wrist stitching; no change to hand pivots.
  for(let j=0;j<4;j++){
   const x=.655+j*.054;
   m.ellipsoid(P(x,-.190,-1.092),V(.019,.007,.022),tag(rgb('30383a'),14),12,8);
  }
  for(let j=0;j<5;j++){
   const x=.815+j*.013;
   m.tube(P(x,-.299,-.943),P(x+.006,-.301,-.932),.0017,.0017,seam,5);
  }
  // Leather reinforcement at the wrist, a low-profile strap and textile creases.
  m.ellipsoid(P(.805,-.285,-.978),V(.047,.014,.028),tag(rgb('41494b'),14),16,10);
  for(let k=0;k<3;k++){
   const x=.855+k*.035,yy=-.300-k*.019,zz=-.907+k*.049;
   m.tube(P(x-.020,yy,zz),P(x+.022,yy-.008,zz+.010),.004,.003,tag(rgb('825c31'),14),8);
  }
  m.box(side*.85,-.294,-.941,.058,.013,.035,dark);
  m.box(side*.85,-.280,-.941,.025,.004,.015,metal);
  for(let i=handStart+9;i<m.a.length;i+=10)m.a[i]+=20;
 }
 // Deep instrument can, machined bezel, matte dial and calibrated speed scale.
 m.ellipsoid(V(0,-.30,-1.36),V(.166,.165,.079),dark,48,24);m.ellipsoid(V(0,-.30,-1.30),V(.162,.16,.035),metal,48,20);
 discXY(m,0,-.30,-1.262,.141,.141,tag(rgb('172433'),6));ringXY(m,0,-.30,-1.257,.156,.156,.013,chrome);ringXY(m,0,-.30,-1.255,.140,.140,.004,metal);
 for(let i=0;i<=30;i++){const a=-2.2+i*4.4/30,r=i%5===0?.114:.124,R=.132;let p=V(Math.sin(a)*r,-.30+Math.cos(a)*r,-1.251),q=V(Math.sin(a)*R,-.30+Math.cos(a)*R,-1.251);m.tube(p,q,i%5===0?.0028:.0015,i%5===0?.0028:.0015,ink,6);}
 for(let i=0;i<=6;i++){const a=-2.2+i*4.4/6;digits(m,i*15,Math.sin(a)*.094,-.30+Math.cos(a)*.094,-1.249,.017,ink);}
 for(let i=0;i<3;i++){const x=(i-1)*.025;m.ellipsoid(V(x,-.367,-1.249),V(.008,.006,.003),tag(rgb(['6ca489','c49655','8d423b'][i]),9),16,10);}
 m.tube(V(0,-.30,-1.246),V(Math.sin(-2.2)*.108,-.30+Math.cos(-2.2)*.108,-1.246),.004,.0018,tag(rgb('f3a05a'),8),12);
 m.ellipsoid(V(0,-.30,-1.239),V(.012,.012,.006),metal,24,12);
 for(const side of [-1,1]){m.ellipsoid(V(side*.117,-.488,-1.35),V(.032,.009,.075),chrome,24,12);m.ellipsoid(V(side*.117,-.48,-1.35),V(.022,.006,.062),dark,24,12);}
 m.box(0,-.50,-1.08,.12,.038,.086,metal);
 for(const side of [-1,1])m.tube(V(side*.043,-.462,-1.08),V(side*.043,-.45,-1.08),.012,.012,chrome,12);
 return m;
}
export function thirdBike(parked=false){let m=new Mesh(),dark=rgb('202530');for(let z of [-.77,.76]){wheelRing(m,z,.268,.062,.105,tag(dark,11));wheelRing(m,z,.213,.015,.069,tag(rgb('75828b'),16));m.tube(V(-.091,.34,z),V(.091,.34,z),.060,.060,tag(rgb('8f9ba4'),16),32);for(let j=0;j<32;j++){const a=j*Math.PI/16;let p=V(-.048,.34+.322*Math.cos(a),z+.322*Math.sin(a));let q=V(.048,.34+.322*Math.cos(a+.045),z+.322*Math.sin(a+.045));m.tube(p,q,.008,.008,tag(rgb('353b43'),11),8);}for(let side of [-1,1]){let x=side*.123;const spoke=tag(rgb('acb2b9'),10);m.tube(V(x-side*.01,.34,z),V(x+side*.012,.34,z),.064,.064,spoke,14);for(let i=0;i<10;i++){let a=i*Math.PI/5;m.tube(V(x,.34+Math.cos(a+.35)*.047,z+Math.sin(a+.35)*.047),V(side*.064,.34+Math.cos(a)*.213,z+Math.sin(a)*.213),.007,.007,spoke,5);}}}m.ellipsoid(V(0,.83,.20),V(.25,.22,.46),tag(rgb('263f51'),15),40,24);m.ellipsoid(V(0,.98,-.31),V(.185,.065,.30),tag(rgb('20252b'),14),32,16);m.box(0,.45,-.03,.30,.30,.40,rgb('4c535a'));for(let i=0;i<7;i++)m.box(0,.46+i*.036,.05,.38,.015,.33,tag(rgb('87929b'),16));for(let side of [-1,1]){curvedTube(m,[V(side*.13,.43,-.65),V(side*.16,.45,-.20),V(side*.17,.65,.25),V(side*.12,.91,.40)],.023,tag(rgb('4b555d'),16));m.tube(V(side*.12,.36,.72),V(side*.10,.94,.46),.028,.028,tag(rgb('a9b5bf'),4),24);m.tube(V(side*.12,.36,-.73),V(side*.16,.76,-.38),.028,.028,tag(rgb('a9b5bf'),4),24);}m.ellipsoid(V(0,1.02,.57),V(.13,.13,.09),tag(rgb('b2bdc3'),16),32,16);m.ellipsoid(V(0,1.02,.64),V(.111,.111,.025),tag(rgb('d2c19a'),9),28,16);m.tube(V(0,.64,.76),V(0,1.06,.43),.055,.055,rgb('999ca2'));for(let side of [-1,1]){curvedTube(m,[V(0,1.06,.43),V(side*.17,1.08,.43),V(side*.28,1.15,.39),V(side*.37,1.15,.36)],.021,tag(rgb('a9b5bf'),4));m.tube(V(side*.28,1.15,.39),V(side*.40,1.15,.36),.033,.033,dark,20);m.tube(V(side*.29,1.17,.40),V(side*.42,1.35,.43),.009,.009,tag(rgb('a9b5bf'),4),12);m.ellipsoid(V(side*.43,1.36,.43),V(.082,.045,.018),tag(rgb('596878'),16),24,12);}m.box(0,.71,-.86,.19,.09,.08,tag(rgb('b84436'),9));m.box(0,.61,-.87,.17,.10,.045,rgb('b4b1a3'));m.ellipsoid(V(0,.64,-.75),V(.15,.10,.38),dark,18,8);for(let k of [-1,1]){// Rounded luggage with contrasting flap, straps and buckles.
 const bag=tag(rgb('63553f'),14),flap=tag(rgb('766348'),14);sweep(m,[V(k*.26,.625,-.50),V(k*.26,.66,-.50),V(k*.26,.79,-.50),V(k*.26,.845,-.50)],[[.075,.145],[.095,.185],[.10,.185],[.078,.155]],bag,24);m.ellipsoid(V(k*.26,.838,-.50),V(.106,.037,.19),flap,28,12);
 for(const zz of [-.61,-.39]){curvedTube(m,[V(k*.26,.865,zz),V(k*.34,.854,zz),V(k*.361,.80,zz),V(k*.35,.70,zz)],.012,tag(rgb('342d26'),14));m.box(k*.356,.735,zz,.016,.028,.034,tag(rgb('a9a197'),16));}
 m.tube(V(k*.16,.40,-.18),V(k*.16,.42,-.75),.057,.057,tag(rgb('83919b'),4),12);}// Separate mudguards and brake rotors, exhaust heat shields and sprung rear dampers.
 for(const z of [-.77,.76]){const path=[];for(let j=0;j<=16;j++){let a=-1.10+2.20*j/16;path.push(V(0,.34+.354*Math.cos(a),z+.354*Math.sin(a)));}sweep(m,path,path.map(()=>[.115,.014]),tag(rgb('263f51'),15),20);
  for(const side of [-1,1]){let x=side*.095;for(let j=0;j<48;j++){let a=j*Math.PI/24,b=(j+1)*Math.PI/24;const p=(q,r)=>V(x,.34+r*Math.cos(q),z+r*Math.sin(q));m.quad(p(a,.145),p(b,.145),p(b,.081),p(a,.081),tag(rgb('929da5'),10));}m.box(side*.12,.40,z+.088,.062,.092,.073,tag(rgb('41434b'),16));}}
 for(const side of [-1,1]){curvedTube(m,[V(side*.13,.60,.21),V(side*.18,.41,.25),V(side*.21,.34,.05),V(side*.22,.35,-.65)],.026,tag(rgb('969da1'),16));m.tube(V(side*.20,.40,-.31),V(side*.20,.42,-.75),.068,.068,tag(rgb('7c8990'),16),24);m.tube(V(side*.20,.42,-.75),V(side*.20,.42,-.78),.054,.054,tag(rgb('24272c'),6),24);
  const a=V(side*.16,.39,-.66),b=V(side*.16,.76,-.38),coil=[];for(let j=0;j<=96;j++){let t=j/96,q=t*Math.PI*16;coil.push(V(a[0]+.043*Math.cos(q),a[1]+(b[1]-a[1])*t+.023*Math.sin(q),a[2]+(b[2]-a[2])*t-.032*Math.sin(q)));}sweep(m,coil,coil.map(()=>.0075),tag(rgb('9aa4aa'),16),8);}
 expeditionDetails(m,parked,rgb,tag,sweep);return m;}
// The bone id is stored in the fourth vertex attribute (50..64). Each part
// uses local joint coordinates; the vertex shader applies rigid transforms.
export function actorMesh(kind,continuous=false,lod='near',variant=null){
 const m=new Mesh(),human=kind==='ines'||kind==='tomas'||kind==='player',deer=kind==='deer',p=profiles[human?'human':kind];
 if(lod==='far'){m.actorDetail=.5;const ellipsoid=m.ellipsoid.bind(m),tube=m.tube.bind(m);m.ellipsoid=(c,r,col,n=14,k=8)=>ellipsoid(c,r,col,Math.max(6,Math.ceil(n*.5)),Math.max(4,Math.ceil(k*.5)));m.tube=(a,b,r,q,col,n=10)=>tube(a,b,r,q,col,Math.max(6,Math.ceil(n*.5)));}
 const bone=i=>{m.material=50+i;};const E=(x,y,z,a,b,c,col,n=20,k=12)=>m.ellipsoid(V(x,y,z),V(a,b,c),rgb(col),n,k);const T=(a,b,r,q,col,n=16)=>m.tube(a,b,r,q,rgb(col),n);const B=(x,y,z,w,h,d,col)=>m.box(x,y,z,w,h,d,rgb(col));
 if(human){const ines=kind==='ines',player=kind==='player',palette={mara:['8a4c42','563730','424b51','be9274','3b302a'],elias:['a6a074','6d6850','47494a','a77a5e','4d4641'],vera:['526887','334759','53565f','cfaa90','917153'],bruno:['65764c','3d5034','5a5145','976d52','362f2b']}[variant],coat=palette?.[0]||(player?'4b5148':ines?'476a66':'84603e'),shade=palette?.[1]||(player?'343c38':ines?'314d4d':'66472f'),pants=palette?.[2]||(player?'49433a':ines?'3f4952':'514b42'),skin=palette?.[3]||(player?'34332e':ines?'bf9373':'ab8469'),hair=palette?.[4]||(ines?'3c2927':'70645a'),boot='302e2b';
 bone(0);sweep(m,[[0,.96,0],[0,1.08,0],[0,1.24,0],[0,1.39,0],[0,1.46,0]],[[.16,.11],[.18,.13],[.165,.115],[.15,.202],[.105,.12]],rgb(coat),24);E(0,.98,0,.17,.13,.115,pants);E(0,1.42,0,.205,.105,.115,coat);T([0,1.42,0],[0,1.53,0],.09,.075,shade);T([0,1.47,0],[0,1.58,0],.066,.062,skin);B(0,1.02,.134,.015,.34,.018,'c0a184');B(0,1.34,.12,.02,.1,.02,'afa590');for(const sign of [-1,1]){B(sign*.10,1.09,.121,.11,.14,.035,shade);B(sign*.10,1.21,.145,.12,.026,.018,coat);E(sign*.10,1.20,.161,.013,.012,.007,'a4a094',10,6);T([sign*.125,1.42,.09],[sign*.12,1.05,.145],.026,.022,'514d3b');}E(0,1.21,-.19,.176,.26,.12,ines?'85745a':'515e4b');B(0,1.10,-.31,.24,.14,.06,'474c3f');B(0,1.32,-.30,.26,.05,.05,'9b8960');if(!ines){B(.13,1.29,.135,.08,.105,.03,'343937');T([.13,1.38,.151],[.14,1.55,.151],.008,.005,'363b37');}
 bone(9);if(player){E(0,.16,.012,.155,.18,.17,'c3b9a3',24,14);E(0,.16,.142,.139,.083,.061,'253e52',24,14);E(0,.025,.092,.12,.058,.103,'302e2b');for(const sign of [-1,1])E(sign*.155,.14,.006,.015,.035,.038,'77796e');}else{E(0,.12,.014,.105,.145,.103,skin,28,18);E(0,.074,.047,.085,.077,.081,skin);E(0,.15,-.012,.108,.107,.099,hair);E(0,.211,.008,.102,.056,.10,hair);for(const sign of [-1,1]){E(sign*.102,.109,.002,.023,.039,.022,skin,16,10);E(sign*.040,.139,.104,.024,.012,.009,'e1cfc0',16,8);E(sign*.04,.139,.113,.009,.009,.004,ines?'426058':'554639',12,8);T([sign*.018,.162,.102],[sign*.063,.165,.091],.008,.007,hair,10);E(sign*.055,.09,.073,.043,.041,.046,skin);if(ines){E(sign*.087,.115,-.030,.046,.128,.071,hair);}}
 E(0,.112,.119,.021,.036,.024,skin);E(0,.087,.134,.022,.012,.012,skin);T([-.028,.057,.105],[.028,.057,.105],.007,.007,'795246',12);if(!ines){E(0,.039,.06,.073,.047,.07,'685b51');T([-.055,.078,.099],[-.016,.067,.12],.013,.011,hair);T([.055,.078,.099],[.016,.067,.12],.013,.011,hair);}else{E(0,.075,-.094,.069,.10,.055,hair);E(0,.013,-.118,.052,.091,.045,hair);}}
 for(let i=0;i<2;i++){bone(1+i*2);E(0,-.045,0,.095,.105,.087,pants);if(continuous){sweep(m,[[0,-.035,0],[0,-p.upper*.65,0],[0,-p.upper*.85,0],[0,-p.upper,0],[0,-p.upper*1.15,0],[0,-p.upper-p.lower+.055,0]],[.088,.075,.065,.067,.062,.045],rgb(pants),20);}else T([0,-.035,0],[0,-p.upper,0],.088,.062,pants);B(0,-.27,.064,.11,.13,.025,shade);bone(2+i*2);if(!continuous){E(0,0,0,.065,.065,.066,pants);T([0,0,0],[0,-p.lower+.055,0],.062,.045,pants);}T([0,-p.lower+.115,0],[0,-p.lower,0],.05,.055,boot);bone(11+i);E(0,-.018,.063,.071,.056,.128,boot);B(0,-.075,.055,.139,.023,.236,'232624');for(let j=0;j<3;j++)T([-.038,-.007,.044+j*.023],[.038,-.007,.044+j*.023],.004,.004,'9a8d75',8);
 bone(5+i*2);E(0,-.026,0,.081,.09,.077,coat);if(continuous){sweep(m,[[0,-.02,0],[0,-.21,0],[0,-.255,0],[0,-.30,0],[0,-.345,0],[0,-.538,0]],[.073,.060,.054,.056,.052,.043],rgb(coat),20);}else T([0,-.02,0],[0,-.30,0],.073,.052,coat);bone(6+i*2);if(!continuous){E(0,0,0,.055,.058,.052,coat);T([0,0,0],[0,-.238,0],.053,.043,coat);}T([0,-.216,0],[0,-.26,0],.047,.042,shade);E(0,-.29,.008,.044,.067,.033,skin);E(i===0?.033:-.033,-.266,.027,.02,.036,.021,skin,14,8);}
 }else if(kind==='hare'){
 const fur='8f795c',pale='d3c3a7',dark='473e34';
 bone(0);E(0,.29,-.035,.112,.14,.245,fur,24,16);E(0,.245,-.12,.126,.135,.17,fur);E(0,.20,.025,.085,.075,.16,pale);E(0,.28,.13,.087,.11,.14,fur);
 bone(9);E(0,.04,.055,.086,.092,.105,fur,22,14);E(0,-.015,.13,.061,.052,.065,pale);E(0,.003,.183,.026,.018,.02,dark,12,8);for(const sign of [-1,1]){E(sign*.07,.062,.105,.018,.02,.014,dark,14,8);T([sign*.042,.10,.01],[sign*.069,.32,-.035],.033,.018,fur,12);E(sign*.065,.224,-.005,.023,.10,.018,pale,14,10);E(sign*.07,.32,-.036,.019,.035,.02,dark,12,8);}
 bone(10);E(0,.012,-.048,.052,.061,.079,pale,16,10);
 for(let i=0;i<4;i++){const front=i<2,u=front?.033:.056,k=front?.018:.025;bone(1+i*2);E(0,-.023,0,u*1.1,u*1.5,u,fur);if(continuous){sweep(m,[[0,0,0],[0,-p.upper*.7,0],[0,-p.upper,0],[0,-p.upper*1.22,0],[0,-p.upper-p.lower,0]],[u,(u+k)*.5,k,k*.85,.012],rgb(fur),16);}else T([0,0,0],[0,-p.upper,0],u,k,fur);bone(2+i*2);if(!continuous)T([0,0,0],[0,-p.lower,0],k,.012,fur);bone(11+i);E(0,-.013,front?.03:.053,front?.026:.034,.024,front?.055:.084,pale,16,10);}
 }else{const body=deer?'8c6847':'ba6336',dark=deer?'554338':'392c27',light=deer?'c6ab83':'e4d7b6';const f=deer?1:.56;
 bone(0);E(0,deer?1.00:.39,0,deer?.205:.118,deer?.275:.145,deer?.59:.31,body,28,18);E(0,deer?.90:.34,deer?.33:.20,deer?.19:.113,deer?.23:.12,deer?.29:.17,body);E(0,deer?.96:.38,deer?-.40:-.22,deer?.21:.12,deer?.24:.12,deer?.26:.16,body);E(0,deer?.81:.315,.02,deer?.15:.09,deer?.11:.07,deer?.43:.23,light);if(deer)E(0,1.015,-.55,.147,.175,.094,light);else E(0,.36,.225,.093,.11,.12,light);
 bone(9);if(deer){T([0,-.30,-.10],[0,.14,.10],.18,.108,body,24);E(0,.19,.15,.123,.165,.196,body,24,16);E(0,.115,.294,.10,.093,.146,light);E(0,.13,.399,.064,.054,.035,dark);for(const sign of [-1,1]){T([sign*.083,.27,.11],[sign*.207,.39,.066],.061,.012,body);E(sign*.16,.335,.106,.045,.083,.024,light);E(sign*.106,.21,.23,.028,.031,.023,'332c24');E(sign*.119,.218,.242,.010,.009,.008,'9b8261');const a=[sign*.071,.315,.09],b=[sign*.14,.49,.01],c=[sign*.21,.65,-.04];T(a,b,.025,.02,light);T(b,c,.02,.011,light);T(c,[sign*.28,.73,.02],.011,.003,light);T(b,[sign*.195,.59,.14],.016,.006,light);T(c,[sign*.20,.72,-.16],.010,.004,light);}}
 else{T([0,-.10,-.06],[0,.055,.08],.105,.082,body);E(0,.09,.09,.094,.108,.127,body);E(0,.025,.17,.071,.064,.11,light);E(0,.035,.224,.044,.048,.077,body);E(0,.035,.285,.031,.026,.027,dark);for(const sign of [-1,1]){const a=[sign*.037,.145,.051],b=[sign*.100,.155,.058],c=[sign*.087,.295,.042],d=[sign*.068,.16,-.036];for(const [u,v,w] of [[a,b,c],[a,c,d],[b,d,c],[a,d,b]])m.tri(u,v,w,rgb(body));m.tri([sign*.052,.16,.061],[sign*.087,.169,.066],[sign*.083,.266,.052],rgb(light));E(sign*.073,.103,.161,.018,.018,.013,dark,14,8);}}
 bone(10);if(deer){E(0,-.05,-.09,.083,.10,.14,body);E(0,-.075,-.112,.067,.067,.111,light);}else{sweep(m,[[0,0,0],[0,-.035,-.11],[0,-.07,-.24],[0,-.04,-.36],[0,-.018,-.43]],[.053,.091,.098,.064,.005],rgb(body),20);E(0,-.027,-.365,.061,.062,.078,light);}
 for(let i=0;i<4;i++){const front=i<2;bone(1+i*2);const u=deer?(front?.069:.097):(front?.036:.052),k=deer?.044:.025;E(0,-.035*f,0,u*1.12,u*1.4,u*1.1,body);if(continuous){sweep(m,[[0,-.015*f,0],[0,-p.upper*.65,0],[0,-p.upper*.85,0],[0,-p.upper,0],[0,-p.upper*1.15,0],[0,-p.upper-p.lower,0]],[u,(u+k)*.5,k*1.1,k,k*.87,deer?.026:.014],rgb(body),18);}else T([0,-.015*f,0],[0,-p.upper,0],u,k,body);bone(2+i*2);if(!continuous){E(0,0,0,k,k,k,body);T([0,0,0],[0,-p.lower,0],k,deer?.026:.014,dark);}bone(11+i);E(0,-p.foot*.40,deer?.018:.025,deer?.039:.028,p.foot*.60,deer?.062:.047,dark,18,10);if(deer)T([0,-.046,.058],[0,-.025,.060],.003,.003,light,8);}
 }
 if(kind!=='player'&&kind!=='hare')refineActor(m,kind,rgb,sweep);
 if(variant==='mara'){bone(0);B(-.14,1.27,.17,.12,.17,.045,'d5b994');}else if(variant==='elias'){bone(9);E(0,.255,-.005,.13,.048,.12,'b8a66e',16,8);B(0,.21,.115,.20,.024,.10,'7d7254');}else if(variant==='vera'){bone(9);for(const sign of [-1,1]){B(sign*.045,.126,.118,.074,.032,.018,'363b43');B(sign*.045,.132,.131,.055,.022,.008,'9faeaf');}B(0,.143,.126,.025,.008,.01,'363b43');}else if(variant==='bruno'){bone(0);B(.13,1.18,.16,.12,.19,.055,'b49b69');B(.13,1.25,.197,.09,.04,.01,'525746');}
 return m;
}
export function createRenderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true});if(!gl)throw Error('WebGL 2 no está disponible.');
 const p=program(gl,VS,FS),sky=program(gl,SKYV,SKYF),shadow=program(gl,VS,SHADOWF),w=world(),packed=sectorize(w.m.a,w.detailStart,w.detailEnd,96,48,w.lodRanges);w.m.a=[];const geometry=upload(gl,indexWorld(packed.data,packed.sectors));packed.data=null;const bike=upload(gl,cockpit()),third=upload(gl,thirdBike()),parked=upload(gl,thirdBike(true));const fuelAsset=loadGLB(pbrFuelBytes(),{pbr:true}),lootMeshes={};for(const kind of ['fuel','parts','note']){const mesh=new Mesh();if(kind==='fuel'){mesh.a=fuelAsset.a;}else if(kind==='parts'){mesh.box(0,0,0,.46,.24,.31,rgb('697a64'));mesh.box(0,.24,0,.49,.05,.34,rgb('a7a48a'));mesh.box(0,.29,0,.19,.04,.05,rgb('424940'));mesh.box(0,.09,-.163,.09,.11,.04,tag(rgb('e6b56c'),9));}else{mesh.box(0,0,0,.36,.06,.27,rgb('8d6143'));mesh.box(0,.06,0,.33,.045,.24,tag(rgb('e4d6b1'),9));for(let i=0;i<3;i++)mesh.box(0,.106,-.07+i*.06,.24,.005,.012,rgb('72634d'));}lootMeshes[kind]=upload(gl,mesh);}const rigKind=k=>actors.find(a=>a.id===k)?.model||k;const actorMeshes=Object.fromEntries(['deer','fox','ines','tomas','hare',...actors.filter(a=>a.model).map(a=>a.id)].map(k=>{const rig=rigKind(k),variant=k===rig?null:k;const packed=packActorLOD(skinMesh(rig,actorMesh(rig,true,'near',variant)),skinMesh(rig,actorMesh(rig,true,'far',variant)));return [k,{...upload(gl,packed),levels:packed.levels}];}));
 const doorGeometry=new Mesh();doorGeometry.box(0,.035,0,doorWidth,2.29,.16,tag(rgb('655447'),44));for(const sign of [-1,1]){doorGeometry.box(.58,1.05,sign*.105,.22,.07,.025,tag(rgb('b9a588'),43));for(let j=1;j<5;j++)doorGeometry.box(0,.035+j*.43,sign*.09,1.65,.045,.02,tag(rgb('84725b'),44));}const doorMesh=upload(gl,doorGeometry);const playerMesh=upload(gl,skinMesh('tomas',actorMesh('player',true))),collision=collisionIndex(w.obs);
 const restRigs=Object.fromEntries(Object.keys(actorMeshes).map(k=>[k,bindSkeleton(rigKind(k))]));const loc=(p,n)=>gl.getUniformLocation(p,n),u={};for(let n of ['vp','eye','sun','dusk','cockpit','speed','wheelAngle','time','rearView','mirrorReady','night','rain','fogAmount','lampOrigin','lampDir','lampOn','signalState','worldModel','worldObject','cockpitSteer','lightVP','shadowDepth','shadowStrength','shadowTexel','bikeSurface','bikeDetail','worldSurface','worldDetail','windAmount','interiorOrigin','interiorCenter','interiorHalf','interiorTint','interiorStrength','relayAligned','anomalyStrength','anomalyStyle','anomalyPoint','anomalyTint','regionZ',...PBR_UNIFORMS])u[n]=loc(p,n);const joints=Array.from({length:BONE_COUNT},(_,i)=>loc(p,`actorBones[${i}]`));let su={};for(let n of ['forward','right','up','sun','aspect','tanF','dusk','time','night','rain','fogAmount','anomalyDirection','anomalyTint','anomalyStrength','anomalyStyle','regionZ'])su[n]=loc(sky,n);
 const empty=gl.createVertexArray();gl.enable(gl.DEPTH_TEST);
 const bikeTexture=uploadBikeDetail(gl),worldTexture=uploadWorldDetail(gl);const fuelPBR=createMaterialTextures(gl,fuelAsset,pbrFuelPixels());gl.useProgram(p);gl.uniform1i(u.bikeDetail,7);gl.uniform1i(u.worldDetail,WORLD_DETAIL_UNIT);for(let i=0;i<PBR_SAMPLERS.length;i++){gl.uniform1i(u[PBR_SAMPLERS[i]],i+2);gl.activeTexture(gl.TEXTURE0+i+2);gl.bindTexture(gl.TEXTURE_2D,fuelPBR.white);}gl.activeTexture(gl.TEXTURE0);
 // Shared rear camera: real scene render, not a static mirror decal. Lower resolution to limit cost.
 const mw=320,mh=180,rt=gl.createTexture(),fb=gl.createFramebuffer(),depth=gl.createRenderbuffer();
 gl.bindTexture(gl.TEXTURE_2D,rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,mw,mh);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);const available=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);const neutral=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,neutral);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindTexture(gl.TEXTURE_2D,null);let mirrorReady=false,frames=0,stats={worldVertices:0,worldDraws:0,mirrorVertices:0};
 // A real directional depth map. Allocate once; disable it on low quality or incomplete FBO.
 const shadowSize=1024,shadowFB=gl.createFramebuffer(),shadowTex=gl.createTexture(),shadowColor=gl.createRenderbuffer();
 gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);gl.bindRenderbuffer(gl.RENDERBUFFER,shadowColor);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,shadowSize,shadowSize);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,shadowColor);
 const shadowAvailable=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);
 const sh={};for(const n of ['vp','speed','wheelAngle','cockpitSteer','time','windAmount'])sh[n]=loc(shadow,n);const sj=Array.from({length:BONE_COUNT},(_,i)=>loc(shadow,`actorBones[${i}]`));let lightVP=new Float32Array(16),strength=0,shadowAnchor=null;
 const objectModel=(x,y,z,yaw)=>{const c=Math.cos(yaw),q=Math.sin(yaw);return new Float32Array([c,0,-q,0,0,1,0,0,q,0,c,0,x,y,z,1]);};
 // The same actor pose is used by the depth, mirror and main passes in a frame.
 const actorPoseCache=new Map(),actorLODs=new Map();
 function worldLODOptions(s,opts){return {origin:[s.x,0,s.z],distance:opts.worldLOD===false?Infinity:opts.quality<1?75:opts.quality>1?160:110};}
 function actorRange(a,kind){return actorMeshes[kind].levels[actorLODs.get(a.id)||'near'];}
 function actorPose(a,kind,motion){let v=actorPoseCache.get(a);if(v)return v;const model=objectModel(a.x,height(a.x,a.z),a.z,a.yaw),c=Math.cos(a.yaw),q=Math.sin(a.yaw),pose=skinMatrices(poseActor(rigKind(kind),a,motion,(lx,lz)=>height(a.x+c*lx+q*lz,a.z-q*lx+c*lz)-model[13]),restRigs[kind]);v={model,pose};actorPoseCache.set(a,v);return v;}
 function protagonistPose(s,opts){const a=playerActor(s);return actorPose(a,'tomas',opts.motion);}
 function riddenModel(s){let model=objectModel(s.x,height(s.x,s.z)+s.heave*.5,s.z,s.yaw),l=Math.cos(s.lean),k=Math.sin(s.lean),p=Math.cos(s.pitch),j=Math.sin(s.pitch);return matmul(matmul(model,new Float32Array([l,-k,0,0,k,l,0,0,0,0,1,0,0,0,0,1])),new Float32Array([1,0,0,0,0,p,-j,0,0,j,p,0,0,0,0,1]));}
 function shadowPass(s,opts,sun,weather){
  const settings=shadowSettings(opts.quality),weight=shadowWeight(weather);strength=shadowAvailable&&opts.shadows!==false&&settings.enabled?weight:0;
  if(strength<=.001){strength=0;shadowAnchor=null;return;}
  const doorKey=rooms.map(r=>doorTravel(s.roomControls,r.id).toFixed(3)).join(',');const anchor=[s.x,height(s.x,s.z),s.z];if(shadowAnchor&&frames%settings.interval!==0&&Math.hypot(anchor[0]-shadowAnchor[0],anchor[2]-shadowAnchor[2])<2&&s.onFoot===shadowAnchor[3]&&Math.abs(s.elapsed-shadowAnchor[4])<.15&&shadowAnchor[5]===doorKey)return;
  shadowAnchor=[...anchor,s.onFoot,s.elapsed,doorKey];lightVP=shadowMatrix(anchor,sun,settings.radius,shadowSize);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,neutral);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);gl.viewport(0,0,shadowSize,shadowSize);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shadow);gl.uniformMatrix4fv(sh.vp,false,lightVP);gl.uniform1f(sh.speed,0);gl.uniform1f(sh.wheelAngle,0);gl.uniform1f(sh.cockpitSteer,0);gl.uniform1f(sh.time,s.elapsed);gl.uniform1f(sh.windAmount,opts.motion?0:1+weather.rain*.55);gl.bindVertexArray(geometry.vao);const planes=frustum(lightVP);let count=0;
  const selected=visibleRanges(packed.sectors,planes,anchor,settings.radius*1.6,false,worldLODOptions(s,opts));for(const batch of selected.ranges)gl.drawElements(gl.TRIANGLES,batch.n,gl.UNSIGNED_INT,batch.first*4);count=selected.count;
  function cast(mesh,model,range={first:0,n:mesh.n}){gl.uniformMatrix4fv(sh.vp,false,matmul(lightVP,model));gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,range.first,range.n);count+=range.n;}
  for(const a of s.life||newLife()){if(Math.hypot(a.x-s.x,a.z-s.z)>settings.radius*1.6)continue;const def=actors.find(d=>d.id===a.id);if(!def)continue;const kind=def.kind==='npc'?def.id:def.kind,{model,pose}=actorPose(a,kind,opts.motion);for(let i=0;i<BONE_COUNT;i++)gl.uniformMatrix4fv(sj[i],false,pose[i]);const range=actorRange(a,kind);cast(actorMeshes[kind],model,range);stats.shadowActorVertices+=range.n;}
  for(const room of rooms)if(doorTravel(s.roomControls,room.id)>0&&Math.hypot(room.x-s.x,doorZ(room)-s.z)<settings.radius*1.6)cast(doorMesh,objectModel(doorPanelX(room,s.roomControls),height(room.x,room.z),doorZ(room),0));
  if(s.onFoot&&s.footCamera){const {model,pose}=protagonistPose(s,opts);for(let i=0;i<BONE_COUNT;i++)gl.uniformMatrix4fv(sj[i],false,pose[i]);cast(playerMesh,model);}
  if(s.onFoot&&s.parked){const a=s.parked;cast(parked,objectModel(a.x,height(a.x,a.z),a.z,a.yaw));}else if(!s.onFoot){gl.uniform1f(sh.wheelAngle,s.wheelAngle);cast(third,riddenModel(s));}
  stats.shadowVertices=count;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
 }
 function scene(eye,f,r,up,aspect,sun,dusk,time,weather,s,opts,isMirror=false){
  const anomaly=opts.anomalies===false?null:anomalyAt(s),point=anomaly?[anomaly.x,height(anomaly.x,anomaly.z)+(anomaly.style===1?2:anomaly.style===2?14:anomaly.style>=3?9:18),anomaly.z]:[0,0,0],tint=anomaly?.tint||[0,0,0];
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.useProgram(sky);gl.uniform1f(su.regionZ,s.z);gl.bindVertexArray(empty);for(let [n,v] of [['forward',f],['right',r],['up',up],['sun',sun]])gl.uniform3fv(su[n],v);gl.uniform1f(su.anomalyStrength,anomaly?.strength||0);gl.uniform1f(su.anomalyStyle,anomaly?.style||0);gl.uniform3fv(su.anomalyDirection,anomaly?norm(sub(point,eye)):[0,1,0]);gl.uniform3fv(su.anomalyTint,tint);gl.uniform1f(su.aspect,aspect);gl.uniform1f(su.tanF,Math.tan(isMirror ? .55 : binocularFov(s,opts)));gl.uniform1f(su.dusk,dusk);gl.uniform1f(su.time,time);for(const [n,v] of [['night',weather.night],['rain',weather.rain],['fogAmount',weather.fog]])gl.uniform1f(su[n],v);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(p);gl.uniform1f(u.regionZ,s.z);gl.uniform1f(u.anomalyStrength,anomaly?.strength||0);gl.uniform1f(u.anomalyStyle,anomaly?.style||0);gl.uniform3fv(u.anomalyPoint,point);gl.uniform3fv(u.anomalyTint,tint);const interior=interiorLight(rooms,eye,height,opts.interiorLighting!==false,s.roomControls);gl.uniform1f(u.interiorStrength,interior?.strength||0);gl.uniform1f(u.relayAligned,s.relayAligned?1:0);if(interior){gl.uniform3fv(u.interiorOrigin,interior.origin);gl.uniform3fv(u.interiorCenter,interior.center);gl.uniform3fv(u.interiorHalf,interior.half);gl.uniform3fv(u.interiorTint,interior.tint);}gl.uniform1i(u.bikeSurface,0);gl.uniform1i(u.worldSurface,opts.worldPBR!==false&&opts.quality>=1?1:0);gl.uniform1f(u.windAmount,opts.motion?0:1+weather.rain*.55);gl.activeTexture(gl.TEXTURE0+WORLD_DETAIL_UNIT);gl.bindTexture(gl.TEXTURE_2D,worldTexture);gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,bikeTexture);gl.activeTexture(gl.TEXTURE0);let vp=matmul(proj(aspect,isMirror ? .55 : binocularFov(s,opts)),view(eye,f,r,up));gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.sun,sun);gl.uniform1f(u.dusk,dusk);gl.uniform1f(u.time,time);for(const [n,v] of [['night',weather.night],['rain',weather.rain],['fogAmount',weather.fog],['lampOn',s.onFoot?(s.tools?.flashlight?2:0):(s.headlight?1:0)],['signalState',s.campaign?.ending==='silence'?0:['broadcast','witness'].includes(s.campaign?.ending)?2:1]])gl.uniform1f(u[n],v);gl.uniform3fv(u.lampOrigin,[s.x,height(s.x,s.z)+(s.onFoot?1.55:1.15),s.z]);gl.uniform3fv(u.lampDir,[Math.sin(s.yaw),-.06,Math.cos(s.yaw)]);gl.uniform1i(u.worldObject,0);gl.uniformMatrix4fv(u.lightVP,false,lightVP);gl.uniform1f(u.shadowStrength,strength);gl.uniform1f(u.shadowTexel,1/shadowSize);gl.uniform1i(u.shadowDepth,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,strength>0?shadowTex:neutral);gl.uniform1f(u.cockpitSteer,0);gl.uniform1f(u.speed,0);gl.uniform1f(u.wheelAngle,0);gl.uniform1i(u.cockpit,0);gl.uniform1i(u.mirrorReady,0);gl.uniform1i(u.rearView,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,neutral);gl.bindVertexArray(geometry.vao);const planes=frustum(vp),range=opts.quality<1?110:opts.quality>1?260:180;const selected=visibleRanges(packed.sectors,planes,eye,range,opts.fullWorld,worldLODOptions(s,opts));for(const batch of selected.ranges)gl.drawElements(gl.TRIANGLES,batch.n,gl.UNSIGNED_INT,batch.first*4);if(isMirror)stats.mirrorVertices=selected.count;else{stats.worldVertices=selected.count;stats.worldDraws=selected.ranges.length;stats.visibleSectors=selected.selected;}gl.uniform1i(u.worldSurface,0);for(const a of s.life||newLife()){if(Math.hypot(a.x-eye[0],a.z-eye[2])>90)continue;const def=actors.find(d=>d.id===a.id);if(!def)continue;const kind=def.kind==='npc'?def.id:def.kind,{model,pose}=actorPose(a,kind,opts.motion);gl.uniform1i(u.worldObject,1);gl.uniformMatrix4fv(u.worldModel,false,model);gl.uniformMatrix4fv(u.vp,false,matmul(vp,model));for(let i=0;i<BONE_COUNT;i++)gl.uniformMatrix4fv(joints[i],false,pose[i]);const mesh=actorMeshes[kind],range=actorRange(a,kind);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,range.first,range.n);if(isMirror)stats.mirrorActorVertices+=range.n;else{stats.actorVertices+=range.n;if(range.first>0)stats.farActors++;}}for(const room of rooms)if(doorTravel(s.roomControls,room.id)>0&&Math.hypot(room.x-eye[0],doorZ(room)-eye[2])<180){const model=objectModel(doorPanelX(room,s.roomControls),height(room.x,room.z),doorZ(room),0);gl.uniform1i(u.worldObject,1);gl.uniformMatrix4fv(u.worldModel,false,model);gl.uniformMatrix4fv(u.vp,false,matmul(vp,model));gl.bindVertexArray(doorMesh.vao);gl.drawArrays(gl.TRIANGLES,0,doorMesh.n);}gl.uniform1i(u.worldObject,0);return vp;
 }
 let roomKey="";
 function draw(s,opts){const nextRoomKey=rooms.map(r=>`${doorTravel(s.roomControls,r.id).toFixed(3)}${+Boolean(s.roomControls?.[r.id]?.dark===true)}`).join('');if(nextRoomKey!==roomKey){mirrorReady=false;roomKey=nextRoomKey;}actorPoseCache.clear();for(const a of s.life||newLife())actorLODs.set(a.id,opts.actorLOD===false?'near':selectActorLOD(Math.hypot(a.x-s.x,a.z-s.z),opts.quality,actorLODs.get(a.id)));stats={worldVertices:0,worldDraws:0,mirrorVertices:0,shadowVertices:0,actorVertices:0,mirrorActorVertices:0,shadowActorVertices:0,farActors:0};let ratio=Math.min(2,window.devicePixelRatio||1)*opts.quality;ratio=Math.min(ratio,2560/Math.max(1,canvas.clientWidth),1440/Math.max(1,canvas.clientHeight));let width=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));if(canvas.width!==width||canvas.height!==h){canvas.width=width;canvas.height=h;}let aspect=width/h,pr=proj(aspect),z=s.z,x=s.x,y=height(x,z),roll=opts.motion||s.onFoot?0:s.lean;const chase=chaseDistance(s,collision),dip=mountDip(s,opts.motion);let pitch=s.onFoot?(chase?Math.atan2(-1.25,chase):-.08):s.camera?-.16:(opts.motion?0:s.pitch*.65)-.05;let f=norm(V(Math.sin(s.yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(s.yaw)*Math.cos(pitch))),r=V(Math.cos(s.yaw),0,-Math.sin(s.yaw)),up=norm(cross(f,r));let rr=add(mul(r,Math.cos(roll)),mul(up,Math.sin(roll))),uu=add(mul(up,Math.cos(roll)),mul(r,-Math.sin(roll)));const gait=pedestrianCamera(s,opts.motion);let eye=s.onFoot?(chase?V(x-Math.sin(s.yaw)*chase,Math.max(y+2.35,height(x-Math.sin(s.yaw)*chase,z-Math.cos(s.yaw)*chase)+.6)+dip,z-Math.cos(s.yaw)*chase):V(x+r[0]*gait.side,y+1.67+gait.vertical+dip,z+r[2]*gait.side)):s.camera?V(x-Math.sin(s.yaw)*5.5,y+2.8+dip+(opts.motion?0:s.heave*.4),z-Math.cos(s.yaw)*5.5):V(x,y+1.65+dip+(opts.motion?0:s.heave*.85),z);let weather=climate(s.elapsed,opts.dayCycle),dusk=weather.dusk,sun=norm(V(-.75,Math.max(.13,weather.daylight*.8),.65));
  const useMirror=available&&!s.onFoot&&!s.camera&&opts.quality>=1;frames++;shadowPass(s,opts,sun,weather);if(useMirror&&(!mirrorReady||frames%(opts.quality>1?2:4)===0)){
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,mw,mh);let back=V(-Math.sin(s.yaw),0,-Math.cos(s.yaw)),right=mul(r,-1);scene(V(x,y+1.65,z),back,right,V(0,1,0),mw/mh,sun,dusk,s.elapsed,weather,s,opts,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);mirrorReady=true;
  }
  gl.viewport(0,0,width,h);let vp=scene(eye,f,rr,uu,aspect,sun,dusk,s.elapsed,weather,s,opts);if(s.onFoot){if(chase){const {model,pose}=protagonistPose(s,opts);gl.uniform1i(u.worldObject,1);gl.uniformMatrix4fv(u.worldModel,false,model);gl.uniformMatrix4fv(u.vp,false,matmul(vp,model));for(let i=0;i<BONE_COUNT;i++)gl.uniformMatrix4fv(joints[i],false,pose[i]);gl.bindVertexArray(playerMesh.vao);gl.drawArrays(gl.TRIANGLES,0,playerMesh.n);stats.actorVertices+=playerMesh.n;}const drawObject=(mesh,x,y,z,yaw=0)=>{const model=objectModel(x,y,z,yaw);gl.uniformMatrix4fv(u.vp,false,matmul(vp,model));gl.uniform1i(u.worldObject,1);gl.uniformMatrix4fv(u.worldModel,false,model);gl.bindVertexArray(mesh.vao);gl.uniform1i(u.bikeSurface,mesh===parked&&opts.bikePBR!==false?1:0);if(mesh===lootMeshes.fuel){for(const group of fuelAsset.groups){bindMaterial(gl,u,fuelPBR.materials[group.material]);gl.drawArrays(gl.TRIANGLES,group.first,group.n);}}else gl.drawArrays(gl.TRIANGLES,0,mesh.n);};if(s.parked)drawObject(parked,s.parked.x,height(s.parked.x,s.parked.z),s.parked.z,s.parked.yaw);for(const item of resources)if(!s.collected.includes(item.id)&&Math.hypot(x-item.x,z-item.z)<35)drawObject(lootMeshes[item.kind],item.x,height(item.x,item.z)+.06,item.z);return;}if(s.camera){const model=riddenModel(s);gl.uniform1f(u.wheelAngle,s.wheelAngle);gl.uniformMatrix4fv(u.vp,false,matmul(vp,model));gl.uniform1i(u.worldObject,1);gl.uniformMatrix4fv(u.worldModel,false,model);gl.uniform1i(u.bikeSurface,opts.bikePBR!==false?1:0);gl.bindVertexArray(third.vao);gl.drawArrays(gl.TRIANGLES,0,third.n);}else{gl.clear(gl.DEPTH_BUFFER_BIT);let a=opts.motion?0:s.steer*.028-s.lean*.18,c=Math.cos(a),q=Math.sin(a),model=new Float32Array([c,q,0,0,-q,c,0,0,0,0,1,0,0,opts.motion?0:-s.heave*.34+Math.sin(s.elapsed*37)*.0008*(s.rpm/7400),0,1]);gl.uniformMatrix4fv(u.vp,false,matmul(pr,model));gl.uniform1i(u.cockpit,1);gl.uniform3fv(u.eye,[0,0,0]);gl.uniform3fv(u.sun,[-.5,.7,.5]);gl.uniform1f(u.speed,Math.abs(s.speed)*3.6);gl.uniform1f(u.cockpitSteer,opts.motion?0:clamp(s.steer,-1,1)*.12);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rt);gl.uniform1i(u.mirrorReady,useMirror&&mirrorReady?1:0);gl.uniform1i(u.bikeSurface,opts.bikePBR!==false?1:0);gl.bindVertexArray(bike.vao);gl.drawArrays(gl.TRIANGLES,0,bike.n);gl.bindTexture(gl.TEXTURE_2D,null);}}
 return {draw,get stats(){return {...stats,totalWorldVertices:geometry.n,storedWorldVertices:geometry.storedVertices,worldGeometryBytes:geometry.bytes,sectors:packed.sectors.length};},obstacles:w.obs,collision,vertices:geometry.n+playerMesh.n+doorMesh.n+bike.n+third.n+parked.n+Object.values({...lootMeshes,...actorMeshes}).reduce((a,b)=>a+b.n,0),mirrorAvailable:available,shadowAvailable};
}
