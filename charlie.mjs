// "A Day at the Pod": Gertrude needs serious work, and serious work costs
// serious money. The act's story owns this and hands it every question while it
// is running; when it is over it is thrown away.
import {Errand} from './errand.mjs?v=134';
import {POD_LINES,POD_SAYS,BRIEFING,WELL_DONE} from './charlie-script.mjs?v=129';
import {Derby} from './charlie-derby.mjs?v=144';
import {POD_DAY,BAY,REPAIR_BAY,DOOR,POSTER,ROLLED_OUT,EVENING,LATE,EVENING_SKY,ARRIVE,PARK,HIS_SPOT,LEANING,MEET,CASH_AT,LANE,GRID,LENGTH,DragCar,RivalDriver,DriftScore,DRIFT_START,DRIFT_TARGET,LANE_SHUT,ENTRY,FEE,PRIZE,DriftShow,WATCH,HIS_PIT,TAUNT,ROLL_UP,HANGERS,OUTSIDE} from './charlie-plan.mjs?v=144';
import {BOWL,PAD,TREE,ICECREAM,SHOW} from './pod-plan.mjs?v=142';
import {Crowd} from './pod-crowd.mjs?v=142';
import {bodyShape} from './impact-physics.mjs?v=144';
import {evade} from './pedestrian-hop.mjs?v=144';
import {boxNear} from './larry-plan.mjs?v=144';
const PI=Math.PI,UP=-PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PHASES=['quote','poster','handover','drive','rival','drag','dragwon','drifthim','driftcard','drift','driftdone','lost','derbytalk','derbycard','brief','derby','beaten','cash','arrived','reveal','amaze','paid','passed','tick'];
const FREE=new Set(['drive','drift','derby','cash']);
// Loading part-way through starts that event again, and never the one before it.
const AGAIN={poster:'quote',handover:'quote',dragwon:'drifthim',drift:'driftcard',driftdone:'derbytalk',lost:'drag',derby:'derbycard',brief:'derbycard',beaten:'cash',arrived:'reveal',amaze:'reveal',paid:'reveal',passed:'tick'};
const SCENES={poster:'poster',drag:'drag',driftcard:'podcard',derbycard:'podcard',tick:'tick'};
// Everything that begins behind black.
const OPENS=new Set(['drive','rival','drag','dragwon','drifthim','driftcard','drift','derbytalk','derbycard','brief','derby','beaten','cash','reveal']);
const AT_POD=new Set(['rival','drag','dragwon','drifthim','driftcard','drift','driftdone','lost','derbytalk','derbycard','brief','derby','beaten']);
const HERE=new Set(['quote','poster','handover','reveal','amaze','paid','passed']);
const someone=(id,p,kit,extra={})=>({id,name:'',role:'worker',kit,color:'#5f7f95',trim:'#2f3b46',walk:0,x:p.x,y:p.y,a:p.a||0,...extra});
export class Charlie extends Errand{
 id='charlie';who='charlie';
 constructor(raw=null){
  super();const phase=PHASES.includes(raw?.phase)?raw.phase:'quote';
  let at=AGAIN[phase]||phase;if(phase==='lost')at=raw.back||'drag';
  const b=raw?.best||{},n=v=>Number.isFinite(v)&&v>0?v:null;
  this.state={phase:at,elapsed:0,said:{...(raw?.said||{})},best:{drag:n(b.drag),drift:n(b.drift),derby:n(b.derby)}};
  this.chat=[];this.actors=[];this.vehicles=[];this.line=null;this.marks={};this.clock=0;this.queued=false;
  this.shutter=0;this.drag=null;this.drift=null;this.derby=null;this.van=null;this.his=null;this.beast=0;this.puffs=[];this.back=null;this.result=null;this.lamps=0;this.crowd=new Crowd();this.view=null;this.blasts=[];this.smog=[];this.flash=null;this.show=null;this.calls=[];this.bump=0;
 }
 snapshot(){const s=this.state;return {id:'charlie',phase:s.phase,said:{...s.said},best:{...s.best},...(this.back?{back:this.back}:{})};}
 get mission(){return this.phase==='tick'?0:4;}
 get identity(){return this.phase;}
 get locked(){return !FREE.has(this.phase);}
 get cinematic(){return this.locked;}
 get scene(){const s=SCENES[this.phase];return s||null;}
 get card(){return {drag:'drag',driftcard:'drift',derbycard:'derby'}[this.phase]||null;}
 get seatLocked(){return this.phase==='drift'||this.phase==='derby';}
 get solo(){return this.phase==='derby'||this.phase==='drift';}
 // Gertrude is being worked on, or worn: something else is drawing her.
 get stowed(){return ['reveal','amaze','paid','passed'].includes(this.phase);}
 // Off the wall, out of his hand and into Charlie's pocket.
 get posterDown(){return this.phase==='handover'?this.marks.rip!=null:!['quote','poster'].includes(this.phase);}
 get posterKept(){return this.phase==='handover'?this.marks.gave!=null:this.posterDown;}
 // What he is carrying, and the moment it is handed over.
 get award(){const t=this.state.elapsed-.9;return this.phase==='cash'&&t>=0&&t<2.7?{t,amount:PRIZE}:null;}
 get paying(){return this.phase==='paid';}
 get cash(){
  const p=this.phase,e=this.state.elapsed;if(p==='cash')return e<3.6?null:PRIZE;if(p==='arrived'||p==='reveal'||p==='amaze')return PRIZE;
  if(p==='paid')return PRIZE-FEE*(k=>k*k*(3-2*k))(clamp((e-.7)/2.7));return p==='passed'||p==='tick'?PRIZE-FEE:null;
 }
 get atPod(){return AT_POD.has(this.phase);}
 // The van plays all the way through it, so nothing else does.
 get quiet(){return ['derbycard','brief','derby','beaten'].includes(this.phase)||this.phase==='reveal'&&this.state.elapsed>1.2;}
 get vanOut(){return !!this.van;}
 get fade(){
  const e=this.state.elapsed,p=this.phase,m=this.marks;let f=OPENS.has(p)&&!m.straight?1-clamp((e-.12)/.6):0;
  if(m.cut!=null)f=Math.max(f,clamp((e-m.cut)/.42));
  if(p==='passed')f=clamp((e-6)/.5);
  return p==='tick'?1:f;
 }
 // Down to black, then on to the next thing.
 cut(to){if(this.marks.cut==null){this.marks.cut=this.state.elapsed;this.marks.to=to;}}

