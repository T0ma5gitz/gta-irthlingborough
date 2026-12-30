import {bodyShape} from './impact-physics.mjs?v=151';
import {junctionPermission} from './traffic-junctions.mjs?v=151';
// Predict the front bumper's stopping distance and leave a clear footway.
// A pedestrian waiting in front must not start the stalled-car replan timer.
function pedestrianLimit(g,c,dt,cruise){
 const ca=Math.cos(c.a),sa=Math.sin(c.a),shape=bodyShape(c);
 let cap=cruise;
 const check=p=>{
  const dx=p.x-c.x,dy=p.y-c.y;
  if(Math.abs(dx)>230||Math.abs(dy)>230)return;
  const along=dx*ca+dy*sa;
  if(along<0||Math.abs(dy*ca-dx*sa)>shape.width/2+12)return;
  const gap=along-shape.length/2-20;
  if(gap>cruise*cruise/220+25)return;
  c.roadSpeed=Math.min(c.roadSpeed??cruise,Math.max(0,gap/Math.max(.001,dt)));
  cap=Math.min(cap,Math.sqrt(220*Math.max(0,gap)));
 };
 if(!g.riding&&!g.interior)check(g.access?.sequence?.actor||g.player);
 for(const p of g.peds||[])if(!p.hop?.lift)check(p);
 return cap;
}
import {stepTraffic,trafficRoad,lanePose,turnPose,heldAtLorry} from './traffic.mjs?v=148';
import {bodyClear,obstacleSpeed,movingSpeed,distance} from './npc-driving.mjs?v=151';
import {stepScriptedCar} from './scripted-driving.mjs?v=151';
const states=new WeakMap(),progress=['from','to','t','junction','turnDistance','roadPose'];
export function trafficDrivingState(c){const s=states.get(c),p=s?.detour?.body;return {blocked:s?.blocked,detour:!!p,reversing:!!s?.reverse,still:s?.still||0,driver:p?{x:p.x,y:p.y,a:p.a,speed:p.speed,path:p.path,scriptPath:p.scriptPath?.length,index:p.scriptIndex,retry:p.scriptRetry}:null};}
// A car brought round to another road starts with a clean slate.
export const resetTrafficDriver=c=>{c.thrown=null;states.delete(c);};
// Knocked clean off the road. It is no longer held to its lane: wherever it
// comes to rest is where it is, and from there it has to be driven back.
export function throwTraffic(g,c){
 const s=states.get(c),q=g.impacts.state(c);if(s)Object.assign(s,{detour:null,reverse:0,blocked:0,still:0});
 c.a=Math.atan2(Math.sin(c.a),Math.cos(c.a));Object.assign(q,{follow:false,ox:0,oy:0,heading:0});c.thrown={rest:0,shock:.7+Math.random()*.9,tries:0};
}
function recover(g,c,s,dt,others,cruise){
 const w=c.thrown,q=g.impacts.state(c);c.roadSpeed=0;Object.assign(q,{follow:false,ox:0,oy:0,heading:0});g.impacts.stepFree(c,dt,(body,x,y)=>g.move(body,x,y,19));
 if(c.loft||Math.hypot(q.vx,q.vy)>10||Math.abs(q.omega)>.2){w.rest=0;return;}
 // A moment to work out what just happened, and then a way back to the road.
 w.rest+=dt;if(w.rest<w.shock)return;w.rest=0;w.shock=.6;w.tries++;
 if(replan(g,c,s,others,cruise)){g.impacts.clear(c);c.pause=0;c.thrown=null;}
 // Properly stuck, and nobody about to see: back on the lane it came from.
 else if(w.tries>12&&distance(c,g.mapActor)>1500){g.impacts.clear(c);c.thrown=null;}
}
const snapshot=car=>Object.fromEntries(progress.map(k=>[k,car[k]]));
function othersFor(g,c){const bodies=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles,...(g.deckRiders||[])],t=g.story?.transporter;if(t)bodies.push({...t,a:t.angle||0,navLength:g.story.third?154:t.w,navWidth:g.story.third?54:t.h,speed:g.story.third?g.story.trail.state.truckSpeed:0});return bodies.filter(o=>o!==c&&o.visible!==false&&o.alpha!==0);}
// Two cars nose to nose at a junction used to wait for ever. The later arrival
// now backs up a car's length to let the other one through. Story missions keep
// the original behaviour.
let arrivals=0;
function standstill(c,s,dt,waiting){
 if(!s.anchor||waiting||Math.hypot(c.x-s.anchor.x,c.y-s.anchor.y)>6){s.anchor={x:c.x,y:c.y};s.still=0;}else s.still+=dt;
}
function backwardPose(c,amount){
 const copy={...c};let p;
 if(copy.turnDistance!=null&&copy.junction){copy.turnDistance-=amount;if(copy.turnDistance>=0)p=turnPose(copy.junction,copy.turnDistance);else{copy.t=1-(copy.junction.trim-copy.turnDistance)/copy.junction.incoming.length;copy.turnDistance=null;p=lanePose(copy.junction.incoming,copy.t);}}
 else{const leg=trafficRoad(c.from,c.to);copy.t=Math.max(.015,c.t-amount/leg.length);p=lanePose(leg,copy.t);}
 return {p,progress:snapshot(copy)};
}
const backOff=(c,s,amount)=>s.detour?{p:{x:c.x-Math.cos(c.a)*amount,y:c.y-Math.sin(c.a)*amount,a:c.a},progress:null}:backwardPose(c,amount);
function giveWay(g,c,s){
 const peer=g.traffic.filter(o=>o!==c&&distance(c,o)<165&&states.get(o)?.still>2.5).sort((a,b)=>distance(a,c)-distance(b,c))[0];
 if(!peer||s.reverse||states.get(peer).reverse)return;
 for(const car of [c,peer].sort((a,b)=>states.get(b).order-states.get(a).order)){
  const q=states.get(car);if(q.rest>0)continue;
  if(bodyClear(g,car,backOff(car,q,12).p,othersFor(g,car))){q.reverse=85;q.rest=4;car.pause=0;return;}
 }
}
function backUp(g,c,s,dt,others){
 if(!s.reverse)return false;
 const next=backOff(c,s,Math.min(s.reverse,25*dt)),before={x:c.x,y:c.y};
 if(bodyClear(g,c,next.p,others)){g.move(c,next.p.x-c.x,next.p.y-c.y,19);c.a=next.p.a;g.impacts.clear(c);if(next.progress)Object.assign(c,next.progress);s.reverse-=Math.max(.05,distance(before,c));c.roadSpeed=-25;}else s.reverse=0;
 if((s.rest-=dt)<=0||s.reverse<=.1){s.reverse=0;s.rest=3;s.still=0;s.blocked=0;c.roadSpeed=0;}
 return true;
}
function replan(g,c,s,others,cruise){
  const future={...c,pause:0,roadSpeed:cruise};let target=null;
  for(let i=0;i<120;i++){target=stepTraffic(future,.05,g.rng,(x,y)=>!g.worldBlocked(x,y,22));if(i%8===0&&distance(c,target)>150&&bodyClear(g,c,target,others))break;}
  if(target&&distance(c,target)>80&&bodyClear(g,c,target,others)){s.detour={progress:snapshot(future),body:{id:c.id,type:c.type,model:c.model,x:c.x,y:c.y,a:c.a,speed:0,path:[{...target}],pathIndex:0}};}
  else return false;
  return true;
}
export function driveTraffic(g,c,dt){
 let s=states.get(c);if(!s){s={blocked:0,detour:null,still:0,reverse:0,rest:0,order:arrivals++};states.set(c,s);}const others=othersFor(g,c),cruise=c.speed;
 if(c.thrown){recover(g,c,s,dt,others,cruise);return;}
 const held=heldAtLorry(c,g.deckRiders?.length?[...g.traffic,...g.deckRiders]:g.traffic,g.riding?g.actor:null);if(held)c.pause=Math.max(c.pause||0,.25);
 const walkLimit=pedestrianLimit(g,c,dt,cruise);
 if(walkLimit<cruise)s.blocked=0;
 if(!walkLimit){c.roadSpeed=0;g.impacts.stepFree(c,dt,(body,x,y)=>g.move(body,x,y,19));return;}
 if(!g.story?.active){
  if(!s.reverse)s.rest=Math.max(0,s.rest-dt);
  standstill(c,s,dt,walkLimit<cruise||held);
  if(s.still>4)giveWay(g,c,s);
  if(backUp(g,c,s,dt,others))return;
 }else s.reverse=0;
 if(s.detour){
  const p=s.detour.body;Object.assign(p,{x:c.x,y:c.y,a:c.a,speed:c.roadSpeed||0});
  if(stepScriptedCar(g,p,dt,{speed:held?0:Math.min(walkLimit,95),others,steerRate:2.7})){Object.assign(c,s.detour.progress);s.detour=null;s.blocked=0;}
  const moved=Math.hypot(p.x-c.x,p.y-c.y);Object.assign(c,{x:p.x,y:p.y,a:p.a,roadSpeed:p.speed});g.impacts.clear(c);
  // The cars it was steering around have moved on: look at the road afresh.
  if(s.detour&&!g.story?.active){const d=s.detour;d.still=moved<.02&&!held?(d.still||0)+dt:0;if(d.still>3){d.still=0;d.tries=(d.tries||0)+1;if(d.tries<3||!replan(g,c,s,others,cruise)){p.path=p.path.map(v=>({...v}));delete p.scriptPath;delete p.scriptIndex;}}}
  return;
 }
 const permission=junctionPermission(g,c,dt),allowed=obstacleSpeed({...c,speed:movingSpeed(c)},others,cruise);
 if(allowed<Math.max(8,c.roadSpeed||0)*.85)c.pause=Math.max(c.pause||0,.15);
 c.roadSpeed??=cruise;
 c.speed=permission?Math.min(cruise,walkLimit):0;
 const old=snapshot(c),before={x:c.x,y:c.y},waitingForTruck=g.story?.third&&g.story.trail.trafficWait(c),p=stepTraffic(c,dt,g.rng,(x,y)=>!g.worldBlocked(x,y,22),g.clock?.light.wet);c.speed=cruise;
 if(bodyClear(g,c,p,others)){
  // Keep the established cubic lane geometry and collision momentum. Never
  // advance hundreds of units ahead and snap a blocked body to the route.
  g.impacts.follow(c,p,dt,(body,x,y)=>g.move(body,x,y,19));s.blocked=cruise>0&&!waitingForTruck&&(distance(c,p)>35||distance(c,before)<.01)?s.blocked+dt:0;
 }else{const planned=c.junction;Object.assign(c,old);if(!old.junction&&planned?.incoming.from===c.from&&planned?.incoming.to===c.to)c.junction=planned;c.roadSpeed=Math.max(0,(c.roadSpeed||0)-145*dt);c.pause=Math.max(c.pause||0,.12);s.blocked+=dt;g.impacts.stepFree(c,dt,(body,x,y)=>g.move(body,x,y,19));}
 if(!permission||walkLimit<cruise||waitingForTruck||held)s.blocked=0;
 if(s.blocked>2.5){
  // Rejoin the same lane farther ahead by a visibly driven, collision-checked
  // route. The lane cursor moves only after the real body has arrived there.
  if(!replan(g,c,s,others,cruise))s.blocked=1.5;
 }
}
