// "Isaaczilla": Steve finishes his model of the town. Isaac has a fun idea.
// Act 2's third odd job, and as often as he likes after that.
import {Errand} from './errand.mjs?v=134';
import {GIANT_JOB,jobWaiting} from './odd-jobs-two.mjs?v=137';
import {MODEL_TABLE as T,POWER_ROOM} from './power-rooms.mjs?v=137';
import {DAY,mended} from './giant-scores.mjs?v=137';
import {CHAT,IDEA,WAKING,CAUGHT,AGAIN,POTTER,MENDING,HANDS_OFF,FINISHED} from './giant-script.mjs?v=137';
const PI=Math.PI,UP=-PI/2,HALL='power-station',clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const EDGE=T.y+T.h,STEVE={x:474,y:EDGE+30,a:UP},DAVE={x:412,y:EDGE+34,a:UP+.35},ON={x:430,y:T.y+T.h*.52},OFF={x:548,y:EDGE+38},DOOR=POWER_ROOM.exit;
const by=p=>Math.hypot(Math.max(T.x-p.x,0,p.x-T.x-T.w),Math.max(T.y-p.y,0,p.y-EDGE));
const hand=(id,p,extra)=>({id,name:'',role:'worker',color:'#f08a24',trim:'#34483f',walk:0,...p,...extra});
// ---- The two of them, and the thing on the table --------------------------------------
export class ModelTown{
 constructor(){this.t=0;this.steve=hand('model-steve',STEVE,{kit:'bluehat',busy:1});this.dave=hand('model-dave',DAVE,{kit:'hivis'});this.line=null;this.wait=1.5;this.n=0;this.seen=0;this.present=false;this.spark=0;this.off=null;this.last=null;this.two=null;}
 get wreck(){return this.two?.state.jobs.giant?.wreck||null;}
 get covered(){return !!this.two?.powerShut;}
 get good(){return this.smashed?0:mended(this.wreck);}
 get crew(){return this.present?[this.dave,this.steve].filter(p=>p.visible!==false):[];}
 mine(two){return two.quest?.id==='giantjob'?two.quest:null;}
 waiting(two){return jobWaiting(two,'giant');}
 // Still being put back together, or nobody has been told off yet.
 wanted(two){return !this.covered&&(!!this.wreck||this.waiting(two));}
 settle(){Object.assign(this.steve,STEVE,{visible:true,busy:1,lift:0});Object.assign(this.dave,DAVE,{visible:true,lift:0});this.off=null;}
 step(dt,g){
  const two=this.two=g.story.two,q=this.mine(two),w=this.wreck,inside=g.interior===HALL;this.t+=dt;this.spark=Math.max(0,this.spark-dt*.8);
  // A day is a day, whether or not anybody has stopped the clock at noon.
  const now=g.clock.weather.day*DAY+g.clock.minutes,gone=g.clock.mode==='dynamic'&&g.clock.staged==null?this.last==null?0:clamp(now-this.last,0,DAY):dt*1.2;this.last=now;if(w&&!q){w.left-=gone;if(w.left<=0){delete two.state.jobs.giant.wreck;g.emit('save');if(inside&&this.present&&!two.duty)this.tea(g,FINISHED);}}
  if(q)return;
  if(this.off){this.leave(dt,g);if(!inside)this.off=null;}
  else{const on=this.wanted(two)&&!two.duty;if(on&&!this.present)this.settle();this.present=on;}
  if(!inside||!this.present){this.line=null;this.seen=0;return;}
  if(this.waiting(two)&&(this.seen+=dt)>.6&&!two.state.jobs.giant.found){two.state.jobs.giant.found=true;g.emit('save');}
  for(const p of [this.steve,this.dave])if(!this.off)p.a=(p===this.steve?UP:UP+.35)+Math.sin(this.t*(p===this.steve?1.3:.6))*.13;
  if(this.line&&(this.line.left-=dt)<=0)this.line=null;
  if(!this.off&&!this.line&&(this.wait-=dt)<=0&&dist(g.player,ON)<330){const list=w?MENDING:POTTER,[who,text]=list[this.n++%list.length];this.line={actor:this[who],text,left:1.3+text.length*.05};this.wait=list===POTTER&&this.n%2?.4:5.5;}
 }
 // Off for a brew, by way of the front door.
 tea(g,lines){this.say=lines.slice();this.off={t:0,path:{dave:[{x:590,y:830},{x:DOOR.x-10,y:DOOR.y-8}],steve:[{x:560,y:822},{x:DOOR.x+8,y:DOOR.y-8}]}};this.present=true;this.line=null;this.steve.busy=0;}
 leave(dt,g){
  const o=this.off;o.t+=dt;if(!this.line&&this.say?.length){const [who,text,s=1.4]=this.say.shift();this.line={actor:this[who],text,left:s};}
  if(this.say?.length||this.line&&o.t<1.2||o.t<.6)return false;let out=true;
  for(const [who,late] of [['dave',0],['steve',.5]]){const p=this[who],path=o.path[who];if(!path.length){p.visible=false;continue;}out=false;o.go=(o.go||0)+(who==='dave'?dt:0);if(o.go<late)continue;const to=path[0],d=dist(p,to),n=Math.min(d,118*dt);p.a+=turn(Math.atan2(to.y-p.y,to.x-p.x)-p.a)*Math.min(1,dt*10);p.x+=(to.x-p.x)/(d||1)*n;p.y+=(to.y-p.y)/(d||1)*n;p.walk+=n/16;if(d<=n+.5){path.shift();if(!path.length&&who==='dave')g.emit('door',{kind:'shop'});}}
  if(out){this.off=null;this.present=false;}return out;
 }
 ringed(g){const two=g.story.two,q=this.mine(two);return !this.covered&&(q?q.phase==='climb':!two.duty&&(this.waiting(two)||!!this.label2(two,g)));}
 label2(two,g){return two.state.jobs.giant.done&&!this.wreck&&g.family.active==='isaac'&&two.phase==='free';}
 // ---- What he can do about it ---------------------------------------------------------
 near(g){return g.interior===HALL&&!g.family.arriving&&!g.story.two.duty&&!this.off&&by(g.player)<68;}
 label(g){const two=g.story.two;if(!this.near(g)||this.covered)return '';if(this.waiting(two))return 'LOOK';if(two.state.jobs.giant.done&&!this.wreck&&g.family.active==='isaac'&&two.phase==='free')return 'HOP UP';return '';}
 act(g){
  const two=g.story.two,label=this.label(g);if(!label)return false;
  if(label==='LOOK'&&g.family.active!=='isaac'){this.line={actor:this.steve,text:HANDS_OFF,left:2.2};this.wait=5;return true;}
  if(two.quest)two.dropQuest(g);two.quest=new GiantJob({replay:label==='HOP UP'});two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;
 }
 voices(g){return this.line&&g.interior===HALL?[{actor:this.line.actor,text:this.line.text,id:'model-'+this.line.text,exact:true}]:[];}
}
// ---- One go --------------------------------------------------------------------------------
const SCENES={go:'giant',wake:'giantwake',board:'giantboard'},FREE=new Set(['climb']);
export class GiantJob extends Errand{
 id='giantjob';oddJob=true;who='isaac';unsaved=true;solo=true;
 constructor(raw=null){super();this.replay=!!raw?.replay;this.state={phase:this.replay?'hop':'chat',elapsed:0,said:{}};Object.assign(this,{chat:[],line:null,marks:{},clock:0,queued:false,result:null});}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get locked(){return !FREE.has(this.phase);}
 get cinematic(){return !FREE.has(this.phase);}
 get scene(){return this.phase==='go'&&this.state.elapsed<.35?null:SCENES[this.phase]||null;}
 // His head supplies its own music.
 get quiet(){return this.phase==='go'||this.phase==='wake';}
 get fade(){return 0;}
 get model(){return this.game.story.two.model;}
 snapshot(){return {id:this.id,phase:this.phase};}
 retry(){return false;}
 blocked(){return false;}
 drive(){return false;}
 cameraTarget(){return null;}
 onEnterInterior(){}
 // Thought better of it.
 onLeaveInterior(id,g){if(this.phase==='climb')g.story.two.dropQuest(g);}
 doorShut(){return false;}
 end(g){g.player.lift=0;g.player.held=false;const m=g.story.two.model;m.smashed=false;}
 again(g){this.end(g);g.story.two.quest=null;}
 attach(g){this.begin(g,true);}
 begin(g,loading=false){
  this.game=g;const p=this.phase,m=this.model,q=g.player;m.two=g.story.two;m.line=null;g.wanted=0;
  if(p==='chat'){m.settle();m.present=true;this.from={x:q.x,y:q.y};CHAT.forEach(([who,text,secs],i)=>this.tell(m[who],text,secs,i===0?.9:.35));}
  if(p==='hop'){this.from={x:q.x,y:q.y};}
  if(p==='go')q.lift=0;
  if(p==='wake'){m.settle();m.steve.busy=0;m.present=true;m.smashed=true;Object.assign(q,{...ON,a:PI/2,lift:0});}
  if(p==='down'){this.from={x:q.x,y:q.y};if(this.replay)AGAIN.forEach(([who,text,secs],i)=>this.tell(m[who],text,secs,i?.3:.15));}
 }
 talk(g){if(this.queued)return;this.queued=true;const lines=CAUGHT.map(([who,text])=>[who,'NENE POWER',text,{exact:true}]);lines.at(-1)[3].after='story:a2-giant-caught';g.emit('extraDialog',{lines});}
 dialogueDone(key,g){if(key!=='giant-caught')return false;if(this.phase==='caught')this.enter('down',g);return true;}
 sceneDone(kind,g){
  const two=g.story.two;
  if(kind==='giant'&&this.phase==='go'){
   // From here on it has happened, whatever anybody does with the phone.
   two.state.jobs.giant={found:true,done:true,wreck:{left:DAY}};this.result??={score:0,tally:{}};this.enter('wake',g);
  }else if(kind==='giantwake'&&this.phase==='wake')this.enter(this.replay?'down':'caught',g);
  else if(kind==='giantboard'&&this.phase==='board')this.finish(g);
 }
 finish(g){
  const two=g.story.two,m=this.model;this.end(g);m.steve.busy=1;m.wait=2.5;two.quest=null;g.resetDrivingInputs?.(true);
  if(!this.replay)g.emit('oddJobComplete',{title:GIANT_JOB,respect:0,totalRespect:0,tally:'Give Steve a day to put it back together.'});else g.emit('toast',{text:'Give Steve a day to put it back together.'});g.emit('save');
 }
 objective(g){if(this.phase!=='climb')return null;return {story:true,act:2,mission:0,oddJob:true,missionTitle:GIANT_JOB,totalSteps:1,step:1,progress:.2,kind:'interact',title:'Have a fun idea.',hint:'Hop up on the model.',x:clamp(g.player.x,T.x+10,T.x+T.w-10),y:EDGE+20,room:HALL,hideWaypoint:true};}
 actionLabel(g){return this.phase==='climb'&&g.interior===HALL&&by(g.player)<60?'HOP UP':'';}
 act(g){if(!this.actionLabel(g))return false;this.enter('hop',g);return true;}
 roomView(g,w,h){
  const p=this.phase,tall=w<h;if(p==='climb')return {x:g.player.x,y:g.player.y-10,zoom:clamp(Math.min(w/430,h/330),.95,1.5),follow:true};
  const near=p==='hop'||p==='go'?1.18:1;return {x:430,y:p==='down'||p==='caught'||p==='chat'||p==='wake'?tall?722:704:694,zoom:clamp(Math.min(w/(tall?345:400),h/(tall?430:284)),.9,2.3)*near};
 }
 voices(g){
  if(this.phase==='wake'||this.phase==='caught'){const e=this.state.elapsed,m=this.model;if(this.phase==='caught'&&e>.4)return [];const [who,text]=WAKING[Math.floor(this.wakeT/.62)%WAKING.length];return [{actor:m[who],text,id:'model-wake-'+Math.floor(this.wakeT/.62),exact:true}];}
  return super.voices(g).filter(()=>g.interior===HALL);
 }
 // Up, over the edge, and down again somewhere better.
 bound(g,to,at,d,high){const q=g.player,u=clamp((this.state.elapsed-at)/d);q.x=this.from.x+(to.x-this.from.x)*ease(u);q.y=this.from.y+(to.y-this.from.y)*ease(u);q.lift=u>=1?0:Math.sin(u*PI)*high;return u>=1;}
 step(dt,g){
  const p=this.phase,e=this.state.elapsed+=dt,q=g.player,m=this.model,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o});this.clock+=dt;if(this.locked)g.time+=dt;this.wakeT=p==='wake'?e:this.wakeT||0;this.speak(dt);if(g.interior!==HALL&&p!=='climb'){g.interior=HALL;}
  if(p==='chat'){
   // Out from behind them, if that is where he is.
   if(q.y>EDGE&&q.x>372)this.walk(q,{x:350,y:Math.max(EDGE+30,Math.min(q.y,EDGE+64))},112,dt);else q.a+=turn(Math.atan2(ON.y-q.y,ON.x-q.x)-q.a)*Math.min(1,dt*8);
   this.at('lamp',.55,()=>{m.steve.busy=0;m.spark=1.5;sound('giantReady',{level:.5});});
   if(!m.off&&e>2.4&&!this.line&&!this.chat.length)m.tea(g,[]);if(m.off&&m.leave(dt,g))this.marks.gone=e;
   if(this.marks.gone!=null)this.at('idea',this.marks.gone+.45,()=>this.me(IDEA,2,0));if(this.marks.idea&&!this.line&&!this.chat.length&&e>this.marks.gone+.9)this.enter('climb',g);
  }
  if(p==='hop'){q.a+=turn(PI/2-q.a)*Math.min(1,dt*6);if(e<.12)q.a=Math.atan2(ON.y-q.y,ON.x-q.x);this.at('up',.12,()=>sound('giantCrouch'));if(this.bound(g,ON,.2,.52,34))this.at('thud',0,()=>{sound('sandThump',{level:.6});m.jolt=1;});if(e>1.15)this.enter('go',g);}
  if(p==='down'){
   const far=!this.replay||!this.chat.length&&!this.line;if(far)this.marks.off??=e;if(this.marks.off!=null){if(this.bound(g,OFF,this.marks.off+.15,.5,30))this.at('land',0,()=>sound('scrape',{level:.4}));q.a=UP;if(e>this.marks.off+1.1)this.enter('board',g);}
   for(const w of [m.steve,m.dave])w.a+=turn(Math.atan2(q.y-w.y,q.x-w.x)-w.a)*Math.min(1,dt*6);
  }
  // A moment to take it all in.
  if(p==='caught')this.at('tell',1.35,()=>this.talk(g));
  if(p==='wake'||p==='caught'){for(const w of [m.steve,m.dave]){w.a=Math.atan2(q.y-w.y,q.x-w.x);w.lift=p==='wake'?Math.abs(Math.sin(this.clock*9+(w===m.dave?1.4:0)))*4:0;}}
  m.t+=0;
 }
}