 // ---- From one moment to the next --------------------------------------------
 begin(g,loading=false){
  const p=this.phase,two=g.story.two;g.wanted=0;g.cops=[];
  if(this.atPod){two.stage(g,EVENING,EVENING_SKY);this.hold(g,true);this.his??={...HIS_SPOT,model:'supercar',type:'traffic',color:'#f4f5f3',speed:0,hp:100,podfather:true};}
  else{this.hold(g,false);if(g.clock.staged!=null){g.clock.staged=g.clock.stagedSnow=null;if(g.clock.mode==='dynamic')g.clock.minutes=LATE;g.clock.update(0,false);}this.his=null;}
  this.show=null;this.calls=[];this.bump=0;g.player.lift=0;
  if(!['derby','beaten','derbycard','derbytalk','brief'].includes(p))this.pack(g);
  if(HERE.has(p)){this.park(g,p==='quote'||p==='poster'||p==='handover'?{...BAY,a:UP}:null);this.clearBay(g);}
  if(p==='quote'){this.stand(g,{x:3996,y:2676,a:-.1});this.spin=-1.9;this.actors=[someone('pod-mechanic',{x:4070,y:2606},'mechanic')];if(!loading)g.emit('scene');this.inspect(0);}
  if(p==='poster')this.actors=[someone('pod-mechanic',{x:4030,y:2592,a:UP},'mechanic')];
  if(p==='handover'&&!this.actors.length)this.actors=[someone('pod-mechanic',{x:4030,y:2592,a:UP},'mechanic')];
  if(p==='drive'){this.actors=[];if(loading||!g.inCar||g.car!==g.rs3)this.mount(g);g.emit('scene');}
  if(p==='rival'){this.park(g,PARK);this.stand(g,{x:PARK.x+4,y:PARK.y-31,a:UP});this.actors=[this.podfather(LEANING)];g.emit('scene');}
  if(p==='drag'){this.actors=[];this.toGrid(g);this.drag=null;g.emit('scene');}
  if(p==='dragwon'){this.park(g,{...PARK});this.stand(g,{x:PARK.x+44,y:PARK.y+38,a:.3});this.actors=[this.podfather({x:10880,y:5000,a:PI})];g.emit('scene');}
  if(p==='drifthim'){
   this.park(g,WATCH.car);this.stand(g,WATCH.charlie);this.show=new DriftShow();this.flash=null;this.his={...this.show.pose,model:'supercar',type:'traffic',color:'#f4f5f3',speed:0,hp:100,podfather:true};this.actors=[];g.emit('scene');
  }
  if(p==='driftcard'||p==='drift'){this.actors=[this.podfather({x:11064,y:4180,a:0})];Object.assign(this.his,HIS_PIT,{speed:0});if(p==='driftcard'||loading)this.toPad(g);g.emit('scene');}
  if(p==='derbytalk')this.enterVan(g);
  if(p==='derbycard'||p==='derby'){if(p==='derbycard'||!this.derby)this.toBowl(g);this.actors=this.state.said.brief?[this.referee(true)]:[];g.emit('scene');}
  if(p==='brief')this.gather(g);
  if(p==='beaten')this.beatenAt(g);
  if(p==='cash'){this.actors=[someone('pod-fan-1',HANGERS[0],'cap',{color:'#c14a3f'}),someone('pod-fan-2',HANGERS[1],'',{color:'#4f8f96'}),someone('pod-mechanic',OUTSIDE,'mechanic')];this.park(g,CASH_AT);this.mount(g);g.emit('scene');}
  if(p==='arrived'){if(!this.actors.some(a=>a.id==='pod-mechanic'))this.actors=[someone('pod-mechanic',OUTSIDE,'mechanic')];g.rs3.speed=0;this.clearBay(g);}
  if(p==='reveal'){this.shutter=1;this.beast=0;this.lamps=0;this.puffs=[];this.stand(g,{x:3978,y:2670,a:-.3});this.actors=[someone('pod-mechanic',{x:4172,y:2624,a:PI*.85},'mechanic')];this.roll={x:DOOR.x+DOOR.w/2,y:2650,a:UP};g.emit('scene');}
  if(p==='amaze'){this.beast=1;this.lamps=1;this.shutter=1;this.roll={...ROLLED_OUT,a:PI/2};}
  Object.assign(SHOW,{wrecks:!['derbycard','brief','derby','beaten'].includes(p),van:!this.van});
  if(p==='passed')two.pass(POD_DAY,g);
  if(p==='tick'){this.pack(g);this.actors=[];this.stand(g,{x:3978,y:2670,a:0});}
 }
 podfather(p){return someone('podfather',p,'podfather',{color:'#f3f1ea',trim:'#2a2f38'});}
 // What he is racing. In the story, that is always her.
 ride(g){return g.rs3;}
 // The regulars stop what they are doing for as long as this lasts.
 hold(g,on){const pod=g.east?.pod;if(pod)pod.borrow(on);}
 park(g,at){if(!at)return;const c=g.rs3;Object.assign(c,at,{speed:0,hp:100,vx:0,vy:0,panels:undefined,brokenLights:0});g.impacts.clear(c);g.collisionFX.clear(c);if(g.impounded==='rs3')g.impounded=null;}
 // Nobody else's car is left in the way of the doors.
 clearBay(g){let n=0;const near=v=>v.x>3880&&v.x<4240&&v.y>2560&&v.y<2790;for(const v of [...g.vehicles,...g.bikes])if(v!==g.rs3&&!v.temporary&&near(v)){Object.assign(v,{x:4290+n++*64,y:2650,a:UP,speed:0});g.impacts.clear(v);}for(const v of [...g.access.cars])if(near(v)&&!v.mission&&!v.cab)g.access.remove(v);}
 mount(g){g.access.sequence=null;g.interior=null;g.onBike=false;g.inCar=true;g.activeVehicle='rs3';g.access.onFootLoan=false;g.seatVehicle?.(g.rs3);Object.assign(g.player,{x:g.rs3.x,y:g.rs3.y,a:g.rs3.a});g.clearGhost();}
 talk(g,key,role=''){if(this.queued)return;this.queued=true;const lines=POD_LINES[key].map(([who,text])=>[who,role,text,{exact:true}]);lines.at(-1)[3].after='story:a2-pod-'+key;g.emit('extraDialog',{lines});}
 dialogueDone(key,g){
  if(!key.startsWith('pod-'))return false;key=key.slice(4);const e=this.state.elapsed;
  if(key==='quote'&&this.phase==='quote')this.marks.point=e;
  if(key==='rival'&&this.phase==='rival')this.cut('drag');
  if(key==='official'&&this.phase==='derbytalk')this.marks.look=e;
  if(key==='van'&&this.phase==='derbytalk')this.cut('derbycard');
  if(key==='beaten'&&this.phase==='beaten')this.marks.bump=e;
  if(key==='amaze'&&this.phase==='amaze')this.enter('paid',g);
  return true;
 }
 sceneDone(kind,g){
  const p=this.phase;
  if(kind==='tick')g.story.two.questDone(g);
  else if(p==='poster')this.enter('handover',g);
  else if(p==='drag'){if(this.drag?.won>=2)this.enter('dragwon',g);else this.lose(g,'The Podfather won two runs. You can only afford one bad gear change.');}
  else if(p==='driftcard')this.enter('drift',g);
  else if(p==='derbycard')this.enter(this.state.said.brief?'derby':'brief',g);
 }
 lose(g,reason){this.back={drag:'drag',drift:'driftcard'}[this.phase]||this.phase;const pose=this.phase;this.reason=reason;this.state.phase='lost';this.state.elapsed=0;this.marks={from:pose};this.line=null;g.actor.speed=0;g.resetDrivingInputs?.(true);g.emit('save');g.emit('missionFailed',{reason});}
 retry(g){if(this.phase!=='lost')return false;const to=this.back||'drag';this.back=null;this.enter(to,g);return true;}
 // Wasted, or stuck: the same event again, and only that one.
 again(g){
  g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;g.wanted=0;g.cops=[];const p=this.phase;
  if(p==='drift')this.enter('driftcard',g);else if(p==='derby')this.enter('derbycard',g);
  else{const at=p==='cash'?CASH_AT:{...BAY,a:PI/2};this.park(g,at);this.mount(g);g.emit('scene');}
  g.clearGhost();g.emit('save');
 }
 pack(g){
  if(this.derby){for(const v of this.derby.cars){const i=g.access.cars.indexOf(v);if(i>=0)g.access.cars.splice(i,1);g.impacts.clear(v);g.collisionFX.clear(v);}this.derby=null;this.blasts=[];this.smog=[];}
  if(this.van){delete g[this.van.key];if(g.activeVehicle===this.van.key){g.activeVehicle='rs3';g.inCar=false;}this.van=null;}
 }
 end(g){this.pack(g);this.hold(g,false);Object.assign(SHOW,{wrecks:true,van:true});this.his=null;this.actors=[];g.rs3.hp=100;Object.assign(g.rs3,WASH,{speed:0});if(g.clock.staged!=null){g.clock.staged=g.clock.stagedSnow=null;g.clock.update(0,false);}}

