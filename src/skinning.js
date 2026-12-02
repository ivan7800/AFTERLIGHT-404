// Linear blend skinning for the original actor rigs. The input mesh uses local
// joint coordinates. A straight rest skeleton converts it to model space.
import {profiles,BONE_COUNT,boneMatrix} from './rig.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function bindSkeleton(kind){
 const human=kind==='ines'||kind==='tomas',p=profiles[human?'human':kind],deer=kind==='deer';
 const rest=Array.from({length:BONE_COUNT},()=>boneMatrix());
 for(let i=0;i<(human?2:4);i++){
  const x=(i%2?1:-1)*p.side,z=human?0:i<2?p.front:p.rear;
  rest[1+i*2]=boneMatrix(x,p.hip,z);rest[2+i*2]=boneMatrix(x,p.hip-p.upper,z);rest[11+i]=boneMatrix(x,p.hip-p.upper-p.lower,z);
 }
 if(human){for(let i=0;i<2;i++){const x=(i?1:-1)*.215;rest[5+i*2]=boneMatrix(x,1.43,0);rest[6+i*2]=boneMatrix(x,1.13,0);}rest[9]=boneMatrix(0,1.52,.005);}
 else{rest[9]=boneMatrix(0,deer?1.19:kind==='hare'?.32:.43,deer?.43:kind==='hare'?.19:.28);rest[10]=boneMatrix(0,deer?.99:kind==='hare'?.30:.39,deer?-.52:kind==='hare'?-.24:-.39);}
 return rest;
}
// Rest matrices contain translation only: pose * inverseBind, column-major.
export function skinMatrices(pose,rest){return pose.map((p,i)=>{const a=new Float32Array(p),b=rest[i];for(let j=0;j<3;j++)a[12+j]=p[12+j]-p[j]*b[12]-p[4+j]*b[13]-p[8+j]*b[14];return a;});}
// Each continuous limb is generated in upper-joint coordinates. At the bend,
// the same weight is assigned to coincident vertices regardless of triangle.
// Accessories remain rigid, preserving boots, facial features and equipment.
export function skinMesh(kind,mesh){
 const human=kind==='ines'||kind==='tomas',p=profiles[human?'human':kind],rest=bindSkeleton(kind),out=new Float32Array(mesh.a.length/10*12);
 for(let i=0,j=0;i<mesh.a.length;i+=10,j+=12){
  const bone=mesh.a[i+9]-50;if(!Number.isInteger(bone)||bone<0||bone>=BONE_COUNT)throw Error('Invalid actor bone');
  const y=mesh.a[i+1],b=rest[bone];let other=bone,w=0;
  if(bone>=1&&bone<=7&&bone%2===1){const arm=human&&bone>=5,L=arm?.30:p.upper,band=arm?.09:p.upper*.24;other=bone+1;w=smooth((-y-L+band)/(2*band));}
  for(let k=0;k<10;k++)out[j+k]=mesh.a[i+k];for(let k=0;k<3;k++)out[j+k]+=b[12+k];out[j+10]=other;out[j+11]=w;
 }
 return {a:out,stride:12};
}
export function deformVertex(v,matrices){const bone=v[9]-50,b=matrices[bone],c=matrices[v[10]],w=v[11],apply=(m,k,point)=>m[k]*v[point]+m[4+k]*v[point+1]+m[8+k]*v[point+2]+(point===0?m[12+k]:0);const pos=[0,1,2].map(k=>apply(b,k,0)*(1-w)+apply(c,k,0)*w),n=[0,1,2].map(k=>apply(b,k,3)*(1-w)+apply(c,k,3)*w),len=Math.hypot(...n)||1;return {pos,normal:n.map(x=>x/len)};}
