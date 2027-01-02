// "Don't Lie, Larry": Lewis finds the man he borrowed a job from, and gives it
// back. Act 2's first odd job. It counts towards nothing but itself.
import {INTERIORS} from './interiors.mjs?v=169';
import {Errand} from './errand.mjs?v=134';
import {Company,seats} from './company.mjs?v=169';
import {footRoute} from './foot-route.mjs?v=96';
import {evade} from './pedestrian-hop.mjs?v=151';
import {GATE,OUTSIDE,FOUNDRY,HOOK,ROOM,ROOM_WATCH,DOORWAY,PARKED,FORK,inWorks,boxNear} from './larry-plan.mjs?v=148';
import {STOP_DOOR} from './yards-plan.mjs?v=145';
import {LARRY_JOB,jobWaiting} from './odd-jobs-two.mjs?v=145';
import {JOB_LINES,JOB_SAYS,JOB_BRUSH,RANT,TELL_OFF,WELCOME,WAITING,NABBED,AT_WORK} from './larry-job-script.mjs?v=134';
import {LARRY_SAT,LARRY_UP,PARK,MEET,MARK,FORK_HOME,GATES,POST} from './larry-job-plan.mjs?v=148';
import {Site,hand,stroll,GATES as SHUT} from './larry-site.mjs?v=151';
import {Chase,Trap,body} from './larry-chase.mjs?v=151';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const STOP='truck-stop',PHASES=['cafe','come','drive','met','fetch','wear','dressed','double','gates','dash','chase','trap','ufo','out'];
const FREE=new Set(['drive','fetch','dressed','dash','chase']);
// Loading part-way through a scene starts that scene again from its beginning.
const AGAIN={cafe:'drive',come:'drive',met:'drive',wear:'fetch',double:'dressed',gates:'dash',chase:'dash',trap:'dash',ufo:'dash'};
const WORN=new Set(['dressed','double','gates','dash','chase','trap']);
// Room for two, and a door to get in by.
const fits=v=>seats(v)||!!v&&(v.type==='skyline'||!!v.cab||v.model==='lorry');
const person=(p,more={})=>hand('real-larry',p,{opacity:1,passenger:false,...more});
export class LarryJob extends Errand{
 id='larryjob';oddJob=true;who='lewis';
 constructor(raw=null){
  super();const phase=PHASES.includes(raw?.phase)?raw.phase:'cafe';
  this.state={phase:raw?AGAIN[phase]||phase:phase,elapsed:0,said:{...(raw?.said||{})}};
  Object.assign(this,{chat:[],crew:[],actors:[],line:null,marks:{},clock:0,queued:false,company:null,larry:null,site:null,chase_:null,trap:null,rant:null,shout:null,bang:null,turnRant:0,told:0,hush:0,pulse:0});
 }
 get unsaved(){return this.phase==='cafe';}
 snapshot(){return {id:this.id,phase:this.phase,said:{...this.state.said}};}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get locked(){return !FREE.has(this.phase)||this.marks.got!=null||!!this.company?.holding;}
 get cinematic(){return !FREE.has(this.phase);}
 get scene(){return null;}
 get dressed(){return WORN.has(this.phase)||this.phase==='wear'&&this.state.elapsed>=.5||this.phase==='ufo'&&!this.marks.off;}
 get seatLocked(){return this.phase==='chase'||this.phase==='trap';}
 // On the way there an accident is only an accident.
 get roaming(){return this.phase==='drive';}
 get solo(){return this.seatLocked;}
 // Big music for a very small top speed.
 get chase(){return this.phase==='chase';}
 get fade(){const e=this.state.elapsed,m=this.marks;if(m.got!=null)return clamp((e-m.got-1.1)/.35);if(this.phase==='out'&&m.cut!=null)return e<m.cut+.45?clamp((e-m.cut)/.4):1-clamp((e-m.cut-.6)/.5);return this.fresh?1-clamp(e/.5):0;}
 actor(who){return who==='me'?null:who==='larry'?this.larry:this.site[who];}
 lines(list,gap=.2,first=gap){list.forEach(([who,text,secs=2.2],i)=>this.tell(this.actor(who),text,secs,i?gap:first));}

