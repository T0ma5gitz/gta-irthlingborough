import {bodyClear,sweepClear,routeSample,treeBlocked,sceneryEpoch,measuredRoute,measuredRouteJob,followRoute,chooseRecovery,stepRecovery,obstacleSpeed,movingSpeed} from './npc-driving.mjs?v=139';
import {W,SURFACES,surfaceAt,roadPoint,nodes,route as roadRoute} from './terrain.mjs?v=135';
import {navigationFences} from './npc-solids.mjs?v=135';
import {bodyShape,bodyContact} from './impact-physics.mjs?v=139';
import {ENGINE_VOICES} from './engine.mjs?v=139';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const contexts=new WeakMap(),STEP=40;
export {registerSceneryTrees as registerPursuitTrees} from './npc-driving.mjs?v=139';
export const PURSUIT_NAV={workPerFrame:96,refreshSeconds:1.2,failedBackoff:2.5,gridStep:STEP};
// Transient per-world state: no generators/heaps/caches enter saved car objects.
function context(g){
 let ctx=contexts.get(g);const t=g.story?.transporter;
 const epoch=[g.worldBlocked,sceneryEpoch(),g.track?.raised,g.story?.present,g.story?.trail?.state.gatesBroken,g.story?.trail?.state.gateOpen>=.96,g.story?.sting?.started,t&&Math.round(t.x/20),t&&Math.round(t.y/20)];
 if(!ctx||epoch.some((v,i)=>v!==ctx.epoch[i])){ctx={epoch,clearance:new Map(),connections:new Map(),surfaces:new Map(),states:new WeakMap(),jobs:[],time:NaN,work:0,queries:0,expansions:0,totalQueries:0,totalExpansions:0};contexts.set(g,ctx);}return ctx;
}
function state(ctx,c){let n=ctx.states.get(c);if(!n){n={next:0,job:null,blocked:0,targetActor:null,recovery:null,attempts:0,watch:null,taboo:[]};ctx.states.set(c,n);}return n;}
export function pursuitObstacles(g,c,target){return [...new Set([...g.vehicles,...g.bikes,...g.traffic,...g.cops,...(g.missionVehicles||[]),...(g.story?.chasing?g.story.pursuit.cars||[]:[])])].filter(o=>o!==c&&o!==target&&o.visible!==false);}
export function pursuitPoseClear(g,c,p,others=[]){return bodyClear(g,c,p,others);}
function visibleRay(g,a,b){const n=Math.max(1,Math.ceil(distance(a,b)/5));for(let i=1;i<n;i++)if(g.worldBlocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,2))return false;return true;}
function travelSpeed(ctx,g,p,cruise){const k=Math.round(p.x/20)+','+Math.round(p.y/20);if(!ctx.surfaces.has(k))ctx.surfaces.set(k,(g.surfaceAt?.(p.x,p.y)||surfaceAt(p.x,p.y)));const surface=ctx.surfaces.get(k),mph=surface==='dirt'?Infinity:SURFACES[surface]?.limitMPH??Infinity;return Math.max(20,Math.min(cruise,mph/.24));}
export function estimatedPursuitTime(g,path,cruise=210){const ctx=context(g);let time=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],count=Math.max(1,Math.ceil(distance(a,b)/40));for(let j=1;j<=count;j++)time+=distance(a,b)/count/travelSpeed(ctx,g,{x:a.x+(b.x-a.x)*(j-.5)/count,y:a.y+(b.y-a.y)*(j-.5)/count},cruise);if(i>1)time+=Math.abs(Math.atan2(Math.sin(Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(a.y-path[i-2].y,a.x-path[i-2].x)),Math.cos(Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(a.y-path[i-2].y,a.x-path[i-2].x))))*.12;}return time;}
function push(heap,n){let i=heap.length;heap.push(n);while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;}
function pop(heap){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;}
// Every cache miss and node expansion yields, bounding all pursuers together.
// Width-based corridors retain narrow entrances. A bounded full-body route
// validation below rejects corner clipping before a path becomes driveable.
// The rotated full-body sweep
// in pursuitPoseClear still owns every actual turn and movement. Cache at ten
// units so rounding cannot artificially seal a passable gap.
function* cellClear(ctx,g,x,y,obstacles){
 const ix=Math.round(x/10),iy=Math.round(y/10),key=(obstacles.clearance||31)+':'+ix+','+iy;
 if(!ctx.clearance.has(key)){yield;
  // Another pursuer can populate this shared cell while this job yields.
  if(!ctx.clearance.has(key)){ctx.queries++;ctx.totalQueries++;ctx.clearance.set(key,!g.worldBlocked(ix*10,iy*10,obstacles.clearance||31)&&!treeBlocked(ix*10,iy*10,obstacles.clearance||31));}
 }
 if(!ctx.clearance.get(key))return false;
 return !obstacles.some(o=>distance({x,y},o)<29+Math.hypot(bodyShape(o).length/2,bodyShape(o).width/2)+4);
}
function* segment(ctx,g,a,b,obstacles){
 const count=Math.max(1,Math.ceil(distance(a,b)/20));
 for(let i=0;i<=count;i++)if(!(yield* cellClear(ctx,g,a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count,obstacles)))return false;return true;
}
function* connectionClear(ctx,g,p,q,r){
 const key=[p.x,p.y,q.x,q.y,r].join(',');if(ctx.connections.has(key))return ctx.connections.get(key);
 const remember=value=>{if(ctx.connections.size>=2048)ctx.connections.delete(ctx.connections.keys().next().value);ctx.connections.set(key,value);return value;};
 const n=Math.max(1,Math.ceil(distance(p,q)/15));
 for(let i=1;i<=n;i++){yield;ctx.queries++;ctx.totalQueries++;const x=p.x+(q.x-p.x)*i/n,y=p.y+(q.y-p.y)*i/n;if(g.worldBlocked(x,y,r)||treeBlocked(x,y,r))return remember(false);}return remember(true);
}
function* freePoint(ctx,g,p,obstacles,r=22){
 const centre={x:Math.round(p.x/STEP)*STEP,y:Math.round(p.y/STEP)*STEP};
 if((yield* cellClear(ctx,g,centre.x,centre.y,obstacles))&&(yield* connectionClear(ctx,g,p,centre,r)))return centre;
 for(let ring=1;ring<=5;ring++)for(const [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[1,1],[-1,1]]){const q={x:centre.x+dx*STEP*ring,y:centre.y+dy*STEP*ring};if((yield* cellClear(ctx,g,q.x,q.y,obstacles))&&(yield* connectionClear(ctx,g,p,q,r)))return q;}return null;
}
function fenceApproaches(target){
 const approaches=[];
 for(const fence of navigationFences){
  const dx=fence.b.x-fence.a.x,dy=fence.b.y-fence.a.y,length=Math.hypot(dx,dy);if(length<300)continue;
  const tx=dx/length,ty=dy/length,nx=-ty,ny=tx,along=(target.x-fence.a.x)*tx+(target.y-fence.a.y)*ty,side=(target.x-fence.a.x)*nx+(target.y-fence.a.y)*ny;
  if(Math.abs(side)>75||along<0||along>length)continue;
  for(const [end,sign]of [[fence.a,-1],[fence.b,1]])for(const offset of [80,110,140]){const exit={x:end.x+tx*sign*offset+nx*side,y:end.y+ty*sign*offset+ny*side};approaches.push({exit,anchor:{x:exit.x-nx*Math.sign(side)*360,y:exit.y-ny*Math.sign(side)*360}});}
 }return approaches;
}
function* narrowGoalRoute(ctx,g,c,target,obstacles){
 // A vehicle-width corridor beside a fence can be narrower than a grid cell.
 // Derive entry curves from the real fence endpoints, rather than widening the
 // world or admitting a circular shortcut through its collision boundary.
 for(const {exit,anchor}of fenceApproaches(target)){
   if(!(yield* cellClear(ctx,g,anchor.x,anchor.y,obstacles)))continue;
   const curve=yield* measuredRouteJob(anchor,[exit,target],p=>pursuitPoseClear(g,c,p,obstacles),{trim:120,cornerFraction:.85});let before=anchor,valid=true;
   for(const p of curve.points.slice(1)){yield;const a=p.a??Math.atan2(p.y-before.y,p.x-before.x);if(!pursuitPoseClear(g,c,{...p,a},obstacles)){valid=false;break;}before=p;}if(!valid)continue;
   const nearby=[...nodes].sort((a,b)=>distance(a,anchor)-distance(b,anchor)).slice(0,24);
   for(const node of nearby){if(!(yield* segment(ctx,g,node,anchor,obstacles)))continue;
    const road=[c,roadPoint(c),...roadRoute(c,node),node,anchor];let clear=true;
    for(let i=1;i<road.length;i++)if(!(yield* segment(ctx,g,road[i-1],road[i],obstacles))){clear=false;break;}if(!clear)continue;
    const path=[...thinRoadPath(road).slice(1),...curve.points.slice(1)].map(p=>({x:p.x,y:p.y}));
    const checked=yield* validateCandidate(g,c,target,obstacles,{path,direct:false});if(checked)return checked;
   }
 }
 return null;
}
function* narrowStartRoute(ctx,g,c,target,obstacles){
 const approaches=fenceApproaches(c).sort((a,b)=>{
  const score=p=>distance(c,p.exit)*(Math.cos(Math.atan2(p.exit.y-c.y,p.exit.x-c.x)-c.a)<0?10:1);return score(a)-score(b);
 });
 for(const {exit,anchor}of approaches){
  if(!(yield* cellClear(ctx,g,anchor.x,anchor.y,obstacles)))continue;
  const curve=yield* measuredRouteJob(c,[exit,anchor],p=>pursuitPoseClear(g,c,p,obstacles),{trim:120,cornerFraction:.85}),prefix=curve.points.slice(1).map(p=>({x:p.x,y:p.y}));
  if(!(yield* validateCandidate(g,c,anchor,obstacles,{path:prefix,direct:false})))continue;
  const turn=Math.atan2(Math.sin(Math.atan2(prefix[0].y-c.y,prefix[0].x-c.x)-c.a),Math.cos(Math.atan2(prefix[0].y-c.y,prefix[0].x-c.x)-c.a));let aligned=true;
  for(let i=1;i<=20;i++){yield;if(!pursuitPoseClear(g,c,{...c,a:c.a+turn*i/20},obstacles)){aligned=false;break;}}if(!aligned)continue;
  const last=prefix.at(-2)||c,a=Math.atan2(anchor.y-last.y,anchor.x-last.x),rest=yield* searchRoute(ctx,g,{...c,...anchor,a},target,obstacles,false);
  if(rest)return {path:[...prefix,...rest.path],direct:false};
 }return null;
}
function* searchRoute(ctx,g,c,target,obstacles,allowNarrowStart=true){
 const directClear=yield* segment(ctx,g,c,target,obstacles),cruise=obstacles.cruise||210;
 if(directClear){
  const direct=estimatedPursuitTime(g,[c,target],cruise),roads=[c,roadPoint(c),...roadRoute(c,target),roadPoint(target),target];
  if(direct<=estimatedPursuitTime(g,roads,cruise)*1.10||distance(c,target)<160)return {path:[{x:target.x,y:target.y}],direct:true};
 }
 const start=yield* freePoint(ctx,g,c,obstacles),goal=yield* freePoint(ctx,g,target,obstacles,3);if(!start)return allowNarrowStart?yield* narrowStartRoute(ctx,g,c,target,obstacles):null;if(!goal)return yield* narrowGoalRoute(ctx,g,c,target,obstacles);
 const key=p=>p.x+','+p.y,heap=[],first={...start,g:0,f:distance(start,goal)/cruise},seen=new Map([[key(start),first]]);push(heap,first);let end=null;
 while(heap.length){
  yield;ctx.expansions++;ctx.totalExpansions++;const p=pop(heap);if(seen.get(key(p))!==p||p.closed)continue;p.closed=true;if(distance(p,goal)<1){end=p;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const q={x:p.x+dx*STEP,y:p.y+dy*STEP},k=key(q),cost=p.g+Math.hypot(dx,dy)*STEP/travelSpeed(ctx,g,q,cruise)+(p.parent?Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-Math.atan2(p.y-p.parent.y,p.x-p.parent.x)),Math.cos(Math.atan2(dy,dx)-Math.atan2(p.y-p.parent.y,p.x-p.parent.x))))*.075:0)+(obstacles.taboo?.some(z=>distance(q,z)<65)?1.5:0);
   if(q.x<-40||q.y<0||q.x>W||q.y>7200||seen.get(k)?.g<=cost)continue;
   if(!(yield* cellClear(ctx,g,q.x,q.y,obstacles)))continue;
   // Validate the edge itself. Requiring both unused orthogonal cells to be
   // clear falsely seals diagonal gaps between trunks and fence corners.
   if(!(yield* cellClear(ctx,g,(p.x+q.x)/2,(p.y+q.y)/2,obstacles)))continue;
   Object.assign(q,{g:cost,f:cost+distance(q,goal)/cruise*1.12,parent:p});seen.set(k,q);push(heap,q);
  }
 }
 if(!end)return null;
 const raw=[];while(end){raw.push({x:end.x,y:end.y});end=end.parent;}raw.reverse();const path=[];
 // Linear collinearity compression rather than quadratic all-pairs smoothing.
 for(let i=0;i<raw.length;i++){if(i&&i<raw.length-1){const a=raw[i-1],b=raw[i],z=raw[i+1];if((b.x-a.x)*(z.y-b.y)===(b.y-a.y)*(z.x-b.x))continue;}path.push(raw[i]);}
 if(yield* segment(ctx,g,path.at(-1),target,obstacles))path.push({x:target.x,y:target.y});return {path,direct:false};
}
function thinRoadPath(points){
 if(points.length<3)return points;
 const out=[points[0]],stack=[[0,points.length-1]],keep=new Set([0,points.length-1]);
 while(stack.length){const [lo,hi]=stack.pop(),a=points[lo],b=points[hi],dx=b.x-a.x,dy=b.y-a.y;let max=7,index=-1;
  for(let i=lo+1;i<hi;i++){const f=Math.max(0,Math.min(1,((points[i].x-a.x)*dx+(points[i].y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(points[i].x-a.x-dx*f,points[i].y-a.y-dy*f);if(d>max){max=d;index=i;}}
  if(index>=0){keep.add(index);stack.push([lo,index],[index,hi]);}
 }return [...keep].sort((a,b)=>a-b).map(i=>points[i]);
}
function* validateCandidate(g,c,target,obstacles,found){
 let from=c,safe=[],lastClear=c;
 for(const to of found.path){const a=Math.atan2(to.y-from.y,to.x-from.x),count=Math.max(1,Math.ceil(distance(from,to)/4));
  for(let i=1;i<=count;i++){yield;const pose={x:from.x+(to.x-from.x)*i/count,y:from.y+(to.y-from.y)*i/count,a};
   if(!pursuitPoseClear(g,c,pose,obstacles))return obstacles.approach&&distance(lastClear,target)<obstacles.approach&&visibleRay(g,lastClear,target)?{path:[...safe,{x:lastClear.x,y:lastClear.y}],direct:false}:null;
   lastClear=pose;
  }safe.push(to);from=to;
 }return found;
}
// Validate completed candidates, not every A* edge. First admit narrow, straight
// entrances with width-based clearance. If a long nose clips a corner, retry
// once with its full turning circle. Both passes share the frame work budget;
// cache keys include clearance, so the wider retry cannot reuse a narrow result.
function* search(ctx,g,c,target,obstacles){
 // A complete, straight body sweep also represents corridors narrower than a
 // coarse grid cell (for example the eastern Works boundary). A turning-circle
 // grid must not seal a lane a correctly oriented car can actually drive.
 if(distance(c,target)<220){const direct=yield* validateCandidate(g,c,target,obstacles,{path:[{x:target.x,y:target.y}],direct:true});if(direct)return direct;}
 const cruise=obstacles.cruise||210,directTime=estimatedPursuitTime(g,[c,target],cruise),roadPoints=thinRoadPath([c,roadPoint(c),...roadRoute(c,target),roadPoint(target),target]),roadTime=estimatedPursuitTime(g,roadPoints,cruise);
 if(directTime<=roadTime*1.10){
  const length=distance(c,target),fraction=Math.min(1,220/Math.max(1,length)),prefix={x:c.x+(target.x-c.x)*fraction,y:c.y+(target.y-c.y)*fraction};
  const local=yield* validateCandidate(g,c,prefix,obstacles,{path:[prefix],direct:false});if(local)yield {candidate:local};
  const direct=yield* validateCandidate(g,c,target,obstacles,{path:[{x:target.x,y:target.y}],direct:true});if(direct)return direct;
 }
 // A validated road route is useful immediately while the grid refines travel
 // time. Yielding it avoids waiting motionless for a long perimeter search.
 let seed=null;
 if(distance(c,target)>350){const raw=roadPoints;obstacles.clearance=31;let clear=true;
  for(let i=1;i<raw.length;i++)if(!(yield* segment(ctx,g,raw[i-1],raw[i],obstacles))){clear=false;break;}
  if(clear){seed=yield* validateCandidate(g,c,target,obstacles,{path:raw.slice(1),direct:false});if(seed)yield {candidate:seed};}
 }
 for(const clearance of [31,44]){obstacles.clearance=clearance;const found=yield* searchRoute(ctx,g,c,target,obstacles);if(!found)continue;
  const checked=yield* validateCandidate(g,c,target,obstacles,found);if(checked){if(seed&&estimatedPursuitTime(g,[c,...seed.path],obstacles.cruise)<estimatedPursuitTime(g,[c,...checked.path],obstacles.cruise)*1.12)return seed;return checked;}
 }
 return seed;
}
function schedule(ctx,g,c,target){
 const n=state(ctx,c);if(n.job)return;const obstacles=pursuitObstacles(g,c,target).filter(o=>!g.traffic.includes(o)&&(o===n.trafficBlocker||Math.abs(movingSpeed(o))<12)&&!o.friendly&&(!g.cops.includes(o)||o.vacant)&&!g.story?.cars?.includes(o));
 obstacles.approach=g.riding?0:43;obstacles.cruise=ENGINE_VOICES.rs3.topSpeed;obstacles.taboo=n.taboo;
 const lead=g.riding?Math.min(.4,distance(c,target)/900):0,aim={x:target.x+Math.cos(target.a||0)*movingSpeed(target)*lead,y:target.y+Math.sin(target.a||0)*movingSpeed(target)*lead},destination=visibleRay(g,target,aim)&&!g.worldBlocked(aim.x,aim.y,24)?aim:{x:target.x,y:target.y};
 n.job={c,n,actor:target,since:g.time,target:destination,iterator:drivingRouteJob(ctx,g,c,destination,obstacles)};ctx.jobs.push(n.job);
}

function remainingPath(path,c){
 if(path.length<2)return path;
 let closest={distance:Infinity,index:0};
 for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],dx=b.x-a.x,dy=b.y-a.y,f=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1))),p={x:a.x+dx*f,y:a.y+dy*f},d=distance(c,p);if(d<closest.distance)closest={distance:d,index:i};}
 return closest.distance<120?path.slice(closest.index+1):path;
}
function alignRoute(route,c){
 let best={distance:Infinity,index:0,along:0};for(let i=0;i<route.points.length-1;i++){const a=route.points[i],b=route.points[i+1],dx=b.x-a.x,dy=b.y-a.y,f=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1))),p={x:a.x+dx*f,y:a.y+dy*f},d=distance(c,p);if(d<best.distance)best={distance:d,index:i,along:a.d+distance(a,p)};}route.index=best.index;route.along=best.along;return route;
}
function* prepareFoundRoute(g,c,found,obstacles){
 if(!found)return null;
 // Road graph nodes contain cyclic links. A car owns only geometric goals;
 // Mission 5 persists complete cars, so those points must also be JSON-safe.
 const path=remainingPath(found.path,c).map(p=>({x:p.x,y:p.y,...(Number.isFinite(p.a)?{a:p.a}:{})})),from={type:c.type,x:c.x,y:c.y,a:c.a},route=yield* measuredRouteJob(from,path,p=>pursuitPoseClear(g,c,p,obstacles),{trim:70});return {...found,path,route};
}
function* drivingRouteJob(ctx,g,c,target,obstacles){
 const searchJob=search(ctx,g,{type:c.type,x:c.x,y:c.y,a:c.a},target,obstacles);
 for(;;){const r=searchJob.next();if(r.done)return yield* prepareFoundRoute(g,c,r.value,obstacles);if(r.value?.candidate)yield {candidate:yield* prepareFoundRoute(g,c,r.value.candidate,obstacles)};else yield;}
}
function adoptRoute(g,job,found,partial=false){
 const {n,c}=job,route=alignRoute(found.route,c),pose=routeSample(route,route.along),ahead=routeSample(route,route.along+70),error=Math.abs(Math.atan2(Math.sin(ahead.a-c.a),Math.cos(ahead.a-c.a)));
 // A completed asynchronous route must still join the moving car. Never turn
 // back to an old search origin, or replace an equivalent committed route.
 if(distance(c,pose)>105){n.next=.2;return false;}
 if(n.route&&c.path?.length&&!n.partial&&n.guidance?.offPath<65&&n.guidance.remaining>170){
  const sameGoal=n.goal&&distance(n.goal,job.target)<130,similar=route.length-route.along>n.guidance.remaining*.85;
  if(sameGoal&&similar||Math.abs(c.speed)>90&&error>1.7){n.next=.4;return false;}
 }
 c.path=found.path;c.navDirect=found.direct;n.goal=job.target;n.next=PURSUIT_NAV.refreshSeconds;c.navWaiting=false;n.route=route;n.source=c.path;n.watch=null;n.failures=0;n.partial=partial;n.adoptedAt=g.time;return true;
}
export function beginPursuitFrame(g,cars,target,dt){
 const ctx=context(g);if(ctx.time!==String(g.npcFrame||0)+':'+g.time){ctx.time=String(g.npcFrame||0)+':'+g.time;ctx.work=0;ctx.queries=0;ctx.expansions=0;}
 const active=new Set(cars);ctx.jobs=ctx.jobs.filter(job=>{if(active.has(job.c))return true;job.n.job=null;return false;});
 for(const c of cars){
  const actor=typeof target==='function'?target(c):target,n=state(ctx,c),changed=n.targetActor!==actor;
  // Exiting or changing transport also changes which body is an obstacle. A
  // queued search must never keep the old car excluded or its old goal alive.
  if(changed||n.job&&n.job.kind!=='pass'&&g.time-n.job.since>3.5&&distance(n.job.target,actor)>900){
   if(n.job)ctx.jobs=ctx.jobs.filter(job=>job!==n.job);
   n.job=null;n.next=0;
   if(changed){n.goal=null;c.path=[];c.navDirect=false;c.navWaiting=false;n.recovery=null;n.blocked=0;n.watch=null;n.avoid=null;n.engaging=false;n.engageCheck=0;}n.targetActor=actor;
  }
  n.next=Math.max(0,n.next-dt);n.taboo=n.taboo.filter(p=>g.time-p.at<6);if(n.recovered){n.recovered=false;n.next=0;n.route=null;c.path=[];c.navDirect=false;}
  if(!n.recovery&&!n.avoid&&!n.engaging&&!n.job&&!n.next&&(!c.path?.length||n.partial||c.navDirect||!n.goal||distance(n.goal,actor)>120))schedule(ctx,g,c,actor);
 }
 const deadline=performance.now()+1.5;
 while(ctx.jobs.length&&ctx.work<PURSUIT_NAV.workPerFrame&&performance.now()<deadline){const job=ctx.jobs.shift(),result=job.iterator.next();ctx.work++;
  if(result.done){job.n.job=null;const found=result.value;
   if(job.kind==='pass'){job.n.avoidNext=.4;if(found&&distance(found.route.points[0],job.c)<140){job.n.avoid=alignRoute(found.route,job.c);job.n.passSide=found.side;job.n.next=.4;}else job.n.next=0;}
   else if(found)adoptRoute(g,job,found);
   else{job.n.next=PURSUIT_NAV.failedBackoff;job.c.navWaiting=!job.c.path?.length;job.n.failures=(job.n.failures||0)+1;}
  }else{if(result.value?.candidate&&!job.c.path?.length)adoptRoute(g,job,result.value.candidate,true);ctx.jobs.push(job);}

 }return ctx;
}
export function pursuitNavigationStats(g){const c=context(g);return {work:c.work,queries:c.queries,expansions:c.expansions,totalQueries:c.totalQueries,totalExpansions:c.totalExpansions,pending:c.jobs.length,cached:c.clearance.size};}
export function pursuitVehicleState(g,c){const n=state(context(g),c);return {mode:n.recovery?'recover':n.engaging?'engage':n.avoid?'pass':'route',waiting:!!c.navWaiting,holding:!!n.holding,waitingTraffic:!!n.waitingTraffic,overtaking:!!n.avoid,recovering:!!n.recovery,attempts:n.attempts,next:n.next,remaining:n.guidance?.remaining,offPath:n.guidance?.offPath,routeIndex:n.route?.index,routeLength:n.route?.length,routeAlong:n.route?.along};}
function* passingRouteJob(g,c,blocker,n,target){
 const others=pursuitObstacles(g,c,target),from={type:c.type,x:c.x,y:c.y,a:c.a},ca=Math.cos(c.a),sa=Math.sin(c.a),width=bodyShape(c).width/2+bodyShape(blocker).width/2+46;
 let front=(blocker.x-c.x)*ca+(blocker.y-c.y)*sa;
 // Pass the occupied stretch, not just the first bumper. Rejoining inside the
 // next car in a queue made every otherwise-clear overtake fail validation.
 for(const o of others){const dx=o.x-c.x,dy=o.y-c.y,along=dx*ca+dy*sa,side=Math.abs(-dx*sa+dy*ca);if(along>front&&along<760&&side<105&&Math.abs(movingSpeed(o))<100)front=along;}
 const block={x:from.x+ca*front,y:from.y+sa*front};
 for(const side of [n.passSide||1,-(n.passSide||1)])for(const clearance of [230,400,580]){
  // The route can be dropped while this job waits its turn. Give up and replan.
  if(!n.route)return null;
  const rejoin=routeSample(n.route,n.route.along+front+clearance),points=[{x:from.x+ca*45-sa*width*side,y:from.y+sa*45+ca*width*side},{x:block.x+ca*105-sa*width*side,y:block.y+sa*105+ca*width*side},rejoin],route=yield* measuredRouteJob(from,points,p=>pursuitPoseClear(g,c,p,others),{trim:65});let before=from,clear=true;
  for(const p of route.points.slice(1)){const count=Math.max(1,Math.ceil(distance(before,p)/10)),a=p.a??Math.atan2(p.y-before.y,p.x-before.x);for(let i=1;i<=count;i++){yield;if(!pursuitPoseClear(g,c,{x:before.x+(p.x-before.x)*i/count,y:before.y+(p.y-before.y)*i/count,a},others)){clear=false;break;}}if(!clear)break;before=p;}
  if(clear)return {route,side};
 }return null;
}
function overtake(g,c,n,target,dt){
 if(!n.route)return null;const others=pursuitObstacles(g,c,target),ca=Math.cos(c.a),sa=Math.sin(c.a);
 // A short provisional prefix has no safe rejoin beyond a traffic queue.
 // Finish its full target route instead of endlessly passing back to its end.
 if(n.partial)return null;
 if(n.avoid){const f=followRoute(g,c,n.avoid,others);if(f.remaining>12){for(const aim of [f.aim,routeSample(n.avoid,n.avoid.along+28),routeSample(n.avoid,n.avoid.along+12)])if(sweepClear(g,c,c,aim,others)){n.guidance={...f,aim,passing:true,curveSpeed:Math.min(f.curveSpeed,150)};return aim;}}n.avoid=null;n.avoidNext=.35;n.next=0;}
 n.avoidNext=Math.max(0,(n.avoidNext||0)-dt);if(n.avoidNext||n.job?.kind==='pass')return null;
 const blocker=others.find(o=>{const dx=o.x-c.x,dy=o.y-c.y,front=dx*ca+dy*sa,side=Math.abs(-dx*sa+dy*ca);return front>0&&front<220+Math.abs(c.speed)*.9&&side<48&&movingSpeed(o)*Math.cos((o.a||0)-c.a)<Math.max(90,c.speed*.85)&&!o.navHolding;});
 n.trafficBlocker=blocker;if(!blocker)return null;n.avoidNext=.4;const ctx=context(g);
 if(n.job)ctx.jobs=ctx.jobs.filter(job=>job!==n.job);
 n.job={kind:'pass',c,n,since:g.time,actor:target,target:{x:target.x,y:target.y},iterator:passingRouteJob(g,c,blocker,n,target)};ctx.jobs.push(n.job);return null;
}
// Explicit diagnostic API only; the runtime always uses the shared scheduler.
export function planPursuit(g,c,target,others=pursuitObstacles(g,c,target)){
 const ctx=context(g),iterator=search(ctx,g,c,target,others);for(let i=0;i<300000;i++){const r=iterator.next();if(r.done){c.navDirect=!!r.value?.direct;return r.value?.path||[];}}return [];
}
function engagementGoal(g,c,target,n,dt){
 const leave=()=>{if(n.engaging){n.route=null;n.source=null;c.path=[];n.next=0;}n.engaging=false;return null;};
 if(!g.riding||target!==g.actor||c.friendly||n.recovery)return leave();
 const range=distance(c,target),bearing=Math.atan2(target.y-c.y,target.x-c.x),turn=Math.abs(Math.atan2(Math.sin(bearing-c.a),Math.cos(bearing-c.a)));
 if(range>(n.engaging?580:450)||turn>(n.engaging?2.1:1.45))return leave();
 // Traffic needs a committed passing manoeuvre before a distant ram. The
 // player's actual body is excluded from this test and remains the target.
 if(range>145&&(n.avoid||obstacleSpeed(c,pursuitObstacles(g,c,target),300,{target})<Math.min(180,Math.max(80,c.speed*.8))))return leave();
 const velocity=movingSpeed(target),lead=Math.min(.32,range/1600),a=target===g.car&&g.motion?.vehicle===g.activeVehicle?g.motion.angle:target.a||0,aim={x:target.x+Math.cos(a)*velocity*lead,y:target.y+Math.sin(a)*velocity*lead};
 n.engageCheck=Math.max(0,(n.engageCheck||0)-dt);
 if(!n.engageCheck||!n.engageAim||distance(n.engageAim,aim)>65||distance(n.engageFrom||c,c)>60){
  n.engageClear=sweepClear(g,c,c,{...aim,a:Math.atan2(aim.y-c.y,aim.x-c.x)},[],16);n.engageAim=aim;n.engageFrom={x:c.x,y:c.y};n.engageCheck=.12;
 }
 if(!n.engageClear)return leave();
 n.engaging=true;n.holding=false;c.navHolding=false;c.navWaiting=false;n.waitingTraffic=false;
 if(n.avoid){n.avoid=null;n.next=0;}
 if(n.job){const ctx=context(g);ctx.jobs=ctx.jobs.filter(job=>job!==n.job);n.job=null;}
 n.engagePath??=[{}];Object.assign(n.engagePath[0],aim);c.path=n.engagePath;c.navDirect=true;n.route=null;n.source=null;
 n.guidance={aim,remaining:range,curveSpeed:Infinity,offPath:0,engaging:true};return aim;
}
export function pursuitGoal(g,c,target,dt){
 const n=state(context(g),c);c.path??=[];
 const engagement=engagementGoal(g,c,target,n,dt);if(engagement)return engagement;
 if(!c.path.length){c.navWaiting=true;return c;}
 if(!n.route||n.source!==c.path){n.source=c.path;n.route=measuredRoute(c,c.path,p=>pursuitPoseClear(g,c,p),{trim:70});}
 const f=followRoute(g,c,n.route,[],{turnRate:2.9});n.guidance=f;c.navWaiting=false;
 // A stationary pedestrian is captured by a sustained close approach, not by
 // endlessly orbiting past the exact centre point at cruising speed.
 const close=!g.riding&&distance(c,target)<40&&visibleRay(g,c,target);
 n.holding=close&&(!n.lastTarget||distance(target,n.lastTarget)/Math.max(dt,.001)<8);n.lastTarget={x:target.x,y:target.y};c.navHolding=n.holding;
 if(f.remaining<5&&distance(c,f.final)<7&&!n.holding){c.path=[];n.route=null;n.next=Math.max(n.next,.2);}
 const passing=overtake(g,c,n,target,dt);if(passing)return passing;
 // A direct label never overrides the actual validated route. Only a nearby
 // moving goal gets a new local shortcut, after a complete short body sweep.
 if(c.navDirect&&distance(c,target)<130&&sweepClear(g,c,c,{...target,a:Math.atan2(target.y-c.y,target.x-c.x)},[],8))return {x:target.x,y:target.y};
 return f.aim;
}
export function pursuitRecovering(g,c){return !!state(context(g),c).recovery;}
export function pursuitSpeedLimit(g,c,target,cruise){
 const n=state(context(g),c);if(n.recovery)return 75;
 if(n.holding)return 0;
 let speed=Math.min(cruise,n.guidance?.curveSpeed??Infinity);
 if(!g.riding&&n.guidance)speed=Math.min(speed,Math.sqrt(Math.max(0,n.guidance.remaining-2)*600));
 const others=pursuitObstacles(g,c,target),aim=n.guidance?.aim,heading=aim?Math.atan2(aim.y-c.y,aim.x-c.x):c.a;
 // The clearance envelope follows the selected manoeuvre, not a competing
 // straight-ahead queue rule from the lane we are already leaving.
 let allowed=obstacleSpeed(n.guidance?.passing?{...c,a:heading}:c,others,speed,{target});
 n.waitingTraffic=allowed<8&&others.some(o=>o.navHolding&&distance(o,target)<45&&distance(c,o)<160);
 if(allowed<35&&!n.waitingTraffic&&aim){const a=c.a+Math.max(-.22,Math.min(.22,Math.atan2(Math.sin(heading-c.a),Math.cos(heading-c.a)))),forward={x:c.x+Math.cos(a)*38,y:c.y+Math.sin(a)*38,a};if(sweepClear(g,c,c,forward,others,8))allowed=Math.min(speed,105);}
 return allowed;
}
export function movePursuer(g,c,dt,target,slip=0){
 const n=state(context(g),c),others=pursuitObstacles(g,c,target);
 const ahead={x:c.x+Math.cos(c.a)*32,y:c.y+Math.sin(c.a)*32,a:c.a},nearPlayer=target===g.actor&&g.riding&&distance(c,target)<132,pressure=nearPlayer&&sweepClear(g,c,c,ahead,others,8);
 if(pressure){if(n.recovery)c.speed=Math.max(0,c.speed);n.recovery=null;n.blocked=0;n.watch=null;}
 if(stepRecovery(g,c,dt,n,others))return;
 if(c.navWaiting){c.speed=Math.max(0,c.speed-320*dt);if(!pursuitPoseClear(g,c,c,others))n.blocked+=dt;}
 else {
  const pose={x:c.x+Math.cos(c.a-slip)*c.speed*dt,y:c.y+Math.sin(c.a-slip)*c.speed*dt,a:c.a};
  if(pursuitPoseClear(g,c,pose,others)){const old={x:c.x,y:c.y};Object.assign(c,pose);if(distance(c,old)>.04)n.blocked=0;else if(!n.holding&&!n.waitingTraffic)n.blocked+=dt;}
  else {c.speed=Math.max(0,c.speed-400*dt);n.blocked+=dt;}
 }
 const watch=n.watch||{x:c.x,y:c.y,age:0,route:n.route,remaining:n.guidance?.remaining??Infinity};watch.age+=dt;n.watch=watch;
 if(watch.age>=2){const stalled=!pressure&&!n.holding&&!n.waitingTraffic&&distance(c,watch)<15&&Math.abs(c.speed)<25;if(stalled&&!c.navWaiting)n.blocked=Math.max(n.blocked,.7);n.watch={x:c.x,y:c.y,age:0,route:n.route,remaining:n.guidance?.remaining??Infinity};}
 if(n.blocked>.7&&!n.waitingTraffic&&!pressure){
  const forward=sweepClear(g,c,c,ahead,others,8),embedded=!pursuitPoseClear(g,c,c,others);
  // A stale/missing path is a planning problem, not a reason to reverse in an
  // open lane. Recovery is reserved for an actual body obstruction.
  if(forward&&!embedded){n.blocked=0;n.next=0;n.watch=null;return;}
  n.recovery=chooseRecovery(g,c,others,n.attempts++);n.blocked=0;n.next=n.recovery?0:Math.max(n.next,PURSUIT_NAV.failedBackoff);n.taboo.push({x:ahead.x,y:ahead.y,at:g.time});n.route=null;n.avoid=null;if(n.job){const ctx=context(g);ctx.jobs=ctx.jobs.filter(job=>job!==n.job);n.job=null;}c.path=[];c.navDirect=false;c.speed=0;
 }
}
