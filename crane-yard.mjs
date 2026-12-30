// The scrapyard after the derby: what is lying about in it, who works there, and
// what comes out of the crusher. It carries on whether or not there is a job on.
import {boxNear} from './larry-plan.mjs?v=148';
import {evade} from './pedestrian-hop.mjs?v=151';
import {footRoute} from './foot-route.mjs?v=96';
import {bodyShape} from './impact-physics.mjs?v=151';
import {RIG,CRANE,CRUSHER,HEAPS} from './yards-plan.mjs?v=145';
import {hand,stroll} from './larry-site.mjs?v=151';
import {jobWaiting} from './odd-jobs-two.mjs?v=145';
import {Rig} from './crane-rig.mjs?v=145';
import {CAB,REST,PIT,BARROW,WRECKS,REST_OF,BOSS,PLUG,PITCH,HANDS,BOSS_CAR,STACK,BIG_CUBE,OUTLET,JUNK,HANG,TOUCH,inYard} from './crane-plan.mjs?v=145';
import {MUTTER,SAYS,AFTER} from './crane-script.mjs?v=145';
import {TUNE} from './pod-hud.mjs?v=148';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),rnd=(a,b)=>a+Math.random()*(b-a);
const POD='A Day at the Pod';
export const sizeOf=v=>{const s=bodyShape({type:'traffic',...v});return {L:s.length,W:s.width};};
const wreck=(o,more={})=>({type:'traffic',hp:o.id==='caravan'?60:18,speed:0,lightsOut:true,brokenLights:15,state:'ground',z:0,...o,...sizeOf(o),...more});
// The van's tune, by whatever is left of the van. k: how far gone it is.
export class Tune{
 constructor(){this.i=0;this.left=.1;this.notes=[];}
 step(dt,g,at,k,level){
  for(const n of this.notes)n.t+=dt;this.notes=this.notes.filter(n=>n.t<1.7);if((this.left-=dt)>0||level<.02)return;
  const [s,len]=TUNE[this.i];this.i=(this.i+1)%TUNE.length;this.left=Math.max(.05,this.left+len*(.165+k*.2)*(1+(Math.random()-.5)*k*.6));if(s==null)return;
  g.emit('a2Sound',{kind:'chime',rate:2**((s-k*3.2+(Math.random()-.5)*k*2.2)/12),level:.8*level});this.notes.push({x:at.x+rnd(-8,8),y:at.y-22,t:0,s:rnd(-1,1),k:this.i%2});
 }
}
export class Yard{
 constructor(stage=0){Object.assign(this,{clock:0,rig:new Rig(),bits:[],cubes:[],pit:null,dust:[],shout:null,quiet:0,told:0,seen:0,wait:1.4,driver:null,power:1,jam:0,magnet:1,sleeping:true,shake:0,plug:0,ices:null,barrow:null,tune:new Tune(),singing:null,boots:true});this.stage(stage);}
 // 0 to 5: how much of it he has got through. 6: all of it.
 stage(n){
  this.n=n;const gone=id=>id==='gold'?n>=1:id==='muscle'?n>=2:REST_OF.includes(id)?n>=4:id==='icecream'?n>=5:false;
  this.items=WRECKS.filter(w=>!gone(w.id)).map(w=>wreck(w));this.items.push(wreck({...BOSS_CAR,id:'boss-car',boss:true},{hp:100,lightsOut:false,brokenLights:0}));
  const van=this.item('caravan');if(n>=3)Object.assign(van,PITCH,{home:true});
  this.boss=hand('yard-boss',n>=6?BOSS.after:n>0?BOSS.work:BOSS.wait,{kit:'scrap',color:'#a5774a',trim:'#3b4149',a:(n>=6?BOSS.after:n>0?BOSS.work:BOSS.wait).a});this.boss.home=n>=6?BOSS.after:n>0?BOSS.work:BOSS.wait;
  this.hands=HANDS.map(h=>hand(h.id,h,{kit:h.kit,...(h.color?{color:h.color}:{}),home:h,...(h.id==='yard-boots'&&n>=4?{socks:true}:{})}));
  this.man=n>=3?this.camper():null;this.junk=n>=4?[]:JUNK.map(j=>({...j,a:j.i*1.7}));this.cubes=n>=4?[{color:'#8a7f9a',big:true,...BIG_CUBE,z:0,t:9}]:[];this.barrow=n<6?{...BARROW}:null;
  this.boots=n<4;this.pit=null;this.ices=null;this.singing=null;this.song=n===5?{x:OUTLET.x,y:OUTLET.y,z:0}:null;
 }
 camper(){return hand('yard-camper',{x:PITCH.x+26,y:PITCH.y+42,a:PI/2},{kit:'gown',color:'#6f86a8',trim:'#d9c9a8',home:{x:PITCH.x+26,y:PITCH.y+42,a:PI/2}});}
 item(id){return this.items.find(i=>i.id===id);}
 get folk(){return this.empty?[]:[this.boss,...this.hands,this.man,this.ices].filter(p=>p&&p.visible!==false);}
 // Nothing of his gets a caravan dropped on it.
 settle(g){
  const spots=[[9612,4830,PI],[8990,5232,0],[9110,5236,0],[9226,5236,0]],hit=v=>inYard(v)&&(this.items.some(i=>boxNear({x:i.x,y:i.y,a:i.a,w:i.L+44,h:i.W+44},v.x,v.y,20))||dist(v,CRANE)<96);
  for(const v of [...g.access.cars])if(hit(v)&&!v.mission&&!v.cab&&v!==g.car)g.access.remove(v);
  for(const v of [...g.vehicles,...g.bikes])if(!v.temporary&&hit(v)){const [x,y,a]=spots.shift()||[9612,4830,PI];Object.assign(v,{x,y,a,speed:0});g.impacts.clear(v);}
  const p=g.player;if(!g.interior&&!g.riding&&inYard(p)&&(hit(p)||g.worldBlocked(p.x,p.y,11)))Object.assign(p,{...CAB,lift:0});
 }
 // ---- What is in the way ---------------------------------------------------------
 blocked(x,y,r){
  if(!inYard({x,y},40))return false;for(const i of this.items)if(i.state==='ground'&&Math.abs(i.x-x)<90&&Math.abs(i.y-y)<90&&boxNear({x:i.x,y:i.y,a:i.a,w:i.L-4,h:i.W-4},x,y,r))return true;
  if(this.n<6&&boxNear({x:PLUG.x,y:PLUG.y,a:0,w:PLUG.w,h:PLUG.h},x,y,r))return true;
  if(this.song&&this.song.z<4&&!this.song.carried&&boxNear({x:this.song.x,y:this.song.y,a:0,w:30,h:26},x,y,r))return true;
  return this.cubes.some(q=>q.big&&q.t>1&&boxNear({x:q.x,y:q.y,a:0,w:50,h:36},x,y,r));
 }
 // Room for the whole length of it, and nobody else's car underneath.
 room(g,i,x,y,a=i.a){
  const own=i.state;i.state='held';let ok=inYard({x,y},-30);for(const u of [-i.L/2+13,0,i.L/2-13])if(ok&&g.worldBlocked(x+Math.cos(a)*u,y+Math.sin(a)*u,i.W/2-5))ok=false;
  if(ok)for(const v of g.vehicles)if(!v.hoisted&&v!==i.vehicle&&Math.abs(v.x-x)<130&&Math.abs(v.y-y)<130&&[-i.L/2+12,0,i.L/2-12].some(u=>boxNear({x:v.x,y:v.y,a:v.a,w:bodyShape(v).length,h:bodyShape(v).width},x+Math.cos(a)*u,y+Math.sin(a)*u,i.W/2-4)))ok=false;
  i.state=own;return ok;
 }
 // Whatever is under the magnet: nearest first.
 under(p,list=this.items){return list.filter(i=>i.state==='ground'&&boxNear({x:i.x,y:i.y,a:i.a,w:i.L-12,h:i.W-8},p.x,p.y,24)).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null;}
 heap(p){return HEAPS.find(h=>((p.x-h.x)/(h.rx-8))**2+((p.y-h.y)/(h.ry-6))**2<1);}
 inPit(p){return Math.abs(p.x-PIT.x)<72&&Math.abs(p.y-PIT.y)<44;}
 overCrusher(p,pad=0){return p.x>CRUSHER.x-pad&&p.x<CRUSHER.x+CRUSHER.w+pad&&p.y>CRUSHER.y-pad&&p.y<CRUSHER.y+CRUSHER.h+pad;}
 // ---- Noise, sparks and flying bits ------------------------------------------------
 sound(g,p,kind,o={}){const at=g.story?.two?.duty?.cab?this.rig:g.actor,d=dist(p,at),level=(o.level??1)*Math.max(0,1-d/1000);if(level>.03&&!g.interior)g.emit('a2Sound',{kind,...o,level});}
 quake(g,power){if(dist(g.actor,CRANE)<900&&!g.interior)g.emit('quake',{power});}
 fling(p,n,power,make=()=>({})){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=power*rnd(.2,1);this.bits.push({x:p.x+rnd(-10,10),y:p.y+rnd(-8,8),z:rnd(4,18),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,vz:rnd(50,190),a,spin:rnd(-10,10),w:rnd(5,13),h:rnd(3,6),color:['#8d999f','#6f7b82','#b9c2c6','#8f5a3a'][i%4],age:0,life:rnd(2.5,6),...make(i)});}if(this.bits.length>260)this.bits.splice(0,this.bits.length-260);}
 spark(p,z=0,n=10){this.fling(p,n,170,()=>({z,vz:rnd(-20,120),w:2.4,h:2.4,glow:true,color:Math.random()<.5?'#ffe08a':'#fff6d8',life:rnd(.25,.6)}));}
 puff(p,n=8,color='#8d7c68',s=1){for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.3,.3);this.dust.push({x:p.x+Math.cos(a)*14*s,y:p.y+Math.sin(a)*9*s,vx:Math.cos(a)*rnd(24,64)*s,vy:Math.sin(a)*rnd(14,40)*s,r:rnd(6,11)*s,t:0,life:rnd(.5,1),color});}}
 call(p,text,secs=1.6){this.shout={actor:p,text,left:secs};this.quiet=2.8;}
 // ---- The crusher ----------------------------------------------------------------
 crush(g,i,{secs=1.7,then=null,cube=true}={}){i.state='pit';this.pit={i,t:0,secs,then,cube,k:0,from:{x:i.x,y:i.y,a:i.a}};this.sound(g,PIT,'metalCrash',{level:.55,rate:1.15});this.quake(g,5);this.spark(PIT,10,12);this.puff(PIT,8,'#6b6f72');}
 crushing(dt,g){
  const p=this.pit;if(!p)return;p.t+=dt;const k=clamp((p.t-.45)/p.secs),was=p.k;p.k=p.hold?Math.min(k,p.hold):k;
  if(was<=0&&p.k>0)this.sound(g,PIT,'press',{level:.9,rate:clamp(1.7/p.secs,.55,1.1)});
  for(const at of [.18,.42,.66,.88])if(was<at&&p.k>=at){this.sound(g,PIT,'crunch',{level:.5+at*.5,rate:1.3-at*.5});this.quake(g,2+at*6);this.spark(PIT,8,7);}
  if(p.k>=1&&!p.done){p.done=p.t;const i=p.i;i.state='gone';if(!i.list)this.items=this.items.filter(o=>o!==i);if(p.cube&&!i.list){const n=this.cubes.filter(q=>!q.big).length,s=STACK[n%STACK.length];this.cubes.push({color:i.color,from:{x:PIT.x+66,y:PIT.y},...s,to:s,t:0,z:0});this.sound(g,PIT,'clank',{level:.8,rate:.8});this.sound(g,PIT,'whoosh',{level:.35,rate:1.4});}p.then?.();}
  if(p.done&&p.t>p.done+.9)this.pit=null;
 }
 // ---- Who works here ----------------------------------------------------------------
 solid(g){return (x,y,r)=>g.worldBlocked(x,y,r);}
 send(g,p,to,speed=96,face=to.a){p.busy=true;p.path=footRoute(p,to,this.solid(g),10,12,4000)||[{x:to.x,y:to.y}];p.speed=speed;p.face=face;p.there=false;return p;}
 people(dt,g){
  const r=this.rig,load=r.load,danger=(r.held||this.jam>0)&&(r.mode!=='idle'||Math.hypot(r.vx,r.vy)>14||this.jam>0)||r.mode==='down',reach=this.jam>0?88:r.held?58:40;this.quiet-=dt;
  for(const p of this.folk){
   if(p.held)continue;p.flash=Math.max(0,(p.flash||0)-dt);
   if(g.riding&&!g.interior&&evade(g,p,dt,(x,y)=>!g.isBlocked(x,y,8))){p.away=!p.busy;p.flee=null;continue;}
   if(p.path?.length){if(stroll(p,p.path[0],p.speed,dt))p.path.shift();if(!p.path.length)p.there=true;continue;}
   if(p.there){if(p.face!==undefined)p.a+=turn(p.face-p.a)*Math.min(1,dt*8);if(p.busy)continue;p.there=false;}
   if(p.busy||!p.home)continue;
   const d=dist(p,load);if(danger&&d<reach&&!p.flee){
    const out=Math.atan2(p.y-load.y,p.x-load.x);for(const k of [0,.6,-.6,1.2,-1.2,1.9,-1.9,2.7]){const q={x:p.x+Math.cos(out+k)*(reach+34),y:p.y+Math.sin(out+k)*(reach+34)};if(dist(q,load)<reach+8||!inYard(q,-24)||g.worldBlocked(q.x,q.y,11))continue;const way=footRoute(p,q,this.solid(g),10,14,200);if(way){p.flee=way;break;}}
    if(p.flee&&this.quiet<=0&&!this.shout)this.call(p,SAYS.duck[this.told++%SAYS.duck.length],1.4);}
   if(p.flee){if(stroll(p,p.flee[0],215,dt)){p.flee.shift();if(!p.flee.length){p.flee=null;p.away=true;p.rest=1.1;}}continue;}
   if(p.away){p.a+=turn(Math.atan2(load.y-p.y,load.x-p.x)-p.a)*Math.min(1,dt*6);if((p.rest=(p.rest||0)-dt)<=0&&(!danger||dist(p.home,load)>reach+60)){const way=dist(p,p.home)<3?[]:footRoute(p,p.home,this.solid(g),10,14,900);if(way){p.away=false;p.path=way;p.speed=74;p.face=p.home.a;p.there=!way.length;}else p.rest=1;}continue;}
   // Nothing better to do than watch.
   const look=r.held||this.jam>0?Math.atan2(load.y-r.lift*.6-p.y,load.x-p.x):p.home.a+Math.sin(this.clock*.5+p.home.x)*.35;p.a+=turn(look-p.a)*Math.min(1,dt*3);
  }
 }
 // One sack barrow, one cube, and whoever is pushing.
 carting(dt){
  const b=this.barrow,s=this.song;if(b?.by){const p=b.by,k=Math.min(1,dt*11),x=p.x+Math.cos(p.a)*24,y=p.y+Math.sin(p.a)*24;b.x+=(x-b.x)*k;b.y+=(y-b.y)*k;b.a=(b.a??0)+turn(p.a-(b.a??0))*k;}
  if(s?.on&&b)Object.assign(s,{x:b.x,y:b.y});if(this.singing&&s)Object.assign(this.singing,{x:s.x,y:s.y-8});
  if(this.leaving&&this.ices?.there){this.ices=this.barrow=this.song=this.singing=null;this.leaving=false;}
 }
 // ---- Every frame ------------------------------------------------------------------
 pose(){
  const r=this.rig,p=this.pit;return {a:r.a,x:r.x,y:r.y,lift:r.lift,swing:r.ox,sway:r.oy,held:false,inside:false,press:p?p.done?clamp(1-(p.t-p.done-.15)/.6):ease(p.k):0,color:'#888',t:0,own:true,dark:this.power<.5};
 }
 step(dt,g){
  const two=g.story.two,duty=two.duty;this.empty=!!two.finale;const on=['cranejob','craneplay'].includes(duty?.id),d=g.interior?9999:dist(g.actor,CRANE);RIG.pose=this.pose();this.sleeping=!on&&d>1700;if(this.sleeping){this.seen=0;return;}
  this.clock+=dt;this.crushing(dt,g);
  for(const q of this.cubes){if(q.t>9)continue;const was=q.t;q.t+=dt;if(q.from){const f=clamp(q.t/.55);q.x=q.from.x+(q.to.x-q.from.x)*f;q.y=q.from.y+(q.to.y-q.from.y)*f;q.z=Math.sin(f*PI)*(q.big?46:58);q.spin=f*TAU;if(f>=1){q.from=null;q.spin=0;q.z=0;this.sound(g,q,q.big?'bigLand':'clank',{level:q.big?.8:.9,rate:q.big?1.2:.62});this.quake(g,q.big?14:4);this.puff(q,q.big?16:7,'#8d7c68',q.big?1.8:1);const same=this.cubes.filter(o=>o!==q&&!o.big&&!o.from&&Math.abs(o.x-q.x)<1&&Math.abs(o.y-q.y)<1);if(same.length)this.cubes=this.cubes.filter(o=>!same.includes(o));}}void was;}
  for(const b of this.bits){b.age+=dt;if(b.still)continue;b.vz-=430*dt;b.z+=b.vz*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.spin*dt;if(b.z<=0){b.z=0;if(b.vz<-70){b.vz*=-.32;b.vx*=.5;b.vy*=.5;b.spin*=.5;}else b.still=true;}}
  this.bits=this.bits.filter(b=>b.age<b.life);for(const q of this.dust){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*2.4;q.vy*=1-dt*2.4;q.r+=dt*13;}this.dust=this.dust.filter(q=>q.t<q.life);
  if(this.shout&&(this.shout.left-=dt)<=0)this.shout=null;if(this.singing)this.tune.step(dt,g,this.singing,this.singing.k,on?this.singing.level??1:clamp(1.15-dist(g.actor,this.singing)/620));else if(this.tune.notes.length)this.tune.step(dt,g,REST,0,0);
  this.people(dt,g);this.carting(dt);this.okay=this.rig.held&&on?this.room(g,this.rig.held,this.rig.held.x,this.rig.held.y):true;if(on||this.empty)return;
  // Between customers.
  const idle=!duty,near=dist(g.actor,this.boss);
  if(jobWaiting(two,'crane')&&!g.interior){if(d<900&&near<430){if((this.seen+=dt)>.5&&!two.state.jobs.crane.found){two.state.jobs.crane.found=true;g.emit('save');}if((this.wait-=dt)<=0&&!this.shout){this.call(this.boss,MUTTER[this.told++%MUTTER.length],2.6);this.wait=6;}}else this.seen=0;return;}
  if(idle&&this.n>=6&&!this.shout&&(this.wait-=dt)<=0&&d<700&&!g.riding){
   const q=this.folk.filter(p=>dist(p,g.actor)<150).sort((a,b)=>dist(a,g.actor)-dist(b,g.actor))[0];if(!q){this.wait=.6;return;}
   const list=q===this.boss?AFTER.boss:q===this.man?AFTER.man:q.socks?[AFTER.hands[2]]:AFTER.hands.slice(0,2);this.call(q,list[this.told++%list.length],2.6);this.wait=9;}
 }
 voices(g){return this.shout&&!g.interior?[{actor:this.shout.actor,text:this.shout.text,id:'yard-'+this.shout.text,exact:true}]:[];}
}
// ---- Selling ice creams next to it, ever after ------------------------------------------
export class Stall{
 constructor(at){this.at=at;this.man=hand('pod-stall',{x:at.x+36,y:at.y+16,a:PI/2},{kit:'ices',color:'#f3f1ea',trim:'#2f3b46'});this.cube={x:at.x+at.w-14,y:at.y+18};this.tune=new Tune();this.n=0;this.wait=1;this.left=0;}
 step(dt,g){
  const d=g.interior||g.circuit.active?9999:dist(g.actor,this.man);this.on=d<1200;this.left-=dt;if(!this.on)return;this.tune.step(dt,g,this.cube,1,clamp(1.15-d/470)*.8);
  this.man.a+=turn((d<240?Math.atan2(g.actor.y-this.man.y,g.actor.x-this.man.x):PI/2+Math.sin(g.time*.6)*.5)-this.man.a)*Math.min(1,dt*5);this.man.lift=Math.max(0,Math.sin(g.time*5.4))*(this.left>0?2.4:0);
  if((this.wait-=dt)<=0&&d<190&&!g.story.two.duty){this.text=AFTER.ices[this.n++%AFTER.ices.length];this.left=2.6;this.wait=11;}
 }
 voices(g){return this.on&&this.left>0&&!g.interior?[{actor:this.man,text:this.text,id:'stall-'+this.text,exact:true}]:[];}
}
export const yardOpen=two=>two.phase==='free'&&two.state.passed.includes(POD)&&two.quest?.id!=='charlie';
export {HANG,TOUCH,wreck};
