// The three brothers. In Act 2 one is played and the other two carry on with
// their own lives; everything they own, find and earn is shared. The game's
// top-level fields always describe whoever is being played, so nothing else
// needs to know there are three of them.
import {ACT} from './act.mjs?v=112';
import {CAR_SPAWNS,HOME} from './borough-layout.mjs?v=148';
import {VEHICLE_IDS} from './vehicles.mjs?v=151';
import {INTERIORS,interiorBlocked} from './interiors.mjs?v=161';
import {withinVehicle} from './walk-clearance.mjs?v=151';
import {freeDoor} from './vehicle-access.mjs?v=161';
import {MAZE} from './yards-plan.mjs?v=145';
import {StuntJump,another} from './stunt-jump.mjs?v=161';
import {Heelys} from './heelys.mjs?v=112';
import {SQUEEZE,cleanNooks,nookAt,NOOKS} from './nooks.mjs?v=142';

import {afterTalk,AFTER_HOME,AFTER_GARAGE} from './endgame-dialogue.mjs?v=133';
import {cleanSeen,lookAround} from './act-two.mjs?v=161';

export const BROTHER_IDS=['charlie','lewis','isaac'];
export const BROTHERS={
 charlie:{id:'charlie',name:'Charlie',color:'#e8752b',scale:1.1},
 lewis:{id:'lewis',name:'Lewis',color:'#3f74c4',scale:1.04},
 isaac:{id:'isaac',name:'Isaac',color:'#3f8f56',scale:.92}
};
const BIKES=['bicycle','motocross'],PI=Math.PI;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const HOME_AFTER=180,UNSEEN=1400,STEP_OUT=270;

// ---- What each of them does when left to himself -------------------------
const LOOP={x:10850,y:420,rx:238,ry:92};
const cell=(i,j)=>({x:MAZE.x+(i+.5)*MAZE.cell,y:MAZE.y+(j+.5)*MAZE.cell});
const WASH=CAR_SPAWNS.rs3;
export const ROUTINES={charlie:{x:3199,y:5020,a:PI},lewis:{x:LOOP.x+LOOP.rx,y:LOOP.y,a:PI/2},isaac:{...cell(3,3),a:PI/2}};
const TALK={
 charlie:{
  lewis:[['Charlie','Don’t touch the car. I’ve only just done that side.'],['Lewis','I’m not touching it. I’m looking at it.'],['Charlie','Well look at it from over there.']],
  isaac:[['Isaac','Can I help?'],['Charlie','Last time you helped, you washed the inside.'],['Isaac','It was dirty!']]
 },
 lewis:{
  charlie:[['Charlie','You’re going to fall over on those.'],['Lewis','I have never fallen over on these.'],['Charlie','You fell over this morning.'],['Lewis','That was a trick.']],
  isaac:[['Isaac','Can I have a go?'],['Lewis','They won’t fit you.'],['Isaac','I’ll wear two pairs of socks.'],['Lewis','You’d need about nine.']]
 },
 isaac:{
  charlie:[['Charlie','Are you lost?'],['Isaac','No.'],['Charlie','Do you know the way out?'],['Isaac','Also no.']],
  lewis:[['Lewis','What are you doing?'],['Isaac','Being small. It’s going really well.']]
 }
};
const AGAIN={charlie:['Mind the paint.','She’s nearly done.','Need anything?'],lewis:['Wheeeee!','Watch this. No, watch this.','I could do this all day.'],isaac:['Shh. I’m hiding.','I’ve been this way before. I think.','Found a really good stick.']};

