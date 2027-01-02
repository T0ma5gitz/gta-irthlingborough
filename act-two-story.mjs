// Act 2's story: the tunnel, the ambush, the phone call, the garage and the
// first visit to HMP Nene View. It runs alongside Act 1's finished story, which
// stays exactly as it was left; nothing in here changes an Act 1 mission.
import {ARRIVAL} from './arrival.mjs?v=145';
import {Pizzeria,ORDER} from './pizza-job.mjs?v=148';
import {Canoe,HOP_IN} from './canoe.mjs?v=148';
import {PodRings} from './pod-replay.mjs?v=151';
import {stepCrew,crewVoices as bridgeVoices} from './bridge-crew.mjs?v=161';
import {stepFans,fanVoices} from './jump-fans.mjs?v=161';
const crewVoices=()=>[...bridgeVoices(),...fanVoices()];
import {CROSS,HOME} from './borough-layout.mjs?v=148';
import {INTERIORS} from './interiors.mjs?v=161';
import {ARMCHAIR_POSE,risePose} from './home-scene.mjs?v=145';
import {nearHeadset,TRY} from './headset.mjs?v=164';
import {Weather} from './weather.mjs?v=112';
import {footRoute} from './foot-route.mjs?v=96';
import {A2_LINES,BANTER,OVERHEARD,SKETCH,GATE_CALL} from './act-two-script.mjs?v=145';
import {Company,MATES} from './company.mjs?v=161';
import {SIDE_DOOR,BOARD_SPOT,BOARD_START,BASE_ROOM,SHEET} from './base-room.mjs?v=125';
import {BLANK,WRITTEN,TITLED,PLANNED} from './plan-board.mjs?v=131';
import {PRISON_DOOR,PRISON,VISITOR_BAYS,PULL_UP,PRISON_INTERCOM} from './prison-plan.mjs?v=118';
import {BOOTH,barCorridor} from './prison-rooms.mjs?v=145';
import {onBridge,BRIDGE,bridgePoint} from './east-plan.mjs?v=148';
import {LARRY_HOME} from './larry-script.mjs?v=145';
import {Larry,LARRY,LARRY_GATE,larryReady} from './larry.mjs?v=161';
import {COVER,PARKED,BLOCKADE,GATE_GAP,ROOM,boxNear} from './larry-plan.mjs?v=148';
import {Isaac,isaacReady} from './isaac.mjs?v=161';
import {ISAAC_HOME} from './isaac-script.mjs?v=123';
import {DO_NOT_PULL,AT_GATE as POWER_GATE,LANDED} from './isaac-plan.mjs?v=122';
import {Charlie,POD_DAY,POD_QUOTE,charlieReady} from './charlie.mjs?v=151';
import {PRIZE,FEE} from './charlie-plan.mjs?v=148';
import {CHARLIE_HOME} from './charlie-script.mjs?v=145';
import {SHOW} from './pod-plan.mjs?v=148';
import {VENT_END} from './power-rooms.mjs?v=137';
import {ROADWORKS} from './traffic.mjs?v=148';
import {Finale,LUNCH} from './finale.mjs?v=161';
import {PIECES,FIN_SAYS} from './finale-script.mjs?v=130';
import {BRIDGE_STATE} from './bridge-state.mjs?v=148';
import {BLACKOUT} from './blackout.mjs?v=127';
import {cleanJobs,ODD_JOBS_TWO} from './odd-jobs-two.mjs?v=145';
import {LarryJob,SadLarry,HappyLarry} from './larry-job.mjs?v=161';
import {CraneJob,Scrapman} from './crane-job.mjs?v=163';
import {Yard,Stall,yardOpen} from './crane-yard.mjs?v=163';
import {RIG} from './yards-plan.mjs?v=145';
import {GiantJob,ModelTown} from './giant-job.mjs?v=145';
import {Worth,WorthJob} from './worth-job.mjs?v=161';
import {CAB} from './crane-plan.mjs?v=145';
import {ICECREAM} from './pod-plan.mjs?v=148';
import {GATE as WORKS_GATE} from './larry-plan.mjs?v=148';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const LOOK='LOOK AT THE PLAN';
export const VISITING_TIME='Visiting Time';
export const A2_PHASES=['dig','cave','climb','ambush','hold','arrest','title','sunday','ringing','call','dug','call2','look','after','out','nobody','rise','quiet','bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','drive','gate','gateopen','desk','through','sitdown','visit','goodbye','back','passed','sketch','plan','spread','try','free'];
const SCENES={dig:'dig',title:'title',write1:'write1',write2:'write2',visit:'visit',plan:'plan'};
const FREE=new Set(['cave','quiet','drive','through','back','try','free']);
const GRANDMA=new Set(['dig','cave','climb','ambush','hold','arrest','title']);
const TOGETHER=new Set(['rise','quiet','bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','drive','gate','gateopen','desk','through','sitdown','visit','goodbye','back','passed','sketch','plan','spread']);
const BOOTHED=new Set(['sitdown','visit','goodbye']);
const SITTING=new Set(['sunday','ringing','call','dug','call2','look','after','out','nobody']);
// Pookie comes to the first meeting, then lives in the front room.
const MEETING=new Set(['bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2']),HERS={room:'home',x:238,y:236},BY_THE_BOARD={x:292,y:190};
const AT_GATE=new Set(['gate','gateopen']);
const GARAGE=new Set(['bulb','wheel','plan1','write1','pleased','plan2','minecraft','write2','passed','sketch','plan','spread']);
// Loading part-way through a scene starts that scene again from its beginning.
const AGAIN={climb:'cave',hold:'ambush',arrest:'ambush',call:'ringing',dug:'ringing',call2:'ringing',look:'ringing',after:'ringing',out:'ringing',nobody:'ringing',rise:'ringing',gate:'drive',gateopen:'drive',wheel:'bulb',plan1:'bulb',write1:'bulb',pleased:'bulb',plan2:'bulb',minecraft:'bulb',write2:'bulb',desk:'drive',sitdown:'through',visit:'through',goodbye:'back',passed:'plan',sketch:'plan',spread:'try'};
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
// Spread out, so there is somebody to change to and somewhere to be.
export const TRIANGLE={charlie:{x:272,y:306,a:-PI/2},lewis:{x:158,y:204,a:PI*.3},isaac:{x:378,y:204,a:PI*.7}};
const PAN={hold:1.7,end:3.3},BEFORE_DARK=new Set(['call','gotit','sheetoff','push','enter','start','topower','buzz','intercom','stroll','lever']);
// Up off the furniture: Charlie on open carpet with the way out clear in front
// of him, the other two over by the telly, and Pookie round behind his chair.
export const UP={charlie:{x:180,y:288},lewis:{x:128,y:272},isaac:{x:134,y:314},pookie:[{x:196,y:376},{x:196,y:330},{x:204,y:268},{x:236,y:264}]};
const PAD={at:.45,from:{x:124,y:330},to:{x:130,y:356}};
const spots={charlie:{x:262,y:238},isaac:{x:326,y:250},lewis:{x:222,y:176}};
// Each brother's own mission: whose it is, when it begins, and what is said
// about it afterwards. They can be done in any order.
const OWN={
 larry:{title:LARRY,who:'lewis',make:Larry,ready:larryReady,home:LARRY_HOME},
 isaac:{title:DO_NOT_PULL,who:'isaac',make:Isaac,ready:isaacReady,home:ISAAC_HOME},
 charlie:{title:POD_DAY,who:'charlie',make:Charlie,ready:charlieReady,home:CHARLIE_HOME}
};
export const boardWith=titles=>{const done=Object.values(OWN).filter(o=>titles.includes(o.title)).map(o=>o.who);return done.length?{...PLANNED,done,boom:done.includes('lewis')?1:0,beast:done.includes('charlie')?1:0}:PLANNED;};
export class ActTwoStory{
 constructor(raw=null){
  const phase=raw?.phase==='leave'?'spread':A2_PHASES.includes(raw?.phase)?raw.phase:'dig';
  this.state={phase:AGAIN[phase]||phase,elapsed:0,said:{...(raw?.said||{})},passed:Array.isArray(raw?.passed)?raw.passed.filter(m=>[VISITING_TIME,LARRY,DO_NOT_PULL,POD_DAY,LUNCH].includes(m)):[],done:!!raw?.done,beast:!!raw?.beast,oops:!!raw?.oops,jobs:cleanJobs(raw?.jobs)};
  if(phase==='free'&&!raw?.passed)this.state.passed=[VISITING_TIME];
  // A brother's own mission, while there is one. It answers for itself.
  const own=phase==='free'&&OWN[raw?.quest?.id];this.quest=own?new own.make(raw.quest):phase==='free'&&raw?.quest?.id==='finale'?new Finale(raw.quest):phase==='free'&&raw?.quest?.id==='larryjob'?new LarryJob(raw.quest):phase==='free'&&raw?.quest?.id==='cranejob'?new CraneJob(raw.quest):phase==='free'&&raw?.quest?.id==='giantjob'?new GiantJob():null;
  // Nene Works, for as long as anybody can still see the state of it.
  this.site=null;this.sad=new SadLarry();this.happy=new HappyLarry();this.yard=null;this.scrap=new Scrapman();this.model=new ModelTown();this.worth=new Worth(this);this.canoe=new Canoe(this);this.pizzeria=new Pizzeria(this);this.pod=new PodRings(this);this.stall=null;this.selling=null;
  this.company=null;this.vehicles=[];this.actors=[];this.heli=null;this.hush=false;this.chorus=null;this.dust=[];this.gone=null;this.boardAt=null;this.line=null;this.booth=null;this.walkOff=null;this.glance=330;this.queued=false;this.marks={};this.arriveT=null;this.panT=null;
 }
 snapshot(){const s=this.state;return {phase:s.phase,said:{...s.said},passed:[...s.passed],...(s.oops?{oops:true}:{}),...(s.done?{done:true,beast:s.beast}:{}),...(ODD_JOBS_TWO.some(j=>s.jobs[j.id].found)?{jobs:cleanJobs(s.jobs)}:{}),...(this.quest&&!this.quest.unsaved?{quest:this.quest.snapshot()}:{})};}
 // Lewis hanging about outside the works is still free roam.
 get duty(){return this.quest&&!this.quest.loose?this.quest:null;}
 get phase(){return this.state.phase;}
 // All three jobs done, and the big night still to come.
 get primed(){return this.phase==='free'&&!this.quest&&!this.done&&Object.values(OWN).every(o=>this.state.passed.includes(o.title));}
 get done(){return this.state.done;}
 get finale(){return this.quest?.id==='finale'?this.quest:null;}
 get active(){return !!this.duty||!['try','free'].includes(this.phase);}
 get locked(){if(this.arriveT!=null||this.panT!=null)return true;if(this.duty)return this.quest.locked;return !FREE.has(this.phase)||this.phase==='cave'&&this.state.elapsed<1.9||!!this.company?.holding;}
 get scene(){return this.duty?this.quest.scene:this.looking?'board':SCENES[this.phase]||null;}
 get grandma(){return GRANDMA.has(this.phase)||!!this.quest?.grandma;}
 get seated(){return SITTING.has(this.phase);}
 get alerting(){return this.phase==='ringing';}
 get cinematic(){return this.arriveT!=null||this.panT!=null?true:this.duty?this.quest.cinematic:!FREE.has(this.phase);}
 get silent(){return GRANDMA.has(this.phase)||this.phase==='bulb'||!!this.quest?.quiet;}
 // Gertrude is under a sheet in the garage until the big night, or being fitted.
 // What Charlie has on him. Nobody ever says it out loud.
 get cash(){if(this.quest?.id==='worth'&&this.quest.till)return this.quest.cash;return this.state.jobs.worth.paid?null:this.quest?.id==='charlie'&&!this.quest.loose?this.quest.cash:this.state.passed.includes(POD_DAY)?PRIZE-FEE:null;}
 get posterKept(){return this.quest?.id==='charlie'?!!this.quest.posterKept:this.state.passed.includes(POD_DAY);}
 get sheeted(){return this.state.passed.includes(POD_DAY)&&!this.done&&(this.finale?['call','gotit'].includes(this.finale.phase):!this.quest?.stowed);}
 get stowed(){return this.sheeted||!!this.quest?.stowed;}
 get piano(){return !this.hush&&!this.grandma&&!this.finale?.asleepAtHome&&!(this.phase==='passed');}
 get siren(){return ['ambush','hold'].includes(this.phase)||this.phase==='arrest'&&this.state.elapsed<7||!!this.quest?.siren;}
 get mission(){if(this.duty)return this.quest.mission;return ['drive','gate','gateopen','desk','through','sitdown','visit','goodbye','back'].includes(this.phase)?1:0;}
 get switching(){return !this.duty&&['try','free'].includes(this.phase);}
 get garageOpen(){return !this.grandma&&!SITTING.has(this.phase);}
 get ambient(){return true;}
 get fade(){
  if(this.duty)return this.quest.fade;
  const e=this.state.elapsed;
  if(this.phase==='cave')return 1-clamp(e/1.1);
  if(this.phase==='climb')return clamp(e/.8);
  if(this.phase==='ambush')return 1-clamp(e/1.2);
  if(this.phase==='arrest')return clamp((e-13.2)/2.2);
  if(this.phase==='sunday')return 1-clamp((e-.4)/2);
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
  const p=this.phase;if(['quiet','bulb','wheel','plan1'].includes(p))return BLANK;if(['pleased','plan2','minecraft'].includes(p))return WRITTEN;if(this.finale)return boardWith(this.state.passed);if(!this.duty&&this.mission||['passed','sketch'].includes(p))return TITLED;const now=this.quest&&!this.quest.loose?OWN[this.quest.id]?.title:null;return boardWith(this.state.passed.filter(m=>m!==now));
 }
 dress(g){g.family.guise=this.grandma?'grandma':null;g.family.held=TOGETHER.has(this.phase)||this.seated||this.grandma||!!this.finale;}

