import {brokenLamps,failures} from './vehicle-lights.mjs?v=95';
import {bodyShape} from './impact-physics.mjs?v=145';
import {VEHICLES} from './vehicles.mjs?v=145';

const limit=(x,max=1)=>Math.max(0,Math.min(x,max));
const clamp=x=>Math.max(-1,Math.min(1,x));
const road=v=>v&&v.type!=='bike';
const paint=v=>v?.color||v?.tint||VEHICLES[v?.type]?.color||(v?.type==='london-bus'?'#bd4645':v?.police?'#e7e8de':'#44535d');
const stationary={x:0,y:0};

// Normalised body coordinates keep the same imprint through rotation, ownership
// changes and save/load. Only these small records belong to the vehicle.
function mark(v,r,n,force,rub){
 if(!road(v))return false;
 const {length,width}=bodyShape(v),c=Math.cos(v.a),s=Math.sin(v.a);
 const x=clamp(2*(c*r.x+s*r.y)/length),y=clamp(2*(c*r.y-s*r.x)/width);
 const end=Math.abs(x)>.78&&Math.abs(y)>.78?Math.abs(c*n.x+s*n.y)>.66:Math.abs(x)>Math.abs(y);
 const u=end?Math.sign(x||1):x,w=end?y:Math.sign(y||1);
 v.brokenLights=failures(v)|brokenLamps(u,w,force);
 // Mission checkpoints hold shallow vehicle copies. Keep previous dents immutable.
 const panels=v.panels=v.panels?.map(p=>({...p}))||[];
 let p=panels.find(p=>Math.hypot((p.x-u)*length,(p.y-w)*width)<21);
 if(!p){
  if(panels.length>=12){
   let weakest=0;
   for(let i=1;i<panels.length;i++)if(panels[i].dent+panels[i].wear*.2<panels[weakest].dent+panels[weakest].wear*.2)weakest=i;
   if(panels[weakest].dent>force)return false;
   panels.splice(weakest,1);
  }
  panels.push(p={x:+u.toFixed(3),y:+w.toFixed(3),dent:0,wear:0});
 }
 const before=p.dent;
 p.dent=+limit(before+force*(1-before*.55)).toFixed(3);
 if(force>=.16)v.brokenLights|=brokenLamps(p.x,p.y,p.dent);
 p.wear=+limit(p.wear+force*1.6+rub).toFixed(3);
 const glass=!['f1','kart','moto'].includes(v.type)&&v.model!=='trailer'&&v.model!=='sleigh'&&(!['van','lorry'].includes(v.model)||p.x>.25);
 return glass&&((before<.38&&p.dent>=.38)||(before<.76&&p.dent>=.76));
}

