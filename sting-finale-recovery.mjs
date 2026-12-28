// Mission 5's post-boss choreography only. No timers survive a stage change.
import {scriptedBodyClear} from './scripted-driving.mjs?v=112';
import {bodyContact,bodyShape} from './impact-physics.mjs?v=112';
import {STING_STOP,STING_REVEAL_PARK,STING_POLICE_FINAL,STING_LAUNCH} from './sting-plan.mjs?v=71';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const reserved=[STING_STOP,STING_REVEAL_PARK,...STING_POLICE_FINAL,STING_LAUNCH];
const vehicles=(g,m)=>[...new Set([...g.vehicles,...g.bikes,...g.traffic,...g.cops,...m.vehicles])].filter(c=>c.visible!==false);
const people=(g,m)=>[...(!g.inCar?[g.player]:[]),...(!m.state.seated?m.state.brothers:[]),...m.state.actors.filter(p=>p.visible!==false)];
function covers(c,p){const s=bodyShape(c),dx=p.x-c.x,dy=p.y-c.y;return Math.abs(dx*Math.cos(c.a)+dy*Math.sin(c.a))<s.length/2+16&&Math.abs(-dx*Math.sin(c.a)+dy*Math.cos(c.a))<s.width/2+16;}
function clear(g,m,c,pose,others){return scriptedBodyClear(g,c,pose,others)&&!people(g,m).some(p=>covers({...c,...pose},p));}

// Prefer the exact established formation. Plan all obstruction moves before
// committing any of them; never force a body into scenery or another actor.
function correction(g,m,c,goal,reset){
 const all=vehicles(g,m),others=all.filter(v=>v!==c);
 const candidates=[goal];for(const radius of [16,32,48])for(let i=0;i<8;i++)candidates.push({x:goal.x+Math.cos(i*Math.PI/4)*radius,y:goal.y+Math.sin(i*Math.PI/4)*radius,a:goal.a});
 for(const pose of candidates){
  if(!clear(g,m,c,pose,[]))continue;
  const plans=new Map([[c,pose]]),obstructions=others.filter(v=>bodyContact({...c,...pose},v,8));let valid=true;
  for(const v of obstructions){
   let parking=null;
   for(const radius of [100,150,220,320,440]){
    for(let i=0;i<16;i++){
     const a=Math.atan2(v.y-goal.y,v.x-goal.x)+i*Math.PI/8,p={x:v.x+Math.cos(a)*radius,y:v.y+Math.sin(a)*radius,a:v.a};
     const occupied=all.filter(o=>o!==v).map(o=>plans.has(o)?{...o,...plans.get(o)}:o);
     if(reserved.some(q=>distance(p,q)<100)||!clear(g,m,v,p,occupied))continue;parking=p;break;
    }if(parking)break;
   }
   if(!parking){valid=false;break;}plans.set(v,parking);
  }
  if(!valid||!clear(g,m,c,pose,others.map(v=>plans.has(v)?{...v,...plans.get(v)}:v)))continue;
  for(const [v,p]of plans){
   const route=v.path?.slice(Math.min(v.pathIndex||0,Math.max(0,v.path.length-1)));
   Object.assign(v,p,{speed:0});g.impacts.clear(v);
   reset(v,v===c?[pose]:route?.length?route:[p]);
   if(v===c)v.scriptArrived=true;
   if(v===g.rs3&&g.inCar)Object.assign(g.player,{x:v.x,y:v.y,a:v.a});
  }
  return true;
 }
 return false;
}

export class StingFinaleRecovery {
 constructor(){this.watches=new Map();this.correctedFrame=-1;}
 watch(body,goal,dt,speed){
  let w=this.watches.get(body);if(!w){w={age:0,idle:0,best:distance(body,goal),limit:Math.max(20,distance(body,goal)/speed*3+12),replanned:false};this.watches.set(body,w);}
  w.age+=dt;const d=distance(body,goal);if(d<w.best-8){w.best=d;w.idle=0;}else w.idle+=dt;return w;
 }
 vehicle(g,m,c,goal,dt,speed,reset){
  // A geometric arrival acknowledges a missed/stale controller flag. An
  // emergency nearby pose is retained on Continue through the existing path.
  const last=c.path?.at(-1),target=c.scriptArrived&&last&&distance(last,goal)<=48?last:goal;
  if(distance(c,target)<6&&Math.abs(c.speed)<1&&Math.abs(angle(c.a,target.a))<.1&&clear(g,m,c,target,vehicles(g,m).filter(v=>v!==c))){
   Object.assign(c,target,{speed:0,scriptArrived:true});g.impacts.clear(c);this.watches.delete(c);return true;
  }
  const w=this.watch(c,goal,dt,speed);
  if(!w.replanned&&w.age>8&&w.idle>4){reset(c,[goal]);w.replanned=true;}
  if(this.correctedFrame!==g.npcFrame&&((w.age>12&&w.idle>8)||w.age>w.limit)){if(correction(g,m,c,goal,reset)){this.correctedFrame=g.npcFrame;this.watches.delete(c);return true;}}
  return false;
 }
 person(g,m,p,dt,speed,walk){
  const goal=p.walkGoal;if(!goal||distance(p,goal)<1)return true;
  const w=this.watch(p,goal,dt,speed);
  if(!w.replanned&&w.age>8&&w.idle>4){walk(p,goal,g,p.walkRoom);w.replanned=true;}
  if(this.correctedFrame===g.npcFrame||!((w.age>15&&w.idle>8)||w.age>w.limit))return false;
  for(const radius of [0,16,32,48])for(let i=0;i<(radius?16:1);i++){
   const q={x:goal.x+Math.cos(i*Math.PI/8)*radius,y:goal.y+Math.sin(i*Math.PI/8)*radius};
   if(m.footBlocked(g,q.x,q.y,12)||people(g,m).some(o=>o!==p&&distance(o,q)<26))continue;
   Object.assign(p,q,{path:[],walkGoal:q});this.correctedFrame=g.npcFrame;this.watches.delete(p);return true;
  }
  return false;
 }
}
