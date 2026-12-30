import {bodyShape as physicalShape} from './impact-physics.mjs?v=142';
import {nearbySolids,solidCircles} from './npc-solids.mjs?v=142';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const headingError=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const movingSpeed=b=>Number.isFinite(b.roadSpeed)?b.roadSpeed:Number.isFinite(b.speed)?b.speed:0;
export const navigationShape=b=>b.navLength?{length:b.navLength,width:b.navWidth,mass:2}:physicalShape(b);
function overlapDepth(a,b,margin=3){
 const sa=navigationShape(a),sb=navigationShape(b),ca=Math.cos(a.a||0),ta=Math.sin(a.a||0),cb=Math.cos(b.a||0),tb=Math.sin(b.a||0),axes=[[ca,ta],[-ta,ca],[cb,tb],[-tb,cb]],dx=b.x-a.x,dy=b.y-a.y;let depth=Infinity;
 for(const [x,y]of axes){const ra=Math.abs(ca*x+ta*y)*sa.length/2+Math.abs(-ta*x+ca*y)*sa.width/2,rb=Math.abs(cb*x+tb*y)*sb.length/2+Math.abs(-tb*x+cb*y)*sb.width/2,hit=ra+rb+margin-Math.abs(dx*x+dy*y);if(hit<=0)return 0;depth=Math.min(depth,hit);}return depth;
}
let trees=new Map(),treeEpoch=0;
export const sceneryEpoch=()=>treeEpoch;
export function registerSceneryTrees(list=[]){trees=new Map();treeEpoch++;for(const t of list){const key=Math.floor(t.x/128)+','+Math.floor(t.y/128);if(!trees.has(key))trees.set(key,[]);trees.get(key).push(t);}}
// Decorative trees are pass-through for player vehicles. Only explicitly solid
// scenery may augment the shared world collision rules.
export function treeBlocked(x,y,r=0){for(let ix=Math.floor((x-r-8)/128);ix<=Math.floor((x+r+8)/128);ix++)for(let iy=Math.floor((y-r-8)/128);iy<=Math.floor((y+r+8)/128);iy++)if(trees.get(ix+','+iy)?.some(t=>t.solid===true&&Math.hypot(t.x-x,t.y-y)<r+7))return true;return false;}
export const staticBlocked=(g,x,y,r)=>g.worldBlocked(x,y,r)||treeBlocked(x,y,r);
export function bodyClear(g,body,pose,others=[]){
 const s=navigationShape(body),a=pose.a??body.a??0,radius=Math.hypot(s.length/2,s.width/2)+3;
 if(!Number.isFinite(pose.x)||!Number.isFinite(pose.y)||!Number.isFinite(a))return false;
 if(treeBlocked(pose.x,pose.y,radius)){
  const ca=Math.cos(a),sa=Math.sin(a);
  for(let ix=Math.floor((pose.x-radius-8)/128);ix<=Math.floor((pose.x+radius+8)/128);ix++)for(let iy=Math.floor((pose.y-radius-8)/128);iy<=Math.floor((pose.y+radius+8)/128);iy++)for(const t of trees.get(ix+','+iy)||[]){
   if(t.solid!==true)continue;const dx=t.x-pose.x,dy=t.y-pose.y,u=Math.max(0,Math.abs(dx*ca+dy*sa)-s.length/2),v=Math.max(0,Math.abs(-dx*sa+dy*ca)-s.width/2);if(Math.hypot(u,v)<10)return false;
  }
 }
 if(g.worldBlocked(pose.x,pose.y,radius)){
  const ca=Math.cos(a),sa=Math.sin(a),nu=Math.ceil(s.length/8),nv=Math.ceil(s.width/8);
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=-s.length/2+s.length*i/nu,v=-s.width/2+s.width*j/nv;if(g.worldBlocked(pose.x+ca*u-sa*v,pose.y+sa*u+ca*v,3))return false;}
 }
 return !others.some(o=>o!==body&&o.visible!==false&&o.alpha!==0&&distance(o,pose)<180&&overlapDepth({...body,...pose},o,3)>0);
}
export function sweepClear(g,body,a,b,others=[],spacing=8){const n=Math.max(1,Math.ceil(distance(a,b)/spacing)),angle=b.a??Math.atan2(b.y-a.y,b.x-a.x);for(let i=1;i<=n;i++)if(!bodyClear(g,body,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n,a:angle},others))return false;return true;}