 // ---- Ward Autos ----------------------------------------------------------------
 // Slowly round her, looking at things and not liking them.
 inspect(dt){const m=this.actors[0];if(!m||this.phase!=='quote'||this.marks.point!=null)return;const stop=Math.max(.12,Math.sin(this.clock*.9)*.7+.62);this.spin+=dt*.42*stop;const x=BAY.x+Math.cos(this.spin)*46,y=BAY.y+Math.sin(this.spin)*66,d=Math.hypot(x-m.x,y-m.y);m.x=x;m.y=y;m.walk+=d/16;const path=Math.atan2(Math.cos(this.spin)*66,-Math.sin(this.spin)*46),at=Math.atan2(BAY.y-y,BAY.x-x);m.a=path+turn(at-path)*(stop<.5?.9:.35);}
 idle(dt,g){super.idle(dt);if(this.phase==='quote')this.inspect(dt);}

 // The crowd hears about it, and so does everybody else.
 shout(key,where,more){return this.crowd.shout(key,where,this.view,more);}
 voices(g){return [...super.voices(g),...this.calls.filter(c=>c.wait<=0).map(c=>({actor:c.actor,text:c.text,id:'call-'+c.text,exact:true})),...(this.atPod?this.crowd.voices:[])];}

 // ---- One: the strip ---------------------------------------------------------------
 toGrid(g){this.park(g,{x:LANE.me,y:GRID,a:UP});this.mount(g);Object.assign(this.his??={},{x:LANE.him,y:GRID,a:UP,model:'supercar',type:'traffic',color:'#f4f5f3',speed:0,hp:100,podfather:true});}
 startDrag(g){this.drag={run:0,won:0,lost:0,times:[],stage:'ready',t:0};this.nextRun(g);}
 // Who is on the scoreboard, and when the racing is over.
 get sides(){return {me:{name:'GERTRUDE',full:'Gertrude',letter:'G'},him:{name:'THE PODFATHER',short:'PODFATHER',full:'The Podfather',letter:'P'}};}
 get single(){return null;}
 get dragDone(){return this.drag?.won>=2||this.drag?.lost>=2;}
 get dragCard(){return this.state.said.dragCard?null:'drag';}
 racers(d){return {me:new DragCar(1),him:new RivalDriver(d.lost+d.won)};}
 nextRun(g){const d=this.drag;Object.assign(d,{run:d.run+1,stage:'ready',t:0,lights:0,mine:null,his:null,foul:false,said:null,saidAt:0,since:0,wait:3.1+Math.random()*.9,slow:0,...this.racers(d)});this.toGrid(g);const pod=g.east.pod;pod.lights=0;pod.phase='rest';}
 // One tap does everything: away on the green, then up through the box.
 dragTap(g){
  const d=this.drag;if(!d)return null;
  if(d.stage==='ready'){if(d.t<1.5)return null;d.foul=true;d.stage='over';d.t=0;d.verdict='foul';d.lost++;g.east.pod.lights=5;this.shout('foul','strip',{force:true});return 'foul';}
  if(d.stage!=='run'||d.mine!=null)return null;let how;
  if(d.me.off&&!d.me.v){how=d.me.launch(d.since);d.said={perfect:'PERFECT LAUNCH',good:'GOOD LAUNCH',slow:'SLOW AWAY'}[how];if(how!=='good')this.shout(how==='slow'?'slowLaunch':'perfectLaunch','strip');}
  else{how=d.me.shift();if(!how)return null;d.said=(d.me.pedals?{perfect:'PERFECT PUSH',good:'PUSH',early:'TOO EARLY',late:'TOO LATE'}:{perfect:'PERFECT SHIFT',good:'SHIFT',early:'TOO EARLY',late:'TOO LATE'})[how];if(how!=='good')this.shout(how,'strip');}
  d.how=how;d.saidAt=this.clock;return how;
 }
 dragStep(dt,g){
  const d=this.drag,pod=g.east.pod;if(!d)return;d.t+=dt;this.clock+=dt;g.time+=dt;pod.breathe(dt);this.crowd.step(dt,this.view);
  if(d.stage==='ready'){if(d.t>.7&&!d.hello){d.hello=true;this.shout('grid','strip');}
   // A quick spin of the wheels first, both of them.
   if(d.t>.25&&d.t<1.35)for(const x of d.me.pedals?[LANE.him]:[LANE.me,LANE.him])if(Math.random()<dt*30)pod.puff(x+(Math.random()-.5)*34,GRID+38,14,(Math.random()-.5)*50,36+Math.random()*50);d.lights=d.t<1.5?0:Math.min(3,1+Math.floor((d.t-1.5)/.52));pod.phase='stage';pod.lights=d.lights;if(d.t>=d.wait){d.stage='run';d.t=0;d.since=0;d.lights=4;pod.phase='run';pod.t=0;pod.lights=4;pod.cheer=1;this.crowd.roar(.8);}}
  else if(d.stage==='run'){
   d.since+=dt;d.him.step(dt,d.since);const m=d.me,h=d.him.car;m.step(dt);
   for(const [c,k,x] of [[m,'mine',LANE.me],[h,'his',LANE.him]]){if(d[k]==null&&c.s>=LENGTH){d[k]=d.since-(c.s-LENGTH)/Math.max(1,c.v);pod.board[k==='mine'?1:0]={time:d[k],speed:c.v*.24};pod.cheer=1;c.trap=c.v;}if(d[k]!=null)c.brake(dt);if(!c.pedals&&c.v>0&&(c.kick>0&&c.gear===1||d.since<.9&&c===h)&&Math.random()<dt*46)pod.puff(x+(Math.random()-.5)*30,GRID-c.s+36,14,0,50);}
   d.slow=d.mine!=null||d.his!=null?d.slow+dt:0;
   if(d.mine!=null&&d.his!=null||d.slow>(d.mine!=null?2.2:this.patience||5.5)){d.stage='over';d.t=0;const w=d.mine!=null&&(d.his==null||d.mine<d.his);d.verdict=w?'won':'lost';d[w?'won':'lost']++;this.crowd.roar(1);this.shout(w?'runWon':'runLost','strip',{force:true});if(d.mine!=null){d.times.push(d.mine);if(!this.state.best.drag||d.mine<this.state.best.drag)this.state.best.drag=d.mine;}}
  }else if(d.stage==='over'){if(!d.foul){d.me.brake(dt);d.him.car.brake(dt);}}
  const c=this.ride(g);Object.assign(c,{x:LANE.me,y:Math.max(1560,GRID-d.me.s),a:UP,speed:d.me.v});Object.assign(g.player,{x:c.x,y:c.y});Object.assign(this.his,{x:LANE.him,y:Math.max(1560,GRID-d.him.car.s),a:UP,speed:d.him.car.v});
 }

 // ---- Two: the pad ------------------------------------------------------------------
 toPad(g){this.park(g,DRIFT_START);this.mount(g);this.drift=new DriftScore();this.go=3;this.crashes=g.crashes;this.flash=null;}
 drifting(dt,g,sound){
  const d=this.drift,c=this.ride(g),m=(g.onBike?g.bikeMotion:g.motion)||{};if(this.go>0){const was=Math.ceil(this.go);this.go-=dt;c.speed=0;if(Math.ceil(this.go)!==was)sound(this.go>0?'countIn':'countGo');return;}
  this.hit=g.crashes!==this.crashes||g.onBike&&!!m.hit;this.crashes=g.crashes;if(c.hp<40)c.hp=40;if(this.once('driftGo'))this.shout('driftGo','pad');
  for(const what of d.step(dt,c,c.speed,m.slip||0,this.hit)){
   if(what==='up'||what==='link'){sound('multUp',{rate:.8+d.mult*.12});this.shout(what==='link'?'link':'slide','pad');}
   if(what==='bank'){const n=d.last.points,big=n>=1200;sound('banked',{rate:big?1.12:1});this.flash={kind:'bank',text:'+'+n.toLocaleString('en-GB')+' BANKED',at:this.clock};this.crowd.roar(big?1:.55);this.shout(big?'bigBank':'bank','pad');}
   if(what==='lost'){const wide=d.last.why==='off';sound('multLost');this.flash={kind:'lost',text:wide?'OFF THE TRACK':'LOST IT',at:this.clock};this.shout(wide?'off':'clip','pad',{force:d.last.points>400});}
   if(what==='gate')sound('gatePing',{rate:.9+.03*(d.gate%4)});if(what==='lap'){sound('lapDone');this.shout('lap','pad');}
  }
  if(d.pending>900&&d.mult>=3)this.shout('risk','pad');
  if(d.hot&&Math.random()<dt*34)g.east.pod.puff(c.x-Math.cos(c.a)*30,c.y-Math.sin(c.a)*30,14);
  if(d.done)this.driftOver(Math.floor(d.score),g,sound);
 }
 driftOver(n,g,sound){this.state.best.drift=Math.max(this.state.best.drift||0,n);this.result={drift:n};if(n>DRIFT_TARGET){sound('eventWon');this.enter('driftdone',g);}else this.lose(g,n.toLocaleString('en-GB')+' points. The Podfather got '+DRIFT_TARGET.toLocaleString('en-GB')+'.');
 }

