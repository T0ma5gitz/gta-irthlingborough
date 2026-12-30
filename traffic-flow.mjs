// Keeps the borough's existing seventeen cars where Charlie can meet them.
// A car left far behind is quietly brought round to a road just out of sight.
// Nothing is created or removed, and everything pauses for story missions,
// police, races and drift runs, so those play exactly as they always have.
import {nodes,adjacent} from './terrain.mjs?v=148';
import {trafficRoad,lanePose,ROADWORKS} from './traffic.mjs?v=148';
import {resetTrafficDriver,trafficDrivingState} from './traffic-driver.mjs?v=153';
export const FLOW={near:1350,far:1700,town:7,home:5,seconds:.8,margin:190,separation:210};
let legs=null;
const roadLegs=()=>legs??=nodes.flatMap(from=>adjacent(from,true).map(to=>trafficRoad(from,to))).filter(leg=>leg.edge&&leg.length>220&&!leg.edge.road.id.startsWith('cross-ring'));
export function trafficHeld(g){
 return !!(g.interior||g.circuit.active||g.story?.active||g.story?.controlLocked||g.pursuitActive||g.wanted||g.race?.active||g.arrested||g.custody?.active||g.incidentLocked||g.access?.sequence||g.adventure.data.thomasDrift?.phase==='driving');
}
const inside=(v,x,y,m)=>x>v.left-m&&x<v.right+m&&y>v.top-m&&y<v.bottom+m;
export class TrafficFlow{
 constructor(rng=Math.random){this.rng=rng;this.clock=0;this.moved=0;}
 step(g,dt,view){
  if(trafficHeld(g)){this.clock=FLOW.seconds;return;}
  if((this.clock-=dt)>0)return;
  this.clock=FLOW.seconds;
  const me=g.mapActor,gap=c=>Math.hypot(c.x-me.x,c.y-me.y);
  const free=c=>!c.trackExitParked&&!c.stingYield&&!c.alarmAge&&!g.missionVehicles.includes(c);
  const wanted=me.y<3500?FLOW.town:FLOW.home;
  const hidden=g.traffic.filter(c=>free(c)&&!inside(view,c.x,c.y,FLOW.margin));
  // A queue that has not cleared itself is dissolved once nobody can see it.
  let spare=hidden.find(c=>gap(c)<FLOW.far&&trafficDrivingState(c).still>12);
  if(!spare){
   if(g.traffic.filter(c=>gap(c)<FLOW.near).length>=wanted)return;
   spare=hidden.filter(c=>gap(c)>FLOW.far).sort((a,b)=>gap(b)-gap(a))[0];
  }
  if(!spare)return;
  const pose=this.arrival(g,spare,view,me);if(!pose)return;
  Object.assign(spare,pose);resetTrafficDriver(spare);g.impacts.clear(spare);this.moved++;
 }
 // A clear stretch of lane outside the picture, usually driving towards Charlie.
 arrival(g,car,view,me){
  const actor=g.actor,speed=g.riding?actor.speed||0:0,ahead={x:me.x+Math.cos(actor.a||0)*speed*1.4,y:me.y+Math.sin(actor.a||0)*speed*1.4};
  const list=roadLegs(),bodies=[...g.traffic,...g.vehicles,...g.bikes,...g.cops,...g.missionVehicles,...(g.access?.cars||[])].filter(b=>b!==car);
  let best=null,score=-Infinity;
  for(let i=0;i<40;i++){
   const leg=list[Math.floor(this.rng()*list.length)],t=.15+this.rng()*.65;if((ROADWORKS.on||ROADWORKS.shut)&&leg.edge?.road.bridge)continue;const p=lanePose(leg,t),d=Math.hypot(p.x-me.x,p.y-me.y);
   if(d>FLOW.near||inside(view,p.x,p.y,FLOW.margin)||Math.hypot(p.x-ahead.x,p.y-ahead.y)<520)continue;
   if(g.worldBlocked(p.x,p.y,24)||bodies.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<FLOW.separation))continue;
   const towards=((me.x-p.x)*Math.cos(p.a)+(me.y-p.y)*Math.sin(p.a))/(d||1),value=towards-d/2600+this.rng()*.5;
   if(value>score){score=value;best={...p,from:leg.from,to:leg.to,t,junction:null,turnDistance:null,roadPose:p,thrown:null,roadSpeed:car.speed,pause:0,region:p.y<3500?'town':'home'};}
  }
  return best;
 }
}
