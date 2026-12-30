// Santa Pod again, whenever he likes, in whatever he likes. Everything the winter
// showdown did, with somebody else's name on the timing board if he is not careful.
import {Charlie} from './charlie.mjs?v=151';
import {Derby} from './charlie-derby.mjs?v=151';
import {POD_DAY,LANE,GRID,DRIFT_START,LANE_SHUT,DriftScore,RivalDriver} from './charlie-plan.mjs?v=148';
import {BOWL,SHOW} from './pod-plan.mjs?v=148';
import {Crowd} from './pod-crowd.mjs?v=148';
import {boxNear} from './larry-plan.mjs?v=148';
import {RINGS,RING,RIVALS_FOR,engineFor,rivalPlan,PITCH_OF,DERBY_SPECS,BEAST_SPEC,DRIFT_TIME,canEnter} from './pod-replay-plan.mjs?v=151';
import {EVENT,TITLES,LINES,RIVALS,PEDALS} from './pod-replay-script.mjs?v=151';
import {topOf,told} from './pod-scores.mjs?v=151';
const PI=Math.PI,UP=-PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),bikes=new Set(['bicycle','motocross']);
const LOCKED=new Set(['in','drag','finish','board','choose','out','back']);
// ---- The three rings ---------------------------------------------------------------------
export class PodRings{
 constructor(two){this.two=two;}
 open(g){const t=this.two;return t.phase==='free'&&t.state.passed.includes(POD_DAY)&&!t.duty&&!t.finale&&!t.worth.towing&&!g.family.arriving&&!g.interior&&!g.circuit.active&&!g.wanted&&!g.incident&&!g.destroyed;}
 shown(g){return this.open(g)?RINGS:[];}
 near(g){if(!this.open(g)||g.access.sequence||g.actor.temporary)return null;const p=g.actor;if(g.riding&&Math.abs(p.speed)>45)return null;return RINGS.find(r=>dist(r,p)<RING+(g.riding?16:0))||null;}
 label(g){const r=this.near(g);return r?EVENT[r.id].enter:'';}
 // Up comes the garage, or as much of it as has been brought along.
 act(g){const r=this.near(g);if(!r)return false;g.actor.speed=0;g.resetDrivingInputs?.(true);g.emit('podGarage',{event:r.id});return true;}
 // Why something cannot be used, if it cannot.
 refuse(event,id){if(id==='rs3'&&this.two.stowed)return 'UNDER THE SHEET';return canEnter(event,id)?'':'NOT IN THE DERBY';}
 choose(event,id,g){
  const t=this.two,q=t.quest?.id==='podplay'?t.quest:null;if(!g.garage.owned.includes(id)||this.refuse(event,id)||!q&&!this.open(g))return false;
  if(q){q.swap(id,g);return true;}
  if(t.quest)t.dropQuest(g);t.quest=new PodPlay(event,id);t.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;
 }
 // The selector has been put away without anything being picked.
 cancel(g){const q=this.two.quest;if(q?.id==='podplay'&&q.phase==='choose')q.leave(g);}
}
// ---- One go, and then another ---------------------------------------------------------------
const POD='podmobile';
export class PodPlay extends Charlie{
 id='podplay';who=null;oddJob=true;unsaved=true;
 constructor(event,car){super();this.event=event;this.car=car;this.state.phase='in';this.stash=null;this.result=null;this.crowd=new Crowd(Math.random,null);this.pitch=1;this.asked=0;this.gone=0;}
 snapshot(){return null;}
 get mission(){return 0;}
 get atPod(){return true;}
 get locked(){return LOCKED.has(this.phase);}
 get cinematic(){return ['in','out','back'].includes(this.phase)?false:this.phase==='finish';}
 get scene(){return {drag:'drag',board:'podboard'}[this.phase]||null;}
 get seatLocked(){return this.phase==='drift'||this.phase==='derby';}
 get solo(){return true;}
 get stowed(){return false;}
 get posterDown(){return true;}
 get posterKept(){return true;}
 get award(){return null;}
 get paying(){return false;}
 get cash(){return null;}
 get quiet(){return false;}
 get vanOut(){return false;}
 get card(){return null;}
 get fade(){
  const e=this.state.elapsed,p=this.phase;if(p==='in'||p==='out')return clamp(e/.34);if(p==='back')return 1-clamp((e-.1)/.5);
  if(p==='board'||p==='choose')return this.event==='drag'&&p==='board'?1:0;return p==='drag'||p==='drift'||p==='derby'?1-clamp((e-.12)/.6):0;
 }
 // ---- What he turned up in ------------------------------------------------------------------
 body(g){return this.car==='bicycle'?g.bicycle:g[this.car];}
 ride(g){return this.body(g);}
 // Gertrude, on her better days.
 kind(g){return this.car==='rs3'&&g.beast?.on?'beast':this.car;}
 get titles(){return TITLES[this.as||this.car];}
 get sides(){const r=RIVALS_FOR[this.as||this.car],t=this.titles;return {me:{name:t.replace(/^Grandma’s /,'').toUpperCase(),full:t,letter:t.replace(/^(The|Grandma’s) /,'')[0]},him:{name:r.name.toUpperCase(),short:r.short,full:r.name,letter:r.letter}};}
 get single(){const t=topOf('drag');return t?{time:t.v,name:t.n}:{};}
 get dragDone(){const d=this.drag;return d?.stage==='over'&&!d.foul;}
 get dragCard(){return this.car==='bicycle'&&!this.taught?PEDALS:null;}
 get patience(){return 12;}
 get goal(){return topOf('drift')?.v||0;}
 get timeLeft(){return Math.max(0,DRIFT_TIME-(this.driven||0));}
 // Where everything was, so that it can all be put back. His own car, too.
 pack_up(g){
  const b=this.body(g);this.stash={car:this.car,body:b,was:{...b},player:{x:g.player.x,y:g.player.y,a:g.player.a},inCar:g.inCar,onBike:g.onBike,activeVehicle:g.activeVehicle,activeBike:g.activeBike,kartAtTrack:g.kartAtTrack,impounded:g.impounded,lastOwned:g.access.lastOwned,onFootLoan:g.access.onFootLoan};
  if(this.car==='kart')g.kartAtTrack=false;if(g.impounded===this.car)g.impounded=null;
 }
 unpack(g){
  const s=this.stash;if(!s)return;const b=s.body;g.impacts.clear(b);g.collisionFX.clear(b);for(const k of Object.keys(b))if(!(k in s.was))delete b[k];Object.assign(b,s.was,{speed:0});
  Object.assign(g,{kartAtTrack:s.kartAtTrack,impounded:s.impounded});if(s.car===POD)g.podcar.set(null);this.stash=null;return s;
 }
 seatBack(g,s){g.access.sequence=null;Object.assign(g,{inCar:s.inCar,onBike:s.onBike,activeVehicle:s.activeVehicle,activeBike:s.activeBike});Object.assign(g.access,{lastOwned:s.lastOwned,onFootLoan:s.onFootLoan});Object.assign(g.player,s.player,{lift:0,walk:0});g.clearGhost();g.resetDrivingInputs?.(true);}
 // A save made half way round puts him back beside the ring, with everything where he left it.
 keeping(){
  const s=this.stash;if(!s)return {};const {x,y,a,hp}=s.was,key=s.car==='bicycle'?'bike':s.car,flat={};for(const [k,v] of Object.entries(s.was))if(typeof v!=='function'&&!['trailer','cab','hoisted'].includes(k))flat[k]=v;
  return {[key]:{...flat,x,y,a,...(hp==null?{}:{hp}),speed:0,wheelieLift:0},player:{...s.player,walk:0},inCar:s.inCar,onBike:s.onBike,activeVehicle:s.activeVehicle,activeBike:s.activeBike,kartAtTrack:s.kartAtTrack,impounded:s.impounded,incident:null,destroyedId:null,repair:null,arrestedOnBike:false};
 }
 park(g,at){if(!at)return;const c=this.body(g);Object.assign(c,at,{speed:0,vx:0,vy:0,wheelieLift:0,brokenLights:0});if(this.car!=='bicycle')Object.assign(c,{hp:100,panels:undefined});g.impacts.clear(c);g.collisionFX.clear(c);}
 mount(g){
  g.access.sequence=null;g.interior=null;g.access.onFootLoan=false;const c=this.body(g),two=bikes.has(this.car);g.finishWheelie?.();
  if(two){g.onBike=true;g.inCar=false;g.activeBike=this.car;}else{g.onBike=false;g.inCar=true;g.activeVehicle=this.car;}
  Object.assign(g.player,{x:c.x,y:c.y,a:c.a,lift:0,walk:0});g.resetDrivingInputs?.(true);g.clearGhost();g.syncPookie();
 }
 // ---- From one moment to the next -----------------------------------------------------------------
 enter(phase,g){this.state.phase=phase;this.state.elapsed=0;this.marks={};this.line=null;this.chat=[];g.family.heelys?.stop();this.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');}
 slip(phase){this.state.phase=phase;this.state.elapsed=0;this.marks={};}
 attach(){}
 begin(g){
  const p=this.phase;g.wanted=0;g.cops=[];if(['in','finish','board','choose'].includes(p))return;
  if(p==='out'){return;}
  if(p==='back')return;
  if(!this.stash)this.pack_up(g);
  this.hold(g,true);this.calls=[];this.result=null;this.as=this.kind(g);this.crowd=new Crowd(Math.random,LINES[this.as]);this.pitch=PITCH_OF[this.as]??1;this.mid=5;
  if(this.car===POD)g.podcar.set(p==='derby');this.pack(g);if(p!=='derby'&&this.car==='rs3'&&this.wasBeast!=null&&g.story.two.state.beast!==this.wasBeast)g.story.two.state.beast=this.wasBeast;
  SHOW.wrecks=p!=='derby';this.flash=null;this.his=null;this.drift=null;this.actors=[];
  if(p==='drag'){this.taught=this.car!=='bicycle'||told();this.drag=null;this.toGrid(g);}
  if(p==='drift'){this.toPad(g);this.driven=0;}
  if(p==='derby'){this.toBowl(g);this.actors=[this.referee(true)];this.hpWas=100;this.lastOne=0;this.scared=0;this.gone=0;this.next=0;}
  g.emit('scene');
 }
 // The same event, from the top.
 restart(g){this.enter('in',g);}
 swap(id,g){if(this.car!==id){this.pack(g);const s=this.unpack(g);if(s){this.seatBack(g,s);}this.car=id;this.wasBeast=null;}this.enter('in',g);}
 finish(g,result){this.result=result;this.enter(this.event==='drag'?'board':'finish',g);}
 leave(g){this.enter('out',g);}
 // Somebody wants to stop, or has been stopped.
 again(g){
  g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;g.wanted=0;g.cops=[];const lost=this.phase==='derby'&&this.derby&&this.van?.hp<=0;
  if(lost){this.result={event:'derby',car:this.as,lost:true,left:this.derby.left,time:this.derby.time};this.enter('board',g);}else this.restart(g);
  g.clearGhost();
 }
 retry(){return false;}
 lose(){}
 end(g){
  this.pack(g);const s=this.unpack(g);if(s)this.seatBack(g,s);this.hold(g,false);SHOW.wrecks=true;this.his=null;this.actors=[];this.calls=[];
  if(this.wasBeast!=null&&g.story.two.done)g.story.two.state.beast=this.wasBeast;this.wasBeast=null;g.beast?.clear?.();
 }
 pack(g){if(this.derby){for(const v of this.derby.cars){const i=g.access.cars.indexOf(v);if(i>=0)g.access.cars.splice(i,1);if(v!==this.van){g.impacts.clear(v);g.collisionFX.clear(v);}delete v.alarmLit;}if(g.beast){g.beast.hush();g.beast.wrecks=g.beast.wrecks.filter(w=>!w.derby);g.beast.folk=[];}this.derby=null;this.blasts=[];this.smog=[];}this.van=null;}
 sceneDone(kind,g){
  if(kind==='drag'){const d=this.drag;this.result={event:'drag',car:this.as,value:d?.mine??0,react:d?.me.react,won:d?.verdict==='won',his:d?.his,rival:RIVALS_FOR[this.as].name};this.enter('board',g);}
  if(kind==='podboard'){const to=this.next_go||'leave';this.next_go=null;if(to==='again')this.restart(g);else if(to==='swap'){this.enter('choose',g);g.emit('podGarage',{event:this.event});}else this.leave(g);}
 }
 // ---- The strip --------------------------------------------------------------------------------------
 toGrid(g){const r=RIVALS_FOR[this.as];this.park(g,{x:LANE.me,y:GRID,a:UP});this.mount(g);this.his={x:LANE.him,y:GRID,a:UP,model:r.model,type:'traffic',color:r.color,speed:0,hp:100,podfather:!!r.podfather};}
 racers(){return {me:engineFor(this.as),him:new RivalDriver(0,rivalPlan(this.as))};}
 dragStep(dt,g){
  const d=this.drag;super.dragStep(dt,g);if(!d)return;const b=this.body(g);if(d.me.pedals)b.pedals=(b.pedals||0)+d.me.v*dt/15;
  if(d.stage==='run'&&!d.chat&&d.since>(d.me.pedals?5:2.6)){d.chat=true;this.shout('mid','strip',{force:true});}
 }
 // ---- The pad ---------------------------------------------------------------------------------------------
 toPad(g){this.park(g,DRIFT_START);this.mount(g);this.drift=new DriftScore();this.go=3;this.crashes=g.crashes;}
 driftOver(n,g,sound){if(this.phase!=='drift')return;sound('eventWon');this.crowd.roar(1);this.finish(g,{event:'drift',car:this.as,value:n,mult:this.drift.best});}
 // ---- The bowl ------------------------------------------------------------------------------------------------
 toBowl(g){
  // She always turns up looking perfectly ordinary.
  if(this.car==='rs3'){this.wasBeast??=!!g.story.two.state.beast;g.story.two.state.beast=false;if(g.beast)Object.assign(g.beast,{boot:null,fold:0,was:null,lift:0,tip:0,roll:0});this.as='rs3';this.crowd=new Crowd(Math.random,LINES.rs3);this.pitch=1;}
  this.park(g,{});this.derby=new Derby(Math.random,{body:this.body(g),spec:DERBY_SPECS[this.car]});this.van=this.derby.van;
  for(const c of this.derby.cars)if(c!==this.van){c.derby=true;if(!g.access.cars.includes(c))g.access.cars.push(c);}
  this.mount(g);
 }
 drive(dt,input,g){
  if(this.phase!=='derby'||!this.derby||g.actor!==this.van)return this.phase!=='drift';
  const d=this.derby,b=g.beast,was=this.scared,lost=d.over;if(this.car==='rs3')this.scared=b?.boot?1:b?.driving?2:0;d.flee=this.scared;
  if(this.scared!==was)this.wake(was,g);
  super.drive(dt,input,g);
  if(this.scared===2&&b.driving&&!d.over){b.drive(dt,input);for(const c of d.cars)if(c.crushed&&!c.flat){c.flat=true;d.squash(c);this.flatten(c,b,g);}if(d.over==='won')this.marks.won=this.state.elapsed;}
  if(d.over==='lost'&&lost!=='lost')this.crowd.roar(.8);
  return true;
 }
 // He gets out. He is not happy.
 flatten(c,b,g){
  g.emit('a2Sound',{kind:'engineOut',level:.6});this.crowd.roar(1);this.shout('crush','bowl',{force:true});if(this.actors[0])this.actors[0].shrug=1.3;if(c.trailer)return;
  b.bail(c,false);const p=b.folk.at(-1);if(p)p.text=c.podfather?RIVALS.flatHim:RIVALS.flat[this.gone++%RIVALS.flat.length];
 }
 // On two wheels it is the same thing, only more so.
 cycle(dt,input,g){return this.phase==='drift'?false:this.drive(dt,input,g);}
 // She has started changing. Everybody has stopped.
 wake(was,g){
  const d=this.derby,alive=d.rivals.filter(c=>c.hp>0),him=alive.find(c=>c.podfather),tow=alive.find(c=>c.tow?.on),call=(actor,text,wait,left=2)=>{if(actor)this.calls.push({actor,text,wait,left,any:!actor.podfather&&!!actor.model&&actor!==tow});},any=n=>alive.filter(c=>c!==him).sort((a,b)=>this.heard(b)-this.heard(a)||dist(a,this.van)-dist(b,this.van))[n];
  Object.assign(this.van,this.scared===2?BEAST_SPEC:DERBY_SPECS.rs3);this.as=this.scared===2?'beast':'rs3';
  if(this.scared===1){this.calls=[];RIVALS.stare.slice(0,3).forEach((t,i)=>call(any(i)||any(0),t,.7+i*1.75,1.7));}
  if(this.scared===2){this.calls=[];this.flight=true;this.crowd=Object.assign(new Crowd(Math.random,LINES.beast),{noise:1});this.van.hp=Math.max(this.van.hp,60);
   call(any(0),RIVALS.awake[0],.15,1.9);call(any(1)||him,RIVALS.awake[1],1.5,1.9);call(him,RIVALS.him[0],3.3,1.9);call(any(2),RIVALS.awake[3],5,1.6);call(this.actors[0],RIVALS.ref,6.5,2.1);if(tow)call(tow,RIVALS.tow[0],9,1.9);this.next=11.5;this.shout('awake','bowl',{force:true});}
  if(this.scared===0)this.calls=[];
 }
 // On the screen, and far enough in from the edge to be read.
 heard(c){const v=this.sight;if(!v)return 1;const w=v.right-v.left,h=v.bottom-v.top;return c.x>v.left+Math.min(150,w*.3)&&c.x<v.right-Math.min(150,w*.3)&&c.y>v.top+h*(w<h?.36:.4)&&c.y<v.bottom-h*.08?1:0;}
 // Whoever can best be seen saying it, once it is time to say it.
 anybody(was){const busy=new Set(this.calls.filter(c=>c.wait<=0&&c.actor!==was).map(c=>c.actor)),l=(this.derby?.rivals||[]).filter(c=>c.hp>0&&!c.crushed&&!c.podfather&&!busy.has(c));return l.sort((a,b)=>this.heard(b)-this.heard(a)||dist(a,this.van)-dist(b,this.van))[0]||was;}
 // Whoever she is closest to has something to say about it.
 panic(dt){
  if(this.scared!==2||(this.next-=dt)>0||this.calls.length)return;const near=this.derby.rivals.filter(c=>c.hp>0&&!c.crushed).sort((a,b)=>this.heard(b)-this.heard(a)||dist(a,this.van)-dist(b,this.van))[0];if(!near)return;this.next=2.6+Math.random()*1.6;
  const list=near.podfather?RIVALS.him.slice(1):RIVALS.run;this.asked++;this.calls.push({actor:near,text:list[this.asked%list.length],wait:0,left:1.9});
 }
 objective(g){
  const m={story:true,act:0,mission:0,missionTitle:'Santa Pod',totalSteps:1,step:1,kind:'interact',progress:0,x:g.actor.x,y:g.actor.y,hideWaypoint:true},t=topOf(this.event);
  if(this.phase==='drift')return {...m,title:t?'Beat '+this.goal.toLocaleString('en-GB')+'.':'Set a score.',hint:'Slide to earn. Straighten up to bank it.'};
  if(this.phase==='derby')return this.scared===2?{...m,title:'Crush the lot of them.',hint:'They’re not stopping to chat.'}:{...m,title:'Be the last one moving.',hint:'Hit them from behind.'};
  return null;
 }
 actionLabel(g){return this.quit(g);}
 // He has had enough, and has stopped to say so.
 quit(g){return this.seatLocked&&this.state.elapsed>1.5&&!this.derby?.over&&!g.destroyed&&!g.beast?.boot&&Math.abs(g.actor.speed)<8&&!(this.go>0&&this.phase==='drift')?'PACK IT IN':'';}
 act(g){if(!this.actionLabel(g))return false;this.leave(g);return true;}
 blocked(x,y,r){if(this.phase==='drift')return boxNear(LANE_SHUT,x,y,r);if(this.derby&&Math.abs(x-BOWL.x)<BOWL.gate+4)return Math.abs(y-BOWL.y)>BOWL.ry-14&&Math.abs(y-BOWL.y)<BOWL.ry+22;return false;}
 aim(g,w,h){
  const p=this.phase,from=this.stash?this.event:null,v=this.van;
  // On a phone held sideways, far enough back to see who she is after.
  if(p==='derby'&&this.scared===2&&v&&h<520&&w>h)return {x:v.x+(BOWL.x-v.x)*.4,y:v.y+(BOWL.y-v.y)*.45,zoom:clamp(h/800,.46,.62),lead:0};
  if(p==='back'||p==='in'&&!from||!from)return null;
  const s=this.state;if(from==='drag'){const was=s.phase;s.phase='drag';const t=super.aim(g,w,h);s.phase=was;return t;}
  const was=s.phase;s.phase=from;const t=super.aim(g,w,h);s.phase=was;return t;
 }
 step(dt,g){
  const s=this.state,p=s.phase,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o});s.elapsed+=dt;this.clock+=dt;this.sight=g.beast?.view||null;const e=s.elapsed,m=this.marks;if(this.locked)g.time+=dt;
  this.speak(dt);for(const c of this.calls)if(c.wait>0){if((c.wait-=dt)<=0&&(c.any||c.actor.podfather)){if(c.any)c.actor=this.anybody(c.actor);if(!this.heard(c.actor)&&(c.held=(c.held||0)+.15)<9)c.wait=.15;else for(const o of this.calls)if(o!==c&&o.wait>0)o.wait=Math.max(o.wait,.9);}}else c.left-=dt;this.calls=this.calls.filter(c=>c.left>0&&!(c.actor.crushed||c.actor.hp<=0));
  if(this.locked)g.east.pod.breathe(dt);this.crowd.step(dt,this.view);this.smoulder(dt);
  if(p==='in'){if(e>.38)this.enter(this.event,g);return;}
  if(p==='out'){if(e>.38){this.end(g);this.enter('back',g);g.emit('scene');}return;}
  if(p==='back'){if(e>.62){this.end(g);g.story.two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');}return;}
  if(p==='drift'){
   const c=this.body(g);if(!(this.go>0)){this.driven+=dt;if((this.mid-=dt)<=0){this.mid=9+Math.random()*4;this.shout('mid','pad');}}this.drifting(dt,g,sound);
   if(this.phase==='drift'&&this.driven>=DRIFT_TIME&&!this.drift.done){if(this.drift.pending>0)this.drift.end('bank');this.drift.done=true;this.driftOver(Math.floor(this.drift.score),g,sound);}
   if(this.car==='bicycle'&&c.hp<100)c.hp=100;
  }
  if(p==='derby'){
   for(const r of this.actors)if(r.shrug)r.shrug=Math.max(0,r.shrug-dt*.8);this.panic(dt);if(this.derby.wait<=0&&!this.derby.over&&this.scared!==1&&(this.mid-=dt)<=0){this.mid=8+Math.random()*4;this.shout('mid','bowl');}
   if(m.won!=null){for(const c of this.derby.cars){c.speed*=Math.exp(-3*dt);c.kx=c.ky=0;}this.at('cheer',m.won+.5,()=>{sound('eventWon');this.shout('derbyWon','bowl',{force:true});});if(e-m.won>1.5)this.finish(g,{event:'derby',car:this.as,value:this.derby.time,left:0});}
  }
  if(p==='finish'){const c=this.body(g);c.speed*=Math.exp(-dt*2.6);if(!g.isBlocked(c.x+Math.cos(c.a)*c.speed*dt,c.y+Math.sin(c.a)*c.speed*dt,23)){c.x+=Math.cos(c.a)*c.speed*dt;c.y+=Math.sin(c.a)*c.speed*dt;}else c.speed=0;Object.assign(g.player,{x:c.x,y:c.y});if(e>1.1)this.enter('board',g);}
 }
}
