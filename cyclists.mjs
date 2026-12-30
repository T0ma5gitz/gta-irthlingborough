import {winter} from './season.mjs?v=112';
// People out on their bikes: round the lakes and the Rec, and along the quieter
// roads in town. They are scenery with manners. They keep left, slow down for
// anyone in front, give Charlie a ring of the bell and hop out of the way like
// everybody else. Missions, police, traffic and saves never see them.
import {nodes,links,connection,pointOnRoad} from './terrain.mjs?v=144';
import {withinVehicle} from './walk-clearance.mjs?v=144';
import {ROADWORKS,heldAtLorry} from './traffic.mjs?v=144';
import {onBridge} from './east-plan.mjs?v=144';
import {hopLift,hopSeconds} from './pedestrian-hop.mjs?v=144';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const skip=/^(cross-ring|works-|farm-|home-drive|grandma-drive|club-drive|paddock-trail|lakes-bridge)/;
const rideable=road=>!road.private&&!skip.test(road.id);
const RANGE=1500,FAR=2000;
const LOOKS=[
 {frame:'#4f8f86',top:'#e6b65b',helmet:'#f3ead7',skin:'#d6b28f'},{frame:'#b9583f',top:'#5f86a8',helmet:'#2f3f55',skin:'#8f6248'},
 {frame:'#56627f',top:'#cf6f86',helmet:'#e8e1d2',skin:'#e0bd9c'},{frame:'#c9a24d',top:'#6e9a68',helmet:'#a8463c',skin:'#c99a75'},
 {frame:'#7a5b86',top:'#ece3cf',helmet:'#4a7d8c',skin:'#6f4c3a'},{frame:'#dfe3da',top:'#d98a4e',helmet:'#39495c',skin:'#d9b08c'}
];
// One lane is all there is past the lorry, and later on the planks. A bicycle
// tucks into it well before it starts and moves back out when it has finished.
const NARROW={in:[28,150],out:[1022,905]},smooth=u=>u*u*(3-2*u);
export const squeeze=d=>smooth(clamp((d-NARROW.in[0])/(NARROW.in[1]-NARROW.in[0]),0,1))*smooth(clamp((NARROW.out[0]-d)/(NARROW.out[0]-NARROW.out[1]),0,1));
const overBridge=road=>road.id==='nene-bridge';
export const lane=(road,reverse,t)=>{
 const p=pointOnRoad(road,reverse?1-t:t),a=wrap(p.a+(reverse?Math.PI:0));let off=road.surface==='road'?road.width/2-11:road.width*.24;
 if(ROADWORKS.on&&overBridge(road)){const east=Math.cos(a)>0;off+=((east?40:8)-off)*squeeze(onBridge(p.x,p.y).along);}
 return {x:p.x+Math.sin(a)*off,y:p.y-Math.cos(a)*off,a};
};
export class Cyclists{
 constructor(rng=Math.random){
  this.rng=rng;this.clock=0;this.bell=9;
  this.riders=LOOKS.map((look,i)=>({...look,id:'cyclist-'+i,type:'bike',cyclist:true,out:false,x:0,y:0,a:0,speed:0,cruise:62+i*7,pedals:i,lift:0,wait:0}));
 }
 // Never appears in the picture: always round the corner from it.
 place(g,r,view){
  const me=g.mapActor,nature=me.y>5300||me.x<2300&&me.y<3000;
  for(let i=0;i<40;i++){
   const road=links[Math.floor(this.rng()*links.length)];
   if(!rideable(road)||overBridge(road)&&(ROADWORKS.on||ROADWORKS.shut)||road.length<180||nature&&road.surface==='road'&&i<30)continue;
   const reverse=this.rng()<.5,t=.1+this.rng()*.8,p=lane(road,reverse,t),d=Math.hypot(p.x-me.x,p.y-me.y);
   if(d>RANGE||this.visible(p,view,150)||g.worldBlocked(p.x,p.y,12)||this.riders.some(o=>o!==r&&o.out&&Math.hypot(o.x-p.x,o.y-p.y)<420))continue;
   Object.assign(r,p,{road,reverse,along:t*road.length,out:true,speed:r.cruise,hop:null,wait:0});return;
  }
 }
 visible(p,v,m){return p.x>v.left-m&&p.x<v.right+m&&p.y>v.top-m&&p.y<v.bottom+m;}
 next(r){
  const at=r.reverse?r.road.from:r.road.to,from=r.reverse?r.road.to:r.road.from;
  const ways=at.links.filter(e=>rideable(e.road)&&!(ROADWORKS.shut&&overBridge(e.road))&&e.node.index!==from.index),pick=ways[Math.floor(this.rng()*ways.length)];
  if(pick){r.road=pick.road;r.reverse=pick.reverse;}else r.reverse=!r.reverse;
  r.along=0;
 }
 step(g,dt,view){
  if(g.interior||g.circuit.active||!(dt>0))return;
  // Nobody is on it when it goes, and nobody rides on to it afterwards.
  if(ROADWORKS.shut)for(const r of this.riders)if(r.out&&overBridge(r.road))r.out=false;
  g.deckRiders=ROADWORKS.on?this.riders.filter(r=>r.out&&r.x>7700&&r.x<9420&&r.y<1300):null;
  const me=g.mapActor;this.bell-=dt;
  if((this.clock-=dt)<=0){
   this.clock=.7;const limit=g.clock.light.sun<.25?3:6,busy=g.story.active||g.pursuitActive;
   for(const [i,r] of this.riders.entries()){
    if(r.out&&(Math.hypot(r.x-me.x,r.y-me.y)>FAR||i>=limit)&&!this.visible(r,view,150))r.out=false;
    if(!r.out&&i<limit&&!busy){this.place(g,r,view);break;}
   }
  }
  const bodies=[...g.traffic,...g.vehicles,...g.cops,...g.missionVehicles,...g.bikes,...(g.access?.cars||[])].filter(b=>b.visible!==false&&b.alpha!==0);
  for(const r of this.riders)if(r.out)this.ride(g,r,dt,bodies);
 }
 ride(g,r,dt,bodies){
  if(this.hop(g,r,dt,bodies))return;
  // Follow a point a little way up the lane, so corners become natural curves.
  const here=clamp(r.along/r.road.length,0,1),goal=lane(r.road,r.reverse,Math.min(1,(r.along+48)/r.road.length));
  let want=r.cruise;const ca=Math.cos(r.a),sa=Math.sin(r.a),ahead=(p,w,reach)=>{const dx=p.x-r.x,dy=p.y-r.y,l=dx*ca+dy*sa;return l>4&&l<reach&&Math.abs(dy*ca-dx*sa)<w;};
  const walker=!g.riding&&ahead(g.player,24,130),stopped=bodies.some(b=>ahead(b,34,92))||walker&&ahead(g.player,22,58)||g.peds.some(p=>ahead(p,17,46))||this.riders.some(o=>o!==r&&o.out&&ahead(o,18,60));
  // The same queue as everybody else.
  const held=!!g.deckRiders?.includes(r)&&heldAtLorry(r,[...g.traffic,...g.deckRiders],g.riding?g.actor:null);
  if(stopped||held)want=0;
  if(walker&&this.bell<=0){this.bell=14;g.emit('cyclistBell',{});}
  r.speed+=clamp(want-r.speed,-150*dt,45*dt);
  // Something has been left across the lane: turn round and go another way.
  r.wait=stopped&&!held&&!g.deckRiders?.includes(r)&&r.speed<3?r.wait+dt:0;
  if(r.wait>3.2){r.wait=0;r.reverse=!r.reverse;r.along=Math.max(0,r.road.length-r.along);r.speed=18;}
  const turn=wrap(Math.atan2(goal.y-r.y,goal.x-r.x)-r.a);
  r.a=wrap(r.a+clamp(turn,-3.1*dt,3.1*dt));
  const pace=r.speed*(1-.55*Math.min(1,Math.abs(turn)/1.6)),step=pace*dt;
  r.x+=Math.cos(r.a)*step;r.y+=Math.sin(r.a)*step;r.pedals+=step/13;
  // Advance only as fast as the bicycle itself really gets along the lane.
  const at=lane(r.road,r.reverse,here);r.along+=Math.max(0,Math.hypot(at.x-r.x,at.y-r.y)<70?step:0);
  const lead=(r.x-at.x)*Math.cos(at.a)+(r.y-at.y)*Math.sin(at.a);r.along=Math.max(r.along,Math.min(r.road.length,r.along+clamp(lead,0,step)));
  if(r.along>=r.road.length-20)this.next(r);
 }
 // Rider and bicycle leap together, land clear of the trouble and pedal on.
 hop(g,r,dt,bodies){
  const h=r.hop;
  if(h){
   h.age=Math.min(hopSeconds,h.age+dt);const u=h.age/hopSeconds,k=1-(1-u)**2;
   r.x=h.x+h.dx*k;r.y=h.y+h.dy*k;r.lift=hopLift(u);if(u>=1){r.hop=null;r.lift=0;r.speed=0;}
   return true;
  }
  const foot=!g.riding&&Math.hypot(g.player.x-r.x,g.player.y-r.y)<21?g.player:null;
  const car=foot?null:[...(g.riding?[g.actor]:[]),...bodies].find(b=>Math.abs(b.x-r.x)<130&&Math.abs(b.y-r.y)<130&&withinVehicle(b,r.x,r.y,13));
  const from=foot||car;if(!from)return false;
  const side=car?((r.y-car.y)*Math.cos(car.a)-(r.x-car.x)*Math.sin(car.a)>=0?1:-1):0,away=car?car.a+side*Math.PI/2:Math.atan2(r.y-from.y,r.x-from.x);
  for(const d of car?[72,96,54]:[44,60])for(const t of [0,.7,-.7,1.4,-1.4,2.3,-2.3]){
   const dx=Math.cos(away+t)*d,dy=Math.sin(away+t)*d;
   if(g.worldBlocked(r.x+dx,r.y+dy,13)||bodies.some(b=>withinVehicle(b,r.x+dx,r.y+dy,14)))continue;
   r.hop={x:r.x,y:r.y,dx,dy,age:0};g.emit('workshopSound',{kind:'pedestrianBlip'});return true;
  }
  return false;
 }
 draw(c,area,inArea){for(const r of this.riders)if(r.out&&inArea(area,r)){drawCyclist(c,r);c.night?.point?.(r.x+Math.cos(r.a)*34,r.y+Math.sin(r.a)*34,62,'#fff4d8',.5);}}
}
export function drawCyclist(c,r){
 const lift=r.lift||0,roll=Math.min(1,Math.abs(r.speed)/60),wobble=Math.sin(r.pedals)*roll*.8,kick=Math.sin(r.pedals)*6;
 c.save();c.translate(r.x,r.y);
 c.save();c.rotate(r.a);c.fillStyle='#273f4030';c.beginPath();c.ellipse(2+lift*.25,5+lift*.45,31,11,0,0,Math.PI*2);c.fill();c.restore();
 c.translate(0,-lift);c.rotate(r.a);c.translate(0,wobble);c.lineCap='round';c.lineJoin='round';
 for(const x of [-22,22]){c.fillStyle='#324756';c.beginPath();c.ellipse(x,0,10,4.5,0,0,Math.PI*2);c.fill();c.strokeStyle='#b7c3bf';c.lineWidth=1.5;c.beginPath();c.moveTo(x-7,0);c.lineTo(x+7,0);c.stroke();}
 c.strokeStyle=r.frame;c.lineWidth=4;c.beginPath();c.moveTo(-22,0);c.lineTo(-5,-7);c.lineTo(22,0);c.lineTo(-4,6);c.closePath();c.stroke();
 c.strokeStyle='#d9d7c2';c.lineWidth=2;c.beginPath();c.moveTo(0,-8);c.lineTo(0,8);c.moveTo(22,-12);c.lineTo(22,12);c.stroke();
 c.fillStyle='#3c5262';c.fillRect(-10,-5,12,10);c.fillRect(19,-13,6,4);c.fillRect(19,9,6,4);
 c.strokeStyle='#384f62';c.lineWidth=5;c.beginPath();c.moveTo(-2,-5);c.lineTo(-3+kick,-11);c.moveTo(-2,5);c.lineTo(-3-kick,11);c.stroke();
 c.fillStyle=r.top;c.beginPath();c.ellipse(-2,0,12,9,0,0,Math.PI*2);c.fill();
 c.strokeStyle=r.top;c.lineWidth=4;c.beginPath();c.moveTo(4,-7);c.lineTo(20,-10);c.moveTo(4,7);c.lineTo(20,10);c.stroke();
 if(winter){c.strokeStyle='#c8353d';c.lineWidth=3.4;const wave=Math.sin(r.pedals*1.4)*2.2;c.beginPath();c.moveTo(1,4);c.quadraticCurveTo(-8,6,-15,5+wave);c.stroke();c.fillStyle='#c8353d';c.beginPath();c.ellipse(4,0,5.5,7.6,0,0,Math.PI*2);c.fill();}
 c.fillStyle=r.skin;c.beginPath();c.arc(8,0,7,0,Math.PI*2);c.fill();
 c.fillStyle=r.helmet;c.beginPath();c.ellipse(7,0,7.6,5.8,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#26344540';c.lineWidth=1.3;for(const y of [-2.2,0,2.2]){c.beginPath();c.moveTo(2,y);c.lineTo(12,y);c.stroke();}
 c.restore();
}
