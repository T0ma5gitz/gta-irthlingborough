import {connection,adjacent,pointOnRoad} from './terrain.mjs?v=118';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const difference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function trafficRoad(from,to){const e=connection(from,to);return {from,to,edge:e,length:e?.road.length||length(from,to)};}
export function lanePose(leg,t){
 const e=leg.edge,p=e?pointOnRoad(e.road,e.reverse?1-t:t):{x:leg.from.x+(leg.to.x-leg.from.x)*t,y:leg.from.y+(leg.to.y-leg.from.y)*t,a:Math.atan2(leg.to.y-leg.from.y,leg.to.x-leg.from.x)};
 let a=p.a+(e?.reverse?Math.PI:0);
 // Use a short chord for continuous headings between the painted road samples.
 if(e){const u=.003,b=pointOnRoad(e.road,clamp((e.reverse?1-t:t)-u,0,1)),c=pointOnRoad(e.road,clamp((e.reverse?1-t:t)+u,0,1));a=Math.atan2(c.y-b.y,c.x-b.x)+(e.reverse?Math.PI:0);}
 return {x:p.x+Math.sin(a)*24,y:p.y-Math.cos(a)*24,a};
}
function bezier(turn,u){
 const [a,b,c,d]=turn.control,v=1-u;
 return {x:v*v*v*a.x+3*v*v*u*b.x+3*v*u*u*c.x+u*u*u*d.x,y:v*v*v*a.y+3*v*v*u*b.y+3*v*u*u*c.y+u*u*u*d.y,a:Math.atan2(3*v*v*(b.y-a.y)+6*v*u*(c.y-b.y)+3*u*u*(d.y-c.y),3*v*v*(b.x-a.x)+6*v*u*(c.x-b.x)+3*u*u*(d.x-c.x))};
}
export function junctionTurn(from,via,to){
 const incoming=trafficRoad(from,via),outgoing=trafficRoad(via,to),nodeBend=Math.abs(difference(lanePose(outgoing,0).a,lanePose(incoming,1).a)),trim=Math.min(nodeBend>2?170:82,incoming.length*.28,outgoing.length*.28),start=lanePose(incoming,1-trim/incoming.length),end=lanePose(outgoing,trim/outgoing.length),bend=Math.abs(difference(end.a,start.a)),handle=length(start,end)*.47;
 const turn={incoming,outgoing,trim,control:[start,{x:start.x+Math.cos(start.a)*handle,y:start.y+Math.sin(start.a)*handle},{x:end.x-Math.cos(end.a)*handle,y:end.y-Math.sin(end.a)*handle},end],distances:[0],length:0,bend,curvature:0};
 let before=start;for(let i=1;i<=40;i++){const p=bezier(turn,i/40);const segment=length(before,p);turn.length+=segment;turn.curvature=Math.max(turn.curvature,Math.abs(difference(p.a,before.a))/Math.max(segment,.01));turn.distances.push(turn.length);before=p;}return turn;
}
export function turnPose(turn,along){
 const d=clamp(along,0,turn.length),a=turn.distances;let i=0;while(i<a.length-2&&a[i+1]<d)i++;return bezier(turn,(i+(d-a[i])/(a[i+1]-a[i]||1))/40);
}
// Westbound traffic keeps off the bridge while there is a lorry parked on it.
export const ROADWORKS={on:false};
export const coned=(from,to)=>ROADWORKS.on&&to.x>9000&&to.x<9140&&to.y<1000&&from.x>to.x;
export function stepTraffic(car,dt,rng=Math.random,safe=null,wet=0){
 car.pause=Math.max(0,(car.pause||0)-dt);let plan=car.junction;
 if(!plan||plan.incoming.from!==car.from||plan.incoming.to!==car.to){const options=(car.to.links?adjacent(car.to,true):[]).filter(n=>n!==car.from&&n.index!==car.from.index&&!coned(car.to,n)&&(!car.region||n.x>7950||(car.region==='town'?n.y<3500:n.y>=3070))),choices=options.map(n=>junctionTurn(car.from,car.to,n)).filter(t=>t.curvature<.035&&(!safe||Array.from({length:21},(_,i)=>turnPose(t,t.length*i/20)).every(p=>safe(p.x,p.y)))),next=choices[Math.floor(rng()*choices.length)]||junctionTurn(car.from,car.to,car.from);plan=car.junction=next;car.turnDistance=null;}
 const until=(1-car.t)*plan.incoming.length-plan.trim,corner=Math.min(1,plan.bend/1.5),approach=clamp(1-until/160,0,1),cornerSpeed=Math.max(2,Math.min(car.speed*(1-.3*corner),1.7/Math.max(.001,plan.curvature))),target=car.pause>0?0:car.speed+(cornerSpeed-car.speed)*approach,old=car.roadSpeed??car.speed;
 car.roadSpeed=old+clamp(target-old,-145*dt*(1-.07*wet*Math.min(1,old*old/10000)),70*dt);let travel=Math.max(0,car.roadSpeed)*dt;
 if(car.turnDistance===null){if(until>travel){car.t+=travel/plan.incoming.length;return car.roadPose=lanePose(plan.incoming,car.t);}travel=Math.max(0,travel-until);car.t=1-plan.trim/plan.incoming.length;car.turnDistance=0;}
 car.turnDistance+=travel;
 if(car.turnDistance<plan.length)return car.roadPose=turnPose(plan,car.turnDistance);
 const remainder=car.turnDistance-plan.length;car.from=plan.outgoing.from;car.to=plan.outgoing.to;car.t=clamp((plan.trim+remainder)/plan.outgoing.length,0,1);car.junction=null;car.turnDistance=null;return car.roadPose=lanePose(plan.outgoing,car.t);
}
