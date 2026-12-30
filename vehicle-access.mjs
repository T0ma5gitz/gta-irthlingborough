import {bodyClear} from './npc-driving.mjs?v=148';
import {bodyShape} from './impact-physics.mjs?v=148';
import {vehicleExitPose} from './vehicle-exit.mjs?v=148';
import {footRoute,clearFootSegment} from './foot-route.mjs?v=96';
import {withinVehicle,stepWalk,distance} from './walk-clearance.mjs?v=148';
import {streetKey,streetProfiles,trafficFinish} from './traffic-models.mjs?v=139';
import {hopLift} from './pedestrian-hop.mjs?v=148';
import {sayAmbient} from './speech.mjs?v=149';

import {makeTrailer,tow} from './towing.mjs?v=139';
import {EAST_PARKED} from './parked-east.mjs?v=148';

const pose=p=>({x:p.x,y:p.y,a:p.a});
const lerp=(a,b,t)=>a+(b-a)*t;
const calls=['Hey!','Give that back!','How dare you!','Stop! Police!','Oi!'];
const plots=[
 // The two groups of painted bays leave the supermarket entrance clear.
 [6905,3069,1,'hatchback','#356999'],[6991,3069,-1,'coupe','#ae3935'],
 [7105,3069,1,'standard','#efece1'],[7191,3069,1,'hatchback','#e4ae35'],
 [2710,5605,2,'saloon','#356999'],[2790,5436,0,'suv','#31353b'],
 [3580,1613,0,'hatchback','#869f97'],[3970,2110,0,'van','#efece1'],
 [4250,2110,0,'saloon','#454f66'],[4760,1789,2,'coupe','#e4ae35']
];
const parked=([x,y,q,model,color])=>({x,y,a:q*Math.PI/2,model,color,type:'traffic',speed:0,parked:true,name:streetProfiles[streetKey({model})].name});
const trafficCar=v=>v.type==='traffic'&&!v.police&&!v.criminal&&!v.mission&&!v.scripted&&!v.racer&&!v.fixed&&v.visible!==false&&v.alpha!==0;
const sound=(g,kind)=>g.emit('workshopSound',{kind});
function others(g){return g.circuit.active?[...g.circuitVehicles,...g.circuitBikes]:[...g.vehicles,...g.bikes,...g.cops,...g.traffic,...g.missionVehicles];}
export function freeDoor(g,v,offset=58){
 const bodies=others(g).filter(b=>b!==v&&distance(b,v)<210);
 const blocked=(x,y,r)=>g.isBlocked(x,y,r)||bodies.some(b=>withinVehicle(b,x,y,r));
 return vehicleExitPose(v,blocked,bodies,offset);
}
function approach(g,v){
 const {length,width}=bodyShape(v),dx=Math.cos(v.a),dy=Math.sin(v.a);
 const bodies=others(g).filter(b=>distance(b,v)<260&&b!==v);
 const at=(side,r)=>({x:v.x+dx*length*.16-dy*side*r,y:v.y+dy*length*.16+dx*side*r});
 const actor={...g.player},inside=withinVehicle(v,actor.x,actor.y,9);
 const blocked=(x,y,r)=>g.isBlocked(x,y,r)||bodies.some(b=>withinVehicle(b,x,y,r))||!inside&&withinVehicle(v,x,y,r);
 for(const side of [1,-1].sort((a,b)=>distance(actor,at(a,30))-distance(actor,at(b,30)))){
  const goal=at(side,width/2+14);
  if(!clearFootSegment(goal,v,(x,y,r)=>g.isBlocked(x,y,r),9))continue;
  const path=footRoute(actor,goal,blocked,9,10,230);
  if(path)return {actor,path,window:at(side,width/2),side,age:0};
 }
}