 // ---- Getting from one moment to the next ---------------------------------
 enter(phase,g){
  this.state.phase=phase;this.state.elapsed=0;this.queued=false;this.chorus=null;this.line=null;this.marks={};this.begin(g);g.resetDrivingInputs?.(true);g.emit('save');g.emit('lockInput');
 }
 attach(g){Object.assign(SHOW,{wrecks:true,van:true,pizza:true});RIG.pose=RIG.load=RIG.pitArt=null;for(const v of [...g.vehicles,g.car])if(v)delete v.hoisted;this.scrapyard(g);delete g.player.kit;BLACKOUT.on=false;BLACKOUT.room=BLACKOUT.base=null;BRIDGE_STATE.phase=this.done?'patched':'whole';if(this.done)g.story.sting.state.grandmaArrested=false;this.begin(g,true);this.quest?.attach(g);this.sheet(g);this.roadworks(g);this.seal(g);}
 // Nene Metals, from the morning after the derby onwards; and the pitch at
 // Santa Pod where the van used to be.
 scrapyard(g){
  const open=yardOpen(this),done=this.state.jobs.crane.done;if(open&&!this.yard){this.yard=new Yard(done?6:0);if(this.quest?.id!=='cranejob')this.yard.settle(g);}else if(!open&&this.yard){this.yard=null;RIG.pose=RIG.load=RIG.pitArt=null;}
  if(this.quest?.id!=='charlie')SHOW.van=!open;this.selling=open?done:null;if(open&&done&&!this.finale)this.stall??=new Stall(ICECREAM);else this.stall=null;
 }
 // ---- A mission of somebody's own -------------------------------------------
 // She takes up room, sheet or no sheet.
 sheet(g){const list=BASE_ROOM.furniture,i=list.findIndex(f=>f.kind==='sheet'),on=this.sheeted;if(on&&i<0)list.push({...SHEET});if(!on&&i>=0)list.splice(i,1);
  if(on)for(const p of [g.interior==='base'?g.player:null,...Object.values(g.family.records).filter(r=>r.interior==='base')])if(p&&p.x>SHEET.x-16&&p.x<SHEET.x+SHEET.w+34&&p.y>SHEET.y-16&&p.y<SHEET.y+SHEET.h+18)p.x=SHEET.x-24;}
 pass(title,g){if(!this.state.passed.includes(title))this.state.passed.push(title);g.emit('missionPassed',{title,respect:0,totalRespect:0,tally:'Act 2 · '+this.state.passed.length+' of 5 missions'});}
 // ---- The big night -------------------------------------------------------
 breakout(g){this.quest=new Finale();this.quest.begin(g);g.emit('save');g.emit('lockInput');g.emit('scene');}
 // Everything they know, out loud, once.
 pieces(g){
  this.setting=true;for(const id of ['charlie',...MATES])if(id!==g.family.active)Object.assign(g.family.records[id],TRIANGLE[id],{interior:'base',routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,sweeping:false,lying:false,controller:false});this.home=this.panT!=null?PAN.end+.2:1.2;this.homeSays=null;
 }
 finaleDone(g){
  this.quest.end(g);this.quest=null;Object.assign(this.state,{done:true,beast:false});BRIDGE_STATE.phase='patched';g.story.sting.state.grandmaArrested=false;
  const at={interior:'home',routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,sweeping:false};
  if(g.family.active!=='charlie'){g.family.switchTo(g,'charlie');g.family.arriving=null;}
  Object.assign(g.family.records.lewis,at,{...ARMCHAIR_POSE,lying:false,controller:true});Object.assign(g.family.records.isaac,at,{x:158,y:355,a:PI,lying:true,controller:false});
  this.dress(g);this.sheet(g);this.roadworks(g);this.inside(g,'home',{x:199,y:265,a:PI/2,lift:0});g.pookie.settle?.(HERS);g.emit('scene');g.emit('save');g.emit('afterFinale');
 }
 startQuest(id,g){this.quest=new OWN[id].make({phase:'approach'});this.quest.begin(g);}
 // Nobody gets into the power station by the front door until Isaac has been.
 get ventBroken(){return !this.powerShut||!!this.quest?.ventBroken;}
 get powerShut(){return !this.state.passed.includes(DO_NOT_PULL)&&!this.grandma;}
 dropQuest(g){this.quest?.end(g);this.quest=null;g.emit('save');}
 // Back in the garage, admiring the board.
 questDone(g){
  const done=OWN[this.quest.id];this.quest.end(g);this.quest=null;const taken=(x,y)=>MATES.concat('charlie').some(id=>{const r=g.family.records[id];return id!==g.family.active&&r?.interior==='base'&&Math.hypot(r.x-x,r.y-y)<44;});
  // Everybody is in, for once.
  for(const id of ['charlie',...MATES])if(id!==g.family.active)Object.assign(g.family.records[id],TRIANGLE[id],{interior:'base',routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,lying:false,controller:false});
  this.panT=done.who==='charlie'?0:null;this.sheet(g);const at=[[250,214],[306,214],[200,236],[262,262]].find(([x,y])=>!taken(x,y))||[250,214];this.inside(g,'base',{x:at[0],y:at[1],a:-PI/2});g.syncPookie();g.emit('scene');g.emit('save');this.home=this.panT!=null?PAN.end+.2:1.1;this.homeSays=done.home;if(this.primed&&!this.state.said.pieces)this.pieces(g);
 }
 // The transporter on the far side of the bridge, for as long as it is needed.
 get parked(){return this.state.passed.includes(LARRY)&&!this.done&&BRIDGE_STATE.phase==='whole'||!!this.quest?.coning&&this.quest.rig===null&&(this.quest.phase!=='park'||this.quest.state.elapsed>.75);}
 // Vans across the works gate, for as long as Lewis still has to get past them.
 gateShut(g){return !!this.site||this.phase==='free'&&!this.state.passed.includes(LARRY)&&g.family.active==='lewis'&&!this.quest?.open;}
 seal(g){
  const on=this.gateShut(g);if(on&&!this.sealed){
   const under=v=>[...BLOCKADE,GATE_GAP].some(b=>boxNear(b,v.x,v.y,52));let n=0;
   for(const v of [...g.vehicles,...g.bikes])if(!v.temporary&&under(v)){Object.assign(v,{x:7330+n++*62,y:3400,a:-PI/2,speed:0});g.impacts.clear(v);if(g.riding&&v===g.actor)Object.assign(g.player,{x:v.x,y:v.y,a:v.a});}
   for(const v of [...g.access.cars])if(under(v)&&!v.mission&&!v.cab)g.access.remove(v);
  }
  this.sealed=on;
 }
 roadworks(g){
  // One lane past the lorry; one lane of planks; or no bridge at all.
  const on=this.parked||this.done,shut=!!this.finale?.shut;if(shut&&!ROADWORKS.shut){g.traffic=g.traffic.filter(c=>![c.from,c.to].every(n=>n&&n.x>7700&&n.y<1300)&&!(c.x>7800&&c.x<9500&&c.y<1300));}ROADWORKS.shut=shut;if(on&&!ROADWORKS.on){
   // Anybody already coming that way has thought better of it.
   const near=c=>dist(c,PARKED.bed)<420;for(const c of g.traffic)if(c.from?.x>9000&&c.to?.x<8100)Object.assign(c,{from:c.to,to:c.from,t:1-c.t,junction:null,turnDistance:null,roadPose:null});
   // Nobody's car ends up underneath it.
   let n=0;for(const v of [...g.vehicles,...g.bikes])if(v!==g.car&&dist(v,PARKED.bed)<250){Object.assign(v,bridgePoint(1500+n++*110,-44),{a:BRIDGE.angle,speed:0});}
   for(const v of [...g.access.cars])if(!v.mission&&!v.cab&&near(v))g.access.remove(v);}
  ROADWORKS.on=on;
 }
 blocked(x,y,r){
  if(this.finale?.blocked(x,y,r))return true;if(this.grandma)return false;if(this.site?.blocked(x,y,r)||this.yard?.blocked(x,y,r))return true;
  if(x>5800&&x<7000&&y>3500&&y<4200)for(const b of COVER)if(boxNear(b,x,y,r))return true;
  if(!this.finale&&this.quest?.blocked(x,y,r))return true;
  if(this.sealed&&x>6900&&x<7260&&y>3470&&y<3650){for(const b of BLOCKADE)if(boxNear(b,x,y,r))return true;if(r>11.5&&boxNear(GATE_GAP,x,y,r))return true;}
  if(this.parked&&x>8250&&x<8900&&y<1100)for(const [b,w,h] of [[PARKED.cab,90,46],[PARKED.bed,186,50],[PARKED.foot,48,46]])if(boxNear({...b,w,h},x,y,r))return true;
  return false;
 }
 stage(g,minutes,snow=null){g.clock.staged=minutes;g.clock.stagedSnow=snow;g.clock.update(0,false);}
 inside(g,room,pose){g.inCar=false;g.onBike=false;g.interior=room;g.insideShop=false;g.shopReturn=room?INTERIORS[room].door:null;Object.assign(g.player,{walk:0},pose);}
 begin(g,loading=false){
  const p=this.phase;this.dress(g);this.boardAt=null;g.family.hidden=p==='title';
  if(TOGETHER.has(p))this.company??=new Company();else this.company=null;
  if(!['ambush','hold','arrest','gate','gateopen'].includes(p)&&!this.walkOff){this.vehicles=[];this.actors=[];this.heli=null;if(this.gone){g.traffic.push(...this.gone);this.gone=null;}}
  if(this.grandma){g.wanted=0;g.cops=[];}else if(g.clock.staged!=null){g.clock.staged=g.clock.stagedSnow=null;g.clock.update(0,false);}
  if(p==='dig'||p==='title')this.inside(g,'cave',{...START,a:PI/2-.2});
  if(p==='cave'){this.stage(g,335,{rain:1,wet:.9,cloud:.6,canopy:0});this.inside(g,'cave',{...START,a:PI/2-.2});g.emit('scene');}
  if(p==='ambush')this.ambush(g);
  if(p==='sunday')this.sunday(g);
  if(this.seated)this.settle(g);
  if(p==='ringing')g.emit('a2Sound',{kind:'buzz'});
  if(p==='call'||p==='call2')this.talk(g,p,'UNKNOWN NUMBER');
  if(p==='dug'||p==='out')this.hush=true;
  if(p==='after')this.talk(g,'after','');
  if(p==='nobody')this.chorus='MINECRAFT.';
  if(p==='rise'){g.emit('a2Track',{name:'arrival',ready:true});g.family.records.lewis.walk=0;}
  if(p==='minecraft')this.chorus='Minecraft.';
  if(p==='quiet'&&!loading&&g.interior==='home'){
   for(const id of MATES)Object.assign(g.family.records[id],{lying:false,controller:false,routine:false});
   this.company.room='home';this.company.trail=[];this.company.wait={x:g.player.x,y:g.player.y};
  }
  if(p==='bulb'){this.inside(g,'base',{...BASE_ROOM.entry,a:0});this.company.gather(g);this.boardAt={...BOARD_START};Object.assign(g.family.records.lewis,{x:64,y:226,a:0});Object.assign(g.family.records.isaac,{x:64,y:280,a:0});}
  if(p==='wheel')this.boardAt={...BOARD_START};
  if(p==='plan1')this.talk(g,'plan1','THE GARAGE');
  if(p==='plan2')this.talk(g,'plan2','THE GARAGE');
  if(p==='desk')this.talk(g,'desk','HMP NENE VIEW');
  if(p==='gate')this.pullUp(g);
  if(loading&&p==='quiet')g.emit('a2Track',{name:'arrival',ready:true});
  if(p==='through'&&loading)this.inside(g,'prison',{x:1060,y:1206,a:-PI/2});
  if(p==='sitdown')this.booth={open:0,her:{name:'Grandma',kit:'stripes',seated:true,x:BOOTH.door.x,y:BOOTH.door.y-6,a:PI/2,walk:0},guard:{role:'officer',kit:'guard',seated:true,x:BOOTH.door.x,y:BOOTH.door.y-10,a:PI/2,walk:0}};
  else if(!BOOTHED.has(p))this.booth=null;
  if(GARAGE.has(p)&&g.interior!=='base'){this.inside(g,'base',{...spots.charlie,a:-PI/2});this.company.gather(g);}
  if(p==='passed'){
   if(!this.state.passed.includes(VISITING_TIME))this.state.passed.push(VISITING_TIME);
   const n=this.state.passed.length;g.emit('missionPassed',{title:VISITING_TIME,respect:0,totalRespect:0,tally:'Act 2 · '+n+' of 5 missions'});
  }
  if(p==='try'){
   // They stay where the plan is: nobody has gone anywhere.
   if(!loading||MATES.every(id=>g.family.records[id].routine||g.family.records[id].interior==='base'))for(const id of MATES)Object.assign(g.family.records[id],TRIANGLE[id],{interior:'base',routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,sweeping:false});
   if(!g.family.told){g.family.told=true;g.emit('switchingUnlocked');}
  }
  if(loading&&this.company)this.company.gather(g);
  this.pet(g,loading);
 }
 talk(g,key,role){if(this.queued)return;this.queued=true;const lines=A2_LINES[key].map(([who,text,cue])=>[who,role,text,{exact:true,...(cue?{cue}:{})}]);lines.at(-1)[3].after='story:a2-'+key;g.emit('extraDialog',{lines});}
 // ---- Pookie ---------------------------------------------------------------
 pet(g,loading){
  const k=g.pookie,p=this.phase;if(this.grandma){g.syncPookie?.();return;}
  if(this.seated||p==='rise'||p==='quiet'||MEETING.has(p)){
   g.dandelionsPicked=true;g.hasDandelions=false;Object.assign(k,{following:true,discovered:true,den:null,run:null});if(p!=='rise'&&(p!=='quiet'||loading))g.syncPookie?.();
   if(this.seated)Object.assign(k,{x:214,y:392,a:-2.4});
   k.posed=p==='rise'||MEETING.has(p);if(p==='bulb')Object.assign(k,{x:112,y:276,a:0,z:0,inVehicle:false});else if(k.posed&&p!=='rise')Object.assign(k,BY_THE_BOARD,{a:-PI/2,z:0});
  }else if(p==='drive'&&!loading&&g.interior==='base'){k.posed=false;g.syncPookie?.();}
  else if(!k.run)k.settle(HERS);
 }
 // Up to the board with everyone else, then sat there watching it.
 watchBoard(g,dt){
  const k=g.pookie;if(!k.posed)return;const d=dist(k,BY_THE_BOARD);
  if(d>2){const n=Math.min(d,125*dt);k.a=Math.atan2(BY_THE_BOARD.y-k.y,BY_THE_BOARD.x-k.x);k.x+=Math.cos(k.a)*n;k.y+=Math.sin(k.a)*n;k.hopPhase+=n/8;k.z=Math.abs(Math.sin(k.hopPhase))*4.5;return;}
  // Her head follows whatever is going on, with a little bounce now and then.
  const e=this.state.elapsed;k.a=-PI/2+Math.sin(e*.9)*.3;k.z=Math.max(0,Math.sin(e*2.1-1))>.985?3:0;
 }
 // The boys are off; she is not going out in that.
 pookieHome(g){
  const k=g.pookie,to={x:HOME.x,y:HOME.y+20},path=footRoute(k,to,(x,y,r)=>g.worldBlocked(x,y,r),6,20,2600);
  if(!path){k.settle(HERS);return;}k.dash(path,()=>{g.emit('door',{kind:'shop'});k.settle(HERS);},.9);
 }