export class CollisionEffects{
 constructor(){
  this.contacts=new WeakMap();this.smokers=new WeakMap();this.bits=[];this.clock=0;
  this.playerAt=-1;this.lastAmbient=-1;
 }
 // Static geometry supplies a separating normal. Locate its support on the
 // oriented outline, blending to a corner as the car meets the wall obliquely.
 wall(g,v,normal,speed,angle,sliding=false,carrier=null){
  if(!normal||!road(v)||(!carrier&&Math.abs(speed)<8)||g.destroyed||g.repair)return;
  const len=Math.hypot(normal.x,normal.y);if(!len)return;
  const n={x:-normal.x/len,y:-normal.y/len},c=Math.cos(v.a),s=Math.sin(v.a),shape=bodyShape(v);
  const x=shape.length*.5*clamp((c*n.x+s*n.y)*2.7),y=shape.width*.5*clamp((c*n.y-s*n.x)*2.7);
  const ra={x:x*c-y*s,y:x*s+y*c},va={x:Math.cos(angle)*speed,y:Math.sin(angle)*speed};
  const vb=carrier||stationary,dx=va.x-vb.x,dy=va.y-vb.y,slip=Math.abs(dy*n.x-dx*n.y);
  if(!carrier&&v===g.actor){
   this.sliding=slip>38?v:null;
   this.surface={x:-n.x,y:-n.y};
  }
  const point={x:v.x+ra.x,y:v.y+ra.y};
  this.contact(g,v,null,{point,normal:n,ra,va,vb,
   closing:sliding?0:Math.max(0,dx*n.x+dy*n.y),slip});
 }
 contact(g,a,b,hit){
  if(!hit||!road(a)&&!road(b))return;
  const {normal:n,point,closing,slip,va,vb}=hit;
  if(closing<8&&slip<38)return;
  const key=b||this;
  let pairs=this.contacts.get(a),state=pairs?.get(key)||this.contacts.get(key)?.get(a);
  if(!state){
   if(!pairs)this.contacts.set(a,pairs=new WeakMap());
   state={seen:-1,emit:-1,hit:-1};pairs.set(key,state);
  }
  const now=this.clock,fresh=now-state.seen>.21||state.hit<0||(!b&&n.x*state.nx+n.y*state.ny<.58);
  state.seen=now;state.nx=n.x;state.ny=n.y;
  const impact=fresh&&closing>=8&&now-state.hit>.09;
  const scrape=slip>=38&&now-state.emit>=.082&&(!impact||slip>closing*.8);
  if(!impact&&!scrape)return;
  if(impact)state.hit=now;
  state.emit=now;
  const force=impact?limit(closing/300):0,rub=scrape?.045+limit(slip/360)*.12:0;
  const brokenA=mark(a,hit.ra,n,force,rub),brokenB=mark(b,hit.rb,n,force,rub),glass=brokenA||brokenB;
  const player=g.riding&&(a===g.actor||b===g.actor);
  if(player)this.playerAt=g.time;
  const dist=player?0:Math.hypot(point.x-g.actor.x,point.y-g.actor.y);
  if(dist>1150)return;
  if(dist<900&&(player||now-this.lastAmbient>.09)){
   if(!player)this.lastAmbient=now;
   g.emit('bodywork',{force,glass,scrape:scrape?limit(slip/300):0,player,level:player?1:.65*(1-dist/900)});
  }
  const count=(force>.1?Math.ceil(force*21):0)+(scrape?2+Math.floor(limit(slip/250)*4):0);
  const tx=-n.y,ty=n.x,tangent=(va.x+vb.x)*tx+(va.y+vb.y)*ty;
  for(let i=0;i<count;i++){
   if(!player&&this.bits.length>=68)break;
   const spark=scrape&&i<5||i%4===0,shard=glass&&!spark&&i%3===1;
   const angle=Math.random()*Math.PI*2,power=(45+force*185)*(Math.random()*.85+.3);
   const skid=spark&&scrape?-Math.sign(tangent)*Math.min(230,slip*.65):0;
   const life=spark?.24+Math.random()*.35:1.7+Math.random()*.85;
   this.add({x:point.x,y:point.y,z:5+Math.random()*5,life,total:life,
    vx:(va.x+vb.x)*.24+Math.cos(angle)*power+tx*skid,
    vy:(va.y+vb.y)*.24+Math.sin(angle)*power+ty*skid,
    vz:(spark?24:50)+Math.random()*(spark?55:95)*(.45+force),
    angle,spin:(Math.random()-.5)*36,spark,shard,player,
    size:spark?1.3:1.3+Math.random()*(shard?2:3.2),
    color:shard?'#b7e2eb':i%3===0?paint(b&&i%2?b:a):i%2?'#38414b':'#abb2b3'});
  }
 }
 add(p){
  if(this.bits.length>=100){
   if(!p.player)return;
   const i=this.bits.findIndex(b=>!b.player);
   this.bits.splice(Math.max(0,i),1);
  }
  this.bits.push(p);
 }
 // Called only for visible vehicles. Age, position and emission all use
 // simulation time, so paused frames cannot build up smoke.
 smoke(v,pose,player){
  if((pose.repairHP??pose.hp??v.hp??100)>25||v.transported||pose.repairFade>=1)return;
  const speed=Math.abs(v.roadSpeed??v.speed??0),fast=limit(speed/500),now=this.clock;
  const fade=1-(pose.repairFade||0);
  if(now<(this.smokers.get(v)??-1))return;
  this.smokers.set(v,now+(.099-.048*fast)/Math.max(.12,fade));
  const rear=['london-bus','kart','f1'].includes(v.type),d=bodyShape(v).length*(rear?-.34:v.model==='van'?.39:.32);
  const a=pose.a,cos=Math.cos(a),sin=Math.sin(a),life=1.25+Math.random()*.55;
  this.add({smoke:true,source:v,x:pose.x+cos*d,y:pose.y+sin*d,depth:pose.y+1,
   z:3,life,total:life,player,opacity:fade,angle:Math.random()*6.28,
   vx:cos*(v.speed||0)*.14+(Math.random()-.45)*(20+fast*40),
   vy:sin*(v.speed||0)*.14+(Math.random()-.5)*(14+fast*35),
   size:6+Math.random()*4,spread:11+fast*11,color:Math.random()<.5?'#394048':'#757b80'});
 }
 clear(v){
  if(this.sliding===v)this.sliding=null;
  delete v.panels;delete v.brokenLights;this.smokers.delete(v);this.contacts.delete(v);
  this.bits=this.bits.filter(p=>p.source!==v);
 }
 step(dt){
  this.clock+=dt;let live=0;
  for(const p of this.bits){
   if((p.life-=dt)<=0)continue;
   this.bits[live++]=p;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(p.smoke){
    p.depth+=p.vy*dt;
    const drag=Math.exp(-dt*2.3);p.vx*=drag;p.vy*=drag;
    p.z+=dt*37;p.size+=p.spread*dt;p.angle+=dt*1.8;continue;
   }
   p.vz-=460*dt;p.z+=p.vz*dt;p.angle+=p.spin*dt;
   if(p.z<=0){
    p.z=0;p.vz=p.vz< -30?-p.vz*.37:0;
    const drag=p.vz?.79:Math.exp(-dt*4.2);
    p.vx*=drag;p.vy*=drag;p.spin*=drag;
   }
  }
  this.bits.length=live;
 }
}

