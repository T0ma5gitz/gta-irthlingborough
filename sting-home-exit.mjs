import {bodyShape} from './impact-physics.mjs?v=126';
import {clearFootSegment} from './foot-route.mjs?v=96';

// Mission 5's driveway handover is a single reservation: all three use the
// west/left side of north-facing Gertrude, or nobody exits into an unsafe spot.
export function stingHomeExitPlan(g){
 const car=g.rs3,a=car.a||0,fx=Math.cos(a),fy=Math.sin(a),rx=-fy,ry=fx;
 const bodies=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles].filter(b=>b!==car&&b.visible!==false);
 const clear=p=>!g.isBlocked(p.x,p.y,12)&&!bodies.some(b=>{const s=bodyShape(b),dx=p.x-b.x,dy=p.y-b.y,h=b.a||0;return Math.hypot(Math.max(0,Math.abs(dx*Math.cos(h)+dy*Math.sin(h))-s.length/2),Math.max(0,Math.abs(-dx*Math.sin(h)+dy*Math.cos(h))-s.width/2))<14;});
 for(const extra of [0,8,16])for(const shift of [0,-12,-24]){
  const poses=[0,-35,-70].map((u,i)=>{const lateral=58+i*12+extra;return {x:car.x+fx*(u+shift)-rx*lateral,y:car.y+fy*(u+shift)-ry*lateral,a:-Math.PI/2,walk:0};});
  if(poses.every((p,i)=>clear(p)&&clearFootSegment({x:car.x+fx*(i===0?10:-21),y:car.y+fy*(i===0?10:-21)},p,(x,y,r)=>g.isBlocked(x,y,r),11))&&poses.every((p,i)=>poses.slice(i+1).every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=35)))return poses;
 }
 return null;
}