 // ---- The main gate --------------------------------------------------------
 get cleared(){return !!this.state.said.gate;}
 // Once he has let them in, the gate knows the car.
 gateFor(g){return this.cleared&&['drive','back'].includes(this.phase)&&dist(g.actor,PRISON.gate)<430;}
 atGate(g){const p=g.actor,q=PRISON.gate;return g.inCar&&g.activeVehicle==='rs3'&&!g.wanted&&Math.abs(p.x-q.x)<105&&p.y<q.y&&p.y>q.y-250&&Math.abs(g.car.speed)<38&&!g.access.sequence;}
 inBay(car){return VISITOR_BAYS.find(b=>car.x>b.x+30&&car.x<b.x+b.w-22&&car.y>b.y+15&&car.y<b.y+b.h-15);}
 pullUp(g){
  const c=g.rs3;c.speed=0;this.marks.from={x:c.x,y:c.y,a:c.a};this.vehicles=[];this.walkOff=null;
  this.actors=[];g.emit('scene');
 }
 follow(p,path,speed,dt){while(path.length){if(!this.walkTo(null,p,path[0],speed,dt))return false;path.shift();}return true;}
 gate(dt,g,sound){
  const e=this.state.elapsed,open=g.east.gates,c=g.rs3,f=ease(e/1.3),from=this.marks.from;
  const turn=Math.atan2(Math.sin(PULL_UP.a-from.a),Math.cos(PULL_UP.a-from.a));Object.assign(c,{x:from.x+(PULL_UP.x-from.x)*f,y:from.y+(PULL_UP.y-from.y)*f,a:from.a+turn*f,speed:0});Object.assign(g.player,{x:c.x,y:c.y});this.company.ride(g);
  // Nobody comes out. The post by the gate does the talking.
  open.prison=0;this.at('buzz',1.35,()=>sound('beep'));this.line=e>1.75&&e<4.35?{who:'Intercom',text:GATE_CALL}:null;
  if(e>4.6&&!this.queued)this.talk(g,'gate','HMP NENE VIEW');
 }
 gateOpen(dt,g,sound){
  const e=this.state.elapsed,open=g.east.gates;
  this.at('horn',.25,()=>sound('gateHorn'));this.at('clunk',1.35,()=>sound('gateClunk'));this.at('motor',1.5,()=>sound('gateMotor'));
  open.prison=clamp(ease((e-1.5)/4.1));g.east.wants.prison=true;this.company.ride(g);
  if(e>5.55)this.at('stop',0,()=>{sound('gateStop');});
  if(e>6.1){this.state.said.gate=true;this.enter('drive',g);}
 }
 // Under a conversation the world is still; the helicopter is not.
 idle(dt,g){this.quest?.idle(dt,g);if(this.phase==='hold')this.circle(dt,g);}
 cue(what){this.hush=what==='hush';}
 dialogueDone(key,g){
  if(this.quest?.dialogueDone(key,g))return;
  if(key==='pieces'){this.state.said.pieces=true;this.setting=false;g.emit('breakoutReady');g.emit('save');return;}
  if(key==='ambush'&&this.phase==='hold')this.enter('arrest',g);
  if(key==='call'&&this.phase==='call')this.enter('dug',g);
  if(key==='gate'&&this.phase==='gate')this.enter('gateopen',g);
  if(key==='call2'&&this.phase==='call2'){g.emit('a2Sound',{kind:'hangup'});this.enter('look',g);}
  if(key==='after'&&this.phase==='after')this.enter('out',g);
  if(key==='plan1'&&this.phase==='plan1')this.enter('write1',g);
  if(key==='plan2'&&this.phase==='plan2')this.enter('minecraft',g);
  if(key==='desk'&&this.phase==='desk')this.enter('through',g);
 }
 answer(g){if(this.phase!=='ringing')return false;this.enter('call',g);return true;}
 sceneDone(kind,g){
  if(kind==='board'){this.looking=false;g.resetDrivingInputs?.(true);if(this.committed){this.committed=false;if(this.primed)this.breakout(g);}return;}
  if(this.quest){this.quest.sceneDone(kind,g);return;}
  if(kind!==this.scene)return;
  this.enter({dig:'cave',title:'sunday',write1:'pleased',write2:'drive',visit:'goodbye',plan:'spread'}[kind],g);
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
  Object.assign(g.family.records.lewis,base,{x:140,y:330,a:PI,lying:false,controller:true});Object.assign(g.family.records.isaac,base,{x:150,y:402,a:PI+.35,lying:true,controller:false});
 }

