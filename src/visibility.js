// Static triangle batches in a shared VBO. Bounds include every vertex, not only centroids.
export function sectorize(data, detailStart, detailEnd, size=96,detailSize=size){
 if(data.length%30)throw Error('Incomplete triangle');
 const groups=new Map(), ids=new Uint32Array(data.length/30), sectors=[];
 for(let i=0,t=0;i<data.length;i+=30,t++){
  const x=(data[i]+data[i+10]+data[i+20])/3,z=(data[i+2]+data[i+12]+data[i+22])/3;
  const detail=i>=detailStart&&i<detailEnd,cell=detail?detailSize:size,key=`${Math.floor(x/cell)},${Math.floor(z/cell)},${+detail}`;
  let g=groups.get(key);if(!g){g={id:sectors.length,detail,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],n:0,first:0};groups.set(key,g);sectors.push(g);}
  ids[t]=g.id;g.n+=3;for(let j=0;j<30;j+=10)for(let k=0;k<3;k++){const v=data[i+j+k];g.min[k]=Math.min(g.min[k],v);g.max[k]=Math.max(g.max[k],v);}
 }
 let cursor=0;for(const g of sectors){g.first=cursor;cursor+=g.n;g.write=g.first*10;}
 const packed=new Float32Array(data.length);for(let i=0,t=0;i<data.length;i+=30,t++){const g=sectors[ids[t]];for(let k=0;k<30;k++)packed[g.write+k]=data[i+k];g.write+=30;}
 for(const g of sectors)delete g.write;return {data:packed,sectors};
}
// Clip-space plane extraction (column-major projection * view).
export function frustum(vp){return [0,1,2].flatMap(axis=>[-1,1].map(sign=>[0,1,2,3].map(col=>vp[col*4+3]+sign*vp[col*4+axis])));}
export function visible(g,planes,eye,detailDistance=Infinity){
 if(g.detail){let d=0;for(const k of [0,2]){const delta=Math.max(g.min[k]-eye[k],0,eye[k]-g.max[k]);d+=delta*delta;}if(d>detailDistance*detailDistance)return false;}
 return planes.every(p=>p[0]*(p[0]>=0?g.max[0]:g.min[0])+p[1]*(p[1]>=0?g.max[1]:g.min[1])+p[2]*(p[2]>=0?g.max[2]:g.min[2])+p[3]>=-0.01);
}

// A single draw can cover adjacent visible ranges in the same VBO without
// changing their order or including any rejected triangles.
export function visibleRanges(sectors,planes,eye,detailDistance=Infinity,full=false){
 const ranges=[];let count=0,selected=0;
 for(const g of sectors){if(!full&&!visible(g,planes,eye,detailDistance))continue;count+=g.n;selected++;const last=ranges.at(-1);if(last&&last.first+last.n===g.first)last.n+=g.n;else ranges.push({first:g.first,n:g.n});}
 return {ranges,count,selected};
}
