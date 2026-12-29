// "Grand Theft Grandma": one long night, from the board in the garage to Sunday
// lunch. The act's story owns this and hands it every question while it runs.
import {Errand} from './errand.mjs?v=122';
import {Company} from './company.mjs?v=133';
import {Riot,POOL} from './riot.mjs?v=130';
import {INTERIORS} from './interiors.mjs?v=130';
import {BLACKOUT} from './blackout.mjs?v=127';
import {BRIDGE_STATE,bridgePoint,onBridge,BRIDGE} from './bridge-state.mjs?v=128';
import {repairState,advanceRepair} from './repair.mjs?v=128';
import {boxNear} from './larry-plan.mjs?v=128';
import {cellAt} from './prison-rooms.mjs?v=128';
import {startIncident} from './incident.mjs?v=128';
import {LEVER_STAND} from './isaac-plan.mjs?v=122';
import {POWER_DOOR,INTERCOM} from './power-plan.mjs?v=122';
import {Weather} from './weather.mjs?v=112';
import {FIN_LINES,FIN_SAYS as T,FAILED} from './finale-script.mjs?v=130';
import {LUNCH,THREE_AM,NIGHT_SKY,ROLL,BESIDE,SLEEPERS,CALL_BY,ON_FOOT,HOSTS,HOSTS_IN,LODGE_DOOR,GATE_RUN,GATE_FLEE,WAY_IN,torchAt,DOORSTEP,HIDES,LAUNDRY,BEAMS,DRIVE_BEAMS,STOPS,TOP,LANE_EDGE,GATE,CAUGHT,RUN_UP,SKID,CORDON,BLOCKS,INSIDE_GATES,BEFORE_BRIDGE,FACING,LANE,RAMP,SPARE,EDGE_CARS,FIT_BAY,WAITING,inBay,DROP,HER_PATH,DRIVEWAY,FRONT_DOOR,TABLE} from './finale-plan.mjs?v=130';
export {LUNCH};
const PI=Math.PI,UP=-PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,f)=>a+(b-a)*f;
const PHASES=['call','gotit','sheetoff','push','enter','start','topower','buzz','intercom','stroll','lever','dark','cells','riot','chaos','yard','hopin','cart','spotted','gotya','busted','smash','getin','dash','jump','blown','landed','strip','mechanic','fitting','dropoff','hopout','homeward','inside','next','lunch','credits','lost'];
const FREE=new Set(['enter','topower','buzz','stroll','riot','chaos','yard','cart','dash','strip','dropoff','homeward']);
// Loading part-way through a scene starts that scene again, never an earlier one.
const AGAIN={push:'sheetoff',start:'enter',intercom:'buzz',lever:'stroll',spotted:'yard',hopin:'yard',busted:'gotya',smash:'gotya',jump:'dash',blown:'dash',landed:'strip',mechanic:'strip',fitting:'strip',hopout:'dropoff',inside:'lunch',next:'lunch'};
const OPENS=new Set(['call','gotit','sheetoff','push','enter','buzz','cells','yard','cart','gotya','getin','dash']);
const HERS=new Set(['call','cells','riot','chaos','yard','hopin','cart','spotted','gotya','busted','smash']);
const DARK=new Set(['dark','cells','riot','chaos','yard','hopin','cart','spotted','gotya','busted','smash','getin','dash','jump','blown','landed','strip','mechanic','fitting','dropoff','hopout','homeward','inside','next']);
const PRISON=new Set(['cells','riot','chaos']),GROUNDS=new Set(['yard','hopin','cart','spotted','gotya','busted','smash','getin']);
const IN_CAR=new Set(['start','topower','dash','jump','blown','landed','strip','mechanic','fitting','dropoff']);
// Everybody with a torch is indoors, and everybody else is the reason why.
const EMPTY=p=>PRISON.has(p)||GROUNDS.has(p)||['dash','jump','blown','landed'].includes(p);
// Nobody else is on the bridge when it goes up.
const onDeck=v=>{const b=onBridge(v.x,v.y);return b.along>-130&&b.along<BRIDGE.length+60&&Math.abs(b.across)<150;};
const GONE=new Set(['landed','strip','mechanic','fitting','dropoff','hopout','homeward','inside','next','lunch','credits']);
const PLAIN=new Set(['dropoff','hopout','homeward','inside','next','lunch','credits']);
const someone=(id,p,kit,extra={})=>({id,name:'',role:'worker',kit,color:'#5f7f95',trim:'#2f3b46',walk:0,x:p.x,y:p.y,a:p.a||0,...extra});
const guard=(id,p,extra={})=>someone(id,p,'guard',{role:'officer',color:'#34465a',trim:'#1d2631',...extra});
const officer=(id,p,extra={})=>someone(id,p,'police',{role:'officer',color:'#3b5475',trim:'#1d2735',...extra});
const patrolCar=(id,p,extra={})=>({id,type:'police',police:true,x:p.x,y:p.y,a:p.a,speed:0,emergency:true,hp:100,visible:true,mission:true,...extra});
// Where the phone is, and what the last scene is waiting for.
const PHONE={x:1147,y:187},NEXT='The next Sunday...',spell=t=>{let n=0;for(let at=.7;n<NEXT.length&&t>=at;n++)at+=NEXT[n+1]==='.'?.36:.085;return n;};
const cell=cellAt(8),COLOURS=['#ff5b6e','#ffd257','#6fd3ff','#8dffb0','#ff9be0','#ffb05a','#c9a2ff','#ffffff'];
// How big and how high she already is by the time everything stops.
const HANG={scale:3.3,z:165};
export class Finale extends Errand{
 id='finale';who='charlie';title=LUNCH;coning=false;rig=null;posterKept=true;cash=undefined;ventBroken=true;open=true;
 constructor(raw=null){
  super();let phase=PHASES.includes(raw?.phase)?raw.phase:'call';if(phase==='lost'){phase=raw.back||'dash';this.bay=phase==='dropoff';}if(phase==='spotted')phase=raw.hid==='cart'?'cart':'yard';
  this.state={phase:AGAIN[phase]||phase,elapsed:0,said:{...(raw?.said||{})},hide:Math.max(0,Math.min(3,Number(raw?.hide)||0)),stop:Math.max(0,Math.min(2,Number(raw?.stop)||0))};
  Object.assign(this,{chat:[],actors:[],line:null,marks:{},clock:0,queued:false,fleet:[],company:null,riot:null,second:null,sheet:1,door:0,roll:null,pushers:[],lamps:1,crank:0,bits:[],bursts:[],blasts:[],trail:[],look:null,j:null,edge:[],sink:0,wheels:false,torch:null,peel:0,rate:1,trio:null,broke:null,cartAt:null,gateDown:false,back:null,hush:0,flash:0,alarms:0});
 }
 snapshot(){const s=this.state;return {id:'finale',phase:s.phase,said:{...s.said},hide:s.hide,stop:s.stop,...(this.back?{back:this.back}:{}),...(this.hid?{hid:this.hid}:{})};}
 get mission(){return this.phase==='credits'?0:5;}
 get identity(){const p=this.phase;return p==='riot'?'riot'+(this.riot?.fed?'f':'')+(this.riot?.fouled?'p':'')+(this.riot?.holding?'h':'')+(this.riot?.black==='her'?'b':''):p==='homeward'&&this.state.said.parked?'homeward-in':p==='strip'&&!this.told?'strip-wait':p;}
 get locked(){return !FREE.has(this.phase)||!!this.company?.holding;}
 get cinematic(){return !FREE.has(this.phase);}
 get scene(){if(this.phase==='dark')return 'dark';if(this.phase==='lever')return this.state.elapsed>.3?'lever':null;return this.phase==='jump'&&this.j?.stage==='still'&&this.j.t>1.25?'detonate':null;}
 get card(){return null;}
 get seatLocked(){return IN_CAR.has(this.phase);}
 get solo(){return false;}
 get held(){return true;}
 // Not one officer left outside, and nobody taking the air.
 get deserted(){return EMPTY(this.phase);}
 get grandma(){return HERS.has(this.phase);}
 // Under the sheet, or on her way out of the garage: something else draws her.
 get stowed(){return this.phase==='sheetoff'||this.phase==='push';}
 // Nobody else is crossing the river tonight.
 get shut(){return ['smash','getin','dash','jump','blown'].includes(this.phase)||GONE.has(this.phase);}
 get bare(){return this.phase==='sheetoff';}
 get beast(){return !PLAIN.has(this.phase)&&this.peel<.5;}
 // Nothing under the bonnet has caught yet.
 // Jobs that are done on foot, however tempting the car is.
 get afoot(){return ['buzz','intercom','stroll','lever','yard','cart','spotted'].includes(this.phase);}
 get dead(){return ['enter','sheetoff','push','call','gotit'].includes(this.phase)||this.phase==='start'&&!this.marks.caught;}
 get quiet(){const p=this.phase;return ['sheetoff','push','enter','start','dark','cells','yard','hopin','cart','spotted','gotya','busted','smash','credits'].includes(p)||p==='lever'||p==='jump'&&['slow','still'].includes(this.j?.stage);}
 get intense(){return ['riot','chaos'].includes(this.phase)&&(this.riot?.level||0)>0||['getin','dash','jump'].includes(this.phase);}
 get siren(){return ['dash','jump'].includes(this.phase)&&!this.scene||this.phase==='getin'&&this.state.elapsed>.4;}
 get airborne(){return this.phase==='jump'||this.phase==='blown'&&!!this.j||this.phase==='landed'&&(this.j?.z||0)>.5;}
 get walls(){return null;}
 get smashed(){return this.gateDown;}
 get wreck(){return this.broke==null?1:ease(this.broke/.55);}
 // No sensor is letting her out tonight.
 get gateHeld(){return !this.gateDown&&['yard','hopin','cart','spotted','gotya','busted','smash'].includes(this.phase);}
 // Little wheels, going round.
 get wheeling(){return !!this.wheels&&['cart','gotya'].includes(this.phase);}
 get cartTrack(){return ['cart','gotya'].includes(this.phase)?this.cartAt:null;}
 // Nobody is up at home until Sunday.
 get asleepAtHome(){return DARK.has(this.phase);}
 // Typed across the dark, a letter at a time.
 get caption(){if(this.phase!=='next')return null;const e=this.state.elapsed;return {full:NEXT,text:NEXT.slice(0,spell(e)),alpha:1-clamp((e-4.9)/.6)};}
 get fade(){
  const e=this.state.elapsed,p=this.phase,m=this.marks;let f=OPENS.has(p)&&!m.straight?1-clamp((e-.12)/.6):0;
  if(p==='cells')f=0;if(p==='inside')f=ease((e-1.4)/1.8);if(p==='next')f=1;if(p==='lunch')f=1-ease((e-.25)/2.3);if(p==='getin'||p==='gotya')f=m.fresh?f:0;
  if(m.cut!=null)f=Math.max(f,clamp((e-m.cut)/.42));if(p==='spotted')f=clamp((e-.75)/.35);
  return p==='credits'||p==='dark'?1:f;
 }
 cut(to){if(this.marks.cut==null){this.marks.cut=this.state.elapsed;this.marks.to=to;}}

