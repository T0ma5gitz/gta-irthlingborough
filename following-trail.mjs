import {noteTransporterObstruction,driveTransporterDetour} from './transporter-recovery.mjs?v=125';
import {obstacleSpeed,bodyClear} from './npc-driving.mjs?v=125';
import {farmCheckpointPose} from './farm-checkpoint.mjs?v=125';
import {VEHICLE_NOTES} from './home-garage.mjs?v=125';
import {SIZE,HOME,CAR_SPAWNS,REPAIR} from './borough-layout.mjs?v=125';
import {WARD_MISSION_POINT,REPAIR_TRANSPORTER,BROTHERS_POINT} from './familiar-car.mjs?v=125';
import {FARM_GATE,FARM_OFFICE_DOOR,VAULT_CRATE,GUARD_ROUTES,ENCOUNTER_GUARDS,CROP_PATCHES,inCrop,inFarm,detects,gateBlocked} from './farm-plan.mjs?v=71';
import {transporterPath,truckPose,legacyTruckPose} from './trail-route.mjs?v=125';
export {transporterPath,truckPose} from './trail-route.mjs?v=125';
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=125';
import {PURSUIT} from './pursuit.mjs?v=125';
import {ENGINE_VOICES} from './engine.mjs?v=125';
import {VEHICLE_IDS} from './vehicles.mjs?v=125';
import {BUILDINGS} from './borough-plan.mjs?v=125';
import {WORLD_WEST} from './world-bounds.mjs?v=71';
export const TRAIL_ID='phase2-following-the-trail';
export const TRAIL_CONFIG={respect:20,grace:3,near:372,far:880,lostSeconds:8,suspicionRate:.24,drain:.22,cruise:110,guardSpeed:48,pursuerSpeed:145*.9,turnSeconds:1,gateSpeed:ENGINE_VOICES.panda.topSpeed*1.10};
const garage=BUILDINGS.find(b=>b.id==='garage');
export const DRIVER_DOOR={x:garage.x+186,y:garage.y+garage.h};
export const DRIVER_PATH=[{x:DRIVER_DOOR.x,y:DRIVER_DOOR.y-12},{x:DRIVER_DOOR.x,y:DRIVER_DOOR.y+23},{x:REPAIR_TRANSPORTER.x-44,y:REPAIR_TRANSPORTER.y+62},{x:REPAIR_TRANSPORTER.x-12,y:REPAIR_TRANSPORTER.y+62}];
export const DRIVER_SPEED=110;
export const BOARDING_SECONDS=DRIVER_PATH.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-DRIVER_PATH[i].x,p.y-DRIVER_PATH[i].y)/DRIVER_SPEED,0)+.3;
export function transporterDriverPose(seconds){let remaining=Math.max(0,seconds)*DRIVER_SPEED;for(let i=1;i<DRIVER_PATH.length;i++){const a=DRIVER_PATH[i-1],b=DRIVER_PATH[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(remaining<=d){const f=remaining/d;return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:Math.atan2(b.y-a.y,b.x-a.x),walk:seconds*DRIVER_SPEED/16,alpha:1,clipY:DRIVER_DOOR.y};}remaining-=d;}return {...DRIVER_PATH.at(-1),a:0,walk:0,alpha:Math.max(0,1-remaining/(DRIVER_SPEED*.3)),clipY:DRIVER_DOOR.y};}
const phases=['available','boarding','tail','arrival','entrance','vault','stealth','office','evidence','leave-office','encounter','guard-warning','confrontation','panda-pan','panda-return','escape-car','gate-pan','gate-return','gates','failed','complete'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),copy=x=>JSON.parse(JSON.stringify(x));
const safePose=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>WORLD_WEST&&p.x<SIZE.width-25&&p.y>25&&p.y<7175;
export const guardTurnDuration=angle=>Math.abs(angle)/Math.PI*TRAIL_CONFIG.turnSeconds;
export function patrolPose(index,time){
 const [a,b]=GUARD_ROUTES[index],heading=Math.atan2(b.y-a.y,b.x-a.x),travel=dist(a,b)/TRAIL_CONFIG.guardSpeed,turn=guardTurnDuration(Math.PI),period=2*(travel+turn),u=(time+index*.7)%period;let p,facing;
 if(u<travel){const f=u/travel;p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};facing=heading;}
 else if(u<travel+turn){p=b;facing=heading+Math.PI*(u-travel)/turn;}
 else if(u<2*travel+turn){const f=(u-travel-turn)/travel;p={x:b.x+(a.x-b.x)*f,y:b.y+(a.y-b.y)*f};facing=heading+Math.PI;}
 else{p=a;facing=heading+Math.PI+Math.PI*(u-2*travel-turn)/turn;}
 return {id:'farm-guard-'+index,name:'Stranger',...p,a:facing,walk:time*7,alpha:1,index};
}
// Small local navigation reuses the same collision queries as the player.
export function walkingPath(from,to,blocked,step=28){const key=(x,y)=>x+','+y,s={x:Math.round(from.x/step)*step,y:Math.round(from.y/step)*step},end={x:Math.round(to.x/step)*step,y:Math.round(to.y/step)*step},queue=[s],parents=new Map([[key(s.x,s.y),null]]);let found=null;
 for(let i=0;i<queue.length&&i<6500;i++){const p=queue[i];if(dist(p,end)<step*1.5){found=p;break;}for(const [dx,dy]of[[step,0],[-step,0],[0,step],[0,-step]]){const n={x:p.x+dx,y:p.y+dy},k=key(n.x,n.y);if(parents.has(k)||Math.abs(n.x-from.x)>1800||Math.abs(n.y-from.y)>2200||blocked(n.x,n.y,12))continue;parents.set(k,p);queue.push(n);}}
 if(!found)return [];const path=[];while(found){path.unshift(found);found=parents.get(key(found.x,found.y));}path.shift();path.push({x:to.x,y:to.y});return path;
}
export class FollowingTrail {
 constructor(raw){
  const valid=raw?.id===TRAIL_ID&&(phases.includes(raw.phase)||raw.phase==='intruder'),old=valid&&(raw.version||1)<2;
  const phase=valid?(old&&['intruder','confrontation'].includes(raw.phase)?'leave-office':(raw.version||1)<4&&raw.phase==='confrontation'?'encounter':raw.phase):'available';
  const origin=valid&&safePose(raw.routeOrigin)?{...raw.routeOrigin}:old&&phase==='tail'&&raw.along>0?legacyTruckPose(raw.along):null;
  const total=transporterPath(origin).at(-1).d,afterTail=valid&&!['available','boarding','tail','arrival'].includes(phase);
  const along=old?(afterTail?total:phase==='tail'?0:clamp(raw.along||0,0,total)):valid?clamp(raw.along||0,0,total):0;
  this.state={id:TRAIL_ID,version:4,detour:valid&&phase==='tail'&&safePose(raw.detour)&&Number.isFinite(raw.detour.a)&&Number.isFinite(raw.detour.goalAlong)?copy(raw.detour):null,phase,elapsed:valid&&Number.isFinite(raw.elapsed)?Math.max(0,raw.elapsed):0,inspected:valid&&!!raw.inspected,followRemark:valid&&!!raw.followRemark,crateUnlocked:valid&&!!raw.crateUnlocked,gatesBroken:valid&&!!raw.gatesBroken,laptop:valid&&!!raw.laptop,keys:valid&&!!raw.keys,pickups:valid?clamp(raw.pickups||0,0,2):0,routeOrigin:origin,along,truckSpeed:valid?clamp(raw.truckSpeed||0,0,110):0,suspicion:valid?clamp(raw.suspicion||0,0,1):0,lost:valid?clamp(raw.lost||0,0,8):0,guardTime:valid&&Number.isFinite(raw.guardTime)?raw.guardTime:0,gateOpen:valid?clamp(raw.gateOpen||0,0,1):0,enteredAt:valid&&Number.isFinite(raw.enteredAt)?Math.max(0,raw.enteredAt):0,boostShout:valid&&!!raw.boostShout,pandaShoutPending:valid&&(raw.pandaShoutPending===true||(raw.version||1)<3&&['gate-pan','gate-return'].includes(phase)),checkpoint:valid&&['tail','stealth','escape'].includes(raw.checkpoint?.kind)?copy(raw.checkpoint):null,vaultReturn:valid&&phases.includes(raw.vaultReturn)?raw.vaultReturn:'stealth',guardLine:valid&&!!raw.guardLine,reason:valid&&typeof raw.reason==='string'?raw.reason:'',warning:valid?raw.warning||null:null,chaser:valid&&safePose(raw.chaser)?{...raw.chaser}:null,supporters:valid&&Array.isArray(raw.supporters)?raw.supporters.filter(safePose).slice(0,2).map(p=>({...p})):[],bust:valid?clamp(raw.bust||0,0,PURSUIT.captureSeconds):0,grace:valid?clamp(raw.grace||0,0,3):0};
  if(old&&['escape-car','gate-pan','gates'].includes(phase)&&this.state.chaser&&!this.state.supporters.length)this.state.supporters=[-1,1].map(sign=>({...this.state.chaser,x:this.state.chaser.x+sign*60,y:this.state.chaser.y+75}));
  this.dialogueQueued=false;this.chasePaths=[[],[],[]];this.repaths=[0,0,0];this.gateDebrisAge=raw?.gatesBroken?3:0;this.fresh=!valid;this.oldLayout=old;
 }
 get phase(){return this.state.phase;}
 get active(){return !['available','complete'].includes(this.phase);}
 get locked(){return ['boarding','arrival','vault','evidence','encounter','guard-warning','confrontation','panda-pan','panda-return','gate-pan','gate-return','failed'].includes(this.phase);}
 get ambientAllowed(){return this.phase==='guard-warning';}
 get pursued(){return ['escape-car','gate-pan','gate-return','gates'].includes(this.phase);}
 get pursuit(){return {bust:this.state.bust};}
 get path(){return transporterPath(this.state.routeOrigin);}
 get guards(){return (['entrance','stealth','office'].includes(this.phase)||this.phase==='vault'&&this.state.vaultReturn==='stealth')?GUARD_ROUTES.map((_,i)=>patrolPose(i,this.state.guardTime)):[];}
 get gateGuard(){return ['tail','arrival','entrance'].includes(this.phase)?{id:'farm-gate-guard',name:'Stranger',x:1510,y:3130,a:Math.PI/2,walk:0,alpha:1}:null;}
 get chasers(){return this.state.chaser?[this.state.chaser,...this.state.supporters]:[];}
 get actors(){const a=[...this.guards];if(this.gateGuard)a.push(this.gateGuard);if(['encounter','guard-warning','confrontation','panda-pan','panda-return','escape-car','gate-pan','gate-return','gates'].includes(this.phase))a.push(...this.chasers.map((p,i)=>({...p,id:i?'farm-pursuer-'+i:'farm-pursuer',name:'Stranger',alpha:1,walk:this.locked?0:this.state.elapsed*12})));if(this.phase==='boarding')a.push({id:'transporter-driver',name:'Stranger',...transporterDriverPose(this.state.elapsed)});return a;}
 get transporter(){if(['available','boarding'].includes(this.phase))return {...REPAIR_TRANSPORTER};if(this.phase==='tail'&&this.state.detour){const d=this.state.detour;return {...REPAIR_TRANSPORTER,x:d.x,y:d.y,angle:d.a};}const p=this.phase==='complete'?{x:1190,y:3500,a:Math.PI}:truckPose(this.state.along,this.state.routeOrigin);return {...REPAIR_TRANSPORTER,x:p.x,y:p.y,angle:p.a};}
 sync(g){this.game=g;g.free=!this.active;g.done=!this.active;g.stage=this.phase==='available'?13:this.phase==='complete'?25:14+Math.max(0,phases.indexOf(this.phase)-1);}
 transition(phase,g){this.state.phase=phase;this.state.elapsed=0;this.dialogueQueued=false;this.sync(g);g.emit('save');}
 attach(g,enabled){if(this.fresh&&!g.interior&&inFarm(g.actor)){Object.assign(g.actor,{x:1710,y:3280,speed:0});Object.assign(g.player,{x:g.actor.x,y:g.actor.y});g.syncPookie();}if(this.oldLayout&&!g.interior&&['stealth','office'].includes(this.phase)&&!inFarm(g.player)){g.inCar=false;g.onBike=false;Object.assign(g.player,VAULT_CRATE.end);this.state.phase='stealth';this.state.guardTime=0;}if(this.oldLayout&&g.interior==='farm-office'&&this.phase==='escape-car'){this.state.phase='leave-office';this.state.chaser=null;this.state.supporters=[];this.state.bust=0;}if(this.oldLayout&&!g.interior&&['stealth','office'].includes(this.phase)&&!inCrop(g.player)&&this.guards.some(p=>detects(p,g.player))){const patches=CROP_PATCHES.map(p=>({x:p.x+p.w/2,y:p.y+p.h/2})).sort((a,b)=>dist(a,g.player)-dist(b,g.player));Object.assign(g.player,patches[0]);g.syncPookie();}if(this.oldLayout&&this.pursued){for(const c of this.chasers){const clear=p=>c.room?!interiorBlocked(c.room,p.x,p.y,11):inFarm(p)&&!g.worldBlocked(p.x,p.y,11);if(clear(c))continue;let found=null;for(let d=28;d<=196&&!found;d+=28)for(let i=0;i<8;i++){const p={x:c.x+Math.cos(i*Math.PI/4)*d,y:c.y+Math.sin(i*Math.PI/4)*d};if(clear(p)){found=p;break;}}if(found)Object.assign(c,found);else Object.assign(c,ENCOUNTER_GUARDS[0],{room:null});}}if(enabled){if(this.phase==='leave-office'&&!g.interior)this.prepareEncounter(g);this.sync(g);}}
 checkpoint(kind,g){const outside=kind==='stealth'?farmCheckpointPose(g):null;if(kind==='stealth'&&!outside)return false;this.state.checkpoint={kind,player:kind==='stealth'?outside:{...g.player},interior:kind==='stealth'?null:g.interior,inCar:kind==='stealth'?false:g.inCar,onBike:kind==='stealth'?false:g.onBike,activeVehicle:g.activeVehicle,activeBike:g.activeBike,vehicles:Object.fromEntries([...VEHICLE_IDS,'bicycle','motocross'].map(id=>[id,{...g[id],speed:0}])),boost:g.pandaBoost.snapshot(),gatesBroken:this.state.gatesBroken,along:this.state.along};}
 start(g){if(this.phase!=='available')return false;this.checkpoint('tail',g);g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.actor.speed=0;g.resetDrivingInputs(true);Object.assign(this.state,{routeOrigin:null,along:0,truckSpeed:0,gateOpen:0,enteredAt:0,suspicion:0,lost:0});this.transition('boarding',g);return true;}
 objective(g){const m={mission:3,missionTitle:'Following the Trail',story:true,kind:'interact',totalSteps:8};
  if(this.phase==='available')return {...m,...WARD_MISSION_POINT,available:true,title:'Following the Trail',hint:'Inspect the empty transporter, then activate the pink circle at Ward Autos.',step:1};
  if(['boarding','tail','arrival'].includes(this.phase))return {...m,...this.transporter,kind:'follow',title:'Follow the transporter.',hint:'Keep your distance. Don’t get too close.',step:2};
  if(this.phase==='entrance'||this.phase==='vault')return {...m,...VAULT_CRATE.start,hideWaypoint:true,title:'Find another way into the farm.',hint:'Search the perimeter for alternative access points.',step:3};
  if(this.phase==='stealth')return {...m,...FARM_OFFICE_DOOR,title:'Search for evidence.',hint:'Search the compound for clues. Crops can be used for concealment.',step:4};
  if(['office','evidence'].includes(this.phase))return {...m,x:275,y:210,room:'farm-office',hideWaypoint:true,title:'Look around for evidence.',hint:'Investigate your surroundings.',step:5};
  if(this.phase==='leave-office')return {...m,...INTERIORS['farm-office'].exit,room:'farm-office',title:'Leave the office.',hint:'Head back outside.',step:5};
  if(['encounter','guard-warning','confrontation','panda-pan','panda-return','escape-car'].includes(this.phase))return {...m,...(g.interior==='farm-office'?{...INTERIORS['farm-office'].exit,room:'farm-office'}:g.panda),kind:'car',title:'Get into the Panda!',hint:'ESCAPE THE FARM! Reach the Panda and keep clear of the guards.',step:6};
  if(['gate-pan','gate-return','gates'].includes(this.phase))return {...m,...FARM_GATE,kind:'drive',title:'Smash through the farm gates!',hint:'Hold BOOST on mobile or F on your keyboard. Build speed, then hit the gates.',step:7};
  if(this.phase==='complete')return {mission:4,story:true,available:true,kind:'interact',...HOME,room:'home',title:'Bring the laptop home.',hint:'Return home in your own time. The next mission is not available yet.'};return null;
 }
 actionLabel(g){if(this.locked||g.circuit.active)return '';if(this.state.crateUnlocked&&!g.riding&&!g.interior&&!inFarm(g.player)&&dist(g.player,VAULT_CRATE.start)<65)return 'CLIMB CRATE';if(this.phase==='available'&&!g.interior){if(dist(g.actor,WARD_MISSION_POINT)<48)return 'START FOLLOWING THE TRAIL';if(!g.riding&&dist(g.player,this.transporter)<116&&!this.state.inspected)return 'INSPECT TRANSPORTER';}if(!g.riding&&!g.interior&&!this.state.keys&&inFarm(g.panda)&&dist(g.player,g.panda)<105)return 'LOCKED';if(this.phase==='office'&&g.interior==='farm-office'&&dist(g.player,{x:275,y:210})<60)return 'COLLECT EVIDENCE';if(this.phase==='complete'&&g.interior==='home'&&dist(g.player,BROTHERS_POINT)<100)return 'LAPTOP · NEXT MISSION';return '';}
 act(g){const label=this.actionLabel(g);if(!label)return false;if(label==='START FOLLOWING THE TRAIL')return this.start(g);if(label==='INSPECT TRANSPORTER'){this.state.inspected=true;g.emit('extraDialog',{lines:[['Charlie','FOLLOWING THE TRAIL','That’s it!']]});g.emit('save');return true;}if(label==='CLIMB CRATE'){this.state.vaultReturn=['entrance','stealth'].includes(this.phase)?'stealth':this.phase;g.inCar=false;g.onBike=false;Object.assign(g.player,VAULT_CRATE.start,{a:-Math.PI/4});g.resetDrivingInputs(true);this.transition('vault',g);return true;}if(label==='LOCKED'){g.emit('extraDialog',{lines:[['Charlie','LOCKED','Locked']]});return true;}if(label==='COLLECT EVIDENCE'){this.state.laptop=true;this.state.keys=true;this.state.pickups=0;this.transition('evidence',g);this.resume(g);return true;}if(label==='LAPTOP · NEXT MISSION'){g.emit('extraDialog',{lines:[['Charlie','HOME','I should show the boys what I found. The next mission is not available yet.']]});return true;}return false;}
 resume(g){if(this.phase==='evidence')for(const [i,id]of['laptop','panda-keys'].entries())if(i>=this.state.pickups)g.emit('missionItem',{id,name:id==='laptop'?'Laptop':'Panda Keys',typeLabel:'ITEM ACQUIRED'});if(this.phase==='guard-warning')this.restoreWarning(g);if(this.phase==='confrontation')this.beat(g);if(this.phase==='failed')g.emit('missionFailed',{reason:this.state.reason});}
 pickupDone(id,g){if(this.phase!=='evidence'||id!==['laptop','panda-keys'][this.state.pickups])return;this.state.pickups++;g.emit('save');if(this.state.pickups===2){this.checkpoint('escape',g);this.state.chaser=null;this.state.supporters=[];this.transition('leave-office',g);}}
 prepareEncounter(g){this.state.chaser={...ENCOUNTER_GUARDS[0],a:-Math.PI/2,room:null};this.state.supporters=ENCOUNTER_GUARDS.slice(1).map(p=>({...p,a:-Math.PI/2,room:null}));g.actor.speed=0;g.resetDrivingInputs(true);this.transition('encounter',g);}
 beginWarning(g){g.speech.active=null;g.speech.queue=[];const index=this.chasers.reduce((best,p,i,a)=>p.y<a[best].y?i:best,0);this.state.warning={speaker:'Stranger',actor:index?'farm-pursuer-'+index:'farm-pursuer',text:'You again!',tag:'m3:office-warning',remaining:3,deferIfAbsent:true};this.transition('guard-warning',g);this.restoreWarning(g);}
 restoreWarning(g){const line=this.state.warning;if(line&&line.remaining>0&&!g.speech.hasTag(line.tag))g.speech.enqueue(line);}
 beat(g){if(this.dialogueQueued)return;this.dialogueQueued=true;g.emit('extraDialog',{lines:[['Charlie','FOLLOWING THE TRAIL','Uh-oh…',{after:'story:m3-confrontation'}]]});}
 dialogueDone(key,g){if(key==='confrontation'&&this.phase==='confrontation'){this.state.grace=0;this.state.bust=0;g.resetDrivingInputs(true);this.transition('panda-pan',g);}}
 dismissPanda(g){if(this.phase!=='panda-pan'||this.state.elapsed<1.3)return false;g.resetDrivingInputs(true);this.transition('panda-return',g);return true;}
 onEnterInterior(id,g){if(id==='farm-office'&&this.phase==='stealth')this.transition('office',g);}
 onLeaveInterior(id,g){if(id!=='farm-office')return;if(this.phase==='leave-office')this.prepareEncounter(g);else if(this.phase==='office')this.transition('stealth',g);}
 onVehicleEnter(id,g){if(id==='panda'&&this.phase==='escape-car'){g.pandaBoost.refill();g.garage.unlock('panda',g);if(!g.events.some(e=>e.type==='vehicleUnlock'&&e.id==='panda'))g.emit('vehicleUnlock',{id:'panda',first:false,line:VEHICLE_NOTES.panda.line});g.car.speed=0;g.resetDrivingInputs(true);this.state.pandaShoutPending=true;this.transition('gate-pan',g);}}
 dismissGate(g){if(this.phase!=='gate-pan'||this.state.elapsed<1.3)return false;g.resetDrivingInputs(true);this.transition('gate-return',g);return true;}
 trafficWait(car){if(this.phase!=='tail')return false;const t=this.transporter,a=car.roadPose?.a??car.a??0,dx=t.x-car.x,dy=t.y-car.y;return Math.cos(a-t.angle)>.35&&dx*Math.cos(a)+dy*Math.sin(a)>0&&dx*Math.cos(a)+dy*Math.sin(a)<240&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<43;}
 waitsFor(car,t){const a=t.angle,dx=car.x-t.x,dy=car.y-t.y,front=dx*Math.cos(a)+dy*Math.sin(a),side=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a)),heading=car.roadPose?.a??car.a??0,same=Math.cos(heading-a);if(front<=0)return false;if(same>.35)return front<190&&side<43;if(front>300||same<-.5&&side>=43)return false;const speed=car.roadSpeed??car.speed??0,vx=Math.cos(heading)*speed-Math.cos(a)*TRAIL_CONFIG.cruise,vy=Math.sin(heading)*speed-Math.sin(a)*TRAIL_CONFIG.cruise,seconds=clamp(-(dx*vx+dy*vy)/(vx*vx+vy*vy||1),0,1.8),px=dx+vx*seconds,py=dy+vy*seconds;return Math.abs(px*Math.cos(a)+py*Math.sin(a))<110&&Math.abs(-px*Math.sin(a)+py*Math.cos(a))<43;}
 blocked(x,y,r,ignore=null){if(gateBlocked(x,y,r,this.state.gateOpen,this.state.gatesBroken))return true;if(ignore==='trail-transporter')return false;const t=this.transporter,a=t.angle||0,dx=x-t.x,dy=y-t.y;return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<77+r&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<27+r;}
 impact(from,to,speed,g){if(this.state.gatesBroken||!this.state.keys||this.state.gateOpen>.96)return false;const crosses=(from.x-FARM_GATE.x)*(to.x-FARM_GATE.x)<=0||Math.abs(to.x-FARM_GATE.x)<30;if(!crosses||Math.abs(to.y-FARM_GATE.y)>FARM_GATE.width/2+20||g.activeVehicle!=='panda'||Math.abs(speed)<=TRAIL_CONFIG.gateSpeed)return false;this.state.gatesBroken=true;this.state.gateOpen=0;this.gateDebrisAge=0;g.emit('farmGateImpact');g.emit('save');return true;}
 fail(g,reason){if(!this.active||this.phase==='failed')return false;this.state.reason=reason;g.actor.speed=0;g.resetDrivingInputs(true);this.transition('failed',g);g.emit('missionFailed',{reason});return true;}
 retry(g){if(this.phase!=='failed'||!this.state.checkpoint)return false;const cp=this.state.checkpoint;for(const[id,p]of Object.entries(cp.vehicles||{}))if(g[id])Object.assign(g[id],p,{speed:0});const respawn=cp.kind==='stealth'?farmCheckpointPose(g):cp.player;if(!respawn)return false;Object.assign(g.player,respawn);g.interior=cp.kind==='stealth'?null:cp.interior;g.insideShop=false;g.inCar=cp.inCar;g.onBike=cp.onBike;g.activeVehicle=cp.activeVehicle;g.activeBike=cp.activeBike;g.arrested=false;g.destroyed=null;g.repair=null;g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.resetDrivingInputs(true);g.clearGhost();g.pandaBoost.refill();g.speech.active=null;g.speech.queue=[];Object.assign(this.state,{bust:0,grace:0,suspicion:0,lost:0,guardTime:0,along:cp.along||0,truckSpeed:0,gatesBroken:!!cp.gatesBroken,gateOpen:0,enteredAt:0,boostShout:false,pandaShoutPending:false,laptop:cp.kind==='escape',keys:cp.kind==='escape',pickups:cp.kind==='escape'?2:0,chaser:null,supporters:[],warning:null});if(cp.kind==='tail'){this.state.routeOrigin=null;this.state.along=0;this.state.detour=null;}this.chasePaths=[[],[],[]];this.repaths=[0,0,0];this.transition(cp.kind==='tail'?'boarding':cp.kind==='stealth'?'entrance':'leave-office',g);g.syncPookie();g.emit('scene');g.emit('save');return true;}
 chase(dt,g){const protectedTime=Math.min(dt,this.state.grace),captureDt=dt-protectedTime;this.state.grace=Math.max(0,this.state.grace-dt);const room=g.interior||null,target=g.actor;let close=false;
  for(const [i,c]of this.chasers.entries()){
   if(c.room!==room){c.doorWait=(c.doorWait||0)+dt;if(c.doorWait>1){Object.assign(c,room?{x:216+i*34,y:390,a:-Math.PI/2,room}:{x:FARM_OFFICE_DOOR.x+(i-1)*35,y:FARM_OFFICE_DOOR.y+40,room:null});c.doorWait=0;this.chasePaths[i]=[];this.repaths[i]=0;}continue;}
   const blocked=(x,y,r)=>room?interiorBlocked(room,x,y,r):g.worldBlocked(x,y,r);this.repaths[i]-=dt;
   if(this.repaths[i]<=0){this.repaths[i]=.7+i*.05;this.chasePaths[i]=walkingPath(c,target,blocked);}
   const path=this.chasePaths[i];let goal=path[0]||target;if(dist(c,goal)<16){path.shift();goal=path[0]||target;}
   const a=Math.atan2(goal.y-c.y,goal.x-c.x),v=TRAIL_CONFIG.pursuerSpeed*dt,dx=Math.cos(a)*v,dy=Math.sin(a)*v;if(!blocked(c.x+dx,c.y,11))c.x+=dx;if(!blocked(c.x,c.y+dy,11))c.y+=dy;c.a=a;
   if(dist(c,target)<(g.inCar?PURSUIT.captureRadius:PURSUIT.footRadius))close=true;
  }
  if(captureDt>1e-9){this.state.bust=clamp(this.state.bust+(close?captureDt:-captureDt*PURSUIT.captureDrain),0,PURSUIT.captureSeconds);if(this.state.bust>=PURSUIT.captureSeconds-1e-8)this.fail(g,'The guards caught you!');}
 }
 step(dt,g){this.gateDebrisAge=Math.min(3,this.gateDebrisAge+dt);if(!this.active)return;if(['tail','entrance'].includes(this.phase)&&!g.interior&&inFarm(g.actor))return this.fail(g,'The guard spotted you at the gate!');const s=this.state;s.elapsed+=dt;
  if(!['boarding','tail','arrival','failed'].includes(this.phase)&&s.along>0&&s.along<this.path.at(-1).d)s.along=Math.min(this.path.at(-1).d,s.along+55*dt);
  if(this.phase==='boarding'&&s.elapsed>=BOARDING_SECONDS)this.transition('tail',g);
  else if(this.phase==='tail'){
   const previousAlong=s.along;
   const t=this.transporter,look=truckPose(s.along+150,s.routeOrigin),heading=t.angle,obstacles=[...g.traffic,...g.vehicles.filter(v=>!g.inCar||v!==g.car),...(g.riding?[g.actor]:[])],stop=obstacles.some(v=>this.waitsFor(v,t));
   if(!driveTransporterDetour(this,g,dt)){
   const turn=Math.abs(Math.atan2(Math.sin(Math.atan2(look.y-t.y,look.x-t.x)-heading),Math.cos(Math.atan2(look.y-t.y,look.x-t.x)-heading))),body={...t,a:heading,speed:s.truckSpeed,navLength:154,navWidth:54},target=stop?0:obstacleSpeed(body,obstacles,TRAIL_CONFIG.cruise*(1-Math.min(.42,turn*.55)));s.truckSpeed+=clamp(target-s.truckSpeed,-120*dt,45*dt);const next=truckPose(s.along+s.truckSpeed*dt,s.routeOrigin);if(bodyClear({worldBlocked:(x,y,r)=>g.worldBlocked(x,y,r,'trail-transporter')},body,next,obstacles))s.along=Math.min(this.path.at(-1).d,s.along+s.truckSpeed*dt);else s.truckSpeed=Math.max(0,s.truckSpeed-120*dt);
   noteTransporterObstruction(this,g,dt,Math.abs(s.along-previousAlong),stop||s.truckSpeed<.5);}
   if(!s.followRemark&&s.along>previousAlong+.001){s.followRemark=true;g.emit('ambient',{speaker:'Charlie',text:'I should follow it!'});g.emit('save');}
   if(s.elapsed>TRAIL_CONFIG.grace){const d=dist(g.mapActor,t);s.suspicion=clamp(s.suspicion+(d<TRAIL_CONFIG.near?TRAIL_CONFIG.suspicionRate:-TRAIL_CONFIG.drain)*dt,0,1);s.lost=d>TRAIL_CONFIG.far?s.lost+dt:Math.max(0,s.lost-dt*2);if(s.suspicion>=1)return this.fail(g,'You got too close!');if(s.lost>=TRAIL_CONFIG.lostSeconds)return this.fail(g,'You lost the transporter!');}
   if(dist(t,FARM_GATE)<285||s.along>=this.path.at(-1).d){g.actor.speed=0;g.resetDrivingInputs(true);s.enteredAt=0;s.gateOpen=0;this.transition('arrival',g);}
  }
  else if(this.phase==='arrival'){
   if(!s.enteredAt){s.gateOpen=clamp((s.elapsed-1.1)/1.1,0,1);if(s.gateOpen>=1)s.along=Math.min(this.path.at(-1).d,s.along+95*dt);if(inFarm(this.transporter)&&this.transporter.x<1460)s.enteredAt=s.elapsed;}
   else{s.along=Math.min(this.path.at(-1).d,s.along+75*dt);s.gateOpen=clamp(1-(s.elapsed-s.enteredAt),0,1);if(s.elapsed-s.enteredAt>=1.8){s.crateUnlocked=true;this.transition('entrance',g);}}
  }
  else if(this.phase==='entrance'){s.guardTime+=dt;if(!s.guardLine&&dist(g.actor,FARM_GATE)<350){s.guardLine=true;g.emit('ambient',{speaker:'Stranger',actor:'farm-gate-guard',text:'Private property, kid. Get lost.'});g.emit('save');}}
  else if(this.phase==='vault'){s.guardTime+=dt;const t=clamp(s.elapsed/1.25,0,1),a=VAULT_CRATE.start,b=VAULT_CRATE.end;Object.assign(g.player,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:-Math.PI/4,walk:Math.sin(t*Math.PI)*3});if(t>=1){if(s.vaultReturn!=='stealth')this.transition(s.vaultReturn,g);else{if(!inFarm(g.panda))Object.assign(g.panda,CAR_SPAWNS.panda,{speed:0});this.transition('stealth',g);this.checkpoint('stealth',g);}g.emit('ambient',{speaker:'Charlie',text:'What am I doing…'});g.syncPookie();}}
  else if(['stealth','office'].includes(this.phase)){s.guardTime+=dt;if(!g.interior&&!inCrop(g.player)&&this.guards.some(p=>detects(p,g.player)))return this.fail(g,'A guard spotted you!');}
  else if(this.phase==='encounter'&&s.elapsed>=.8)this.beginWarning(g);
  else if(this.phase==='guard-warning'&&s.warning&&!g.speech.blocked&&!g.speech.hasTag(s.warning.tag)){s.warning=null;this.transition('confrontation',g);this.beat(g);}
  else if(this.phase==='panda-pan'){g.actor.speed=0;}
  else if(this.phase==='panda-return'){g.actor.speed=0;if(s.elapsed>=.8)this.transition('escape-car',g);}
  else if(this.phase==='gate-pan'){g.actor.speed=0;}
  else if(this.phase==='gate-return'){g.actor.speed=0;if(s.elapsed>=.8){s.grace=3;this.transition('gates',g);if(s.pandaShoutPending){s.pandaShoutPending=false;g.emit('ambient',{speaker:'Stranger',actor:'farm-pursuer',text:'He’s taking the Panda!'});g.emit('save');}}}
  else if(this.pursued){if(s.gatesBroken&&!g.interior&&!inFarm(g.actor)){this.complete(g);return;}this.chase(dt,g);}
 }
 onBoostStarted(g){if(!this.pursued||!g.inCar||g.activeVehicle!=='panda'||this.state.boostShout)return false;this.state.boostShout=true;const line={speaker:'Charlie',text:'AAAAAHHHHH!',tag:'m3:boost-shout'};
  // This reaction belongs to the button press, ahead of any pending guard bark.
  if(g.speech.active)g.speech.queue.unshift(g.speech.active);g.speech.active=null;g.speech.queue.unshift({...line,id:++g.speech.sequence});g.emit('ambient',line);g.emit('save');return true;
 }
 complete(g){if(this.phase==='complete')return false;g.speech.queue=g.speech.queue.filter(p=>p.tag!=='m3:boost-shout');if(g.speech.active?.tag==='m3:boost-shout')g.speech.active=null;g.events=g.events.filter(e=>e.tag!=='m3:boost-shout');const d=g.adventure.data;d.missionAwards??={};const earned=d.missionAwards[TRAIL_ID]?0:TRAIL_CONFIG.respect;if(earned){d.respect=(d.respect||0)+earned;d.missionAwards[TRAIL_ID]=earned;}this.state.bust=0;this.state.chaser=null;this.state.supporters=[];this.transition('complete',g);g.emit('missionPassed',{title:'Following the Trail',respect:earned,totalRespect:d.respect||0});g.emit('save');return true;}
 snapshot(){const s=copy(this.state);if(s.warning){const speech=this.game?.speech,line=speech?.active?.tag===s.warning.tag?speech.active:speech?.queue.find(l=>l.tag===s.warning.tag);if(line)s.warning.remaining=line.remaining??3;else if(!speech?.blocked)s.warning.remaining=0;}return s;}
}