 // ---- From one moment to the next --------------------------------------------
 begin(g,loading=false){
  const p=this.phase,two=g.story.two;this.fresh=loading;this.larry??=person(LARRY_SAT,{interior:STOP});
  if(p!=='cafe'){this.site=two.site??=new Site(g);if(this.site.over)this.site=two.site=new Site(g);this.site.larry=this.larry;g.living.offShift=true;}
  g.wanted=0;g.cops=[];if(this.dressed)g.player.kit='larry';else delete g.player.kit;
  if(p==='come'||loading)this.morning(g);if(p==='come')JOB_SAYS.come.forEach(([who,text,secs],i)=>this.tell(this.actor(who),text,secs,i?.2:.35));
  if(p==='drive'){this.company=new Company(['larry'],{larry:this.larry},fits);if(loading){Object.assign(this.larry,{x:g.player.x,y:g.player.y});this.company.gather(g);}else this.company.room=g.interior||null;}
  else if(this.company){this.company=null;Object.assign(this.larry,{passenger:false,opacity:1,lift:0,interior:null});}
  if(p==='met'){this.stay={x:g.player.x,y:g.player.y};}
  if(loading&&!['drive','out'].includes(p))this.meeting();
  if(['fetch','wear','dressed'].includes(p)&&g.interior===ROOM&&(loading||!this.crew.length))this.clockOn();
  if(p==='dressed'&&!loading)this.me(JOB_SAYS.wear,2.2,.15);
  if(['gates','dash'].includes(p))this.wheel(g);
  if(p==='dash'){this.crew=[];this.site.shut=1;if(loading)this.stand(g,{...MARK});this.scramble(g);this.run=new Chase(this,g,true);this.told2=0;this.wait=.1;}
  if(p==='trap'){this.trap=new Trap(this.run);this.line=null;this.chat=[];this.shout=null;}
  if(p==='out'){this.site.shut=1;if(loading){Object.assign(this.larry,{x:7040,y:4010,interior:null});this.stand(g,{x:7056,y:4046,a:-PI/2});this.marks.cut=-9;this.site.shut=1;this.site.crew.forEach((q,i)=>Object.assign(q,{x:7196+i*30,y:3960+i*20}));}}
 }
 // It is a morning's work. The clock only ever moves while he is indoors.
 morning(g){const c=g.clock,h=c.display/60;if(c.mode==='dynamic'&&(h<8.5||h>12.5)){c.minutes=600;c.update(0,false);}}
 // Everybody where the shouting is.
 meeting(){const s=this.site;Object.assign(this.larry,MEET.larry,{interior:null,passenger:false,opacity:1,lift:0});for(const k of ['boss','w1','w2'])Object.assign(s[k],MEET[k],{lift:0,visible:true});}
 // His way out, such as it is: parked, keys in, facing a very nice car.
 wheel(g){
  const s=this.site;if(s.fork)this.unpark(g);s.fork=Object.assign({x:0,y:0,key:'street-forklift',type:'traffic',model:'forklift',color:'#efb52f',name:'Forklift',temporary:true,mission:true,hp:100},FORK_HOME,{speed:0,vx:0,vy:0,steer:0,raise:0,empty:true});
  if(!g.access.cars.includes(s.fork))g.access.cars.push(s.fork);for(const m of s.machines)Object.assign(m,m.home,{speed:0,empty:true,sunk:0,back:0,warm:0});s.machines=s.machines.filter(m=>m.home);
 }
 // Who runs to what, and the way there that does not go through the others.
 scramble(g){
  const s=this.site;this.runTo=s.crew.map(q=>{
   const m=s.machine(q.id.slice(4)),to={x:m.x+Math.cos(m.a+PI/2)*(m.width/2+15),y:m.y+Math.sin(m.a+PI/2)*(m.width/2+15)},solid=(x,y,r)=>s.machines.some(o=>boxNear(body(o),x,y,r))||s.wall(g,x,y,r);
   q.fist=0;q.lift=0;return {q,m,path:footRoute(q,to,solid,11,14,900)||[to],t:0,from:null};});
 }
 // Straight there, up, in, and off. True while anybody is still on foot.
 boarding(dt,g){
  const s=this.site;for(const r of this.runTo||[]){const {q,m}=r;if(r.in)continue;
   if(r.path.length){if(stroll(q,r.path[0],m.who==='boss'?185:172,dt))r.path.shift();continue;}
   r.from??={x:q.x,y:q.y};r.t+=dt;const f=clamp(r.t/.26);q.x=r.from.x+(m.x-r.from.x)*f;q.y=r.from.y+(m.y-r.from.y)*f;q.lift=Math.sin(f*PI)*13;
   if(f>=1){r.in=true;Object.assign(q,{visible:false,lift:0});m.empty=false;s.sound(g,m,'starter',{rate:m.id==='boss'?1.1:.8,level:.6});}}
  return !!this.runTo?.some(r=>!r.in);
 }
 unpark(g){
  const v=this.site?.fork;if(!v)return;const i=g.access.cars.indexOf(v);if(i>=0)g.access.cars.splice(i,1);g.impacts.clear(v);g.collisionFX.clear(v);
  if(g[v.key]===v){delete g[v.key];if(g.activeVehicle===v.key){g.activeVehicle=g.access.lastOwned;g.inCar=false;}}g.access.onFootLoan=false;
 }
 sit(g,v){const own=g.car;g.access.sequence=null;if(!own?.temporary)g.access.lastOwned=g.activeVehicle;g.interior=null;g.onBike=false;g[v.key]=v;g.access.onFootLoan=false;g.seatVehicle(v);}
 clockOn(){this.crew=ROOM_WATCH.map((beat,i)=>hand('job-crew-'+i,{x:beat[0][0],y:beat[0][1]},{interior:ROOM,beat:beat.map(([x,y])=>({x,y})),to:1,look:0,n:i+3}));this.stagger(this.crew);}
 talk(g,key,role){
  if(this.queued)return;this.queued=true;const lines=JOB_LINES[key].map(([who,text])=>[who,role,text,{exact:true,...(who==='Lewis'&&this.dressed?{kit:'larry'}:who==='Larry'||key==='cafe'&&who==='Worker'?{kit:'larry-real'}:{})}]);
  lines.at(-1)[3].after='story:a2-larryjob-'+key;g.emit('extraDialog',{lines});
 }
 dialogueDone(key,g){
  if(!key.startsWith('larryjob-'))return false;key=key.slice(9);
  if(key==='cafe'&&this.phase==='cafe')this.enter('come',g);if(key==='double'&&this.phase==='double')this.enter('gates',g);return true;
 }
 sceneDone(){}
 retry(){return false;}
 // Back to the last sensible place to stand.
 again(g){
  g.destroyed=null;g.repair=null;g.arrested=false;g.interior=null;g.wanted=0;g.cops=[];const p=this.phase;
  if(['gates','dash','chase','trap','ufo'].includes(p)){this.stand(g,{...MARK});g.player.kit='larry';this.unpark(g);this.meeting();this.enter('dash',g);this.fresh=true;}
  else if(p==='drive'){if(g.riding){g.actor.speed=0;}this.company.gather(g);}
  else{delete g.player.kit;if(this.dressed)g.player.kit='larry';if(!inWorks(g.player))this.stand(g,{...OUTSIDE,a:PI/2});}
  g.resetDrivingInputs(true);g.clearGhost();g.emit('scene');g.emit('save');
 }
 end(g){this.unpark(g);if(this.site)this.site.fork=null;this.company=null;delete g.player.kit;this.crew=[];}
 finish(g){
  const two=g.story.two,s=this.site;two.state.jobs.larry={found:true,done:true};s.over=true;s.shut=0;s.larry=this.larry;Object.assign(this.larry,{lift:0,opacity:1});s.wave=3.4;for(const w of [...s.yard,...s.crew])w.held=false;
  this.end(g);two.quest=null;g.resetDrivingInputs?.(true);g.emit('oddJobComplete',{title:LARRY_JOB,respect:0,totalRespect:0,tally:'Larry has his job back.'});g.emit('save');
 }