 // First he shows how it is done, and what has to be beaten.
 showOff(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,d=this.show,c=this.his,q=g.player,look=(p,x,y,k=6)=>{p.a+=turn(Math.atan2(y-p.y,x-p.x)-p.a)*Math.min(1,dt*k);};
  this.at('say',.8,()=>this.say(c,POD_SAYS.watch,1.9));this.at('him',1.2,()=>this.shout('himGo','pad',{force:true}));
  if(e>1.9){
   for(const what of d.step(dt)){
    if(what==='link'||what==='up')sound('multUp',{rate:.8+d.mult*.12,level:.7});if(what==='link'||what==='up'&&d.mult>2)this.shout('himSlide','pad');
    if(what==='bank'){const n=Math.floor(d.score-(m.was||0));m.was=d.score;if(n>0){sound('banked',{level:.8});this.flash={kind:'bank',text:'+'+n.toLocaleString('en-GB')+' BANKED',at:this.clock};this.crowd.roar(.8);}}
    if(what==='lap')sound('lapDone');if(what==='done'){m.end=e;this.crowd.roar(1);this.shout('himDone','pad',{force:true});}
   }
   Object.assign(c,{x:d.pose.x,y:d.pose.y,a:d.pose.a,speed:d.v});if((d.hot||e<2.5||Math.abs(d.spin)>.2&&d.v>30)&&Math.random()<dt*38)g.east.pod.puff(c.x-Math.cos(c.a)*30,c.y-Math.sin(c.a)*30,14);
  }
  if(m.end==null){look(q,c.x,c.y);return;}
  const t=e-m.end,w=this.actors[0];
  if(t>.7&&!w){const s=dist({x:c.x-Math.sin(c.a)*33,y:c.y+Math.cos(c.a)*33},TAUNT)<dist({x:c.x+Math.sin(c.a)*33,y:c.y-Math.cos(c.a)*33},TAUNT)?1:-1;m.door={x:c.x-Math.sin(c.a)*33*s,y:c.y+Math.cos(c.a)*33*s};this.actors=[this.podfather({x:c.x,y:c.y,a:PI/2})];sound('doorShut',{rate:.94});}
  if(!w)return;const k=clamp((t-.7)/.36);
  if(k<1){w.x=c.x+(m.door.x-c.x)*k;w.y=c.y+(m.door.y-c.y)*k;w.lift=Math.sin(k*PI)*14;}else if(!m.told){w.lift=0;if(this.walk(w,TAUNT,96,dt,Math.atan2(q.y-TAUNT.y,q.x-TAUNT.x))){m.told=e;this.say(w,POD_SAYS.taunt,3);}}
  else look(w,q.x,q.y);
  if(!m.told||e-m.told<3){look(q,w.x,w.y);return;}
  // Right, then.
  const r=g.rs3,door={x:r.x-30,y:r.y+4};if(m.in==null){if(this.walk(q,door,122,dt,0)){m.in=e;}}else{const f=clamp((e-m.in)/.34);q.x=door.x+(r.x-door.x)*f;q.y=door.y+(r.y-door.y)*f;q.a=0;q.lift=Math.sin(f*PI)*15;if(f>=1){this.at('shut',0,()=>{sound('doorShut');this.mount(g);});q.lift=0;this.cut('driftcard');}}
 }

