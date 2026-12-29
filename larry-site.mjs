// Nene Works on the day Larry comes back: who is in, what is lying about, and
// what is left of it afterwards. It outlives the job until nobody is looking.
import {boxNear,inWorks} from './larry-plan.mjs?v=135';
import {evade} from './pedestrian-hop.mjs?v=139';
import {COMING,BEATS,PILES,SAND,LOOS,BOSS_CAR,MACHINES,GATES,gateHolds,POST,COVERED} from './larry-job-plan.mjs?v=135';
import {OCCUPIED} from './larry-job-script.mjs?v=134';
const PI=Math.PI,TAU=PI*2,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),rnd=(a,b)=>a+Math.random()*(b-a);
export const hand=(id,p,extra={})=>({id,name:'',role:'worker',kit:'hivis',color:'#eb8b39',trim:'#34483f',walk:0,lift:0,opacity:1,x:p.x,y:p.y,a:p.a||0,...extra});
export function stroll(p,to,speed,dt,face){
 const d=dist(p,to);if(d<2){if(face!==undefined)p.a+=turn(face-p.a)*Math.min(1,dt*8);return true;}
 const n=Math.min(d,speed*dt);p.a=Math.atan2(to.y-p.y,to.x-p.x);p.x+=Math.cos(p.a)*n;p.y+=Math.sin(p.a)*n;p.walk=(p.walk||0)+n/16;return false;
}
const WOOD=['#b98d58','#a87c4e','#8d683f','#c79c66','#7a5733'],METAL=['#98a5aa','#7e8d95','#c0cacd','#5f6f78'],DRUM=['#3f86b5','#c9483c','#efb52f','#5f6f78'];
export class Site{
 constructor(g){
  Object.assign(this,{clock:0,shut:0,ghost:false,over:false,litter:null,bits:[],wet:[],folk:[],larry:null,wave:0,says:null});
  this.boss=hand('job-boss',COMING.boss,{kit:'boss',foreman:true,a:.4});this.w1=hand('job-w1',COMING.w1,{a:2});this.w2=hand('job-w2',COMING.w2,{a:-2.4});
  this.yard=BEATS.map((b,i)=>hand('job-yard-'+i,{x:b[0][0],y:b[0][1]},{beat:b.map(([x,y])=>({x,y})),to:1,look:0,n:i}));
  this.yard.forEach((w,i)=>{const f=[.35,.6,.15,.8,.55,.3,.7,.45][i%8],[a,b]=w.beat;w.x=a.x+(b.x-a.x)*f;w.y=a.y+(b.y-a.y)*f;});
  this.piles=PILES.map(p=>({...p}));this.loos=LOOS.map(p=>({...p}));
  this.car={...BOSS_CAR,key:'street-coupe',type:'traffic',name:'The boss’s car',speed:0,hp:100,mission:true};
  this.machines=MACHINES.map(m=>({...m,home:{x:m.x,y:m.y,a:m.a},speed:0,empty:true,driver:m.who==='boss'?'boss':'hand'}));this.fork=null;
  this.clearYard(g);g.living.offShift=true;
 }
 // Nobody's own car gets left in there with the gates about to shut.
 clearYard(g){
  let n=0;for(const v of [...g.vehicles,...g.bikes])if(!v.temporary&&inWorks(v)){Object.assign(v,{x:7330+n%5*62,y:3400-Math.floor(n/5)*110,a:-PI/2,speed:0});g.impacts.clear(v);n++;}
  for(const v of [...g.access.cars])if(inWorks(v)&&!v.mission)g.access.remove(v);
 }
 get crew(){return [this.boss,this.w1,this.w2];}
 get people(){return [...this.crew,...this.yard,...this.folk];}
 machine(id){return this.machines.find(m=>m.id===id);}
 blocked(x,y,r){
  if(this.shut>.3&&gateHolds(x,y,r))return true;
  if(this.ghost||x<5500||x>7900||y<3600||y>5560)return false;
  for(const p of this.piles)if(!p.gone&&Math.abs(p.x-x)<60&&Math.hypot(p.x-x,p.y-y)<p.r+r)return true;
  for(const p of this.loos)if(!p.down&&Math.abs(p.x-x)<60&&boxNear(p,x,y,r))return true;
  if(!this.car.crushed&&this.car.visible!==false&&boxNear({...this.car,w:88,h:42},x,y,r))return true;
  for(const m of this.machines)if(boxNear({x:m.x,y:m.y,a:m.a,w:m.length,h:m.width},x,y,r))return true;
  return !!this.fork&&boxNear({...this.fork,w:56,h:34},x,y,r);
 }
 // Walls and fences only: what a wheel cannot go through.
 wall(g,x,y,r){const was=this.ghost;this.ghost=true;const hit=g.worldBlocked(x,y,r);this.ghost=was;return hit;}
 get sands(){return SAND;}
 sand(p){return SAND.find(s=>dist(s,p)<s.r-6);}
 sandNear(p,reach){let best=null;for(const s of SAND){const d=dist(s,p);if(d<reach&&(!best||d<dist(best,p)))best=s;}return best;}
 sound(g,p,kind,o={}){const d=dist(p,g.actor),level=(o.level??1)*Math.max(0,1-d/900);if(level>.03)g.emit('a2Sound',{kind,...o,level});}
 throwBit(p,b){this.bits.push({x:p.x,y:p.y,z:6,vx:0,vy:0,vz:0,a:rnd(0,TAU),spin:rnd(-9,9),w:14,h:4,color:'#b98d58',age:0,life:rnd(9,15),...b});if(this.bits.length>420)this.bits.splice(0,this.bits.length-420);}
 fling(p,n,a,power,make){for(let i=0;i<n;i++){const u=a+rnd(-1.15,1.15),v=power*rnd(.25,1);this.throwBit({x:p.x+rnd(-14,14),y:p.y+rnd(-12,12)},{vx:Math.cos(u)*v,vy:Math.sin(u)*v,vz:rnd(60,190),...make(i)});}}
 smash(g,p,a,power=160){
  if(p.gone)return;p.gone=true;const wood=p.kind==='planks'||p.kind==='pallets',pick=l=>l[Math.floor(Math.random()*l.length)];
  if(p.kind==='planks')this.fling(p,13,a,power,()=>({w:rnd(18,34),h:rnd(4,6),color:pick(WOOD)}));
  else if(p.kind==='pallets')this.fling(p,18,a,power,i=>({w:rnd(9,24),h:rnd(4,7),color:pick(WOOD)}));
  else if(p.kind==='pipes')this.fling(p,9,a,power*.8,()=>({w:rnd(30,42),h:6,color:pick(METAL),pipe:true}));
  else this.fling(p,6,a,power*1.25,i=>({w:19,h:19,color:DRUM[i%4],drum:true,roll:true}));
  if(wood)this.fling(p,10,a,power*1.3,()=>({w:rnd(3,7),h:2.4,color:pick(WOOD),life:4}));
  this.sound(g,p,wood?'woodCrash':'metalCrash',{rate:rnd(.88,1.14)});
 }
 // Over it goes. So does whoever was in it.
 topple(g,loo,a){
  if(loo.down)return null;loo.down={a,t:0};const n=this.loos.filter(l=>l.down).length-1,side=a+(Math.random()<.5?1:-1)*1.25;
  let to={x:loo.x,y:loo.y};for(const d of [66,52,80])for(const k of [0,PI,.6,-.6]){const q={x:loo.x+Math.cos(side+k)*d,y:loo.y+Math.sin(side+k)*d};if(!this.wall(g,q.x,q.y,12)){to=q;break;}}
  const p=hand('job-loo-'+loo.id,loo,{kit:n%2?'hat':'cap',color:['#7894ab','#b77c74','#8e8661','#766e8a'][n%4],trim:'#f1ece0',from:{x:loo.x,y:loo.y},land:to,t:0,paper:true});this.folk.push(p);
  // Blue, mostly.
  for(let i=0;i<13;i++)this.wet.push({x:loo.x+Math.cos(a)*(18+i*13)+rnd(-7,7),y:loo.y+Math.sin(a)*(18+i*13)+rnd(-7,7)+(i%2?5:-5)*(i/7),r:rnd(9,17)*(1-i*.045),t:-i*.055});
  this.fling({x:loo.x+Math.cos(a)*16,y:loo.y+Math.sin(a)*16},46,a,300,()=>({w:rnd(3,7),h:rnd(3,7),drop:true,color:Math.random()<.75?'#2f9bd8':'#7fd0f2',life:rnd(.7,1.3),vz:rnd(40,230)}));
  this.sound(g,loo,'slosh');this.sound(g,loo,'thud');return {p,text:OCCUPIED[n%OCCUPIED.length]};
 }
 dig(p,a,n=9,power=120){this.fling(p,n,a,power,()=>({w:rnd(3,6),h:rnd(3,6),drop:true,color:Math.random()<.5?'#d9b878':'#c29b58',life:rnd(.5,1)}));}
 // Up and down his beat, with a look round at each end.
 patrol(w,dt){
  if(w.busy>0){w.busy-=dt;return;}
  if(w.look>0){w.look-=dt;w.a+=Math.cos((1.7-w.look)*3.6)*dt*1.15;if(w.look<=0)w.to=1-w.to;return;}
  const q=w.beat[w.to],off=turn(Math.atan2(q.y-w.y,q.x-w.x)-w.a);if(Math.abs(off)>.06){w.a+=Math.max(-2.3*dt,Math.min(2.3*dt,off));if(Math.abs(off)>.5)return;}
  if(stroll(w,q,50,dt))w.look=1.7;
 }
 step(dt,g){
  this.clock+=dt;this.wave=Math.max(0,this.wave-dt);if(this.says&&(this.says.left-=dt)<=0)this.says=null;
  for(const b of this.bits){
   b.age+=dt;if(b.still)continue;b.vz-=430*dt;b.z+=b.vz*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.spin*dt;
   if(b.z<=0){b.z=0;if(b.drop){b.life=Math.min(b.life,b.age+.25);b.still=true;continue;}b.vz=Math.abs(b.vz)>60?-b.vz*.3:0;const k=b.roll?.86:.55;b.vx*=k;b.vy*=k;b.spin*=.6;if(Math.hypot(b.vx,b.vy)<9&&!b.vz)b.still=true;}
   if(b.roll&&!b.vz){b.vx*=Math.exp(-dt*1.3);b.vy*=Math.exp(-dt*1.3);}
  }
  this.bits=this.bits.filter(b=>b.age<b.life);for(const w of this.wet)w.t+=dt;for(const l of this.loos)if(l.down)l.down.t+=dt;
  for(const p of this.folk){p.t+=dt;const u=Math.min(1,p.t/.62);if(u<1){Object.assign(p,{x:p.from.x+(p.land.x-p.from.x)*u,y:p.from.y+(p.land.y-p.from.y)*u,lift:Math.sin(u*PI)*34,a:p.t*13});}else{p.lift=p.t<3.4?Math.max(0,Math.sin(p.t*13))*3:0;if(!(g.riding&&evade(g,p,dt,(x,y)=>!g.isBlocked(x,y,8))))p.a+=turn(Math.atan2(g.actor.y-p.y,g.actor.x-p.x)-p.a)*Math.min(1,dt*7);p.fist=p.t<4.5?.6+Math.sin(p.t*15)*.4:0;}}
  if(!g.interior&&dist(g.actor,{x:6800,y:4300})<2600)for(const w of this.yard){if(w.held)continue;if(g.riding&&inWorks(g.actor)&&evade(g,w,dt,(x,y)=>!g.isBlocked(x,y,8)))continue;this.patrol(w,dt);}
  if(this.over&&this.larry){const l=this.larry,near=dist(l,g.actor)<240&&!g.interior;stroll(l,POST,60,dt,near?Math.atan2(g.actor.y-l.y,g.actor.x-l.x):POST.a);}
 }
 // Everybody goes back to normal once nobody can see it happen.
 leave(g){g.living.offShift=false;}
 voices(){return this.says?[{actor:this.says.actor,text:this.says.text,id:'site-'+this.says.text,exact:true}]:[];}
}
export {COVERED,GATES};
