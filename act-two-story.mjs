// Act 2's story: the tunnel, the ambush, the phone call, the garage and the
// first visit to HMP Nene View. It runs alongside Act 1's finished story, which
// stays exactly as it was left; nothing in here changes an Act 1 mission.
import {CROSS,HOME} from './borough-layout.mjs?v=112';
import {INTERIORS} from './interiors.mjs?v=114';
import {ARMCHAIR_POSE,HOME_STANDING_POSE} from './home-scene.mjs?v=112';
import {Weather} from './weather.mjs?v=112';
import {A2_LINES,BANTER} from './act-two-script.mjs?v=114';
import {Company,MATES} from './company.mjs?v=114';
import {SIDE_DOOR,BOARD_SPOT,BOARD_START,BASE_ROOM} from './base-room.mjs?v=114';
import {BLANK,WRITTEN,TITLED,PLANNED} from './plan-board.mjs?v=114';
import {PRISON_DOOR,PRISON} from './prison-plan.mjs?v=110';
import {POWER} from './power-plan.mjs?v=112';
import {onBridge,BRIDGE} from './east-plan.mjs?v=112';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const VISITING_TIME='Visiting Time';
export const A2_PHASES=['dig','cave','climb','ambush','hold','arrest','title','sunday','ringing','call','look','after','nobody','quiet','bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','drive','desk','visit','back','passed','plan','leave','try','free'];
const SCENES={dig:'dig',title:'title',write1:'write1',write2:'write2',visit:'visit',plan:'plan'};
const FREE=new Set(['cave','quiet','drive','back','try','free']);
const GRANDMA=new Set(['dig','cave','climb','ambush','hold','arrest','title']);
const TOGETHER=new Set(['quiet','bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','drive','desk','visit','back','passed','plan','leave']);
const SITTING=new Set(['sunday','ringing','call','look','after','nobody']);
const GARAGE=new Set(['bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','passed','plan','leave']);
// Loading part-way through a scene starts that scene again from its beginning.
const AGAIN={climb:'cave',hold:'ambush',arrest:'ambush',call:'ringing',look:'ringing',after:'ringing',nobody:'ringing',wheel:'bulb',plan1:'bulb',write1:'bulb',pleased:'bulb',plan2:'bulb',minecraft:'bulb',write2:'bulb',desk:'drive',passed:'plan',leave:'try'};
// The far end of the left arm, opposite the chest. She must come up on ground
// she can walk on: START is checked against the cave's own walls.
export const TUNNEL={x:147,y:150,a:.62},START={x:150,y:174},LADDER=INTERIORS.cave.exit;
const OUT={x:CROSS.x,y:CROSS.y+92},STAND={x:CROSS.x,y:CROSS.y+118};
const ring=(x,y,a,path)=>({x,y,a,path});
// Nose in, all the way round, and the way each one leaves.
const CARS=[
 ring(5202,2168,-PI/2,[[5212,2260],[5236,2420],[5262,2900]]),ring(5036,2020,.08,[[4985,1930],[4880,1790],[4560,1600]]),ring(5366,1968,PI-.12,[[5440,1905],[5620,1850],[6300,1640]]),
 ring(5074,2140,-.86,[[5010,2230],[4880,2330],[4500,2520]]),ring(5322,2108,-2.36,[[5290,2230],[5290,2420],[5300,2900]]),ring(5090,1816,.86,[[5120,1700],[5220,1560],[5230,1200]]),ring(5312,1816,2.3,[[5250,1690],[5228,1560],[5230,1200]])
];
const OFFICERS=[[5148,1986],[5130,2036],[5158,2084],[5246,2084],[5272,2038],[5254,1986]];
const PLACES={desk:{x:1236,y:1112},guard:{x:1236,y:1040}};
const spots={charlie:{x:262,y:238},isaac:{x:326,y:250},lewis:{x:222,y:176}};
export class ActTwoStory{
 constructor(raw=null){
  const phase=A2_PHASES.includes(raw?.phase)?raw.phase:'dig';
  this.state={phase:AGAIN[phase]||phase,elapsed:0,said:{...(raw?.said||{})},passed:Array.isArray(raw?.passed)?raw.passed.filter(m=>m===VISITING_TIME):[]};
  if(phase==='free'&&!raw?.passed)this.state.passed=[VISITING_TIME];
  this.company=null;this.vehicles=[];this.actors=[];this.heli=null;this.hush=false;this.chorus=null;this.dust=[];this.gone=null;this.boardAt=null;this.queued=false;this.marks={};
 }
 snapshot(){const s=this.state;return {phase:s.phase,said:{...s.said},passed:[...s.passed]};}
 get phase(){return this.state.phase;}
 get active(){return !['try','free'].includes(this.phase);}
 get locked(){return !FREE.has(this.phase)||this.phase==='cave'&&this.state.elapsed<1.9||!!this.company?.holding;}
 get scene(){return SCENES[this.phase]||null;}
 get grandma(){return GRANDMA.has(this.phase);}
 get seated(){return SITTING.has(this.phase);}
 get alerting(){return this.phase==='ringing';}
 get cinematic(){return !FREE.has(this.phase);}
 get silent(){return this.grandma||this.phase==='bulb';}
 get piano(){return !this.hush&&!this.grandma&&!(this.phase==='passed');}
 get siren(){return ['ambush','hold'].includes(this.phase)||this.phase==='arrest'&&this.state.elapsed<7;}
 get mission(){return ['drive','desk','visit','back'].includes(this.phase)?1:0;}
 get switching(){return ['try','free'].includes(this.phase);}
 get garageOpen(){return !this.grandma&&!SITTING.has(this.phase);}
 get ambient(){return true;}
 get fade(){
  const e=this.state.elapsed;
  if(this.phase==='cave')return 1-clamp(e/1.1);
  if(this.phase==='climb')return clamp(e/.8);
  if(this.phase==='ambush')return 1-clamp(e/1.2);
  if(this.phase==='arrest')return clamp((e-13.2)/2.2);
  if(this.phase==='sunday')return 1-clamp((e-.4)/2);
  if(this.phase==='desk')return this.marks.fade?clamp((e-this.marks.fade)/.7):0;
  if(this.phase==='back')return 1-clamp(e/.9);
  if(this.phase==='leave')return 0;
  if(this.phase==='dig'||this.phase==='title')return 1;
  return 0;
 }
 // The bulb takes a while to make its mind up.
 get bulb(){
  if(!['quiet','bulb'].includes(this.phase))return 1;if(this.phase==='quiet')return 0;
  const e=this.state.elapsed,noise=Math.sin(e*83)*.5+Math.sin(e*131)*.5;
  if(e<1.55)return 0;if(e<1.63)return .5;if(e<2.05)return .03;if(e<2.5)return clamp(.62+noise*.38);if(e<2.62)return .2;if(e<3.95)return 0;
  if(e<4.0)return .7;if(e<4.16)return .05;if(e<4.24)return .85;if(e<4.42)return .25+noise*.15;return clamp(.72+(e-4.42)*.5+Math.max(0,.12*(1-(e-4.42)/1.2))*noise);
 }
 get board(){
  const p=this.phase;if(['quiet','bulb','wheel','plan1'].includes(p))return BLANK;if(['pleased','plan2','minecraft'].includes(p))return WRITTEN;if(['drive','desk','visit','back','passed'].includes(p))return TITLED;return PLANNED;
 }
 dress(g){g.family.guise=this.grandma?'grandma':null;g.family.held=TOGETHER.has(this.phase)||this.seated||this.grandma;}