// Round only corners whose complete rotating body clears the world. Final
// positions/orientations and mission-index metadata always remain exact.
export function* measuredRouteJob(from,points,clear=null,{trim=75,cornerFraction=.32}={}){
 const raw=[{x:from.x,y:from.y,a:from.a},...points.filter((p,i)=>!i||distance(p,points[i-1])>.05).map(p=>({...p}))],out=[raw[0]];
 for(let i=1;i<raw.length-1;i++){
  const a=raw[i-1],b=raw[i],z=raw[i+1],l=distance(a,b),r=distance(b,z),turn=Math.abs(headingError(Math.atan2(z.y-b.y,z.x-b.x),Math.atan2(b.y-a.y,b.x-a.x))),cut=Math.min(trim,l*cornerFraction,r*cornerFraction);
  if(cut<7||turn<.08||turn>2.6||b.reverse){out.push({...b});continue;}
  const p={x:b.x+(a.x-b.x)*cut/l,y:b.y+(a.y-b.y)*cut/l},q={x:b.x+(z.x-b.x)*cut/r,y:b.y+(z.y-b.y)*cut/r},curve={p,b:{x:b.x,y:b.y},q},arc=[],count=Math.max(4,Math.ceil(cut*2/10));
  for(let j=0;j<=count;j++){const t=j/count,u=1-t;arc.push({x:u*u*p.x+2*u*t*b.x+t*t*q.x,y:u*u*p.y+2*u*t*b.y+t*t*q.y,a:Math.atan2(2*u*(b.y-p.y)+2*t*(q.y-b.y),2*u*(b.x-p.x)+2*t*(q.x-b.x)),curve,t});}
  let safe=true;if(clear)for(const v of arc){yield;if(!clear(v)){safe=false;break;}}if(!safe){out.push({...b});continue;}
  if(Number.isFinite(b.missionIndex))arc.at(-1).missionIndex=b.missionIndex;out.push(...arc);
 }
 if(raw.length>1)out.push(raw.at(-1));let along=0;for(let i=0;i<out.length;i++){if(i)along+=distance(out[i-1],out[i]);out[i].d=along;}return {points:out,length:along,index:0,along:0};
}
export function measuredRoute(...args){const job=measuredRouteJob(...args);for(;;){const r=job.next();if(r.done)return r.value;}}
export function routeSample(route,along){const p=route.points,d=clamp(along,0,route.length);let i=route.index||0;while(i&&p[i].d>d)i--;while(i<p.length-2&&p[i+1].d<d)i++;const a=p[i],b=p[i+1]||a,f=(d-a.d)/(b.d-a.d||1);
 if(a.curve&&a.curve===b.curve){const {p,b:c,q}=a.curve,t=a.t+(b.t-a.t)*f,u=1-t;return {x:u*u*p.x+2*u*t*c.x+t*t*q.x,y:u*u*p.y+2*u*t*c.y+t*t*q.y,a:Math.atan2(2*u*(c.y-p.y)+2*t*(q.y-c.y),2*u*(c.x-p.x)+2*t*(q.x-c.x)),index:i,curved:true};}
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:Math.atan2(b.y-a.y,b.x-a.x),index:i};}
export function followRoute(g,c,route,others=[],{lookahead=0,turnRate=2.9}={}){
 const points=route.points;let nearest=null;
 for(let i=Math.max(0,route.index-1);i<Math.min(points.length-1,route.index+10);i++){const a=points[i],b=points[i+1],dx=b.x-a.x,dy=b.y-a.y,f=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1),p={x:a.x+dx*f,y:a.y+dy*f},d=distance(c,p);if(!nearest||d<nearest.distance)nearest={distance:d,index:i,along:a.d+distance(a,p)};}
 if(nearest){route.along=Math.max(route.along,nearest.along);route.index=nearest.index;}
 const remaining=Math.max(0,route.length-route.along),look=lookahead||clamp(30+Math.abs(c.speed)*.25,30,100);let aim=routeSample(route,route.along+look);
 // Do not skip a fence corner merely because its waypoint is nearby.
 if(!sweepClear(g,c,c,aim,[],10)){aim=routeSample(route,route.along+Math.min(14,look));}
 const here=routeSample(route,route.along+10),ahead=routeSample(route,route.along+Math.max(30,look)),bend=Math.abs(headingError(ahead.a,here.a));let curveSpeed=bend>.04?Math.max(38,turnRate*Math.max(22,look)/(bend*1.5)):Infinity;
 // Anticipate the actual curvature far enough ahead to brake at the existing
 // criminal deceleration rate, including the new 105 mph dirt-road cap.
 const braking=Math.min(480,Math.abs(c.speed)**2/520+90);
 for(let offset=16;offset<=braking;offset+=32){const a=routeSample(route,route.along+offset-8),b=routeSample(route,route.along+offset+8),curvature=Math.abs(headingError(b.a,a.a))/16;if(curvature>.001){const corner=Math.max(30,turnRate/curvature*.62);curveSpeed=Math.min(curveSpeed,Math.sqrt(corner*corner+520*Math.max(0,offset-20)));}}
 return {aim,remaining,curveSpeed,final:points.at(-1),offPath:nearest?.distance||0};
}
export function obstacleSpeed(c,others,desired,{target=null,priority=0}={}){
 let speed=desired;const ca=Math.cos(c.a),sa=Math.sin(c.a),shape=navigationShape(c);
 for(const o of others){if(o===c||o===target||o.visible===false||o.alpha===0)continue;const dx=o.x-c.x,dy=o.y-c.y,front=dx*ca+dy*sa,side=Math.abs(-dx*sa+dy*ca),other=navigationShape(o);if(front<=0||front>shape.length/2+other.length/2+35+Math.abs(c.speed)*.65||side>shape.width/2+other.width/2+7)continue;
  const gap=front-shape.length/2-other.length/2-12,pace=Math.max(0,movingSpeed(o)*Math.cos(headingError(o.a||0,c.a)));
  speed=Math.min(speed,Math.max(0,pace+(gap-22)*1.4));
 }
 return speed;
}
// This score is used only when an old save/real collision embeds a body. Normal
// driving never pays for this detailed scan and never penetrates solid objects.
export function penetrationCost(g,c,pose,others=[]){
 let cost=0;const s=navigationShape(c),a=pose.a??c.a,ca=Math.cos(a),sa=Math.sin(a),radius=Math.hypot(s.length/2,s.width/2)+10;
 if(g.worldBlocked(pose.x,pose.y,radius)){
  for(const o of nearbySolids(g,pose,radius)){const depth=overlapDepth({...c,...pose},o,3);cost+=depth*depth;}
  for(const t of solidCircles){const dx=t.x-pose.x,dy=t.y-pose.y,u=Math.abs(dx*ca+dy*sa),v=Math.abs(-dx*sa+dy*ca),outside=Math.hypot(Math.max(0,u-s.length/2),Math.max(0,v-s.width/2)),inside=Math.min(s.length/2-u,s.width/2-v),depth=outside>0?Math.max(0,t.r+3-outside):t.r+3+Math.max(0,inside);cost+=depth*depth;}
  // Water and custom mission geometry need no persistent polygon copy. This
  // fallback is paid only for a body already embedded in an unindexed solid.
  if(!cost){const nu=Math.ceil(s.length/8),nv=Math.ceil(s.width/8);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=-s.length/2+s.length*i/nu,v=-s.width/2+s.width*j/nv;if(g.worldBlocked(pose.x+ca*u-sa*v,pose.y+sa*u+ca*v,3))cost+=30;}}
 }
 // Analytic circle/OBB penetration is continuous. Counting hit samples around
 // a small trunk produced false uphill steps and a permanent recovery loop.
 for(let ix=Math.floor((pose.x-radius)/128);ix<=Math.floor((pose.x+radius)/128);ix++)for(let iy=Math.floor((pose.y-radius)/128);iy<=Math.floor((pose.y+radius)/128);iy++)for(const t of trees.get(ix+','+iy)||[]){
  if(t.solid!==true)continue;const dx=t.x-pose.x,dy=t.y-pose.y,u=Math.abs(dx*ca+dy*sa),v=Math.abs(-dx*sa+dy*ca),outside=Math.hypot(Math.max(0,u-s.length/2),Math.max(0,v-s.width/2)),inside=Math.min(s.length/2-u,s.width/2-v),depth=outside>0?Math.max(0,10-outside):10+Math.max(0,inside);cost+=depth*depth;
 }
 for(const o of others){if(o===c||o.visible===false||distance(o,pose)>150)continue;const depth=overlapDepth({...c,...pose},o,3);if(depth)cost+=Math.min(100,depth)**2;}
 return cost;
}
export function chooseRecovery(g,c,others,attempt=0){
 const initial=penetrationCost(g,c,c,others),choices=[];
 for(const sign of [-1,1])for(const turn of [0,attempt%2?.9:-.9,attempt%2?-.9:.9]){
  let pose={x:c.x,y:c.y,a:c.a},travel=0,cost=initial;
  for(let i=0;i<15;i++){const a=pose.a+turn*.125,q={x:pose.x+Math.cos(a)*sign*10,y:pose.y+Math.sin(a)*sign*10,a};
   if(!bodyClear(g,c,q,others)){if(initial===0)break;const next=penetrationCost(g,c,q,others);if(next>cost+.01)break;cost=next;}
   else cost=0;pose=q;travel+=10;
  }
  if(travel>=20&&(!initial||cost<initial-.01))choices.push({age:0,travel:0,sign,turn,distance:Math.min(travel,sign<0?clamp(navigationShape(c).length+24,90,150):70),score:travel+(sign<0?40:0)+(initial-cost)*2-Math.abs(turn)*3+(turn===[0,.9,-.9][attempt%3]?0:18)});
 }
 choices.sort((a,b)=>b.score-a.score);if(choices.length)return choices[0];
 // A glancing physical collision can leave an already overlapping body with
 // no legal steering arc. Separate that contact continuously, like the impact
 // solver, before driving. Never use this for a clear car or cross a solid.
 if(initial){let best=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,p={x:c.x+Math.cos(a)*3,y:c.y+Math.sin(a)*3,a:c.a},cost=penetrationCost(g,c,p,others);if(cost<initial-.01&&(!best||cost<best.cost))best={cost,dx:Math.cos(a),dy:Math.sin(a)};}if(best)return {age:0,travel:0,contact:true,...best};}
 return null;
}
export function stepRecovery(g,c,dt,state,others){
 const p=state.recovery;if(!p)return false;
 if(p.contact){const amount=Math.min(2,60*dt),next={x:c.x+p.dx*amount,y:c.y+p.dy*amount,a:c.a},old=penetrationCost(g,c,c,others);if(penetrationCost(g,c,next,others)<old-.001){Object.assign(c,next);p.travel+=amount;g.impacts?.clear(c);}else p.blocked=true;c.speed=0;p.age+=dt;if(bodyClear(g,c,c,others)||p.blocked||p.travel>40||p.age>1){state.recovery=null;state.recovered=true;}return true;}
 const speed=p.sign*75,a=c.a+p.turn*dt,next={x:c.x+Math.cos(a)*speed*dt,y:c.y+Math.sin(a)*speed*dt,a};
 if(bodyClear(g,c,next,others)||!bodyClear(g,c,c,others)&&penetrationCost(g,c,next,others)<=penetrationCost(g,c,c,others)+.01){Object.assign(c,next);p.travel+=Math.abs(speed)*dt;c.speed=speed;g.impacts?.clear(c);}else p.blocked=(p.blocked||0)+dt;
 p.age+=dt;if(p.travel>=p.distance||p.age>2.2||p.blocked>.25){state.recovery=null;c.speed=0;state.recovered=true;}return true;
}