 // ---- From one moment to the next ----------------------------------------------
 begin(g,loading=false){
  const p=this.phase,two=g.story.two;g.wanted=0;g.cops=[];g.player.lift=0;this.marks.fresh=loading;
  g.family.held=true;g.family.guise=this.grandma?'grandma':null;g.family.hidden=['cart','push','dark'].includes(p);
  if(p==='call'||p==='credits'){if(g.clock.staged!=null&&p==='call')this.dawn(g);}else if(p==='lunch')this.sunday(g);else if(g.clock.staged!==THREE_AM)two.stage(g,THREE_AM,NIGHT_SKY);
  BLACKOUT.on=DARK.has(p);BLACKOUT.base=PRISON.has(p)?{glare:'#010102',floor:'#07070b'}:null;this.rate=1;this.trio=null;if(p!=='smash')this.broke=null;g.east.hers=0;BLACKOUT.room=PRISON.has(p)?(n,room)=>this.emergency(n,g.player):null;BRIDGE_STATE.phase=GONE.has(p)?'gone':'whole';
  if(p!=='jump'&&p!=='landed'&&p!=='blown')this.j=null;
  this.gateDown=['getin','dash','jump','blown','landed','smash'].includes(p)&&(p!=='smash'||this.gateDown);
  if(!PRISON.has(p)&&this.riot){this.riot=null;}g.east.freed=PRISON.has(p);if(!PRISON.has(p))g.east.cells=0;
  if(!['smash','getin','dash','jump','blown','landed'].includes(p))this.fleet=p==='topower'?this.fleet:[];
  if(!GROUNDS.has(p)&&p!=='dash')this.cartAt=null;
  g.rs3.lightsOut=this.dead;
  this['at_'+p]?.(g,loading);
  two.sheet(g);
 }
 dawn(g){g.clock.staged=g.clock.stagedSnow=null;g.clock.update(0,false);}
 sunday(g){g.clock.staged=g.clock.stagedSnow=null;g.clock.minutes=780;g.clock.weather=new Weather({seed:141,day:2,fixed:3660});g.clock.update(0,false);}
 be(g,id){if(g.family.active!==id){g.family.guise=null;g.family.switchTo(g,id);g.family.arriving=null;}}
 indoors(g,room,pose){g.inCar=false;g.onBike=false;g.access.sequence=null;g.interior=room;g.insideShop=false;g.shopReturn=INTERIORS[room].door;Object.assign(g.player,{walk:0},pose);g.emit('scene');}
 park(g,at){const c=g.rs3;Object.assign(c,{x:at.x,y:at.y,a:at.a??c.a},{speed:0,hp:100,vx:0,vy:0,panels:undefined,brokenLights:0});this.mend(g);if(g.impounded==='rs3')g.impounded=null;
  // Nothing else is left standing where she has just been put.
  let n=0;for(const v of [...g.vehicles,...g.bikes])if(v!==c&&!v.temporary&&dist(v,c)<104){v.x+=v.x<c.x?-(130+n*70):130+n*70;n++;g.impacts.clear(v);}for(const v of [...g.access.cars])if(dist(v,c)<104&&!v.cab)g.access.remove(v);for(const v of g.traffic)if(dist(v,c)<190){v.t=Math.max(0,(v.t||0)-.3);v.pause=3;}}
 // Not a mark on her.
 mend(g){const c=g.rs3;Object.assign(c,{hp:100,vx:0,vy:0,panels:undefined,brokenLights:0});delete c.windowSide;g.impacts.clear(c);g.collisionFX.clear(c);}
 hurt(g){const c=g.rs3;return (c.hp??100)<99.9||!!c.panels?.length||!!c.brokenLights;}
 mount(g){g.access.sequence=null;g.interior=null;g.insideShop=false;g.onBike=false;g.inCar=true;g.activeVehicle='rs3';g.access.onFootLoan=false;g.seatVehicle?.(g.rs3);Object.assign(g.player,{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a});g.clearGhost();this.together(g);}
 together(g){this.be(g,'charlie');this.company??=new Company();this.company.gather(g);}
 // Into the car, wherever this part of the night starts from.
 ready(g,at,loading){this.be(g,'charlie');if(at&&(loading||!g.inCar||g.car!==g.rs3||dist(g.rs3,at)>260))this.park(g,at);this.mount(g);g.emit('scene');}
 talk(g,key,role=''){if(this.queued)return;this.queued=true;const lines=FIN_LINES[key].map(([who,text])=>[who,role,text,{exact:true}]);lines.at(-1)[3].after='story:a2-fin-'+key;g.emit('extraDialog',{lines});}

 // ---- The call, and getting her out --------------------------------------------
 // Her end of it: a corridor with a guard in it.
 at_call(g){
  this.be(g,'charlie');for(const [id,p] of [['lewis',{x:222,y:176,a:.6}],['isaac',{x:326,y:250,a:PI-.5}]])Object.assign(g.family.records[id],p,{interior:'base',routine:false,away:0,ride:null,passenger:false});
  this.indoors(g,'prison',{x:cell.x-4,y:100,a:PI/2});g.family.guise='grandma';g.east.cells=0;this.actors=[guard('caller',{x:850,y:177,a:0})];
 }
 at_gotit(g){this.actors=[];this.be(g,'charlie');if(g.interior!=='base')this.indoors(g,'base',{x:262,y:238,a:UP});else Object.assign(g.player,{walk:0});for(const [id,p] of [['lewis',{x:222,y:176,a:.6}],['isaac',{x:326,y:250,a:PI-.5}]])Object.assign(g.family.records[id],p,{interior:'base',routine:false,away:0,ride:null,walk:0,lift:0,opacity:1,passenger:false,rolling:false,washing:false,lying:false,controller:false});Object.assign(g.player,{x:262,y:238,a:PI/2});}
 at_sheetoff(g){this.sheet=1;this.lamps=0;this.be(g,'charlie');this.indoors(g,'base',{x:440,y:232,a:.3});Object.assign(g.family.records.lewis,{x:418,y:300,a:-.1,interior:'base',routine:false,ride:null,passenger:false,opacity:1,lift:0,walk:0});Object.assign(g.family.records.isaac,{x:424,y:356,a:-.35,interior:'base',routine:false,ride:null,passenger:false,opacity:1,lift:0,walk:0});}
 at_push(g){this.stand(g,{x:BESIDE.x,y:BESIDE.y-60,a:PI/2});this.park(g,ROLL[2]);this.roll={...ROLL[0]};this.door=0;this.lamps=0;for(const id of ['lewis','isaac'])Object.assign(g.family.records[id],{interior:'base'});this.pushers=['Charlie','Lewis','Isaac'].map((name,i)=>({id:'push-'+name,name,role:'brother',walk:i*2,x:0,y:0,a:PI/2,scale:[1.1,1.04,.92][i]}));g.emit('scene');}
 at_enter(g){this.roll=null;this.lamps=0;this.park(g,ROLL[2]);this.stand(g,BESIDE);this.together(g);g.emit('scene');}
 at_start(g){this.lamps=0;g.rs3.speed=0;}
 at_topower(g,loading){
  this.lamps=1;if(loading){this.ready(g,ROLL[2],true);}this.alarms=0;
  this.fleet=SLEEPERS.map((s,i)=>({id:'sleeper-'+i,type:'traffic',speed:0,hp:100,visible:true,mission:true,fixed:true,empty:true,...s}));
 }
 // ---- Isaac, strolling in --------------------------------------------------------
 at_buzz(g){
  this.fleet=[];this.be(g,'charlie');this.park(g,CALL_BY);this.mount(g);const r=g.family.records.isaac;Object.assign(r,{...ON_FOOT,interior:null,ride:null,passenger:false,opacity:1,lift:0,routine:false,walk:0});this.be(g,'isaac');Object.assign(g.player,ON_FOOT);
  Object.assign(g.family.records.lewis,{x:CALL_BY.x,y:CALL_BY.y,passenger:true,interior:null,ride:null});g.east.gates.power=0;g.east.wants.power=false;this.company=null;this.hosts(false);g.emit('scene');
 }
 at_intercom(g){g.player.a=PI*.9;g.emit('a2Sound',{kind:'buzz'});}
 at_stroll(g,loading){this.hosts(!!g.interior);if(loading){this.be(g,'isaac');if(!g.interior)this.stand(g,{x:10060,y:1950,a:PI});g.east.gates.power=1;}this.said0=0;}
 at_lever(g,loading){if(loading||g.interior!=='power-station')this.indoors(g,'power-station',{...LEVER_STAND,a:UP});}
 hosts(inside){const at=inside?HOSTS_IN:HOSTS;this.actors=[someone('steve',at[0],'bluehat',{color:'#f08a24'}),someone('dave',at[1],'hivis',{color:'#f08a24'})];[this.steve,this.dave]=this.actors;this.hostsIn=inside;}
 at_dark(g){this.actors=[];g.east.lever=1;this.be(g,'charlie');}
 // ---- Grandma ---------------------------------------------------------------------
 at_cells(g){this.be(g,'charlie');this.riot=new Riot();this.indoors(g,'prison',{x:cell.x+10,y:104,a:PI/2});g.family.guise='grandma';g.east.cells=0;g.east.lever=0;this.actors=[];this.red=0;}
 at_riot(g,loading){if(!this.riot){this.riot=new Riot();this.riot.settle();this.riot.open=true;}if(loading||g.interior!=='prison'||g.player.y<150)this.indoors(g,'prison',{x:cell.x,y:186,a:PI/2});g.family.guise='grandma';g.east.cells=1;this.red=1;}
 at_chaos(g,loading){if(!this.riot){this.riot=new Riot();this.riot.settle();this.riot.open=true;this.riot.her=g.player;for(const p of this.riot.diners)p.mode='foodie';this.riot.fed=true;this.riot.fight={over:true};this.riot.raise(g);this.riot.game={over:true};this.riot.fouled=true;this.riot.black='floor';this.riot.raise(g);}
  if(loading||g.interior!=='prison')this.indoors(g,'prison',{x:cell.x,y:186,a:PI/2});g.family.guise='grandma';g.east.cells=1;this.red=1;}
 at_yard(g,loading){
  const first=!loading&&!this.hid;this.hid='yard';this.stand(g,{...(this.state.hide?HIDES[this.state.hide]:DOORSTEP),a:PI/2});this.grace=1.1;this.torch=null;
  this.actors=first?[[9318,6560],[9372,6604],[9262,6636]].map(([x,y],i)=>guard('late-'+i,{x,y,a:PI},{late:i})):[];g.emit('scene');
 }
 at_hopin(g){this.hid=null;this.torch=null;this.sink=0;this.marks.from={x:g.player.x,y:g.player.y};}
 at_cart(g,loading,soft=false){this.hid='cart';this.stand(g,{...STOPS[this.state.stop],a:UP});this.cartAt=g.player;this.lit=0;this.moved=0;this.wheels=false;this.grace=1;this.torch=null;this.actors=[];if(!soft)g.emit('scene');}
 at_gotya(g,loading){this.hid=null;const at=loading?TOP:g.player;this.cartAt={x:at.x,y:at.y,a:0};this.marks.from={x:at.x,y:at.y};this.sink=1;g.family.hidden=true;this.stand(g,{x:at.x,y:at.y,a:PI});this.torch=null;g.east.lodge=0;this.actors=[guard('gate-1',{...LODGE_DOOR,a:PI/2},{visible:false,opacity:0})];if(loading)g.emit('scene');this.fleet=[];}
 at_busted(){this.look={t:0};}
 at_smash(g){this.tau=0;this.rate=.17;this.park(g,{x:RUN_UP[0],y:RUN_UP[1],a:PI/2});this.lamps=1;this.gateDown=false;}
 at_getin(g,loading){
  this.look=null;if(loading){this.actors=[];this.cartAt=null;}this.her=someone('fin-grandma',loading?CAUGHT:g.player,'stripes',{name:'Grandma',color:'#eceae2'});this.actors=[...this.actors.filter(a=>a.kit==='guard'),this.her];
  this.park(g,{...SKID,a:UP});this.mount(g);this.hid=null;this.setPolice();this.summon();if(loading)g.emit('scene');
 }
 // ---- The dash ----------------------------------------------------------------------
 setPolice(){
  this.fleet=[...CORDON.map((p,i)=>patrolCar('cordon-'+i,p)),...BLOCKS.flatMap((b,i)=>b.cars.map((p,k)=>patrolCar('block-'+i+k,p,{empty:true})))];
  this.men=BLOCKS.flatMap((b,i)=>b.men.map((p,k)=>officer('stop-'+i+k,p,{home:p,block:b})));this.cones=BLOCKS.flatMap(b=>b.cones.map(p=>({...p,vx:0,vy:0,a:0,spin:0})));this.trail=[];this.hunters=[];this.stuck=0;
 }
 // Down the prison road in a hurry, one after another, and round to block it.
 summon(){this.fleet.filter(v=>v.id.startsWith('cordon')).forEach((v,i)=>{v.come={from:{x:9590+[-27,27,0][i],y:4880},to:{x:v.x,y:v.y,a:v.a},at:.1+i*.32};Object.assign(v,{x:v.come.from.x,y:v.come.from.y-i*40,a:PI/2,speed:420});});}
 arrive(e,g,sound){
  for(const [i,v] of this.fleet.entries()){const k=v.come;if(!k)continue;const u=clamp((e-k.at)/2.15),f=1-(1-u)**2,w=1-f,mx=k.from.x,my=k.to.y-30,x=v.x,y=v.y;v.x=w*w*k.from.x+2*w*f*mx+f*f*k.to.x;v.y=w*w*k.from.y+2*w*f*my+f*f*k.to.y;const slide=ease((u-.5)/.42);v.a=PI/2+turn(k.to.a-PI/2)*slide;v.speed=u<1?Math.hypot(v.x-x,v.y-y)*60:0;
   if(u>.5&&u<.98){this.at('slide'+i,0,()=>sound('skidLong',{level:.55,rate:1+i*.07}));for(const s of [-1,1])if(Math.random()<.5)this.bits.push({x:v.x-Math.cos(v.a)*30-Math.sin(v.a)*17*s,y:v.y-Math.sin(v.a)*30+Math.cos(v.a)*17*s,z:2,vx:(Math.random()-.5)*70,vy:70*Math.random(),vz:50,a:0,spin:0,w:8,h:8,round:true,color:'#f3f8fb',life:.6});if(v.sx!=null)g.skids.push({x1:v.sx,y1:v.sy,a1:v.sa,x2:v.x,y2:v.y,a2:v.a,halfTrack:15,rearOffset:26});v.sx=v.x;v.sy=v.y;v.sa=v.a;}
   if(u>=1){delete v.come;delete v.sx;}}
 }
 at_dash(g,loading){
  const near=!!this.state.said.near;this.told=false;this.marks.straight=!this.cold&&!loading;const cold=this.cold||loading;this.cold=false;
  if(cold||!this.fleet.length){this.setPolice();this.ready(g,near?BEFORE_BRIDGE:INSIDE_GATES,true);if(near)this.fleet=this.fleet.filter(c=>!c.id.startsWith('cordon'));}
  this.actors=[...this.actors.filter(a=>a.kit==='guard'),...(this.men||[])];
  if(near){this.trail=Array.from({length:40},(_,i)=>({x:BEFORE_BRIDGE.x+(39-i)*24,y:BEFORE_BRIDGE.y+260-(i>28?260:i*9)}));this.trail=[];}
 }
 at_landed(){this.actors=[];this.fleet=[];this.hunters=[];this.edge=EDGE_CARS.map((c,i)=>{const p=bridgePoint(c.along,c.across);return {...patrolCar('edge-'+i,{...p,a:FACING+c.a}),to:c,lead:330+i*90};});}
 at_strip(g,loading){this.fleet=[];this.actors=[];this.edge=[];this.bits=[];this.told=loading;if(loading){const p=bridgePoint(RAMP.stop,LANE);this.ready(g,inBay(g.rs3)?{x:4060,y:2860,a:UP}:dist(g.rs3,p)<9000&&!g.worldBlocked(g.rs3.x,g.rs3.y,26)&&g.rs3.x<7950?{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a}:{...p,a:FACING},true);}else this.mount(g);this.waiting();}
 waiting(){this.actors=[someone('pod-mechanic',WAITING,'mechanic')];}
 at_mechanic(g){g.rs3.speed=0;g.impacts.clear(g.rs3);this.marks.from={x:g.rs3.x,y:g.rs3.y,a:g.rs3.a};}
 at_fitting(g){this.peel=0;g.repair=repairState(g);g.repair.line=T.new;g.repair.verdict=true;g.emit('repairStart');}
 at_dropoff(g,loading){const bay=this.bay;this.bay=false;delete this.state.said.parked;this.peel=1;this.lamps=0;this.actors=loading||bay?[]:this.actors.filter(a=>a.kit==='mechanic');if(!loading&&!bay)this.mend(g);else this.ready(g,bay||inBay(g.rs3)||g.worldBlocked(g.rs3.x,g.rs3.y,26)?{...FIT_BAY,y:2850,a:PI/2}:{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a},true);}
 at_hopout(g){g.rs3.speed=0;this.her=null;}
 at_homeward(g,loading){this.actors=[];if(loading)this.ready(g,{...DROP,a:g.rs3.a},true);}
 at_inside(g){this.company=null;}
 at_lunch(g){
  this.company=null;this.be(g,'charlie');this.park(g,DRIVEWAY);this.indoors(g,'grandma',{...TABLE.charlie});for(const id of ['lewis','isaac'])Object.assign(g.family.records[id],TABLE[id],{interior:'grandma',routine:false,ride:null,passenger:false,opacity:1,lift:0,walk:0,lying:false,controller:false,rolling:false});
  this.actors=[someone('fin-dad',TABLE.dad,'',{name:'Dad',role:'dad'}),someone('fin-grandma',TABLE.grandma,'',{name:'Grandma',color:'#b9a3c8',role:'grandma',nameAt:27})];
 }
 at_credits(g){this.actors=[];g.emit('actTwoCredits');}

