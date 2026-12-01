// Static triangle batches in a shared VBO. Bounds include every vertex, not only centroids.
export function sectorize(data, detailStart, detailEnd, size=96,detailSize=size,lodRanges=[]){
 if(data.length%30)throw Error('Incomplete triangle');
 const groups=new Map(), ids=new Uint32Array(data.length/30), sectors=[];
 let ri=0;
 for(let i=0;i<lodRanges.length;i++){const r=lodRanges[i];if(r.start%30||r.end%30||r.start<0||r.end>data.length||r.start>=r.end||(i&&r.start<lodRanges[i-1].end)||!['near','far'].includes(r.level)||!Number.isFinite(r.x)||!Number.isFinite(r.z))throw Error('Invalid world LOD range');}
 for(let i=0,t=0;i<data.length;i+=30,t++){
  const x=(data[i]+data[i+10]+data[i+20])/3,z=(data[i+2]+data[i+12]+data[i+22])/3;
  while(ri<lodRanges.length&&lodRanges[ri].end<=i)ri++;
  const r=lodRanges[ri],lod=r&&i>=r.start?r:null;
  const detail=i>=detailStart&&i<detailEnd,cell=lod?64:detail?detailSize:size,cx=Math.floor((lod?lod.x:x)/cell),cz=Math.floor((lod?lod.z:z)/cell),key=`${cx},${cz},${+detail},${lod?.level||'base'}`;
  let g=groups.get(key);if(!g){g={id:sectors.length,detail,...(lod?{lod:lod.level,cell:[cx*cell,cz*cell,cell]}:{}),min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],n:0,first:0};groups.set(key,g);sectors.push(g);}
  ids[t]=g.id;g.n+=3;for(let j=0;j<30;j+=10)for(let k=0;k<3;k++){const v=data[i+j+k];g.min[k]=Math.min(g.min[k],v);g.max[k]=Math.max(g.max[k],v);}
 }
 // Group LOD alternatives by level and spatial row; keep source IDs for packing.
 const ordered=lodRanges.length?[...sectors.filter(g=>!g.lod),...sectors.filter(g=>g.lod==='near').sort((a,b)=>a.cell[1]-b.cell[1]||a.cell[0]-b.cell[0]),...sectors.filter(g=>g.lod==='far').sort((a,b)=>a.cell[1]-b.cell[1]||a.cell[0]-b.cell[0])]:sectors;
 let cursor=0;for(const g of ordered){g.first=cursor;cursor+=g.n;g.write=g.first*10;}
 const packed=new Float32Array(data.length);for(let i=0,t=0;i<data.length;i+=30,t++){const g=sectors[ids[t]];for(let k=0;k<30;k++)packed[g.write+k]=data[i+k];g.write+=30;}
 for(const g of sectors)delete g.write;return {data:packed,sectors:ordered};
}
// Clip-space plane extraction (column-major projection * view).
export function frustum(vp){return [0,1,2].flatMap(axis=>[-1,1].map(sign=>[0,1,2,3].map(col=>vp[col*4+3]+sign*vp[col*4+axis])));}
export function visible(g,planes,eye,detailDistance=Infinity){
 if(g.detail){let d=0;for(const k of [0,2]){const delta=Math.max(g.min[k]-eye[k],0,eye[k]-g.max[k]);d+=delta*delta;}if(d>detailDistance*detailDistance)return false;}
 return planes.every(p=>p[0]*(p[0]>=0?g.max[0]:g.min[0])+p[1]*(p[1]>=0?g.max[1]:g.min[1])+p[2]*(p[2]>=0?g.max[2]:g.min[2])+p[3]>=-0.01);
}

// A single draw can cover adjacent visible ranges in the same VBO without
// changing their order or including any rejected triangles.
export function visibleRanges(sectors,planes,eye,detailDistance=Infinity,full=false,lodOptions={}){
 const ranges=[];let count=0,selected=0;
 for(const g of sectors){if(g.lod){const [x,z,size]=g.cell,[ex,,ez]=lodOptions.origin||eye,d=Math.hypot(Math.max(x-ex,0,ex-x-size),Math.max(z-ez,0,ez-z-size)),near=full||d<=(lodOptions.distance??Infinity);if((g.lod==='near')!==near)continue;}if(!full&&!visible(g,planes,eye,detailDistance))continue;count+=g.n;selected++;const last=ranges.at(-1);if(last&&last.first+last.n===g.first)last.n+=g.n;else ranges.push({first:g.first,n:g.n});}
 return {ranges,count,selected};
}