 // ---- Three: the bowl ----------------------------------------------------------------
 enterVan(g){
  this.pack(g);this.park(g,{...ROLL_UP[0],a:0});this.mount(g);
  this.actors=[someone('pod-official',{x:ENTRY.x+6,y:ENTRY.y-74,a:PI/2},'official',{color:'#d9782f'}),someone('pod-ices',{x:ICECREAM.x+72,y:ICECREAM.y-22,a:UP},'ices',{color:'#f3f1ea'})];g.emit('scene');
 }
 toBowl(g){
  this.pack(g);this.park(g,ENTRY);this.derby=new Derby(g.rng||Math.random);this.van=this.derby.van;this.van.name='Ice Cream Van';this.his=null;
  for(const c of this.derby.cars)if(!g.access.cars.includes(c))g.access.cars.push(c);this.board(g);
 }
 referee(aside=false){const t=PI/8;return someone('pod-referee',aside?{x:BOWL.x+Math.cos(t)*(BOWL.rx+34),y:BOWL.y+Math.sin(t)*(BOWL.ry+38),a:t+PI}:{x:BOWL.x,y:BOWL.y,a:PI/2},'referee',{color:'#f6f5f0',trim:'#22262b'});}
 // Everybody on foot in the middle, each of them in front of his own car.
 gather(g){
  this.toBowl(g);const spot=c=>{const t=Math.atan2((c.y-BOWL.y)/BOWL.ry,(c.x-BOWL.x)/BOWL.rx);return {x:BOWL.x+Math.cos(t)*118,y:BOWL.y+Math.sin(t)*112,a:turn(t+PI)};};
  this.actors=[this.referee(),...this.derby.rivals.map((c,i)=>({...(c.podfather?this.podfather(spot(c)):someone('pod-driver-'+i,spot(c),'helmet'+c.color,{color:['#3d4954','#6b3f3a','#4a5a42','#59506b','#2f4c5e','#7a6238'][i%6]})),car:c}))];
  this.stand(g,spot(this.van));this.runs=null;g.emit('scene');
 }
 briefing(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,[ref,...all]=this.actors,q=g.player,him=all.find(p=>p.car?.podfather),tow=all.find(p=>p.car?.towing),face=(p,o,k=7)=>{p.a+=turn(Math.atan2(o.y-p.y,o.x-p.x)-p.a)*Math.min(1,dt*k);};
  this.at('talk',2.9,()=>{for(const [who,text,s] of BRIEFING)this.tell({ref,him,tow}[who],text,s,.28);});
  const on=this.line?.actor;
  if(m.go==null){
   for(const p of all)face(p,p===him&&on===him?q:on&&on!==p?on:ref);face(q,on||ref);face(ref,on&&on!==ref?on:this.line?.text===BRIEFING[3][1]?tow:q,5);
   if(on===him){this.at('ooh',0,()=>{m.said=e;});him.y+=(BOWL.y-84-him.y)*Math.min(1,dt*5);if(e-m.said>.9)this.at('crowd',0,()=>{const near=all.find(p=>p.car.model==='pickup')||all[0];this.calls.push({actor:near,text:'Ooooooh!',wait:0,left:1.5});this.crowd.roar(.9);});}
   if(m.talk&&this.line?.text===BRIEFING.at(-1)[1]){ref.shrug=1.4;this.at('horn',0,()=>{sound('countGo');this.crowd.roar(1);});m.go=e+.45;}
   return;
  }
  const t=e-m.go;if(t<0)return;ref.shrug=Math.max(0,(ref.shrug||0)-dt*2);
  // Every man for his own car.
  this.runs??=[...all.map((p,i)=>({p,car:p.car,wait:.05+i*37%5*.07,v:206+i*29%5*12})),{p:q,car:this.van,wait:.12,v:226,me:true}].map(r=>{const w=bodyShape(r.car).width/2+12,c=r.car,d=[1,-1].map(s=>({x:c.x-Math.sin(c.a)*w*s,y:c.y+Math.cos(c.a)*w*s})).sort((a,b)=>dist(a,r.p)-dist(b,r.p));return {...r,door:d[0]};});
  let left=0;for(const r of this.runs){if(r.in)continue;left++;if(t<r.wait)continue;const p=r.p,c=r.car;if(r.at==null){if(this.walk(p,r.door,r.v,dt))r.at=t;continue;}
   const k=clamp((t-r.at)/.3);p.x=r.door.x+(c.x-r.door.x)*k;p.y=r.door.y+(c.y-r.door.y)*k;p.a=Math.atan2(c.y-r.door.y,c.x-r.door.x);p.lift=Math.sin(k*PI)*17;
   if(k>=1){r.in=true;p.lift=0;p.visible=false;c.driver=true;sound('doorShut',{level:r.me?.9:.4,rate:.86+Math.random()*.3});for(let i=0;i<4;i++)this.smog.push({x:c.x-Math.cos(c.a)*bodyShape(c).length*.5,y:c.y-Math.sin(c.a)*bodyShape(c).length*.5,r:5+Math.random()*4,vx:-Math.cos(c.a)*34+(Math.random()-.5)*26,vy:-Math.sin(c.a)*34-8,life:.8,color:'#9aa1a5'});if(r.me)this.board(g);}}
  // The referee has no car, so he goes over the tyres.
  const home=this.referee(true),edge={x:home.x-Math.cos(home.a+PI)*58,y:home.y-Math.sin(home.a+PI)*58};if(t<1);else if(m.over==null){if(this.walk(ref,edge,262,dt))m.over=e;}else{const k=clamp((e-m.over)/.42);ref.x=edge.x+(home.x-edge.x)*k;ref.y=edge.y+(home.y-edge.y)*k;ref.lift=Math.sin(k*PI)*24;if(k>=1){ref.a=home.a;ref.lift=0;m.clear=true;}}
  if(!left&&m.clear){m.ready??=e;if(e-m.ready>.3){this.state.said.brief=true;this.actors=[ref];this.slip('derby',g);this.marks.straight=true;}}
 }
 // Into the ice cream van.
 board(g){
  const v=this.van;g.player.lift=0;g.access.sequence=null;g.access.lastOwned='rs3';g.interior=null;g.onBike=false;g[v.key]=v;g.access.onFootLoan=false;g.seatVehicle(v);Object.assign(g.player,{x:v.x,y:v.y,a:v.a});g.clearGhost();
 }
 drive(dt,input,g){
  if(this.phase!=='derby'||!this.derby||g.actor!==this.van)return false;const d=this.derby,sound=(kind,o)=>g.emit('a2Sound',{kind,...o});
  if(d.over)return true;const was=Math.ceil(d.wait/.8);d.step(dt,input);if(d.wait>0&&Math.ceil(d.wait/.8)!==was)sound('countIn');
  Object.assign(g.player,{x:this.van.x,y:this.van.y,a:this.van.a});
  for(const e of d.events){
   if(e.type==='go'){sound('countGo');this.crowd.roar(1);this.shout('derbyGo','bowl');}
   if(e.type==='hit'){g.collisionFX.contact(g,e.a,e.b,e.contact);if(e.mine)g.emit('crash',{severity:clamp(e.force/330,.12,.9),vehicleContact:true});sound('derbyHit',{level:(e.mine?1:.35)*clamp(e.force/220,.35,1.1),rate:.82+Math.random()*.36});}
   if(e.type==='wall'&&dist(e.car,this.van)<700)sound('tyreWall',{level:e.car.me?.9:.3});
   if(e.type==='mine'&&e.force>150&&e.zone!=='front'){this.crowd.roar(.7);this.shout('hit','bowl');}
   if(e.type==='loose'){sound('rattle',{rate:.8});this.crowd.roar(.8);this.shout('caravan','bowl',{force:true});}
   if(e.type==='out'&&!e.car.me){sound('engineOut');if(this.actors[0])this.actors[0].shrug=1.3;this.blasts.push({age:0,pose:{x:e.car.x,y:e.car.y,a:e.car.a}});this.crowd.roar(1);this.shout('boom','bowl',{force:true});if(d.left===1)this.lastOne=this.clock+2.4;g.emit('derbyOut',{left:d.left,near:clamp(1.25-dist(e.car,this.van)/900,.35,1)});}
  }
  const hp=this.van.hp;if(hp<(this.hpWas??100)-7)this.shout('ouch','bowl');this.hpWas=hp;if(hp<32&&hp>0)this.shout('low','bowl');if(this.lastOne&&this.clock>this.lastOne){this.lastOne=0;if(!d.over)this.shout('last','bowl',{force:true});}
  if(d.over==='won'){this.crowd.roar(1);this.lastOne=0;this.state.best.derby=Math.min(this.state.best.derby||1e9,d.time);this.marks.won=this.state.elapsed;}
  return true;
 }
 beatenAt(g){
  // Straight out of the last crash: everything stays exactly where it stopped.
  if(!this.derby)this.toBowl(g);const d=this.derby,v=this.van,h=d.him;for(const c of d.cars){c.speed=c.kx=c.ky=c.spin=0;if(c!==v)c.hp=0;}v.hp=Math.max(v.hp,14);
  const m=this.middle(d,v,h);this.meetAt=m.at;this.doors=m;const face=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  this.actors=[{...this.podfather({x:h.x,y:h.y,a:face(h,m.his)}),visible:false},this.referee(true)];this.stand(g,{x:v.x,y:v.y,a:face(v,m.mine)});g.emit('scene');
 }
 // Somewhere between the two of them with nothing smoking on it, that both can walk to.
 middle(d,v,h){
  const gap=(c,x,y)=>{const s=bodyShape(c),dx=x-c.x,dy=y-c.y,u=Math.abs(dx*Math.cos(c.a)+dy*Math.sin(c.a))-s.length/2,w=Math.abs(dy*Math.cos(c.a)-dx*Math.sin(c.a))-s.width/2;return u<0&&w<0?Math.max(u,w):Math.hypot(Math.max(0,u),Math.max(0,w));};
  const free=(p,r)=>((p.x-BOWL.x)/(BOWL.rx-34))**2+((p.y-BOWL.y)/(BOWL.ry-34))**2<1&&d.cars.every(c=>gap(c,p.x,p.y)>r),clear=(a,b)=>{const n=Math.ceil(dist(a,b)/9);for(let i=0;i<=n;i++)if(!free({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n},8))return false;return true;};
  const doors=c=>[1,-1].map(s=>{const w=bodyShape(c).width/2+13;return {x:c.x-Math.sin(c.a)*w*s,y:c.y+Math.cos(c.a)*w*s};}),mid={x:(v.x+h.x)/2,y:(v.y+h.y)/2};let best=null;
  for(let r=0;r<360;r+=22)for(let k=0;k<(r?14:1);k++){const at={x:mid.x+Math.cos(k*PI/7)*r,y:mid.y+Math.sin(k*PI/7)*r};if(!free(at,38))continue;
   for(const mine of doors(v))for(const his of doors(h)){const way=his.x>=mine.x?1:-1,a={x:at.x-23*way,y:at.y},b={x:at.x+23*way,y:at.y};if(!clear(mine,a)||!clear(his,b))continue;const score=dist(mine,a)+dist(his,b)+Math.abs(dist(mine,a)-dist(his,b))*.4;if(!best||score<best.score)best={at,mine,his,a,b,score};}}
  if(best)return best;const mine=doors(v)[0],his=doors(h)[0],way=his.x>=mine.x?1:-1;return {at:mid,mine,his,a:{x:mid.x-23*way,y:mid.y},b:{x:mid.x+23*way,y:mid.y}};
 }
 // Both of them out, and into the middle of it.
 shake(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,q=g.player,w=this.actors[0],D=this.doors,h=this.derby.him,v=this.van;
  if(e<6&&Math.random()<dt*8)this.smog.push({x:w.x+(Math.random()-.5)*10,y:w.y-8-(w.lift||0),r:4+Math.random()*3,vx:(Math.random()-.5)*10,vy:-22-Math.random()*14,life:.7,color:'#4a4d52'});
  const out=(p,car,to,at)=>{if(e<at)return false;const k=clamp((e-at)/.36);if(k<1||!p.out){p.x=car.x+(to.x-car.x)*k;p.y=car.y+(to.y-car.y)*k;p.a=Math.atan2(to.y-car.y,to.x-car.x);p.lift=Math.sin(k*PI)*16;p.out=k>=1;return false;}p.lift=0;return true;};
  this.at('door1',.95,()=>{w.visible=true;sound('doorShut',{rate:.9});});this.at('door2',1.35,()=>sound('doorShut',{level:.8}));
  const face=D.b.x>D.a.x?0:PI,his=out(w,h,D.his,.95)&&this.walk(w,D.b,92,dt,face+PI),mine=out(q,v,D.mine,1.35)&&this.walk(q,D.a,96,dt,face);
  if(e<1.35)Object.assign(q,{out:false});
  if(his&&mine||e>9){m.met??=e;if(e-m.met>1.15)this.talk(g,'beaten','SANTA POD');}
  if(m.bump!=null){const t=e-m.bump;this.bump=clamp(Math.sin(clamp(t/.75)*PI)*1.5);this.at('knock',m.bump+.3,()=>{sound('clank',{level:.35,rate:1.9});this.crowd.roar(1);this.shout('derbyWon','bowl',{force:true});});if(t>1.7)this.cut('cash');}
 }


