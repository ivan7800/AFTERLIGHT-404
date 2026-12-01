// Lossless Float32 vertex deduplication scoped to each already packed sector.
// Index positions retain the original triangle order and sector draw ranges.
export function indexWorld(data,sectors){
 if(!(data instanceof Float32Array)||data.length%30)throw Error('Invalid world vertices');
 const count=data.length/10,bits=new Uint32Array(data.buffer,data.byteOffset,data.length),indices=new Uint32Array(count),storage=new Float32Array(data.length),outBits=new Uint32Array(storage.buffer);
 let cursor=0,unique=0;
 for(const sector of sectors){
  if(sector.first!==cursor||!Number.isInteger(sector.n)||sector.n<=0||sector.n%3||cursor+sector.n>count)throw Error('Invalid world sector');
  const map=new Map(),end=cursor+sector.n;
  for(;cursor<end;cursor++){
   const start=cursor*10;let key='';for(let k=0;k<10;k++)key+=bits[start+k]+',';
   let index=map.get(key);if(index===undefined){index=unique++;map.set(key,index);outBits.set(bits.subarray(start,start+10),index*10);}
   indices[cursor]=index;
  }
 }
 if(cursor!==count)throw Error('Incomplete world sectors');
 return {a:storage.slice(0,unique*10),indices};
}
