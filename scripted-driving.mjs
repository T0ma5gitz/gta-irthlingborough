import {bodyClear,staticBlocked,measuredRoute,routeSample,obstacleSpeed,chooseRecovery,stepRecovery} from './npc-driving.mjs?v=151';
const drivers=new WeakMap();
const planningFrames=new WeakMap();
export const SCRIPTED_NAV={workPerFrame:96,milliseconds:1};
import {bodyShape,bodyContact} from './impact-physics.mjs?v=151';
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Smooth SAT depth for recovery. The physical solver deliberately switches
// normals for deep impacts; its discontinuity is unsuitable as a search cost.
function overlapDepth(a,b,margin=6){
 if(d(a,b)>130+margin)return 0;const sa=bodyShape(a),sb=bodyShape(b),fa={x:Math.cos(a.a),y:Math.sin(a.a)},la={x:-fa.y,y:fa.x},fb={x:Math.cos(b.a),y:Math.sin(b.a)},lb={x:-fb.y,y:fb.x},dot=(a,b)=>a.x*b.x+a.y*b.y,delta={x:b.x-a.x,y:b.y-a.y};let depth=Infinity;
 for(const axis of [fa,la,fb,lb]){const extent=Math.abs(dot(fa,axis))*sa.length/2+Math.abs(dot(la,axis))*sa.width/2+Math.abs(dot(fb,axis))*sb.length/2+Math.abs(dot(lb,axis))*sb.width/2+margin-Math.abs(dot(delta,axis));if(extent<=0)return 0;depth=Math.min(depth,extent);}return depth;
}
function penetration(g,body,pose){
 const s=bodyShape(body),a=pose.a||0;let hits=0;if(!staticBlocked(g,pose.x,pose.y,Math.hypot(s.length/2,s.width/2)+3))return 0;
 for(let u=-s.length/2;u<=s.length/2+1;u+=6)for(let v=-s.width/2;v<=s.width/2+1;v+=6)if(staticBlocked(g,pose.x+Math.cos(a)*u-Math.sin(a)*v,pose.y+Math.sin(a)*u+Math.cos(a)*v,3))hits++;
 return hits;
}

