// Two geometry levels share a skeleton and a single GPU buffer per actor kind.
export function selectActorLOD(distance,quality=1,previous){
 const limit=quality<1?22:quality>1?45:32;
 const edge=limit+(previous==='near'?3:previous==='far'?-3:0);
 return distance>edge?'far':'near';
}
export function packActorLOD(near,far){
 if(near.stride!==12||far.stride!==12||near.a.length%36||far.a.length%36||!far.a.length||far.a.length>=near.a.length)throw Error('Invalid actor LOD geometry');
 const a=new Float32Array(near.a.length+far.a.length);a.set(near.a);a.set(far.a,near.a.length);
 return {a,stride:12,levels:{near:{first:0,n:near.a.length/12},far:{first:near.a.length/12,n:far.a.length/12}}};
}
