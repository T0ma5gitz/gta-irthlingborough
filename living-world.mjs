import {evade} from './pedestrian-hop.mjs?v=125';
import {clearChipShot} from './chips-easter-egg.mjs?v=125';
import {sayAmbient,ageAmbient} from './speech.mjs?v=125';
import {SportsGames,SPORTS,HOOPS} from './sports.mjs?v=125';
export {SPORTS};
import {REC_PITCH} from './borough-layout.mjs?v=125';
import {COURT} from './outskirts-plan.mjs?v=122';
import {isWater,onRoad,surfaceAt} from './terrain.mjs?v=125';
import {trackPoint,nearestTrack,circuitBlocked,TRACK_EDGE} from './circuit.mjs?v=125';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const PLAZA={x:3270,y:1910,w:290,h:340,fountain:{x:3415,y:2070,r:35},benches:[{x:3330,y:2130,a:0},{x:3500,y:2010,a:Math.PI/2}]};

export const FROG_HOME={x:2820,y:6170};
export function flourishBlocked(x,y,r=10){return Math.hypot(x-PLAZA.fountain.x,y-PLAZA.fountain.y)<r+PLAZA.fountain.r;}
function player(id,x,y,color,extra={}){return {id,x,y,a:0,color,phase:0,kickCooldown:0,bark:'',barkTime:0,...extra};}
function spectatorGroup(t,count){const p=trackPoint(t),candidates=[1,-1].map(side=>Array.from({length:count},(_,i)=>({x:p.x-Math.sin(p.a)*side*175+Math.cos(p.a)*(i-(count-1)/2)*30,y:p.y+Math.cos(p.a)*side*175+Math.sin(p.a)*(i-(count-1)/2)*30,a:p.a-side*Math.PI/2}))),group=candidates.find(g=>g.every(q=>q.x>135&&q.x<2460&&q.y>135&&q.y<1650&&!circuitBlocked(q.x,q.y,14)&&nearestTrack(q).d>TRACK_EDGE+55));return (group||[]).map((q,i)=>player('fan-'+t+'-'+i,q.x,q.y,['#db9cae','#78b9b1','#e3c4a0','#91a9cf','#c0a4cd'][i%5],{...q,role:'fan',bark:'',barkTime:0}));}
const SPECTATORS=[...spectatorGroup(.12,3),...spectatorGroup(.44,5),...spectatorGroup(.68,2),...spectatorGroup(.90,2)];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Unhurried pottering: walk to a spot, pause, pick another.
const potter=(time,i,period)=>{const n=Math.floor(time/period+i*.37)+i*17;return n*2.399;};
export class LivingWorld {
 constructor(){
  this.sports=new SportsGames();
  this.balls=Object.entries(SPORTS).map(([kind,f])=>({kind,x:f.x+f.w/2,y:f.y+f.h/2,vx:0,vy:0,r:f.radius,rotation:0,age:0,z:0,resetWait:0,resets:0}));
  const f=SPORTS.football,b=SPORTS.basketball;
  this.footballers=[player('blue0',f.x+f.w*.22,f.y+f.h*.35,'#387cc6',{team:0,number:7}),player('blue1',f.x+f.w*.22,f.y+f.h*.70,'#387cc6',{team:0,number:9}),player('red0',f.x+f.w*.78,f.y+f.h*.35,'#c75063',{team:1,number:4}),player('red1',f.x+f.w*.78,f.y+f.h*.70,'#c75063',{team:1,number:8})];
  this.basketballers=[player('hoops0',b.x+b.w*.35,b.y+b.h*.4,'#e1bd45',{team:0,number:2}),player('hoops1',b.x+b.w*.65,b.y+b.h*.6,'#303442',{team:1,number:3})];
  this.locals=[player('plaza-seat',3330,2126,'#d19bb0',{role:'seated',a:-Math.PI/2}),player('plaza-stroll',3465,2150,'#97b9ca',{role:'stroll'})];
  this.workers=[[6100,3840],[6705,4095],[7445,4160],[7310,4555],[6320,4925]].map(([x,y],i)=>player('worker'+i,x,y,'#eb8b39',{role:'worker',home:{x,y},a:i}));
  this.spectators=SPECTATORS.map(p=>({...p}));this.cheerClock=5;this.cheerIndex=0;this.cheer=null;this.actorPose=null;
  this.frog={...FROG_HOME,a:0,age:0,wait:1.5,hop:0,from:null,to:null,z:0};
 }
 get townNPCs(){return [...this.locals,...(this.offShift?[]:this.workers),...this.footballers,...this.basketballers];}
 resetBall(ball){clearChipShot(ball);const f=SPORTS[ball.kind];Object.assign(ball,{x:f.x+f.w/2,y:f.y+f.h/2,vx:0,vy:0,z:0,vz:0,shot:null,npcTouchWait:0,resetWait:.7,resets:ball.resets+1});}
 nearestBall(p,reach=null){return this.balls.find(b=>distance(p,b)<(reach??(b.kind==='basketball'?72:53)))||null;}
 actionLabel(g){if(g.arrested||g.riding||g.interior||g.circuit.active)return '';if(distance(g.player,this.frog)<65)return 'GREET FROG';const b=this.nearestBall(g.player);return b&&!b.shot&&!b.resetWait?(b.kind==='football'?'SHOOT FOOTBALL':'SHOOT BASKETBALL'):'';}
 act(g){const label=this.actionLabel(g);if(!label)return false;if(label==='GREET FROG'){g.compendium.discover('frog',g);g.emit('frogSound');this.frog.wait=.1;return true;}const b=this.nearestBall(g.player);return this.sports.shoot(b,g.player,this);}
 update(dt,g){
  for(const p of [...this.footballers,...this.basketballers])ageAmbient(p,dt,g);
  this.sports.update(dt,g,this);
  if(g.interior){this.actorPose=null;return;}
  if(g.circuit.active){this.actorPose=null;this.cheerClock-=dt;for(const [i,p] of this.spectators.entries()){ageAmbient(p,dt,g);this.watchRace(p,i,dt,g);}if(this.cheer)this.cheer.remaining-=dt;
   if(this.cheerClock<=0&&g.riding&&!g.speech?.blocked){const near=this.spectators.filter(p=>distance(p,g.actor)<760);if(near.length){const p=near[this.cheerIndex%near.length],lines=g.circuit.running?(g.circuit.valid?['Go on, Charlie!','Looking quick through here!','Keep it tidy!','That’s the line!','Come on, one more lap!']:['Shake it off. Next lap!','Keep going, Charlie!']):['Let’s see a lap!','Go on, Charlie!'];sayAmbient(p,lines[this.cheerIndex++%lines.length]);this.cheer={text:p.bark,remaining:3};this.cheerClock=14+this.cheerIndex%3*3;}else this.cheerClock=2;}return;
  }
  this.cheer=null;const previous=this.actorPose||{x:g.actor.x,y:g.actor.y};this.actorPose={x:g.actor.x,y:g.actor.y};
  for(const p of this.locals)if(p.role==='stroll'&&distance(p,g.actor)<1500&&!evade(g,p,dt,()=>true))this.walkTo(p,{x:3460+Math.cos(potter(g.time,1,6.5))*40,y:2120+Math.sin(potter(g.time,1,6.5))*65},27,dt,g);
  for(const [i,p] of this.workers.entries())if(distance(p,g.actor)<1500&&!evade(g,p,dt,()=>true))this.walkTo(p,{x:p.home.x+Math.cos(potter(g.time,i,5.5))*28,y:p.home.y+Math.sin(potter(g.time,i,5.5))*23},19,dt,g);
  for(const ball of this.balls){if(distance(ball,g.actor)>1500)continue;const f=SPORTS[ball.kind],players=ball.kind==='football'?this.footballers:this.basketballers;ball.resetWait=Math.max(0,ball.resetWait-dt);ball.npcTouchWait=Math.max(0,(ball.npcTouchWait||0)-dt);
   for(const [i,p] of players.entries()){p.kickCooldown=Math.max(0,p.kickCooldown-dt);this.play(p,this.sportsTarget(ball,p,i,players,f,g),ball,ball.kind==='football'?i%2?47:52:54,dt,g);this.npcBall(ball,p,g);}
   if(!ball.resetWait)this.actorBall(ball,g,previous,dt);
   this.sports.moveBall(ball,dt,g,b=>this.resetBall(b));
  }
  const a=this.frog;if(distance(a,g.actor)<1500){a.age+=dt;if(a.hop>0){a.hop=Math.max(0,a.hop-dt);const t=1-a.hop/.48;a.x=a.from.x+(a.to.x-a.from.x)*t;a.y=a.from.y+(a.to.y-a.from.y)*t;a.z=Math.sin(t*Math.PI)*13;if(!a.hop){a.z=0;a.wait=1.6+(Math.sin(a.age)+1)*.9;}}else{a.wait-=dt;if(a.wait<=0){const angle=a.age*2.17,point={x:FROG_HOME.x+Math.cos(angle)*40,y:FROG_HOME.y+Math.sin(angle)*32};if(Array.from({length:7},(_,i)=>({x:a.x+(point.x-a.x)*i/6,y:a.y+(point.y-a.y)*i/6})).every(p=>!isWater(p.x,p.y)&&!g.isBlocked(p.x,p.y,6))){a.from={x:a.x,y:a.y};a.to=point;a.a=Math.atan2(point.y-a.y,point.x-a.x);a.hop=.48;}else a.wait=.8;}}}
 }
 npcBall(ball,p,g){if(ball.resetWait||ball.shot||ball.npcTouchWait>0||p.kickCooldown>0||distance(p,ball)>=ball.r+17||!g.riding&&distance(g.player,ball)<80)return false;
  clearChipShot(ball);const shot=g.rng()<.1;ball.npcTouchWait=.35;p.kickCooldown=shot?1.4:.85;
  if(shot)return this.sports.shoot(ball,p,this,p.team);
  const f=SPORTS[ball.kind],target={x:clamp(ball.x+(p.team?-70:70),f.x+45,f.x+f.w-45),y:clamp(ball.y+Math.sin(g.time*1.6+p.number)*10,f.y+42,f.y+f.h-42)},a=Math.atan2(target.y-ball.y,target.x-ball.x),speed=ball.kind==='football'?64:59;ball.vx=Math.cos(a)*speed;ball.vy=Math.sin(a)*speed;ball.lastTeam=p.team;return true;
 }
 // Where a player wants to be. The nearest of each side goes for the ball, right up
 // to the line, so it can never settle out of everybody's reach; the others find
 // space. With Charlie on the ball they jockey around him instead of freezing.
 sportsTarget(ball,p,i,players,f,g){
  const inside=(x,y)=>({x:clamp(x,f.x+6,f.x+f.w-6),y:clamp(y,f.y+6,f.y+f.h-6)}),side=p.team?1:-1;
  const held=!g.riding&&distance(g.player,ball)<80,mates=players.filter(q=>q.team===p.team),chaser=!mates.some(q=>q!==p&&distance(q,ball)<distance(p,ball)-12);
  if(chaser&&held){const a=(p.team?0:Math.PI)+Math.sin(g.time*.55+i*1.9)*1.15;return inside(ball.x+Math.cos(a)*68,ball.y+Math.sin(a)*68);}
  const hoop=ball.shot&&HOOPS[ball.shot.hoop];if(hoop)return inside(hoop.x+(hoop.x<f.x+f.w/2?34:-34),hoop.y+side*24);
  if(chaser)return inside(ball.x+side*16,ball.y-4);
  const cx=f.x+f.w/2,cy=f.y+f.h/2,flank=ball.y>cy?-1:1;
  return inside(cx+side*f.w*.2+(ball.x-cx)*.4+Math.sin(g.time*.5+i*2.1)*42,cy+flank*f.h*.2+Math.cos(g.time*.43+i*1.7)*46);
 }
 play(p,t,ball,speed,dt,g){
  const d=distance(p,t);if(d>13)p.going=true;else if(d<4)p.going=false;
  const a=p.a;if(p.going)this.walkTo(p,t,speed,dt,g);
  const to=p.going&&distance(p,ball)>70?p.a:Math.atan2(ball.y-p.y,ball.x-p.x);p.a=a+wrap(to-a)*Math.min(1,dt*7);
 }
 // The trackside crowd follow Charlie's car, shuffle about, and hop as it flies past.
 watchRace(p,i,dt,g){
  p.home??={x:p.x,y:p.y,a:p.a};
  const car=g.actor,d=distance(p.home,car);if(d>1500){p.lift=0;return;}
  const seed=i*1.7,look=clamp(wrap(Math.atan2(car.y-p.home.y,car.x-p.home.x)-p.home.a),-1,1)*(d<1000?1:.3);
  p.a+=wrap(p.home.a+look+Math.sin(g.time*.8+seed)*.12-p.a)*Math.min(1,dt*5);
  const x=p.home.x+Math.sin(g.time*.45+seed)*5,y=p.home.y+Math.cos(g.time*.38+seed*1.3)*4;p.walk=(p.walk||0)+Math.hypot(x-p.x,y-p.y)/4;p.x=x;p.y=y;
  p.excited=clamp((p.excited||0)+(d<430&&Math.abs(car.speed||0)>60||p.barkTime>0?dt*3:-dt*.9),0,1);
  p.lift=p.excited*Math.abs(Math.sin(g.time*(5.2+i%3*.5)+seed))*7;
 }
 walkTo(p,t,speed,dt,g){const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);if(d<2)return;const step=Math.min(d,speed*dt),x=p.x+dx/d*step,y=p.y+dy/d*step;if(!g.isBlocked(x,y,10)&&(!onRoad(x,y,5)||p.number)){p.x=x;p.y=y;p.a=Math.atan2(dy,dx);p.phase+=step/11;}}
 actorBall(b,g,previous,dt){if(b.shot)return;const actor=g.actor,dx=actor.x-previous.x,dy=actor.y-previous.y,len=dx*dx+dy*dy,t=clamp(((b.x-previous.x)*dx+(b.y-previous.y)*dy)/(len||1),0,1),q={x:previous.x+dx*t,y:previous.y+dy*t},r=b.r+(g.riding?24:12);if(distance(b,q)>r||Math.hypot(dx,dy)>100)return;let nx=b.x-actor.x,ny=b.y-actor.y,n=Math.hypot(nx,ny);if(n<.1){nx=Math.cos(actor.a);ny=Math.sin(actor.a);n=1;}nx/=n;ny/=n;const impulse=clamp(Math.hypot(dx,dy)/Math.max(dt,.001)*1.35,60,480);b.vx=nx*impulse;b.vy=ny*impulse;b.x=actor.x+nx*(r+1);b.y=actor.y+ny*(r+1);}
}