export function scriptedBodyClear(g,body,pose,others=[]){return bodyClear(g,body,pose,others);}
function segment(a,b,blocked){const n=Math.max(1,Math.ceil(d(a,b)/7));for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true;}
function* planningSegment(a,b,blocked){const n=Math.max(1,Math.ceil(d(a,b)/7));for(let i=1;i<=n;i++){yield;if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;}return true;}
// Bounded A*: unlike a timeout, this finds an actual clear route. Its wider
// clearance leaves room to turn a complete car instead of only its centre.
function* connectDrivingPathJob(from,to,blocked,{step=24,budget=10000,rangeX=2600,rangeY=3200}={}){
 const test=blocked,memo=new Map();blocked=(x,y)=>{const k=Math.round(x*16)+','+Math.round(y*16);if(!memo.has(k))memo.set(k,test(x,y));return memo.get(k);};
 if(yield* planningSegment(from,to,blocked))return [{x:to.x,y:to.y}];
 const key=p=>Math.round((p.x-from.x)/step)+','+Math.round((p.y-from.y)/step),start={x:from.x,y:from.y,g:0,f:d(from,to)},open=[start],seen=new Map([[key(start),start]]);let end=null;
 const push=q=>{open.push(q);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p].f<=q.f)break;open[i]=open[p];i=p;}open[i]=q;};
 const pop=()=>{const first=open[0],last=open.pop();if(open.length){let i=0;while(i*2+1<open.length){let child=i*2+1;if(child+1<open.length&&open[child+1].f<open[child].f)child++;if(open[child].f>=last.f)break;open[i]=open[child];i=child;}open[i]=last;}return first;};
 for(let n=0;n<budget&&open.length;n++){
  yield;const p=pop();if(seen.get(key(p))!==p)continue;if(d(p,to)<step*2&&(yield* planningSegment(p,to,blocked))){end=p;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const q={x:p.x+dx*step,y:p.y+dy*step},k=key(q),cost=p.g+Math.hypot(dx,dy)*step;
   if(Math.abs(q.x-from.x)>rangeX||Math.abs(q.y-from.y)>rangeY||seen.get(k)?.g<=cost||!(yield* planningSegment(p,q,blocked)))continue;
   Object.assign(q,{g:cost,f:cost+d(q,to),parent:p});seen.set(k,q);push(q);
  }
 }
 if(!end)return null;const raw=[to];while(end){raw.unshift({x:end.x,y:end.y});end=end.parent;}raw.unshift(from);
 const out=[];for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!(yield* planningSegment(raw[i],raw[j],blocked)))j--;out.push({x:raw[j].x,y:raw[j].y});i=j;}return out;
}
function finishJob(job){for(let i=0;i<1000000;i++){const result=job.next();if(result.done)return result.value;}return null;}
// Synchronous APIs are retained for diagnostic callers; runtime planning yields.
export function connectDrivingPath(from,to,blocked,options){return finishJob(connectDrivingPathJob(from,to,blocked,options));}
function* preparePathJob(g,c,others=[],approachOccupied=false){
 const shape=bodyShape(c),radius=shape.width/2+6;
 const blocked=(x,y)=>staticBlocked(g,x,y,radius)||others.some(o=>o!==c&&o.visible!==false&&d({x,y},o)<radius+Math.hypot(bodyShape(o).length/2,bodyShape(o).width/2)+5);
 const out=[];let from={x:c.x,y:c.y},prepared=0,seedAt=450;
 if(blocked(from.x,from.y)){
  let exit=null;
  // A safe rotated body can be beside a tree even when its turning circle is
  // blocked. Search all directions, not just a mutually blocked nose/tail.
  for(const radius of [55,80,115,160,220]){for(const turn of [0,Math.PI/2,-Math.PI/2,Math.PI,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]){
   const a=c.a+turn,q={x:c.x+Math.cos(a)*radius,y:c.y+Math.sin(a)*radius};
   if(!blocked(q.x,q.y)&&(yield* planningSegment(c,q,(x,y)=>!scriptedBodyClear(g,c,{x,y,a:c.a},others)))){exit=q;break;}
  }if(exit)break;}
  if(!exit)return false;out.push(exit);from=exit;
 }
 for(let gi=c.pathIndex||0;gi<c.path.length;gi++){
  const goal={...c.path[gi]},oldLength=out.length;if(gi<c.path.length-1)delete goal.a;
  // An occupied exact parking pose cannot be reached by searching more nodes.
  // Let the yielding vehicle clear it before spending a pathfinding budget.
  if(Number.isFinite(goal.a)&&!scriptedBodyClear(g,c,goal,others)){if(approachOccupied&&out.length)yield {candidate:out.map(p=>({...p}))};return false;}
  let lead=goal;
  if(Number.isFinite(goal.a)&&Math.abs(angle(Math.atan2(goal.y-from.y,goal.x-from.x),goal.a))>.25){
   for(const length of [125,100,75,50]){const p={x:goal.x-Math.cos(goal.a)*length,y:goal.y-Math.sin(goal.a)*length};
    if(!blocked(p.x,p.y)&&(yield* planningSegment(p,goal,(x,y)=>!scriptedBodyClear(g,c,{x,y,a:goal.a},others)))){lead=p;break;}
   }
  }
  // A temporarily occupied later waypoint must not discard the clear approach
  // already planned. Move along that prefix so local traffic can yield, then
  // retry the remaining goals. Never exhaust A* on a blocked destination.
  if(approachOccupied&&blocked(lead.x,lead.y)){if(out.length)yield {candidate:out.map(p=>({...p}))};return null;}
  const path=yield* connectDrivingPathJob(from,lead,blocked);if(!path){if(approachOccupied&&out.length)yield {candidate:out.map(p=>({...p}))};return null;}out.push(...path);
  if(lead!==goal)out.push({...goal});else if(Number.isFinite(goal.a))Object.assign(out.at(-1),{a:goal.a});out.at(-1).missionIndex=gi;from=goal;
  for(let j=oldLength;j<out.length;j++)prepared+=d(j?out[j-1]:c,out[j]);
  if(prepared>=seedAt&&gi<c.path.length-1){yield {candidate:out.map(p=>({...p}))};seedAt*=2;}
 }
 return out;
}
function acceptPath(c,path){if(!path?.length)return false;c.scriptPath=path;c.scriptIndex=0;c.scriptVersion=3;c.scriptStuck=0;return true;}
export function prepareScriptedPath(g,c,others=[]){return acceptPath(c,finishJob(preparePathJob(g,c,others)));}
function planningFrame(g){let budget=planningFrames.get(g);const frame=g.npcFrame??g.time;
 if(!budget||frame===undefined||budget.frame!==frame){budget={frame,work:0,deadline:performance.now()+SCRIPTED_NAV.milliseconds};planningFrames.set(g,budget);}return budget;
}
export function scriptedNavigationStats(g){const p=planningFrames.get(g);return {work:p?.work||0};}