 // ---- Where to, and what to press ----------------------------------------------
 objective(g){
  const v={story:true,act:2,mission:0,oddJob:true,missionTitle:LARRY_JOB,totalSteps:4,kind:'interact'},p=this.phase,exit=()=>({...INTERIORS[g.interior].exit,room:g.interior});
  if(p==='drive'){
   const n={...v,step:1,progress:.1,title:'Take Larry to Nene Works.'};if(g.interior)return {...n,hint:'He needs his job back.',...exit()};
   if(!g.riding&&(inWorks(g.player)||dist(g.player,GATE)<620))return {...n,title:'Take Larry inside.',hint:inWorks(g.player)&&dist(g.player,MEET.larry)<60?'Wait for Larry.':'On foot. Through the gap in the vans.',x:MEET.larry.x,y:MEET.larry.y};
   if(!g.riding||!fits(g.actor)){const v=this.lift(g),hint=g.riding?'Get something with room for two.':'You’ll want something with two seats.';return v?{...n,hint,kind:'car',x:v.x,y:v.y}:{...n,hint,x:PARK.x,y:PARK.y};}
   return {...n,hint:dist(g.mapActor,GATE)<900?'No vehicles past the gate. Pull up here.':'Over the bridge, then south to the works.',x:PARK.x,y:PARK.y};
  }
  if(p==='fetch'){const n={...v,step:2,progress:.35,title:'Get the high-vis from the steelworks.',hint:g.interior===ROOM?'It’s where you left it.':'The big building on the west side.'};return g.interior===ROOM?{...n,x:HOOK.stand.x,y:HOOK.stand.y,room:ROOM}:g.interior?{...n,...exit()}:{...n,x:FOUNDRY.x,y:FOUNDRY.y};}
  if(p==='dressed'){const n={...v,step:3,progress:.55,title:'Go back to Larry and the foreman.',hint:'Walk like you’re on the clock.'};return g.interior?{...n,...exit()}:{...n,x:MARK.x,y:MARK.y};}
  if(p==='dash')return {...v,step:4,progress:.7,kind:'car',title:'Escape your pursuers.',hint:'Get to the forklift before they get to you.',x:this.site.fork.x,y:this.site.fork.y};
  if(p==='chase')return {...v,step:4,progress:.8,kind:'escape',title:'Escape your pursuers.',hint:'It steers from the back, remember.',x:g.actor.x,y:g.actor.y,hideWaypoint:true};
  return null;
 }
 // The nearest thing with a seat for Larry.
 lift(g){
  const q=g.actor,ok=v=>v!==q&&!v.mission&&fits(v)&&!v.cab&&v.visible!==false&&!v.crushed&&!(Math.abs(v.speed||0)>8)&&v.type!==g.impounded&&v.key!==g.impounded&&dist(v,q)<1300&&!inWorks(v),all=g.vehicles;
  if(this.pick&&all.includes(this.pick)&&ok(this.pick))return this.pick;
  return this.pick=all.filter(ok).sort((a,b)=>dist(a,q)-dist(b,q))[0]||null;}
 actionLabel(g){
  if(this.locked||g.access.sequence)return '';
  if(this.phase==='fetch'&&g.interior===ROOM&&dist(g.player,HOOK.stand)<52)return 'WEAR';
  if(this.phase==='dash'&&!g.riding&&!g.interior&&dist(g.player,this.site.fork)<84)return 'GET IN THE FORKLIFT';
  return '';
 }
 act(g){const l=this.actionLabel(g);if(l==='WEAR'){this.enter('wear',g);return true;}if(l){const v=this.site.fork;if(!g.access.begin(v,true))this.sit(g,v);return true;}return false;}
 onEnterInterior(id,g){if(id===ROOM){this.clockOn();this.morning(g);}if(this.company)this.company.gather(g);}
 onLeaveInterior(id,g){if(id===ROOM)this.crew=[];if(this.company)this.company.gather(g);}
 // He has one thing to do today.
 doorShut(id,g){
  if(this.phase==='drive'&&id===STOP||['fetch','dressed'].includes(this.phase)&&id===ROOM)return false;
  if(g&&!g.interior&&!(this.hush>0)){this.hush=2.5;g.emit('toast',{text:'Not now. Larry needs his job back.'});}return true;
 }
 blocked(){return false;}
 drive(dt,input,g){if(this.phase!=='chase'||!g.inCar||g.car!==this.site.fork||!this.run)return false;this.run.drive(dt,input);return true;}

