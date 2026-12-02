// Bounded deterministic local A* for pedestrian NPCs; units are metres.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function clearSegment(a,b,blocked){
 const steps=Math.max(1,Math.ceil(distance(a,b)/.20));
 for(let i=1;i<=steps;i++){const t=i/steps;if(blocked(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;}return true;
}
export function planLocalPath(start,goal,blocked){
 if(distance(start,goal)>32||blocked(...goal))return null;
 if(clearSegment(start,goal,blocked))return [goal];
 const cell=.75,pad=7,minX=Math.min(start[0],goal[0])-pad,minZ=Math.min(start[1],goal[1])-pad;
 const nx=Math.ceil((Math.abs(start[0]-goal[0])+2*pad)/cell)+1,nz=Math.ceil((Math.abs(start[1]-goal[1])+2*pad)/cell)+1;
 const point=(x,z)=>[minX+x*cell,minZ+z*cell],key=(x,z)=>z*nx+x;
 const nearest=p=>[Math.round((p[0]-minX)/cell),Math.round((p[1]-minZ)/cell)];
 const [sx,sz]=nearest(start),open=[],cost=new Map(),parent=new Map(),closed=new Set();
 // Seed only nodes reachable from the exact start; no teleport to grid.
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=sx+dx,z=sz+dz,p=point(x,z);if(x<0||x>=nx||z<0||z>=nz||!clearSegment(start,p,blocked))continue;const k=key(x,z),g=distance(start,p);cost.set(k,g);parent.set(k,null);open.push({x,z,k,g,f:g+distance(p,goal)});}
 let expanded=0;
 while(open.length&&expanded<1600){open.sort((a,b)=>b.f-a.f||b.k-a.k);const n=open.pop();if(closed.has(n.k)||n.g!==cost.get(n.k))continue;closed.add(n.k);expanded++;const p=point(n.x,n.z);
  if(distance(p,goal)<1.6&&clearSegment(p,goal,blocked)){const path=[goal];let k=n.k;while(k!==null){path.push(point(k%nx,Math.floor(k/nx)));k=parent.get(k);}path.reverse();const result=[];let from=start,i=0;while(i<path.length){let j=path.length-1;while(j>i&&!clearSegment(from,path[j],blocked))j--;result.push(path[j]);from=path[j];i=j+1;}return result;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=n.x+dx,z=n.z+dz;if(x<0||x>=nx||z<0||z>=nz)continue;const k=key(x,z),q=point(x,z),g=n.g+Math.hypot(dx,dz)*cell;if(closed.has(k)||g>=(cost.get(k)??Infinity)||!clearSegment(p,q,blocked))continue;cost.set(k,g);parent.set(k,n.k);open.push({x,z,k,g,f:g+distance(q,goal)});}
 }return null;
}
export function npcRoutine(id,weather){
 if(id==='ines')return weather.rain>.55?{mode:'shelter',anchor:0,speed:.95}:weather.night>.7?{mode:'rest',anchor:0,speed:.75}:{mode:'patrol',anchor:null,speed:.85};
 return weather.night>.7?{mode:'watch',anchor:2,speed:.65}:weather.rain>.55?{mode:'shelter',anchor:1,speed:.75}:{mode:'patrol',anchor:null,speed:.85};
}
const plans=new WeakMap();
export function nextWaypoint(actor,goal,blocked,dt){
 let plan=plans.get(actor);const key=goal.join(',');if(!plan||plan.key!==key){plan={key,wait:0,path:[]};plans.set(actor,plan);}plan.wait=Math.max(0,plan.wait-dt);
 const start=[actor.x,actor.z];while(plan.path.length&&distance(start,plan.path[0])<.20)plan.path.shift();
 if(plan.path.length&&!clearSegment(start,plan.path[0],blocked))plan.path=[];
 if(!plan.path.length&&plan.wait===0){plan.path=planLocalPath(start,goal,blocked)||[];plan.wait=plan.path.length?.35:1;}
 return plan.path[0]||null;
}
