import {bodyShape} from './impact-physics.mjs?v=126';
// Check the whole short walk from the seat to the door, not just its landing.
// Thin fences must not be skipped even when the far side itself is clear.
export function vehicleExitPose(body,blocked,others=[],offset=58){
 const a=body.a||0,radius=11;
 for(const side of [1,-1]){
  const p={x:body.x-Math.sin(a)*offset*side,y:body.y+Math.cos(a)*offset*side};
  let clear=true;for(let d=0;d<=offset;d+=3){const f=Math.min(1,d/offset);if(blocked(body.x+(p.x-body.x)*f,body.y+(p.y-body.y)*f,radius)){clear=false;break;}}
  if(!clear||blocked(p.x,p.y,radius))continue;
  if(others.some(b=>{if(b===body)return false;const s=bodyShape(b),dx=p.x-b.x,dy=p.y-b.y,h=b.a||0;return Math.hypot(Math.max(0,Math.abs(dx*Math.cos(h)+dy*Math.sin(h))-s.length/2),Math.max(0,Math.abs(-dx*Math.sin(h)+dy*Math.cos(h))-s.width/2))<radius;}))continue;
  return p;
 }
 return null;
}