const IN_GARAGE={charlie:['Not a word to Dad.','Gertrude’s ready when you are.'],lewis:['Three’s still the best one.','I need a bigger board.'],isaac:['It’s freezing in here.','Do you think Grandma’s had her lunch?']};
const fresh=id=>({...ROUTINES[id],walk:0,interior:null,ride:null,lastVehicle:'rs3',lastBike:'bicycle',onFootLoan:false,routine:true,away:0});
function clean(id,raw){
 const r=fresh(id);if(!raw||!Number.isFinite(raw.x)||!Number.isFinite(raw.y))return r;
 Object.assign(r,{x:raw.x,y:raw.y,a:Number.isFinite(raw.a)?raw.a:0,interior:INTERIORS[raw.interior]?raw.interior:null,routine:raw.routine!==false,away:Math.max(0,Number(raw.away)||0),onFootLoan:!!raw.onFootLoan});
 if([...VEHICLE_IDS,...BIKES].includes(raw.ride))r.ride=raw.ride;
 if(VEHICLE_IDS.includes(raw.lastVehicle))r.lastVehicle=raw.lastVehicle;
 if(BIKES.includes(raw.lastBike))r.lastBike=raw.lastBike;
 return r;
}
export class Family{
 enabled=ACT>=2;
 constructor(saved=null){
  this.active=this.enabled&&BROTHER_IDS.includes(saved?.active)?saved.active:'charlie';
  this.records=Object.fromEntries(BROTHER_IDS.map(id=>[id,clean(id,saved?.records?.[id])]));
  this.met=new Set((Array.isArray(saved?.met)?saved.met:[]).filter(id=>BROTHER_IDS.includes(id)));this.met.add(this.active);
  this.told=!!saved?.told;this.heelysSeen=!!saved?.heelysSeen;this.drove=!!saved?.drove;this.chats={...(saved?.chats||{})};this.nooks=cleanNooks(saved?.nooks);this.seen=cleanSeen(saved?.seen);
  this.heelys=new Heelys();this.stunt=new StuntJump();this.clock=0;
  // Set by the story: who he appears to be, whether it is minding the other
  // two, and whether he is out of sight altogether.
  this.guise=null;this.held=false;this.hidden=false;this.sync();
 }
 snapshot(){return {active:this.active,met:[...this.met],told:this.told,heelysSeen:this.heelysSeen,drove:this.drove,chats:{...this.chats},nooks:[...this.nooks],seen:[...this.seen],records:Object.fromEntries(BROTHER_IDS.map(id=>{const {x,y,a,interior,ride,lastVehicle,lastBike,onFootLoan,routine,away}=this.records[id];return [id,{x,y,a,interior,ride,lastVehicle,lastBike,onFootLoan,routine,away}];}))};}
 sync(){SQUEEZE.small=this.enabled&&this.active==='isaac';}
 get name(){return this.guise?'Grandma':BROTHERS[this.active].name;}
 get wheels(){return this.enabled&&!this.guise&&this.active==='lewis';}
 // The other two, wherever they are. The same objects every frame, so hopping,
 // idling and speech stay attached to them.
 others(g){
  if(!this.enabled||this.guise||g.circuit.active)return [];
  return BROTHER_IDS.filter(id=>id!==this.active).map(id=>this.person(id)).filter(p=>!p.record.ride&&(p.record.interior||null)===(g.interior||null));
 }
 person(id){
  const p=(this.people??={})[id]??={id:'brother-'+id,who:id,...BROTHERS[id],id:'brother-'+id,walk:0};
  const r=this.records[id];p.record=r;p.x=r.x;p.y=r.y;p.a=r.a;p.walk=r.walk||0;p.rolling=!!r.rolling;p.washing=!!r.washing;p.sweeping=!!r.sweeping;p.lying=!!r.lying;p.controller=!!r.controller;p.seated=!!r.controller;p.passenger=!!r.passenger;p.lift=r.lift||0;p.opacity=r.opacity??1;p.scale=BROTHERS[id].scale;return p;
 }
 // Where a brother can be found, wherever he is. Used by the camera and map.
 place(g,id){if(id===this.active)return g.mapActor;const r=this.records[id];return r.interior?INTERIORS[r.interior].door:r;}