 // Whoever has the controls is never left standing in the furniture, not even
 // by an old save: he steps out to the nearest bit of floor.
 freeUp(g,dt){
  const q=g.player;if(!g.interior||g.riding||this.locked||g.story.controlLocked||!FREE.has(this.phase)||!g.isBlocked(q.x,q.y,11)){this.wedged=0;return;}
  if((this.wedged=(this.wedged||0)+dt)<.3)return;
  for(let r=4;r<150;r+=4)for(let k=0;k<24;k++){const x=q.x+Math.cos(k*PI/12)*r,y=q.y+Math.sin(k*PI/12)*r;if(!g.isBlocked(x,y,13)){this.walkTo(g,q,{x,y},140,dt);return;}}
 }
 // Everybody up. Lewis lets go of the controller wherever he happens to be.
 rise(dt,g){
  const e=this.state.elapsed,{lewis:l,isaac:i}=g.family.records,k=g.pookie;if(!l.interior||!i.interior){this.enter('quiet',g);return;}
  if(e<.55)Object.assign(g.player,risePose(e));
  this.at('drop',PAD.at,()=>{l.controller=false;this.state.said.pad=true;g.emit('controllerDrop');});
  const a=e>.55&&this.walkTo(g,g.player,UP.charlie,74,dt,PI*.6),b=e>.95&&this.walkTo(g,l,UP.lewis,78,dt,.1);
  if(e>.75&&i.lying){i.lying=false;i.a=PI;}i.lift=e>.75&&e<1.05?Math.sin((e-.75)/.3*PI)*5:0;const c=e>1.2&&this.walkTo(g,i,UP.isaac,84,dt,-.4);
  if(e>1.1){const way=this.marks.hop??=UP.pookie.map(q=>({...q}));if(way.length>1&&dist(k,way[0])<=2)way.shift();const to=way[0],d=dist(k,to);if(d>2){const n=Math.min(d,64*dt);k.a=Math.atan2(to.y-k.y,to.x-k.x);k.x+=Math.cos(k.a)*n;k.y+=Math.sin(k.a)*n;k.hopPhase+=n/8;k.z=Math.abs(Math.sin(k.hopPhase))*4.5;}else k.z=0;}
  if(a&&b&&c&&e>2.2||e>4)this.enter('quiet',g);
 }
 get floorPad(){
  const p=this.phase;if(!this.state.said.pad||this.passedOnce)return null;const t=p==='rise'?clamp((this.state.elapsed-PAD.at)/.42):1;
  return {x:PAD.from.x+(PAD.to.x-PAD.from.x)*t,y:PAD.from.y+(PAD.to.y-PAD.from.y)*t,a:-1.4+t*1.1,lift:Math.sin(t*PI)*9+(1-t)*7};
 }
 get passedOnce(){return ['passed','sketch','plan','spread','try','free'].includes(this.phase);}