 // ---- Getting from one moment to the next ---------------------------------
 enter(phase,g){
  this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.chorus=null;this.marks={};this.begin(g);g.resetDrivingInputs?.(true);g.emit('save');g.emit('lockInput');
 }
 attach(g){this.begin(g,true);}
 stage(g,minutes,snow=null){g.clock.staged=minutes;g.clock.stagedSnow=snow;g.clock.update(0,false);}
 inside(g,room,pose){g.inCar=false;g.onBike=false;g.interior=room;g.insideShop=false;g.shopReturn=room?INTERIORS[room].door:null;Object.assign(g.player,{walk:0},pose);}
 begin(g,loading=false){
  const p=this.phase;this.dress(g);this.boardAt=null;g.family.hidden=p==='title';
  if(TOGETHER.has(p))this.company??=new Company();else this.company=null;
  if(!['ambush','hold','arrest'].includes(p)){this.vehicles=[];this.actors=[];this.heli=null;if(this.gone){g.traffic.push(...this.gone);this.gone=null;}}
  if(this.grandma){g.wanted=0;g.cops=[];}else if(g.clock.staged!=null){g.clock.staged=g.clock.stagedSnow=null;g.clock.update(0,false);}
  if(p==='dig'||p==='title')this.inside(g,'cave',{...START,a:PI/2-.2});
  if(p==='cave'){this.stage(g,335,{rain:1,wet:.9,cloud:.6,canopy:0});this.inside(g,'cave',{...START,a:PI/2-.2});g.emit('scene');}
  if(p==='ambush')this.ambush(g);
  if(p==='sunday')this.sunday(g);
  if(this.seated)this.settle(g);
  if(p==='ringing')g.emit('a2Sound',{kind:'buzz'});
  if(p==='call')this.talk(g,'call','UNKNOWN NUMBER');
  if(p==='after')this.talk(g,'after','');
  if(p==='nobody')this.chorus='NOBODY.';
  if(p==='minecraft')this.chorus='Minecraft.';
  if(p==='quiet'&&!loading&&g.interior==='home'){
   for(const id of MATES)Object.assign(g.family.records[id],{lying:false,controller:false,routine:false});
   Object.assign(g.player,HOME_STANDING_POSE,{a:PI*.6});Object.assign(g.family.records.lewis,{x:168,y:290});Object.assign(g.family.records.isaac,{x:172,y:372});this.company.room='home';this.company.trail=[];
  }
  if(p==='bulb'){this.inside(g,'base',{...BASE_ROOM.entry,a:0});this.company.gather(g);this.boardAt={...BOARD_START};Object.assign(g.family.records.lewis,{x:64,y:226,a:0});Object.assign(g.family.records.isaac,{x:64,y:280,a:0});}
  if(p==='wheel')this.boardAt={...BOARD_START};
  if(p==='plan1')this.talk(g,'plan1','THE GARAGE');
  if(p==='plan2')this.talk(g,'plan2','THE GARAGE');
  if(p==='desk')this.talk(g,'desk','HMP NENE VIEW');
  if(p==='visit'&&loading)this.inside(g,'prison',{x:1060,y:1206,a:-PI/2});
  if(p==='back'&&!loading){this.inside(g,'prison',{x:1060,y:1206,a:PI/2});this.company.gather(g);g.emit('scene');}
  if(GARAGE.has(p)&&g.interior!=='base'){this.inside(g,'base',{...spots.charlie,a:-PI/2});this.company.gather(g);}
  if(p==='passed'){
   if(!this.state.passed.includes(VISITING_TIME))this.state.passed.push(VISITING_TIME);
   const n=this.state.passed.length;g.emit('missionPassed',{title:VISITING_TIME,respect:0,totalRespect:0,tally:'Act 2 · '+n+' of 5 missions'});
  }
  if(p==='try'){
   if(!loading||g.family.records.lewis.interior==='base')g.family.sendOut();
   if(!g.family.told){g.family.told=true;g.emit('switchingUnlocked');}
  }
  if(loading&&this.company)this.company.gather(g);
  g.syncPookie?.();if(this.seated&&g.pookie.following)Object.assign(g.pookie,{x:214,y:392,a:-2.4});
 }
 talk(g,key,role){if(this.queued)return;this.queued=true;const lines=A2_LINES[key].map(([who,text,cue])=>[who,role,text,{exact:true,...(cue?{cue}:{})}]);lines.at(-1)[3].after='story:a2-'+key;g.emit('extraDialog',{lines});}
 // Under a conversation the world is still; the helicopter is not.
 idle(dt,g){if(this.phase==='hold')this.circle(dt,g);}
 cue(what){this.hush=what==='hush';}
 dialogueDone(key,g){
  if(key==='ambush'&&this.phase==='hold')this.enter('arrest',g);
  if(key==='call'&&this.phase==='call'){g.emit('a2Sound',{kind:'hangup'});this.enter('look',g);}
  if(key==='after'&&this.phase==='after')this.enter('nobody',g);
  if(key==='plan1'&&this.phase==='plan1')this.enter('write1',g);
  if(key==='plan2'&&this.phase==='plan2')this.enter('minecraft',g);
  if(key==='desk'&&this.phase==='desk')this.marks.fade=Math.max(.001,this.state.elapsed);
 }
 answer(g){if(this.phase!=='ringing')return false;this.enter('call',g);return true;}
 sceneDone(kind,g){
  if(kind!==this.scene)return;
  this.enter({dig:'cave',title:'sunday',write1:'pleased',write2:'drive',visit:'back',plan:'leave'}[kind],g);
 }

