// "Worth Every Penny": a father who cannot stretch to a tree, a shop that sells
// them, and a sleigh with no reindeer. Nobody tells the player what to do about
// it. The family, the shop and the sleigh are part of the town and carry on by
// themselves; the short scenes in between are the job.
import {Errand} from './errand.mjs?v=134';
import {hand} from './larry-site.mjs?v=139';
import {jobWaiting} from './odd-jobs-two.mjs?v=139';
import {INTERIORS} from './interiors.mjs?v=139';
import {footRoute} from './foot-route.mjs?v=96';
import {withinVehicle} from './walk-clearance.mjs?v=139';
import {bodyShape,bodyContact} from './impact-physics.mjs?v=139';
import {freeDoor} from './vehicle-access.mjs?v=139';
import {SLEIGH_BAR} from './towing.mjs?v=139';
import {sayAmbient} from './speech.mjs?v=139';
import {WORTH_LIGHTS} from './worth-lights.mjs?v=139';
import {DOOR,DAD,LAWN,GIRLS,SNOWMAN,MARK,SLEIGH_REST,PITCHES,EYE,SHOP,TILL,STAFF} from './worth-plan.mjs?v=139';
import {WORTH_JOB,TROUBLED,CHAT,SIGH,TREE,SNOW,TAG,TILL_SAYS,POTTER,AFTER,PASSING,ARRIVE,MEET,LAUGH,WISH} from './worth-script.mjs?v=139';
const PI=Math.PI,TAU=PI*2,DAY=1440,UP=-PI/2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),rand=(a,b)=>a+Math.random()*(b-a),any=l=>l[Math.floor(Math.random()*l.length)];
const face=(p,o,dt,k=8)=>{p.a+=turn(Math.atan2(o.y-p.y,o.x-p.x)-p.a)*Math.min(1,dt*k);};
export const ROPE={n:10,gap:7.4};
// Anything with four wheels and a boot. Not a kart, not a racing car, not a lorry.
export const pulls=v=>!!v&&!v.cab&&!v.trailer&&!v.crushed&&!v.fixed&&!['kart','f1','bike','moto'].includes(v.type)&&!['lorry','trailer','forklift','sleigh'].includes(v.model);
export class Worth{
 constructor(two){
  this.two=two;this.t=0;this.dad=hand('worth-dad',DAD,{kit:'father',color:'#4a6274',visible:true});
  this.girls=GIRLS.map((p,i)=>hand('worth-girl-'+i,p,{kit:i?'girl-b':'girl-a',color:i?'#e2ab3c':'#d5688f',small:true,a:i?PI:0,visible:true,wait:rand(.3,1.2),arm:0,flinch:0,crouch:0,goal:null,aim:null}));
  this.staff=hand('worth-staff',STAFF,{kit:'treeshop',color:'#7f4a35',visible:true});
  this.line=null;this.queue=[];this.balls=[];this.puffs=[];this.snowy=false;this.it=0;this.chat=3;this.sigh=2;this.overhear=0;this.here=false;this.wished=0;this.away=true;this.n=0;this.hug=0;
  this.body=null;this.armed=true;this.ropes=null;this.sway={x:0,y:0,vx:0,vy:0};this.was=null;this.rest=0;this.touching=new Set();this.passing=1;this.last=null;this.jolt=0;
 }
 get job(){return this.two.state.jobs.worth;}
 get mine(){return this.two.quest?.id==='worth'?this.two.quest:null;}
 get waiting(){return jobWaiting(this.two,'worth');}
 get happy(){return !!this.job.done||!!this.mine?.happy;}
 get towing(){return !!this.body?.cab;}
 get eye(){const s=this.body;return {x:s.x+Math.cos(s.a)*EYE,y:s.y+Math.sin(s.a)*EYE};}
 // Indoors, once there is something on its way.
 get about(){const j=this.job;return this.two.phase==='free'&&this.two.state.passed.includes('A Day at the Pod')&&!this.two.finale&&!(j.paid&&!j.done);}
 solid(g){const s=this.body,c=s?.cab;return (x,y,r)=>g.worldBlocked(x,y,r)||Math.hypot(x-SNOWMAN.x,y-SNOWMAN.y)<SNOWMAN.r+r||!!s&&withinVehicle(s,x,y,r)||!!c&&withinVehicle(c,x,y,r);}
 // On foot, round whatever is in the way.
 go(p,to,speed,dt,g){
  if(!p.way||dist(p.way.to,to)>3)p.way={to:{x:to.x,y:to.y},path:footRoute(p,to,this.solid(g),8,10,1400)||[{x:to.x,y:to.y}]};
  const path=p.way.path;let left=speed*dt;while(path.length&&left>0){const q=path[0],d=dist(p,q),n=Math.min(d,left);if(d>.5){p.a+=turn(Math.atan2(q.y-p.y,q.x-p.x)-p.a)*Math.min(1,dt*12);p.x+=(q.x-p.x)/d*n;p.y+=(q.y-p.y)/d*n;p.walk+=n/(p.small?11:16);}left-=n;if(d<=n+.5)path.shift();else break;}
  if(path.length)return false;p.way=null;return true;
 }
 say(actor,text,seconds=1.3+text.length*.052){this.line={actor,text,left:seconds};}
 // ---- Every frame -------------------------------------------------------------
 step(dt,g){
  const j=this.job,q=this.mine,inside=g.interior===SHOP;this.t+=dt;this.g=g;this.jolt=Math.max(0,this.jolt-dt*2.4);
  this.day(dt,g,j);this.tow(dt,g,j,q);
  if(q&&q.phase!=='chat')return;
  this.speak(dt);
  if(inside){this.shop(dt,g,j);return;}
  const on=this.about;if(on&&!this.here){this.settle(g);}this.here=on;for(const p of [this.dad,...this.girls])p.visible=on;if(!on||g.interior){if(!on||this.line?.actor!==this.staff)this.line=null;this.queue=[];return;}
  const near=dist(g.mapActor,this.dad);if(near>1500){this.balls=[];this.puffs=[];if(j.done&&near>1500)this.away=true;return;}
  this.play(dt,g);if(q)return;
  if(dist(this.dad,DAD)>3)this.go(this.dad,DAD,62,dt,g);
  else{const to=this.waiting&&near<150&&!g.riding?g.player:null;if(to)face(this.dad,to,dt,5);else this.dad.a+=turn((j.done?.25:PI/2-.35)+Math.sin(this.t*.5)*.3-this.dad.a)*Math.min(1,dt*3);}
  if(this.waiting&&near<240&&!j.found){j.found=true;g.emit('save');}
  if(this.two.duty)return;
  if(this.waiting&&near<230&&!this.line&&(this.sigh-=dt)<=0){this.say(this.dad,SIGH,1.7);this.sigh=8.5;}
  // Only for somebody who hangs about.
  if(j.met&&!j.done){if(near>330){this.overhear=Math.max(this.overhear,2.4);}else if((this.overhear-=dt)<=0&&!this.line&&!this.queue.length){for(const [who,text,s] of TREE)this.queue.push([who==='dad'?this.dad:this.girls[0],text,s]);this.overhear=26;this.asking=TREE.reduce((n,l)=>n+l[2]+.35,0);}}
  if(j.done){if(near>430)this.away=true;else if(near<(g.riding?300:210)&&this.away&&!this.line){this.away=false;this.queue=[[this.dad,WISH,1.9],[this.girls[this.n++%2],WISH,1.9]];}}
 }
 speak(dt){if(this.line&&(this.line.left-=dt)<=0){this.line=null;this.gap=.35;}if(!this.line&&this.queue.length&&(this.gap=(this.gap||0)-dt)<=0)this.say(...this.queue.shift());}
 settle(g){if(this.job.done&&this.mine)return;Object.assign(this.dad,DAD,{way:null,lift:0});this.girls.forEach((p,i)=>Object.assign(p,GIRLS[i],{way:null,goal:null,lift:0}));this.balls=[];this.puffs=[];}
 // ---- Two girls and a front lawn --------------------------------------------------
 pick(g,i,snow,from){const solid=this.solid(g),mid=(LAWN.x0+LAWN.x1)/2;for(let k=0;k<14;k++){const x=snow?i?rand(mid+16,LAWN.x1):rand(LAWN.x0,mid-16):rand(LAWN.x0,LAWN.x1),y=rand(LAWN.y0,LAWN.y1);if(from&&Math.hypot(x-from.x,y-from.y)<62)continue;if(!solid(x,y,11)&&Math.hypot(x-this.dad.x,y-this.dad.y)>26)return {x,y};}return null;}
 play(dt,g){
  const wet=g.clock.light.wet,snow=wet>(this.snowy?.015:.05),near=dist(g.mapActor,this.dad);if(snow!==this.snowy){this.snowy=snow;for(const p of this.girls)Object.assign(p,{goal:null,aim:null,wait:rand(.2,.9)});}
  this.chat-=dt;const quip=(p,list)=>{if(this.chat>0||this.line||this.queue.length||near>260||this.two.duty||this.waiting&&near<90)return;this.say(p,any(list),1.5);this.chat=rand(6,10);};
  // Stood still for once, because she has asked him something.
  if(this.asking>0){this.asking-=dt;for(const p of this.girls){p.lift=0;p.arm=0;face(p,this.dad,dt);}face(this.dad,this.girls[0],dt,6);this.fly(dt,g,near);return;}
  this.girls.forEach((p,i)=>{
   // Back to the lawn first, wherever they have been.
   if(p.back||p.x<LAWN.x0-18||p.x>LAWN.x1+18||p.y<LAWN.y0-12||p.y>LAWN.y1+12){p.goal=p.aim=null;p.lift=0;p.back=!this.go(p,GIRLS[i],84,dt,g);return;}
   const o=this.girls[1-i];p.arm=Math.max(0,p.arm-dt*3);p.flinch=Math.max(0,p.flinch-dt*2.6);p.lift=p.flinch>0?Math.sin(p.flinch*PI)*7:0;
   if(snow){
    if(p.goal){if(this.run(p,p.goal,88,dt,g)){p.goal=null;p.wait=rand(.25,1);}return;}
    p.wait-=dt;if(!p.aim){p.aim=o;p.crouch=.55;}face(p,o,dt,10);if((p.crouch-=dt)>0||p.wait>0)return;
    const d=dist(p,o),time=.34+d/520;this.balls.push({x:p.x,y:p.y,z:12,from:{x:p.x,y:p.y},to:{x:o.x+rand(-17,17),y:o.y+rand(-17,17)},age:0,time,high:13+d*.12,at:o,by:p});p.arm=1;p.aim=null;p.goal=this.pick(g,i,true);p.wait=rand(.2,.8);return;
   }
   // Tag: one of them is always it, and always a little bit slower.
   if(this.it===i){p.goal={x:o.x,y:o.y};p.rest=(p.rest||0)-dt;if(p.rest>0){face(p,o,dt);return;}this.run(p,p.goal,83,dt,g);if(dist(p,o)<17){this.it=1-i;o.rest=1.25;o.goal=p.goal=null;p.arm=1;o.flinch=.7;quip(p,TAG);}return;}
   if(!p.goal){p.goal=this.pick(g,i,false,o);if(!p.goal)return;}
   if(this.run(p,p.goal,77+Math.sin(this.t*1.3+i)*13,dt,g)||dist(p,o)<44&&dist(p.goal,o)<dist(p,o))p.goal=null;
  });
  this.fly(dt,g,near,quip);
 }
 run(p,to,speed,dt,g){const d=dist(p,to);if(d<3)return true;const n=Math.min(d,speed*dt),x=p.x+(to.x-p.x)/d*n,y=p.y+(to.y-p.y)/d*n;if(this.solid(g)(x,y,9)||Math.hypot(x-this.dad.x,y-this.dad.y)<20&&Math.hypot(x-this.dad.x,y-this.dad.y)<dist(p,this.dad)){return true;}p.a+=turn(Math.atan2(to.y-p.y,to.x-p.x)-p.a)*Math.min(1,dt*11);p.x=x;p.y=y;p.walk+=n/9;return false;}
 fly(dt,g,near,quip){
  for(const b of this.balls){
   b.age+=dt;const u=Math.min(1,b.age/b.time);b.x=b.from.x+(b.to.x-b.from.x)*u;b.y=b.from.y+(b.to.y-b.from.y)*u;b.z=11*(1-u)+Math.sin(u*PI)*b.high;if(u<1)continue;b.done=true;const hit=dist(b,b.at)<14;if(hit)b.at.flinch=1;
   this.puffs.push({x:b.x,y:b.y-(hit?7:0),age:0,big:hit});if(near<420)g.emit('workshopSound',{kind:'snowball',options:{level:(hit?.42:.3)*(1-near/470),rate:rand(.98,1.2)}});if(quip&&Math.random()<.5)quip(hit?b.by:b.at,hit?[SNOW[0],SNOW[0]]:[SNOW[1]]);else if(quip&&hit)quip(b.at,[SNOW[2],SNOW[3]]);
  }
  this.balls=this.balls.filter(b=>!b.done);for(const q of this.puffs)q.age+=dt;this.puffs=this.puffs.filter(q=>q.age<.6);
 }
 // ---- The farm shop ------------------------------------------------------------------
 ringed(g){const j=this.job;return !!j.met&&!j.paid&&!this.two.duty&&g.interior===SHOP;}
 shop(dt,g,j){
  const d=dist(g.player,this.staff);if(d<210)face(this.staff,g.player,dt,4);else this.staff.a+=turn(PI/2+Math.sin(this.t*.6)*.35-this.staff.a)*Math.min(1,dt*3);
  if(this.line&&this.line.actor!==this.staff)this.line=null;this.queue=[];if(this.two.duty)return;
  if(this.ringed(g)&&dist(g.player,TILL)<25){if(this.two.quest)this.two.dropQuest(g);this.line=null;this.two.quest=new WorthJob('till');this.two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return;}
  if(!this.line&&d<380&&(this.potter=(this.potter??1.2)-dt)<=0){const first=j.done&&!this.asked;if(first)this.asked=true;this.say(this.staff,first?AFTER:POTTER[this.n++%POTTER.length]);this.potter=9;}
 }
 // ---- A day later ----------------------------------------------------------------------
 day(dt,g,j){
  const now=g.clock.weather.day*DAY+g.clock.minutes,gone=g.clock.mode==='dynamic'&&g.clock.staged==null?this.last==null?0:clamp(now-this.last,0,DAY):dt*1.2;this.last=now;
  WORTH_LIGHTS.on=!!j.done&&!!j.lit;if(!j.done)return;const far=dist(g.mapActor,DAD)>1300;
  if(!j.lit){j.left=Math.max(0,(j.left??DAY)-gone);if(j.left<=0&&far){j.lit=true;delete j.left;WORTH_LIGHTS.on=true;g.emit('save');}}
  // They have dragged it onto the lawn. It is not going anywhere now.
  if(far&&this.body&&(dist(this.body,SLEIGH_REST)>1||Math.abs(turn(this.body.a-SLEIGH_REST.a))>.01))this.put(g,SLEIGH_REST);
 }
 // ---- The sleigh --------------------------------------------------------------------------
 put(g,p){const s=this.body;Object.assign(s,{x:p.x,y:p.y,a:p.a,speed:0});this.ropes=null;this.was=null;this.armed=true;Object.assign(this.job.sleigh??={},{x:s.x,y:s.y,a:s.a});g.impacts.clear(s);}
 room(g,p){const s={type:'traffic',model:'sleigh',...p};return ![-46,-16,16,46].some(d=>g.isBlocked(p.x+Math.cos(p.a)*d,p.y+Math.sin(p.a)*d,20))&&![...g.vehicles,...g.bikes,...g.traffic].some(v=>v!==this.body&&v.visible!==false&&bodyContact(s,v,9));}
 home(g){return PITCHES.find(p=>this.room(g,p))||PITCHES[0];}
 deliver(g){const j=this.job;j.paid=true;this.make(g,this.home(g));}
 make(g,p){this.body={type:'traffic',model:'sleigh',key:'street-sleigh',name:'Sleigh',trailer:null,fixed:true,cab:null,color:'#b3202c',speed:0,x:p.x,y:p.y,a:p.a,rig:this};this.put(g,p);g.access.cars.push(this.body);}
 hitch(g){
  const s=this.body,c=g.car;if(s.cab||!g.inCar||g.circuit.active||g.interior||this.two.duty||g.destroyed||g.repair||!pulls(c))return;
  const back=bodyShape(c).length/2+4,p={x:c.x-Math.cos(c.a)*back,y:c.y-Math.sin(c.a)*back},e=this.eye,d=dist(p,e);if(!this.armed){if(d>80)this.armed=true;return;}
  if(d>34||Math.abs(turn(c.a-s.a))>1.05||Math.abs(c.speed)>150)return;
  s.cab=c;c.trailer=s;s.geo={...SLEIGH_BAR,back};s.hx=e.x;s.hy=e.y;s.slack={x:e.x-p.x,y:e.y-p.y};s.lost=false;c.speed*=.2;this.jolt=1;g.emit('a2Sound',{kind:'hitch'});this.knock(g,.5,true);g.emit('save');
 }
 release(){const s=this.body,c=s?.cab;if(!s)return;if(c)c.trailer=null;s.cab=null;s.lost=false;s.slack=null;s.geo=null;s.speed=0;this.armed=false;}
 // The only time anything on it makes a noise.
 knock(g,k,quiet=false){
  this.sway.vx+=rand(-1,1)*60*k;this.sway.vy+=(Math.random()<.5?-1:1)*(40+60*k);if(quiet||this.rest>0)return;this.rest=.38;g.emit('a2Sound',{kind:'bells',level:clamp(.3+k*.7,.3,1),rate:rand(.96,1.05)});
 }
 tow(dt,g,j,q){
  if(!j.paid){if(this.body)this.drop(g);return;}
  if(!this.body)this.make(g,j.sleigh??(j.done?SLEIGH_REST:this.home(g)));const s=this.body;if(!g.access.cars.includes(s))g.access.cars.push(s);
  this.rest=Math.max(0,this.rest-dt);const c=s.cab;
  if(c&&(s.lost||c.crushed||c.hoisted||g.circuit.active||g.destroyed&&g.car===c||!g.vehicles.includes(c)||s.recall&&!(g.inCar&&g.car===c)||this.two.duty&&!q))this.release();
  // Back to the farm, but never while anybody is looking.
  if(!s.cab&&!j.done&&(s.recall||this.two.duty&&!q)){const at=this.home(g);if(dist(s,at)<150)s.recall=false;else if(dist(g.mapActor,s)>950&&dist(g.mapActor,at)>950){this.put(g,at);s.recall=false;g.emit('save');}}
  if(j.done)s.recall=false;
  if(s.slack){const k=Math.exp(-dt*9);s.slack.x*=k;s.slack.y*=k;if(Math.hypot(s.slack.x,s.slack.y)<.05)s.slack=null;}
  if(!j.done&&!q)this.hitch(g);
  Object.assign(j.sleigh??={},{x:s.x,y:s.y,a:s.a});
  this.swing(dt,g,s);this.trail(s);if(s.cab&&!this.two.duty)this.admire(dt,g,s);
  // "Pull up outside." Nothing cleverer than that.
  if(s.cab&&!q&&!this.two.duty&&g.inCar&&g.car===s.cab&&!g.wanted&&!g.pursuitActive&&Math.abs(g.car.speed)<30&&Math.min(dist(g.car,MARK),dist(s,MARK))<80){if(this.two.quest)this.two.dropQuest(g);this.two.quest=new WorthJob('home');this.two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');}
 }
 drop(g){const s=this.body;this.release();const i=g.access.cars.indexOf(s);if(i>=0)g.access.cars.splice(i,1);this.body=null;this.ropes=null;}
 // Everything on it is only tied down so well.
 swing(dt,g,s){
  const w=this.sway,h=clamp(dt,1/240,1/20),v=this.was?{x:(s.x-this.was.x)/h,y:(s.y-this.was.y)/h}:{x:0,y:0},near=dist(g.mapActor,s)<900;
  if(this.was&&this.was.v&&near){
   const ax=v.x-this.was.v.x,ay=v.y-this.was.v.y,cs=Math.cos(s.a),sn=Math.sin(s.a),f=clamp(ax*cs+ay*sn,-160,160),l=clamp(ay*cs-ax*sn,-160,160);w.vx-=f*.55;w.vy-=l*.75;const hard=Math.hypot(ax,ay);if(hard>78&&hard<1500)this.knock(g,clamp((hard-78)/170,.1,1));
   if(s.cab&&s.scrape&&Math.hypot(v.x,v.y)>40&&!this.scraping){this.scraping=true;this.knock(g,.35);}if(!s.scrape)this.scraping=false;
  }
  this.was={x:s.x,y:s.y,v};for(const k of ['x','y']){const vk='v'+k;w[vk]+=(-w[k]*150-w[vk]*5.5)*h;w[k]=clamp(w[k]+w[vk]*h,-5,5);}
  if(!near){this.touching.clear();return;}
  // Somebody has driven into it, or walked into it.
  const now=new Set();for(const o of [...g.traffic,...g.cops,...g.vehicles,...g.bikes])if(o!==s&&o!==s.cab&&o.visible!==false&&dist(o,s)<140&&bodyContact(s,o,4)){now.add(o);if(!this.touching.has(o)&&Math.abs((o.roadSpeed??o.speed??0))+Math.abs(s.speed||0)>14)this.knock(g,clamp((Math.abs(o.roadSpeed??o.speed??0)+Math.abs(s.speed||0))/260,.2,1));}
  if(!g.riding&&!g.interior&&!this.two.duty&&g.playerMoving&&withinVehicle(s,g.player.x,g.player.y,12)){now.add(g.player);if(!this.touching.has(g.player))this.knock(g,.12);}
  this.touching=now;
 }
 // Two strings of lights that did not fit, dragging along behind.
 trail(s){
  const cs=Math.cos(s.a),sn=Math.sin(s.a),at=(u,v)=>({x:s.x+cs*u-sn*v,y:s.y+sn*u+cs*v});
  this.ropes??=[-1,1].map(k=>Array.from({length:ROPE.n},(_,i)=>at(-56-i*ROPE.gap*.94,k*(13+Math.sin(i*.9+k)*3.4))));
  this.ropes.forEach((r,i)=>{r[0]=at(-56,(i?1:-1)*13);for(let k=1;k<r.length;k++){const a=r[k-1],b=r[k],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(d>ROPE.gap){b.x=a.x+dx/d*ROPE.gap;b.y=a.y+dy/d*ROPE.gap;}else if(d<ROPE.gap*.45){b.x=a.x+dx/d*ROPE.gap*.45;b.y=a.y+dy/d*ROPE.gap*.45;}}});
 }
 get track(){const s=this.body;return s?{x:s.x-Math.cos(s.a)*50,y:s.y-Math.sin(s.a)*50,a:s.a}:null;}
 admire(dt,g,s){
  if((this.passing-=dt)>0||Math.hypot(this.was?.v?.x||0,this.was?.v?.y||0)<12)return;const p=[...g.peds,...g.living.townNPCs].filter(p=>!p.hop&&!(p.barkTime>0)&&p.visible!==false&&dist(p,s)<185).sort((a,b)=>dist(a,s)-dist(b,s))[0];if(!p){this.passing=.3;return;}
  sayAmbient(p,PASSING[this.n++%2]);this.passing=4.5;
 }
 // ---- What he can do about it ---------------------------------------------------------
 near(g){return this.waiting&&!this.two.duty&&!g.interior&&!g.riding&&!g.family.arriving&&this.dad.visible&&dist(g.player,this.dad)<58;}
 ring(g){return this.here&&this.waiting&&!this.two.duty&&!g.interior;}
 talk(g){if(this.two.quest)this.two.dropQuest(g);this.line=null;this.queue=[];this.two.quest=new WorthJob('chat');this.two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;}
 objective(g){
  const j=this.job,s=this.body;if(!j.paid||j.done||!s||this.two.phase!=='free'||this.two.duty)return null;
  const n={story:true,act:2,mission:0,oddJob:true,missionTitle:WORTH_JOB,totalSteps:2,kind:'interact'};
  if(!s.cab){const e=this.eye,o={...n,step:1,progress:.4,title:'Hitch up the sleigh.',hint:g.inCar&&!pulls(g.car)?'You’ll need an ordinary car.':g.riding?'Reverse up to the front of it.':'Reverse a car up to the front of it.'};return g.interior?{...o,...INTERIORS[g.interior].exit,room:g.interior}:{...o,x:e.x+Math.cos(s.a)*14,y:e.y+Math.sin(s.a)*14};}
  const o={...n,step:2,progress:.6};
  if(g.interior)return {...o,title:'Return to the Troubled Father.',hint:'The sleigh’s outside.',...INTERIORS[g.interior].exit,room:g.interior};
  if(!g.inCar||g.car!==s.cab)return {...o,kind:'car',title:'Get back in the car.',hint:'The sleigh won’t pull itself.',x:s.cab.x,y:s.cab.y};
  return {...o,progress:.75,title:'Return to the '+TROUBLED+'.',hint:g.wanted?'Lose the police first.':dist(g.car,MARK)<700?'Pull up outside his house.':'Take him the sleigh.',x:MARK.x,y:MARK.y};
 }
 voices(g){const l=this.line;return l&&(l.actor===this.staff?g.interior===SHOP:!g.interior&&l.actor.visible!==false)?[{actor:l.actor,text:l.text,id:'worth-'+l.text,exact:true}]:[];}
}
// ---- The bits where everybody stops ---------------------------------------------------
export class WorthJob extends Errand{
 id='worth';oddJob=true;unsaved=true;who=null;
 constructor(phase){super();this.state={phase,elapsed:0,said:{}};Object.assign(this,{chat:[],line:null,marks:{},clock:0,queued:false,till:phase==='till',cash:200,paying:false,black:0,happy:false});}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get locked(){return true;}
 get cinematic(){return this.phase!=='till';}
 get scene(){return null;}
 get fade(){return this.black;}
 get worth(){return this.game.story.two.worth;}
 snapshot(){return {id:this.id,phase:this.phase};}
 retry(){return false;}
 blocked(){return false;}
 drive(){return false;}
 onEnterInterior(){}
 onLeaveInterior(){}
 doorShut(){return false;}
 objective(){return null;}
 actionLabel(){return '';}
 act(){return false;}
 sceneDone(){}
 end(g){g.player.lift=0;}
 begin(g){this.game=g;const w=this.worth,p=this.phase;g.wanted=0;if(p==='till')TILL_SAYS.forEach(([who,text,s],i)=>this.tell(who==='me'?null:w.staff,text,s,i?.35:.45));if(p==='home'){g.car.speed=0;this.car=g.car;this.places(g);}}
 // Him, the till, and room above for what they are saying.
 roomView(g,w,h){return this.till?{x:285,y:w<h?165:112,zoom:clamp(Math.min(w/400,h/330),.9,1.35)}:null;}
 cameraTarget(g,w,h){
  const k=this.worth,p=this.phase;
  if(p==='chat'){const zoom=clamp(Math.min(w/430,h/330),.95,1.5);return {x:(k.dad.x+g.player.x)/2,y:(k.dad.y+g.player.y)/2+h*(w<h?.17:.2)/zoom,zoom,lead:0};}
  if(p==='out'){const s=k.body,zoom=clamp(Math.min(w/370,h/250),.9,1.75);return {x:s.x+8,y:s.y+20,zoom,lead:0};}
  if(p==='home'){const s=k.body,m=this.meet,hug=this.marks.run!=null?ease((this.state.elapsed-this.marks.run)/1.4):0,zoom=clamp(Math.min(w/(w<h?360:470),h/300),.8,1.6)*(1+hug*.28),y=(DOOR.y-8+s.y+26)/2;return {x:s.x*.4+m.x*.6+(m.x-s.x)*.4*hug,y:y+(m.y-y)*hug*.8,zoom,lead:0};}
  return null;
 }
 // Where there is room to stand round it, on the side nearest the house.
 places(g){
  const w=this.worth,s=w.body,solid=w.solid(g),side=Math.abs(Math.sin(s.a))*58+Math.abs(Math.cos(s.a))*22,y=s.y-side;
  const spot=(x,v)=>{for(const d of [0,16,-16,32,-32,50,-50,70,-70])if(!solid(x+d,v,10))return {x:x+d,y:v};return {x,y:v};};
  const mx=clamp(s.x,2300,2440);this.meet=spot(mx,y-56);this.at0=spot(this.meet.x-24,this.meet.y);this.at1=spot(this.meet.x+24,this.meet.y);this.spots=[spot(mx-46,y-19),spot(mx+46,y-19)];
 }
 dialogueDone(key,g){if(key!=='worth-chat')return false;const j=this.worth.job,two=g.story.two;j.found=j.met=true;this.worth.overhear=3;two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');return true;}
 idle(dt,g){super.idle(dt);if(this.phase==='chat'){this.worth.t+=dt;this.worth.play(dt,g);this.worth.line=null;}}
 voices(g){return super.voices(g);}
 step(dt,g){
  const e=this.state.elapsed+=dt,w=this.worth,q=g.player,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o});this.clock+=dt;g.time+=dt;this.speak(dt);
  if(this.phase==='chat'){
   face(w.dad,q,dt,7);face(q,w.dad,dt,9);
   if(e>.65&&!this.queued){this.queued=true;const me=g.family.name,lines=CHAT.map(([who,text])=>[who==='me'?me:TROUBLED,'',text,{exact:true}]);lines.at(-1)[3].after='story:a2-worth-chat';g.emit('extraDialog',{lines});}
  }else if(this.phase==='till')this.tillStep(dt,g,e,sound);
  else if(this.phase==='out'){this.black=1-ease((e-.15)/1.1);q.a+=turn(Math.atan2(w.body.y-q.y,w.body.x-q.x)-q.a)*Math.min(1,dt*6);if(e>3){g.story.two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');}}
  else if(this.phase==='home')this.homeStep(dt,g,e,sound);
 }
 // £200, all of it, one pound at a time.
 tillStep(dt,g,e,sound){
  const w=this.worth,q=g.player,m=this.marks;if(dist(q,TILL)>1.5)this.walk(q,TILL,90,dt);else{q.walk=0;q.a+=turn(UP-q.a)*Math.min(1,dt*9);}w.staff.a+=turn(PI/2-w.staff.a)*Math.min(1,dt*7);
  if(!this.line&&!this.chat.length&&m.pay==null&&e>1){m.pay=e+.25;}
  if(m.pay!=null&&m.dark==null){const t=e-m.pay,u=clamp(t/2.5),was=Math.ceil(this.cash);this.cash=Math.max(0,200*(1-u*u*(3-2*u)));this.paying=t>0&&t<2.9;if(Math.ceil(this.cash)<was&&(m.tick=(m.tick||0)-dt)<=0){m.tick=.06;sound('cashTick',{rate:.9+u*.35,level:.8});}
   if(u>=1)this.at('ding',0,()=>sound('cashIn',{level:.75}));if(t>3.9)m.dark=e;}
  if(m.dark!=null){const t=e-m.dark;this.black=ease(t/.7);
   if(t>.72)this.at('gone',0,()=>{w.deliver(g);this.till=false;g.interior=null;g.insideShop=false;const s=w.body,solid=w.solid(g),up=Math.cos(s.a),at=[[8,46],[-20,50],[40,50],[8,-46],[-40,56]].map(([u,v])=>({x:s.x+Math.cos(s.a)*u+Math.sin(s.a)*v*(up<0?1:-1),y:s.y+Math.sin(s.a)*u-Math.cos(s.a)*v*(up<0?1:-1)})).find(p=>!solid(p.x,p.y,11))||{x:s.x,y:s.y+50};Object.assign(q,at,{a:UP,walk:0});g.syncPookie?.();g.emit('scene');});
   for(const [at,kind,o] of [[.8,'thud',{level:.45}],[1.25,'zip',{rate:.8}],[1.7,'thud',{level:.35,rate:1.25}],[2.1,'zip',{rate:.95}],[2.5,'hitch',{level:.6,rate:1.1}]])if(t>at)this.at('n'+at,0,()=>sound(kind,o));
   if(t>3.1){this.state.phase='out';this.state.elapsed=0;this.marks={};this.black=1;}}
 }
 // Nobody about. And then everybody.
 homeStep(dt,g,e,sound){
  const w=this.worth,[a,b]=w.girls,d=w.dad,s=w.body,q=g.player,m=this.marks,door=()=>g.emit('door',{kind:'shop'}),out=p=>Object.assign(p,DOOR,{visible:true,a:PI/2,lift:0,way:null,flinch:0,arm:0,walk:0});
  const c=this.car;c.speed=0;w.queue=[];w.line=null;
  this.at('one',.8,()=>{door();out(a);d.visible=b.visible=false;});this.at('two',1.2,()=>out(b));
  if(m.run==null){
   if(m.one&&!m.a)m.a=w.go(a,this.spots[0],142,dt,g);if(m.two&&!m.b)m.b=w.go(b,this.spots[1],136,dt,g);
   if(m.a&&m.b&&m.look==null){m.look=e;ARRIVE.forEach(([who,text,sec],i)=>this.tell(who==='girl'?a:b,text,sec,i?.25:.15));}
   for(const [i,p] of [a,b].entries())if(m[i?'b':'a']){const wild=m.out==null?1:.25;p.a+=turn((m.met!=null?Math.atan2(d.y-p.y,d.x-p.x):Math.atan2(s.y-p.y,s.x+(i?18:-18)-p.x)+Math.sin(e*2.6+i*2)*.5)-p.a)*Math.min(1,dt*7);p.lift=m.met!=null?0:Math.max(0,Math.sin(e*8.5+i*1.9))*7*wild;}
  }
  if(m.look!=null&&m.out==null&&!this.line&&!this.chat.length){m.out=e+.15;}
  if(m.out!=null&&e>m.out){
   this.at('dad',0,()=>{door();out(d);});
   if(m.dadIn==null&&w.go(d,this.at0,70,dt,g))m.dadIn=e;
   if(e>m.out+.55){
    if(!m.hop){const p=freeDoor(g,c)||freeDoor(g,c,41)||{x:c.x,y:c.y-36,a:UP};m.hop={from:{x:c.x,y:c.y},to:{x:p.x,y:p.y},t:0};g.unseatVehicle(p);if(c.temporary){c.abandoned=0;g.access.detach(c);}Object.assign(q,m.hop.from,{walk:0});}
    if(m.hop.t<1){const h=m.hop;h.t=Math.min(1,h.t+dt/.31);const f=h.t*h.t*(3-2*h.t);q.x=h.from.x+(h.to.x-h.from.x)*f;q.y=h.from.y+(h.to.y-h.from.y)*f;q.a=Math.atan2(h.to.y-h.from.y,h.to.x-h.from.x);q.lift=Math.sin(h.t*PI)*9;q.way=null;}
    else if(m.meIn==null){q.lift=0;if(w.go(q,this.at1,96,dt,g))m.meIn=e;}
   }
   if(m.dadIn!=null&&m.run==null)face(d,m.meIn!=null?q:s,dt,6);if(m.meIn!=null)face(q,d,dt,8);
   if(m.dadIn!=null&&m.meIn!=null&&m.met==null){m.met=e;MEET.forEach(([who,text,sec],i)=>this.tell(who==='me'?null:d,text,sec,i?i===3?.7:.35:.4));}
  }
  // That was the last thing anybody needed to say.
  if(m.met!=null&&m.run==null&&this.line?.text===MEET.at(-1)[1]){m.run=e;this.happy=true;}
  if(m.run!=null)this.hugStep(dt,g,e,[a,b],d,q);
 }
 hugStep(dt,g,e,girls,d,q){
  const w=this.worth,m=this.marks;face(q,d,dt,8);
  // Out of the way of the feet.
  if(dist(q,d)<46){const a=Math.atan2(q.y-d.y,q.x-d.x),n=34*dt;q.x+=Math.cos(a)*n;q.y+=Math.sin(a)*n;q.walk+=n/16;}
  if(m.hug==null){m.in??=[];girls.forEach((p,i)=>{p.lift=0;const to={x:d.x-13,y:d.y+(i?11:-11)};if(!m.in[i])m.in[i]=w.go(p,to,150,dt,g);else face(p,d,dt,12);});if(m.in[0]&&m.in[1]){m.hug=e;m.spin=girls.map(p=>Math.atan2(p.y-d.y,p.x-d.x));m.th=0;}return;}
  // Both of them, off the ground, and round.
  const t=e-m.hug,up=ease(t/.4)*(1-ease((t-3.05)/.4));m.th+=dt*6.4*ease(t/.7)*(1-ease((t-2.5)/.8));w.hug=up;d.a=m.th+PI*.5;d.lift=Math.abs(Math.sin(m.th))*1.5*up;
  girls.forEach((p,i)=>{const want=i?PI/2:-PI/2,base=m.spin[i]+turn(want-m.spin[i])*ease(t/.5),k=base+m.th,r=15+(1-up)*3+ease((t-3.45)/.4)*9;p.x=d.x+Math.cos(k)*r;p.y=d.y+Math.sin(k)*r;p.a=k+PI;p.lift=11*up;p.walk=e*5*up;});
  if(!this.line||t>.9)this.at('haha',m.hug+.5,()=>this.say(m.above={x:d.x,y:d.y-20},LAUGH,2));
  if(t>4.15)this.finish(g);
 }
 finish(g){
  const two=g.story.two,w=this.worth,j=w.job;Object.assign(j,{found:true,met:true,paid:true,done:true,left:DAY});w.hug=0;w.release();w.here=true;w.away=false;for(const p of [w.dad,...w.girls])Object.assign(p,{lift:0,way:null,goal:null,wait:1.4,rest:1.4,visible:true});w.dad.a=0;
  this.end(g);two.quest=null;g.resetDrivingInputs?.(true);g.emit('oddJobComplete',{title:WORTH_JOB,respect:0,totalRespect:0,tally:'Merry Christmas.'});g.emit('save');
 }
}