 // ---- Objectives and buttons ----------------------------------------------
 objective(g){
  if(this.quest){const next=this.quest.objective(g);if(next||this.duty)return next;}
  {const n=this.worth.objective(g);if(n)return n;}
  const m={story:true,act:2,mission:1,missionTitle:'Grand Theft Grandma'};
  if(this.phase==='cave'&&!this.locked)return {...m,mission:0,kind:'interact',title:'Climb the ladder.',hint:'Back up to the fresh air.',x:LADDER.x,y:LADDER.y-22,room:'cave'};
  if(this.phase==='quiet'){const at=g.interior==='home'?{...INTERIORS.home.exit,room:'home'}:g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:{x:SIDE_DOOR.x,y:SIDE_DOOR.y};return {...m,mission:0,kind:'interact',title:'Talk somewhere Dad can’t hear.',hint:g.interior?'Somewhere outside, away from the piano.':'Round the side of the garage.',...at};}
  if(this.phase==='try')return {...m,mission:0,kind:'interact',title:'Switch to Lewis or Isaac.',hint:g.touching===false?'Hold the mouse on Charlie, slide to a brother and let go. Or press C.':'Hold your thumb on Charlie, slide to a brother and let go.',x:g.mapActor.x,y:g.mapActor.y,hideWaypoint:true};
  const v={...m,act:0,missionTitle:VISITING_TIME,totalSteps:3};
  if(this.phase==='drive'){
   if(g.interior==='prison')return {...v,step:2,progress:.4,kind:'interact',title:'Sign in at the desk.',hint:'Act natural.',...PLACES.desk,room:'prison'};
   if(g.interior)return {...v,step:1,progress:0,kind:'interact',title:'Drive to HMP Nene View.',hint:'Gertrude is out on the drive.',...INTERIORS[g.interior].exit,room:g.interior};
   const inside=this.cleared&&this.atPrison(g.actor),driving=g.inCar&&g.activeVehicle==='rs3';
   if(this.state.said.parked&&inside&&!g.riding)return {...v,step:2,progress:.34,kind:'interact',title:'Go in and visit Grandma.',hint:'Through the front door.',x:PRISON_DOOR.x,y:PRISON_DOOR.y+34};
   if(!driving)return {...v,step:1,progress:0,kind:'car',title:'Get into Gertrude.',hint:'All three of you.',x:g.rs3.x,y:g.rs3.y};
   if(inside){const b=VISITOR_BAYS[0],set=this.inBay(g.rs3);return {...v,step:2,progress:.28,kind:'interact',title:set?'Get out of the car.':'Park in a visitor space.',hint:set?'Grandma’s waiting.':'By the front door.',x:b.x+b.w/2,y:b.y+b.h/2};}
   if(this.cleared)return {...v,step:2,progress:.24,kind:'interact',title:'Park in a visitor space.',hint:'Through the gates, by the front door.',x:VISITOR_BAYS[0].x+VISITOR_BAYS[0].w/2,y:VISITOR_BAYS[0].y+VISITOR_BAYS[0].h/2};
   if(dist(g.actor,PULL_UP)<900)return {...v,step:1,progress:.2,kind:'interact',title:'Pull up at the main gate.',hint:g.wanted?'Lose the police first.':'Stop in the marker.',x:PULL_UP.x,y:PULL_UP.y};
   return {...v,step:1,progress:.1,kind:'interact',title:'Drive to HMP Nene View.',hint:'Over the bridge, then all the way south.',x:PULL_UP.x,y:PULL_UP.y};
  }
  if(this.phase==='through'){const at=g.interior==='prison'?{...BOOTH.marker,room:'prison'}:g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:{x:PRISON_DOOR.x,y:PRISON_DOOR.y+34};return {...v,step:2,progress:.45,kind:'interact',title:'Sit down at booth three.',hint:'Through the door by reception.',...at};}
  if(this.phase==='back'){const at=g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:!g.inCar&&dist(g.player,g.rs3)<1500&&dist(g.player,SIDE_DOOR)>1500?{x:g.rs3.x,y:g.rs3.y,kind:'car'}:{x:SIDE_DOOR.x,y:SIDE_DOOR.y};return {...v,step:3,progress:.7,kind:'interact',title:'Get back to the garage.',hint:'You all need to see that board.',...at};}
  if(this.primed){
   const n={...m,mission:0,available:true,kind:'interact'},at=g.interior&&g.interior!=='base'?{...INTERIORS[g.interior].exit,room:g.interior}:{x:SIDE_DOOR.x,y:SIDE_DOOR.y};
   if(g.interior!=='base')return {...n,title:this.state.said.pieces?'Return to the garage when you’re ready.':'Get back to the garage.',hint:this.state.said.pieces?'The board has everything you need.':'All three jobs are done.',...at};
   return this.state.said.pieces?{...n,title:'Look at the board.',hint:'When you’re ready to attempt the prison break.',...BASE_ROOM.spots[0],room:'base'}:null;
  }
  const todo=Object.values(OWN).filter(o=>!this.state.passed.includes(o.title));
  if(this.phase==='free'&&todo.length){
   const next={...m,mission:0,available:true,kind:'interact'},mine=todo.find(o=>o.who===g.family.active);
   if(mine?.who==='isaac')return {...next,title:'Get to the power station.',hint:'Over the bridge, then follow the road south.',...(g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:POWER_GATE)};
   if(mine?.who==='charlie'){const c=g.rs3,out=g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:null;return g.inCar&&g.car===c?{...next,title:'Take Gertrude to Ward Autos.',hint:g.wanted?'Lose the police first.':'Stop on the forecourt.',...POD_QUOTE}:{...next,kind:out?'interact':'car',title:'Get into Gertrude.',hint:'She needs some work before the big night.',x:c.x,y:c.y,...out};}
   if(mine)return {...next,title:'Get to Nene Works.',hint:g.riding?'Park up outside. You’ll have to go in on foot.':'On foot, through the main gate.',...(g.interior?{...INTERIORS[g.interior].exit,room:g.interior}:LARRY_GATE)};
   const order=['charlie','lewis','isaac'],names=todo.map(o=>o.who).sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map(id=>id[0].toUpperCase()+id.slice(1)).join(' or '),why=todo.length>1?'They’ve both got jobs to do.':{lewis:'He has a truck to find.',isaac:'He has the power to turn off.',charlie:'Gertrude needs some work.'}[todo[0].who];
   return {...next,title:'Switch to '+names+'.',hint:why+(g.touching===false?' Press C, or hold the mouse on '+g.family.name+'.':' Hold your thumb on '+g.family.name+'.'),x:g.mapActor.x,y:g.mapActor.y,hideWaypoint:true};
  }
  return null;
 }
 atPrison(p){return p.x>PRISON.x-40&&p.x<PRISON.x+PRISON.w+40&&p.y>PRISON.y-30&&p.y<PRISON.y+PRISON.h+40;}
 nearGarage(g){return this.garageOpen&&!g.interior&&!g.riding&&!g.circuit.active&&!g.wanted&&dist(g.player,SIDE_DOOR)<50;}
 atBoard(g){return g.interior==='base'&&['drive','try','free'].includes(this.phase)&&!g.family.arriving&&dist(g.player,BASE_ROOM.spots[0])<64&&g.player.y<220;}
 actionLabel(g){
  if(this.duty)return this.quest.actionLabel(g);
  if(this.locked)return '';
  if((this.sad.near(g)||this.scrap.near(g)||this.worth.near(g))&&!g.family.arriving)return 'TALK';
  if(this.scrap.canUse(g))return 'USE THE CRANE';
  if(this.pizzeria.near(g))return ORDER;if(this.canoe.near(g))return HOP_IN;{const l=this.pod.label(g);if(l)return l;}
  {const l=this.model.label(g);if(l)return l;}
  if(this.phase==='cave')return dist(g.player,LADDER)<88?'CLIMB THE LADDER':'';
  if(this.nearGarage(g))return 'GO INTO THE GARAGE';
  if(this.atBoard(g))return LOOK;
  if(nearHeadset(g))return TRY;
  if(g.interior==='power-vents'&&!this.powerShut&&dist(g.player,VENT_END)<44)return 'DROP DOWN';
  if(this.phase==='drive'&&g.interior==='prison'&&dist(g.player,PLACES.desk)<70)return 'TALK TO THE GUARD';
  if(this.phase==='through'&&g.interior==='prison'&&g.player.y>1126&&dist(g.player,BOOTH.marker)<62)return 'SIT DOWN';
  return '';
 }
 act(g){
  if(this.duty)return this.quest.act(g);
  const label=this.actionLabel(g);if(!label)return false;if(label===TRY){g.emit('headset');return true;}if(label==='TALK'&&this.worth.near(g))return this.worth.talk(g);if(label==='TALK'){const at=this.scrap.near(g)?this.scrap:this.sad;if(g.family.active===(at===this.sad?'lewis':'charlie')&&this.quest)this.dropQuest(g);return at.talk(g);}
  if(this.model.label(g)===label&&g.interior==='power-station')return this.model.act(g);
  if(label==='USE THE CRANE')return this.scrap.use(g);
  if(label===ORDER)return this.pizzeria.order(g);if(label===HOP_IN)return this.canoe.board(g);if(this.pod.label(g)===label)return this.pod.act(g);
  if(label==='CLIMB THE LADDER'){this.enter('climb',g);g.emit('a2Sound',{kind:'ladder'});return true;}
  if(label==='DROP DOWN'){this.inside(g,'power-station',{...LANDED,a:PI/2});g.emit('a2Sound',{kind:'landed'});g.emit('scene');g.emit('save');return true;}
  if(label===LOOK){this.looking=true;g.resetDrivingInputs?.(true);g.emit('a2Sound',{kind:'click',level:.5});return true;}
  if(label==='GO INTO THE GARAGE')return g.enterInterior('base');
  if(label==='SIT DOWN'){this.enter('sitdown',g);return true;}
  if(label==='TALK TO THE GUARD'){this.enter('desk',g);return true;}
  return false;
 }
 onEnterInterior(id,g){
  if(this.duty){this.quest.onEnterInterior(id,g);return;}
  this.company?.gather(g);
  if(id!=='base')return;if(this.primed&&!this.state.said.pieces){this.pieces(g);return;}
  if(this.phase==='quiet')this.enter('bulb',g);
  else if(this.phase==='back')this.enter('passed',g);
 }
 onLeaveInterior(id,g){if(this.duty){this.quest.onLeaveInterior(id,g);return;}this.company?.gather(g);if(id==='home'&&this.phase==='quiet'&&this.once('arrive')){this.arriveT=0;g.emit('a2Track',{name:'arrival'});g.emit('lockInput');}if(id==='base'&&this.phase==='drive'&&g.pookie.following)this.pookieHome(g);}
 // Nobody visits until the car is where it was told to go.
 doorShut(id,g){if(this.duty)return this.quest.doorShut(id,g);if(id==='power-station'&&this.powerShut)return true;if(this.quest&&id===ROOM)return true;return id==='prison'&&this.phase==='drive'&&!this.state.said.parked;}

