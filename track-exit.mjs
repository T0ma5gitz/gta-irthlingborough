import {bodyShape,bodyContact} from './impact-physics.mjs?v=128';
import {vehicleExitPose} from './vehicle-exit.mjs?v=128';
import {surfaceAt} from './terrain.mjs?v=128';

// Plan every displacement before changing the town. The reserved returning
// vehicle and earlier grass placements participate in every clearance test.
export function trackExitPlan(g,returning,home,bodies,base,obstructs=null){
 const landing={...returning,...home,speed:0},others=[...new Set(bodies)].filter(b=>b!==returning&&b.visible!==false);
 const displaced=others.filter(b=>b===base||(obstructs?obstructs(b):bodyContact(landing,b,16)));
 const occupied=[landing,...others.filter(b=>!displaced.includes(b))],moves=[];
 for(const body of displaced){
  let pose=null;const shape=bodyShape(body);
  for(let row=0;row<(obstructs?20:9)&&!pose;row++)for(let col=0;col<(obstructs?14:9)&&!pose;col++){
   const p={...body,x:home.x+180+col*75,y:home.y+20+row*65,a:Math.PI/2,speed:0};
   if(surfaceAt(p.x,p.y)!=='grass'||occupied.some(o=>bodyContact(p,o,18)))continue;
   let clear=true;
   for(let u=-shape.length/2;u<=shape.length/2+1;u+=6)for(let v=-shape.width/2;v<=shape.width/2+1;v+=6){
    if(g.worldBlocked(p.x+Math.cos(p.a)*u-Math.sin(p.a)*v,p.y+Math.sin(p.a)*u+Math.cos(p.a)*v,5))clear=false;
   }
   if(!clear||!vehicleExitPose(p,(x,y,r)=>g.worldBlocked(x,y,r),occupied,58))continue;
   pose=p;
  }
  if(!pose)return null;
  moves.push({body,pose:{x:pose.x,y:pose.y,a:pose.a,speed:0}});occupied.push(pose);
 }
 return moves;
}