 // ---- Switching -----------------------------------------------------------
 // The story has finished with them: back to their own lives.
 sendOut(){for(const id of BROTHER_IDS)if(id!==this.active)this.records[id]={...fresh(id),lastVehicle:this.records[id].lastVehicle,lastBike:this.records[id].lastBike};}
 refusal(g){
  if(!this.enabled)return 'off';
  if(g.wanted||g.pursuitActive)return 'Lose the police first.';
  if(g.incidentLocked||g.arrested||g.destroyed||g.repair||g.custody.active||g.access.sequence||g.garageIntro.active||g.treasure.revealing||g.globo.active||g.story.controlLocked)return 'Not just now.';
  if(g.story.active||g.adventure.busy||g.circuit.active||g.race.active||g.living.sports.current||g.adventure.data.thomasDrift?.phase==='driving'||g.adventure.data.sundayLunch?.phase&&!['dormant','idle','available','complete','failed','waiting'].includes(g.adventure.data.sundayLunch.phase))return 'Finish what you’re doing first.';
  return '';
 }
 park(g){
  const r=this.records[this.active],actor=g.actor;let pose={x:actor.x,y:actor.y,a:actor.a||0},ride=null;
  g.finishWheelie();if(g.riding)actor.speed=0;
  if(g.inCar&&g.car.temporary){
   const car=g.car,door=freeDoor(g,car)||freeDoor(g,car,38);if(door)pose={...door,a:car.a};
   car.abandoned=0;g.access.detach(car);
  }else if(g.riding)ride=g.rideId;
  Object.assign(r,pose,{walk:0,interior:g.interior,ride,lastVehicle:VEHICLE_IDS.includes(g.activeVehicle)?g.activeVehicle:'rs3',lastBike:g.activeBike,onFootLoan:g.access.onFootLoan,routine:false,away:0,rolling:false,washing:false});
  g.inCar=false;g.onBike=false;
 }
 switchTo(g,id,alive=false){
  if(!this.enabled||id===this.active||!BROTHERS[id])return false;
  this.park(g);
  const r=this.records[id];this.active=id;this.met.add(id);this.sync();this.heelys.stop();
  g.interior=r.interior;g.insideShop=r.interior==='subshop';g.shopReturn=r.interior?INTERIORS[r.interior].door:null;
  g.activeVehicle=r.lastVehicle==='skyline'&&!g.treasure.unlocked?'rs3':r.lastVehicle;g.activeBike=r.lastBike;g.access.onFootLoan=r.onFootLoan;
  const ride=r.ride&&g.impounded!==r.ride&&g[r.ride]&&dist(g[r.ride],r)<120?r.ride:null;
  if(ride){if(BIKES.includes(ride)){g.onBike=true;g.activeBike=ride;}else{g.inCar=true;g.activeVehicle=ride;}g.access.onFootLoan=false;Object.assign(g.player,{x:g[ride].x,y:g[ride].y,a:g[ride].a,walk:0});}
  else Object.assign(g.player,this.clear(g,r),{a:r.a,walk:r.walk||0});
  r.ride=null;
  // Seen from above, he carries on with whatever he was doing until the camera lands.
  this.arriving=r.routine&&!g.interior&&!g.riding?r:null;r.routine=false;if(!alive||!this.arriving)this.landed();else Object.assign(r,{x:g.player.x,y:g.player.y});
  g.footstepDistance=0;g.playerMoving=false;g.resetDrivingInputs(true);g.clearGhost();g.syncPookie();g.emit('save');return true;
 }
 arrive(g,dt){
  const r=this.arriving;if(!r)return;r.rolling=r.washing=r.sweeping=false;this[this.active](g,r,dt);Object.assign(g.player,{x:r.x,y:r.y,a:r.a||0,walk:r.walk||0});
 }
 // Control passes over. Lewis keeps the speed he already had.
 landed(){
  const r=this.arriving,me=this.records[this.active];this.arriving=null;
  if(me.rolling&&this.wheels)Object.assign(this.heelys,{gliding:true,v:260,a:me.a||0});
  me.rolling=me.washing=me.sweeping=false;
 }
 // The nearest place he can stand, should something have parked on him.
 clear(g,r){
  const bad=(x,y)=>r.interior?interiorBlocked(r.interior,x,y,11):g.worldBlocked(x,y,11)||[...g.vehicles,...g.bikes,...g.traffic].some(v=>Math.abs(v.x-x)<110&&Math.abs(v.y-y)<110&&withinVehicle(v,x,y,11));
  if(!bad(r.x,r.y))return {x:r.x,y:r.y};
  for(let d=14;d<240;d+=12)for(let i=0;i<16;i++){const x=r.x+Math.cos(i*PI/8)*d,y=r.y+Math.sin(i*PI/8)*d;if(!bad(x,y))return {x,y};}
  return r.interior?{...INTERIORS[r.interior].entry}:{x:HOME.x,y:HOME.y+35};
 }