 // ---- Objectives and buttons -----------------------------------------------------------
 objective(g){
  const m={story:true,act:0,mission:4,missionTitle:POD_DAY,totalSteps:5,kind:'interact'},p=this.phase,riding=g.inCar&&g.car===g.rs3,car={kind:'car',title:'Get into Gertrude.',hint:'She’s the one doing the work.',x:g.rs3.x,y:g.rs3.y};
  if(p==='drive')return {...m,step:1,progress:.1,title:'Drive to Santa Pod.',hint:'Over the bridge, then follow the road south.',...ARRIVE,...(riding?{}:car)};
  if(p==='drift')return {...m,step:3,progress:.45,title:'Beat The Podfather’s '+DRIFT_TARGET.toLocaleString('en-GB')+'.',hint:'Slide to earn. Straighten up to bank it.',x:g.rs3.x,y:g.rs3.y,hideWaypoint:true};
  if(p==='derby')return {...m,step:4,progress:.65,title:'Be the last car moving.',hint:'Hit them from behind.',x:g.actor.x,y:g.actor.y,hideWaypoint:true};
  if(p==='cash')return {...m,step:5,progress:.85,title:'Take the money to Ward Autos.',hint:'Back over the bridge. The mechanic’s waiting.',...BAY,...(riding?{}:car)};
  if(p==='passed'||p==='tick')return null;
  return {...m,step:1,progress:.05,title:POD_DAY,hint:'',x:g.actor.x,y:g.actor.y,hideWaypoint:true};
 }
 actionLabel(){return '';}
 act(){return false;}
 blocked(x,y,r){
  if(!this.atPod)return false;
  if(this.phase==='drift'&&(boxNear(LANE_SHUT,x,y,r)||boxNear({...HIS_PIT,w:86,h:42},x,y,r)))return true;
  return false;
 }
 onEnterInterior(){}
 onLeaveInterior(){}
 doorShut(){return false;}

 // ---- What the camera looks at -------------------------------------------------------------
 cameraTarget(g,w,h){const t=this.aim(g,w,h);if(t)this.view={x:t.x,y:t.y,zoom:t.zoom,w,h};return t;}
 aim(g,w,h){
  const p=this.phase,tall=w<h,e=this.state.elapsed;
  if(p==='quote'||p==='poster'||p==='handover')return {x:4056,y:2650+(tall?26:14),zoom:clamp(Math.min(w/330,h/300),.8,1.75),lead:0};
  if(p==='rival'){return {x:10858,y:4996+(tall?30:18),zoom:clamp(Math.min(w/400,h/330),.7,1.6),lead:0};}
  if(p==='dragwon')return {x:10850,y:4998+(tall?24:14),zoom:clamp(Math.min(w/400,h/330),.7,1.6),lead:0};
  if(p==='drag'||p==='lost'&&this.marks.from==='drag'){const zoom=clamp(Math.min(w/360,h/430),.62,1.35),c=this.ride(g),v=c.speed||0,gap=clamp((this.his?.y??c.y)-c.y,-150,150);return {x:(LANE.me+LANE.him)/2,y:c.y-v*.2+gap*.4-(tall?-20:h*.06/zoom)-(v>5?34:14),zoom,lead:0};}
  if(p==='drifthim'){const s=this.show,c=this.his,f=this.marks.end!=null?ease((e-this.marks.end)/1.1):0,z=clamp(Math.min(w/820,h/600),.5,1),near=clamp(Math.min(w/420,h/330),.7,1.45),q={x:c.x+Math.cos(c.a)*Math.min(80,s.v*.24),y:c.y+Math.sin(c.a)*Math.min(80,s.v*.24)};return {x:q.x+(11226-q.x)*f,y:q.y+((tall?4420:4374)-q.y)*f,zoom:z+(near-z)*f,lead:0};}
  if(p==='driftcard')return {x:PAD.x+PAD.w/2,y:PAD.y+PAD.h/2,zoom:clamp(Math.min(w/900,h/900),.4,.9),lead:0};
  if(p==='drift'){const c=this.ride(g),zoom=clamp(Math.min(w/820,h/600),.5,1);return {x:c.x+Math.cos(c.a)*Math.min(90,Math.abs(c.speed)*.28),y:c.y+Math.sin(c.a)*Math.min(90,Math.abs(c.speed)*.28),zoom,lead:0};}
  if(p==='driftdone')return {x:g.rs3.x,y:g.rs3.y,zoom:clamp(Math.min(w/620,h/480),.55,1.2),lead:0};
  if(p==='derbytalk'){const f=this.marks.look!=null?ease((e-this.marks.look-.4)/1.2):0,s=1-ease((e-.6)/1.9);return {x:ENTRY.x+16-s*46+f*56,y:ENTRY.y-26+f*70+(tall?26:0),zoom:clamp(Math.min(w/400,h/330),.7,1.5),lead:0};}
  if(p==='brief'){const f=this.marks.go!=null?ease((e-this.marks.go-.2)/1.3):0,a=clamp(Math.min(w/370,h/380),.62,1.35),b=clamp(Math.min(w/640,h/560),.52,1.05);const s=1-ease((e-1.5)/1.5);return {x:BOWL.x,y:BOWL.y-(tall?-14:16)-s*(tall?340:364)+f*150,zoom:a+(b-a)*f+s*.16,lead:0};}
  if(p==='derbycard')return {x:BOWL.x,y:BOWL.y,zoom:clamp(Math.min(w/660,h/1100),.42,.8),lead:0};
  if(p==='derby'){const v=this.van||BOWL,zoom=clamp(Math.min(w/640,h/560),.52,1.05);return {x:BOWL.x+(v.x-BOWL.x)*(w/zoom>640?.35:.8),y:v.y+clamp((v.speed||0)*Math.sin(v.a)*.2,-40,40),zoom,lead:0};}
  if(p==='beaten'){const q=this.actors[0]||BOWL;const at=this.meetAt||q;return {x:at.x,y:at.y+(tall?20:16),zoom:clamp(Math.min(w/460,h/360),.7,1.5),lead:0};}
  if(['arrived','reveal','amaze','paid','passed'].includes(p)){const f=p==='arrived'?0:p==='reveal'?ease((e-9.4)/2.6):1;return {x:4080,y:(p==='arrived'?2636:2596)+f*30+(tall?26:12),zoom:clamp(Math.min(w/330,h/300),.8,1.7)*(1+(1-f)*.06),lead:0};}
  return null;
 }
 roomView(){return null;}

