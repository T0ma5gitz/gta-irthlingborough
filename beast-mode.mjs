// Gertrude 2.0 on the road. Quicker, happier off it, and not especially bothered
// by anything parked in front of her: she climbs on, drives over and carries on.
// Lorries are the exception. Nobody is ever hurt: they are out and shaking a fist
// long before the roof meets the seats.
import {bodyContact,bodyShape} from './impact-physics.mjs?v=151';
import {nodes,adjacent} from './terrain.mjs?v=148';
import {trafficRoad,lanePose} from './traffic.mjs?v=148';
import {resetTrafficDriver} from './traffic-driver.mjs?v=153';
import {FITTING,fitted} from './pod-cars.mjs?v=151';
import {CAR_SPAWNS} from './borough-layout.mjs?v=148';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const CRUSH={gone:10,blink:8.7,keep:.86};
const TOO_BIG=new Set(['lorry','trailer','london-bus','boxvan','sleigh']);
export const heavy=v=>!!(v.cab||v.trailer||TOO_BIG.has(v.model)||TOO_BIG.has(v.type)||v.racer);
const GRIPES=['My no-claims bonus!','I’d only just washed that!','It’s a rental!','That was my mum’s!','I had shopping in there!','Oi! Come back here!','I was PARKED!'];
const POLICE=['That’s police property!','Not the new one!','The sergeant’s going to kill me.','Oi! STOP!'];
let gripe=0;
// Waking her up: three goes on the starter, and then everybody knows about it.
// First she has to become herself: tyres, cage, lights.
export const BOOT={fit:1.9,fold:1.15,cranks:[[2.15,.95],[3.35,1],[4.6,1.1]],caught:5.65,long:6.5,alarms:5};
// What clanks as each part arrives, or goes away again.
const PARTS=[['rear',FITTING.rear[0]+.05,FITTING.rear[1],'tyrePop',.94],['front',FITTING.front[0]+.05,FITTING.front[1],'tyrePop',1.06],['cage',FITTING.cage[0],FITTING.cage[1],'cageUnwrap',1],['bar',FITTING.bar[0]+.02,FITTING.bar[1],'lampBar',1]];
const QUIET=new Set(['kart','f1','bike','moto','police']);
export class BeastMode{
 constructor(g){this.g=g;this.wrecks=[];this.folk=[];this.lift=0;this.tip=0;this.roll=0;this.shake=0;this.push=0;this.flames=[];this.clock=0;this.crushed=0;this.boot=null;this.fold=0;this.ringing=[];this.view=null;this.hot=0;this.rest=0;this.drifting=false;this.roll2=0;this.pace=0;this.last=null;this.was=null;this.jolt=0;}
 // On during the finale, and afterwards whenever Charlie fancies it.
 get unlocked(){const two=this.g.story?.two;return !!two?.done&&(!two.quest||!!two.quest.oddJob);}
 get on(){const two=this.g.story?.two;return two?.quest&&!two.quest.oddJob?!!two.quest.beast:!!two?.done&&!!two.state.beast;}
 get active(){return this.on&&!this.g.circuit.active;}
 get driving(){return this.active&&this.g.inCar&&this.g.activeVehicle==='rs3';}
 // Only ever from a standstill: she needs a moment.
 get still(){return Math.abs(this.g.rs3.speed||0)<6;}
 toggle(){
  const g=this.g,two=g.story.two;if(!this.unlocked||!g.inCar||g.activeVehicle!=='rs3'||g.circuit.active||g.story.controlLocked||g.arrested||g.destroyed||g.repair||this.boot||this.fold>0||!this.still)return false;
  const on=two.state.beast=!two.state.beast;this.lift=this.tip=this.roll=0;g.rs3.speed=0;g.emit('a2Sound',{kind:'clank',level:.7});this.was=on?0:1;if(on){this.boot={t:0,crank:0,lamps:0,done:{}};this.fold=0;}else{this.fold=BOOT.fold;this.hush();}g.resetDrivingInputs?.(true);g.emit('save');return true;
 }
 // Fitted, but nothing under the bonnet has caught yet.
 get dead(){const q=this.g.story?.two?.quest;return q&&!q.oddJob?!!q.dead:!!this.boot&&!this.boot.done.caught;}
 get crank(){return this.g.story?.two?.finale?.crank||this.boot?.crank||0;}
 // How much of her is ordinary Gertrude: none of it, once everything is on.
 get peel(){const q=this.g.story?.two?.finale;if(q?.phase==='fitting')return q.peel;if(!this.on)return this.fold>0?1-this.fold/BOOT.fold:1;return this.boot?clamp(1-this.boot.t/BOOT.fit):0;}
 get fit(){return fitted(1-this.peel);}
 // Busy bolting things on, or taking them off.
 get changing(){return this.fold>0||!!this.boot&&this.boot.t<BOOT.fit;}
 // The bulbs themselves, and whether anybody would bother with them in daylight.
 get glow(){return this.boot?this.boot.lamps:1;}
 get lamps(){return this.g.clock.light.dark>.25?this.glow:0;}
 // Slow enough, and every knobble can be counted.
 get blur(){return clamp((this.pace-120)/190);}
 get wheels(){return {roll:this.roll2,blur:this.blur};}
 wake(dt){
  const g=this.g,b=this.boot,c=g.rs3,sound=(kind,o)=>g.emit('a2Sound',{kind,...o}),at=(key,when,fn)=>{if(!b.done[key]&&b.t>=when){b.done[key]=true;fn();}};if(!this.driving){this.boot=null;return;}
  b.t+=dt;c.speed=0;b.crank=0;for(const [i,[when,long]] of BOOT.cranks.entries()){at('crank'+i,when,()=>sound('starter',{rate:.94+i*.05}));if(b.t>when&&b.t<when+long)b.crank=Math.sin((b.t-when)*47)*(1-(b.t-when)/long*.35);}
  b.lamps=b.done.caught?clamp((b.t-BOOT.caught)/.3):b.crank?.12+.1*Math.random():0;
  at('caught',BOOT.caught,()=>{sound('beastStart');sound('exhaustBang');this.puff(1.5);this.smoke(7);g.emit('quake',{power:7});this.alarm();g.emit('beastAwake');});
  at('again',BOOT.caught+.5,()=>this.puff(.7));if(b.t>=BOOT.long)this.boot=null;
 }
 // Every car that can see her go off has an opinion. Five seconds, and that is that.
 alarm(){
  const g=this.g,c=g.rs3,v=this.view||{left:c.x-560,right:c.x+560,top:c.y-420,bottom:c.y+420},list=[...new Set([...g.traffic,...g.access.cars,...g.missionVehicles,...g.vehicles])];
  this.hush();this.ringing=list.filter(b=>b&&b!==c&&!b.crushed&&!b.trailer?.gone&&b.model!=='sleigh'&&b.visible!==false&&!b.hidden&&!b.police&&!b.criminal&&b.alarmAge==null&&!QUIET.has(b.type)&&b.x>v.left-30&&b.x<v.right+30&&b.y>v.top-30&&b.y<v.bottom+30)
   .sort((a,b)=>dist(a,c)-dist(b,c)).map((b,i)=>{const wait=.12+Math.min(.9,i*.13);return {v:b,t:-wait,end:BOOT.alarms-wait-.05-(i%3)*.35,every:.46+(i%4)*.035,rate:.9+(i*7%5)*.07,loud:i<5};});
 }
 ring(dt){
  // Heard from wherever the player is, which need not be anywhere near her.
  const me=this.g.actor,shut=!!this.g.interior;for(const a of this.ringing){a.t+=dt;if(a.t<0)continue;const over=a.t>=a.end||a.v.crushed||a.v.visible===false,on=!over&&a.t%a.every<a.every/2;const far=dist(a.v,me);if(on&&!a.on&&a.loud&&!shut&&far<1400)this.g.emit('a2Sound',{kind:'alarm',rate:a.rate,level:clamp(1-far/1000,far<1000?.12:.04,.75)});a.on=on;if(on)a.v.alarmLit=true;else delete a.v.alarmLit;a.over=over;}
  if(this.ringing.length)this.ringing=this.ringing.filter(a=>!a.over);
 }
 hush(){for(const a of this.ringing)delete a.v.alarmLit;this.ringing=[];}
 // Flat out, and then off it all at once. She clears her throat.
 cough(dt,input){
  const g=this.g,c=g.rs3,v=Math.abs(c.speed),slide=!!g.motion.sliding||!!input.brake&&v>150,top=g.topSpeed;this.rest=Math.max(0,this.rest-dt);
  if(c.speed>top*.85&&input.up)this.hot=.8;else this.hot=Math.max(0,this.hot-dt);const go=this.rest<=0&&(this.hot>0&&!input.up||slide&&!this.drifting&&v>top*.62);this.drifting=slide;
  if(!go)return;this.hot=0;this.rest=1.6;this.smoke(16);this.puff(.55);g.emit('a2Sound',{kind:'backfire',rate:.92+Math.random()*.16});
 }
 smoke(n=14){const g=this.g,c=g.rs3,ca=Math.cos(c.a),sa=Math.sin(c.a);for(let i=0;i<n;i++){const s=i%2?9:-9,life=.8+Math.random()*.75,back=24+Math.random()*70,side=(Math.random()-.5)*34;g.particles.push({kind:'smoke',source:'beast-backfire',x:c.x-ca*50-sa*s,y:c.y-sa*50+ca*s,vx:-ca*back-sa*side,vy:-sa*back+ca*side,life,duration:life,size:5+Math.random()*5,growth:21,opacity:.74});}}
 // The little ones, in time with the pops everybody can already hear.
 pop(){const beast=this.driving;this.flames.push({age:0,span:.17+Math.random()*.05,power:(beast?.62:.5)+Math.random()*.16,back:beast?48:39,wide:beast?9:10});}
 // What a crushed car no longer takes part in.
 ignores(a,b){return !!(a.crushed||b.crushed);}
 candidates(){const g=this.g;return [...g.traffic,...g.cops,...g.missionVehicles,...g.vehicles].filter(v=>v!==g.rs3&&!v.crushed&&v.visible!==false&&v.type!=='kart'&&Math.abs(v.x-g.rs3.x)<130&&Math.abs(v.y-g.rs3.y)<130&&(v.derby||!heavy(v)));}
 // Called as she moves, before anything has the chance to be solid.
 drive(dt,input){
  if(!this.driving)return;if(!this.boot)this.cough(dt,input);const g=this.g,c=g.rs3,v=Math.abs(c.speed);let on=0,side=0,nose=0;
  for(const b of this.candidates()){
   if(!bodyContact(c,b,7))continue;const dx=b.x-c.x,dy=b.y-c.y,ahead=(dx*Math.cos(c.a)+dy*Math.sin(c.a))*Math.sign(c.speed||1)>-18;
   // A gentle nudge is still a nudge. Lean on it and up she goes.
   if(v<34){if(input.up&&ahead)this.push+=dt;if(this.push<.3||!input.up)continue;c.speed=Math.max(c.speed,70);}
   this.push=0;this.crush(b);
  }
  for(const w of this.wrecks){const hit=bodyContact(c,w,-3);if(!hit)continue;const dx=w.x-c.x,dy=w.y-c.y,along=dx*Math.cos(c.a)+dy*Math.sin(c.a),across=-dx*Math.sin(c.a)+dy*Math.cos(c.a),k=1-Math.min(1,Math.hypot(along/84,across/52));on=Math.max(on,.35+k*.65);side+=clamp(across/30,-1,1);nose+=clamp(along/50,-1,1);if(v>40&&Math.random()<dt*34)this.sparks(w,2);if(on>.5&&v>30)c.speed*=Math.exp(-dt*.55);}
  const k=Math.min(1,dt*11);this.lift+=((on?8+on*9:0)-this.lift)*k;this.tip+=(-nose*.5*on-this.tip)*k;this.roll+=(-side*.75*on+Math.sin(this.clock*17)*.14*on-this.roll)*Math.min(1,dt*9);
 }
 // By Gertrude, usually. By anything heavy enough, if it comes to that.
 crush(b,c=this.g.rs3){
  const g=this.g,police=!!b.police,home={traffic:g.traffic.includes(b),cop:g.cops.includes(b),mission:g.missionVehicles.includes(b)||!!b.mission,parked:g.access.cars.includes(b)};
  const heading=Math.atan2(b.y-c.y,b.x-c.x),speed=c.speed;
  b.crushed={age:0,seed:Math.random()*99,home,squash:0,drift:{x:Math.cos(c.a)*speed*.16,y:Math.sin(c.a)*speed*.16,spin:clamp(Math.sin(heading-c.a)*1.1,-1,1)}};b.speed=0;b.roadSpeed=0;b.brokenLights=15;b.lightsOut=true;b.emergency=false;delete b.alarmAge;delete b.alarmLit;delete b.blink;
  g.impacts.clear(b);g.vehicleContacts.delete(b);
  if(home.traffic)g.traffic.splice(g.traffic.indexOf(b),1);if(home.cop)g.cops.splice(g.cops.indexOf(b),1);
  this.wrecks.push(b);this.crushed++;c.speed*=CRUSH.keep;if(c===g.rs3)this.shake=1;
  this.sparks(b,16,c);this.scraps(b);g.emit('a2Sound',{kind:'crunch',rate:.86+Math.random()*.3});g.emit('beastCrush',{police});if(c===g.rs3)g.story.two?.whoops?.(g);
  if(home.traffic||police&&!b.empty)this.bail(b,police);
 }
 bail(b,police){
  const g=this.g,c=g.rs3,a=c.a+(Math.sin(Math.atan2(b.y-c.y,b.x-c.x)-c.a)>=0?1:-1)*PI/2;let to=null;
  for(const d of [78,96,62,120])for(const t of [0,.5,-.5,1,-1,PI]){const q={x:b.x+Math.cos(a+t)*d,y:b.y+Math.sin(a+t)*d};if(!to&&!g.worldBlocked(q.x,q.y,13)&&Math.hypot(q.x-c.x,q.y-c.y)>58)to=q;}
  if(!to)to={x:b.x+Math.cos(a)*78,y:b.y+Math.sin(a)*78};
  const list=police?POLICE:GRIPES;this.folk.push({id:'bailed-'+this.crushed,name:'',role:police?'officer':'worker',kit:police?'police':'',x:b.x,y:b.y,a,walk:0,from:{x:b.x,y:b.y},to,age:0,lift:0,opacity:1,color:police?'#3b5475':['#b77c74','#7894ab','#8e8661','#766e8a'][this.crushed%4],trim:'#1d2735',text:this.crushed%2||police?list[gripe++%list.length]:null});
 }
 sparks(b,n,c=this.g.rs3){const g=this.g;for(let i=0;i<n;i++){const a=Math.random()*PI*2,p=50+Math.random()*190,life=.25+Math.random()*.4;g.collisionFX.add({x:(b.x+c.x)/2+(Math.random()-.5)*44,y:(b.y+c.y)/2+(Math.random()-.5)*30,z:6+Math.random()*8,life,total:life,vx:Math.cos(a)*p+Math.cos(c.a)*c.speed*.2,vy:Math.sin(a)*p+Math.sin(c.a)*c.speed*.2,vz:40+Math.random()*90,angle:a,spin:9,spark:true,player:true,size:1.4,color:'#ffcf72'});}}
 scraps(b){const g=this.g;for(let i=0;i<20;i++){const a=Math.random()*PI*2,p=40+Math.random()*130,shard=i%2===0;g.collisionFX.add({x:b.x+(Math.random()-.5)*50,y:b.y+(Math.random()-.5)*30,z:10,life:2,total:2,vx:Math.cos(a)*p,vy:Math.sin(a)*p,vz:50+Math.random()*90,angle:a,spin:Math.random()*40-20,shard,player:true,size:1.4+Math.random()*2.6,color:shard?'#b7e2eb':b.color||'#8d979d'});}}
 // A brief puff of flame from each pipe.
 puff(power=1){this.flames.push({age:0,span:.55*power,power});}
 // How far the wheels have been round, whoever or whatever is moving her.
 travel(dt){
  const c=this.g.rs3,l=this.last;this.last={x:c.x,y:c.y};if(!l||!(dt>0))return;const dx=c.x-l.x,dy=c.y-l.y,d=dx*Math.cos(c.a)+dy*Math.sin(c.a);if(Math.hypot(dx,dy)>90)return;
  this.roll2+=d;this.pace+=(Math.abs(d)/dt-this.pace)*Math.min(1,dt*12);
 }
 // Each part makes its own noise, coming or going.
 clatter(){
  const k=1-this.peel,was=this.was;this.was=k;if(was==null||was===k||Math.abs(k-was)>.3)return;const out=k<was;
  for(const [id,a,b,kind,rate] of PARTS)if(out?was>=b&&k<b:was<a&&k>=a){this.g.emit('a2Sound',{kind,rate:out?rate*(kind==='tyrePop'?.82:1.22):rate,level:out?.75:1});if(id!=='cage'){this.jolt=1;this.puffs(id);}}
  if(!out&&was<.8&&k>=.8){this.jolt=1.3;this.g.emit('quake',{power:4});}
 }
 puffs(id){if(id==='bar')return;const g=this.g,c=g.rs3,ca=Math.cos(c.a),sa=Math.sin(c.a),u=id==='rear'?-27:27;for(const s of [-1,1])for(let i=0;i<4;i++){const life=.35+Math.random()*.3,out=30+Math.random()*50,f=(Math.random()-.5)*50;g.particles.push({kind:'smoke',tone:'snow',source:'beast-fit',x:c.x+ca*u-sa*s*30,y:c.y+sa*u+ca*s*30,vx:-sa*s*out+ca*f,vy:ca*s*out+sa*f,life,duration:life,size:3+Math.random()*3,growth:18,opacity:.4});}}
 step(dt){
  const g=this.g;this.clock+=dt;this.travel(dt);this.jolt=Math.max(0,this.jolt-dt*4.5);this.fold=Math.max(0,this.fold-dt);if(this.boot)this.wake(dt);this.clatter();if(this.ringing.length)this.ring(dt);this.shake=Math.max(0,this.shake-dt*3);if(!this.driving){this.lift=Math.max(0,this.lift-dt*40);this.tip*=.8;this.roll*=.8;this.push=0;}else if(!g.riding||Math.abs(g.rs3.speed)<1)this.push=Math.max(0,this.push-dt);
  for(const f of this.flames)f.age+=dt;this.flames=this.flames.filter(f=>f.age<f.span);
  for(const w of this.wrecks){const k=w.crushed;k.age+=dt;k.squash=clamp(k.age/.16);const d=k.drift,slow=Math.exp(-dt*5);if(Math.hypot(d.x,d.y)>4&&!g.worldBlocked(w.x+d.x*dt,w.y+d.y*dt,22)){w.x+=d.x*dt;w.y+=d.y*dt;}w.a+=d.spin*dt*2.2;d.x*=slow;d.y*=slow;d.spin*=slow;}
  for(const w of this.wrecks.filter(w=>w.crushed.age>=CRUSH.gone))this.vanish(w);
  for(const p of this.folk){p.age+=dt;const u=clamp(p.age/.42);
   if(u<1){Object.assign(p,{x:p.from.x+(p.to.x-p.from.x)*u,y:p.from.y+(p.to.y-p.from.y)*u,lift:Math.sin(u*PI)*26});p.a=Math.atan2(p.to.y-p.from.y,p.to.x-p.from.x);}
   else{p.lift=p.age<3.4?Math.max(0,Math.sin(p.age*13))*2.4:0;p.a=Math.atan2(g.rs3.y-p.y,g.rs3.x-p.x);p.fist=p.age<4.4?.6+Math.sin(p.age*15)*.4:0;}
   p.opacity=clamp((CRUSH.gone-p.age)/1.2);}
  this.folk=this.folk.filter(p=>p.age<CRUSH.gone&&dist(p,g.rs3)<1700);
 }
 // Gone. Somebody else's car turns up somewhere else entirely, in one piece.
 vanish(w){
  const g=this.g,home=w.crushed.home;this.wrecks.splice(this.wrecks.indexOf(w),1);const mend=()=>{delete w.crushed;delete w.lightsOut;g.collisionFX.clear(w);w.hp=100;w.speed=0;};
  if(home.mission){w.visible=false;const i=g.access.cars.indexOf(w);if(i>=0)g.access.cars.splice(i,1);return;}
  if(home.traffic){
   mend();const me=g.mapActor;let best=null;for(let i=0;i<60&&!best;i++){const from=nodes[Math.floor(Math.random()*nodes.length)];if(from.x>7950||dist(from,me)<1500)continue;const list=adjacent(from,true);if(!list.length)continue;const leg=trafficRoad(from,list[Math.floor(Math.random()*list.length)]);if(!leg.edge||leg.length<160)continue;const t=.3+Math.random()*.4,p=lanePose(leg,t);if(!g.worldBlocked(p.x,p.y,24))best={...p,from:leg.from,to:leg.to,t,junction:null,turnDistance:null,roadPose:p,roadSpeed:70,pause:0};}
   if(best){Object.assign(w,best);resetTrafficDriver(w);g.traffic.push(w);}return;
  }
  if(home.cop)return;
  if(home.parked){const back=g.access.homes.get(w);if(back)g.access.pending.push(back);if(w.trailer)delete w.trailer;g.access.remove(w);return;}
  // One of the boys' own. It goes back where it lives.
  mend();if(CAR_SPAWNS[w.type]){Object.assign(w,CAR_SPAWNS[w.type]);g.emit('save');}
 }
 clear(){this.hush();this.boot=null;this.fold=0;this.was=null;for(const w of this.wrecks.slice())this.vanish(w);this.folk=[];this.lift=this.tip=this.roll=0;this.flames=[];}
 // How she sits: climbing, tipping, swaying, and never quite still.
 get pose(){
  const g=this.g,idle=this.driving&&!this.dead?Math.max(0,1-Math.abs(g.rs3.speed)/60):0,t=this.clock,l=this.lift;
  return {dx:Math.sin(t*71)*.42*idle,dy:Math.sin(t*83+1)*.42*idle-l*.55,angle:this.roll*.07+Math.sin(t*64)*.0035*idle+Math.sin(t*48)*.022*this.jolt,scale:1+l*.0062+this.jolt*.028,squashX:1-Math.abs(this.tip)*.075,squashY:1-Math.abs(this.roll)*.06,lift:l};
 }
}
export const BEAST_SPEED={top:131,reverse:125};
