// The slowest chase there has ever been: one forklift in front, a forklift, a
// dumper truck and a road roller behind, and nobody going to be told.
import {boxNear,boxesTouch,FORK,forkShapes,COVER} from './larry-plan.mjs?v=145';
import {footRoute,clearFootSegment} from './foot-route.mjs?v=96';
import {CHASE_SAYS,BUMPED,MY_CAR,FORM,STUCK,SMASHED,PASSING} from './larry-job-script.mjs?v=134';
import {ARRIVALS} from './larry-job-plan.mjs?v=145';
import {hand,stroll} from './larry-site.mjs?v=145';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const TOP=118,LONG=46,LATEST=74;
const body=m=>({x:m.x,y:m.y,a:m.a,w:m.length,h:m.width});
export class Chase{
 // On foot first: they come for him whether he has found the forklift or not.
 constructor(job,g,foot=false){
  this.foot=foot;this.job=job;this.site=job.site;this.g=g;this.t=0;this.trail=[{x:g.actor.x,y:g.actor.y}];this.smashed=0;this.told=0;this.quiet=0;this.passed=0;this.bump=0;this.jolt=0;this.crossed=new Set();
  for(const m of this.site.machines)Object.assign(m,{k:0,think:0,back:0,stuck:0,lost:0,sway:Math.random()*6});
 }
 get prey(){return this.foot?this.g.player:this.site.fork;}
 // He is aboard. Now it is fair.
 mount(){const f=this.site.fork;this.foot=false;this.t=0;this.trail=[{x:f.x,y:f.y}];for(const m of this.site.machines)Object.assign(m,{k:0,think:0,lost:0,back:0});}
 who(id){return this.job.actor(id);}
 say(id,text,secs=2,force=false){if(this.job.line&&!force||this.job.chat.length&&!force)return false;if(force)this.job.chat=[];this.job.say(this.who(id),text,secs);return true;}
 talk(lines){if(this.job.line||this.job.chat.length)return false;lines.forEach(([who,text],i)=>this.job.tell(this.who(who),text,1.9,i?.15:0));return true;}
 solid(x,y,r){return this.site.wall(this.g,x,y,r)||x>5700&&x<7000&&y<4200&&COVER.some(b=>boxNear(b,x,y,r));}
 // ---- His -------------------------------------------------------------------
 touching(f){
  for(const s of forkShapes(f,false)){const c=Math.cos(s.a),n=Math.sin(s.a);for(const [u,v] of [[1,1],[1,0],[1,-1],[0,1],[0,-1],[-1,1],[-1,0],[-1,-1]])if(this.site.wall(this.g,s.x+c*u*s.w/2-n*v*s.h/2,s.y+n*u*s.w/2+c*v*s.h/2,1))return true;}
  return false;
 }
 drive(dt,input){
  const g=this.g,f=this.site.fork,was={x:f.x,y:f.y,a:f.a};
  const want=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1);f.steer=(f.steer||0)+clamp(want-(f.steer||0),-3.8*dt,3.8*dt);
  if(input.down||input.brake)f.speed=f.speed>4?Math.max(0,f.speed-300*dt):input.down&&!input.brake?Math.max(-72,f.speed-130*dt):Math.min(0,f.speed+300*dt);
  else if(input.up)f.speed=Math.min(TOP,f.speed+(f.speed<0?300:120)*dt);
  else f.speed-=Math.sign(f.speed)*Math.min(Math.abs(f.speed),130*dt);
  // Deep sand is nobody's friend.
  const soft=this.site.sand(f);if(soft&&Math.abs(f.speed)>46){f.speed*=Math.exp(-dt*2.6);if(Math.random()<dt*22)this.site.dig(f,f.a+PI,2,90);}
  const a=f.a-f.steer*f.speed/FORK.radius*dt,front={x:f.x+Math.cos(f.a)*FORK.axle,y:f.y+Math.sin(f.a)*FORK.axle},k=1-Math.exp(-22*dt);
  f.vx=(f.vx||0)+(Math.cos(a)*f.speed-(f.vx||0))*k;f.vy=(f.vy||0)+(Math.sin(a)*f.speed-(f.vy||0))*k;
  f.x=front.x+f.vx*dt-Math.cos(a)*FORK.axle;f.y=front.y+f.vy*dt-Math.sin(a)*FORK.axle;f.a=turn(a);
  if(this.touching(f)&&!this.scrape(f,dt)){const before=this.touching(was);if(!before)Object.assign(f,was,{vx:0,vy:0});if(Math.abs(f.speed)>22)g.emit('a2Sound',{kind:'clank'});f.speed=before?f.speed*.5:-Math.sign(f.speed)*Math.min(24,Math.abs(f.speed)*.3);}
  if(f.speed<-6){this.beep=(this.beep||0)-dt;if(this.beep<=0){this.beep=.62;g.emit('a2Sound',{kind:'reversing'});}}else this.beep=.12;
  this.jolt=Math.max(0,this.jolt-dt*3.4);f.raise=Math.sin(this.jolt*PI)*1.3;
  this.ploughs(f,f.speed,true);Object.assign(g.player,{x:f.x,y:f.y,a:f.a});g.distance+=dist(f,was);
 }
 // Along the wall rather than stuck to it: this is meant to be fun.
 scrape(f,dt){
  const x=f.x,y=f.y;for(const d of [1.5,3,5])for(let i=0;i<8;i++){const a=f.a+PI/2+i*PI/4;f.x=x+Math.cos(a)*d;f.y=y+Math.sin(a)*d;if(!this.touching(f)){if(Math.abs(f.speed)>70&&!(this.scraped>0)){this.scraped=.5;this.g.emit('a2Sound',{kind:'clank',level:.6});}this.scraped=(this.scraped||0)-dt;f.speed*=Math.exp(-dt*1.4);return true;}}
  f.x=x;f.y=y;return false;
 }
 // Whatever is in the way of something with a motor.
 ploughs(v,speed,mine){
  const s=this.site,g=this.g,shapes=mine?forkShapes(v,false):[body(v)],a=v.a+(speed<0?PI:0),hits=(p,r)=>shapes.some(b=>boxNear(b,p.x,p.y,r));let hit=false;
  if(Math.abs(speed)<8)return false;
  for(const p of s.piles)if(!p.gone&&dist(p,v)<110&&hits(p,p.r-5)){s.smash(g,p,a,90+Math.abs(speed)*1.1);hit=true;if(mine){this.smashed++;v.speed*=.84;this.jolt=1;g.emit('quake',{power:4});if(this.smashed%5===1&&this.smashed>1)this.say('boss',SMASHED[this.told++%SMASHED.length],1.9);}}
  for(const l of s.loos)if(!l.down&&dist(l,v)<110&&hits(l,11)){const out=s.topple(g,l,a);hit=true;if(mine){v.speed*=.8;this.jolt=1;}g.emit('quake',{power:5});if(out)this.job.shout={actor:out.p,text:out.text,left:2.6,wait:.5};}
  if(!s.car.crushed&&s.car.visible!==false&&shapes.some(b=>boxesTouch(b,{x:s.car.x,y:s.car.y,a:s.car.a,w:84,h:38})))this.flatten(v,mine);
  return hit;
 }
 flatten(v,mine){
  const g=this.g;g.beast.crush(this.site.car,v);if(mine){this.jolt=1;v.speed=Math.max(Math.abs(v.speed),70)*Math.sign(v.speed||1);}g.emit('quake',{power:10});
  this.job.chat=[];this.job.say(this.who('boss'),MY_CAR,1.8);this.job.tell(this.who('w1'),FORM,1.9,.2);
 }
 // ---- Theirs ----------------------------------------------------------------
 step(dt){
  const g=this.g,f=this.prey,s=this.site;this.t+=dt;this.bump=Math.max(0,this.bump-dt);if(dist(this.trail.at(-1),f)>12)this.trail.push({x:f.x,y:f.y});
  for(const m of s.machines)this.pursue(m,dt);
  this.untangle();if(this.foot)return;
  for(const [i,[at,lines]] of CHASE_SAYS.entries())if(this.t>at&&!this.crossed.has(i)&&this.t<at+7&&this.talk(lines))this.crossed.add(i);
  // Everybody else thinks it is a normal Tuesday.
  this.passed-=dt;if(this.passed<=0&&!this.job.shout)for(const w of s.yard)if(!w.greeted&&dist(w,f)<130){w.greeted=true;this.passed=3;this.job.shout={actor:w,text:PASSING[this.told++%PASSING.length],left:1.9,wait:0};break;}
 }
 pursue(m,dt){
  const g=this.g,f=this.prey,s=this.site;m.sway+=dt;if(m.empty)return;if(this.foot&&(m.warm=(m.warm||0)+dt)<.7)return;
  if(m.sunk){m.speed=0;m.spin=(m.spin||0)+dt;if(m.sunk<12){m.sunk+=dt;if(Math.random()<dt*9)s.dig({x:m.x-Math.cos(m.a)*38,y:m.y-Math.sin(m.a)*38},m.a+PI,3,140);}return;}
  if(m.back>0){m.back-=dt;m.speed=-46;this.roll(m,m.a,dt);m.beep=(m.beep||0)-dt;if(m.beep<=0){m.beep=.6;s.sound(g,m,'reversing',{rate:m.id==='boss'?1.1:.86,level:.7});}return;}
  // The dumper driver has seen a short cut. It is not a short cut.
  let goal=null;const away=dist(m,f);
  if(!this.foot&&m.id==='w1'&&this.t>8){const p=s.sandNear(m,this.t>17?420:210);if(p&&dist(p,f)>90){goal=p;if(dist(m,p)<34){m.sunk=.01;m.a=m.a;s.dig(p,m.a,30,150);s.sound(g,m,'sandThump');g.emit('quake',{power:3});STUCK.forEach(([who,text],i)=>this.job.tell(this.who(who),text,1.8,i?.1:0));return;}}}
  if(!this.foot&&m.id==='w2'&&this.t>5.5&&!s.car.crushed&&s.car.visible!==false&&dist(m,s.car)<900)goal=m.y>3872&&Math.abs(m.x-s.car.x)>46?{x:s.car.x,y:3892,short:true}:s.car;
  const gap=m.gap,far=away>560;if(!goal){
   m.think-=dt;const last=this.trail.length-1;
   if(m.think<=0){m.think=.3;let best=m.k;for(let k=last;k>m.k;k-=2)if(clearFootSegment(m,this.trail[k],(x,y,r)=>this.solid(x,y,r),24)){best=k;break;}m.k=Math.min(last,best);}
   while(m.k<last&&dist(m,this.trail[m.k])<22)m.k++;goal=this.trail[m.k];
  }
  const want=Math.atan2(goal.y-m.y,goal.x-m.x)+Math.sin(m.sway*1.7)*.05,off=turn(want-m.a);
  // Always nearly catching him. Never quite.
  const top=this.foot?Math.min(230,90+Math.max(0,this.t-7)*10):far?190:away>330?128:112,sp=this.foot?(g.access.sequence?0:top):goal===s.car||goal.short||s.sands.includes(goal)?120:away<gap*.85&&Math.abs(turn(Math.atan2(f.y-m.y,f.x-m.x)-m.a))<1.2?-52:clamp((away-gap)*1.5,0,top);
  m.speed+=clamp(sp-m.speed,-190*dt,(this.foot?58:90)*dt);const was={x:m.x,y:m.y};this.roll(m,m.a+clamp(off,-2.2*dt,2.2*dt),dt,m.speed<0?1:Math.max(.25,Math.cos(off)),want);
  m.steer=clamp(off*1.4,-1,1)*-1;if(m.speed>30&&dist(was,m)<m.speed*dt*.2){m.lost+=dt;if(m.lost>.8){m.lost=0;m.back=.7;m.think=0;}}else m.lost=0;
 }
 roll(m,a,dt,k=1){
  m.a=turn(a);const d=m.speed*dt*k,x=m.x+Math.cos(m.a)*d,y=m.y+Math.sin(m.a)*d,free=(x,y)=>!this.solid(x,y,20);
  if(free(x,y)||!free(m.x,m.y)){m.x=x;m.y=y;}else if(free(x,m.y))m.x=x;else if(free(m.x,y))m.y=y;
  m.roll=(m.roll||0)+d;this.ploughs(m,m.speed,false);
 }
 // Nobody shares a space, and nobody gets pinned.
 untangle(){
  const g=this.g,f=this.site.fork,list=this.site.machines;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j],d=dist(a,b)||1,n=72-d;if(n>0){const ux=(a.x-b.x)/d,uy=(a.y-b.y)/d;if(!a.sunk)this.shove(a,ux*n*.5,uy*n*.5);if(!b.sunk)this.shove(b,-ux*n*.5,-uy*n*.5);}}
  for(const m of list){
   const shapes=forkShapes(f,false),hit=!m.empty&&shapes.some(b=>boxesTouch(b,body(m)));if(!hit)continue;const d=dist(m,f)||1,ux=(m.x-f.x)/d,uy=(m.y-f.y)/d;if(this.foot){this.shove(m,ux*4,uy*4);continue;}
   if(m.sunk){const q={x:f.x-ux*3,y:f.y-uy*3,a:f.a};if(!this.touching(q)){f.x=q.x;f.y=q.y;}}else if(!this.shove(m,ux*5,uy*5)){const q={x:f.x-ux*4,y:f.y-uy*4,a:f.a};if(!this.touching(q)){f.x=q.x;f.y=q.y;}}
   f.speed*=.9;Object.assign(g.player,{x:f.x,y:f.y});
   if(!this.bump&&!m.sunk){this.bump=2.4;m.speed=0;m.back=.95;m.beep=.05;this.jolt=.7;g.emit('a2Sound',{kind:'clank'});g.emit('quake',{power:5});this.say(m.who,BUMPED[this.told++%BUMPED.length],1.9,!this.job.chat.length);}
  }
 }
 shove(m,x,y){if(this.solid(m.x+x,m.y+y,20)&&!this.solid(m.x,m.y,20))return false;m.x+=x;m.y+=y;return true;}
 // Whoever has just run into him, if anybody has.
 nab(){const q=this.g.player;return this.site.machines.find(m=>!m.empty&&!m.sunk&&boxNear(body(m),q.x,q.y,17))||null;}
 // ---- The end of it ----------------------------------------------------------
 slots(){const f=this.site.fork,out=[];for(let i=0;i<8;i++){const a=i*TAU/8;let ok=true;for(const d of [70,110,150])if(this.solid(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,27))ok=false;if(ok)out.push(a);}return out;}
 get ripe(){if(this.t<LONG||this.job.line&&this.t<LATEST-6)return false;const n=this.slots().length;return n>=6||this.t>LATEST-12&&n>=4||this.t>LATEST;}
}
// ---- Nowhere left to go --------------------------------------------------------
export class Trap{
 constructor(chase){
  const f=chase.site.fork,g=chase.g,s=this.site=chase.site;this.g=g;this.chase=chase;this.at={x:f.x,y:f.y};this.t=0;this.beeps=0;let free=chase.slots();if(free.length<3)free=[0,1,2,3,4,5,6,7].map(i=>i*TAU/8);
  this.jobs=[];const angle=v=>Math.atan2(v.y-f.y,v.x-f.x),nearest=a=>free.slice().sort((p,q)=>Math.abs(turn(p-a))-Math.abs(turn(q-a)))[0];
  // The ones already here take the places they are nearest to.
  for(const m of s.machines)if(!m.sunk&&free.length>1){const a=nearest(angle(m));free=free.filter(q=>q!==a);this.jobs.push({m,a,back:m.length/2+92});}
  this.queue=[];const list=ARRIVALS.slice(0,Math.max(2,Math.min(4,free.length)));
  for(const def of list){if(!free.length)break;const taken=this.jobs.map(j=>j.a),a=free.slice().sort((p,q)=>Math.min(...taken.map(t=>Math.abs(turn(q-t))),9)-Math.min(...taken.map(t=>Math.abs(turn(p-t))),9))[0];free=free.filter(q=>q!==a);
   const job={a,back:def.back,def};this.jobs.push(job);this.queue.push(job);}
 }
 solid(x,y,r){return this.chase.solid(x,y,r);}
 // Somewhere just out of sight, with a way in.
 send(job){
  const {at,g}=this,v=g.beast.view||{left:at.x-600,right:at.x+600,top:at.y-400,bottom:at.y+400},def=job.def,hidden=q=>q.x<v.left-80||q.x>v.right+80||q.y<v.top-80||q.y>v.bottom+80,slot=this.spot(job,56);
  for(const k of [0,.35,-.35,.75,-.75,1.2,-1.2,1.8,-1.8,2.5,-2.5,PI])for(let d=300;d<1150;d+=40){
   const a=job.a+k,q={x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d};if(!hidden(q))continue;if(this.solid(q.x,q.y,34))continue;
   const path=footRoute(q,slot,(x,y,r)=>this.solid(x,y,r),26,24,900);if(!path)break;
   const m={id:'job-'+def.kind+'-'+this.site.machines.length,kind:def.kind,color:def.color,length:def.length,width:def.width,x:q.x,y:q.y,a:Math.atan2(path[0].y-q.y,path[0].x-q.x),speed:0,empty:false,driver:'hand',pitch:def.beep};
   this.site.machines.push(m);job.m=m;job.path=[...path,this.spot(job)];let long=dist(q,path[0]);for(let i=1;i<path.length;i++)long+=dist(path[i],path[i-1]);job.speed=clamp(long/3.6,120,230);return;
  }
  job.skip=true;
 }
 spot(job,more=0){const d=job.back+more;return {x:this.at.x+Math.cos(job.a)*d,y:this.at.y+Math.sin(job.a)*d};}
 along(job,dt){
  const m=job.m,to=job.path[0];if(!to){const face=turn(job.a+PI-m.a);m.a+=clamp(face,-2.6*dt,2.6*dt);m.speed=0;return Math.abs(face)<.1;}
  const d=dist(m,to),n=Math.min(d,job.speed*dt),want=Math.atan2(to.y-m.y,to.x-m.x);m.speed=job.speed;m.a+=clamp(turn(want-m.a),-3.6*dt,3.6*dt);if(d>.01){m.x+=(to.x-m.x)/d*n;m.y+=(to.y-m.y)/d*n;}m.roll=(m.roll||0)+n;
  this.chase.ploughs(m,m.speed,false);if(d-n<1)job.path.shift();return false;
 }
 step(dt){
  const {g,site:s}=this,f=s.fork;this.t+=dt;f.speed*=Math.exp(-dt*4);f.raise=0;f.steer=(f.steer||0)*Math.exp(-dt*5);
  const next=this.queue[0];if(next&&this.t>.25){this.queue.shift();this.send(next);}
  let all=!this.queue.length;
  for(const j of this.jobs){if(j.skip)continue;if(!j.m){all=false;continue;}
   if(!j.path){j.path=footRoute(j.m,this.spot(j),(x,y,r)=>this.solid(x,y,r),20,20,500)||[this.spot(j)];j.speed=110;}
   if(!this.along(j,dt))all=false;}
  this.beeps-=dt;if(this.beeps<=0&&!all){this.beeps=.31;const list=this.jobs.filter(j=>j.m?.pitch&&j.m.speed),j=list[this.turn=((this.turn||0)+1)%(list.length||1)];if(j)s.sound(g,j.m,'reversing',{rate:j.m.pitch,level:.9});}
  return all||this.t>11;
 }
 // Everybody who drove here gets down to have a look at him.
 crowd(){
  const s=this.site,out=[];for(const j of this.jobs){const m=j.m;if(!m)continue;const known=s[m.who],p=known||hand(m.id+'-driver',m);if(!known){s.yard.push(p);p.held=true;}
   m.empty=true;const u=j.a+.34*(out.length%2?1:-1);Object.assign(p,{from:{x:m.x,y:m.y},land:{x:this.at.x+Math.cos(u)*78,y:this.at.y+Math.sin(u)*78},x:m.x,y:m.y,visible:true,hopT:0,face:u+PI,held:true});out.push(p);}
  // Shoulder to shoulder, not on top of each other.
  const ring=out.map(p=>({p,u:turn(p.face-PI)}));for(let n=0;n<40;n++)for(const a of ring)for(const b of ring)if(a!==b){const d=turn(a.u-b.u),gap=.47-Math.abs(d);if(gap>0){const k=(d>=0?1:-1)*gap*.5;a.u+=k;b.u-=k;}}
  for(const {p,u} of ring){p.land={x:this.at.x+Math.cos(u)*80,y:this.at.y+Math.sin(u)*80};p.face=u+PI;}
  for(const m of s.machines)if(m.sunk&&m.who){const p=s[m.who];const a=Math.atan2(m.y-this.at.y,m.x-this.at.x);const from=dist(m,this.at)<700?{x:m.x,y:m.y}:{x:this.at.x+Math.cos(a)*640,y:this.at.y+Math.sin(a)*640};m.empty=true;
    const u=this.gap(ring.map(r=>r.u),a),land={x:this.at.x+Math.cos(u)*80,y:this.at.y+Math.sin(u)*80};ring.push({p,u});Object.assign(p,{x:from.x,y:from.y,visible:true,run:footRoute(from,land,(x,y,r)=>this.solid(x,y,r)||this.jobs.some(j=>j.m&&boxNear(body(j.m),x,y,r)),11,16,1400)||[land],face:u+PI,held:true});out.push(p);}
  this.ring=ring.map(r=>r.u);return out;
 }
 // The nearest place in the circle with nobody in it.
 gap(taken,want){let best=want,cost=1e9;for(let i=0;i<48;i++){const u=turn(want+i*TAU/48),near=Math.min(...taken.map(t=>Math.abs(turn(t-u))),9),c=Math.abs(turn(u-want))+(near<.45?(.45-near)*30:0);if(c<cost){cost=c;best=u;}}return best;}
}
export {stroll,body};