export function drawFragment(c,p){
 c.save();
 if(p.smoke){
  const t=p.life/p.total;
  c.globalAlpha*=t*p.opacity*.69;c.fillStyle=p.color;
  c.beginPath();c.ellipse(p.x+Math.sin(p.angle)*p.size*.28,p.y-p.z,p.size,p.size*.82,0,0,Math.PI*2);c.fill();
 }else{
  c.globalAlpha*=Math.min(1,p.life/(p.spark?.16:.52));
  if(p.spark){
   c.lineWidth=1.9;c.strokeStyle='#ffad38';c.beginPath();c.moveTo(p.x,p.y-p.z);
   c.lineTo(p.x-p.vx*.055,p.y-p.vy*.055-p.z+p.vz*.022);c.stroke();
   c.fillStyle='#fff6bf';c.fillRect(p.x-1,p.y-p.z-1,2.5,2.5);
  }else{
   const s=p.size;
   c.fillStyle='#17132357';c.fillRect(p.x-s*.6,p.y,s*1.2,1.5);
   c.translate(p.x,p.y-p.z);c.rotate(p.angle);c.scale(s,s*(.24+.7*Math.abs(Math.cos(p.angle))));
   c.fillStyle=p.color;c.beginPath();c.moveTo(-1,-.3);c.lineTo(.95,-.75);c.lineTo(.48,.85);c.lineTo(-.56,.5);c.fill();
   c.fillStyle=p.shard?'#f8ffff':'#c2c9ca';c.fillRect(-.8,-.4,1.4,.22);
  }
 }
 c.restore();
}