 // ---- What has been said ---------------------------------------------------------------
 dialogueDone(key,g){
  if(!key.startsWith('fin-'))return false;key=key.slice(4);const e=this.state.elapsed,p=this.phase;
  if(key==='call1'&&p==='call')this.marks.pause=e;
  if(key==='call2'&&p==='call')this.marks.heard=e;
  if(key==='call3'&&p==='gotit')this.cut('sheetoff');
  if(key==='intercom'&&p==='intercom')this.enter('stroll',g);
  if(key==='mech'&&p==='mechanic')this.enter('fitting',g);
  if(key==='lunch'&&p==='lunch')this.marks.joke=e;
  return true;
 }
 sceneDone(kind,g){
  if(kind==='lever'&&this.phase==='lever'){g.east.lever=1;this.enter('dark',g);}
  if(kind==='dark'&&this.phase==='dark')this.enter('cells',g);
  if(kind==='detonate'&&this.j){Object.assign(this.j,{stage:'boom',t:0,from:this.j.along,z0:this.j.z});this.line=null;g.resetDrivingInputs?.(true);}
 }
 creditsDone(g){g.story.two.finaleDone(g);}
 lose(g,reason,back='dash'){this.back=back;const pose=this.phase;this.reason=reason;this.state.phase='lost';this.state.elapsed=0;this.marks={from:pose};this.line=null;g.actor.speed=0;g.resetDrivingInputs?.(true);g.emit('save');g.emit('missionFailed',{reason});}
 retry(g){if(this.phase!=='lost')return false;const back=this.back;this.back=null;if(back==='dropoff'){this.bay=true;this.enter('dropoff',g);return true;}this.cold=true;this.fleet=[];this.enter('dash',g);return true;}
 // Stuck, or in the river. This part of the night again, and only this part.
 again(g){
  g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;g.wanted=0;g.cops=[];const p=this.phase,at={topower:ROLL[2],strip:{...bridgePoint(RAMP.stop,LANE),a:FACING},dropoff:{...FIT_BAY,y:2850,a:PI/2},homeward:{...DROP,a:PI}}[p];
  if(p==='dash'||p==='blown'){this.cold=true;this.fleet=[];this.j=null;this.bursts=[];this.blasts=[];this.bits=[];this.enter('dash',g);}else if(at){this.ready(g,at,true);}
  g.beast.lift=0;g.clearGhost();g.emit('save');
 }
 end(g){
  BLACKOUT.on=false;BLACKOUT.room=BLACKOUT.base=null;g.east.lodge=0;g.east.cells=g.east.hers=0;g.east.freed=false;g.east.lever=0;g.east.wants.prison=false;g.family.guise=null;g.family.hidden=false;g.family.held=false;this.actors=[];this.fleet=[];g.rs3.lightsOut=false;g.beast.clear();g.repair=null;
  if(g.clock.staged!=null)this.dawn(g);
 }

 // ---- Every frame -------------------------------------------------------------------------
 step(dt,g){
  this.world=g;const s=this.state,m=this.marks,p=s.phase,sound=(kind,o)=>g.emit('a2Sound',{kind,...o});s.elapsed+=dt;this.clock+=dt*this.rate;const e=s.elapsed;
  if(this.locked){g.time+=dt*this.rate;g.collisionFX.step(dt*this.rate);}
  this.speak(dt);this.flash=Math.max(0,this.flash-dt*2.2);
  if(m.cut!=null&&e-m.cut>.5){this.enter(m.to,g);return;}
  this.debris(dt*this.rate);
  if(['smash','getin','dash','jump','blown','landed'].includes(p))this.sweep(g);
  this.street(g);this['on_'+p]?.(dt,g,sound,e);
 }
 sweep(g){
  if(g.traffic.some(onDeck))g.traffic=g.traffic.filter(v=>!onDeck(v));if(g.peds.some(onDeck))g.peds=g.peds.filter(p=>!onDeck(p));for(const v of [...g.access.cars])if(!v.mission&&!v.cab&&onDeck(v))g.access.remove(v);
  let n=0;for(const v of [...g.vehicles,...g.bikes])if(v!==g.rs3&&!v.temporary&&!v.crushed&&onDeck(v)){Object.assign(v,bridgePoint(-420-n++*110,60),{a:BRIDGE.angle,speed:0});g.impacts.clear(v);}
 }
 // Three in the morning: nobody about while they are trying to be quiet.
 street(g){
  const here=ROLL[2];if(['push','enter','start'].includes(this.phase)){const near=c=>dist(c,here)<950,mine=g.traffic.filter(near);if(mine.length){this.asleep=[...(this.asleep||[]),...mine];g.traffic=g.traffic.filter(c=>!near(c));}}
  else if(this.asleep?.length&&dist(g.actor,here)>1900){g.traffic.push(...this.asleep);this.asleep=null;}
 }
 debris(dt){
  for(const b of this.bits){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=360*dt;b.z+=b.vz*dt;if(b.z<0){b.z=0;b.vz*=-.32;b.vx*=.55;b.vy*=.55;b.spin*=.5;}b.a+=b.spin*dt;}this.bits=this.bits.filter(b=>b.life>0);
  for(const b of this.blasts)b.age+=dt;this.blasts=this.blasts.filter(b=>b.age<1.5);for(const b of this.bursts)b.t+=dt;this.bursts=this.bursts.filter(b=>b.t<b.span);
 }
 throwBits(n,x,y,o){for(let i=0;i<n;i++){const a=o.a+(Math.random()-.5)*o.wide,v=o.v*(.35+Math.random()*.9);this.bits.push({x:x+(Math.random()-.5)*(o.across||60),y:y+(Math.random()-.5)*(o.deep||20),z:4+Math.random()*30,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:60+Math.random()*(o.up||220),a:Math.random()*6,spin:(Math.random()-.5)*16,w:o.size*(.4+Math.random()),h:o.size*(.18+Math.random()*.35),color:o.colors[i%o.colors.length],life:o.life*(.6+Math.random()*.6),round:o.round});}}
 idle(dt,g){super.idle(dt);if(this.phase==='jump')return;}
 voices(g){return [...super.voices(g),...(this.second?[{actor:this.second.actor,text:this.second.text,id:'finale-second',exact:true}]:[]),...(this.trio||[]).map((actor,i)=>({actor,text:'!',id:'finale-bang-'+i,exact:true,...(actor===g.player?{player:true}:{})})),...(this.riot?.voices||[])];}
 shout(actor,text,seconds=2){this.say(actor,text,seconds);}