 // ---- The Cross, just before dawn -----------------------------------------
 ambush(g){
  this.stage(g,341,{rain:1,wet:.95,cloud:.65,canopy:0});this.inside(g,null,{...OUT,a:PI/2});
  this.vehicles=CARS.map((c,i)=>({id:'a2-police-'+i,type:'police',police:true,x:c.x,y:c.y,a:c.a,speed:0,emergency:true,hp:100,visible:true,leave:c.path.map(([x,y])=>({x,y})),delay:0}));
  this.actors=[...OFFICERS.map(([x,y],i)=>({id:'a2-officer-'+i,name:'',role:'officer',x,y,a:Math.atan2(STAND.y-y,STAND.x-x),walk:0,color:'#3b5475',trim:'#1d2735',kit:'police',car:this.vehicles[[5,1,3,4,2,6][i]]})),{id:'a2-chief',name:'',role:'officer',chief:true,x:5202,y:2092,a:-PI/2,walk:0,color:'#2b3d57',trim:'#141b27',kit:'police',car:this.vehicles[0]}];
  this.heli={id:'police-helicopter',name:'Pilot',x:CROSS.x+260,y:CROSS.y-240,a:0,approach:0,t:0};
  this.clearStreet(g);g.emit('scene');
 }
 clearStreet(g){const near=c=>dist(c,CROSS)<1100;this.gone=[...(this.gone||[]),...g.traffic.filter(near)];g.traffic=g.traffic.filter(c=>!near(c));for(const p of g.peds)if(dist(p,CROSS)<620){p.x+=p.x<CROSS.x?-900:900;}}
 circle(dt,g,leaving=0){
  const h=this.heli;if(!h)return;h.t+=dt;const a=h.t*.55-.9,r=250+leaving*leaving*240,x=CROSS.x+Math.cos(a)*r+leaving*leaving*170,y=CROSS.y+30+Math.sin(a)*r*.62-leaving*leaving*120;h.a=Math.atan2(y-h.y,x-h.x);h.x=x;h.y=y;if(leaving>4)this.heli=null;
 }
 depart(dt,g){
  const e=this.state.elapsed,her=g.player,car=this.vehicles[0],chief=this.actors.at(-1),mate=this.actors[2],door={x:car.x+36,y:car.y+16};
  const walk=(p,to,speed)=>{const d=dist(p,to);if(d<2)return true;const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/13;return false;};
  if(!this.marks.in){
   if(e>.5){const there=walk(her,door,58);walk(chief,{x:her.x+22,y:her.y+6},72);walk(mate,{x:her.x-22,y:her.y-2},72);if(there&&e>1.6){this.marks.in=e;g.family.hidden=true;g.emit('door',{kind:'vehicle',entering:true});}}
   return;
  }
  const t=e-this.marks.in;
  for(const p of this.actors)if(!p.gone&&t>.4){const c=p.car,at={x:c.x+Math.cos(c.a)*6-Math.sin(c.a)*26*(p.x*-Math.sin(c.a)+p.y*Math.cos(c.a)>c.x*-Math.sin(c.a)+c.y*Math.cos(c.a)?1:-1),y:c.y+Math.sin(c.a)*6+Math.cos(c.a)*26*(p.x*-Math.sin(c.a)+p.y*Math.cos(c.a)>c.x*-Math.sin(c.a)+c.y*Math.cos(c.a)?1:-1)};if(walk(p,at,128)||t>2.4){p.gone=true;p.visible=false;g.emit('door',{kind:'vehicle',entering:true});}}
  this.vehicles.forEach((c,i)=>{
   if(t<2.5+i*.62||!c.leave.length)return;const to=c.leave[0],want=Math.atan2(to.y-c.y,to.x-c.x),first=c.back===undefined;
   // Nose in means backing out first.
   if(first)c.back=.75;if(c.back>0){c.back-=dt;c.speed=-70;c.x-=Math.cos(c.a)*70*dt;c.y-=Math.sin(c.a)*70*dt;c.a+=Math.atan2(Math.sin(want-c.a),Math.cos(want-c.a))*dt*1.4;return;}
   c.speed=Math.min(330,Math.max(0,c.speed)+170*dt);c.a+=Math.max(-3.4*dt,Math.min(3.4*dt,Math.atan2(Math.sin(want-c.a),Math.cos(want-c.a))));c.x+=Math.cos(c.a)*c.speed*dt;c.y+=Math.sin(c.a)*c.speed*dt;if(dist(c,to)<46)c.leave.shift();if(!c.leave.length)c.visible=false;
  });
  this.circle(dt,g,Math.max(0,t-3)*.75);
  if(e>15.6)this.enter('title',g);
 }

