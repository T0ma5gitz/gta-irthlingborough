import {bodyShape} from './impact-physics.mjs?v=96';
import {junctionPermission} from './traffic-junctions.mjs?v=96';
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
import {stepTraffic} from './traffic.mjs?v=94';
import {bodyClear,obstacleSpeed,movingSpeed,distance} from './npc-driving.mjs?v=96';
import {stepScriptedCar} from './scripted-driving.mjs?v=96';
const states=new WeakMap(),progress=['from','to','t','junction','turnDistance','roadPose'];
export function trafficDrivingState(c){const s=states.get(c),p=s?.detour?.body;return {blocked:s?.blocked,detour:!!p,driver:p?{x:p.x,y:p.y,a:p.a,speed:p.speed,path:p.path,scriptPath:p.scriptPath?.length,index:p.scriptIndex,retry:p.scriptRetry}:null};}
const snapshot=car=>Object.fromEntries(progress.map(k=>[k,car[k]]));
function othersFor(g,c){const bodies=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles],t=g.story?.transporter;if(t)bodies.push({...t,a:t.angle||0,navLength:g.story.third?154:t.w,navWidth:g.story.third?54:t.h,speed:g.story.third?g.story.trail.state.truckSpeed:0});return bodies.filter(o=>o!==c&&o.visible!==false&&o.alpha!==0);}
export function driveTraffic(g,c,dt){
 let s=states.get(c);if(!s){s={blocked:0,detour:null};states.set(c,s);}const others=othersFor(g,c),cruise=c.speed;
 const walkLimit=pedestrianLimit(g,c,dt,cruise);
 if(walkLimit<cruise)s.blocked=0;
 if(!walkLimit){c.roadSpeed=0;g.impacts.stepFree(c,dt,(body,x,y)=>g.move(body,x,y,19));return;}
 if(s.detour){
  const p=s.detour.body;Object.assign(p,{x:c.x,y:c.y,a:c.a,speed:c.roadSpeed||0});
  if(stepScriptedCar(g,p,dt,{speed:Math.min(walkLimit,95),others,steerRate:2.7})){Object.assign(c,s.detour.progress);s.detour=null;s.blocked=0;}
  Object.assign(c,{x:p.x,y:p.y,a:p.a,roadSpeed:p.speed});g.impacts.clear(c);return;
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
 if(!permission||walkLimit<cruise||waitingForTruck)s.blocked=0;
 if(s.blocked>2.5){
  // Rejoin the same lane farther ahead by a visibly driven, collision-checked
  // route. The lane cursor moves only after the real body has arrived there.
  const future={...c,pause:0,roadSpeed:cruise};let target=null;
  for(let i=0;i<120;i++){target=stepTraffic(future,.05,g.rng,(x,y)=>!g.worldBlocked(x,y,22));if(i%8===0&&distance(c,target)>150&&bodyClear(g,c,target,others))break;}
  if(target&&distance(c,target)>80&&bodyClear(g,c,target,others)){s.detour={progress:snapshot(future),body:{id:c.id,type:c.type,model:c.model,x:c.x,y:c.y,a:c.a,speed:0,path:[{...target}],pathIndex:0}};}
  else s.blocked=1.5;
 }
}
