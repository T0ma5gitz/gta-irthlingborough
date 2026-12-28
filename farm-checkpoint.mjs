import {VAULT_CRATE,inFarm} from './farm-plan.mjs?v=71';
import {bodyShape} from './impact-physics.mjs?v=122';
export function farmCheckpointPose(g){
 const bodies=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles];
 // Stay on the exterior western strip; never search through/inside the fence.
 for(let north=0;north<=2000;north+=18){const p={x:VAULT_CRATE.start.x,y:VAULT_CRATE.start.y-north,a:-Math.PI/4,walk:0};
  if(inFarm(p)||g.worldBlocked(p.x,p.y,12))continue;
  if(bodies.some(b=>{const {length,width}=bodyShape(b),a=b.a||0,dx=p.x-b.x,dy=p.y-b.y;return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<length/2+14&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<width/2+14;}))continue;
  return p;
 }return null;
}