 // ---- One o'clock on Sunday -----------------------------------------------
 sunday(g){
  g.clock.minutes=780;g.clock.weather=new Weather({seed:141,day:2,fixed:3660});g.clock.update(0,false);this.hush=false;g.family.hidden=false;
  Object.assign(g.rs3,{x:3160,y:5020,a:PI/2,speed:0});g.wanted=0;g.cops=[];g.impounded=null;g.emit('scene');
 }
 settle(g){
  this.inside(g,'home',{...ARMCHAIR_POSE});const base={interior:'home',ride:null,routine:false,passenger:false,rolling:false,walk:0};
  Object.assign(g.family.records.lewis,base,{x:122,y:330,a:PI,lying:false,controller:true});Object.assign(g.family.records.isaac,base,{x:150,y:402,a:PI+.35,lying:true,controller:false});
 }

 // ---- Objectives and buttons ----------------------------------------------
 objective(g){
  const m={story:true,act:2,mission:1,missionTitle:'Grand Theft Grandma'};
  if(this.phase==='cave'&&!this.locked)return {...m,mission:0,kind:'interact',title:'Climb the ladder.',hint:'Back up to the fresh air.',x:LADDER.x,y:LADDER.y-22,room:'cave'};
  if(this.phase==='quiet'){const at=g.interior==='home'?{...INTERIORS.home.exit,room:'home'}:g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:{x:SIDE_DOOR.x,y:SIDE_DOOR.y};return {...m,mission:0,kind:'interact',title:'Talk somewhere Dad can’t hear.',hint:g.interior?'Somewhere outside, away from the piano.':'Round the side of the garage.',...at};}
  if(this.phase==='try')return {...m,mission:0,kind:'interact',title:'Switch to Lewis or Isaac.',hint:g.touching===false?'Hold the mouse on Charlie, slide to a brother and let go. Or press C.':'Hold your thumb on Charlie, slide to a brother and let go.',x:g.mapActor.x,y:g.mapActor.y,hideWaypoint:true};
  const v={...m,act:0,missionTitle:VISITING_TIME,totalSteps:3};
  if(this.phase==='drive'){
   if(g.interior==='prison')return {...v,step:2,progress:.4,kind:'interact',title:'Sign in at the desk.',hint:'Act natural.',...PLACES.desk,room:'prison'};
   if(g.interior)return {...v,step:1,progress:0,kind:'interact',title:'Drive to HMP Nene View.',hint:'Gertrude is out on the drive.',...INTERIORS[g.interior].exit,room:g.interior};
   const there=this.atPrison(g.actor);
   if(!there&&!(g.inCar&&g.activeVehicle==='rs3'))return {...v,step:1,progress:0,kind:'car',title:'Get into Gertrude.',hint:'All three of you.',x:g.rs3.x,y:g.rs3.y};
   return {...v,step:there?2:1,progress:there?.34:.1,kind:'interact',title:there?'Go in and visit Grandma.':'Drive to HMP Nene View.',hint:there?'Park up and use the front door.':'Over the bridge, then all the way south.',x:PRISON_DOOR.x,y:PRISON_DOOR.y+34};
  }
  if(this.phase==='back'){const at=g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:!g.inCar&&dist(g.player,g.rs3)<1500&&dist(g.player,SIDE_DOOR)>1500?{x:g.rs3.x,y:g.rs3.y,kind:'car'}:{x:SIDE_DOOR.x,y:SIDE_DOOR.y};return {...v,step:3,progress:.7,kind:'interact',title:'Get back to the garage.',hint:'You all need to see that board.',...at};}
  return null;
 }
 atPrison(p){return p.x>PRISON.x-40&&p.x<PRISON.x+PRISON.w+40&&p.y>PRISON.y-30&&p.y<PRISON.y+PRISON.h+40;}
 nearGarage(g){return this.garageOpen&&!g.interior&&!g.riding&&!g.circuit.active&&!g.wanted&&dist(g.player,SIDE_DOOR)<50;}
 actionLabel(g){
  if(this.locked)return '';
  if(this.phase==='cave')return dist(g.player,LADDER)<88?'CLIMB THE LADDER':'';
  if(this.nearGarage(g))return 'GO INTO THE GARAGE';
  if(this.phase==='drive'&&g.interior==='prison'&&dist(g.player,PLACES.desk)<70)return 'TALK TO THE GUARD';
  return '';
 }
 act(g){
  const label=this.actionLabel(g);if(!label)return false;
  if(label==='CLIMB THE LADDER'){this.enter('climb',g);g.emit('a2Sound',{kind:'ladder'});return true;}
  if(label==='GO INTO THE GARAGE')return g.enterInterior('base');
  if(label==='TALK TO THE GUARD'){this.enter('desk',g);return true;}
  return false;
 }
 onEnterInterior(id,g){
  this.company?.gather(g);
  if(id!=='base')return;
  if(this.phase==='quiet')this.enter('bulb',g);
  else if(this.phase==='back')this.enter('passed',g);
 }
 onLeaveInterior(id,g){this.company?.gather(g);}