 // ---- Every frame -----------------------------------------------------------------------------
 step(dt,g){
  const s=this.state,p=s.phase,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o});s.elapsed+=dt;this.clock+=dt;const e=s.elapsed,m=this.marks;if(this.locked)g.time+=dt;
  this.speak(dt);for(const c of this.calls)if(c.wait>0)c.wait-=dt;else c.left-=dt;this.calls=this.calls.filter(c=>c.left>0);
  if(m.cut!=null&&e-m.cut>.5){this.enter(m.to,g);return;}
  if(this.atPod){if(this.locked)g.east.pod.breathe(dt);this.crowd.step(dt,this.view);this.smoulder(dt);}
  if(p==='quote'){
   this.inspect(dt);const q=g.player,w=this.actors[0];if(m.point==null)q.a+=turn(Math.atan2(w.y-q.y,w.x-q.x)-q.a)*Math.min(1,dt*3);
   if(m.point==null&&e>2.4)this.talk(g,'quote','WARD AUTOS');
   if(m.point!=null){w.way??=(w.x>BAY.x?w.y>BAY.y?[{x:4120,y:2726},{x:4022,y:2730},{x:4014,y:2620}]:[{x:4060,y:2598}]:[{x:4018,y:2620}]).concat([{x:4030,y:2594}]);
    if(w.way.length){if(this.walk(w,w.way[0],96,dt))w.way.shift();}else{w.a+=turn(UP-w.a)*Math.min(1,dt*8);m.there??=e;}q.a+=turn(Math.atan2(w.y-q.y,w.x-q.x)-q.a)*Math.min(1,dt*5);if(m.there!=null&&e-m.there>.7)this.enter('poster',g);}
  }
  else if(p==='handover')this.handOver(dt,g,sound);
  else if(p==='drive'){if(g.inCar&&g.car===g.rs3&&dist(g.rs3,ARRIVE)<120&&Math.abs(g.rs3.speed)<70)this.cut('rival');}
  else if(p==='rival'){const q=g.player,w=this.actors[0];const there=e>.8&&this.walk(q,MEET,88,dt,Math.atan2(w.y-MEET.y,w.x-MEET.x));if(there){this.at('look',0,()=>{m.saw=e;});w.a+=turn(Math.atan2(q.y-w.y,q.x-w.x)-w.a)*Math.min(1,dt*4);if(e-m.saw>.6)this.talk(g,'rival','SANTA POD');}}
  else if(p==='dragwon'){const w=this.actors[0];this.at('say',.9,()=>this.say(w,POD_SAYS.drag,2.4));if(e>3.6)this.cut('drifthim');}
  else if(p==='drifthim')this.showOff(dt,g,sound);
  else if(p==='brief')this.briefing(dt,g,sound);
  else if(p==='arrived')this.surprise(dt,g);
  else if(p==='drift')this.drifting(dt,g,sound);
  else if(p==='driftdone'){const c=g.rs3;c.speed*=Math.exp(-dt*2.4);if(!g.isBlocked(c.x+Math.cos(c.a)*c.speed*dt,c.y+Math.sin(c.a)*c.speed*dt,23)){c.x+=Math.cos(c.a)*c.speed*dt;c.y+=Math.sin(c.a)*c.speed*dt;}else c.speed=0;const w=this.actors[0];Object.assign(g.player,{x:c.x,y:c.y});if(e>.5&&!m.by&&this.walk(w,{x:c.x-(c.x<11200?56:64),y:c.y+16},150,dt,0))m.by=e;w.lift=w.x>11080&&w.x<11122?Math.sin((w.x-11080)/42*PI)*15:0;if(m.by){w.a+=turn(Math.atan2(c.y-w.y,c.x-w.x)-w.a)*Math.min(1,dt*8);this.at('say',m.by+.2,()=>this.say(w,POD_SAYS.drift,2.4));}if(e>(m.by||9)+2.9)this.cut('derbytalk');}
  else if(p==='derbytalk')this.shrug(dt,g,sound);
  else if(p==='derby'){for(const r of this.actors)if(r.shrug)r.shrug=Math.max(0,r.shrug-dt*.8);if(m.won!=null){for(const c of this.derby.cars){c.speed*=Math.exp(-3*dt);c.kx=c.ky=0;}if(e-m.won>2)this.cut('beaten');}}
  else if(p==='beaten')this.shake(dt,g,sound);
  else if(p==='cash'){this.hangers(dt,g);this.at('money',.9,()=>sound('cashIn'));this.at('pocket',3.5,()=>sound('cashLand'));if(charlieHere(g))this.enter('arrived',g);}
  else if(p==='reveal')this.reveal(dt,g,sound);
  else if(p==='amaze'){this.smoke(dt);if(e>.9)this.talk(g,'amaze','WARD AUTOS');}
  else if(p==='paid'){
   this.smoke(dt);const n=Math.floor((PRIZE-this.cash)/280);if(n!==(m.n||0)){m.n=n;sound('cashTick',{rate:1.25-.35*n/35});}
   this.at('done',3.45,()=>sound('cashLand',{rate:.8}));if(e>4.5)this.enter('passed',g);
  }
  else if(p==='passed'){this.smoke(dt);if(e>6.6)this.enter('tick',g);}
 }
 // Still talking about it when he drives off with the money.
 hangers(dt,g){
  const e=this.state.elapsed,m=this.marks,c=g.rs3,on=this.actors,open=(x,y)=>!g.isBlocked(x,y,8);
  for(const p of on){if(evade(g,p,dt,open))continue;p.lift=0;if(p.a!==undefined&&dist(p,g.actor)<520)p.a+=turn(Math.atan2(g.actor.y-p.y,g.actor.x-p.x)-p.a)*Math.min(1,dt*5);if(p.shrug)p.shrug=Math.max(0,p.shrug-dt*.55);}
  if(e>3.5&&!m.cheer&&(g.inCar&&Math.abs(c.speed)>14||!g.inCar||e>9)){m.cheer=e;const [a,b]=on;a.shrug=1.5;this.calls.push({actor:a,text:WELL_DONE[0],wait:0,left:1.65},{actor:b,text:WELL_DONE[1],wait:1.7,left:2.6});}
  if(m.cheer&&e-m.cheer>1.7&&!m.both){m.both=true;on[1].shrug=1.5;}
 }
 // "Wait, you actually won the thing?"
 surprise(dt,g){
  const e=this.state.elapsed,w=this.actors.find(a=>a.id==='pod-mechanic'),c=g.rs3;w.hop=null;w.lift=0;g.rs3.speed=0;const to={x:c.x+58,y:c.y-26};
  if(e<.35||this.walk(w,to,104,dt,Math.atan2(c.y-to.y,c.x-to.x)))w.a+=turn(Math.atan2(c.y-w.y,c.x-w.x)-w.a)*Math.min(1,dt*7);
  this.at('wait',.55,()=>{this.say(w,POD_SAYS.won,2.8);w.shrug=1.5;});if(w.shrug)w.shrug=Math.max(0,w.shrug-dt*.7);if(e>3.7)this.cut('reveal');
 }
 // Straight off the wall. "Maybe you should try this."
 handOver(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,w=this.actors[0],q=g.player;q.a+=turn(Math.atan2(w.y-q.y,w.x-q.x)-q.a)*Math.min(1,dt*5);
  if(m.rip==null){w.a+=turn(UP-w.a)*Math.min(1,dt*8);w.tug=e>.35?Math.sin(e*34)*1.6:0;if(e>.75){m.rip=e;w.tug=0;w.holding=1;sound('posterRip');for(let i=0;i<5;i++)this.puffs.push({x:4029+(Math.random()-.5)*22,y:2566+Math.random()*10,r:2+Math.random()*2,vx:(Math.random()-.5)*34,vy:14+Math.random()*24,life:.8});}return;}
  this.smoke(dt);if(e-m.rip<.45)return;
  if(m.gave==null){if(this.walk(w,{x:q.x+16,y:q.y-29},92,dt,Math.atan2(q.y-w.y,q.x-w.x))){m.by??=e;w.reach=ease((e-m.by-.15)/.35);if(e-m.by>.75){m.gave=e;w.holding=0;w.reach=0;g.emit('missionItem',{id:'pod-poster',name:'Winter Showdown poster',story:false,typeLabel:'FROM THE MECHANIC'});g.emit('pickup');}}return;}
  this.at('try',m.gave+.3,()=>this.say(w,'Maybe you should try this.',2.6));if(e-m.gave>3.2)this.cut('drive');
 }
 // Anything in a bad way smokes. Anything in a very bad way is on fire.
 smoulder(dt){
  for(const b of this.blasts)b.age+=dt;this.blasts=this.blasts.filter(b=>b.age<1.2);const d=this.derby;
  if(d)for(const c of d.cars){if(c.trailer||c.hp>=52)continue;const dead=c.hp<=0,gone=dead?d.time-(c.deadAt??-99):0,rate=dead?(gone<7?16:5):6+(52-c.hp)*.42;if(Math.random()>dt*rate||this.smog.length>130)continue;
   const n=bodyShape(c).length*(c.model==='van'||c.model==='boxvan'||c.model==='icecream'?.4:.33),dark=dead||c.hp<27;this.smog.push({x:c.x+Math.cos(c.a)*n+(Math.random()-.5)*12,y:c.y+Math.sin(c.a)*n+(Math.random()-.5)*12,r:5+Math.random()*4+(dark?2:0),vx:Math.cos(c.a)*c.speed*.22+(Math.random()-.4)*26,vy:Math.sin(c.a)*c.speed*.22-14-Math.random()*22,life:1,color:dark?(Math.random()<.6?'#24272c':'#3b3f45'):(Math.random()<.5?'#b9bec2':'#8d9398')});}
  for(const p of this.smog){p.life-=dt*.62;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*.9;p.r+=dt*15;}this.smog=this.smog.filter(p=>p.life>0);
 }
 // "Got anything else?" He looks round. There is one thing.
 shrug(dt,g,sound){
  const m=this.marks,q=g.player,[o,ice]=this.actors,c=g.rs3;
  // Round the end of the food stalls, up to the cones, and out to ask.
  if(m.out==null){
   const e=this.state.elapsed,f=ease((e-.5)/2),[A,B,C]=ROLL_UP,u=1-f,x=u*u*A.x+2*u*f*B.x+f*f*C.x,y=u*u*A.y+2*u*f*B.y+f*f*C.y,tx=u*(B.x-A.x)+f*(C.x-B.x),ty=u*(B.y-A.y)+f*(C.y-B.y);Object.assign(c,{x,y,a:f>=1?ENTRY.a:Math.atan2(ty,tx),speed:0});Object.assign(q,{x,y,a:c.a});
   this.at('ask',2.2,()=>this.say(c,POD_SAYS.entrance,2.5));if(e>4.8){m.out=e;this.stand(g,{x:c.x,y:c.y,a:0});sound('doorShut');}return;
  }
  const e=this.state.elapsed-m.out;if(e<.36){const k=e/.36;q.x=c.x+31*k;q.y=c.y-4*k;q.a=0;q.lift=Math.sin(k*PI)*14;return;}
  q.lift=0;if(!m.stood){m.stood=true;Object.assign(q,{x:c.x+31,y:c.y-4});}if(!m.by0&&this.walk(q,{x:ENTRY.x+38,y:ENTRY.y-26},84,dt,-2))m.by0=true;
  if(m.look==null){if(m.by0){q.a+=turn(Math.atan2(o.y-q.y,o.x-q.x)-q.a)*Math.min(1,dt*6);if(e>1.2)this.talk(g,'official','SANTA POD');}return;}
  const t=this.state.elapsed-m.look,at=(a,k=6)=>{q.a+=turn(a-q.a)*Math.min(1,dt*k);};
  if(t<.7)at(PI*.75);else if(t<1.3)at(PI*1.3);else at(Math.atan2(ice.y-q.y,ice.x-q.x),5);
  if(t>1.4)this.at('chime',0,()=>sound('vanChime'));
  if(t>1.9){const there=this.walk(q,{x:ice.x-36,y:ice.y-14},112,dt,Math.atan2(ice.y-q.y,ice.x-q.x));o.a+=turn(Math.atan2(q.y-o.y,q.x-o.x)-o.a)*Math.min(1,dt*3);if(there){m.by??=t;ice.a+=turn(Math.atan2(q.y-ice.y,q.x-ice.x)-ice.a)*Math.min(1,dt*6);const k=t-m.by;ice.shrug=clamp(Math.sin(clamp((k-.35)/.9)*PI)*1.4);if(k>1.3)this.queued=!!m.asked,m.asked=true,this.talk(g,'van','SANTA POD');}}
 }
 // Shutter down. Sparks, drills, a clang, and then nothing at all.
 reveal(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,r=this.roll;
  if(e<9){const f=ease((e-.7)/1.5);r.y=2650-f*150;}
  this.at('close',2.3,()=>sound('shutterDown'));if(e<9.4)this.shutter=1-ease((e-2.3)/1.05);
  this.sparks=e>3.7&&e<7.6?Math.max(0,Math.sin(e*7.3)+Math.sin(e*17.1)*.7+Math.sin(e*41)*.6):0;
  for(const [k,at,kind,o] of [['d1',3.6,'drill',{}],['s1',4.1,'sparks',{}],['d2',4.9,'drill',{rate:1.22}],['s2',5.6,'sparks',{rate:.9}],['d3',6.2,'drill',{rate:.86}],['h1',5.3,'clank',{}],['h2',6.9,'clank',{}],['bang',7.7,'bigClang',{}],['up',9.5,'shutterUp',{}]])this.at(k,at,()=>sound(kind,o));
  if(e>9.5){this.shutter=ease((e-9.5)/1.7);if(e<11.6&&Math.random()<dt*42)this.puff(DOOR.x+8+Math.random()*(DOOR.w-16),DOOR.y+DOOR.h-4+Math.random()*8);}
  if(e>9){this.beast=1;}
  this.at('fire',10.5,()=>sound('beastStart'));
  if(e>11){const f=ease((e-11)/2.1);r.a=PI/2;r.y=2486+(ROLLED_OUT.y-2486)*f;}else if(e>9){r.y=2486;r.a=PI/2;}
  this.at('lamps',13.3,()=>{sound('floodlights');this.lampsAt=e;});this.lamps=m.lamps?clamp((e-13.3)/.12)*(e<13.62&&e>13.46?.35:1):0;
  this.smoke(dt);
  this.at('splash',14.6,()=>g.emit('beastUnlocked'));if(e>15)this.enter('amaze',g);
 }
 puff(x,y){if(this.puffs.length<70)this.puffs.push({x,y,r:9+Math.random()*9,vx:(Math.random()-.5)*46,vy:26+Math.random()*50,life:1});}
 smoke(dt){for(const p of this.puffs){p.life-=dt*.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt;p.vy*=1-dt*1.2;p.r+=dt*20;}this.puffs=this.puffs.filter(p=>p.life>0);}
}
// Where she always stands, so she is there when the sheet comes off.
const WASH={x:3160,y:5020,a:PI/2};
const inBay=(g,e)=>{const c=g.rs3;return g.inCar&&g.car===c&&c.x>REPAIR_BAY.x+e&&c.x<REPAIR_BAY.x+REPAIR_BAY.w-e&&c.y>REPAIR_BAY.y+e&&c.y<REPAIR_BAY.y+REPAIR_BAY.h-e&&Math.abs(c.speed)<30&&!g.repair&&!g.destroyed;};
const charlieHere=g=>inBay(g,6);
export const charlieReady=g=>g.family.active==='charlie'&&!g.family.arriving&&!g.wanted&&!g.arrested&&!g.incident&&!g.interior&&!g.circuit.active&&!g.custody.active&&!g.adventure.busy&&!g.access.sequence&&inBay(g,8);
export {POD_DAY,BAY as POD_QUOTE,TREE,POSTER};
