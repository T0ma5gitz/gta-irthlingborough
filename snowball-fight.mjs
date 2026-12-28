// A snowball fight on the Rec, and a smaller one by the lakes. The same people
// are always there: strolling and chatting in the cold, then picking sides as
// soon as there is enough on the ground. Only the drawing knows about them:
// they are never solid, saved, counted or used by a mission, and everybody
// still hops out of Charlie's way through crowd-hop.mjs.
import {cover,winter} from './season.mjs?v=112';
import {withinVehicle} from './walk-clearance.mjs?v=125';
import {crowdOffset} from './crowd-hop.mjs?v=125';
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const PITCHES=[{x:2080,y:1840,r:92,people:6},{x:3030,y:6110,r:86,people:4}];
const COATS=['#b5474e','#3f7196','#d3a03f','#5b8a63','#7d5a94','#c97548'];
const person0=(f,i)=>{const side=i%2?1:-1,a=i*TAU/f.people;return {x:f.x+Math.cos(a)*f.r*.6,y:f.y+Math.sin(a)*f.r*.6,a:a+Math.PI,walk:0,phase:i,color:COATS[(i+f.people)%6],id:'snow-'+f.x+'-'+i,side,i,wait:rand(0,3),goal:null,arm:0,crouch:0,lift:0,flinch:0};};
export class SnowballFights{
 constructor(){this.game=null;this.fights=[];this.balls=[];this.puffs=[];}
 step(g,dt,area){
  if(!winter)return;
  if(g!==this.game){this.game=g;this.fights=PITCHES.map(f=>({...f,on:0,people:Array.from({length:f.people},(_,i)=>person0(f,i))}));this.balls=[];this.puffs=[];}
  if(g.interior||g.circuit.active||!(dt>0))return;
  const p=g.player,v=this.was&&dt>0?{x:(p.x-this.was.x)/dt,y:(p.y-this.was.y)/dt}:{x:0,y:0};this.was={x:p.x,y:p.y};
  for(const f of this.fights){
   if(f.x+f.r+500<area.left||f.x-f.r-500>area.right||f.y+f.r+500<area.top||f.y-f.r-500>area.bottom)continue;
   const playing=cover.depth>(f.on?.22:.36);if(playing!==!!f.on){f.on=playing?1:0;for(const q of f.people){q.goal=null;q.wait=rand(0,1.6);}}
   for(const q of f.people)this.think(g,f,q,dt,v);
  }
  this.wreck(g,area);this.fly(g,dt);
 }
 // The walls are only snow: a car goes straight through and takes them with it.
 blocks(f){return f.wall??=[-1,1].flatMap(s=>(f.people.length>4?[-.42,.42]:[0]).flatMap(dy=>Array.from({length:5},(_,i)=>({x:f.x+s*f.r*.34+s*Math.abs(i-2)*3,y:f.y+dy*f.r+(i-2)*11,down:false}))));}
 wreck(g,area){
  if(cover.depth<.5){for(const f of this.fights)for(const b of this.blocks(f))b.down=false;return;}
  const cars=[...(g.riding?[g.actor]:[]),...g.cops,...g.missionVehicles].filter(c=>Math.abs(c.speed||0)>12);if(!cars.length)return;
  for(const f of this.fights)if(f.x+f.r>area.left&&f.x-f.r<area.right&&f.y+f.r>area.top&&f.y-f.r<area.bottom)for(const b of this.blocks(f)){
   if(b.down||!cars.some(c=>Math.abs(c.x-b.x)<70&&Math.abs(c.y-b.y)<70&&withinVehicle(c,b.x,b.y,8)))continue;
   b.down=true;this.puffs.push({x:b.x,y:b.y,age:0,big:true});g.emit('workshopSound',{kind:'snowball',options:{level:.45,rate:rand(.8,1)}});
  }
 }
 think(g,f,q,dt,v){
  q.arm=Math.max(0,q.arm-dt*3);q.flinch=Math.max(0,q.flinch-dt*2.6);q.lift=q.flinch>0?Math.sin(q.flinch*Math.PI)*7:0;
  if(crowdOffset(q).lift)return;
  // On your side of the line, unless you are only out for a stroll.
  const pick=()=>{for(let k=0;k<9;k++){const a=rand(0,TAU),d=Math.sqrt(Math.random())*f.r,x=f.x+(f.on?q.side*rand(.42,1)*f.r:Math.cos(a)*d),y=f.y+(f.on?rand(-.8,.8)*f.r:Math.sin(a)*d);if(!g.worldBlocked(x,y,12))return {x,y};}return null;};
  if(q.goal){
   const dx=q.goal.x-q.x,dy=q.goal.y-q.y,d=Math.hypot(dx,dy),pace=(f.on?104:30)*dt;
   if(d<=pace){q.goal=null;q.wait=f.on?rand(.25,1.1):rand(3,8);}
   else{const x=q.x+dx/d*pace,y=q.y+dy/d*pace;if(g.worldBlocked(x,y,10)){q.goal=null;q.wait=.4;}else{q.x=x;q.y=y;q.walk+=pace/9;q.a+=wrap(Math.atan2(dy,dx)-q.a)*Math.min(1,dt*9);}}
   return;
  }
  q.wait-=dt;
  if(!f.on){
   // Stop for a natter, facing whoever is nearest.
   const o=f.people.filter(k=>k!==q).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0];
   q.a+=wrap(Math.atan2(o.y-q.y,o.x-q.x)-q.a)*Math.min(1,dt*4);if(q.wait<=0)q.goal=pick();return;
  }
  if(!q.aim){
   // Charlie is fair game on foot, unless he is busy with something important.
   const p=g.player,near=Math.hypot(p.x-q.x,p.y-q.y),fair=!g.riding&&!g.wanted&&near<230&&near>40&&!g.story.controlLocked&&!g.incidentLocked&&!g.custody.active&&!g.objective;
   const foes=f.people.filter(k=>k.side!==q.side);q.aim=fair&&Math.random()<.24?p:foes[Math.floor(Math.random()*foes.length)];q.crouch=.55;
  }
  q.a+=wrap(Math.atan2(q.aim.y-q.y,q.aim.x-q.x)-q.a)*Math.min(1,dt*10);
  if((q.crouch-=dt)>0||q.wait>0)return;
  const t=q.aim,d=Math.hypot(t.x-q.x,t.y-q.y),time=.34+d/520,lead=t===g.player?.55:.2,miss=t===g.player?16:22;
  this.balls.push({x:q.x,y:q.y,from:{x:q.x,y:q.y},to:{x:t.x+(t===g.player?v.x*time*lead:0)+rand(-miss,miss),y:t.y+(t===g.player?v.y*time*lead:0)+rand(-miss,miss)},age:0,time,high:16+d*.13,by:q,at:t});
  q.arm=1;q.aim=null;q.goal=pick();q.wait=rand(.2,.8);
 }
 fly(g,dt){
  for(const b of this.balls){
   b.age+=dt;const u=Math.min(1,b.age/b.time);b.x=b.from.x+(b.to.x-b.from.x)*u;b.y=b.from.y+(b.to.y-b.from.y)*u;b.z=13*(1-u)+Math.sin(u*Math.PI)*b.high;
   if(u<1)continue;b.done=true;
   const p=g.player,near=Math.hypot(p.x-b.x,p.y-b.y),target=[...this.fights.flatMap(f=>f.people),...(g.riding?[]:[p])].find(q=>q!==b.by&&Math.hypot(q.x-b.x,q.y-b.y)<15);
   if(target&&target!==p){target.flinch=1;}
   this.puffs.push({x:b.x,y:b.y-(target?8:0),age:0,big:!!target});
   if(near<420)g.emit('workshopSound',{kind:'snowball',options:{level:(target===p?1:.5)*(1-near/470),rate:rand(.9,1.15)}});
  }
  this.balls=this.balls.filter(b=>!b.done);for(const q of this.puffs)q.age+=dt;this.puffs=this.puffs.filter(q=>q.age<.6);
 }
 // Little walls of packed snow go up once it is deep enough to build.
 drawForts(c,area){
  if(!winter||cover.depth<.5)return;c.save();c.globalAlpha*=Math.min(1,(cover.depth-.5)*3);
  for(const f of this.fights){if(f.x+f.r<area.left||f.x-f.r>area.right||f.y+f.r<area.top||f.y-f.r>area.bottom)continue;
   for(const {x:u,y:v,down} of this.blocks(f)){
    c.fillStyle='#a9bfcf';c.beginPath();c.ellipse(u+1.5,v+4,8,down?4:6.5,0,0,TAU);c.fill();
    if(down){c.fillStyle='#f4f8fb';c.beginPath();c.ellipse(u-2,v+2,6,3,0,0,TAU);c.ellipse(u+5,v+4,4,2.4,0,0,TAU);c.fill();continue;}
    c.fillStyle='#dbe7ef';c.beginPath();c.arc(u,v,7.4,0,TAU);c.fill();c.fillStyle='#fbfdff';c.beginPath();c.arc(u-1.2,v-2,5.4,0,TAU);c.fill();
   }}
  c.restore();
 }
 draw(c,area,person){
  if(!winter)return;
  for(const f of this.fights)for(const q of f.people){
   if(q.x<area.left-30||q.x>area.right+30||q.y<area.top-30||q.y>area.bottom+30)continue;
   person(c,q,q.color,.92);if(!f.on)continue;
   const o=crowdOffset(q),x=q.x+o.x,y=q.y+o.y-(o.lift||q.lift),reach=q.arm>0?13:8,a=q.a+(q.arm>0?.15:.75);
   c.strokeStyle=q.color;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x+Math.cos(q.a+1.4)*6,y+Math.sin(q.a+1.4)*6);c.lineTo(x+Math.cos(a)*reach,y+Math.sin(a)*reach);c.stroke();
   if(q.aim){c.fillStyle='#ffffff';c.strokeStyle='#9db4c4';c.lineWidth=.8;c.beginPath();c.arc(x+Math.cos(a)*(reach+3),y+Math.sin(a)*(reach+3),3.3,0,TAU);c.fill();c.stroke();}
  }
 }
 drawBalls(c){
  for(const b of this.balls){c.fillStyle='#2b404c38';c.beginPath();c.ellipse(b.x+2,b.y+2,4,2.6,0,0,TAU);c.fill();c.fillStyle='#ffffff';c.strokeStyle='#90a9bb';c.lineWidth=1;c.beginPath();c.arc(b.x,b.y-(b.z||0),4,0,TAU);c.fill();c.stroke();}
  for(const p of this.puffs){const u=p.age/.6;c.save();c.globalAlpha=(1-u)*.95;for(let i=0;i<9;i++){const a=i*2.4,d=(p.big?22:15)*u*(.5+i%3*.3);c.fillStyle=i%3?'#ffffff':'#d3e2ec';c.beginPath();c.arc(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.8-Math.sin(u*Math.PI)*7,(p.big?4.4:3.2)*(1-u*.5),0,TAU);c.fill();}c.restore();}
 }
}
