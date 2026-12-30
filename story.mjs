import {ACT} from './act.mjs?v=112';
import {ArmchairSeat} from './armchair.mjs?v=153';
import {ActTwoStory} from './act-two-story.mjs?v=151';
import {vehicleExitPose} from './vehicle-exit.mjs?v=151';
import {TheSting} from './the-sting.mjs?v=153';
import {GrandTheftAudi} from './grand-theft-audi.mjs?v=153';
import {FollowingTrail} from './following-trail.mjs?v=153';
import {SIZE,HOME} from './borough-layout.mjs?v=148';
import {VEHICLE_NOTES} from './home-garage.mjs?v=153';
import {ARMCHAIR_POSE,HOME_STANDING_POSE,RISE_SECONDS,CONTROLLER_DROP_AT,risePose} from './home-scene.mjs?v=145';
import {FamiliarCar,BROTHERS_POINT,WARD_MISSION_POINT,REPAIR_TRANSPORTER} from './familiar-car.mjs?v=151';

export const STORY_ID='phase2-the-ball';
export const STORY_CONFIG={respect:10,pursuitSpeedRatio:.94,openingSpeed:155,boardingSeconds:2.8,pursuitDelay:3};
export const BALL={x:5615,y:5410};
export const BALL_PARK={x:5540,y:5245,a:Math.PI/2};
export const TRANSPORTER={x:5852,y:5400,w:218,h:76};
export const SALOON_PARKS=[{x:6015,y:5315,a:-Math.PI/2},{x:6035,y:5185,a:-Math.PI/2}];
export const SOFA_POSE=ARMCHAIR_POSE; // Historical export retained for saved/test clients.
export const STANDING_POSE=HOME_STANDING_POSE;
export const BROTHERS=[{name:'Lewis',color:'#d9b56f',end:{x:210,y:259},delay:0},{name:'Isaac',color:'#9ac6a2',end:{x:184,y:296},delay:.4}];
export const STORY_DIALOGUE={
 opening:[
  ['Lewis','THE BALL','Charlie! We’ve kicked our football over the fence down by the lakes!'],
  ['Isaac','THE BALL','We were going to get it, but there’s these really scary blokes in there! They’ve got masks on!'],
  ['Lewis','THE BALL','They’re all dressed in black! Please can you go and get it?'],
  ['Charlie','THE BALL','Oh, for God’s sake. Fine! You two owe me.']
 ],
 found:[['Charlie','THE BALL','There you are!']],
 confrontation:[['Stranger','THE BALL','OI! What are you doing in here?'],['Charlie','THE BALL','I’m just getting our ball!'],['Stranger','THE BALL','You shouldn’t be here, kid.']]
};
export const missions=[
 {mission:1,kind:'scene',title:'The Ball',hint:'A quiet morning at home.'},
 {mission:1,kind:'car',title:'Get into Gertrude.',hint:'Leave the living room and get into Gertrude on the driveway.'},
 {mission:1,kind:'interact',title:'Retrieve the ball.',hint:'Take Gertrude to Nene Works then try to find your brothers’ ball.'},
 {mission:1,kind:'scene',title:'Retrieve the ball.',hint:'Football collected.'},
 {mission:1,kind:'scene',title:'The Ball',hint:'Someone has noticed Charlie.'},
 {mission:1,kind:'car',title:'Lose the pursuers!',hint:'Run back to Gertrude. The strangers are heading for their cars!'},
 {mission:1,kind:'escape',title:'Lose the pursuers!',hint:'Break both cars’ line of sight and stay out of sight. You can escape anywhere.'}
];
export const missionNames=['','THE BALL','A FAMILIAR CAR','FOLLOWING THE TRAIL','GRAND THEFT AUDI','THE STING'];
const PHASES=['dormant','available','opening','opening-dialog','opening-rise','get-car','ball','found','pickup','emergence','confrontation','getaway','chase','failed','complete'];
const STAGES={dormant:0,available:0,opening:0,'opening-dialog':0,'opening-rise':0,'get-car':1,ball:2,found:3,pickup:3,emergence:4,confrontation:4,getaway:5,chase:6,failed:6,complete:7};
const copy=v=>JSON.parse(JSON.stringify(v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pose=p=>p&&[p.x,p.y,p.a??0].every(Number.isFinite)&&p.x>25&&p.x<SIZE.width-25&&p.y>25&&p.y<7175;
const car=(p,i)=>({type:'police',criminal:true,locked:true,name:'Black saloon',color:'#11141d',...p,hp:100,speed:0,path:[],repath:0,stuck:0,last:{x:p.x,y:p.y},id:'mission-saloon-'+i});
export const isGameSave=s=>!!s&&s.version===4&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=1000;

function travel(path,metres){let previous=path[0];for(const next of path.slice(1)){const length=distance(previous,next);if(metres<=length){const f=length?metres/length:1;return {x:previous.x+(next.x-previous.x)*f,y:previous.y+(next.y-previous.y)*f,a:Math.atan2(next.y-previous.y,next.x-previous.x),walk:metres*.12,arrived:false};}metres-=length;previous=next;}return {...previous,a:Math.PI,walk:0,arrived:true};}

export class MainStory {
 constructor(raw=null,{legacy=false}={}){
  const valid=raw?.id===STORY_ID&&PHASES.includes(raw.phase);
  this.state={id:STORY_ID,version:1,phase:valid?raw.phase:legacy?'available':'dormant',elapsed:valid&&Number.isFinite(raw.elapsed)?Math.max(0,raw.elapsed):0,ball:valid&&raw.ball===true,introduced:valid&&raw.introduced===true,driveLine:valid&&raw.driveLine===true,carOrigin:valid&&pose(raw.carOrigin)?copy(raw.carOrigin):null,checkpoint:valid&&pose(raw.checkpoint?.player)&&pose(raw.checkpoint?.rs3)?copy(raw.checkpoint):null,attempts:valid&&Number.isInteger(raw.attempts)?Math.max(0,raw.attempts):0,reason:valid&&typeof raw.reason==='string'?raw.reason:''};
  this.state.version=3;this.state.arrivalParked=valid&&raw.arrivalParked===true;this.legacyJourney=valid&&(raw.version||1)<3;this.state.controllerDropped=valid&&(raw.controllerDropped===true||raw.controllerDropped===undefined&&!['dormant','available','opening','opening-dialog'].includes(raw.phase));
  this.state.brothersGaming=valid&&raw.brothersGaming===true;
  this.followup=new FamiliarCar(valid&&raw.phase==='complete'?raw.mission2:null);this.trail=new FollowingTrail(valid?raw.mission3:null);this.audi=new GrandTheftAudi(valid?raw.mission4:null);this.sting=new TheSting(valid?raw.mission5:null);
  // Act 2 carries on where Act 1's finished story stopped.
  this.two=ACT>1&&this.sting.complete?new ActTwoStory(raw?.two):null;
  // Before that, a seat at home is the way into it.
  this.seat=ACT>1?null:new ArmchairSeat(raw?.seat);
  this.cars=SALOON_PARKS.map(car);
  if(valid&&Array.isArray(raw.cars))for(let i=0;i<2;i++)if(pose(raw.cars[i]))Object.assign(this.cars[i],{x:raw.cars[i].x,y:raw.cars[i].y,a:raw.cars[i].a,speed:0});
  this.pursuit={cars:this.cars,grace:3,bust:0,escape:0,seen:false,age:0};
  this.pursuit.age=Number.isFinite(raw?.pursuit?.age)?Math.max(0,raw.pursuit.age):this.phase==='chase'?30:0;
  if(valid&&raw.pursuit)for(const key of ['bust','escape','grace'])if(Number.isFinite(raw.pursuit[key]))this.pursuit[key]=clamp(raw.pursuit[key],0,key==='escape'?12:3);
  if(['found','pickup','emergence','confrontation','getaway','chase','failed'].includes(this.state.phase)&&!this.state.checkpoint){this.state.phase='ball';this.state.ball=false;}
  if(this.state.phase==='complete')this.state.ball=!this.followup.returnedBall;
  this.dialogueQueued=false;
 }
 get phase(){return this.state.phase;}
 get fifth(){return this.fourth&&this.audi.phase==='complete';}
 get fourth(){return this.third&&(this.trail.phase==='complete'||this.trail.phase==='vault'&&this.trail.state.vaultReturn==='complete');}
 get ambientAllowed(){if(this.two)return this.two.ambient;return this.fifth?this.sting.ambientAllowed:this.fourth?this.audi.ambientAllowed:this.third?this.trail.ambientAllowed:this.phase==='complete'&&(this.followup.waiting||this.followup.alerting);}
 get third(){return this.phase==='complete'&&this.followup.phase==='complete';}
 get pursuit(){return this.third&&this.trail.pursued?this.trail.pursuit:this._pursuit;}
 set pursuit(value){this._pursuit=value;}
 get stage(){return STAGES[this.phase];}
 get present(){return this.phase!=='dormant';}
 get hasBall(){return this.state.ball;}
 get active(){if(this.two?.active)return true;return this.phase==='complete'?(this.fifth?this.sting.active:this.fourth?this.audi.active:this.third?this.trail.active:this.followup.active):this.present&&this.phase!=='available';}
 get chasing(){return this.phase==='chase'||this.third&&this.trail.pursued;}
 get getaway(){return this.phase==='getaway'||this.chasing;}
 get controlLocked(){if(this.two?.locked||this.seat?.locked)return true;if(this.fourth&&this.trail.phase==='vault')return true;return ['opening','opening-dialog','opening-rise','found','pickup','emergence','confrontation','failed'].includes(this.phase)||this.phase==='complete'&&(this.fifth?this.sting.locked:this.fourth?this.audi.locked:this.third?this.trail.locked:this.followup.locked);}
 get arrivalExitLocked(){return !!this.two?.quest?.seatLocked||this.phase==='ball'&&!this.state.arrivalParked;}
 get parkingMarker(){return this.phase==='ball'&&this.arrivalExitLocked?BALL_PARK:null;}
 get seated(){return this.phase==='opening'||this.phase==='opening-dialog';}
 get brothersGaming(){if(this.fifth&&this.sting.started)return this.sting.complete;if(this.fourth)return this.audi.brothersGaming;return this.phase==='complete'&&(this.state.brothersGaming||this.followup.returnedBall);}
 get homeMarker(){if(this.fourth)return this.audi.phase==='available'?{...HOME,number:4}:null;return this.phase==='available'?{...HOME,number:1}:this.phase==='complete'&&this.followup.phase==='available'?{...HOME,number:2}:null;}
 get missionMarker(){if(this.fifth)return this.sting.phase==='available'?{...this.audi.game.rs3,number:5}:null;return this.third?(this.trail.phase==='available'?{...WARD_MISSION_POINT,number:3}:this.homeMarker):this.homeMarker;}
 get transporter(){return !this.present?null:this.third?this.trail.transporter:this.followup.state.transporterGone?null:{...TRANSPORTER,loaded:true,scale:1,angle:0};}
 get industrialBall(){return this.present&&this.phase!=='complete'&&!this.hasBall;}
 get identity(){if(this.two)return 'a2:'+(this.two.quest?this.two.quest.id+':'+this.two.quest.identity:this.two.phase);if(this.fifth)return 'm5:'+this.sting.phase;if(this.fourth)return 'm4:'+this.audi.phase;if(this.third)return 'm3:'+this.trail.phase;return this.phase==='complete'?'m2:'+this.followup.phase:this.phase;}
 sync(g){if(!this.present)return;if(this.phase==='complete'){if(this.fifth){this.audi.sync(g);this.sting.sync(g);}else if(this.fourth)this.audi.sync(g);else if(this.third)this.trail.sync(g);else this.followup.sync(g);return;}g.stage=this.stage;g.done=false;g.free=this.phase==='available';}
 transition(phase,g){this.state.phase=phase;this.state.elapsed=0;this.dialogueQueued=false;this.sync(g);g.emit('save');}
 attach(g){if(this.legacyJourney&&this.phase==='ball'&&(!g.inCar||g.activeVehicle!=='rs3'))this.state.arrivalParked=true;this.legacyJourney=false;this.audi.game=g;this.sting.game=g;this.sync(g);this.trail.attach(g,this.third);if(this.fourth)this.audi.attach(g);if(this.fifth)this.sting.attach(g);if(this.two)this.two.attach(g);if(this.phase==='complete'&&g.interior==='home')this.state.brothersGaming=true;if(this.seated||this.phase==='opening-rise'){g.inCar=false;g.onBike=false;g.interior='home';g.insideShop=false;Object.assign(g.player,this.seated?SOFA_POSE:risePose(this.state.elapsed));}if(this.getaway||this.phase==='failed'){g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.arrested=false;}}
 begin(g){g.inCar=false;g.onBike=false;g.interior='home';g.insideShop=false;g.shopReturn=HOME;g.wanted=0;g.cops=[];g.resetDrivingInputs(true);Object.assign(g.player,SOFA_POSE);this.transition('opening',g);g.syncPookie();g.emit('scene');}
 start(g){if(this.phase==='dormant'||this.phase==='available')this.begin(g);else this.resume(g);}
 resume(g){
  if(this.phase==='complete'){if(this.fifth)this.sting.resume(g);else if(this.fourth)this.audi.resume(g);else if(this.third)this.trail.resume(g);else this.followup.resume(g);return;}
  if(['opening-dialog','found','confrontation'].includes(this.phase))this.beat(this.phase==='opening-dialog'?'opening':this.phase==='found'?'found':'confrontation',g);
  if(this.phase==='pickup')g.emit('missionItem',{id:'story-ball',name:'Football'});
  if(this.phase==='failed')g.emit('missionFailed',{reason:this.state.reason||'The pursuers caught up with Charlie.'});
 }
 beat(key,g){if(this.dialogueQueued)return;this.dialogueQueued=true;const lines=copy(STORY_DIALOGUE[key]);lines.at(-1).push({after:'story:'+key});g.emit('extraDialog',{lines});}
 dialogueDone(key,g){
  if(key.startsWith('a2-')){this.two?.dialogueDone(key.slice(3),g);return;}
  if(key.startsWith('m5-')&&this.fifth){this.sting.dialogueDone(key.slice(3),g);return;}
  if(key.startsWith('m4-')&&this.fourth){this.audi.dialogueDone(key.slice(3),g);return;}
  if(key.startsWith('m3-')&&this.third){this.trail.dialogueDone(key.slice(3),g);return;}
  if(key.startsWith('m2-')&&this.phase==='complete'){this.followup.dialogueDone(key.slice(3),g);return;}
  if(key==='opening'&&this.phase==='opening-dialog')this.transition('opening-rise',g);
  if(key==='found'&&this.phase==='found'){this.transition('pickup',g);g.emit('missionItem',{id:'story-ball',name:'Football'});}
  if(key==='confrontation'&&this.phase==='confrontation')this.release(g);
 }
 pickupDone(g,id){if(this.third){this.trail.pickupDone(id,g);return;}if(this.phase==='pickup')this.transition('emergence',g);}
 onVehicleEnter(id,g){if(this.fifth){this.sting.onVehicleEnter(id,g);return;}if(this.third){this.trail.onVehicleEnter(id,g);return;}if(this.phase!=='get-car'||id!=='rs3')return;this.state.introduced=true;this.state.arrivalParked=false;this.state.carOrigin={x:g.rs3.x,y:g.rs3.y,a:g.rs3.a};g.adventure.data.garageUnlocked=true;g.emit('vehicleUnlock',{id:'rs3',first:false,line:VEHICLE_NOTES.rs3.line});this.transition('ball',g);}
 objective(g){
  if(this.two){const next=this.two.objective(g);if(next||this.two.active)return next;}
  if(this.phase==='complete')return this.fifth?this.sting.objective(g):this.fourth?this.audi.objective(g):this.third?this.trail.objective(g):this.followup.objective(g);
  if(this.phase==='available')return {mission:1,story:true,kind:'interact',title:'The Ball',hint:'Return home and speak to Lewis and Isaac to start the new story.',...(g.interior==='home'?{x:242,y:205,room:'home'}:{...HOME,room:'home'})};
  if(this.phase==='get-car')return {...missions[1],story:true,step:1,totalSteps:4,progress:0,x:g.rs3.x,y:g.rs3.y};
  if(this.phase==='ball')return {...missions[2],story:true,step:2,totalSteps:4,progress:.25,...(this.parkingMarker||BALL)};
  if(this.phase==='getaway')return {...missions[5],story:true,step:3,totalSteps:4,progress:.5,x:g.rs3.x,y:g.rs3.y};
  if(this.chasing)return {...missions[6],story:true,step:4,totalSteps:4,progress:.75,x:g.mapActor.x,y:g.mapActor.y};
  return null;
 }
 actionLabel(g){
  if(this.two){const label=this.two.actionLabel(g);if(label||this.two.grandma)return label;}
  if(this.controlLocked)return '';
  if(this.seat?.seen){const label=this.seat.actionLabel(g);if(label)return label;}
  if(this.phase==='complete'){const label=this.fifth?(this.sting.actionLabel(g)||this.audi.actionLabel(g)||(this.trail.actionLabel(g)==='CLIMB CRATE'?'CLIMB CRATE':'')):this.fourth?(this.audi.actionLabel(g)||(this.trail.actionLabel(g)==='CLIMB CRATE'?'CLIMB CRATE':'')):this.third?this.trail.actionLabel(g):this.followup.actionLabel(g);if(label)return label;return !g.interior&&!g.circuit.active&&!g.riding&&this.transporter?.loaded&&distance(g.player,TRANSPORTER)<150?'LOOK AT YELLOW CAR':'';}
  if(g.interior==='home'&&!g.riding&&distance(g.player,BROTHERS_POINT)<85&&this.phase==='available')return 'TALK TO LEWIS & ISAAC';
  if(g.interior||g.circuit.active||g.riding||!this.present)return '';
  if(this.phase==='ball'&&this.state.arrivalParked&&distance(g.player,BALL)<52)return 'COLLECT FOOTBALL';
  if(this.getaway)return '';
  if(this.transporter?.loaded&&distance(g.player,TRANSPORTER)<150)return 'LOOK AT YELLOW CAR';
  if(g.missionVehicles.some(c=>distance(g.player,c)<65))return 'EXAMINE LOCKED CAR';
  return '';
 }
 act(g){const label=this.actionLabel(g);if(!label)return false;
  if(this.two?.actionLabel(g)===label)return this.two.act(g);
  if(this.seat?.actionLabel(g)===label)return this.seat.act(g);
  if(this.fourth&&label==='CLIMB CRATE')return this.trail.act(g);
  if(this.phase==='complete'&&label!=='LOOK AT YELLOW CAR')return this.fifth?(this.sting.act(g)||this.audi.act(g)):this.fourth?this.audi.act(g):this.third?this.trail.act(g):this.followup.act(g);
  if(label==='TALK TO LEWIS & ISAAC'){this.begin(g);return true;}
  if(label==='LOOK AT YELLOW CAR'){g.emit('ambient',{speaker:'Charlie',text:'That’s a nice motor…'});return true;}
  if(label==='EXAMINE LOCKED CAR'){g.emit('extraDialog',{lines:[['Charlie','LOCKED','It’s locked.']]});return true;}
  if(label==='COLLECT FOOTBALL'){
   this.state.ball=true;this.state.checkpoint={player:{x:g.player.x,y:g.player.y,a:g.player.a},rs3:{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a,hp:g.rs3.hp}};
   g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.emit('pickup');this.transition('found',g);this.beat('found',g);return true;
  }return false;
 }
 blocked(x,y,r,ignore=null){if(this.two?.blocked(x,y,r))return true;if(this.fifth&&this.sting.blocked(x,y,r))return true;if(this.third)return this.trail.blocked(x,y,r,ignore);if(this.trail.blocked(x,y,r)&&Math.abs(x-1570)<r+8)return true;const t=this.transporter;return !!t&&x+r>t.x-t.w/2&&x-r<t.x+t.w/2&&y+r>t.y-t.h/2&&y-r<t.y+t.h/2;}
 get brothers(){if(this.fifth&&this.sting.started)return this.sting.brothers(this.audi.game);if(this.fourth)return this.audi.visibleBrothers(this.audi.game);if(!this.present)return [];if(this.brothersGaming)return BROTHERS.map(b=>b.name==='Lewis'?{...b,...SOFA_POSE,seated:true,controller:true}:{...b,x:158,y:355,a:Math.PI,walk:0,lying:true});return BROTHERS.map(b=>{if(this.phase!=='opening')return {...b,...b.end,a:Math.atan2(SOFA_POSE.y-b.end.y,SOFA_POSE.x-b.end.x),walk:0};const path=[{x:340,y:430},{x:328,y:402},{x:328,y:282},{x:445,y:282},{x:445,y:212},{x:270,y:212},{x:242,y:245},{x:210,y:259},b.end];return {...b,...travel(path,Math.max(0,this.state.elapsed-b.delay)*STORY_CONFIG.openingSpeed)};});}
 onEnterInterior(id,g){this.two?.onEnterInterior(id,g);if(this.fifth){this.sting.onEnterInterior(id,g);return;}if(this.fourth){this.audi.onEnterInterior(id,g);return;}if(this.third){this.trail.onEnterInterior(id,g);return;}if(this.phase==='complete'){if(id==='home'){this.state.brothersGaming=true;g.emit('save');}this.followup.onEnterInterior(id,g);}}
 onLeaveInterior(id,g){this.two?.onLeaveInterior(id,g);if(this.fifth){this.sting.onLeaveInterior(id,g);return;}if(this.fourth){this.audi.onLeaveInterior(id,g);return;}if(this.third){this.trail.onLeaveInterior(id,g);return;}if(this.phase==='complete')this.followup.onLeaveInterior(id,g);}
 get masked(){
  if(this.fifth&&this.sting.started)return this.sting.visibleActors(this.audi.game).filter(p=>p.kind==='masked');
  if(this.third)return this.trail.actors;
  if(!['emergence','confrontation','getaway'].includes(this.phase))return [];
  return [0,1,2].map(i=>{const start={x:5775+i*28,y:5350-i*12},end={x:5668+i*25,y:5325+i*16};let p=end,alpha=1;
   if(this.phase==='emergence'){const t=clamp(this.state.elapsed/1.4,0,1);p={x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t};alpha=clamp(t*5,0,1);}
   if(this.phase==='getaway'){const target=this.cars[i===2?1:0],t=clamp(this.state.elapsed/STORY_CONFIG.boardingSeconds,0,1);p={x:end.x+(target.x-end.x)*t,y:end.y+(target.y-end.y)*t};if(t>=1)alpha=0;}
   return {...p,a:this.phase==='getaway'?0:Math.PI,walk:this.state.elapsed*16,alpha,index:i};
  });
 }
 release(g){this.transition('getaway',g);this.pursuit={cars:this.cars,grace:3,bust:0,escape:0,seen:false,age:0};g.resetDrivingInputs(true);g.emit('ambient',{speaker:'Stranger',text:'GET HIM!',actor:2});}
 fail(g,reason='The pursuers caught up with Charlie.'){
  if(this.fifth)return this.sting.fail(g,reason);if(this.fourth)return this.audi.fail(g,reason);if(this.third)return this.trail.fail(g,reason);
  if(!this.getaway)return false;this.state.reason=reason;this.transition('failed',g);for(const c of this.cars)c.speed=0;g.actor.speed=0;g.wanted=0;g.cops=[];g.resetDrivingInputs(true);g.emit('missionFailed',{reason});return true;
 }
 retry(g){if(this.two?.quest?.retry(g))return true;if(this.fifth)return this.sting.retry(g);if(this.fourth)return this.audi.retry(g);if(this.third)return this.trail.retry(g);if(this.phase!=='failed'||!this.state.checkpoint)return false;const checkpoint=this.state.checkpoint;g.interior=null;g.insideShop=false;g.inCar=false;g.onBike=false;g.arrested=false;g.destroyed=null;g.impounded=null;g.activeVehicle='rs3';Object.assign(g.player,checkpoint.player,{walk:0});Object.assign(g.rs3,checkpoint.rs3,{speed:0});g.impacts.clear(g.rs3);g.clearGhost();g.wanted=0;g.cops=[];g.bust=0;g.escape=0;this.cars=SALOON_PARKS.map(car);this.state.attempts++;this.release(g);g.syncPookie();g.emit('scene');g.emit('toast',{text:'Checkpoint restored · get back to Gertrude!'});return true;}
 complete(g){if(this.phase==='complete')return false;const d=g.adventure.data;d.missionAwards??={};const awarded=d.missionAwards[STORY_ID]?0:STORY_CONFIG.respect;if(awarded){d.respect=(Number.isFinite(d.respect)?d.respect:0)+awarded;d.missionAwards[STORY_ID]=awarded;}this.transition('complete',g);for(const c of this.cars)c.speed=0;this.pursuit.bust=0;this.pursuit.escape=0;g.emit('ambient',{speaker:'Charlie',text:'Phew! That was close. I think I’ve lost them.'});g.emit('missionPassed',{title:'The Ball',respect:awarded,totalRespect:d.respect||0});g.emit('save');return true;}
 step(dt,g,{pursuitDriven=false}={}){
  if(this.two){this.two.step(dt,g);if(this.two.locked)return;}
  else if(this.fifth&&this.sting.complete){this.seat.step(dt,g);if(this.seat.locked)return;}
  if(!this.present)return;if(this.phase==='complete'){if(this.fifth){if(this.trail.phase==='vault')this.trail.step(dt,g);this.sting.step(dt,g);this.sting.sync(g);}else if(this.fourth){if(this.trail.phase==='vault')this.trail.step(dt,g);this.audi.step(dt,g);this.audi.sync(g);}else if(this.third)this.trail.step(dt,g);else this.followup.step(dt,g);return;}this.state.elapsed+=dt;
  if(this.phase==='opening'&&this.brothers.every(b=>b.arrived)){this.transition('opening-dialog',g);this.beat('opening',g);}
  else if(this.phase==='opening-rise'){Object.assign(g.player,risePose(this.state.elapsed));g.syncPookie();if(!this.state.controllerDropped&&this.state.elapsed>=CONTROLLER_DROP_AT){this.state.controllerDropped=true;g.emit('controllerDrop');g.emit('save');}if(this.state.elapsed>=RISE_SECONDS){Object.assign(g.player,STANDING_POSE);this.transition('get-car',g);g.emit('ambient',{speaker:'Charlie',text:'Dad leaves me in charge for one day…'});}}
  else if(this.phase==='emergence'&&this.state.elapsed>=1.4){this.transition('confrontation',g);this.beat('confrontation',g);}
  else if(this.phase==='ball'){
   if(!this.state.driveLine&&g.inCar&&g.activeVehicle==='rs3'&&this.state.carOrigin&&distance(g.rs3,this.state.carOrigin)>110&&Math.abs(g.rs3.speed)>20){this.state.driveLine=true;g.emit('ambient',{speaker:'Charlie',text:'I’m sure Dad won’t mind…'});g.emit('save');}
   if(this.parkingMarker&&g.inCar&&g.activeVehicle==='rs3'&&distance(g.rs3,BALL_PARK)<27&&Math.abs(g.rs3.speed)<.01){
    const exit=vehicleExitPose(g.rs3,(x,y,r)=>g.isBlocked(x,y,r),[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles]);
    if(exit&&!g.access.sequence&&g.access.begin(g.rs3,false))g.access.sequence.arrival=true;
   }
  }else if(this.phase==='getaway'){
   if(this.state.elapsed>=STORY_CONFIG.pursuitDelay-1e-8)this.transition('chase',g);
  }else if(this.chasing&&!pursuitDriven){this.pursuit.grace=Math.max(0,this.pursuit.grace-dt);g.updatePolice(dt,this.pursuit);}
 }
 snapshot(){return {...copy(this.state),mission2:this.followup.snapshot(),mission3:this.trail.snapshot(),mission4:this.audi.snapshot(),mission5:this.sting.snapshot(),...(this.two?{two:this.two.snapshot()}:{}),...(this.seat?.snapshot()?{seat:this.seat.snapshot()}:{}),cars:this.cars.map(c=>({x:c.x,y:c.y,a:c.a})),pursuit:{bust:this.pursuit.bust,escape:this.pursuit.escape,grace:this.pursuit.grace,age:this.pursuit.age}};}
}
