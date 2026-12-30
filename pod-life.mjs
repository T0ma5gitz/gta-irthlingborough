// The action at Santa Pod. Two dragsters race whenever the strip is clear and
// two drift cars lay down smoke until somebody walks onto their pad.
import {STRIP,PAD,TYRES} from './pod-plan.mjs?v=142';
import {MOVERS} from './east-places.mjs?v=145';
const UP=-Math.PI/2,far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const HOMES=[{x:10696,y:5030},{x:11012,y:5030}];
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k;};
export class PodLife{
 constructor(){
  this.phase='rest';this.t=0;this.board=[{time:5.675,speed:272.97},{time:5.902,speed:264.31}];this.lights=0;this.smoke=[];this.cheer=0;this.drifting=true;
  this.cars=HOMES.map((h,i)=>({...h,a:UP,v:0,lane:STRIP.lanes[i],home:h,color:['#d63a2e','#2f6fb5'][i],trim:['#ffd257','#f2f0ea'][i],flame:0,chute:0,done:false}));
  this.drift=[{u:0,k:1,color:'#e9e7e1',trim:'#d63a2e'},{u:Math.PI,k:1,color:'#2b3038',trim:'#7fd06a'}].map(d=>({...d,x:0,y:0,a:0,v:1}));for(const d of this.drift)this.place(d);
  this.solid=[...this.cars,...this.drift].map(car=>({car,parts:[{x:0,y:0,r:17},{x:0,y:0,r:17}]}));
 }
 // Somebody else needs the place: everything is put away, and brought back after.
 borrow(on){if(this.held===on)return;this.held=on;for(const s of this.solid)for(const m of s.parts)MOVERS.delete(m);if(on){this.phase='rest';this.t=0;this.lights=0;this.cars.forEach((c,i)=>Object.assign(c,HOMES[i],{a:UP,v:0,flame:0,chute:0,leg:0,done:false}));this.spare=this.drift;this.drift=[];}else{if(this.spare)this.drift=this.spare;this.phase='rest';this.t=0;this.lights=0;}}
 breathe(dt){this.t+=dt;this.cheer=Math.max(0,this.cheer-dt*.35);this.waft(dt);}
 waft(dt){for(const p of this.smoke){p.life-=dt*.62;p.x+=(p.vx+14)*dt;p.y+=(p.vy-6)*dt;p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.size+=dt*34;}this.smoke=this.smoke.filter(p=>p.life>0);}
 // Figure of eight round the two tyre stacks, tail hanging out.
 place(d){const [p,q]=TYRES,cx=(p.x+q.x)/2,cy=p.y,A=(q.x-p.x)*.86,s=Math.sin(d.u),c=Math.cos(d.u),x=cx+A*c,y=cy+A*.86*s*c*1.25,dx=-A*s,dy=A*.86*1.25*(c*c-s*s),a=Math.atan2(dy,dx),bend=Math.sin(d.u)*Math.sign(c||1);d.x=x;d.y=y;d.path=a;d.a=a-(c>0?-1:1)*.62*Math.min(1,Math.abs(c)*2.2)*d.v;d.rate=Math.hypot(dx,dy);}
 puff(x,y,size,vx=0,vy=0){if(this.smoke.length<90)this.smoke.push({x,y,size,vx,vy,life:1});}
 step(g,dt){
  const near=!g.interior&&!g.circuit.active&&g.actor.x>9400&&g.actor.y>300&&g.actor.y<6400;for(const s of this.solid)for(const m of s.parts)MOVERS.delete(m);
  if(!near){this.smoke.length=0;return;}
  this.breathe(dt);
  if(!this.held){this.strip(g,dt);this.pad(g,dt);}
  for(const {car,parts} of this.solid){if(this.held?!this.cars.includes(car):this.cars.includes(car)&&['run','slow'].includes(this.phase))continue;const l=this.cars.includes(car)?30:20;parts.forEach((m,i)=>{m.x=car.x+Math.cos(car.a)*(i?l:-l);m.y=car.y+Math.sin(car.a)*(i?l:-l);if(far(g.actor,m)>44)MOVERS.add(m);});}
 }
 drive(car,x,y,v,dt){const d=Math.hypot(x-car.x,y-car.y);if(d<3)return true;const a=Math.atan2(y-car.y,x-car.x),s=Math.min(d,v*dt);car.x+=Math.cos(a)*s;car.y+=Math.sin(a)*s;car.a=turn(car.a,a,Math.min(1,dt*5));return d-s<3;}
 strip(g,dt){
  const p=g.actor,on=p.x>STRIP.wallW&&p.x<STRIP.wallE&&p.y>1440&&p.y<4980,blocked=c=>far(p,c)<150,go=(phase)=>{this.phase=phase;this.t=0;};
  if(this.phase==='rest'){for(const c of this.cars){c.flame=c.chute=c.v=0;}this.lights=0;if(this.t>7&&!on)go('roll');}
  else if(this.phase==='roll'){
   if(on)return go('back');let ready=true;for(const c of this.cars){if(blocked(c))continue;c.leg??=0;const w=[[c.home.x<c.lane?10660:11046,4920],[c.lane,4960],[c.lane,4850]][c.leg];if(c.leg<3){if(this.drive(c,w[0],w[1],95,dt))c.leg++;ready=false;}else c.a=turn(c.a,UP,Math.min(1,dt*6));if(c.leg<3)ready=false;}
   if(ready){for(const c of this.cars)c.leg=0;go('burn');}
  }else if(this.phase==='burn'){
   for(const c of this.cars){c.a=UP;c.y-=dt*12;c.flame=.35;if(Math.random()<dt*34)this.puff(c.x+(Math.random()-.5)*34,c.y+34,15,(Math.random()-.5)*60,40+Math.random()*70);}
   if(this.t>2.4)go('stage');
  }else if(this.phase==='stage'){
   if(on&&p.y<4980)return go('back');for(const c of this.cars){c.a=UP;c.flame=.12;c.y+=Math.max(-46*dt,Math.min(46*dt,STRIP.start+48-c.y));}
   this.lights=this.t<2.6?0:Math.min(4,1+Math.floor((this.t-2.6)/.45));if(this.lights===4){this.cars.forEach((c,i)=>{c.acc=108+Math.random()*16;c.v=0;c.done=false;});this.cheer=1;go('run');}
  }else if(this.phase==='run'){
   for(const [i,c] of this.cars.entries()){if(!c.done){c.v+=c.acc*dt*(1+Math.max(0,1.2-this.t));c.y-=c.v*dt;c.flame=1;if(this.t<1.1&&Math.random()<dt*40)this.puff(c.x+(Math.random()-.5)*30,c.y+36,15,0,60);
     if(c.y<STRIP.finish){c.done=true;this.board[i]={time:this.t*.82,speed:c.v*.36};this.cheer=1;}}
    else{c.flame=0;c.chute=Math.min(1,c.chute+dt*4);c.v=Math.max(0,c.v-dt*(c.v>140?820:200));c.y=Math.max(1580,c.y-c.v*dt);}}
   if(this.cars.every(c=>c.done&&c.v<2))go('turn');
  }else if(this.phase==='turn'){
   for(const [i,c] of this.cars.entries()){c.chute=Math.max(0,c.chute-dt);if(this.t>1.4)c.a+=(i?-1:1)*-dt*1.6;}if(this.t>1.4+Math.PI/1.6)go('back');
  }else if(this.phase==='back'){
   this.lights=0;let all=true;for(const c of this.cars){c.flame=0;c.leg??=0;if(blocked(c)&&far(p,{x:c.x+Math.cos(c.a)*70,y:c.y+Math.sin(c.a)*70})<115){all=false;continue;}
    const west=c.home.x<c.lane,w=[[c.lane,4950],[west?10664:11046,4950],[c.home.x,c.home.y]][c.leg];if(w){if(this.drive(c,w[0],w[1],c.leg?95:c.y<4500?330:150,dt))c.leg++;all=false;}else{c.a=turn(c.a,UP,Math.min(1,dt*3));}}
   if(all){for(const c of this.cars)c.leg=0;go('rest');}
  }
 }
 pad(g,dt){
  const p=g.actor,on=p.x>PAD.x-10&&p.x<PAD.x+PAD.w&&p.y>PAD.y&&p.y<PAD.y+PAD.h+20;this.drifting=!on;
  for(const d of this.drift){d.v+=((on?0:1)-d.v)*Math.min(1,dt*(on?3:.9));if(d.v<.02)continue;d.u+=dt*d.v*300/Math.max(170,d.rate||300);this.place(d);if(d.v>.4&&Math.random()<dt*30)this.puff(d.x-Math.cos(d.a)*30,d.y-Math.sin(d.a)*30,13);}
 }
}