 // ---- What the camera looks at --------------------------------------------
 cameraTarget(g,w,h){
  if(this.duty)return this.quest.cameraTarget(g,w,h);
  if(AT_GATE.has(this.phase)){const e=this.phase==='gateopen'?ease((this.state.elapsed-1.2)/3.4):0,zoom=clamp(Math.min(w/470,h/390),.6,1.5)*(1-.17*e);return {x:PRISON.gate.x,y:PRISON.gate.y-(h<520?92:86)+e*46,zoom,lead:0};}
  if(!['ambush','hold','arrest'].includes(this.phase))return null;
  const zoom=clamp(Math.min(w/640,h/590),.5,1.25);return {x:CROSS.x+6,y:CROSS.y+(w<h?100:82),zoom,lead:0};
 }
 // The first car he ever drove over. After that he stops apologising.
 whoops(g){if(this.state.oops||g.family.active!=='charlie')return;this.state.oops=true;const q=this.finale;if(q){q.gasp=1.7;q.say(null,FIN_SAYS.whoops,1.6);}else this.say(g,[['Charlie',FIN_SAYS.whoops]],1.8);g.emit('save');}
 roomView(g,w,h){return this.framed(g,w,h)||(g.interior==='power-station'?{x:g.player.x,y:g.player.y-10,zoom:clamp(Math.min(w/430,h/330),.95,1.5),follow:true}:null);}
 framed(g,w,h){
  if(this.duty)return this.quest.roomView(g,w,h);
  // A tall phone cannot fit the whole room, so it looks at whoever is talking.
  if(this.seated||this.phase==='rise')return {x:w<h?this.glance:330,y:h<520?338:320,zoom:clamp(Math.min(w/690,h/520),.72,1.3)};
  // Keep her, and what she says, clear of the objective card.
  if(['cave','climb'].includes(this.phase)){
   const zoom=clamp(Math.min((w-36)/760,(h-120)/680),.75,1.4),low=680-h/2/zoom;
   return {x:w<h?g.player.x:Math.min(380,g.player.x+10),y:low<=340?340:clamp(g.player.y,160,low),zoom};
  }
  if(BOOTHED.has(this.phase)){const zoom=clamp(Math.min(w/510,h/350),.74,1.5),tall=h/zoom;return {x:w<h?444:432,y:tall>470?1112+tall*.05:962-Math.min(54,h*.13)/zoom+tall/2,zoom};}
  if(['bulb','wheel','plan1','pleased','plan2','minecraft','passed','sketch','spread'].includes(this.phase))return {x:280,y:216,zoom:clamp(Math.min(w/590,h/540),.6,1.4)};
  // In here the camera goes where he goes, and to whoever takes over from him.
  if(g.interior==='base'&&this.panT!=null){const k=ease((this.panT-PAN.hold)/(PAN.end-PAN.hold)),a={x:SHEET.x+SHEET.w/2,y:SHEET.y+SHEET.h/2};return {x:a.x+(g.player.x-a.x)*k,y:a.y+(g.player.y-14-a.y)*k,zoom:clamp(Math.min(w/380,h/300),1,1.6),follow:true};}
  if(g.interior==='base')return {x:g.player.x,y:g.player.y-14,zoom:clamp(Math.min(w/380,h/300),1,1.6),follow:true};
  return null;
 }
 voices(g){
  const about=this.duty?[]:[...this.sad.voices(g),...this.model.voices(g),...this.worth.voices(g),...(this.site&&!this.site.over||!this.state.jobs.larry.done?[]:this.happy.voices(g)),...(this.yard?.voices(g)||[]),...(this.stall?.voices(g)||[])];
  if(this.quest&&!this.quest.oddJob)return [...this.quest.voices(g),...about];if(this.quest)return [...this.quest.voices(g),...(g.interior?[]:crewVoices())];
  const crew=crewVoices();if(crew.length||about.length)return [...crew,...about];
  if(this.line){const {who,text}=this.line,p=who==='Intercom'?{x:PRISON_INTERCOM.x,y:PRISON_INTERCOM.y-34}:who==='Dad'?g.story.sting.visibleActors(g).find(p=>p.name==='Dad'):g.family.others(g).find(p=>p.name===who);return p?[{actor:p,text,id:'a2-line-'+text}]:[];}
  if(!this.chorus)return [];return [{actor:g.actor,text:this.chorus,id:'a2-charlie',player:true},...g.family.others(g).map(p=>({actor:p.name==='Lewis'&&this.seated?{x:p.x-6,y:p.y-30}:p,text:this.chorus,id:'a2-'+p.who}))];}