 // ---- What the camera looks at --------------------------------------------
 cameraTarget(g,w,h){
  if(!['ambush','hold','arrest'].includes(this.phase))return null;
  const zoom=clamp(Math.min(w/640,h/590),.5,1.25);return {x:CROSS.x+6,y:CROSS.y+(w<h?100:82),zoom,lead:0};
 }
 roomView(g,w,h){
  if(this.seated)return {x:330,y:h<520?338:320,zoom:clamp(Math.min(w/690,h/520),.72,1.3)};
  // Keep her, and what she says, clear of the objective card.
  if(['cave','climb'].includes(this.phase)){
   const zoom=clamp(Math.min((w-36)/760,(h-120)/680),.75,1.4),low=680-h/2/zoom;
   return {x:w<h?g.player.x:Math.min(380,g.player.x+10),y:low<=340?340:clamp(g.player.y,160,low),zoom};
  }
  if(['bulb','wheel','plan1','pleased','plan2','minecraft','passed','leave'].includes(this.phase))return {x:280,y:216,zoom:clamp(Math.min(w/590,h/540),.6,1.4)};
  return null;
 }
 voices(g){if(!this.chorus)return [];return [{actor:g.actor,text:this.chorus,id:'a2-charlie',player:true},...g.family.others(g).map(p=>({actor:p,text:this.chorus,id:'a2-'+p.who}))];}

