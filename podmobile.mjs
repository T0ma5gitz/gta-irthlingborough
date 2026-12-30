// The Podmobile: a present for finishing absolutely everything. A white supercar
// until somebody presses DERBY, and then it is the other one. Officially, both of
// them were crushed. Nobody has asked.
import {bodyContact} from './impact-physics.mjs?v=151';
import {heavy} from './beast-mode.mjs?v=151';
import {POD_PARTS} from './pod-cars.mjs?v=151';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
export const POD='podmobile',POD_TIME={on:3.5,off:2.9};
// How long the back tyres spin for, and how hard she pulls while they do.
export const SPIN=1.05,PUSH=30;
// What each part sounds like, on its way out or on its way home.
const NOISES=[['drop','podHiss',1],['rear','tyrePop',.94],['front','tyrePop',1.06],['skin','podSkin',1],['pipes','clank',1.15],['lungs','podLungs',1],['wing','podWing',1],['plough','podPlough',1]];
export class Podmobile{
 constructor(g){this.g=g;this.k=null;this.aim=false;this.forced=null;this.spin=0;this.loose=false;this.jolt=0;this.clock=0;this.burn=0;this.lofted=[];this.last=1;this.scooped=0;}
 get body(){return this.g.podmobile;}
 get data(){return this.g.adventure.data.podmobile;}
 get owned(){return this.g.garage.owned.includes(POD);}
 get driving(){return this.g.inCar&&this.g.activeVehicle===POD;}
 // Which of the two it is. Half way between, it is not yet the other one.
 get wants(){return this.forced??!!this.data?.derby;}
 get derby(){return this.k===1;}
 get changing(){return this.k!=null&&this.k>0&&this.k<1;}
 get still(){return Math.abs(this.body.speed||0)<6;}
 get plough(){return this.derby&&this.driving&&!this.g.circuit.active;}
 get voice(){return this.driving?this.derby||this.changing&&this.k>.6?'podderby':POD:null;}
 // Santa Pod has its own ideas about which one turns up. Null puts it back.
 set(mode){this.forced=mode;this.k=this.wants?1:0;this.spin=0;this.loose=false;this.fit();}
 toggle(){
  const g=this.g;if(!this.driving||this.forced!=null||g.circuit.active||g.story.controlLocked||g.arrested||g.destroyed||g.repair||this.changing||!this.still)return false;
  this.data.derby=!this.data.derby;this.body.speed=0;this.spin=0;this.fresh=true;this.k=clamp(this.k,.001,.999);g.resetDrivingInputs?.(true);g.emit('save');return true;
 }
 fit(){const b=this.body;b.morph=this.k;if(this.derby)b.form='podderby';else delete b.form;}
 step(dt){
  if(this.k==null)this.set(null);this.clock+=dt;this.jolt=Math.max(0,this.jolt-dt*4.5);const to=this.wants?1:0;
  if(this.k!==to){
   const was=this.fresh?1-to:this.k;this.fresh=false;this.k=clamp(this.k+(to?dt/POD_TIME.on:-dt/POD_TIME.off));this.body.speed=0;this.clatter(was,to);
   if(this.k===to){this.jolt=1.4;this.g.emit('quake',{power:to?5:3});this.g.emit('save');}this.fit();
  }
  for(const b of this.lofted){const l=b.loft;l.age+=dt;
   // A police car nobody is driving has nobody else to move it.
   if(this.g.cops.includes(b)&&(b.vacant||!this.g.wanted))this.g.impacts.stepFree(b,dt,(v,x,y)=>this.g.move(v,x,y,22));
   if(l.age>=l.span&&!l.down){l.down=true;this.g.emit('a2Sound',{kind:'clank',level:.35*this.near(b),rate:.7});this.dust(b,5);}if(l.age>l.span+.3)delete b.loft;}
  if(this.lofted.length)this.lofted=this.lofted.filter(b=>b.loft);
 }
 near(b){const d=Math.hypot(b.x-this.g.actor.x,b.y-this.g.actor.y);return clamp(1.1-d/900);}
 clatter(was,to){
  for(const [id,kind,rate] of NOISES){const [a,b]=POD_PARTS[id],at=to?a:b;if(to?was<=at&&this.k>at:was>=at&&this.k<at){this.g.emit('a2Sound',{kind,rate:to?rate:rate*(kind==='tyrePop'?.82:1.12),level:to?1:.8});if(kind==='tyrePop')this.puffs(id);}
   // The far end of the big ones is where they actually lock.
   const end=to?b:a;if(['wing','plough'].includes(id)&&(to?was<end&&this.k>=end:was>end&&this.k<=end)){this.jolt=1.2;this.g.emit('a2Sound',{kind:id==='plough'?'bigClang':'clank',level:id==='plough'?.55:.8});if(id==='plough')this.glint();}}
 }
 // How it sits: trembling while the parts move, squatting while the tyres spin.
 get pose(){
  const t=this.clock,c=this.changing?.6+.4*Math.sin(t*9):0,j=this.jolt,s=this.spin>0?1:0;
  return {dx:Math.sin(t*67)*.5*c,dy:Math.sin(t*79+1)*.5*c-(this.changing?Math.sin(this.k*PI)*2.4:0),angle:Math.sin(t*48)*.02*j+Math.sin(t*41)*.012*s,scale:1+j*.02+(this.changing?Math.sin(this.k*PI)*.035:0)};
 }
 puffs(id){const g=this.g,c=this.body,ca=Math.cos(c.a),sa=Math.sin(c.a),u=id==='rear'?-28:23;for(const s of [-1,1])for(let i=0;i<5;i++){const life=.35+Math.random()*.35,out=34+Math.random()*50,f=(Math.random()-.5)*50;g.particles.push({kind:'smoke',tone:'snow',source:'pod-fit',x:c.x+ca*u-sa*s*28,y:c.y+sa*u+ca*s*28,vx:-sa*s*out+ca*f,vy:ca*s*out+sa*f,life,duration:life,size:3+Math.random()*3,growth:18,opacity:.42});}this.jolt=1;}
 glint(){const c=this.body;this.g.beast.sparks({...c,x:c.x+Math.cos(c.a)*96,y:c.y+Math.sin(c.a)*96},9,{...c,speed:0});}
 dust(b,n){const g=this.g;for(let i=0;i<n;i++){const a=Math.random()*PI*2,life=.4+Math.random()*.3;g.particles.push({kind:'smoke',tone:'snow',source:'pod-land',x:b.x+Math.cos(a)*24,y:b.y+Math.sin(a)*16,vx:Math.cos(a)*40,vy:Math.sin(a)*40,life,duration:life,size:4+Math.random()*3,growth:20,opacity:.4});}}
 // ---- Off the line --------------------------------------------------------------------
 // From rest with the foot down, the back tyres go before the car does. Hold it
 // straight for a second and they bite. Touch the wheel first and it all comes round.
 launch(dt,input,steer){
  const c=this.body;if(!this.driving||this.derby||this.changing){this.spin=0;return null;}
  if(!input.up||input.down||input.brake||c.speed<-8){this.spin=0;this.loose=false;return null;}
  if(!this.spin){if(c.speed>14)return null;this.spin=SPIN;this.loose=false;}
  this.spin=Math.max(0,this.spin-dt);if(Math.abs(steer)>.28)this.loose=true;
  const g=this.g,ca=Math.cos(c.a),sa=Math.sin(c.a);this.burn+=dt;while(this.burn>=1/26){this.burn-=1/26;for(const s of [-1,1]){const life=.9+Math.random()*.6,back=40+Math.random()*60;g.particles.push({kind:'smoke',source:'drift',surface:g.surfaceAt(c.x,c.y),x:c.x-ca*28-sa*18*s,y:c.y-sa*28+ca*18*s,vx:-ca*back+(Math.random()-.5)*34-sa*s*16,vy:-sa*back+(Math.random()-.5)*34+ca*s*16,life,duration:life,size:6+Math.random()*4,growth:20});}}
  return {pull:.6+.4*(1-this.spin/SPIN),hand:this.loose};
 }
 // How hard the engine is trying while it is going nowhere.
 get flare(){return this.spin>0?.72+.2*(this.spin/SPIN)+Math.sin(this.clock*38)*.02:null;}
 // ---- The plough ------------------------------------------------------------------------
 // Nose first, anything short of a lorry goes up, over and out of the way. It is
 // put down again more or less as it was, and nobody rings anybody.
 scoop(b){
  if(!this.plough||!b||b===this.body||b.crushed||b.derby||heavy(b)||['bike','moto'].includes(b.type))return false;if(b.loft)return true;
  const g=this.g,c=this.body,v=c.speed;if(!(v>PUSH))return false;
  const ca=Math.cos(c.a),sa=Math.sin(c.a),dx=b.x-c.x,dy=b.y-c.y,along=dx*ca+dy*sa,across=-dx*sa+dy*ca;if(along<34)return false;
  if(!bodyContact({type:'podblade',x:c.x+ca*50,y:c.y+sa*50,a:c.a},b,9))return false;
  const side=Math.abs(across)<4?(this.last=-this.last):Math.sign(across),s=g.impacts.state(b),lane=s.follow?1.75:1,on=30+v*.42,out=(130+v*.55)*lane;
  s.vx=ca*on-sa*side*out;s.vy=sa*on+ca*side*out;s.omega=side*(1.5+Math.random()*1.6)*(s.follow?1.5:1.9);s.age=0;s.strength=Math.max(s.strength,.55);
  if(b.roadPose||b.roadSpeed!=null){b.roadSpeed=(b.roadSpeed||0)*.15;b.pause=Math.max(b.pause||0,1.9);}else b.speed=(b.speed||0)*.2;
  b.loft={age:0,span:.46+Math.min(.34,v/1300),h:10+v*.05,side};this.lofted.push(b);this.scooped++;g.vehicleContacts.delete(b);
  c.speed*=.97;this.jolt=Math.max(this.jolt,.7);const at={...c,x:c.x+ca*96,y:c.y+sa*96};g.beast.sparks(at,12+Math.round(v/40),c);this.dust({x:c.x+ca*58,y:c.y+sa*58},6);
  g.emit('a2Sound',{kind:'podScoop',rate:.92+Math.random()*.2,level:clamp(.45+v/420)});g.emit('quake',{power:2+v/130});return true;
 }
 // Called as it moves, before anything has the chance to be solid.
 drive(){if(!this.plough||this.body.speed<=PUSH)return;const g=this.g,c=this.body;for(const b of [...g.traffic,...g.cops,...g.missionVehicles,...g.vehicles])if(Math.abs(b.x-c.x)<150&&Math.abs(b.y-c.y)<150&&b.visible!==false)this.scoop(b);}
}
// How high somebody else's car is, on its way past.
export function loftOf(b){const l=b.loft;if(!l||l.age>=l.span)return null;const u=l.age/l.span,h=Math.sin(u*PI)*l.h;return {h,tilt:Math.sin(u*PI)*.12*l.side};}
