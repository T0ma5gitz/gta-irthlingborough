// The town that isn't there. A whole pretend borough for one boy to walk through:
// his feet, everything they land on, and everybody running away from them.
// Nothing in here touches the real one. It only says what happened; the picture
// and the noise are somebody else's job.
import {TARGETS,SPAN,WALK,LEAP,HIP,START,WORTH,CHAIN,MINUTE,JUMP_COOL,WORLD,multiplierFor,bridgePoint} from './giant-plan.mjs?v=137';
import {PANIC,JUMPED,FALLEN,SPLASHED,BRIDGE_DOWN,POLICE,PILOT,CALLS} from './giant-script.mjs?v=137';
import {roads,isWater} from './terrain.mjs?v=135';
import {isRiver} from './east-plan.mjs?v=135';
import {poles} from './street-fixtures.mjs?v=135';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const wrap=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a;};
const CELL=512,MODELS=['standard','saloon','hatchback','suv','coupe','van'],PAINTS=['#868b90','#efece1','#356999','#ae3935','#e4ae35','#31353b','#4f8a6d','#c9793d'],COATS=['#c8553d','#3f7cac','#e0a030','#6a994e','#9b5de5','#ef6f9f','#2a9d8f','#f1ede2','#4a4e69'];
const public_=roads.filter(r=>r.surface==='road'&&!r.driveway&&!r.stub&&r.length>160);
const wet=(x,y)=>isWater(x,y)||isRiver(x,y)&&!onDeck(x,y,0);
export const onDeck=(x,y,r)=>{const dx=SPAN.b.x-SPAN.a.x,dy=SPAN.b.y-SPAN.a.y,l=Math.hypot(dx,dy),u=((x-SPAN.a.x)*dx+(y-SPAN.a.y)*dy)/l,v=((y-SPAN.a.y)*dx-(x-SPAN.a.x)*dy)/l;return u>-30&&u<l+30&&Math.abs(v)<SPAN.half+r;};
const spanAt=(x,y)=>{const dx=SPAN.b.x-SPAN.a.x,dy=SPAN.b.y-SPAN.a.y;return ((x-SPAN.a.x)*dx+(y-SPAN.a.y)*dy)/Math.hypot(dx,dy);};
// A point `d` along a road, whichever way it is being driven.
function along(r,d,back){const u=back?r.length-d:d;let i=1;while(i<r.points.length-1&&r.cumulative[i]<u)i++;const p=r.points[i-1],q=r.points[i],k=(u-r.cumulative[i-1])/Math.max(1,r.cumulative[i]-r.cumulative[i-1]),a=Math.atan2(q.y-p.y,q.x-p.x)+(back?PI:0);return {x:mix(p.x,q.x,k)+Math.sin(a)*r.width*.21,y:mix(p.y,q.y,k)-Math.cos(a)*r.width*.21,a};}
export class GiantTown{
 constructor({trees=[],random=Math.random,parked=[]}={}){
  this.random=random;this.t=0;this.left=MINUTE;this.score=0;this.events=[];this.tally={light:0,car:0,house:0,big:0,police:0,heli:0,bridge:0,steps:0,best:1};
  this.body={x:START.x,y:START.y,a:START.a,z:HIP};this.mode='wait';this.hold=0;this.cool=0;this.next=0;this.busy=null;
  this.feet=[-1,1].map(side=>({side,a:START.a,z:0,pitch:0,...this.stance(START.x,START.y,START.a,side,0)}));
  this.targets=TARGETS.map(b=>({...b,left:b.hp}));this.span={left:2};
  this.light=[...trees.map(t=>({x:t.x,y:t.y,r:t.r,tree:t})),...poles.map(p=>({x:p.post?p.x:p.px,y:p.post?p.y+26:p.py,r:9,pole:p}))];
  this.cells=new Map();for(const o of this.light){const k=(o.x/CELL|0)+','+(o.y/CELL|0);if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(o);}
  this.cars=parked.map(p=>({...p,parked:true,z:0,vz:0,hp:1,speed:0}));this.people=[];this.police=[];this.heli=null;this.heliAt=26;this.voices=[];this.talk=2.2;this.said=new Set();this.queue=[];this.arrive=1;
  this.chain=0;this.fresh=0;this.mult=1;this.view={left:0,right:2000,top:4300,bottom:5700};
 }
 pick(l){return l[Math.min(l.length-1,Math.floor(this.random()*l.length))];}
 emit(type,e={}){this.events.push({type,...e});}
 take(){const e=this.events;this.events=[];return e;}
 stance(x,y,a,side,ahead){return {x:x+Math.cos(a)*ahead-Math.sin(a)*side*WALK.wide,y:y+Math.sin(a)*ahead+Math.cos(a)*side*WALK.wide};}
 near(x,y,r,fn){for(let i=(x-r)/CELL|0;i<=((x+r)/CELL|0);i++)for(let j=(y-r)/CELL|0;j<=((y+r)/CELL|0);j++)for(const o of this.cells.get(i+','+j)||[])if(!o.gone&&Math.hypot(o.x-x,o.y-y)<r+o.r)fn(o);}
 // ---- His feet ---------------------------------------------------------------------
 // input: {x,y} from the stick, each -1 to 1, and jump, true when it is asked for.
 step(dt,input={x:0,y:0}){
  this.t+=dt;
  if(this.mode==='play'){this.left=Math.max(0,this.left-dt);this.cool=Math.max(0,this.cool-dt);if(!this.left){this.mode='over';this.emit('time');}}
  this.walk(dt,this.mode==='play'?input:{x:0,y:0});this.runners(dt);this.traffic(dt);this.law(dt);this.chatter(dt);
  if(this.mode==='play'){this.fresh+=dt;if(this.chain&&this.fresh>CHAIN.hold){if(this.mult>1)this.emit('lost');this.chain=0;this.mult=1;}}
 }
 walk(dt,input){
  const m=Math.min(1,Math.hypot(input.x||0,input.y||0)),want=m>.22?Math.atan2(input.y,input.x):null;
  const s=this.busy;
  if(!s){
   this.hold=Math.max(0,this.hold-dt);
   if(input.jump&&this.cool<=0&&this.mode==='play'){this.leap(want,m);return;}
   if(this.hold>0)return;
   if(want!==null)this.stride(want,m);
   else{// Nobody stands about with one foot a street ahead of the other.
    const b=this.body,[l,r]=this.feet,gap=Math.abs((l.x-r.x)*Math.cos(b.a)+(l.y-r.y)*Math.sin(b.a));if(gap>70){const f=this.feet[this.next],o=this.feet[1-this.next],ahead=(o.x-b.x)*Math.cos(b.a)+(o.y-b.y)*Math.sin(b.a);this.swing(f,{x:b.x+Math.cos(b.a)*(ahead-30),y:b.y+Math.sin(b.a)*(ahead-30)},b.a,.5,.6,30);}
   }
   return;
  }
  s.t+=dt;
  if(s.kind==='leap')return this.fly(s);
  const u=clamp(s.t/s.T),f=s.foot,b=this.body;
  // While it is still going up he can change his mind about where, a little.
  if(want!==null&&u<.5&&!s.close){const turn=clamp(wrap(want-s.a),-WALK.steer*dt*3.4,WALK.steer*dt*3.4);if(Math.abs(wrap(s.a+turn-s.a0))<WALK.steer)s.a+=turn;this.aim(s);}
  const go=ease(clamp(u/.8)),up=u<.62?Math.sin(clamp(u/.62)*PI/2)**.8:Math.cos(clamp((u-.62)/.38)*PI/2)**.75;
  f.x=mix(s.from.x,s.to.x,go);f.y=mix(s.from.y,s.to.y,go);f.a=s.from.a+wrap(s.a-s.from.a)*go;f.z=up*WALK.lift*s.hard;f.pitch=u<.45?.42*Math.sin(u/.45*PI):-.2*Math.sin(clamp((u-.45)/.55)*PI);
  b.x=mix(s.b0.x,s.b1.x,ease(u));b.y=mix(s.b0.y,s.b1.y,ease(u));b.a=s.a1+wrap(s.a-s.a1)*ease(u);b.z=HIP-26*Math.abs(Math.cos(u*PI))+f.z*.32;
  if(u>=1){f.z=0;f.pitch=0;this.busy=null;this.hold=WALK.rest;this.next=1-this.next;b.z=HIP-18;this.stomp(f,s.hard);}
 }
 stride(want,m){
  const b=this.body,turn=clamp(wrap(want-b.a),-WALK.turn,WALK.turn),a=wrap(b.a+turn),pace=mix(WALK.short,WALK.pace,clamp((m-.22)/.6))*(1-.45*Math.abs(turn)/WALK.turn);
  // Turning right, lead with the right.
  if(Math.abs(turn)>.7)this.next=turn>0?1:0;
  this.swing(this.feet[this.next],{x:b.x+Math.cos(a)*pace,y:b.y+Math.sin(a)*pace},a,WALK.swing,1,WALK.ahead,pace);
 }
 swing(foot,to,a,T,hard,ahead,pace=0){
  const s=this.busy={kind:'step',foot,t:0,T,hard,a,a0:a,a1:this.body.a,ahead,pace,close:!pace,b0:{...this.body},b1:to,from:{...foot}};this.aim(s);this.emit('lift',{foot});
 }
 aim(s){
  if(s.pace)s.b1={x:s.b0.x+Math.cos(s.a)*s.pace,y:s.b0.y+Math.sin(s.a)*s.pace};
  s.b1.x=clamp(s.b1.x,150,WORLD.w-150);s.b1.y=clamp(s.b1.y,330,WORLD.h-130);s.to=this.stance(s.b1.x,s.b1.y,s.a,s.foot.side,s.ahead);
 }
 leap(want,m){
  const b=this.body,a=want===null?b.a:wrap(b.a+clamp(wrap(want-b.a),-1.6,1.6)),far=want===null?0:LEAP.far*clamp((m-.1)/.6);this.cool=JUMP_COOL;
  const b1={x:clamp(b.x+Math.cos(a)*far,150,WORLD.w-150),y:clamp(b.y+Math.sin(a)*far,330,WORLD.h-130)};
  this.busy={kind:'leap',t:0,a,a1:b.a,b0:{...b},b1,from:this.feet.map(f=>({...f})),to:this.feet.map(f=>this.stance(b1.x,b1.y,a,f.side,20)),up:false};this.emit('crouch');this.shout(JUMPED,.55);
 }
 fly(s){
  const b=this.body;if(s.t<LEAP.crouch){b.z=HIP-150*Math.sin(clamp(s.t/LEAP.crouch)*PI/2);return;}
  if(!s.up){s.up=true;this.emit('spring',{x:b.x,y:b.y});}
  const u=clamp((s.t-LEAP.crouch)/LEAP.air),z=LEAP.high*Math.sin(Math.pow(u,.86)*PI),go=ease(u);
  this.feet.forEach((f,i)=>{f.x=mix(s.from[i].x,s.to[i].x,go);f.y=mix(s.from[i].y,s.to[i].y,go);f.a=s.from[i].a+wrap(s.a-s.from[i].a)*go;f.z=Math.max(0,z);f.pitch=u<.35?.5*Math.sin(u/.35*PI/2):.5*(1-clamp((u-.35)/.4));});
  b.x=mix(s.b0.x,s.b1.x,go);b.y=mix(s.b0.y,s.b1.y,go);b.a=s.a1+wrap(s.a-s.a1)*go;b.z=HIP-150*(1-clamp(u/.2))+Math.max(0,z);
  if(u>=1){for(const f of this.feet){f.z=0;f.pitch=0;}this.busy=null;this.hold=.34;b.z=HIP-90;this.land();}
 }
 // ---- Things getting trodden on ------------------------------------------------------
 stomp(f,hard=1){
  const c=Math.cos(f.a),s=Math.sin(f.a),line=[-60,10,80,150,215].map(d=>({x:f.x+c*d,y:f.y+s*d})),mid=line[2],water=wet(mid.x,mid.y)&&this.span.left>0||wet(mid.x,mid.y)&&!onDeck(mid.x,mid.y,0);
  this.tally.steps++;const splash=isWater(mid.x,mid.y)||isRiver(mid.x,mid.y)&&(!onDeck(mid.x,mid.y,20)||!this.span.left);
  this.emit('stomp',{x:mid.x,y:mid.y,foot:{...f},hard,splash,water});const before=this.score;
  const reach=p=>Math.min(...line.map(q=>Math.hypot(q.x-p.x,q.y-p.y)));
  for(const b of this.targets){if(!b.left)continue;const d=Math.min(...line.map(p=>Math.hypot(Math.max(b.x-p.x,0,p.x-b.x-b.w),Math.max(b.y-p.y,0,p.y-b.y-b.h))));if(d<62)this.hit(b,hard>.8?b.kind==='big'?1:2:1,mid);}
  if(onDeck(mid.x,mid.y,70))this.hitSpan(1,mid);
  this.near(mid.x,mid.y,260,o=>{if(reach(o)<82+o.r*.4)this.fell(o,mid);});
  for(const v of [...this.cars,...this.police]){const d=reach(v);if(d<86)this.flatten(v,mid);else if(d<190)this.toss(v,mid,1-(d-86)/150);else if(d<420){v.vz=Math.max(v.vz,150*(1-(d-190)/230));v.z=Math.max(v.z,.1);}}
  this.shove(mid,reach,300);this.link(before,splash);if(splash&&this.random()<.6)this.shout(SPLASHED,.3);
 }
 land(){
  const b=this.body,mid={x:b.x,y:b.y},before=this.score,water=isWater(b.x,b.y)||isRiver(b.x,b.y)&&(!onDeck(b.x,b.y,20)||!this.span.left);
  this.emit('land',{x:b.x,y:b.y,feet:this.feet.map(f=>({...f})),splash:water,radius:LEAP.radius});
  for(const t of this.targets){if(!t.left)continue;const d=Math.hypot(Math.max(t.x-b.x,0,b.x-t.x-t.w),Math.max(t.y-b.y,0,b.y-t.y-t.h));if(d<LEAP.crush)this.hit(t,2,mid,d/1500);else if(d<LEAP.radius)this.hit(t,1,mid,d/1500);}
  if(onDeck(b.x,b.y,LEAP.crush-120))this.hitSpan(2,mid);
  this.near(b.x,b.y,LEAP.radius,o=>this.fell(o,mid,Math.hypot(o.x-b.x,o.y-b.y)/1500));
  for(const v of [...this.cars,...this.police]){const d=Math.hypot(v.x-b.x,v.y-b.y);if(d<170)this.flatten(v,mid);else if(d<LEAP.radius)this.toss(v,mid,1.25-d/LEAP.radius);}
  if(this.heli&&!this.heli.down&&Math.hypot(this.heli.x-b.x,this.heli.y-b.y)<520)this.swat();
  this.shove(mid,p=>Math.hypot(p.x-b.x,p.y-b.y),LEAP.radius+120);this.link(before,water,2);
 }
 link(before,splash,by=1){if(this.score>before){this.chain+=by;this.fresh=0;const m=multiplierFor(this.chain);if(m>this.mult){this.mult=m;this.tally.best=Math.max(this.tally.best,m);this.emit('mult',{m});}}}
 points(kind,n,x,y,delay=0){if(this.mode!=='play'&&this.mode!=='over')return;const got=n*this.mult;this.score+=got;this.emit('points',{kind,n:got,x,y,mult:this.mult,delay});}
 hit(b,force,from,delay=0){
  const x=b.x+b.w/2,y=b.y+b.h/2,was=b.left;b.left=Math.max(0,b.left-force);
  if(b.left){this.points('crack',WORTH.crack,x,y,delay);this.emit('crack',{b,from,delay});this.empty(b);return;}
  this.tally[b.kind]++;this.points(b.kind,(b.kind==='big'?WORTH.big:WORTH.house)-(b.hp>1&&was<b.hp?WORTH.crack:0),x,y,delay);this.emit('fall',{b,from,delay});if(was===b.hp)this.empty(b);if(this.random()<.3)this.shout(FALLEN,.9);
 }
 hitSpan(force,at){
  if(!this.span.left)return;this.span.left=Math.max(0,this.span.left-force);const u=clamp(spanAt(at.x,at.y),120,930),p=bridgePoint(u);
  if(this.span.left){this.points('crack',WORTH.bridgeCrack,p.x,p.y);this.emit('spanCrack',{x:p.x,y:p.y});return;}
  this.tally.bridge=1;this.points('bridge',WORTH.bridge,p.x,p.y);this.emit('spanFall',{x:p.x,y:p.y});this.shout(BRIDGE_DOWN,1.4,true);
  for(const v of [...this.cars,...this.police])if(onDeck(v.x,v.y,10))this.toss(v,p,.6);
 }
 fell(o,from,delay=0){o.gone=true;this.tally.light++;this.points('light',WORTH.light,o.x,o.y,delay);this.emit(o.tree?'timber':'pole',{o,a:Math.atan2(o.y-from.y,o.x-from.x),delay});}
 flatten(v,from){if(v.dead)return;v.dead=true;this.remove(v);const law=v.law;this.tally[law?'police':'car']++;this.points(law?'police':'car',law?WORTH.police:WORTH.car,v.x,v.y);this.emit('flat',{v:{...v}});}
 toss(v,from,k){if(v.dead||v.flying)return;const a=Math.atan2(v.y-from.y,v.x-from.x)+(this.random()-.5)*.5;v.flying=true;v.vx=Math.cos(a)*(190+260*k);v.vy=Math.sin(a)*(190+260*k);v.vz=330+330*k;v.z=1;v.spin=(this.random()-.5)*13;v.roll=0;this.emit('tossed',{x:v.x,y:v.y});}
 remove(v){let i=this.cars.indexOf(v);if(i>=0)this.cars.splice(i,1);i=this.police.indexOf(v);if(i>=0)this.police.splice(i,1);}
 // Nobody ever ends up underneath. They go up, they come down, they carry on running.
 shove(from,reach,r){for(const p of this.people){const d=reach(p);if(d>r||p.z>0)continue;const k=1-d/r,a=Math.atan2(p.y-from.y,p.x-from.x);p.z=1;p.vz=170+420*k;p.vx=Math.cos(a)*(90+330*k);p.vy=Math.sin(a)*(90+330*k);p.spin=(this.random()-.5)*14;p.down=0;}}
 swat(){const h=this.heli;h.down=1.5;h.spin=0;this.tally.heli++;this.points('heli',WORTH.heli,h.x,h.y-h.z*.52);this.emit('swat',{x:h.x,y:h.y,z:h.z});this.heliAt=this.t+9;}
 // ---- Everybody else -----------------------------------------------------------------
 // They come out of the front door in a hurry.
 empty(b){if(b.tin||b.tall||this.people.length>40)return;const n=2+(this.random()*3|0);for(let i=0;i<n;i++)this.person(b.x+b.w*(.25+this.random()*.5),b.y+b.h+8+i*5);}
 person(x,y){const p={x,y,a:0,z:0,vz:0,vx:0,vy:0,color:this.pick(COATS),hair:this.pick(['#4a3526','#775941','#c9a15a','#2b2523','#a35d36']),speed:105+this.random()*60,walk:this.random()*6,off:(this.random()-.5)*1.1,turn:0,size:.92+this.random()*.2};this.people.push(p);return p;}
 inView(p,pad=0){const v=this.view;return p.x>v.left-pad&&p.x<v.right+pad&&p.y>v.top-pad&&p.y<v.bottom+pad;}
 runners(dt){
  const b=this.body;
  // Buildings empty as he gets near them.
  if(this.mode==='play'&&(this.arrive-=dt)<=0){this.arrive=.42;if(this.people.length<34){const near=this.targets.filter(t=>t.left&&!t.tin&&!t.tall&&Math.hypot(t.x+t.w/2-b.x,t.y+t.h-b.y)<1150&&this.inView({x:t.x+t.w/2,y:t.y+t.h}));if(near.length){const t=this.pick(near);for(let i=0;i<2;i++)this.person(t.x+t.w*(.3+this.random()*.4),t.y+t.h+8);}
    // And from round the corner.
    const r=this.pick(public_),q=along(r,this.random()*r.length,false),d=Math.hypot(q.x-b.x,q.y-b.y);if(!this.inView(q,20)&&d<1900)for(let i=0;i<2;i++)this.person(q.x+(this.random()-.5)*50,q.y+(this.random()-.5)*50);}}
  for(let i=this.people.length-1;i>=0;i--){
   const p=this.people[i];if(p.z>0||p.vz>0){p.z+=p.vz*dt;p.vz-=1150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;if(p.z<=0){p.z=0;if(p.vz<-240){p.vz*=-.28;p.vx*=.45;p.vy*=.45;p.spin*=.5;p.z=.1;if(!p.puffed){p.puffed=true;this.emit('bump',{x:p.x,y:p.y});}}else{p.vz=0;p.down=.45;p.puffed=false;if(isWater(p.x,p.y)||isRiver(p.x,p.y)&&!onDeck(p.x,p.y,0))this.emit('plop',{x:p.x,y:p.y});}}}
   else if(p.down>0)p.down-=dt;
   else{
    const d=Math.hypot(p.x-b.x,p.y-b.y),away=Math.atan2(p.y-b.y,p.x-b.x);p.turn-=dt;if(p.turn<=0){p.turn=.7+this.random();p.off=(this.random()-.5)*1.3;}
    let a=away+p.off;const s=p.speed*(d<700?1.35:1);let x=p.x+Math.cos(a)*s*dt,y=p.y+Math.sin(a)*s*dt;
    // Round the houses, not through them.
    const wall=this.targets.find(t=>t.left&&x>t.x-8&&x<t.x+t.w+8&&y>t.y-4&&y<t.y+t.h+6);if(wall){const inside=p.x>wall.x-8&&p.x<wall.x+wall.w+8&&p.y>wall.y-4&&p.y<wall.y+wall.h+6;if(inside){x=p.x;y=p.y+s*dt;a=PI/2;}else{const side=Math.sin(away+PI/2)*(wall.y+wall.h/2-p.y)>0?-1:1;a=away+side*PI/2;x=p.x+Math.cos(a)*s*dt;y=p.y+Math.sin(a)*s*dt;}}
    p.x=x;p.y=y;p.a+=wrap(a-p.a)*Math.min(1,dt*9);p.walk+=dt*17;
   }
   if(Math.hypot(p.x-b.x,p.y-b.y)>1950||!this.inView(p,420)&&!p.talking||p.x<0||p.y<0||p.x>WORLD.w||p.y>WORLD.h)this.people.splice(i,1);
  }
 }
 spawnCar(){
  const b=this.body;for(let n=0;n<8;n++){const r=this.pick(public_),d=this.random()*r.length,back=this.random()<.5,q=along(r,d,back);if(this.inView(q,90)||Math.hypot(q.x-b.x,q.y-b.y)>2100||onDeck(q.x,q.y,60)&&!this.span.left)continue;
   this.cars.push({...q,road:r,d,back,speed:130+this.random()*50,model:this.pick(MODELS),color:this.pick(PAINTS),z:0,vz:0,cruise:140+this.random()*60});return;}
 }
 traffic(dt){
  const b=this.body;if(this.cars.filter(c=>!c.parked).length<30&&this.random()<dt*9)this.spawnCar();
  for(const v of [...this.cars,...this.police]){
   if(this.tumble(v,dt)||v.parked||v.law)continue;
   const far=Math.hypot(v.x-b.x,v.y-b.y);if(far>2500){this.remove(v);continue;}
   const to=Math.atan2(b.y-v.y,b.x-v.x),facing=Math.abs(wrap(to-v.a))<1.25;
   // Towards him: brakes, a think, and then backwards. Away from him: foot down.
   const want=this.mode==='wait'?v.cruise:far<950&&facing?far<760?-150:0:far<1300?300:v.cruise;if(want<0&&v.speed>40&&!v.squeal){v.squeal=true;this.emit('squeal',{x:v.x,y:v.y,a:v.a});}
   v.speed+=clamp(want-v.speed,-420*dt,240*dt);v.d+=v.speed*dt;
   const r=v.road;if(v.d>r.length||v.d<0){
    const node=(v.d<0)!==v.back?r.from:r.to,turn=node.links.filter(l=>l.road!==r&&l.road.surface==='road'&&!l.road.stub&&!l.road.driveway&&(this.span.left||!l.road.bridge));
    if(v.d<0){v.d=0;v.speed=Math.max(0,v.speed);}
    else if(turn.length){const l=this.pick(turn);v.road=l.road;v.d=0;v.back=l.reverse;}else{v.d=0;v.back=!v.back;}
   }
   const q=along(v.road,v.d,v.back);v.x+=(q.x-v.x)*Math.min(1,dt*7);v.y+=(q.y-v.y)*Math.min(1,dt*7);v.a+=wrap(q.a-v.a)*Math.min(1,dt*7);
  }
 }
 // In the air, or on its way back down.
 tumble(v,dt){
  if(!v.flying){if(v.z>0){v.z+=v.vz*dt;v.vz-=900*dt;if(v.z<=0){v.z=0;v.vz=0;}}return false;}
  v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;v.vz-=1000*dt;v.a+=v.spin*dt;v.roll+=dt*9;
  if(v.z<=0){this.remove(v);v.dead=true;v.z=0;const water=wet(v.x,v.y);this.tally[v.law?'police':'car']++;this.points(v.law?'police':'car',v.law?WORTH.police:WORTH.car,v.x,v.y);this.emit(water?'dunk':'bang',{v:{...v}});this.fresh=0;}
  return true;
 }
 law(dt){
  const b=this.body,age=MINUTE-this.left;
  if(this.mode==='play'&&age>14&&this.police.length<(age>34?4:3)&&this.random()<dt*.9){for(let n=0;n<10;n++){const r=this.pick(public_),d=this.random()*r.length,back=this.random()<.5,q=along(r,d,back);if(this.inView(q,60)||Math.hypot(q.x-b.x,q.y-b.y)>1900)continue;this.police.push({...q,law:true,speed:250,z:0,vz:0,wait:0,side:this.random()<.5?-1:1});this.emit('siren');break;}}
  for(const v of this.police){
   if(v.flying||v.z>1)continue;const f=this.feet.reduce((m,q)=>Math.hypot(q.x-v.x,q.y-v.y)<Math.hypot(m.x-v.x,m.y-v.y)?q:m),tx=f.x+Math.cos(f.a)*70,ty=f.y+Math.sin(f.a)*70,d=Math.hypot(tx-v.x,ty-v.y);
   v.wait-=dt;let want=Math.atan2(ty-v.y,tx-v.x),s=310;if(v.wait>0){s=-170;}else if(this.mode==='over'){want+=PI;s=300;}
   else if(d<112&&f.z<40){// Straight into the side of his shoe. The shoe is fine.
    v.speed=-260;v.wait=.75+this.random()*.5;v.side*=-1;this.emit('bonk',{x:v.x+Math.cos(v.a)*38,y:v.y+Math.sin(v.a)*38});}
   if(v.wait<=0){const wall=this.targets.find(t=>t.left&&v.x+Math.cos(v.a)*90>t.x-20&&v.x+Math.cos(v.a)*90<t.x+t.w+20&&v.y+Math.sin(v.a)*90>t.y-20&&v.y+Math.sin(v.a)*90<t.y+t.h+20);if(wall)want=v.a+v.side*1.5;}
   v.speed+=clamp(s-v.speed,-900*dt,420*dt);v.a+=clamp(wrap(want-v.a),-2.7*dt,2.7*dt)*(v.speed<0?-.5:1);v.x+=Math.cos(v.a)*v.speed*dt;v.y+=Math.sin(v.a)*v.speed*dt;
  }
  for(const v of [...this.police])if(Math.hypot(v.x-b.x,v.y-b.y)>2600)this.remove(v);
  const h=this.heli;
  if(!h){if(this.mode==='play'&&age>this.heliAt-0&&age>26&&this.t>this.heliAt){this.heli={x:b.x+1500,y:b.y-500,z:560,a:PI,turn:0,line:3+this.random()*2};this.emit('heli',{on:true});}return;}
  if(h.down){h.down-=dt;h.spin+=dt*11;h.a+=dt*11;h.z=Math.max(0,h.z-dt*420);h.x+=Math.cos(h.spin*.3)*60*dt;if(h.z<=0||h.down<=0){this.emit('crash',{x:h.x,y:h.y});this.heli=null;this.heliAt=this.t+9;}return;}
  h.turn+=dt*.62;const R=this.mode==='over'?2400:430,tx=b.x+Math.cos(h.turn)*R,ty=b.y+Math.sin(h.turn)*R*.8+60;const dx=tx-h.x,dy=ty-h.y,k=Math.min(1,dt*1.3);h.x+=dx*k;h.y+=dy*k;const to=Math.atan2(b.y-h.y,b.x-h.x);h.a+=wrap(to-h.a)*Math.min(1,dt*3);h.z=560+Math.sin(this.t*1.7)*24;
  if(this.mode==='over'&&!this.inView(h,300)){this.heli=null;this.emit('heli',{on:false});}
 }
 // ---- What they have to say about it ---------------------------------------------------
 shout(list,delay=0,sure=false){if(this.queue.some(q=>q.sure)||!sure&&this.voices.length>1)return;const fresh=list.filter(l=>!this.said.has(l));if(!fresh.length)return;this.queue=[{list:fresh,delay,sure}];}
 chatter(dt){
  for(let i=this.voices.length-1;i>=0;i--){const v=this.voices[i];v.age+=dt;if(v.wait>0){v.wait-=dt;continue;}v.left-=dt;if(v.left<=0||v.actor.dead){v.actor.talking=false;this.voices.splice(i,1);}}
  if(this.mode==='over'){this.calling=(this.calling||0)-dt;if(this.calling<=0&&this.names!==false){this.calling=.34;const who=this.people.filter(p=>!p.talking&&this.clear(p));if(who.length&&this.voices.length<5){const p=this.pick(who);this.speak(p,CALLS[(this.called=(this.called||0)+1)%CALLS.length],1.5);}}return;}
  if(this.mode!=='play')return;
  for(const q of this.queue)q.delay-=dt;const q=this.queue[0];
  if(q&&q.delay<=0){if(this.scene(this.pick(q.list))){this.queue=[];this.talk=2.4;}else if(q.delay<-1.5)this.queue=[];return;}
  this.talk-=dt;if(this.talk>0||this.voices.length)return;
  if(this.heli&&!this.heli.down&&(this.heli.line-=1)<0&&!this.heli.spoke&&this.clear({x:this.heli.x,y:this.heli.y-this.heli.z*.52})){this.heli.spoke=true;const l=PILOT.find(l=>!this.said.has(l));if(l){this.said.add(l);this.speak(this.heli,l,2.4);this.talk=2;return;}}
  const cops=this.police.filter(p=>!p.flying&&this.clear(p));
  if(cops.length>1&&this.random()<.45){const l=POLICE.filter(l=>!this.said.has(l));if(l.length){const s=this.pick(l);this.said.add(s);s.forEach(([w,t],i)=>this.speak(w==='p'?cops[0]:cops[1],t,1.9,i*1.5));this.talk=2.6;return;}}
  const l=PANIC.filter(l=>!this.said.has(l));if(l.length&&this.scene(this.pick(l)))this.talk=1.5+this.random();else this.talk=.3;
 }
 // Somewhere in the picture, and not behind him or the score.
 clear(p){const v=this.view,b=this.body;return p.x>v.left+230&&p.x<v.right-230&&p.y>v.top+(v.bottom-v.top)*.3&&p.y<v.bottom-(v.bottom-v.top)*.12&&!(Math.abs(p.x-b.x)<170&&p.y<b.y+60);}
 scene(lines){
  const two=lines.some(l=>l[0]===1),who=this.people.filter(p=>!p.z&&!p.talking&&this.clear(p));if(!who.length)return false;const a=this.pick(who);let b=null;
  if(two){b=who.filter(p=>p!==a&&Math.abs(p.x-a.x)<620).sort((p,q)=>Math.abs(p.y-a.y-150)-Math.abs(q.y-a.y-150))[0];if(!b||Math.abs(b.y-a.y)<55&&Math.abs(b.x-a.x)<430)return false;}
  this.said.add(lines);lines.forEach(([w,t],i)=>this.speak(w?b:a,t,two?1.9:2.2,i*1.25));return true;
 }
 speak(actor,text,left,wait=0){actor.talking=true;this.voices.push({actor,text,left,wait,age:0});}
}