 // ---- What the camera looks at ----------------------------------------------------
 cameraTarget(g,w,h){
  const e=this.state.elapsed,p=this.phase,tall=w<h,close=(k=1)=>clamp(Math.min(w/(430/k),h/(330/k)),.7,1.6);
  if(p==='met'||p==='double')return {x:7056,y:3716+(tall?30:14),zoom:clamp(Math.min(w/400,h/330),.75,1.6),lead:0};
  if(p==='gates'){const f=this.site.fork,k=ease((e-2.5)/1.1)-ease((e-5.4)/1);return {x:7070+(f.x-7070)*k,y:3676+(tall?30:10)+(f.y-3676)*k,zoom:clamp(Math.min(w/(470-90*k),h/(360-60*k)),.7,1.6),lead:0};}
  if(p==='chase'){const f=this.site.fork,small=h<520;return {x:f.x+Math.cos(f.a)*46,y:f.y+Math.sin(f.a)*(small?26:46)+(tall?40:8),zoom:clamp(Math.min(w/(tall?560:900),h/(small?430:500)),.62,1.1),lead:0};}
  if(p==='trap'||p==='ufo'){const c=this.trap.at,k=p==='ufo'?ease(e/1.2):0;return {x:c.x,y:c.y+(tall?20:4),zoom:clamp(Math.min(w/(560-150*k),h/(430-130*k)),.6,1.45+.4*k),lead:0};}
  if(p==='out'&&(this.marks.at!=null||e<2.6)){const q=g.player,l=this.larry;return {x:(q.x+l.x)/2,y:(q.y+l.y)/2+(tall?30:6),zoom:close(),lead:0};}
  if(p==='out')return {x:(g.player.x+this.larry.x)/2,y:(g.player.y+this.larry.y)/2+(tall?30:6),zoom:close(),lead:0};
  return null;
 }
 roomView(g,w,h){
  if(['cafe','come'].includes(this.phase)&&g.interior===STOP)return {x:w<h?858:810,y:h<520?500:478,zoom:clamp(Math.min(w/420,h/360),.9,1.6)};
  if(g.interior===ROOM&&(this.phase==='wear'||this.phase==='dressed'&&this.state.elapsed<3))return {x:w<h?g.player.x:500,y:Math.min(g.player.y+24,240),zoom:clamp(Math.min((w-36)/1000,(h-120)/720),.75,1.4)};
  return null;
 }
 // Nobody hears the yard from indoors, or the other way about.
 voices(g){
  const all=[...super.voices(g)],add=(v,id)=>{if(v&&!(v.wait>0))all.push({actor:v.actor,text:v.text,id:id+v.text,exact:true});};
  if(!(this.line&&dist(this.line.actor||g.actor,this.rant?.actor||g.actor)<60))add(this.rant,'job-rant-');add(this.shout,'job-shout-');
  for(const [i,actor] of (this.bang||[]).entries())all.push({actor,text:'!',id:'job-bang-'+i,exact:true});
  return all.filter(v=>v.player||(v.actor.interior||null)===(g.interior||null)&&!v.actor.passenger||v.actor.passenger);
 }