 // ---- Every frame ---------------------------------------------------------
 // Whoever is being played speaks for himself; anybody else has to be found.
 say(g,lines,seconds=2.5){for(const [who,text] of lines){const me=who==='Grandma'||who===g.family.name;g.speech.enqueue({speaker:me&&who!=='Grandma'?'Charlie':who,text,tag:'a2',remaining:seconds,...(me?{}:{actor:'brother-'+who.toLowerCase()})});}}
 once(key){if(this.state.said[key])return false;this.state.said[key]=true;return true;}
 at(key,when,fn){if(!this.marks[key]&&this.state.elapsed>=when){this.marks[key]=true;fn();}}
 walkTo(g,p,to,speed,dt,face){const d=dist(p,to);if(d<2){if(face!==undefined)p.a+=Math.atan2(Math.sin(face-p.a),Math.cos(face-p.a))*Math.min(1,dt*8);return true;}const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/16;return false;}
 huddle(g,dt,lewis=spots.lewis){const r=g.family.records;this.walkTo(g,g.player,spots.charlie,120,dt,-PI/2);this.walkTo(g,r.isaac,spots.isaac,112,dt,-PI/2-.2);return this.walkTo(g,r.lewis,lewis,130,dt,PI/2+.2);}
 // Larry, wherever he has got to, and whatever is left of the yard.
 around(dt,g){
  this.scrapyard(g);this.model.step(dt,g);this.worth.step(dt,g);this.canoe.step(dt,g);this.pizzeria.step(dt);this.yard?.step(dt,g);this.stall?.step(dt,g);
  if(this.site){this.site.step(dt,g);if(this.site.over&&Math.hypot(g.mapActor.x-WORKS_GATE.x,g.mapActor.y-WORKS_GATE.y)>1700){this.site.leave(g);this.site=null;}}
  if(this.state.jobs.larry.done&&this.quest?.id!=='larryjob')this.happy.step(dt,g,this.site);else if(!this.duty)this.sad.step(dt,g);
 }
 step(dt,g){
  this.seal(g);if(!this.quest||this.quest.oddJob)stepCrew(dt,g);stepFans(dt,g);this.around(dt,g);
  if(this.finale)barCorridor(BEFORE_DARK.has(this.finale.phase));
  if(this.quest){this.quest.step(dt,g);if(this.parked!==ROADWORKS.on)this.roadworks(g);if(this.duty)return;}
  else if(this.phase==='free'&&!g.family.arriving&&!g.incident&&!this.worth.towing)for(const [id,o] of Object.entries(OWN))if(!this.state.passed.includes(o.title)&&o.ready(g)){this.startQuest(id,g);break;}
  if(this.phase==='free'){
   if(this.primed&&!this.state.said.pieces&&!this.setting&&g.interior==='base'&&!g.family.arriving)this.pieces(g);
   if(this.home>0&&(this.home-=dt)<=0){if(this.setting){this.queued=false;g.resetDrivingInputs?.(true);const lines=PIECES.map(([who,text])=>[who,'THE GARAGE',text,{exact:true}]);lines.at(-1)[3].after='story:a2-pieces';g.emit('extraDialog',{lines});}else if(this.homeSays)this.say(g,this.homeSays,2.6);}
   // The first time he is trusted with anything that has an engine.
   if(!g.family.drove&&g.family.active==='lewis'&&!g.family.arriving&&!g.access.sequence&&(g.inCar||g.onBike&&g.activeBike==='motocross')&&Math.abs(g.actor.speed)>55){g.family.drove=true;this.say(g,[['Lewis','Whoa, this is cool.']],2.8);g.emit('save');}
   if(!this.state.said.pedals&&g.family.active==='isaac'&&!g.family.arriving&&!g.access.sequence&&(g.inCar||g.onBike&&g.activeBike==='motocross')&&Math.abs(g.actor.speed)>40&&this.once('pedals')){this.say(g,[['Isaac','Ok, so this one is the accelerator…']],3);g.emit('save');}
  }
  if(this.arriveT!=null&&(this.arriveT+=dt)>=ARRIVAL){this.arriveT=null;g.resetDrivingInputs?.(true);}
  if(this.panT!=null&&((this.panT+=dt)>PAN.end||g.interior!=='base'))this.panT=null;
  barCorridor(!this.finale||BEFORE_DARK.has(this.finale.phase));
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
  // Dad's hands stop. What follows is said out loud, across the room.
  else if(p==='dug'||p==='out'){
   this.glance+=((e<(p==='dug'?3.2:3)||p==='dug'&&e>5.4&&e<7.6?452:300)-this.glance)*Math.min(1,dt*6);
   const said=OVERHEARD[p].find(([at,,,long])=>e>=at&&e<at+long);this.line=said?{who:said[1],text:said[2]}:null;
   if(p==='out'){if(e>3.3)this.enter('nobody',g);}
   else{if(e>7.8)this.hush=false;if(e>9.4)this.enter('call2',g);}
  }
  else if(p==='nobody'){this.glance+=(300-this.glance)*Math.min(1,dt*6);if(e>2.3)this.chorus=null;if(e>2.8)this.hush=false;if(e>3)this.enter('rise',g);}
  else if(p==='rise')this.rise(dt,g);
  else if(p==='gate')this.gate(dt,g,sound);
  else if(p==='gateopen')this.gateOpen(dt,g,sound);
  else if(p==='bulb'){
   this.at('shut',.15,()=>sound('doorShut'));this.at('click',1.15,()=>sound('click'));this.at('buzz',1.5,()=>sound('bulb'));this.at('die',2.6,()=>sound('bulbDie'));this.at('again',3.9,()=>sound('bulb2'));
   if(e>5){this.walkTo(g,g.player,spots.charlie,120,dt,-PI/2);this.walkTo(g,g.family.records.isaac,spots.isaac,112,dt,-PI/2-.2);if(this.glide(g.family.records.lewis,dt,sound)&&e>6.4)this.enter('wheel',g);}
  }else if(p==='wheel'){
   const f=ease((e-.6)/2.9),b=this.boardAt={x:BOARD_START.x+(BOARD_SPOT.x-BOARD_START.x)*f,y:BOARD_START.y+(BOARD_SPOT.y-BOARD_START.y)*f,lean:Math.sin(e*13)*.006*(f>0&&f<1?1:0)},r=g.family.records.lewis;
   this.at('roll',.55,()=>sound('castor'));
   if(e<3.6){Object.assign(r,{x:b.x+BOARD_SPOT.w+15,y:b.y+92,a:PI,walk:(r.walk||0)+(f>0&&f<1?dt*7:0)});this.walkTo(g,g.player,spots.charlie,120,dt,-PI/2);this.walkTo(g,g.family.records.isaac,spots.isaac,112,dt,-PI/2-.2);}
   else if(this.huddle(g,dt)&&e>5)this.enter('plan1',g);
  }else if(p==='pleased'){const r=g.family.records.lewis;r.a=-PI/2+(PI+.2)*ease((e-.35)/.45);r.lift=Math.max(0,Math.sin((e-1)*9))*(e>1&&e<1.35?7:0);if(e>1.9)this.enter('plan2',g);}
  else if(p==='minecraft'){if(e>2.1)this.enter('write2',g);}
  else if(p==='sitdown')this.sitDown(dt,g,sound);
  else if(p==='goodbye')this.goodbye(dt,g,sound);
  else if(p==='passed'){this.huddle(g,dt);if(e>6.4)this.enter('sketch',g);}
  // Up to the board, pen out. The picture follows on from what he says.
  else if(p==='sketch'){const r=g.family.records.lewis;this.walkTo(g,r,{x:246,y:160},120,dt,e<1.7?PI/2:-PI/2);this.line=e>.5&&e<3?{who:'Lewis',text:SKETCH}:null;if(e>3.4)this.enter('plan',g);}
  else if(p==='spread'){
   const r=g.family.records,there=[[g.player,'charlie'],[r.lewis,'lewis'],[r.isaac,'isaac']].map(([q,id])=>this.walkTo(g,q,TRIANGLE[id],125,dt,TRIANGLE[id].a));if(there.every(Boolean)&&e>1.7||e>5)this.enter('try',g);
  }
  else if(p==='try'){if(g.family.active!=='charlie'&&!g.family.arriving)this.enter('free',g);}
  if(MEETING.has(this.phase)&&(p!=='bulb'||e>5.2))this.watchBoard(g,dt);
  if(p==='drive'){
   if(!this.cleared&&this.atGate(g)&&this.company?.seated){this.enter('gate',g);return;}
   if(this.cleared&&!s.said.parked&&Math.abs(g.rs3.speed)<14&&this.inBay(g.rs3)&&this.once('parked')){sound('found');this.say(g,BANTER.parked,3.6);g.emit('save');}
  }
  if(p==='back'&&g.interior==='prison'&&g.playerMoving&&e>.5&&this.once('hmm'))this.say(g,[['Charlie','Hmm, interesting.']],2.6);
  this.freeUp(g,dt);
  if(this.company&&!this.scene&&FREE.has(p)){this.company.step(g,dt);this.banter(g,dt);}
 }
 // A few quick steps, then on one heel all the way round to the end of the board.
 glide(r,dt,sound){
  const m=this.marks,to={x:BOARD_START.x+BOARD_SPOT.w+15,y:BOARD_START.y+92};m.path??=[{x:128,y:262},{x:240,y:306},{x:400,y:284},{x:500,y:196},to];if(!m.path.length){r.rolling=false;r.a+=Math.atan2(Math.sin(PI-r.a),Math.cos(PI-r.a))*Math.min(1,dt*9);return true;}
  let left=dist(r,m.path[0]);for(let i=1;i<m.path.length;i++)left+=dist(m.path[i-1],m.path[i]);m.v=Math.min(420,(m.v||60)+(r.rolling?620:260)*dt,60+left*3.4);if(!r.rolling&&m.v>150){r.rolling=true;sound('whoosh');}
  let n=m.v*dt;while(n>0&&m.path.length){const q=m.path[0],d=dist(r,q);if(d>.5){const want=Math.atan2(q.y-r.y,q.x-r.x);r.a+=Math.atan2(Math.sin(want-r.a),Math.cos(want-r.a))*Math.min(1,dt*11);const k=Math.min(d,n);r.x+=Math.cos(want)*k;r.y+=Math.sin(want)*k;n-=k;if(!r.rolling)r.walk=(r.walk||0)+k/16;}if(dist(r,q)<=.5)m.path.shift();}
  return false;
 }
 // Three stools, one each. Then the door in the back wall, and her.
 seat(g,dt){
  const r=g.family.records;return [[g.player,'charlie'],[r.lewis,'lewis'],[r.isaac,'isaac']].map(([q,id])=>{
   const to={x:BOOTH.seats[id],y:BOOTH.sit};if(q.y>BOOTH.sit+24&&Math.abs(q.x-to.x)>5)return this.walkTo(g,q,{x:to.x,y:Math.max(q.y>1230?1190:q.y,BOOTH.sit+26)},112,dt)&&false;
   return this.walkTo(g,q,to,96,dt,-PI/2);}).every(Boolean);
 }
 sitDown(dt,g,sound){
  const e=this.state.elapsed,b=this.booth,sat=this.seat(g,dt),m=this.marks;
  this.at('clunk',1,()=>sound('gateClunk'));if(e<1.1)return;b.open=Math.min(1,b.open+dt*2.2);
  if(b.open<1)return;const {door,hers,guard}=BOOTH;
  m.her??=[{x:door.x,y:door.y+26},{x:hers.x+10,y:hers.y-22},hers];m.guard??=[{x:door.x,y:door.y+12},guard];
  if(!this.follow(b.her,m.her,78,dt))m.walked=e;else b.her.a+=Math.atan2(Math.sin(PI/2-b.her.a),Math.cos(PI/2-b.her.a))*Math.min(1,dt*9);
  if(e>2.7&&this.follow(b.guard,m.guard,70,dt))b.guard.a+=Math.atan2(Math.sin(PI/2-b.guard.a),Math.cos(PI/2-b.guard.a))*Math.min(1,dt*9);
  if(sat&&!m.her.length&&!m.guard.length&&e-(m.walked||0)>.7)this.enter('visit',g);
 }
 goodbye(dt,g,sound){
  const e=this.state.elapsed,b=this.booth,m=this.marks,{door,hers}=BOOTH;if(!b){this.enter('back',g);return;}
  m.her??=[{x:hers.x+10,y:hers.y-22},{x:door.x,y:door.y+26},{x:door.x,y:door.y-8}];m.guard??=[{x:door.x+6,y:door.y+14},{x:door.x,y:door.y-10}];
  const gone=e>.3&&this.follow(b.her,m.her,92,dt);if(gone)b.her.y=-200;if(gone&&this.follow(b.guard,m.guard,92,dt)){b.guard.y=-200;b.open=Math.max(0,b.open-dt*2.6);if(b.open<=0)this.at('shut',0,()=>{sound('gateClunk');m.shut=e;});}
  if(m.shut&&e-m.shut>.35)this.enter('back',g);
 }
 cave(dt,g,sound){
  const e=this.state.elapsed;this.at('tray',.95,()=>sound('tray'));this.at('line',1.9,()=>this.say(g,[['Grandma','Now, about that Sunday lunch.']],3.2));
  this.thud=(this.thud??3.4)-dt;if(this.thud<=0){this.thud=2.1+g.rng()*1.9;sound('thud');for(let i=0;i<15;i++){const a=g.rng()*PI*2,r=g.rng()*150;this.dust.push({x:g.player.x+Math.cos(a)*r,y:g.player.y+Math.sin(a)*r,z:42+g.rng()*46,v:0,s:1.2+g.rng()*2.1,life:1.5+g.rng()});}}
  for(const d of this.dust){d.v+=dt*120;d.z=Math.max(0,d.z-d.v*dt);d.life-=dt;}this.dust=this.dust.filter(d=>d.life>0);
  if(e<1.9)g.player.walk=e*3;
 }
 banter(g,dt){
  const p=g.actor;if(!this.company.seated)return;
  if(this.phase==='drive'){
   // How far they have come since setting off, and since the bridge.
   this.miles=(this.miles||0)+Math.abs(p.speed||0)*dt;const talking=g.speech.hasTag('a2');if(talking)return;
   const b=onBridge(p.x,p.y),over=Math.abs(b.across)<BRIDGE.half&&b.along>BRIDGE.length*.12&&b.along<BRIDGE.length;
   if(over&&this.once('bridge')){this.miles=0;this.say(g,BANTER.bridge,2.6);}
   else if(!this.state.said.bridge){
    if(this.miles>550&&g.clock.light.wet>.3&&this.once('snow'))this.say(g,BANTER.snow,2.6);
    else if(this.miles>2700&&this.once('lights'))this.say(g,BANTER.lights,2.7);
   }
  }
  if(this.phase==='back'){
   if(Math.abs(p.x-PRISON.gate.x)<120&&p.y<PRISON.gate.y+70&&p.y>PRISON.gate.y-500&&this.once('leaving'))this.say(g,BANTER.leaving,2.8);
   const b=onBridge(p.x,p.y);if(Math.abs(b.across)<260&&b.along<BRIDGE.length+320&&this.once('back')){this.say(g,BANTER.back,2.7);this.look={until:g.time+5};}}
 }
}
export {HOME};