 on_call(dt,g,sound,e){
  const q=g.player,m=this.marks,w=this.actors[0];if(!w)return;
  // Along the bars, all of them, because he can.
  if(e<4.7){const there=e>.75&&this.walk(w,{x:cell.x+8,y:177},92,dt,UP);w.baton=e>.75&&!there?1:0;this.at('bars',.75,()=>sound('batonBars'));}
  q.lift=e>1.95&&e<2.25?Math.sin((e-1.95)/.3*PI)*9:0;
  this.at('phone',2.95,()=>this.say(w,T.phone,2.5));this.at('keys',4.75,()=>sound('keys'));
  if(e>4.7&&!m.there&&q.x<1066)this.walk(w,{x:958,y:187},84,dt,0);
  this.at('slide',5.35,()=>sound('cellSlide'));g.east.hers=ease((e-5.4)/.95);
  if(e>6.35&&!m.there){const to=(m.route??=[{x:cell.x+8,y:150},{x:cell.x+14,y:186},PHONE]);if(this.walk(q,to[0],88,dt)){to.shift();if(!to.length)m.there=e;}}
  if(m.there||q.x>=1066)this.walk(w,{x:m.heard!=null&&e>m.heard+.2?1104:1086,y:187},76,dt,0);
  if(m.there==null)return;q.a+=turn(0-q.a)*Math.min(1,dt*9);
  this.at('lift',m.there+.45,()=>sound('click',{level:.9}));if(!m.first&&e>m.there+1.15){m.first=true;this.talk(g,'call1','THE PRISON PHONE');}
  // Somebody has been listening. She gives him a look until he stops.
  if(m.pause!=null&&!m.second){const t=e-m.pause;if(t>.3)this.at('hmm',0,()=>this.say(w,T.hmm,1.5));if(t>.75&&t<2.15)q.a+=turn(PI*.92-q.a)*Math.min(1,dt*14);}
  if(m.pause!=null&&e-m.pause>3&&!m.second){m.second=true;this.queued=false;this.talk(g,'call2','THE PRISON PHONE');}
  if(m.heard==null)return;const t=e-m.heard;
  // He has been stood there the whole time.
  if(t>.4)this.at('shouting',0,()=>this.say(w,T.shouting,2.6));if(t>1&&t<5)q.a+=turn(PI*.92-q.a)*Math.min(1,dt*12);
  if(t>3.3)this.at('badline',0,()=>this.say(null,T.badline,1.8));if(t>5.4)this.at('hang',0,()=>sound('hangup'));if(t>6.1)this.cut('gotit');
 }
 on_gotit(dt,g,sound,e){if(e>1.05)this.talk(g,'call3','THE GARAGE');}
 on_sheetoff(dt,g,sound,e){
  const q=g.player,r=g.family.records;this.at('grab',1.2,()=>sound('whoosh',{level:.7}));this.sheet=1-ease((e-1.2)/1.15);
  if(e>1.2&&e<2.4){this.walk(q,{x:404,y:210},52,dt);q.a=.35;}
  this.at('whoa',2.6,()=>{this.say(g.family.person('lewis'),T.whoa,1.7);this.second={actor:g.family.person('isaac'),text:T.whoa};});
  this.at('hush',4.3,()=>{this.second=null;});this.at('push',4.5,()=>this.say(null,T.push,2));
  // Round the back of her, which takes longer than it used to.
  if(e>4.6){const round=(p,key,...to)=>{const list=this.marks[key]??=to;if(this.walk(p,list[0],118,dt,PI/2)&&list.length>1)list.shift();};round(q,'way',{x:436,y:176},{x:528,y:177});round(r.lewis,'way2',{x:428,y:236},{x:440,y:178},{x:488,y:178});}
  if(e>6.6)this.cut('push');
 }
 on_push(dt,g,sound,e){
  const r=this.roll,[a,b,c]=ROLL,x0=r.x,y0=r.y;this.at('door',.55,()=>sound('shutterLong',{level:.7}));this.door=ease((e-.6)/1.9);
  const u=clamp((e-2.6)/5.2),v=u*u*(3-2*u);if(v<.62){const f=v/.62;Object.assign(r,{x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),a:a.a});}else{const f=(v-.62)/.38,h=ease(f);Object.assign(r,{x:mix(b.x,c.x,f*f),y:mix(b.y,c.y,Math.sin(f*PI/2)),a:mix(b.a,c.a,h)});}
  this.rolled=(this.rolled||0)+(r.x-x0)*Math.cos(r.a)+(r.y-y0)*Math.sin(r.a);
  if(u>0&&u<1)this.at('roll',0,()=>sound('castor',{rate:.6,level:.8}));
  this.pushers.forEach((p,i)=>{const w=[0,-19,19][i],d=-60-(i?0:3),x=r.x+Math.cos(r.a)*d-Math.sin(r.a)*w,y=r.y+Math.sin(r.a)*d+Math.cos(r.a)*w;p.walk+=Math.hypot(x-p.x,y-p.y)<60?Math.hypot(x-p.x,y-p.y)/11:0;Object.assign(p,{x,y,a:r.a,pushing:true});});
  this.at('shh',5.1,()=>this.say(this.pushers[0],T.shh,1.7));
  if(e>8.7)this.enter('enter',g);
 }
 // All aboard, then see whether she starts.
 on_enter(dt,g){this.company?.step(g,dt);if(this.company?.seated&&g.inCar&&g.car===g.rs3)this.enter('start',g);}
 on_start(dt,g,sound,e){
  const c=g.rs3;c.speed=0;this.company?.step(g,dt);const cranks=[[.55,1],[2.05,1.05],[3.6,1.15]];
  this.crank=0;for(const [i,[at,long]] of cranks.entries()){this.at('crank'+i,at,()=>sound('starter',{rate:.94+i*.05}));if(e>at&&e<at+long)this.crank=Math.sin((e-at)*47)*(1-(e-at)/long*.35);}
  this.lamps=this.crank?.12+.1*Math.random():0;
  this.at('caught',4.75,()=>{sound('beastStart');sound('exhaustBang');g.beast.puff(1.5);g.rs3.lightsOut=false;g.emit('quake',{power:7});});
  if(this.marks.caught)this.lamps=clamp((e-4.75)/.3);
  this.at('again',5.25,()=>g.beast.puff(.7));
  if(e>6.5){this.slip('topower',g);this.marks.straight=true;this.at_topower(g,false);g.emit('scene');}
 }
 on_topower(dt,g,sound,e){
  const c=g.rs3,two=g.story.two;this.company.step(g,dt);if(!g.inCar||g.car!==c)return;
  for(const s of this.fleet){if(s.alarm!=null){s.alarm+=dt;s.alarmAge=0;const on=s.alarm%.5<.25;if(on&&!s.alarmLit)sound('alarm',{level:clamp(1.15-dist(s,c)/900,0,1)});s.alarmLit=on;if(s.alarm>9||s.crushed){s.alarm=null;delete s.alarmLit;delete s.alarmAge;}}
   else if(!s.crushed&&!s.rung&&this.alarms<2&&dist(s,c)<185){s.rung=true;s.alarm=0;this.alarms++;if(this.alarms===1&&this.once('loud'))this.loud=1.1;}}
  // The first time over the river in her.
  const deck=onBridge(c.x,c.y);if(Math.abs(deck.across)<130&&deck.along>300&&deck.along<BRIDGE.length)this.over=true;if(this.over&&deck.along>BRIDGE.length+70&&this.once('beast'))this.tell(g.family.person('isaac'),T.beast,2.4,.1);
  if(this.loud>0&&(this.loud-=dt)<=0)this.loudly(g);
  if(dist(c,CALL_BY)<150&&Math.abs(c.speed)<60)this.cut('buzz');
 }
 loudly(g){for(const [who,text,seconds] of T.loud)this.tell(who==='charlie'?null:g.family.person('isaac'),text,seconds,.22);}
 on_buzz(dt,g){g.rs3.speed=0;}
 on_intercom(dt,g,sound,e){if(e>.95)this.talk(g,'intercom','INTERCOM');}
 on_stroll(dt,g,sound,e){
  const q=g.player,k=g.east;if(!g.interior){k.wants.power=true;k.gates.power=Math.min(1,k.gates.power+dt*.5);
   this.at('gate',.05,()=>sound('gateMotor',{level:.8}));this.at('what',1.1,()=>g.story.two.say(g,[['Lewis',T.what]],2.6));
   for(const h of this.actors)h.a+=turn(Math.atan2(q.y-h.y,q.x-h.x)-h.a)*Math.min(1,dt*6);
   if(dist(q,POWER_DOOR)<250&&this.once('ride'))this.say(this.steve,T.ride,2.4);return;}
  if(!this.hostsIn)this.hosts(true);const [st,da]=this.actors;
  if(!this.state.said.way){this.state.said.way=true;this.tell(da,T.way,2.6,.35);this.tell(da,T.vent,2.4,.3);}
  const gone=dist(q,{x:640,y:846});if(gone<230)for(const h of this.actors)h.a+=turn(Math.atan2(q.y-h.y,q.x-h.x)-h.a)*Math.min(1,dt*6);
  else if(!this.line&&!this.chat.length&&this.once('three')){this.tell(st,T.wait,2.4,.5);this.tell(da,T.kettle,2.6,.4);}
 }
 // Everything that matters happens with a thumb. See LeverScene.
 on_lever(dt,g){this.walk(g.player,{x:LEVER_STAND.x+10,y:LEVER_STAND.y},80,dt,UP+.5);}
 on_dark(){}

 // ---- Inside --------------------------------------------------------------------------------
 // Red, going round, and not much else.
 emergency(n,her){
  const k=this.red||0,t=this.clock;BLACKOUT.base={glare:k>.02?'#1c0306':'#010102',floor:k>.02?'#7c3c40':'#07070b'};if(k<.02)return;
  n.powered(()=>{for(const [x,y] of [[170,300],[430,300],[760,300],[1040,300],[230,640],[520,640],[840,560],[1080,700],[1350,200],[1650,200],[1840,360],[1560,400],[300,890],[700,890],[1060,890],[1300,890],[1650,600],[1060,1120],[850,1120],[400,1100]]){const b=.62+.38*Math.sin(t*3.1+x*.011+y*.017);n.point(x,y,250,'#ff4a3a',k*b);n.glow(x,y,36,'#ff3a2a',.4*k*b);}
   if(this.riot)for(const p of this.riot.guards){const h=torchAt(p);n.point(h.x,h.y,172,'#ffe9c0',.85*k,p.a,null,4);}n.point(her.x,her.y,115,'#ffe2c4',.4*k);});
 }
 on_cells(dt,g,sound,e){
  const q=g.player,E=g.east;
  this.at('thud',.25,()=>sound('powerDown',{level:.8}));
  // Nothing. Then the lamps try, and try again.
  const flick=e<1.7?0:e<1.78?.6:e<2.15?0:e<2.3?.8:e<2.42?.1:e<2.7?.5:e<2.8?.05:clamp((e-2.8)/.35);this.red=flick;for(const [k,at] of [['a',1.7],['b',2.15],['c',2.8]])this.at(k,at,()=>sound('redLamp',{level:.8}));
  this.at('bars',4.2,()=>sound('cellsSlide'));E.cells=ease((e-4.35)/1.75);if(e>5.7){this.riot.open=true;}
  if(e>5.9)this.riot.step(dt,g,(k,o)=>sound(k,o));
  const near=this.riot.guards;[[6.4,0,1],[9.1,1,0],[11.6,2,0]].forEach(([at,i,who])=>this.at('calm'+i,at,()=>this.riot.say(near[who],T.calm[i],2.4)));
  if(e>7){const out={x:cell.x+7,y:186};if(q.y<150)this.walk(q,{x:cell.x+7,y:152},52,dt);else this.walk(q,out,52,dt,PI/2);}
  if(e>11.2){this.slip('riot',g);this.marks.straight=true;g.emit('save');g.emit('lockInput');g.resetDrivingInputs?.(true);}
 }
 on_riot(dt,g,sound){
  const r=this.riot;g.east.cells=1;r.step(dt,g,sound);
  const w=r.guards[0];if(w&&!r.level&&g.player.y>372&&dist(g.player,w)<118&&this.once('bright')){w.a=Math.atan2(g.player.y-w.y,g.player.x-w.x);r.say(w,T.bright,2.6);}
  if(r.done&&!r.calls.some(c=>c.actor===g.player)){this.slip('chaos',g);this.marks.straight=true;this.at('off',0,()=>r.say(g.player,T.chaos,2.2,1.2));}
 }
 on_chaos(dt,g,sound){g.east.cells=1;this.riot.step(dt,g,sound);}
 chaosDoor(g){return dist(g.player,INTERIORS.prison.exit)<92;}
 // ---- Outside -------------------------------------------------------------------------------
 beams(){const t=this.clock,p=this.phase;const list=p==='yard'||p==='spotted'&&this.hid==='yard'?BEAMS:p==='cart'||p==='spotted'&&this.hid==='cart'?DRIVE_BEAMS:[];if(p==='hopin')return this.swing(t);return list.map(b=>{const at=b.at(t);return {...at,r:b.r,t:b.t};});}
 // While she is climbing in, the lights drift off the yard and on to the drive.
 swing(t){const f=ease((this.state.elapsed-.2)/1.2),to=[null,2,1,null,0];return BEAMS.map((b,i)=>{const a=b.at(t),d=to[i]==null?null:DRIVE_BEAMS[to[i]],z=d?d.at(t):{x:a.x-950,y:a.y};return {x:mix(a.x,z.x,f),y:mix(a.y,z.y,f),r:mix(b.r,d?d.r:b.r,f),t:b.t};});}
 on_yard(dt,g,sound,e){
  const q=g.player;this.grace-=dt;
  for(const w of this.actors){if(w.done)continue;if(e<.5+w.late*.32)continue;if(this.walk(w,{x:DOORSTEP.x+(w.late-1)*8,y:DOORSTEP.y-18},205,dt)){w.done=true;w.visible=false;sound('doorShut',{level:.6});}}
  [0,1,2].forEach(i=>{const w=this.actors[i];if(w)this.at('late'+i,.7+i*1.5,()=>{if(!w.done)this.say(w,T.late[i],1.5);else this.say({x:w.x,y:w.y},T.late[i],1.5);});});
  for(let i=0;i<HIDES.length;i++)if(dist(q,HIDES[i])<HIDES[i].r&&i>this.state.hide){this.state.hide=i;g.emit('save');}
  if(this.grace>0)return;const safe=HIDES.some(h=>dist(q,h)<h.r)||dist(q,LAUNDRY)<46,hit=this.beams().find(b=>dist(b,q)<b.r-9);
  if(hit&&!safe)this.seen(g,hit.t,sound);else if(q.y<6470&&q.x>9320)this.seen(g,1,sound);
 }
 // A hop, a landing, and then no sign of her at all.
 on_hopin(dt,g,sound,e){
  const q=g.player,from=this.marks.from,f=clamp((e-.22)/.5);q.a+=turn(Math.atan2(LAUNDRY.y-from.y,LAUNDRY.x-from.x)-q.a)*Math.min(1,dt*16);
  q.x=mix(from.x,LAUNDRY.x,f);q.y=mix(from.y,LAUNDRY.y-3,f);q.lift=Math.sin(f*PI)*27;this.at('up',.22,()=>g.emit('workshopSound',{kind:'pedestrianBlip'}));
  if(f>=1){q.lift=0;this.at('in',0,()=>{sound('thud',{level:.35,rate:1.3});g.family.hidden=true;});this.sink=ease((e-.8)/.45);}
  if(e>1.45){this.state.stop=0;this.slip('cart',g);this.marks.straight=true;this.at_cart(g,false,true);}
 }
 on_cart(dt,g,sound,e){
  const q=g.player,s=this.state;this.grace-=dt;this.cartAt=q;q.a=UP;
  this.wheels=!!g.playerMoving;
  STOPS.forEach((p,i)=>{if(q.y<=p.y+14&&i>s.stop){s.stop=i;g.emit('save');}});
  const lit=this.beams().find(b=>dist(b,q)<b.r-4);this.moved=g.playerMoving?.35:Math.max(0,(this.moved||0)-dt);
  if(lit&&this.grace<=0){this.lit+=dt;if(g.playerMoving&&this.lit>.2){this.seen(g,lit.t,sound);return;}if(this.lit>.25&&this.once('cart')){const at=this.tower(lit.t);this.tell(at,T.move,2,.1);this.tell(at,T.wind,2.1,.7);}}else this.lit=0;
  if(q.y<=TOP.y+8){this.enter('gotya',g);}
 }
 tower(i){const t=[[8876,5974],[10204,5974],[8876,6872],[10204,6872],[9540,6880]][i],q=this.cartAt||{x:t[0],y:t[1]};
  // Said from the tower, heard from wherever she is.
  const d=Math.hypot(t[0]-q.x,t[1]-q.y)||1,k=Math.min(1,150/d);return {x:q.x+(t[0]-q.x)*k,y:q.y+(t[1]-q.y)*k};}
 seen(g,t,sound){this.torch={x:g.player.x,y:g.player.y,t,r:78,swing:1};sound('spotted');const at={x:g.player.x,y:g.player.y},was=this.cartAt;this.cartAt=at;const from=this.tower(t);this.cartAt=was;this.enter('spotted',g);g.family.hidden=this.hid==='cart';this.torch={x:at.x,y:at.y,t,r:78};this.say(from,T.oi,1.1);}
 on_spotted(dt,g,sound,e){if(e>1.2)this.enter(this.hid==='cart'?'cart':'yard',g);}
 // ---- At the gates ----------------------------------------------------------------------------
 on_gotya(dt,g,sound,e){
  // Out she gets. There is somebody in the little gatehouse, though, and there always was.
  const q=g.player,m=this.marks,w=this.actors[0],k=this.cartAt,from=m.from;
  // It rolls to a stop, up she comes, and over the side in one go.
  if(e<.5){const f=1-(1-e/.5)**2;k.x=mix(from.x,TOP.x,f);k.y=mix(from.y,TOP.y,f);q.x=k.x;q.y=k.y-3;q.a=PI;this.wheels=e<.36&&dist(from,TOP)>3;}
  else{this.wheels=false;Object.assign(k,TOP);}
  this.sink=1-ease((e-.55)/.35);if(e>=.95)g.family.hidden=false;
  e-=.6;const f=clamp((e-.38)/.52);this.at('hop',.98,()=>g.emit('workshopSound',{kind:'pedestrianBlip'}));if(e>.38&&e<.95){q.x=mix(TOP.x,CAUGHT.x,f);q.y=mix(TOP.y-3,CAUGHT.y,f);q.lift=Math.sin(f*PI)*27;q.a=PI;}
  if(e>=.95){q.lift=0;Object.assign(q,{x:CAUGHT.x,y:CAUGHT.y});const to=e<1.75?UP+.9:Math.atan2(w.y-q.y,w.x-q.x);q.a+=turn(to-q.a)*Math.min(1,dt*(e<1.75?4:9));}
  this.at('door',2.1,()=>sound('doorShut',{level:1.1}));g.east.lodge=ease((e-1.45)/.22)*(1-ease((e-3.4)/.5));
  if(e>1.62){w.visible=true;w.opacity=clamp((e-1.62)/.16);w.torch=1;this.at('oi',2.5,()=>this.say(w,T.oi,1));const path=(m.path??=GATE_RUN.slice()),slow=path.length===1&&dist(w,path[0])<34;if(path.length){if(this.walk(w,path[0],slow?110:212,dt))path.shift();if(!path.length)m.here=e+.6;}if(path.length<2)w.a+=turn(Math.atan2(q.y-w.y,q.x-w.x)-w.a)*Math.min(1,dt*10);}
  if(w.visible&&dist(w,q)<128){this.torch={x:q.x,y:q.y,r:58};this.at('click',0,()=>sound('floodlights'));}
  if(m.here!=null){this.at('got',m.here+.25,()=>this.say(w,T.got,2.4));if(e+.6>m.here+2.5)this.enter('busted',g);}
 }
 on_busted(dt,g,sound,e){
  // Exactly how it goes when it is real: the world slows, the colour drains, the word lands.
  const film=kind=>g.emit('workshopSound',{kind});this.rate=.17+.83*(1-clamp(e/.42))**3;Object.assign(this.look,{t:e,grey:ease(e),shift:0});this.torch={x:g.player.x,y:g.player.y,r:64};
  this.at('sting',0,()=>film('incidentStart'));this.at('hit',2,()=>film('incidentHit'));
  if(e>2.75)this.enter('smash',g);
 }
 on_smash(dt,g,sound,e){
  const c=g.rs3,m=this.marks,q=g.player,since=m.at==null?0:e-m.at;this.look??={t:2.75,grey:1};this.look.t=2.75+e;
  // Still black and white, still in slow motion, and something is coming down the road.
  this.rate=m.at==null?.17:mix(.2,1,ease((since-.6)/1.05));const step=dt*this.rate;this.tau+=step;const t=this.tau;
  this.at('lights',.05,()=>{sound('floodlights',{rate:.55,level:1.1});sound('slowmo',{level:.9});});this.at('rumble',.5,()=>sound('rumble'));this.at('heart',1.5,()=>sound('heartbeat'));this.at('heart2',2.4,()=>sound('heartbeat'));
  const near=clamp((c.y-5560)/300);this.cracks=near;this.rattle=clamp((c.y-5660)/200);if(this.rattle>0&&m.at==null)g.emit('quake',{power:this.rattle*2.4});
  this.look.shift=ease(e/1.5);this.look.grey=m.at==null?1:1-ease((since-.5)/1.15);this.look.burst=since>.62?since-.62:null;
  if(!m.hit){c.y+=205*dt;c.a=PI/2;}else this.broke=t-m.hit;
  if(!m.hit&&c.y>=GATE.y-62){m.hit=t;m.at=e;this.broke=0;this.gateDown=true;this.flash=1;g.east.gates.prison=1;g.east.wants.prison=true;sound('gateSmash');sound('beastStart',{level:.8});g.emit('quake',{power:26});g.beast.puff(1.2);
   this.throwBits(34,GATE.x,GATE.y,{a:PI/2,wide:1.9,v:460,across:150,size:26,colors:['#59666e','#8d999f','#3b464e','#e0b133'],life:3.4,up:300});this.throwBits(46,GATE.x,GATE.y,{a:PI/2,wide:2.6,v:330,across:170,size:9,colors:['#fff','#e6f1f8','#dbe7ef'],life:1.7,round:true});}
  if(m.hit){const f=clamp((t-m.hit)/1.15),h=1-(1-f)**2.2;c.x=mix(GATE.x,SKID.x,ease(f))+Math.sin(f*PI)*16;c.y=mix(GATE.y-62,SKID.y,h);c.a=PI/2-PI*ease(clamp((f-.12)/.82));
   if(f<.95&&f>.1&&(this.tyre=(this.tyre||0)+step)>.03){this.tyre=0;for(const s of [-1,1])this.bits.push({x:c.x-Math.cos(c.a)*26-Math.sin(c.a)*20*s,y:c.y-Math.sin(c.a)*26+Math.cos(c.a)*20*s,z:2,vx:(Math.random()-.5)*90,vy:60*Math.random(),vz:60,a:0,spin:0,w:9,h:9,round:true,color:'#f3f8fb',life:.8});g.skids.push({x1:this.px??c.x,y1:this.py??c.y,a1:c.a,x2:c.x,y2:c.y,a2:c.a,halfTrack:20,rearOffset:26});}
   this.px=c.x;this.py=c.y;if(f>.1)this.at('skid',0,()=>sound('skidLong'));
   // The cart gets out of the way rather faster than she pushed it.
   if(this.cartAt){const o=this.cartFrom??={...this.cartAt},w=ease(clamp((t-m.hit-.1)/.9));Object.assign(this.cartAt,{x:o.x-128*w,y:o.y+68*w,a:-1.1*w});}
   // Backwards, over, up, and away.
   this.actors.forEach((p,i)=>{if(p.visible===false)return;const u=t-m.hit-.03-i*.1;p.torch=0;if(u<0)return;const from=(p.fell??={x:p.x,y:p.y});if(u<.5){const f=u/.5;p.x=from.x-72*f;p.y=from.y-6*f;p.lift=Math.sin(f*PI)*20;p.a=.2;p.lying=f>.85;}else if(u<1.15){p.lift=0;p.lying=true;}else this.scatter(step);});
   // Grandma has seen worse, but she takes a step back.
   const u=clamp((t-m.hit)/.45);q.x=mix(CAUGHT.x,CAUGHT.x-26,ease(u));q.lift=Math.sin(u*PI)*9;q.a+=turn(Math.atan2(c.y-q.y,c.x-q.x)-q.a)*Math.min(1,dt*6);
   this.torch=null;
  }
  if(since>3.7)this.at('last',0,()=>{sound('clank',{level:.8});this.throwBits(3,GATE.x-60,GATE.y+30,{a:PI/2,wide:.4,v:40,size:30,colors:['#59666e'],life:2,up:30});});
  if(since>4.4)this.enter('getin',g);
 }
 on_getin(dt,g,sound,e){
  const h=this.her,c=g.rs3,m=this.marks,door={x:c.x-38,y:c.y-4};c.speed=0;this.company?.step(g,dt);this.scatter(dt);this.arrive(e,g,sound);
  this.at('shout',.35,()=>this.say(null,T.getin,1.6));
  if(e>1.25&&m.in==null){if(this.walk(h,door,178,dt))m.in=e;}
  if(m.in!=null){const f=clamp((e-m.in)/.32);h.x=mix(door.x,c.x-4,f);h.y=mix(door.y,c.y,f);h.a=0;h.lift=Math.sin(f*PI)*17;h.opacity=clamp((1-f)*2.4);if(f>=1)this.at('slam',0,()=>{h.visible=false;sound('doorShut');m.sat=e;});}
  if(m.sat!=null){this.at('late',m.sat+.3,()=>this.say(null,T.floor,2.4));if(e>Math.max(m.sat+1.25,3.05)){for(const v of this.fleet)if(v.come){Object.assign(v,v.come.to,{speed:0});delete v.come;}this.slip('dash',g);this.marks.straight=true;this.at_dash(g,false);g.emit('lockInput');g.resetDrivingInputs?.(true);}}
 }
 // Not back to the gatehouse. Away, along the wall, for as long as there is wall.
 scatter(dt){for(const p of this.actors)if(p.kit==='guard'&&p.visible!==false){p.lift=0;p.lying=false;if(!p.told){p.told=true;this.say(p,T.ahh,2);}const path=(p.path??=GATE_FLEE.slice()),v=this.world.beast?.view;p.arm=1;if(this.walk(p,path[0],270,dt))path.shift();if(!path.length||v&&p.x<v.left-40)p.visible=false;}}
 on_dash(dt,g,sound,e){
  const c=g.rs3,two=g.story.two;this.company.step(g,dt);this.gateDown=true;g.east.wants.prison=true;g.east.gates.prison=1;this.scatter(dt);
  const crushed=this.fleet.filter(v=>v.crushed).length;this.gasp=Math.max(0,(this.gasp||0)-dt);if(crushed&&!this.gasp&&this.once('crushed'))two.say(g,[['Isaac',T.crushed]],2);
  // Officers shout, then think better of it.
  for(const p of this.men||[]){const d=dist(p,c);if(d<560&&!p.told){p.told=true;const n=this.stops=(this.stops||0)+1;this.say(p,T.stop[(n-1)%T.stop.length],1.8);}
   if(d<560)p.a+=turn(Math.atan2(c.y-p.y,c.x-p.x)-p.a)*Math.min(1,dt*7);p.arm=d<560?1:0;
   if(d<118&&!p.leap){const s=Math.sign(-(p.x-c.x)*Math.sin(c.a)+(p.y-c.y)*Math.cos(c.a))||1;p.leap={t:0,x:p.x,y:p.y,to:{x:p.x-Math.sin(c.a)*84*s,y:p.y+Math.cos(c.a)*84*s}};}
   if(p.leap&&p.leap.t<1){p.leap.t=Math.min(1,p.leap.t+dt/.42);const f=p.leap.t;p.x=mix(p.leap.x,p.leap.to.x,f);p.y=mix(p.leap.y,p.leap.to.y,f);p.lift=Math.sin(f*PI)*24;}}
  for(const k of this.cones||[]){if(!k.hit&&dist(k,c)<38){k.hit=true;k.vx=Math.cos(c.a)*c.speed*.9+(Math.random()-.5)*90;k.vy=Math.sin(c.a)*c.speed*.9+(Math.random()-.5)*90;k.spin=9;sound('click',{level:.6,rate:.7});}k.x+=k.vx*dt;k.y+=k.vy*dt;k.a+=k.spin*dt;k.vx*=Math.exp(-dt*2.6);k.vy*=Math.exp(-dt*2.6);k.spin*=Math.exp(-dt*2.6);}
  this.hunt(dt,g,sound);
  const b=onBridge(c.x,c.y),fast=Math.max(0,c.speed);
  if(!this.state.said.near&&dist(c,{x:9600,y:872})<330){this.state.said.near=true;g.emit('save');}
  if(Math.abs(b.across)<260&&b.along<1520&&b.along>700&&!this.asked){this.asked=true;this.line=null;this.chat=[];this.say(null,T.ramp,1.7);this.tell(null,T.hold,1.6,.12);}
  if(b.along<RAMP.foot+64&&b.along>RAMP.top&&Math.abs(b.across-LANE)<35&&Math.cos(c.a-FACING)>.8){
   if(fast>=RAMP.min){this.j={stage:'up',along:b.along,across:b.across,v:Math.max(fast,410),z:0,t:0,a:c.a};this.enter('jump',g);return;}
   if(fast>45){this.asked=false;this.lose(g,FAILED.slow);return;}
  }
  // Wrong lane. There was only one thing in the wrong lane.
  if(g.beast.driving&&Math.abs(c.speed)>20&&b.along<632&&b.along>390&&Math.abs(b.across+24)<52){this.asked=false;this.enter('blown',g);return;}
  if(g.beast.driving&&this.stuck>3.4){this.asked=false;this.lose(g,FAILED.caught);}
 }
 // Whoever is still in one piece outside the gates comes too, once they are facing the right way.
 hunt(dt,g,sound){
  const c=g.rs3,t=this.trail,last=t.at(-1);if(c.y<5770&&(!last||dist(last,c)>22))t.push({x:c.x,y:c.y});if(t.length>90)t.shift();
  this.hunters=this.hunters.filter(h=>!h.crushed);
  if(!this.hunters.length&&this.fleet.length){const left=this.fleet.filter(v=>v.id.startsWith('cordon')&&!v.crushed);if(left.length?c.y<5620||dist(c,GATE)>620:t.length>44&&dist(t[0],c)>800){this.hunters=left.slice(0,2);this.hunters.forEach((h,i)=>{h.turning={wait:.2+(left.length-1-i)*.55,v:0,steer:0,gear:0,back:0};});while(this.hunters.length<2&&t.length>44&&dist(t[0],c)>800){const h=patrolCar('hunter-'+this.fleet.length,{x:t[0].x,y:t[0].y,a:Math.atan2(t[1].y-t[0].y,t[1].x-t[0].x)});this.hunters.push(h);this.fleet.push(h);}}}
  let close=1e9;const slow=Math.abs(c.speed)<60;for(const v of this.fleet)if(v.id.startsWith('cordon')&&!v.crushed)close=Math.min(close,dist(v,c));
  this.hunters.forEach((h,i)=>{if(h.crushed)return;if(h.turning){this.turnRound(h,dt,g,sound);g.impacts.clear?.(h);close=Math.min(close,dist(h,c));return;}
   const far=Math.max(1100,h.gap||0);h.gap=clamp((h.gap??820+i*190)+(slow?-210:Math.abs(c.speed)>300?22:-26)*dt,slow?96+i*82:230+i*130,far);
   let want=h.gap,k=t.length-1,p=c;while(k>0){const q=t[k],d=dist(p,q);if(d>=want){p={x:p.x+(q.x-p.x)*want/d,y:p.y+(q.y-p.y)*want/d};break;}want-=d;p=q;k--;}
   // They are not paid enough to follow her on to that.
   const o=onBridge(p.x,p.y);if(o.along<BRIDGE.length+90+i*96&&Math.abs(o.across)<260){h.speed=0;return;}
   if(h.off){const f=Math.exp(-dt*1.5);h.off.x*=f;h.off.y*=f;}
   const x=p.x+(h.off?.x||0),y=p.y+(h.off?.y||0),d=Math.hypot(x-h.x,y-h.y),top=h.pace=Math.min(clamp(d*1.4,520,900),(h.pace??520)+420*dt);const a=Math.atan2(y-h.y,x-h.x),back=d<140&&Math.abs(turn(a-h.a))>1.2;if(d>1.5&&!back){const n=Math.min(d,top*dt)*(Math.abs(turn(a-h.a))>.7?.35:1);h.x+=Math.cos(a)*n;h.y+=Math.sin(a)*n;h.a+=clamp(turn(a-h.a)*Math.min(1,dt*7),-4.5*dt,4.5*dt);h.speed=n/dt;h.pace=Math.max(120,Math.min(top,n/dt+60));}else h.speed=0;
   g.impacts.clear?.(h);close=Math.min(close,dist(h,c));});
  this.stuck=slow&&close<215?this.stuck+dt:Math.max(0,this.stuck-dt*2);
 }
 // Properly: back out in an arc if it is pointing the wrong way, find first, round whatever is
 // in the road, and off after her. It steers like a car because it only ever moves like one.
 turnRound(h,dt,g,sound){
  const s=h.turning,t=this.trail,c=g.rs3;if((s.wait-=dt)>0)return;
  let near=0;t.forEach((p,i)=>{if(dist(p,h)<dist(t[near],h))near=i;});const aim=t[Math.min(t.length-1,near+8)]||c,err=turn(Math.atan2(aim.y-h.y,aim.x-h.x)-h.a);
  if(!s.gear)s.gear=Math.abs(err)>1.9?-1:1;
  if(s.gear<0&&(Math.abs(err)<.85||s.back>250))s.gear=1;
  const others=[...this.fleet.filter(v=>v!==h&&v.visible!==false),...(g.beast?.wrecks||[]).filter(w=>!this.fleet.includes(w))].filter(v=>dist(v,h)<330);let want=clamp(err*1.7,-1,1),top=440;
  if(s.gear<0){
   // Backing out: whichever way misses the most and leaves the nose nearest the road.
   top=-270;let best=1e9;for(const steer of [0,-.5,.5,-1,1]){let x=h.x,y=h.y,a=h.a,v=s.v,cost=Math.abs(steer-s.steer)*7;for(let k=1;k<=9;k++){v=Math.max(v-50,-190);a+=steer*v/80*.1;x+=Math.cos(a)*v*.1;y+=Math.sin(a)*v*.1;if(g.worldBlocked(x-Math.cos(a)*34,y-Math.sin(a)*34,18))cost+=13*(12-k);for(const o of others){const d=Math.hypot(o.x-x,o.y-y);if(d<78)cost+=(78-d)*.26*(12-k);}}
    cost+=Math.abs(turn(Math.atan2(aim.y-y,aim.x-x)-a))*75;if(cost<best){best=cost;want=steer;}}
  }else{for(const o of others)if(!o.crushed&&o.speed!==0){const d=dist(o,h),off=Math.abs(turn(Math.atan2(o.y-h.y,o.x-h.x)-h.a));if(d<150&&off<.7)top=Math.min(top,Math.max(0,(d-70)*2.4));}}
  s.steer+=clamp(want-s.steer,-5*dt,5*dt);s.v+=clamp(top*(1-.4*Math.abs(s.steer))-s.v,-620*dt,460*dt);h.a+=s.steer*s.v/Math.max(80,Math.abs(s.v)*.36)*dt;
  const x=h.x+Math.cos(h.a)*s.v*dt,y=h.y+Math.sin(h.a)*s.v*dt;if(g.worldBlocked(x,y,20)&&!g.worldBlocked(h.x,h.y,20)){s.v*=-.1;s.gear=-s.gear;s.back=s.gear<0?190:0;}else{h.x=x;h.y=y;if(s.v<0)s.back-=s.v*dt;}
  h.speed=s.v;if(s.gear<0&&!s.cry){s.cry=true;sound('skidLong',{level:.4,rate:1.15});}
  // Under way and pointing up the road: fall in behind her, and ease across on to her line.
  const n=t[near],m=t[near+1];if(s.gear<0||s.v<150||!m||dist(n,h)>170||Math.abs(turn(Math.atan2(m.y-n.y,m.x-n.x)-h.a))>.6||others.some(o=>!o.crushed&&dist(o,h)<70))return;
  const k=clamp(((h.x-n.x)*(m.x-n.x)+(h.y-n.y)*(m.y-n.y))/dist(n,m)**2),p={x:mix(n.x,m.x,k),y:mix(n.y,m.y,k)};let gap=dist(p,m);for(let i=near+1;i<t.length-1;i++)gap+=dist(t[i],t[i+1]);
  h.gap=gap+dist(t.at(-1),c);h.pace=s.v;h.off={x:h.x-p.x,y:h.y-p.y};delete h.turning;
 }

 // ---- The big one -------------------------------------------------------------------------------
 at_jump(g){this.line=null;this.chat=[];g.rs3.speed=0;g.emit('a2Sound',{kind:'rampHit'});this.bursts=[];this.blasts=[];}
 place(g,along,across,z,a=0){const p=bridgePoint(along,across),c=g.rs3;Object.assign(c,{x:p.x,y:p.y,a:FACING+a,speed:0});Object.assign(g.player,{x:p.x,y:p.y,a:c.a});this.company?.ride(g);if(this.j)this.j.z=z;}
 // She fills most of the screen by now, so nobody talks over the top of her.
 above(g){const c=g.rs3,q=this;return {get x(){return c.x;},get y(){return c.y-(q.j?.z||0)*.55-30*(q.j?.scale||1);}};}
 on_jump(dt,g,sound,e){
  const j=this.j;if(!j){this.cold=true;this.enter('dash',g);return;}j.t+=dt;j.across+=(LANE-j.across)*Math.min(1,dt*6);
  if(j.stage==='up'){j.along-=j.v*dt;const f=clamp((RAMP.foot-j.along)/(RAMP.foot-RAMP.top));j.scale=1+.42*ease(f);this.place(g,j.along,j.across,f*26);j.tip=f;if(j.along<=RAMP.top){j.stage='slow';j.t=0;sound('slowmo');this.say(this.above(g),T.jesus,2.1);}return;}
  if(j.stage==='slow'){const k=j.t<.14?mix(1,.3,j.t/.14):.3*(1-ease((j.t-.14)/2.2));j.along-=j.v*k*dt;const up=1-(1-clamp(j.t/2.35))**2.1;this.place(g,j.along,j.across,26+up*(HANG.z-26));j.scale=mix(1.42,HANG.scale,up);if(j.t>2.35){j.stage='still';j.t=0;this.say(this.above(g),T.now,60);sound('heartbeat');}return;}
  if(j.stage==='still'){j.scale=HANG.scale+.07*(1-Math.exp(-j.t*.7));this.place(g,j.along,j.across,j.z);return;}
  // Everything Lewis has got.
  const t=j.t,long=6.4,u=clamp(t/long);
  if(t<dt*1.5||!j.began){j.began=true;sound('detonate');j.next=.35;j.n=0;j.shells=.75;}
  while(t>j.next&&j.n<17){const at=860-j.n*42+(Math.random()-.5)*36,p=bridgePoint(at,(Math.random()-.5)*110);this.blasts.push({x:p.x,y:p.y,age:0,r:70+Math.random()*60});this.flash=Math.max(this.flash,.55);g.emit('quake',{power:13});sound('bridgeBoom',{rate:.72+Math.random()*.5,level:.75+Math.random()*.25});this.throwBits(9,p.x,p.y,{a:Math.random()*6.3,wide:6.3,v:210,across:60,deep:60,size:19,colors:['#6b757c','#8f999f','#4b5359','#a7aeb2'],life:1.6,up:320});j.n++;j.next+=.1+Math.random()*.13;if(j.n===7){BRIDGE_STATE.phase='gone';this.flash=1;sound('bridgeFall');}}
  if(t>j.shells&&t<5.6){j.shells+=.07+Math.random()*.1;const p=bridgePoint(-180+Math.random()*1120,-330+Math.random()*660),big=Math.random()<.25;this.bursts.push({x:p.x,y:p.y,t:0,span:1.5+Math.random()*.7,r:(big?190:110)+Math.random()*60,color:COLOURS[Math.floor(Math.random()*8)],two:COLOURS[Math.floor(Math.random()*8)],seed:Math.random()*99,kind:Math.floor(Math.random()*3)});if(Math.random()<.7)sound('firework',{rate:.75+Math.random()*.6,level:.35+Math.random()*.4});}
  // Up towards the camera, and hang there, and then remember about gravity.
  const f=u<.72?ease(u/.72)*.62:.62+.38*((u-.72)/.28)**1.6;j.along=mix(j.from,RAMP.land,f);
  const up=Math.sin(PI*clamp(u)**.92)**.75;const held=1-ease(u/.42);j.scale=mix(1.35,1,ease(clamp((u-.8)/.2)))+2.15*up+held*((j.from2??=j.scale)-1.35);this.place(g,j.along,LANE,26+200*up+held*(j.z0-26),Math.sin(u*PI*2)*.07);j.tip=Math.cos(u*PI);
  if(u>=1){j.stage='down';j.v=330;j.t=0;j.scale=1;j.z=0;this.enter('landed',g);this.j=j;this.at_landed();sound('bigLand');g.emit('quake',{power:30});g.beast.puff(1);g.beast.shake=1;this.throwBits(40,g.rs3.x,g.rs3.y,{a:FACING,wide:6.3,v:260,across:70,deep:60,size:9,colors:['#fff','#e8f2f8'],life:1.4,round:true});this.throwBits(22,g.rs3.x,g.rs3.y,{a:FACING,wide:2.4,v:330,across:50,deep:40,size:5,colors:['#ffcf72','#ff9a3c','#fff0a8'],life:.7});}
 }
 // The other way it can go: straight into all of it.
 at_blown(g){
  const c=g.rs3,b=onBridge(c.x,c.y);this.line=null;this.second=null;this.chat=[];g.resetDrivingInputs?.(true);this.bursts=[];this.blasts=[];this.j={stage:'thrown',along:b.along,from:b.along,across:b.across,a:turn(c.a-FACING),z:0,t:0,scale:1,next:.3,n:0,shells:.1};c.speed=0;
  const p=bridgePoint(520,-24);this.blasts.push({x:p.x,y:p.y,age:0,r:150},{x:p.x-50,y:p.y+24,age:-.08,r:120},{x:p.x+54,y:p.y-18,age:-.14,r:120});this.flash=1;g.emit('a2Sound',{kind:'fireworks'});g.emit('a2Sound',{kind:'bridgeBoom'});g.emit('quake',{power:28});
  this.throwBits(44,p.x,p.y,{a:0,wide:6.3,v:420,across:70,deep:60,size:20,colors:['#b9793f','#8a5730','#d8a25e','#6b757c'],life:2.2,up:420});
 }
 on_blown(dt,g,sound,e){
  const j=this.j;if(!j){this.cold=true;this.enter('dash',g);return;}j.t+=dt;const t=j.t;
  while(t>j.next&&j.n<17){const p=bridgePoint(470+(j.n%2?-1:1)*Math.ceil(j.n/2)*46+(Math.random()-.5)*30,(Math.random()-.5)*110);this.blasts.push({x:p.x,y:p.y,age:0,r:70+Math.random()*60});this.flash=Math.max(this.flash,.5);g.emit('quake',{power:14});sound('bridgeBoom',{rate:.72+Math.random()*.5,level:.7+Math.random()*.25});this.throwBits(9,p.x,p.y,{a:Math.random()*6.3,wide:6.3,v:210,across:60,deep:60,size:19,colors:['#6b757c','#8f999f','#4b5359','#a7aeb2'],life:1.6,up:320});j.n++;j.next+=.08+Math.random()*.11;if(j.n===8){BRIDGE_STATE.phase='gone';this.flash=1;sound('bridgeFall');}}
  if(t>j.shells&&t<3){j.shells+=.06+Math.random()*.08;const p=bridgePoint(200+Math.random()*760,-300+Math.random()*600),big=Math.random()<.25;this.bursts.push({x:p.x,y:p.y,t:0,span:1.4+Math.random()*.7,r:(big?180:100)+Math.random()*60,color:COLOURS[Math.floor(Math.random()*8)],two:COLOURS[Math.floor(Math.random()*8)],seed:Math.random()*99,kind:Math.floor(Math.random()*3)});if(Math.random()<.7)sound('firework',{rate:.75+Math.random()*.6,level:.35+Math.random()*.4});}
  // All the way back to dry land, the wrong way round.
  const u=clamp(t/1.9),z=Math.sin(PI*u);j.along=mix(j.from,BRIDGE.length+70,1-(1-u)**1.5);j.scale=1+1.05*z;this.place(g,j.along,mix(j.across,-8,u),150*z,j.a+u*PI*2.35);
  if(u>=1)this.at('down',0,()=>{sound('bigLand');g.emit('quake',{power:24});this.throwBits(26,g.rs3.x,g.rs3.y,{a:FACING+PI,wide:6.3,v:240,across:70,deep:60,size:9,colors:['#fff','#e8f2f8'],life:1.2,round:true});j.down=t;});
  if(j.down!=null&&t>j.down+.75&&!g.incident){const c=g.rs3;g.destroyed={id:'rs3',age:0,pose:{x:c.x,y:c.y,a:c.a}};c.hp=0;g.emit('vehicleExplosion');startIncident(g,'wasted');}
 }
 on_landed(dt,g,sound,e){
  const j=this.j;if(!j){this.enter('strip',g);return;}
  // Down, up a bit, down.
  const total=RAMP.land-RAMP.stop,f=clamp(e/2.4),s=1-(1-f)**2;this.place(g,RAMP.land-total*s,LANE*(1-ease(f)*.1),e<1.1?Math.abs(Math.sin(e*7.4))*13*Math.exp(-e*3.4):0,Math.sin(e*9)*.05*Math.exp(-e*2.2));j.scale=1+j.z*.012;j.squash=Math.exp(-e*7)*Math.cos(e*22);
  for(const t of [.42,.85])this.at('bump'+t,t,()=>{sound('thud',{level:.8,rate:.8});g.emit('quake',{power:9});});this.at('brakes',.5,()=>sound('skidLong',{level:.7}));
  if(e>.6&&e<4&&Math.random()<dt*5){const p=bridgePoint(100+Math.random()*800,-300+Math.random()*600);this.bursts.push({x:p.x,y:p.y,t:0,span:1.7,r:110+Math.random()*70,color:COLOURS[Math.floor(Math.random()*8)],two:'#fff',seed:Math.random()*99,kind:Math.floor(Math.random()*3)});sound('firework',{level:.25,rate:.8+Math.random()*.4});}
  this.at('did',2,()=>this.say(null,T.did,2.4));
  // Meanwhile, at the other end.
  for(const [i,c] of this.edge.entries()){const f=1-(1-clamp((e-3.3-i*.18)/1.5))**2.4,p=bridgePoint(c.to.along+c.lead*(1-f),c.to.across);Object.assign(c,{x:p.x,y:p.y,a:FACING+c.to.a*f,speed:f<1?200*(1-f):0});}
  this.at('edge',3.6,()=>sound('skidLong',{level:.5,rate:1.1}));
  if(e>5.1&&!this.cop){const c=this.edge[0],at={x:c.x+Math.sin(c.a)*30,y:c.y-Math.cos(c.a)*30};this.cop=officer('edge-cop',at,{a:FACING});this.actors=[this.cop];}
  // He takes a good long look at it.
  if(this.cop){this.walk(this.cop,bridgePoint(922,-6),74,dt,FACING);const [near,,far]=this.edge;this.at('damn',6.3,()=>this.say(this.cop,T.damn,1.7));this.at('sir',8.3,()=>this.say(near,T.sir,2.5));this.at('was',11.1,()=>this.say(far,T.was,2.2));this.at('dots',13.6,()=>this.say(this.cop,T.dots,2));}
  if(e>16.7){this.cop=null;this.j=null;g.story.two.pass(LUNCH,g);this.slip('strip',g);this.marks.straight=true;this.begin(g);g.rs3.speed=0;}
 }

 // ---- Home again ----------------------------------------------------------------------------------
 on_strip(dt,g,sound,e){
  const c=g.rs3;this.company.step(g,dt);if(!this.told&&e>7.5){this.told=true;this.say(null,T.strip,2.8);g.emit('save');}
  const w=this.actors[0];if(w)w.a+=turn(Math.atan2(c.y-w.y,c.x-w.x)-w.a)*Math.min(1,dt*(dist(w,c)<700?5:0));
  if(this.told&&g.inCar&&g.car===c&&inBay(c)&&Math.abs(c.speed)<46)this.enter('mechanic',g);
 }
 settleIn(g,dt,e){const c=g.rs3,m=this.marks.from;if(!m)return;const up=Math.abs(turn(m.a-UP))<Math.abs(turn(m.a+UP))?UP:-UP,f=ease(e/.8);Object.assign(c,{x:mix(m.x,FIT_BAY.x,f),y:mix(m.y,FIT_BAY.y,f),a:m.a+turn(up-m.a)*f,speed:0});Object.assign(g.player,{x:c.x,y:c.y,a:c.a});this.company?.ride(g);}
 on_mechanic(dt,g,sound,e){this.settleIn(g,dt,e);const w=this.actors[0],c=g.rs3;if(w)this.walk(w,{x:3984,y:2662},84,dt,Math.atan2(c.y-2662,c.x-3984));if(e>1.35)this.talk(g,'mech','WARD AUTOS');}
 on_fitting(dt,g,sound,e){
  const r=g.repair,w=this.actors[0];if(w)this.walk(w,{x:3930,y:2640},84,dt,0);if(!r){this.peel=1;this.enter('dropoff',g);return;}
  const slow=dt*(r.elapsed>3.3?.62:.86);if(r.elapsed>1.05&&!this.marks.clean){this.marks.clean=true;r.startHP=100;r.visualHP=100;this.mend(g);}if(advanceRepair(g,slow)){g.repair=null;this.peel=1;this.mend(g);g.emit('repairComplete');this.enter('dropoff',g);return;}
  this.peel=ease((r.elapsed-1.3)/2.2);this.lamps=1-this.peel;this.company?.ride(g);
 }
 // One mark on her and it is back to Ward Autos.
 // Somebody else's fault, while she is standing still, does not count.
 careful(g,dt){const v=Math.abs(g.rs3.speed);this.moving=v>26&&g.car===g.rs3&&g.inCar?.5:Math.max(0,(this.moving||0)-dt);if(!this.hurt(g))return true;if(!this.moving){this.mend(g);return true;}this.lose(g,FAILED.hurt,'dropoff');return false;}
 // Job done. He goes back in the way anybody would.
 knockOff(dt,g){const w=this.actors[0];if(!w||w.kit!=='mechanic'||w.visible===false)return;const e=this.state.elapsed,path=(w.path??=WAY_IN.slice());if(e<1.1){w.a+=turn(Math.atan2(g.rs3.y-w.y,g.rs3.x-w.x)-w.a)*Math.min(1,dt*6);return;}if(path.length===1)w.opacity=clamp(dist(w,path[0])/16);if(this.walk(w,path[0],path.length===1?44:98,dt))path.shift();if(!path.length){w.visible=false;g.emit('door',{kind:'shop'});}}
 on_dropoff(dt,g){const c=g.rs3;this.company.step(g,dt);this.knockOff(dt,g);if(this.state.elapsed>.5&&this.once('careful')){g.emit('finaleCareful');g.emit('save');}if(!this.careful(g,dt))return;if(g.inCar&&dist(c,DROP)<105&&Math.abs(c.speed)<46)this.enter('hopout',g);}
 on_hopout(dt,g,sound,e){
  const c=g.rs3,m=this.marks;c.speed*=Math.exp(-dt*6);if(e<.35)return;
  if(!this.her){const s=[1,-1].map(k=>({x:c.x-Math.sin(c.a)*34*k,y:c.y+Math.cos(c.a)*34*k})).sort((a,b)=>dist(a,HER_PATH[0])-dist(b,HER_PATH[0]))[0];this.door2=s;this.her=someone('fin-grandma',c,'stripes',{name:'Grandma',color:'#eceae2',opacity:0});this.actors=[this.her];m.path=HER_PATH.slice();sound('doorShut',{level:.8});}
  const h=this.her,f=clamp((e-.35)/.36);if(f<1){h.x=mix(c.x,this.door2.x,f);h.y=mix(c.y,this.door2.y,f);h.lift=Math.sin(f*PI)*15;h.opacity=clamp(f*2.4);h.a=Math.atan2(this.door2.y-c.y,this.door2.x-c.x);return;}
  h.lift=0;h.opacity=1;if(e<3.6){h.a+=turn(Math.atan2(c.y-h.y,c.x-h.x)-h.a)*Math.min(1,dt*7);this.at('depend',.9,()=>this.say(h,T.depend,2.7));return;}
  this.at('sunday',4.25,()=>this.say(g.family.person('lewis'),T.sunday,2.7));
  if(m.path.length){if(this.walk(h,m.path[0],112,dt))m.path.shift();if(!m.path.length){h.visible=false;g.emit('door',{kind:'shop'});m.gone=e;}}
  if(m.gone&&e-m.gone>.5||e>14)this.enter('homeward',g);
 }
 parkedHome(g){return dist(g.rs3,DRIVEWAY)<96;}
 on_homeward(dt,g,sound){const c=g.rs3,s=this.state.said;this.company.step(g,dt);if(!this.careful(g,dt))return;if(!s.parked&&g.inCar&&g.car===c&&this.parkedHome(g)&&Math.abs(c.speed)<14){s.parked=true;sound('found');g.emit('save');}else if(s.parked&&!this.parkedHome(g))s.parked=false;}
 on_inside(dt,g,sound,e){if(e>3.3)this.enter('next',g);}
 on_next(dt,g,sound,e){const n=spell(e);if(n>(this.marks.typed||0)){this.marks.typed=n;if(NEXT[n-1]!==' ')sound('click',{level:.2,rate:1.35+Math.random()*.3});}if(e>5.7)this.enter('lunch',g);}
 on_lunch(dt,g,sound,e){
  const m=this.marks;if(m.joke==null){if(e>3.1)this.talk(g,'lunch','GRANDMA’S HOUSE');return;}
  // Isaac tells them exactly what happened. Nobody breathes.
  const t=e-m.joke,when=(at,key,fn)=>{if(t>at)this.at(key,0,fn);},[dad,gran]=this.actors;
  when(.6,'blew',()=>this.say(g.family.person('isaac'),T.blew,2.3));
  when(3.1,'bang',()=>{this.trio=[g.player,gran,g.family.person('lewis')];g.emit('grandmaReveal');});
  when(4.75,'phew',()=>{this.trio=null;});when(5.15,'good',()=>this.say(dad,T.good,2.9));if(t>8.4)this.cut('credits');
 }

 // ---- What to do, and with which button ---------------------------------------------------------------
 objective(g){
  const v={story:true,act:2,mission:5,missionTitle:LUNCH,kind:'interact',totalSteps:6},p=this.phase,c=g.rs3,car=o=>g.inCar&&g.car===c?o:{...v,step:o.step,progress:o.progress,kind:'car',title:'Get back into Gertrude'+(this.beast?' 2.0':'')+'.',hint:'She’s hard to miss.',x:c.x,y:c.y};
  if(p==='enter')return {...v,step:1,progress:.02,kind:'car',title:'Get into Gertrude 2.0.',hint:'Quietly.',x:c.x,y:c.y};
  if(p==='topower')return car({...v,step:1,progress:.06,title:'Drive to the power station.',hint:'Over the bridge and along the road.',x:CALL_BY.x,y:CALL_BY.y});
  if(p==='buzz')return {...v,step:2,progress:.14,title:'Press the intercom.',hint:'It’s worth a try.',x:INTERCOM.x+6,y:INTERCOM.y};
  if(p==='stroll')return g.interior==='power-station'?{...v,step:2,progress:.24,title:'Turn the power off.',hint:'Up in the control room.',...LEVER_STAND,room:'power-station'}:{...v,step:2,progress:.18,title:'Stroll in.',hint:'Through the front door this time.',x:POWER_DOOR.x,y:POWER_DOOR.y+34};
  if(p==='riot'){
   const r=this.riot,room={room:'prison'},f={x:1330,y:142},b={x:POOL.x+POOL.w/2,y:POOL.y+POOL.h+30};if(!r)return null;const w={...v,step:3,progress:.32+(r.fed?.08:0)+(r.fouled?.08:0)};
   if(r.holding){const t=r.target(g.player);return {...w,title:'Throw it at somebody.',hint:'Then look innocent.',...(t?{x:t.x,y:t.y}:{x:1390,y:290}),...room};}
   if(r.black==='her')return {...w,title:'Slip the black into somebody else’s pocket.',hint:'The big man watching the game looks ideal.',x:r.mark.x,y:r.mark.y,...room};
   if(r.fight&&!r.fight.over||r.game&&!r.game.over)return {...w,title:'Look innocent.',hint:'It’s all going very well.',x:g.player.x,y:g.player.y,hideWaypoint:true,...room};
   const food=!r.fight&&!r.fed,pool=!r.game&&!r.fouled;if(food&&pool){const near=dist(g.player,f)<dist(g.player,b)?f:b;return {...w,title:'Start a riot.',hint:near===f?'Pick up some food in the canteen. The pool table can wait.':'Ruin the pool game. Then there’s the canteen.',...near,...room};}
   if(food)return {...w,title:'Start a food fight.',hint:'Pick something up at the canteen counter.',...f,...room};
   return {...w,title:'Ruin the pool game.',hint:'They won’t get far without the black.',...b,...room};
  }
  if(p==='chaos')return {...v,step:3,progress:.5,title:'Get out through the front door.',hint:'Nobody is looking.',x:INTERIORS.prison.exit.x,y:INTERIORS.prison.exit.y-26,room:'prison'};
  if(p==='yard'){const n=HIDES[Math.min(HIDES.length-1,this.state.hide+1)],last=this.state.hide>=HIDES.length-1;return {...v,step:4,progress:.54+this.state.hide*.03,title:last?'Get to the laundry cart.':'Stay out of the searchlights.',hint:last?'It looks about the right size.':'Get behind something, and wait for a gap.',...(last?LAUNDRY:{x:n.x,y:n.y})};}
  if(p==='cart')return {...v,step:4,progress:.66,title:'Roll up to the main gates.',hint:'Stop dead when a light is on you.',...TOP};
  if(p==='dash'){const b=onBridge(c.x,c.y),near=dist(c,BEFORE_BRIDGE)<900||b.along<1400;return car({...v,step:5,progress:near?.84:.74,title:near?'Hit the ramp.':'Get to the bridge.',hint:near?'As fast as she’ll go.':'Either road. Don’t stop for anything.',...(near?bridgePoint(RAMP.foot,LANE):BEFORE_BRIDGE)});}
  if(p==='strip'&&this.told)return car({...v,step:6,progress:.9,title:'Drive to Ward Autos.',hint:'Park in the repair bay.',x:FIT_BAY.x,y:FIT_BAY.y});
  if(p==='dropoff')return car({...v,step:6,progress:.94,title:'Take Grandma home.',hint:'Gently. Not a scratch on Gertrude.',...DROP});
  if(p==='homeward'){
   if(!this.state.said.parked)return car({...v,step:6,progress:.96,title:'Park Gertrude on the drive.',hint:'Exactly where she was, in one piece.',...DRIVEWAY});
   return {...v,step:6,progress:.98,title:'Go inside.',hint:'As if nothing happened.',x:FRONT_DOOR.x,y:FRONT_DOOR.y+16};
  }
  return null;
 }
 actionLabel(g){
  const q=g.player,p=this.phase,r=this.riot;if(this.locked)return '';
  if(p==='buzz')return dist(q,INTERCOM)<72?'BUZZ':'';
  if(p==='stroll'&&g.interior==='power-station'&&dist(q,LEVER_STAND)<66)return 'PULL';
  if(p==='riot'&&r){
   if(r.holding)return r.target(q)?'THROW IT':'';if(!r.fight&&!r.fed&&(q.x>1200&&q.y<190))return 'GRAB SOME FOOD';
   if(r.black==='table'&&!r.game&&r.nearTable(q))return 'TAKE THE BLACK';if(r.black==='her'&&r.nearMark(q))return 'SLIP IT IN HIS POCKET';return '';}
  if(p==='chaos')return this.chaosDoor(g)?'RUN FOR IT':'';
  if(p==='yard')return dist(q,LAUNDRY)<50?'HIDE IN THE CART':'';
  return '';
 }
 act(g){
  const l=this.actionLabel(g),r=this.riot,sound=(kind,o)=>g.emit('a2Sound',{kind,...o});if(!l)return this.grandma||this.phase==='buzz';
  if(l==='BUZZ')this.enter('intercom',g);if(l==='PULL')this.enter('lever',g);
  if(l==='GRAB SOME FOOD'){r.grab();sound('splat',{level:.4,rate:1.4});}
  if(l==='THROW IT'){r.throwAt(g.player);sound('whoosh',{level:.8,rate:1.2});}
  if(l==='TAKE THE BLACK'){r.take();sound('click',{level:.8});}
  if(l==='SLIP IT IN HIS POCKET'){r.plant();sound('click',{level:.6,rate:.8});}
  if(l==='RUN FOR IT'){this.state.hide=0;this.hid=null;this.enter('yard',g);sound('doorShut');}
  if(l==='HIDE IN THE CART')this.enter('hopin',g);
  return true;
 }
 drive(){return false;}
 pace(input,v){return this.phase==='cart'?74:v;}
 blocked(x,y,r){
  if(this.phase==='cart'&&LANE_EDGE(x,y)&&r<13)return true;
  if((this.phase==='dash')&&x>8250&&x<8900&&y<1100)for(const b of SPARE)if(boxNear(b,x,y,r))return true;
  return false;
 }
 onEnterInterior(id,g){if(this.phase==='stroll'){this.hosts(true);return;}if(this.phase==='homeward'&&id==='home'){this.company?.gather(g);this.enter('inside',g);return;}this.company?.gather(g);}
 onLeaveInterior(id,g){if(this.phase==='stroll')this.hosts(false);this.company?.gather(g);}
 doorShut(id){if(this.phase==='stroll')return id!=='power-station';return !(this.phase==='homeward'&&id==='home'&&this.state.said.parked);}

 // ---- Where to look ------------------------------------------------------------------------------------
 cameraTarget(g,w,h){
  const p=this.phase,c=g.rs3,e=this.state.elapsed,fit=(x,y)=>clamp(Math.min(w/x,h/y),.42,1.7),tall=w<h;
  if(p==='push')return {x:3152,y:5040,zoom:fit(330,580),lead:0};
  if(p==='start')return {x:c.x,y:c.y-14,zoom:fit(290,300),lead:0};
  if(p==='intercom')return {x:g.player.x-30,y:g.player.y-10,zoom:fit(400,340),lead:0};
  if(p==='yard'||p==='spotted'&&this.hid==='yard')return {x:g.player.x+20,y:g.player.y,zoom:fit(560,560),lead:0};
  if(p==='hopin'){const f=ease((e-.3)/1.1),a=fit(560,560),b=fit(480,600);return {x:mix(g.player.x+20,9592,f),y:mix(g.player.y,g.player.y-90,f),zoom:mix(a,b,f),lead:0};}
  if(p==='cart'||p==='spotted')return {x:9592,y:g.player.y-90,zoom:fit(480,600),lead:0};
  if(['gotya','busted','smash','getin'].includes(p)){
   // In close for the word, back and up for whoever is coming, then in again behind her.
   const near={x:9560,y:6000,zoom:fit(tall?400:480,400)},wide={x:9584,y:5922,zoom:fit(tall?430:560,tall?700:540)},last={x:9572,y:6046,zoom:fit(440,430)},go=(a,b,f)=>({x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),zoom:mix(a.zoom,b.zoom,f),lead:0});
   if(p==='gotya')return go({...near,x:9632,y:6040},near,ease((e-2.2)/1.5));const tight={...near,zoom:near.zoom*1.1};if(p==='busted')return go(near,tight,ease(e/2.7));
   if(p==='getin')return go(last,{x:9588,y:5938,zoom:fit(480,650)},ease(e/1.1));const at=this.marks.at;return at==null||e-at<.7?go(tight,wide,ease(e/1.9)):go(wide,last,ease((e-at-.7)/1.6));
  }
  if(p==='blown')return {x:mix(c.x,bridgePoint(640,0).x,.55),y:c.y-10,zoom:fit(tall?760:1000,tall?900:620),lead:0};
  if(p==='jump'&&this.j){const j=this.j,mid=bridgePoint(420,0),k=j.stage==='up'?0:j.stage==='slow'?ease(j.t/2.2)*.5:j.stage==='still'?.5:mix(.5,0,ease((j.t-4.4)/1.9));return {x:mix(c.x,mid.x,k*.35),y:mix(c.y,mid.y,k*.35)-(j.scale>1?j.z*.18:0),zoom:j.stage==='up'?fit(620,560):mix(fit(620,560),fit(tall?760:1000,tall?1000:620),j.stage==='slow'?ease(j.t/2.2):j.stage==='still'?1:1-ease((j.t-4.8)/1.5)*.8),lead:0};}
  if(p==='landed'){const back=ease((e-3)/.8)*(1-ease((e-15.6)/.8)),at=bridgePoint(tall?965:900,0);return {x:mix(c.x,at.x,back),y:mix(c.y,at.y,back),zoom:mix(fit(620,560),fit(520,460),back),lead:0};}
  if(p==='mechanic'||p==='fitting')return {x:4030,y:2650,zoom:fit(430,400),lead:0};
  if(p==='hopout')return {x:mix(c.x,4820,.45),y:4640,zoom:fit(560,480),lead:0};
  return null;
 }
 roomView(g,w,h){
  const p=this.phase;
  if(p==='call'){const f=ease((this.state.elapsed-6.3)/1.8);return {x:mix(cell.x-26,w<h?1072:1064,f),y:mix(134,w<h?176:166,f),zoom:clamp(Math.min(w/350,h/340),.8,1.7)};}
  if(p==='gotit')return {x:280,y:216,zoom:clamp(Math.min(w/590,h/540),.6,1.4)};
  if(p==='sheetoff')return {x:w<h?470:400,y:w<h?286:272,zoom:clamp(Math.min(w/360,h/420),.8,1.6)};
  if(p==='cells'){const e=this.state.elapsed,f=ease((e-3)/2)*(1-ease((e-10)/1.2)),z=clamp(Math.min(w/420,h/420),.8,1.5),far=clamp(Math.min(w/820,h/700),.5,1.1),zoom=mix(z,far,f);return {x:mix(g.player.x,w<h?900:760,f),y:mix(g.player.y+40,270,f),zoom};}
  if(p==='riot'||p==='chaos'){const zoom=clamp(Math.min(w/520,h/470),.72,1.25);return {x:clamp(g.player.x,w/2/zoom-40,1960-w/2/zoom+40),y:clamp(g.player.y,h/2/zoom-60,1330-h/2/zoom+60),zoom,follow:true};}
  if(p==='lunch')return {x:w<h?400:379,y:326,zoom:clamp(Math.min(w/380,h/400),.8,1.7)};
  return null;
 }
}