 // ---- Every frame -------------------------------------------------------------------
 step(dt,g){
  const s=this.state,p=s.phase,e=s.elapsed+=dt,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o});this.clock+=dt;if(this.locked)g.time+=dt;this.hush-=dt;
  this.speak(dt);if(this.shout){if(this.shout.wait>0)this.shout.wait-=dt;else if((this.shout.left-=dt)<=0)this.shout=null;}
  if(p==='cafe')this.cafe(dt,g);
  else if(p==='come')this.come(dt,g);
  else if(p==='drive'){if(!this.fetchHim(dt,g))this.company.step(g,dt);this.ride(dt,g);}
  else if(p==='met')this.met(dt,g);
  else if(p==='fetch'||p==='dressed')this.about(dt,g);
  else if(p==='wear'){
   for(const w of this.crew)this.site.patrol(w,dt);this.at('zip',.25,()=>sound('zip'));this.at('on',.5,()=>{g.player.kit='larry';sound('found');});
   g.player.a=-PI/2+(e>.35&&e<.95?(e-.35)/.6*PI*2:0);g.player.lift=e>.5&&e<.9?Math.sin((e-.5)/.4*PI)*9:0;if(e>1.35){g.player.lift=0;for(const w of [...this.crew,...this.site.yard])w.cool=0;this.enter('dressed',g);}
  }
  else if(p==='double')this.double(dt,g);
  else if(p==='gates')this.gates(dt,g,sound);
  else if(p==='dash')this.dash(dt,g);
  else if(p==='chase'){this.site.fork.empty=false;this.boarding(dt,g);this.run.step(dt);if(this.run.ripe)this.enter('trap',g);}
  else if(p==='trap')this.closing(dt,g);
  else if(p==='ufo')this.saucer(dt,g,sound);
  else if(p==='out')this.leaving(dt,g,sound);
 }
 idle(dt,g){super.idle(dt);if(this.phase==='cafe')this.larry.a=-PI/2+Math.sin(this.clock*.8)*.12;}
 cafe(dt,g){const l=this.larry,q=g.player;q.a+=turn(Math.atan2(l.y-q.y,l.x-q.x)-q.a)*Math.min(1,dt*9);if(this.state.elapsed>.35)this.talk(g,'cafe','NENE VALLEY TRUCK STOP');}
 come(dt,g){
  const e=this.state.elapsed,l=this.larry,q=g.player;q.a+=turn(Math.atan2(l.y-q.y,l.x-q.x)-q.a)*Math.min(1,dt*9);
  // Up off the bench, coffee and all.
  if(e>6.2){this.marks.up??=[l.x,l.y];const f=clamp((e-6.2)/.42),to=this.marks.to??=[[858,484],[826,484],[900,484],[790,484]].map(([x,y])=>({x,y})).sort((a,b)=>(dist(a,q)<26)-(dist(b,q)<26))[0];l.x=this.marks.up[0]+(to.x-this.marks.up[0])*f;l.y=this.marks.up[1]+(to.y-this.marks.up[1])*f;l.lift=Math.sin(f*PI)*14;l.a=PI/2;}
  if(e>6.75){l.lift=0;this.enter('drive',g);}
 }
 // If he has got himself stuck behind the vans, he finds the gap on his own.
 fetchHim(dt,g){
  const q=g.player,l=this.larry,far=!g.interior&&!g.riding&&!l.passenger&&inWorks(q)&&q.y>3638&&l.y<3640&&dist(l,q)<620;this.late=far?(this.late||0)+dt:0;if(this.late<3.2)return false;
  stroll(l,l.y<3490&&Math.abs(l.x-GATE.x)>4?{x:GATE.x,y:3490}:{x:GATE.x,y:3660},130,dt);return true;
 }
 ride(dt,g){
  const c=this.company,car=g.actor,two=g.story.two,free=!this.line&&!this.chat.length;
  if(g.riding&&!fits(car)&&!g.access.sequence&&Math.abs(car.speed)<60&&dist(car,this.larry)<220&&this.once('seats'))this.tell(this.larry,JOB_SAYS.seats,2.2,.2);
  if(c.seated&&free){
   if(this.once('where'))this.lines(JOB_SAYS.where,.35,.5);
   else if(two.parked&&dist(car,PARKED.bed)<300&&this.once('lorry'))this.lines(JOB_SAYS.lorry,.3,0);
   else if(dist(car,GATE)<900&&this.once('barred'))this.tell(this.larry,JOB_SAYS.barred,2.6,0);
  }
  // Pull up on the marker and that is them there: out they both get.
  const gone=dist(car,PARK);if(gone>190)this.here=false;this.shy=(this.shy||0)-dt;
  if(c.seated&&!this.here&&gone<82&&Math.abs(car.speed)<20&&!g.access.sequence&&this.shy<=0){this.shy=1.5;if(g.access.begin(g.car,false))this.here=true;}
  const q=g.player,l=this.larry;if(!g.interior&&!g.riding&&!g.access.sequence&&!c.out&&!l.passenger&&!c.ways[0].leap&&inWorks(q)&&q.y>3638&&l.y>3604&&dist(l,q)<130)this.enter('met',g);
 }
 met(dt,g){
  const e=this.state.elapsed,q=g.player,l=this.larry,s=this.site;stroll(q,MEET.lewis,120,dt,MEET.lewis.a);stroll(l,MEET.larry,110,dt,MEET.larry.a);
  let there=true;for(const [i,k] of ['boss','w1','w2'].entries())if(e<.25+i*.07||!stroll(s[k],MEET[k],96,dt,MEET[k].a))there=false;
  if(there)this.marks.there??=e;if(this.marks.there!=null){this.at('talk',this.marks.there+.25,()=>this.lines(JOB_SAYS.met,.25,0));if(e>this.marks.there+1&&!this.line&&!this.chat.length)this.enter('fetch',g);}
  if(e>12&&this.marks.there==null)this.meeting();
 }
 // He shouts. Larry stands there. It goes on for as long as it has to.
 ranting(dt,g){
  const r=this.rant;if(r){if((r.left-=dt)<=0)this.rant=null;return;}if((this.gap=(this.gap??1.4)-dt)>0)return;
  if(g.interior||dist(g.actor,this.larry)>640){this.gap=.5;return;}const [who,text]=RANT[this.turnRant++%RANT.length];this.rant={actor:this.actor(who),text,left:1.2+text.length*.043};this.gap=who==='larry'?.45:1.1;
  if(who==='boss')this.rage=1;
 }
 about(dt,g){
  const p=this.phase,s=this.site,q=g.player,inside=g.interior===ROOM,list=inside?this.crew:s.yard;this.ranting(dt,g);
  this.rage=Math.max(0,(this.rage||0)-dt*1.6);s.boss.lift=this.rage>.55?Math.abs(Math.sin(this.rage*18))*5:0;s.boss.a=PI+Math.sin(this.clock*5)*.08;this.larry.a=Math.sin(this.clock*1.3)*.12;s.boss.fist=this.rage>0?.5+Math.sin(this.clock*16)*.5:0;
  if(inside)for(const w of this.crew)s.patrol(w,dt);
  // Whoever is nearest has something to say about it.
  this.nag=(this.nag||0)-dt;for(const w of list){w.cool=(w.cool||0)-dt;const d=dist(w,q);if(d<128&&!g.interior===!inside&&(w.busy>0||w.cool>0&&w.cool>15.4))w.a+=turn(Math.atan2(q.y-w.y,q.x-w.x)-w.a)*Math.min(1,dt*8);
   if(d<(inside?118:135)&&w.cool<=0&&this.nag<=0&&!this.shout&&(inside||!g.riding)){const lines=p==='dressed'?WELCOME:TELL_OFF;this.shout={actor:w,text:lines[(this.told++)%lines.length],left:2.4,wait:0};w.busy=2.2;w.cool=18;this.nag=2.7;if(p==='dressed')w.waves=1.6;}
   if(w.waves>0)w.waves-=dt;}
  if(p==='dressed'&&!g.interior&&!g.riding&&!g.access.sequence&&dist(q,MARK)<38)this.enter('double',g);
 }
 double(dt,g){
  const e=this.state.elapsed,s=this.site,q=g.player,m=this.marks;this.rant=null;this.shout=null;s.boss.lift=0;s.boss.fist=0;stroll(q,MARK,110,dt,MARK.a);
  this.at('go',.5,()=>this.lines(JOB_SAYS.double,.3,0));
  if(m.go&&!this.line&&!this.chat.length&&e>1.2)m.hang??=e;const t=m.hang==null?-1:e-m.hang;
  if(m.hang==null){s.boss.a=PI;s.w1.a=s.w2.a=PI;}
  if(t>0&&t<.5)for(const p of s.crew)p.a+=turn(Math.atan2(q.y-p.y,q.x-p.x)-p.a)*Math.min(1,dt*12);
  if(t>.35&&!m.bang){m.bang=true;this.bang=s.crew;g.emit('grandmaReveal');}
  if(m.bang)for(const p of s.crew)p.lift=t<.75?Math.sin((t-.35)/.4*PI)*11:0;
  if(t>1.9){this.bang=null;this.talk(g,'double','NENE WORKS');}
 }
 gates(dt,g,sound){
  const e=this.state.elapsed,s=this.site;this.bang=null;for(const p of s.crew)p.lift=0;
  this.at('horn',.1,()=>sound('gateHorn'));this.at('motor',.5,()=>sound('gateMotor'));s.shut=Math.max(s.shut*(e>.6?1:0),ease((e-.6)/1.7));this.at('stop',2.3,()=>sound('gateStop'));
  if(e>.7&&e<2.6)g.player.a+=turn(-PI/2-g.player.a)*Math.min(1,dt*9);if(e>3)g.player.a+=turn(Math.atan2(s.fork.y-g.player.y,s.fork.x-g.player.x)-g.player.a)*Math.min(1,dt*9);
  const beat=[3.75,4.35,4.95].map(t=>clamp(1-Math.abs(e-t-.22)/.24));this.pulse=Math.max(...beat);s.fork.raise=this.pulse*2.6;[3.75,4.35,4.95].forEach((t,i)=>this.at('beat'+i,t,()=>sound('found',{level:.55,rate:1.1+i*.08})));
  if(e>6.5){this.pulse=0;s.fork.raise=0;this.enter('dash',g);}
 }
 dash(dt,g){
  const s=this.site,e=this.state.elapsed,m=this.marks;if(m.got!=null){this.pulse=0;if(e>m.got+1.5)this.again(g);return;}
  this.pulse=.35+.3*Math.sin(e*5);this.boarding(dt,g);s.fork.empty=!(g.inCar&&g.car===s.fork);
  this.wait-=dt;if(this.wait<=0&&!this.line&&!this.chat.length&&this.told2<WAITING.length){const [who,text]=WAITING[this.told2++];this.say(s[who],text,1.7);this.wait=1.9;}
  for(const w of s.yard)w.greeted=false;
  if(g.inCar&&g.car===s.fork&&!g.access.sequence){this.pulse=0;this.slip('chase',g);this.run.mount();g.living.offShift=true;return;}
  this.run.step(dt);
  // Too slow. Back to the shouting.
  const by=!g.access.sequence&&!g.riding&&this.run.nab();if(by){m.got=e;for(const v of s.machines)v.speed=0;this.chat=[];this.shout=null;this.say(s[by.who]||s.boss,NABBED,1.6);g.family.heelys.stop();g.resetDrivingInputs?.(true);g.emit('lockInput');g.emit('grandmaReveal');}
 }
 // Whoever is driving speaks from the driving seat.
 say(p,text,seconds){if(p&&p.visible===false){const m=this.site?.machines.find(m=>m.who&&this.site[m.who]===p);if(m)p=m;}super.say(p,text,seconds);}
 closing(dt,g){
  const s=this.site,c=this.trap,f=s.fork,l=this.larry,m=this.marks;const all=c.step(dt);Object.assign(g.player,{x:f.x,y:f.y,a:f.a});
  // Larry has been jogging after them the whole time.
  if(!m.jog&&c.t>.8){const v=g.beast.view,off=v&&(l.x<v.left-30||l.x>v.right+30||l.y<v.top-40||l.y>v.bottom+40),solid=(x,y,r)=>c.solid(x,y,r);let from={x:l.x,y:l.y},path=null;
   if(off||dist(l,f)>700)for(const k of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,PI]){const a=Math.atan2(l.y-f.y,l.x-f.x)+k;for(let d=360;d<1000&&!path;d+=40){const q={x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d};if(v&&q.x>v.left-26&&q.x<v.right+26&&q.y>v.top-30&&q.y<v.bottom+30||solid(q.x,q.y,13))continue;const way=footRoute(q,this.ringside(c),solid,12,18,900);if(way){from=q;path=way;}break;}if(path)break;}
   path??=footRoute(from,this.ringside(c),solid,12,18,1200)||[this.ringside(c)];Object.assign(l,from);m.jog=path;}
  if(m.jog)this.jog(l,m.jog,185,dt,f);
  if(all&&m.off==null){m.off=this.state.elapsed;const side=[1,-1].map(k=>({x:f.x-Math.sin(f.a)*34*k,y:f.y+Math.cos(f.a)*34*k})).find(q=>!c.solid(q.x,q.y,12))||{x:f.x,y:f.y+34};m.side=side;this.drivers=c.crowd();this.stand(g,{x:f.x,y:f.y,a:PI/2});const v=f;this.unpark(g);Object.assign(v,{speed:0,empty:true});s.fork=v;s.sound(g,f,'doorShut');}
  if(m.off!=null){const t=this.state.elapsed-m.off,u=clamp(t/.4),q=g.player;q.x=f.x+(m.side.x-f.x)*u;q.y=f.y+(m.side.y-f.y)*u;q.lift=Math.sin(u*PI)*14;q.a=PI/2;const set=this.gatherRound(dt);if(!m.placed&&set){m.placed=true;m.jog=[this.ringside(c)];}if(t>1&&m.placed&&!m.jog?.length||t>7)this.enter('ufo',g);}
 }
 ringside(c){const taken=c.ring||c.jobs.map(j=>j.a);let best=0,gap=-1;for(let i=0;i<24;i++){const a=i*PI/12,n=Math.min(...taken.map(t=>Math.abs(turn(t-a))),9);if(n>gap&&!c.solid(c.at.x+Math.cos(a)*92,c.at.y+Math.sin(a)*92,13)){gap=n;best=a;}}return {x:c.at.x+Math.cos(best)*92,y:c.at.y+Math.sin(best)*92};}
 jog(p,path,speed,dt,look){if(!path.length){p.a+=turn(Math.atan2(look.y-p.y,look.x-p.x)-p.a)*Math.min(1,dt*8);return true;}if(stroll(p,path[0],speed,dt))path.shift();return false;}
 // Down they all get.
 gatherRound(dt){
  let set=true;for(const [i,p] of (this.drivers||[]).entries()){
   if(p.run){if(!this.jog(p,p.run,190,dt,this.trap.at))set=false;continue;}
   p.hopT=(p.hopT||0)+dt;const u=clamp((p.hopT-i*.09)/.42);p.x=p.from.x+(p.land.x-p.from.x)*u;p.y=p.from.y+(p.land.y-p.from.y)*u;p.lift=Math.sin(u*PI)*16;p.a=u<1?Math.atan2(p.land.y-p.from.y,p.land.x-p.from.x):p.face;if(u<1)set=false;}
  return set;
 }
 // It is not a UFO.
 saucer(dt,g,sound){
  const e=this.state.elapsed,s=this.site,q=g.player,b=s.boss,w=this.drivers.find(p=>p!==b&&(p===s.w1||p===s.w2))||s.w1,T=JOB_SAYS,m=this.marks;this.gatherRound(dt);q.lift=0;
  const all=[...this.drivers,this.larry],at=this.trap.at;
  this.at('end',.3,()=>this.say(b,T.end,2.1));this.at('fire',2.7,()=>this.say(b,T.firewo,1.5));this.at('ufo',4.3,()=>this.say(null,T.ufo,2));
  this.at('where',6.3,()=>{this.say(w,T.where2,1.7);sound('alert',{level:.5});});
  const back=e<9.2?ease((e-6.35)/.3):1-ease((e-9.2)/.45);if(e>6.2&&e<10)for(const [i,p] of all.entries()){const face=Math.atan2(at.y-p.y,at.x-p.x);p.a=face+PI*back+(back>.9?Math.sin(e*4+i*1.7)*.35:0);const t=e-6.32-i*.03;p.lift=t>0&&t<.34?Math.sin(t/.34*PI)*13:0;}
  if(e<6.2)q.a=PI/2+Math.sin(e*1.7)*.12;
  if(e>7&&e<7.8){const u=(e-7)/.8;q.a=PI/2+u*PI*4;q.lift=Math.sin(u*PI)*9;}
  this.at('zip',7,()=>sound('zip'));if(e>7.45&&!m.off){m.off=e;delete g.player.kit;s.litter={x:q.x,y:q.y,to:{x:q.x+30,y:q.y+20},t:0};sound('whoosh',{level:.5});}if(s.litter)s.litter.t+=dt;
  if(e>7.8&&e<9.2)q.a=PI/2;
  this.at('none',9.9,()=>this.say(b,T.nothing,3));if(e>9.9)q.a+=turn(Math.atan2(b.y-q.y,b.x-q.x)-q.a)*Math.min(1,dt*6);
  this.at('kid',13.3,()=>{this.say(b,T.kid,2.4);});this.at('took',16,()=>this.say(w,T.took,2.9));this.at('here',19.1,()=>this.say(this.larry,T.here,1.8));this.at('not',21.1,()=>this.say(w,T.not,2));
  if(e>19)w.a+=turn(Math.atan2(this.larry.y-w.y,this.larry.x-w.x)-w.a)*Math.min(1,dt*7);if(e>23.5)this.enter('out',g);
 }
 // To the gate, and no further.
 leaving(dt,g,sound){
  const e=this.state.elapsed,m=this.marks,q=g.player,l=this.larry,s=this.site,end={x:7058,y:3672},solid=(x,y,r)=>{const was=s.ghost;s.ghost=false;const hit=g.worldBlocked(x,y,r);s.ghost=was;return hit;};if(s.litter)s.litter.t+=dt;if(this.drivers&&!m.path)this.gatherRound(dt);
  if(m.cut==null)this.at('told',.2,()=>this.say(s.boss,JOB_SAYS.out,3));
  if(!m.path&&(e>2.4||m.cut===-9)){m.path=footRoute(l,end,solid,13,20,2600)||[end];let long=dist(l,m.path[0]);for(let i=1;i<m.path.length;i++)long+=dist(m.path[i],m.path[i-1]);m.long=long;m.trail=[{x:q.x,y:q.y},{x:l.x,y:l.y}];if(m.cut===-9){m.at=e;}}
  if(!m.path)return;
  if(m.long>720&&m.cut==null&&e>4.6)m.cut=e;
  if(m.cut>0&&!m.moved&&e>m.cut+.45){m.moved=true;const back=this.fromEnd([l,...m.path],360);Object.assign(l,back.at);m.path=back.rest;const a=Math.atan2(l.y-m.path[0].y,l.x-m.path[0].x);let p={x:l.x+Math.cos(a)*36,y:l.y+Math.sin(a)*36};if(solid(p.x,p.y,11))p={x:l.x,y:l.y};Object.assign(q,p,{walk:0});m.trail=[p,{x:l.x,y:l.y}];this.home(g);m.at=e+.3;}
  if(m.at==null&&m.long<=720)m.at=e;
  if(m.at!=null&&e>m.at)this.at('talk',m.at+.35,()=>this.lines(JOB_SAYS.walk,.45,0));
  // Larry leads. Lewis follows in his footsteps.
  if(m.path.length){if(stroll(l,m.path[0],m.at==null?84:64,dt))m.path.shift();if(dist(m.trail.at(-1),l)>5)m.trail.push({x:l.x,y:l.y});}
  else{stroll(l,{x:7018,y:3676},70,dt,-.35);}
  if(m.path.length){while(m.trail.length>1&&dist(q,m.trail[0])<4)m.trail.shift();const gap=dist(q,l);if(gap>38)stroll(q,m.trail[0],Math.min(120,50+(gap-38)*4),dt);}
  else if(m.out==null)stroll(q,{x:GATE.x+2,y:3664},90,dt,-2.6);
  const there=!m.path.length&&dist(q,{x:GATE.x+2,y:3664})<4;if(there&&m.there==null&&!this.line&&!this.chat.length&&this.marks.talk){m.there=e;this.lines(JOB_SAYS.bye,.35,.3);}
  if(m.there!=null&&m.open==null&&e>m.there+.6&&!this.line&&!this.chat.length){m.open=e;sound('gateMotor');}
  if(m.open!=null){s.shut=1-ease((e-m.open)/1.5);if(e>m.open+1.5)this.at('stop',0,()=>sound('gateStop',{level:.6}));if(e>m.open+1.35){m.out??=e;if(stroll(q,{x:OUTSIDE.x,y:OUTSIDE.y-34},104,dt)){this.finish(g);return;}s.wave=.5;l.a+=turn(Math.atan2(q.y-l.y,q.x-l.x)-l.a)*Math.min(1,dt*8);}}
  s.wave=Math.max(s.wave,0);
 }
 fromEnd(points,reach){let left=reach;for(let i=points.length-1;i>0;i--){const a=points[i],b=points[i-1],d=dist(a,b);if(d>=left)return {at:{x:a.x+(b.x-a.x)*left/d,y:a.y+(b.y-a.y)*left/d},rest:points.slice(i).map(p=>({x:p.x,y:p.y}))};left-=d;}return {at:{x:points[0].x,y:points[0].y},rest:points.slice(1).map(p=>({x:p.x,y:p.y}))};}
 // While nobody is looking, everybody goes back to what they were doing.
 home(g){const s=this.site;for(const [i,k] of ['boss','w1','w2'].entries())Object.assign(s[k],{x:7250+i*46,y:3946+i*26,a:PI+.3,lift:0,visible:true,held:false});s.yard=s.yard.filter(w=>w.beat);for(const w of s.yard)w.held=false;this.drivers=null;s.machines=s.machines.filter(m=>m.home&&!m.sunk||m.sunk);for(const m of s.machines)if(m.home&&!m.sunk)Object.assign(m,m.home,{speed:0,empty:true});}
}
// ---- Sat in the truck stop until somebody asks ------------------------------------
export class SadLarry{
 constructor(){this.larry=hand('sad-larry',LARRY_SAT,{interior:STOP,seated:true});this.seen=0;this.t=0;this.wait=1.2;this.left=0;}
 here(g){return g.interior===STOP&&jobWaiting(g.story.two,'larry');}
 near(g){return this.here(g)&&dist(g.player,this.larry)<74;}
 step(dt,g){
  if(!this.here(g)){this.seen=0;this.left=0;this.wait=1.2;return;}this.t+=dt;const two=g.story.two,l=this.larry;l.a=-PI/2+Math.sin(this.t*.7)*.1;l.lift=Math.max(0,Math.sin(this.t*9))*(this.left>0?1.4:0);
  if((this.seen+=dt)>.5&&!two.state.jobs.larry.found){two.state.jobs.larry.found=true;g.emit('save');}
  this.left-=dt;if((this.wait-=dt)<=0&&dist(g.player,l)<420){this.left=2.4;this.wait=6.5;}
 }
 talk(g){
  if(g.family.active!=='lewis'){g.emit('extraDialog',{lines:[['Worker','NENE VALLEY TRUCK STOP',JOB_BRUSH,{exact:true,kit:'larry-real'}]]});return true;}
  const two=g.story.two;two.quest=new LarryJob();two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;
 }
 voices(g){return this.here(g)&&this.left>0?[{actor:this.larry,text:JOB_SAYS.sniff,id:'larry-sniff',exact:true}]:[];}
}
// ---- And at work, ever after --------------------------------------------------------
export class HappyLarry{
 constructor(){this.larry=hand('happy-larry',POST);this.wave=0;this.wait=0;this.left=0;this.n=0;}
 step(dt,g,site=null){
  const l=site?.larry||this.larry,d=g.interior?9999:dist(l,g.actor);this.actor=l;this.site=site;this.wave=Math.max(0,this.wave-dt);this.left-=dt;this.wait-=dt;if(d>1500)return;
  if(d<230){if(!(g.riding&&evade(g,l,dt,(x,y)=>!g.isBlocked(x,y,8))))l.a+=turn(Math.atan2(g.actor.y-l.y,g.actor.x-l.x)-l.a)*Math.min(1,dt*7);
   if(this.wait<=0&&g.family.active==='lewis'){this.wave=2.4;this.left=2.4;this.wait=14;this.text=AT_WORK[this.n++%AT_WORK.length];}}
  else l.a+=turn(POST.a+Math.sin(g.time*.4)*.5-l.a)*Math.min(1,dt*3);
 }
 voices(g){return this.left>0&&!g.interior?[{actor:this.actor,text:this.text,id:'larry-work-'+this.text,exact:true}]:[];}
}
export {STOP_DOOR,GATES,SHUT,body,boxNear,FORK};