export function stepScriptedCar(g,c,dt,{speed=220,others=[],loop=false,drift=false,steerRate=null,approachOccupied=false}={}){
 let state=drivers.get(c);if(!state){state={recovery:null,recovered:false,attempts:0};drivers.set(c,state);delete c.scriptPath;c.scriptRetry=0;}
 if(state.goals!==c.path){state.goals=c.path;state.plan=null;state.route=null;state.watch=null;state.recovery=null;}
 if(stepRecovery(g,c,dt,state,others))return false;
 if(state.recovered){state.recovered=false;delete c.scriptPath;c.scriptRetry=0;state.route=null;}
 if(c.scriptArrived){c.speed=0;g.impacts.clear(c);return true;}
 // Old saves can contain the very entanglement being repaired. Ease the body
 // out of existing penetration before planning; never jump it to its goal.
 const cost=p=>penetration(g,c,p)*30+others.reduce((sum,o)=>{if(o===c||o.visible===false)return sum;const depth=overlapDepth({...c,...p},o);return sum+depth*depth;},0),trapped=cost(c);
 if(trapped>.01){let best=c.releaseGoal?{...c.releaseGoal,a:c.a}:null;
  if(best&&(!segment(c,best,(x,y)=>cost({x,y,a:c.a})>trapped+.01)||cost(best)>=trapped))best=null;
  if(!best)for(const radius of [8,16,32,48,72,100]){for(let i=0;i<24;i++){const a=i*Math.PI/12,q={x:c.x+Math.cos(a)*radius,y:c.y+Math.sin(a)*radius,a:c.a},score=cost(q);if(score<trapped-1e-8&&(!best||score<best.score)&&segment(c,q,(x,y)=>cost({x,y,a:c.a})>trapped+.01))best={...q,score};}if(best)break;}
  if(best){const length=d(c,best),amount=Math.min(length,90*dt);if(length>.001){c.x+=(best.x-c.x)*amount/length;c.y+=(best.y-c.y)*amount/length;}c.releaseGoal=best;delete c.scriptPath;state.plan=null;state.route=null;c.scriptRetry=0;g.impacts.clear(c);}c.speed=0;return false;
 }
 delete c.releaseGoal;
 if(speed<=0&&Math.abs(c.speed)<1){c.speed=0;return false;}
 if(!c.scriptPath&&!state.plan){
  if(c.scriptRetry>0){c.scriptRetry-=dt;c.speed=0;return false;}
  state.origin={x:c.x,y:c.y,a:c.a};state.plan=preparePathJob(g,c,others,approachOccupied);state.completePlan=false;
 }
 if(state.plan){
  const budget=planningFrame(g);let result,candidate;
  while(budget.work<SCRIPTED_NAV.workPerFrame&&performance.now()<budget.deadline){result=state.plan.next();budget.work++;if(result.value?.candidate)candidate=result.value.candidate;if(result.done)break;}
  if(result?.done){state.plan=null;state.completePlan=!!result.value;if(result.value)candidate=result.value;}
  if(candidate){const along=state.route?.along||0,index=state.route?.index||0;acceptPath(c,candidate);state.source=candidate;state.route=measuredRoute(state.origin,candidate,p=>scriptedBodyClear(g,c,p,others),{trim:drift?95:75});state.route.along=Math.min(along,state.route.length);state.route.index=Math.min(index,state.route.points.length-2);}
  if(!c.scriptPath){c.speed=0;if(!result?.done)return false;state.recovery=chooseRecovery(g,c,others,state.attempts++);c.scriptRetry=state.recovery?0:1;if(state.recovery)stepRecovery(g,c,dt,state,others);return false;}
 }
 const path=c.scriptPath;if(!path?.length){c.speed=0;return false;}
 if(!state.route||state.source!==path){state.source=path;state.route=measuredRoute(c,path,p=>scriptedBodyClear(g,c,p,others),{trim:drift?95:75});}
 const turnRate=steerRate??(drift?3.65:3.1),r=state.route,here=routeSample(r,r.along),ahead=routeSample(r,r.along+Math.max(35,Math.abs(c.speed)*.3)),bend=Math.abs(angle(ahead.a,here.a)),f={remaining:Math.max(0,r.length-r.along),final:r.points.at(-1),curveSpeed:bend>.04?Math.max(38,turnRate*Math.max(30,Math.abs(c.speed)*.3)/(bend*1.5)):Infinity},goal=f.final;
 r.index=here.index;
 c.scriptIndex=state.route.index;for(let i=0;i<=state.route.index;i++)if(Number.isFinite(state.route.points[i].missionIndex))c.pathIndex=Math.max(c.pathIndex||0,state.route.points[i].missionIndex+1);
 const finalDistance=d(c,goal);
 if(loop&&state.completePlan&&f.remaining<Math.max(12,Math.abs(c.speed)*dt*2)){c.pathIndex=c.loopStart||0;delete c.scriptPath;state.route=null;return false;}
 if(!loop&&finalDistance<3.5){
  if(!state.completePlan){c.speed=0;if(!state.plan){delete c.scriptPath;state.route=null;c.scriptRetry=.3;}return false;}
  c.speed=0;if(Number.isFinite(goal.a)){const nextA=c.a+clamp(angle(goal.a,c.a),-turnRate*dt,turnRate*dt);if(scriptedBodyClear(g,c,{...c,a:nextA},others)){c.a=nextA;c.scriptStuck=0;}else c.scriptStuck=(c.scriptStuck||0)+dt;if(c.scriptStuck>.3){state.recovery=chooseRecovery(g,c,others,state.attempts++);state.plan=null;state.route=null;delete c.scriptPath;c.scriptStuck=0;}if(Math.abs(angle(goal.a,c.a))>.055)return false;}
  const exact={x:goal.x,y:goal.y,a:goal.a??c.a};if(!scriptedBodyClear(g,c,exact,others))return false;Object.assign(c,exact);c.speed=0;c.scriptArrived=true;g.impacts.clear(c);return true;
 }
 if(d(c,here)>8){delete c.scriptPath;state.route=null;state.plan=null;c.scriptRetry=0;c.speed=0;return false;}
 const arrival=loop&&state.completePlan?Infinity:Math.sqrt(Math.max(0,f.remaining-.2)*600),desired=obstacleSpeed(c,others,Math.min(speed,f.curveSpeed,arrival));
 let pace=Math.max(0,c.speed)+clamp(desired-Math.max(0,c.speed),-520*dt,290*dt),amount=Math.min(f.remaining,pace*dt),next=routeSample(r,r.along+amount),diff=angle(next.a,c.a);
 if(Math.abs(diff)>turnRate*dt+.001){
  if(here.curved||next.curved){amount*=Math.min(1,turnRate*dt/Math.abs(diff));next=routeSample(r,r.along+amount);diff=angle(next.a,c.a);}
  if(Math.abs(diff)>turnRate*dt+.001){next={x:c.x,y:c.y,a:c.a+clamp(diff,-turnRate*dt,turnRate*dt)};amount=0;pace=0;}
 }
 if(scriptedBodyClear(g,c,next,others)){Object.assign(c,{x:next.x,y:next.y,a:next.a});r.along+=amount;c.speed=amount?amount/dt:0;g.impacts.clear(c);c.scriptStuck=0;}else{c.speed=Math.max(0,c.speed-520*dt);c.scriptStuck=(c.scriptStuck||0)+dt;}
 const watch=state.watch||{x:c.x,y:c.y,age:0};watch.age+=dt;state.watch=watch;
 if(watch.age>2){if(speed>0&&d(c,watch)<10)c.scriptStuck=Math.max(c.scriptStuck||0,.8);state.watch={x:c.x,y:c.y,age:0};}
 if(c.scriptStuck>.7){state.recovery=chooseRecovery(g,c,others,state.attempts++);delete c.scriptPath;state.route=null;state.plan=null;c.scriptStuck=0;c.scriptRetry=state.recovery?0:.5;}
 return false;
}