export class VehicleAccess {
 constructor(g){
  this.g=g;this.sequence=null;this.cars=[];this.pending=[];this.nextCheck=0;
  this.homes=new WeakMap();this.lastOwned='rs3';this.onFootLoan=false;
 }
 populate(){
  const g=this.g;
  let last;
  for(const [i,v] of g.traffic.entries()){
   Object.assign(v,trafficFinish((.13+i*.61803398875)%1,last));
   v.name=streetProfiles[streetKey(v)].name;last=v;this.homes.set(v,{...v});
  }
  for(const plot of plots)this.spawn(parked(plot));
  for(const p of EAST_PARKED)this.spawn({...p,type:'traffic',speed:0,parked:true,name:streetProfiles[streetKey(p)].name});
 }
 spawn(home){
  const g=this.g,v={...home};
  if(!bodyClear(g,v,v,others(g))||!g.interior&&withinVehicle(v,g.player.x,g.player.y,13))return false;
  const t=v.tow&&makeTrailer(v,v.tow);if(t&&!bodyClear(g,t,t,others(g)))return false;
  (v.parked?this.cars:g.traffic).push(v);if(t)this.cars.push(t);this.homes.set(v,home);return true;
 }
 canTake(){const g=this.g;return !g.circuit.active&&(!g.story?.active||g.story.two?.duty?.roaming)&&!g.interior&&!g.riding&&!g.arrested&&!g.custody.active&&!g.globo?.active&&!g.repair&&!g.destroyed;}
 nearest(owned){
  const g=this.g;
  if(!this.canTake())return owned;
  let best=owned,range=owned?distance(owned,g.player):105;
  for(const v of [...this.cars,...g.traffic]){
   if(!trafficCar(v)||g.missionVehicles.includes(v))continue;
   const gap=distance(v,g.player);
   if(gap<range){best=v;range=gap;}
  }
  return best;
 }
 take(v){
  const g=this.g,source=v.parked?this.cars:g.traffic;
  const key=streetKey(v),car={...pose(v),key,type:'traffic',model:v.model||'standard',color:v.color,
   panels:v.panels,brokenLights:v.brokenLights,name:streetProfiles[key].name,temporary:true,speed:0,hp:v.hp??100};
  const home=this.homes.get(v);if(home)this.pending.push(home);
  source.splice(source.indexOf(v),1);g.impacts.clear(v);g.collisionFX.clear(v);
  this.cars.push(car);
  // The trailer is drawn over the tractor unit, so it stays last in line.
  const t=v.trailer;if(t){t.cab=car;car.trailer=t;this.cars.splice(this.cars.indexOf(t),1);this.cars.push(t);}
  return car;
 }
 remove(v){
  // Nobody clears that away. It goes back to the farm instead.
  if(v.model==='sleigh'){v.recall=true;return;}
  const i=this.cars.indexOf(v);if(i<0)return;
  this.cars.splice(i,1);this.g.impacts.clear(v);this.g.collisionFX.clear(v);
  if(v.trailer?.model==='sleigh')v.trailer.lost=true;else if(v.trailer)this.remove(v.trailer);
  if(this.g[v.key]===v)this.detach(v);
 }
 // The car parks across the river take no part in anything until someone is near.
 awake(){const p=this.g.actor||this.g.player;return this.cars.filter(v=>!(v.cab||v).sleeps||Math.abs(v.x-p.x)<2000&&Math.abs(v.y-p.y)<2000);}
 // Once everything has been pushed about, bring each trailer back to its pin.
 follow(){for(const v of new Set([...this.cars,...this.g.vehicles]))if(v.trailer){tow(this.g,v,true);v.trailer.speed=this.g.inCar&&this.g.car===v?v.speed:0;v.trailer.blink=v.blink;this.g.impacts.clear(v.trailer);}}
 detach(v){
  const g=this.g;delete g[v.key];g.activeVehicle=this.lastOwned;g.inCar=false;this.onFootLoan=true;
 }
 snapshot(s){
  // Never serialise a street vehicle, lane graph or partially opened door.
  const g=this.g;
  if(g.inCar&&g.car.temporary){
   const p=freeDoor(g,g.car)||freeDoor(g,g.car,38)||g.car;
   s.player={...pose(g.car),x:p.x,y:p.y,walk:0};s.inCar=false;s.activeVehicle=this.lastOwned;
   s.destroyedId=null;s.repair=null;s.onFootLoan=true;
  }else if(this.onFootLoan&&!g.riding)s.onFootLoan=true;
  return s;
 }
 begin(v,entering,homeExit=null){
  const g=this.g;if(this.sequence||!v||g.riding===entering)return false;
  if(entering&&distance(v,g.player)>=105)return false;
  const steal=entering&&v.type==='traffic'&&!v.temporary;
  if(steal&&(!this.canTake()||!trafficCar(v)||g.missionVehicles.includes(v)||!(v.parked?this.cars:g.traffic).includes(v)))return false;
  const locked=steal&&(v.parked||v.trackExitParked);
  const door=homeExit?.[0]||(!entering||steal&&!locked?freeDoor(g,v)||freeDoor(g,v,41):null);
  const walk=entering&&approach(g,v);
  if(entering&&!walk||(!entering||steal&&!locked)&&!door){
   g.emit('toast',{text:'Make a little more space by the doors.'});return false;
  }
  if(steal){v=this.take(v);this.onFootLoan=true;}
  v.speed=0;delete v.blink;delete v.abandoned;g.impacts.clear(v);
  const pet=g.pookie.following?{...pose(g.pookie),z:0}:null;
  this.sequence={v,entering,homeExit,walk,locked,door,pet,age:0,actor:entering?walk.actor:{...pose(v),opacity:0},
   driver:steal&&!locked,duration:entering?.29:.31};
  g.playerMoving=false;g.resetDrivingInputs(true);g.emit('lockInput');
  return true;
 }
 alert(){if(!this.g.wanted&&!this.g.story.active)this.g.addHeat(1);}
 pulse(v){v.alarmLit=true;sound(this.g,'carAlarm');}
 shatter(v,a){
  const g=this.g,p=a.window;
  for(let i=0;i<22;i++){
   const angle=Math.atan2(p.y-v.y,p.x-v.x)+(Math.random()-.5)*3.1,power=18+Math.random()*85;
   g.collisionFX.add({...p,z:12,life:2,total:2,vx:Math.cos(angle)*power,vy:Math.sin(angle)*power,
    vz:40+Math.random()*80,angle,spin:Math.random()*40-20,shard:true,player:true,size:1+Math.random()*2,color:'#b7e2eb'});
  }
  v.windowSide=a.side;sound(g,'glassScatter');v.alarmAge=0;this.pulse(v);this.alert();
 }
 eject(v,to){
  const g=this.g,pick=a=>a[Math.floor(g.rng()*a.length)];
  const p={...pose(v),speed:28,phase:0,color:pick(['#b77c74','#7894ab','#8e8661','#766e8a']),
   hop:{vehicle:v,from:pose(v),to,age:0,ejected:true},driver:true};
  g.peds.push(p);sound(g,'pedestrianBlip');sayAmbient(p,pick(calls));this.alert();
 }
 animate(dt){
  const s=this.sequence,{v,entering,door,duration}=s,g=this.g;
  if(g.arrested||g.destroyed||g.interior||g.story.controlLocked||g.riding===entering){this.sequence=null;return;}
  if(s.walk){
   const a=s.walk,p=a.actor;
   if(!stepWalk(p,a.path,dt,176))return;
   p.a=Math.atan2(v.y-p.y,v.x-p.x);
   if(s.locked){
    a.age+=dt;p.lean=.22*Math.sin(a.age*34);
    if(a.age>=.38&&!a.broken){a.broken=true;this.shatter(v,a);}
    if(a.age<.53)return;
   }
   s.from=pose(p);s.walk=null;
  }
  s.age+=dt;
  const u=Math.min(1,s.age/duration),f=entering?1-(1-u)**2:u*u*(3-2*u);
  const a=entering?s.from:v,b=entering?v:door;
  s.actor={x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),a:Math.atan2(b.y-a.y,b.x-a.x),
   walk:entering?0:f*8,lift:hopLift(u)*(entering?1:.46),opacity:Math.min(1,(entering?1-u:u)*5)};
  if(s.pet){
   if(!s.petHeard&&s.age>=.1){s.petHeard=true;g.emit('pookieHop',{entering});}
   const t=Math.max(0,Math.min(1,(s.age-.1)/duration)),start=entering?g.pookie:v,end=entering?v:door;
   s.pet={x:lerp(start.x,end.x,t),y:lerp(start.y,end.y,t),a:s.actor.a,z:hopLift(t),opacity:Math.min(1,(entering?1-t:t)*5)};
  }
  if(s.age+1e-8<duration+(s.pet?.1:0))return;
  this.sequence=null;
  if(entering){
   if(s.driver){
    const landing=freeDoor(g,v)||freeDoor(g,v,41);
    if(!landing){v.abandoned=0;g.emit('toast',{text:'Make a little more space by the doors.'});return;}
    this.eject(v,landing);
   }
   if(v.temporary){this.lastOwned=g.activeVehicle;g[v.key]=v;}
   this.onFootLoan=false;g.seatVehicle(v);
  }else{
   const p=s.homeExit?.[0]||freeDoor(g,v)||freeDoor(g,v,41);
   if(!p){g.emit('toast',{text:'Both doors are blocked. Move the car to a clear space.'});return;}
   if(s.arrival)g.story.state.arrivalParked=true;
   g.unseatVehicle(p,s.homeExit);
   if(v.temporary){v.abandoned=0;this.detach(v);}
   g.emit('save');
  }
  g.emit('lockInput');
 }
 step(dt){
  const g=this.g;
  if(this.pending.length&&(this.nextCheck-=dt)<=0){
   this.nextCheck=1;
   this.pending=this.pending.filter(p=>distance(g.mapActor,p)<1500||!this.spawn(p));
  }
  for(let i=this.cars.length-1;i>=0;i--){
   const v=this.cars[i];if(!v?.temporary||v.mission)continue;
   if(v.alarmAge!=null){
    const n=Math.floor(v.alarmAge/.36);v.alarmAge+=dt;
    if(v.alarmAge>=3.6){delete v.alarmAge;delete v.alarmLit;}
    else if(Math.floor(v.alarmAge/.36)>n)this.pulse(v);
    else v.alarmLit=v.alarmAge%.36<.18;
   }
   if(this.sequence?.v===v||g.inCar&&g.car===v)continue;
   if(v.trailer?.model==='sleigh'&&distance(v,g.mapActor)<1500){v.abandoned=0;v.blink=false;continue;}
   v.abandoned=(v.abandoned||0)+dt;v.blink=v.abandoned>=9&&Math.floor((v.abandoned-9)*14)%2===0;
   if(v.abandoned>=10-1e-8)this.remove(v);
  }
  if(this.sequence)this.animate(dt);
 }
}
