import {CROSS,NATURE} from './borough-layout.mjs?v=135';
import {roads,pointOnRoad,onRoad} from './terrain.mjs?v=135';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function pedestrianAllowed(x,y,safe){
 return y<NATURE.top-110&&Math.hypot(x-CROSS.x,y-CROSS.y)>300&&!onRoad(x,y,24)&&safe(x,y);
}
// Shared, prevalidated footway runs. Junction mouths and the whole Cross
// are excluded, so a pedestrian turns at the end instead of crossing traffic.
export function pedestrianPaths(safe){
 const paths=[];
 for(const road of roads.filter(r=>!r.private&&!r.east&&(!r.id.startsWith('cross-ring')))){
  if(road.points.some(p=>p.y>=NATURE.top-110))continue;
  for(const side of (road.surface==='road'?[-1,1]:[0])){
   let run=[];
   const finish=()=>{if(run.length>=7){const cumulative=[0];for(let i=1;i<run.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(run[i].x-run[i-1].x,run[i].y-run[i-1].y));if(cumulative.at(-1)>=100)paths.push({points:run,cumulative,length:cumulative.at(-1),region:run[0].y<3500?'town':'home',kind:side?'sidewalk':'path'});}run=[];};
   const steps=Math.ceil(road.length/16),offset=side*(road.width/2+40);
   for(let i=0;i<=steps;i++){
    const p=pointOnRoad(road,i/steps),x=p.x-Math.sin(p.a)*offset,y=p.y+Math.cos(p.a)*offset;
    if(pedestrianAllowed(x,y,safe))run.push({x,y});else finish();
   }finish();
  }
 }
 return paths;
}
export function pathPose(path,along){
 let i=0;while(i<path.points.length-2&&path.cumulative[i+1]<along)i++;
 const a=path.points[i],b=path.points[i+1],t=clamp((along-path.cumulative[i])/(path.cumulative[i+1]-path.cumulative[i]||1),0,1);
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)};
}
export function assignPedestrianPath(p,paths,rng=Math.random,index=0){
 const pool=paths.filter(path=>path.region===p.region&&path.kind===(index%11===0?'path':'sidewalk'));
 const candidates=pool.length?pool:paths.filter(path=>path.region===p.region);if(!candidates.length)return false;
 p.path=candidates[Math.floor(rng()*candidates.length)];p.pathAlong=p.path.length*rng();p.pathDirection=rng()<.5?-1:1;p.turnWait=0;
 const pose=pathPose(p.path,p.pathAlong);Object.assign(p,pose);p.a=wrap(p.a+(p.pathDirection<0?Math.PI:0));return true;
}
function stepFootway(p,dt,safe){
 const path=p.path,current=pathPose(path,p.pathAlong),heading=wrap(current.a+(p.pathDirection<0?Math.PI:0));
 p.a=wrap(p.a+clamp(wrap(heading-p.a),-2.6*dt,2.6*dt));
 if(p.turnWait>0||Math.abs(wrap(heading-p.a))>.4){p.turnWait=Math.max(0,(p.turnWait||0)-dt);return;}
 const next=clamp(p.pathAlong+p.pathDirection*p.speed*dt,0,path.length),pose=pathPose(path,next);
 if(safe(pose.x,pose.y)){p.phase+=Math.abs(next-p.pathAlong)/8;p.pathAlong=next;p.x=pose.x;p.y=pose.y;}
 else {p.pathDirection*=-1;p.turnWait=.4;return;}
 if(next===0||next===path.length){p.pathDirection*=-1;p.turnWait=.35;}
}

export function pedestrianSpot(origin,safe){
 if(safe(origin.x,origin.y))return {x:origin.x,y:origin.y};
 // Repair invalid spawns once, rather than repeatedly turning inside a wall.
 for(let radius=16;radius<=400;radius+=16)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,x=origin.x+Math.cos(a)*radius,y=origin.y+Math.sin(a)*radius;
  if(safe(x,y))return {x,y};
 }
 return null;
}

export function stepPedestrian(p,dt,{safe,car,rng}){
 if(p.path){stepFootway(p,dt,safe);return;}
 p.turnCooldown=Math.max(0,(p.turnCooldown||0)-dt);
 if(!safe(p.x,p.y)){
  const repair=pedestrianSpot(p,safe);if(!repair)return;
  Object.assign(p,repair);p.turnCooldown=0;p.targetA=undefined;
 }
 const step=p.speed*dt,look=Math.max(25,step+12),clear=a=>safe(p.x+Math.cos(a)*look,p.y+Math.sin(a)*look)&&safe(p.x+Math.cos(a)*step,p.y+Math.sin(a)*step);
 const fleeing=car&&Math.abs(car.speed)>100&&Math.hypot(p.x-car.x,p.y-car.y)<100;
 if(p.targetA===undefined)p.targetA=p.a;
 if(p.turnCooldown===0&&(!clear(p.a)||fleeing)){
  const preferred=fleeing?Math.atan2(p.y-car.y,p.x-car.x):p.a,hand=rng()<.5?1:-1;
  const options=[0,hand*Math.PI/4,-hand*Math.PI/4,hand*Math.PI/2,-hand*Math.PI/2,hand*3*Math.PI/4,-hand*3*Math.PI/4,Math.PI];
  const choice=options.map(off=>wrap(preferred+off)).find(clear);
  if(choice!==undefined)p.targetA=choice;
  // Keep a chosen escape heading long enough to complete a half-turn.
  p.turnCooldown=1.25;
 }
 p.a=wrap(p.a+clamp(wrap(p.targetA-p.a),-2.6*dt,2.6*dt));
 const x=p.x+Math.cos(p.a)*step,y=p.y+Math.sin(p.a)*step;
 if(safe(x,y)){p.x=x;p.y=y;p.phase+=step/8;}
}