 // ---- Every frame ---------------------------------------------------------
 say(g,lines,seconds=2.5){for(const [who,text] of lines)g.speech.enqueue({speaker:who,text,tag:'a2',remaining:seconds,...(who==='Charlie'||who==='Grandma'?{}:{actor:'brother-'+who.toLowerCase()})});}
 once(key){if(this.state.said[key])return false;this.state.said[key]=true;return true;}
 at(key,when,fn){if(!this.marks[key]&&this.state.elapsed>=when){this.marks[key]=true;fn();}}
 walkTo(g,p,to,speed,dt,face){const d=dist(p,to);if(d<2){if(face!==undefined)p.a+=Math.atan2(Math.sin(face-p.a),Math.cos(face-p.a))*Math.min(1,dt*8);return true;}const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/16;return false;}
 huddle(g,dt,lewis=spots.lewis){const r=g.family.records;this.walkTo(g,g.player,spots.charlie,120,dt,-PI/2);this.walkTo(g,r.isaac,spots.isaac,112,dt,-PI/2-.2);return this.walkTo(g,r.lewis,lewis,130,dt,PI/2+.2);}
 step(dt,g){
  const s=this.state,p=s.phase,held=this.locked;s.elapsed+=dt;const e=s.elapsed,sound=kind=>g.emit('a2Sound',{kind});
  if(held)g.time+=dt;
  if(p==='cave')this.cave(dt,g,sound);
  else if(p==='climb'){g.player.y-=dt*16;if(e>1.1)this.enter('ambush',g);}
  else if(p==='ambush'){
   const f=ease((e-.7)/1.5);Object.assign(g.player,{x:OUT.x,y:OUT.y+(STAND.y-OUT.y)*f,a:PI/2,walk:f>0&&f<1?e*7:0});this.circle(dt,g);if(e>4.6)this.enter('hold',g);
  }else if(p==='hold'){this.circle(dt,g);if(!this.queued)this.talk(g,'ambush','');}
  else if(p==='arrest')this.depart(dt,g);
  else if(p==='sunday'){if(e>6)this.enter('ringing',g);}
  else if(p==='ringing'){if(Math.floor(e/1.7)!==Math.floor((e-dt)/1.7))sound('buzz');}
  else if(p==='look'){const r=g.family.records;r.isaac.a=PI-.9*ease(e/.7);g.player.a=PI+.7*Math.sin(clamp(e/2.2)*PI*2);if(e>2.4)this.enter('after',g);}
  else if(p==='nobody'){if(e>2.3){this.hush=false;this.enter('quiet',g);}}
  else if(p==='bulb'){
   this.at('shut',.15,()=>sound('doorShut'));this.at('click',1.15,()=>sound('click'));this.at('buzz',1.5,()=>sound('bulb'));this.at('die',2.6,()=>sound('bulbDie'));this.at('again',3.9,()=>sound('bulb2'));
   if(e>5)this.huddle(g,dt,{x:398,y:176});if(e>6.7)this.enter('wheel',g);
  }else if(p==='wheel'){
   const f=ease((e-.6)/2.9),b=this.boardAt={x:BOARD_START.x+(BOARD_SPOT.x-BOARD_START.x)*f,y:BOARD_START.y+(BOARD_SPOT.y-BOARD_START.y)*f,lean:Math.sin(e*13)*.006*(f>0&&f<1?1:0)},r=g.family.records.lewis;
   this.at('roll',.55,()=>sound('castor'));
   if(e<3.6){Object.assign(r,{x:b.x+BOARD_SPOT.w+15,y:b.y+92,a:PI,walk:(r.walk||0)+(f>0&&f<1?dt*7:0)});this.walkTo(g,g.player,spots.charlie,120,dt,-PI/2);this.walkTo(g,g.family.records.isaac,spots.isaac,112,dt,-PI/2-.2);}
   else if(this.huddle(g,dt)&&e>5)this.enter('plan1',g);
  }else if(p==='pleased'){const r=g.family.records.lewis;r.a=-PI/2+(PI+.2)*ease((e-.35)/.45);r.lift=Math.max(0,Math.sin((e-1)*9))*(e>1&&e<1.35?7:0);if(e>1.9)this.enter('plan2',g);}
  else if(p==='minecraft'){if(e>2.1)this.enter('write2',g);}
  else if(p==='desk'){if(this.marks.fade&&e-this.marks.fade>.8)this.enter('visit',g);}
  else if(p==='passed'){this.huddle(g,dt);if(e>6.4)this.enter('plan',g);}
  else if(p==='leave'){
   const r=g.family.records,door={x:BASE_ROOM.exit.x+4,y:BASE_ROOM.exit.y};this.walkTo(g,g.player,spots.charlie,90,dt,PI);
   MATES.forEach((id,i)=>{if(r[id].interior&&e>.4+i*.7&&this.walkTo(g,r[id],{x:i?150:110,y:252},150,dt)&&(this.marks[id]??=true))r[id].through=true;if(r[id].through&&this.walkTo(g,r[id],door,150,dt)){r[id].interior=null;r[id].through=false;sound('doorShut');}});
   if(e>4.6||MATES.every(id=>!r[id].interior)&&e>2){for(const id of MATES)delete r[id].through;this.enter('try',g);}
  }
  else if(p==='try'){if(g.family.active!=='charlie'&&!g.family.arriving)this.enter('free',g);}
  if(this.company&&!this.scene&&FREE.has(p)){this.company.step(g,dt);this.banter(g);}
 }
 cave(dt,g,sound){
  const e=this.state.elapsed;this.at('tray',.95,()=>sound('tray'));this.at('line',1.9,()=>this.say(g,[['Grandma','Now, about that Sunday lunch.']],3.2));
  this.thud=(this.thud??3.4)-dt;if(this.thud<=0){this.thud=2.1+g.rng()*1.9;sound('thud');for(let i=0;i<15;i++){const a=g.rng()*PI*2,r=g.rng()*150;this.dust.push({x:g.player.x+Math.cos(a)*r,y:g.player.y+Math.sin(a)*r,z:42+g.rng()*46,v:0,s:1.2+g.rng()*2.1,life:1.5+g.rng()});}}
  for(const d of this.dust){d.v+=dt*120;d.z=Math.max(0,d.z-d.v*dt);d.life-=dt;}this.dust=this.dust.filter(d=>d.life>0);
  if(e<1.9)g.player.walk=e*3;
 }
 banter(g){
  const p=g.actor;if(!this.company.seated)return;
  if(this.phase==='drive'){
   if(p.x>6900&&p.y<1900&&this.once('bridge'))this.say(g,BANTER.bridge,2.4);
   const b=onBridge(p.x,p.y);if(Math.abs(b.across)<BRIDGE.half&&b.along>BRIDGE.length*.36&&b.along<BRIDGE.length&&this.once('groan')){g.emit('a2Sound',{kind:'groan'});this.say(g,BANTER.groan,2.4);}
   if(dist(p,{x:POWER.x+POWER.w/2,y:POWER.y+POWER.h/2})<1150&&this.once('power'))this.say(g,BANTER.power,2.8);
  }
  if(this.phase==='back'){const b=onBridge(p.x,p.y);if(Math.abs(b.across)<260&&b.along<BRIDGE.length+320&&this.once('back')){this.say(g,BANTER.back,2.7);this.look={until:g.time+5};}}
 }
}
export {HOME};