 // ---- Everyday life -------------------------------------------------------
 step(g,dt){
  if(!this.enabled||this.held||g.circuit.active)return;
  this.clock+=dt;const me=g.mapActor;
  for(const id of BROTHER_IDS){
   if(id===this.active)continue;const r=this.records[id],at=r.interior?INTERIORS[r.interior].door:r,d=dist(at,me);
   if(r.ride){const v=g[r.ride];if(!v||g.riding&&g.rideId===r.ride||dist(v,r)>120)r.ride=null;else{r.x=v.x;r.y=v.y;r.a=v.a;if(d<STEP_OUT&&!g.interior)this.stepOut(g,r,v);}}
   const hidden=d>UNSEEN&&r.interior!==g.interior;
   // Nobody wanders off from the garage: that is where the plan is.
   if(r.interior==='base')r.away=0;
   else if(!r.routine){
    r.away=hidden||d>UNSEEN&&!g.interior?r.away+dt:Math.max(0,r.away-dt*3);
    if(r.away>=HOME_AFTER)this.sendBack(g,id);
   }
   r.rolling=r.washing=r.sweeping=false;
   if(r.routine&&!r.interior&&d<2200)this[id](g,r,dt);
  }
  if((this.looked=(this.looked||0)-dt)<=0){this.looked=.4;const found=lookAround(this,g);if(found){g.emit('actTwoPlace',found);g.emit('save');}}
  this.tooBig(g,dt);
  if(this.active==='isaac'&&!g.interior&&!g.riding){const n=nookAt(g.player);if(n&&!this.nooks.has(n.id)){this.nooks.add(n.id);g.emit('nook',n);g.emit('save');}}
 }
 // Walking into a hole that was made for somebody else. ('Charlie' is whoever is being played.)
 tooBig(g,dt){
  this.hush=Math.max(0,(this.hush||0)-dt);if(this.active==='isaac'||g.interior||g.riding||g.story?.controlLocked)return;const p=g.player,n=NOOKS.find(q=>q.others&&dist(q,p)<27);
  if(!n){this.leaning=0;return;}
  const facing=Math.cos(p.a-Math.atan2(n.y-p.y,n.x-p.x))>.55,pushing=g.pushing;this.leaning=facing&&pushing?(this.leaning||0)+dt:0;
  if(this.leaning>.12&&!this.hush){this.hush=5;this.refused=another(n.others,this.refused);g.speech.enqueue({speaker:'Charlie',text:this.refused});}
 }
 stepOut(g,r,v){const p=freeDoor(g,v,BIKES.includes(r.ride)?37:58)||freeDoor(g,v,41);if(!p)return;Object.assign(r,p,{a:v.a,ride:null});g.emit('door',{kind:'vehicle',entering:false});}
 sendBack(g,id){
  const r=this.records[id],hadCar=r.ride==='rs3'||!r.ride&&r.lastVehicle==='rs3'&&dist(g.rs3,r)<700;
  if(id==='charlie'&&hadCar&&!g.story?.two?.stowed&&g.impounded!=='rs3'&&!(g.inCar&&g.activeVehicle==='rs3')&&dist(g.rs3,g.mapActor)>UNSEEN&&dist(WASH,g.mapActor)>UNSEEN&&!this.wheelsAt(g,WASH.x,WASH.y,g.rs3,48)){Object.assign(g.rs3,WASH,{speed:0});g.impacts.clear(g.rs3);}
  if(dist(ROUTINES[id],g.mapActor)<UNSEEN*.6)return;
  this.records[id]={...fresh(id),lastVehicle:r.lastVehicle,lastBike:r.lastBike};
 }
 wheelsAt(g,x,y,except,r=11){return [...g.vehicles,...g.bikes,...g.traffic].some(v=>v!==except&&Math.abs(v.x-x)<130&&Math.abs(v.y-y)<130&&withinVehicle(v,x,y,r));}
 open(g,x,y){return !g.worldBlocked(x,y,11)&&!this.wheelsAt(g,x,y)&&(g.riding||g.interior||this.arriving||Math.hypot(g.player.x-x,g.player.y-y)>30);}
 go(g,r,x,y,speed,dt){
  const d=Math.hypot(x-r.x,y-r.y);if(d<2)return true;
  const n=Math.min(d,speed*dt),nx=r.x+(x-r.x)/d*n,ny=r.y+(y-r.y)/d*n;
  if(!this.open(g,nx,ny))return false;
  r.x=nx;r.y=ny;r.a=Math.atan2(y-ny,x-nx);r.walk=(r.walk||0)+n/16;return d-n<2;
 }
 // Washing Gertrude, one side and then the other. If she is out, the drive.
 charlie(g,r,dt){
  const home=!g.story?.two?.stowed&&dist(g.rs3,WASH)<60&&!(g.inCar&&g.activeVehicle==='rs3');
  r.job=(r.job||0)+dt;
  if(home){
   const c=g.rs3,spots=[[-28,36],[2,36],[30,36],[60,40,1],[62,2],[60,-40,1],[30,-36],[0,-36],[-28,-36],[-60,-40,1],[-61,2],[-60,40,1]],k=(r.spot||0)%spots.length,[u,v,pass]=spots[k];
   const at={x:c.x+Math.cos(c.a)*u-Math.sin(c.a)*v,y:c.y+Math.sin(c.a)*u+Math.cos(c.a)*v},d=dist(r,at);
   if(d>4){this.go(g,r,at.x,at.y,70,dt);if((r.stuck=(r.stuck||0)+dt)>4){r.stuck=0;r.spot=k+1;}r.job=0;}
   else if(pass){r.stuck=0;r.spot=k+1;}
   else{r.stuck=0;r.washing=true;r.a=Math.atan2(c.y-r.y,c.x-r.x);if(r.job>7){r.job=0;r.spot=k+1;}}
  }else{
   const t=this.clock*.55,x=3160+Math.sin(t)*46,y=5120+Math.sin(t*.31)*40;r.sweeping=true;this.go(g,r,x,y,60,dt);r.a=PI/2+Math.sin(t*5)*.35;
  }
 }
 // Round and round the lorry park, three steps and a glide at a time.
 lewis(g,r,dt){
  r.t??=Math.atan2((r.y-LOOP.y)/LOOP.ry,(r.x-LOOP.x)/LOOP.rx);r.beat=((r.beat||0)+dt)%2.9;
  const speed=r.beat<.95?140:300*Math.exp(-(r.beat-.95)*.38),grow=speed*dt/Math.hypot(LOOP.rx*Math.sin(r.t),LOOP.ry*Math.cos(r.t)),t=r.t+grow;
  const x=LOOP.x+Math.cos(t)*LOOP.rx,y=LOOP.y+Math.sin(t)*LOOP.ry;
  if(!this.open(g,x,y)){r.beat=0;return;}
  r.a=Math.atan2(y-r.y,x-r.x);r.x=x;r.y=y;r.t=t;r.rolling=r.beat>=.95;if(!r.rolling)r.walk=(r.walk||0)+speed*dt/16;
 }
 // Up one path and down the next, hardly ever the way he came.
 isaac(g,r,dt){
  if(!r.to){
   const i=Math.floor((r.x-MAZE.x)/MAZE.cell),j=Math.floor((r.y-MAZE.y)/MAZE.cell);
   const ways=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{if(i+a<0||j+b<0||i+a>=MAZE.cols||j+b>=MAZE.rows)return false;const p=cell(i,j),q=cell(i+a,j+b);for(let k=0;k<=6;k++)if(g.worldBlocked(p.x+(q.x-p.x)*k/6,p.y+(q.y-p.y)*k/6,11))return false;return true;});
   if(!ways.length)return;
   const on=ways.filter(([a,b])=>!(r.from&&r.from[0]===-a&&r.from[1]===-b)),pick=(on.length?on:ways)[Math.floor(Math.random()*(on.length||ways.length))];
   r.from=pick;r.to=cell(i+pick[0],j+pick[1]);r.rest=Math.random()<.22?1.5+Math.random()*2:0;
  }
  if(r.rest>0){r.rest-=dt;r.a+=Math.sin(this.clock*3)*dt*1.4;return;}
  if(this.go(g,r,r.to.x,r.to.y,82,dt))r.to=null;
 }

 // ---- Talking to one another ---------------------------------------------
 near(g){return g.riding||this.held?null:this.others(g).filter(p=>dist(p,g.player)<58).sort((a,b)=>dist(a,g.player)-dist(b,g.player))[0]||null;}
 actionLabel(g){const p=this.near(g);return p?'TALK TO '+p.name.toUpperCase():'';}
 act(g){
  const p=this.near(g);if(!p)return false;
  const over=!!g.story?.two?.done,key=(over?'after-':'')+p.who+'-'+this.active,n=this.chats[key]||0;this.chats[key]=n+1;p.record.a=Math.atan2(g.player.y-p.y,g.player.x-p.x);
  if(p.record.interior==='base'){this.chats[key]=n;const said=(over?AFTER_GARAGE:IN_GARAGE)[p.who];g.emit('ambient',{speaker:p.name,actor:p.id,text:said[(this.said=(this.said||0)+1)%said.length]});}
  else if(!n)g.emit('extraDialog',{lines:over?afterTalk(p.who,this.active):TALK[p.who][this.active].map(([who,text])=>[who,'',text,{exact:true}])});
  else{const said=(over&&p.record.interior==='home'?AFTER_HOME:AGAIN)[p.who];g.emit('ambient',{speaker:p.name,actor:p.id,text:said[(n-1)%said.length]});}
  g.emit('save');return true;
 }
 progress(){return {met:this.met.size,nooks:this.nooks.size,totalNooks:NOOKS.length};}
}
