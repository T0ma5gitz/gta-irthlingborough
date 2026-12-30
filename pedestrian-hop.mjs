import {withinVehicle} from './walk-clearance.mjs?v=144';
import {staticBlocked} from './npc-driving.mjs?v=144';
import {clearFootSegment,footRoute} from './foot-route.mjs?v=96';

export const hopLift=u=>26*4*u*(1-u);
export const hopSeconds=.34;
const seconds=hopSeconds,contacts=new WeakMap();
function blockers(g,p){
 const bodies=[...g.vehicles,...g.traffic,...g.cops,...g.bikes,...g.missionVehicles]
  .filter(v=>v.visible!==false&&Math.abs(v.x-p.x)<290&&Math.abs(v.y-p.y)<290);
 return (x,y,r,ignore)=>staticBlocked(g,x,y,r)||bodies.some(v=>v!==ignore&&withinVehicle(v,x,y,r));
}
function landing(g,p,car,allowed){
 const blocked=blockers(g,p),dx=p.x-car.x,dy=p.y-car.y;
 const side=dy*Math.cos(car.a)-dx*Math.sin(car.a)>=0?1:-1;
 const away=car.a+side*Math.PI/2;
 // Leave the contacting vehicle's footprint, but never cross a wall or another car.
 const solid=(x,y,r)=>blocked(x,y,r,car);
 for(const d of [52,34,72,22])for(const turn of [0,1,-1,2,-2,3,-3,4]){
  const a=away+turn*Math.PI/4,q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};
  if(blocked(q.x,q.y,14)||!allowed(q.x,q.y)||!clearFootSegment(p,q,solid,10))continue;
  return q;
 }
}
function rejoin(p,h,blocked,allowed,pathPose){
 // Prefer the saved waypoint. A parked vehicle may require rejoining further along.
 let detour;
 for(const offset of [0,36,72,108,144,-36,-72,-108,-144]){
  if(offset&&!p.path)break;
  const along=(p.pathAlong??0)+offset*(p.pathDirection||1);
  if(offset&&(along<0||along>p.path.length))continue;
  const q=offset?pathPose(p.path,along):h.from;
  if(blocked(q.x,q.y,12)||!allowed(q.x,q.y))continue;
  const destination={...q,along,reverse:offset<0};
  if(clearFootSegment(p,q,blocked,11))return destination;
  detour??=destination;
 }
 // A car may have parked between the landing and the route. Keep the search local.
 if(detour){
  const local=(x,y,r)=>Math.hypot(x-p.x,y-p.y)>160||blocked(x,y,r);
  const route=footRoute(p,detour,local,11,16,100);
  if(route)return {...detour,route};
 }
}
export function evade(g,p,dt,allowed,pathPose){
 let h=p.hop;
 const car=g.riding&&!g.story.controlLocked?g.actor:null;
 if(!h&&!car&&!contacts.has(p))return false;
 const contact=contacts.get(p);
 if(contact&&(car!==contact.car||!withinVehicle(car,contact.x,contact.y,14)))contacts.delete(p);
 if(!h){
  if(!car||contacts.has(p)||Math.abs(car.x-p.x)>95||Math.abs(car.y-p.y)>95)return false;
  // A short look-ahead keeps the car from passing through a walker at speed.
  const lead=Math.max(-32,Math.min(32,car.speed*.12));
  if(!withinVehicle(car,p.x,p.y,9)&&!withinVehicle(car,p.x-lead*Math.cos(car.a),p.y-lead*Math.sin(car.a),9))return false;
  const to=landing(g,p,car,allowed);
  if(!to)return false;
  h=p.hop={vehicle:car,from:{x:p.x,y:p.y,a:p.a,seated:p.seated},to,age:0};
  if(p.seated)p.seated=false;
  contacts.set(p,{car,x:p.x,y:p.y});
  g.emit('workshopSound',{kind:'pedestrianBlip'});
 }
 if(h.age<seconds){
  h.age=Math.min(seconds,h.age+dt);
  const u=h.age/seconds;
  // Redirect the remaining arc if another vehicle moved across the landing.
  if(u>=.5&&blockers(g,p)(h.to.x,h.to.y,11)){
   const alt=landing(g,p,h.ejected?h.vehicle:car||h.vehicle,allowed);
   if(alt)h.to=alt;
   else if(h.ejected){
    const blocked=blockers(g,p);
    // Recheck from the original door if another vehicle has crossed the arc.
    const next=landing(g,{...h.from,type:p.type},h.vehicle,allowed);
    if(next)h.to=next;
    else if(!blocked(p.x,p.y,11))h.to={x:p.x,y:p.y};
    else {h.age=seconds*.78;return true;}
   }
  }
  const k=u===1?1:1-((seconds-h.age)/(seconds-h.age+dt))**2;
  p.a=Math.atan2(h.to.y-p.y,h.to.x-p.x);
  p.x+=(h.to.x-p.x)*k;p.y+=(h.to.y-p.y)*k;
  h.lift=hopLift(u);
  if(h.ejected&&u===1){
   p.hop=null;
   p.targetA=p.a=Math.atan2(p.y-h.from.y,p.x-h.from.x);
   contacts.set(p,{car:h.vehicle,x:p.x,y:p.y});
  }
  return true;
 }
 h.wait=Math.max(0,(h.wait||0)-dt);
 if(h.wait)return true;
 const blocked=blockers(g,p);
 h.returnTo??=rejoin(p,h,blocked,allowed,pathPose);
 const q=h.returnTo;
 if(!q){h.wait=.3;return true;}
 const target=q.route?.[0]||q;
 const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy),k=Math.min(1,dt*52/(d||1));
 const x=p.x+dx*k,y=p.y+dy*k;
 if(blocked(x,y,11)){h.returnTo=null;h.wait=.2;return true;}
 p.x=x;p.y=y;p.a=Math.atan2(dy,dx);p.phase=(p.phase||0)+d*k/7;
 if(k===1||d===0){
  if(q.route?.length>1){q.route.shift();return true;}
  if(p.path){p.pathAlong=q.along;if(q.reverse)p.pathDirection*=-1;}
  p.a=h.from.a;if(h.from.seated)p.seated=true;p.hop=null;
 }
 return true;
}

