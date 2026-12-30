// One canoe, no reason given. Hop in at the boatyard, paddle as far as the
// buoys in either direction, get out wherever there is something to stand on.
// And if anybody goes all the way north: her.
import {Errand} from './errand.mjs?v=134';
import {isRiver} from './east-plan.mjs?v=142';
import {cameras} from './phone-preferences.mjs?v=98';
import {CANOE,MOORING,LAIR,RAFT,shore,midRiver} from './river-plan.mjs?v=143';
const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=u=>{u=clamp(u);return u*u*(3-2*u);};
export const LAIR_SAYS={what:'Er... what’s going on?',whoa:'Whoa, whoa, WHOA!',after:'What the...'};
export const HOP_IN='HOP IN THE CANOE',HOP_OUT='HOP OUT',MOOR='MOOR UP';
// Where there is to stand on the raft, and the nearest bit of it to anywhere.
const onRaft=(x,y,inset=0)=>({x:clamp(x,RAFT.x-RAFT.w/2+inset,RAFT.x+RAFT.w/2-inset),y:clamp(y,RAFT.y-RAFT.h/2+inset,RAFT.y+RAFT.h/2-inset)});
// ---- The boat itself, whoever is or is not in it -------------------------------------------------
export class Canoe{
 constructor(two){this.two=two;this.rings=[];this.wake=[];this.drops=[];this.t=0;this.reset();}
 reset(){Object.assign(this,{...MOORING,vx:0,vy:0,va:0,side:1,stroke:0,power:0,roll:0,tied:true});}
 get trip(){return this.two.quest?.id==='canoe'?this.two.quest:null;}
 get speed(){return Math.hypot(this.vx,this.vy);}
 bow(k=1){return {x:this.x+Math.cos(this.a)*CANOE.l/2*k,y:this.y+Math.sin(this.a)*CANOE.l/2*k};}
 ring(x,y,size=1,life=1.5){if(isRiver(x,y))this.rings.push({x,y,size,life,age:0});if(this.rings.length>70)this.rings.shift();}
 splash(x,y,n,power=1){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(14+Math.random()*34)*power;this.drops.push({x,y,z:2,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,vz:(46+Math.random()*60)*Math.sqrt(power),r:1+Math.random()*1.5*Math.sqrt(power)});}if(this.drops.length>260)this.drops.splice(0,this.drops.length-260);}
 near(g){return !g.interior&&!g.riding&&!this.two.duty&&this.two.phase==='free'&&!g.family.arriving&&!g.wanted&&!g.pursuitActive&&!g.access.sequence&&dist(g.player,this)<58;}
 board(g){if(this.two.quest)this.two.dropQuest(g);this.two.quest=new CanoeTrip();this.two.quest.begin(g);g.resetDrivingInputs?.(true);g.emit('lockInput');return true;}
 // Bank, jetty, buoys and other people's boats: bow, middle and stern.
 contain(g,quiet=false){
  let hit=0;for(const k of [.8,0,-.8]){
   const p=this.bow(k),s=shore(p.x,p.y,k?8:12);if(!s)continue;const n=Math.hypot(s.x,s.y),ux=s.x/n,uy=s.y/n;this.x+=s.x;this.y+=s.y;
   const into=-(this.vx*ux+this.vy*uy);if(into>0){this.vx+=ux*into*1.25;this.vy+=uy*into*1.25;hit=Math.max(hit,into);}
   // Off the bow it turns the boat along whatever it has met.
   if(k)this.va+=clamp((Math.cos(this.a)*uy-Math.sin(this.a)*ux)*k,-1,1)*Math.min(1.6,.25+into*.02);
  }
  if(hit>26&&!quiet&&!(this.bumped>0)){this.bumped=.5;g.emit('a2Sound',{kind:'canoeBump',level:clamp(hit/110,.25,1)});this.roll+=.35;const b=this.bow();this.ring(b.x,b.y,1.3);}
  return hit;
 }
 // One pull on the paddle, first one side and then the other.
 pull(g,hard,steer){
  // Turning hard he paddles on the outside of the bend, like anybody would.
  this.side=Math.abs(steer)>.55?-Math.sign(steer):-this.side;this.stroke=1;this.power=hard;const x=this.x+Math.cos(this.a)*16-Math.sin(this.a)*this.side*21,y=this.y+Math.sin(this.a)*16+Math.cos(this.a)*this.side*21;this.blade={x,y};
  this.ring(x,y,.8);this.splash(x,y,4,.55);g.emit('a2Sound',{kind:'paddleDip',level:.5+.3*hard,rate:.94+Math.random()*.14});
 }
 // Water does the rest: it carries on forwards much better than sideways.
 float(dt,g,quiet=false){
  const c=Math.cos(this.a),s=Math.sin(this.a);let f=this.vx*c+this.vy*s,l=-this.vx*s+this.vy*c;f*=Math.exp(-dt*.62);l*=Math.exp(-dt*3.4);this.vx=f*c-l*s;this.vy=f*s+l*c;this.va*=Math.exp(-dt*2.3);
  this.a=turn(this.a+this.va*dt);this.x+=this.vx*dt;this.y+=(this.vy+(this.tied?0:5))*dt;this.bumped=(this.bumped||0)-dt;const hit=this.contain(g,quiet);this.trail(dt,f);return hit;
 }
 trail(dt,f){
  const k=Math.abs(f);if(k>14&&(this.gap=(this.gap||0)+k*dt)>13){this.gap=0;const p=this.bow(f>0?-.7:.7);this.wake.push({x:p.x,y:p.y,a:this.a,k:clamp(k/120,.15,1),age:0});if(this.wake.length>64)this.wake.shift();}
 }
 step(dt,g){
  if(!(dt>0))return;this.t+=dt;const out=g.interior||dist(g.mapActor,this)>1500;
  for(const q of this.rings)q.age+=dt;this.rings=this.rings.filter(q=>q.age<q.life);for(const q of this.wake)q.age+=dt;this.wake=this.wake.filter(q=>q.age<2.6);
  for(const d of this.drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vz-=230*dt;d.z+=d.vz*dt;if(d.z<=0&&d.r>1.9&&Math.random()<.35)this.ring(d.x,d.y,.35,.7);}this.drops=this.drops.filter(d=>d.z>0);
  this.stroke=Math.max(0,this.stroke-dt*1.75);this.roll*=Math.exp(-dt*1.6);if(this.trip)return;
  // Left somewhere, it stays there for as long as anybody could see it.
  if(this.tied){if(!out&&this.speed)this.vx=this.vy=0;return;}
  if(dist(g.mapActor,this)>1500&&dist(g.mapActor,MOORING)>1100||this.two.finale){this.reset();return;}
  if(!out){const y=this.y;this.float(dt,g,true);this.y=Math.min(this.y,y+Math.max(0,this.vy)*dt);}
 }
}
// ---- Somebody in it --------------------------------------------------------------------------------
export class CanoeTrip extends Errand{
 id='canoe';oddJob=true;unsaved=true;who=null;
 constructor(){super();Object.assign(this,{chat:[],line:null,marks:{},clock:0,queued:false,input:{},beast:null,shook:0,dark:0,bars:0});this.state={phase:'in',elapsed:0,said:{}};}
 get mission(){return 0;}
 get identity(){return this.phase;}
 get scene(){return null;}
 get solo(){return true;}
 get locked(){return !['paddle','raft'].includes(this.phase);}
 get cinematic(){return this.phase==='lair';}
 // Hopping in or out is over too quickly to make a film of.
 get quick(){return ['in','out'].includes(this.phase);}
 get fade(){return 0;}
 get footing(){return this.ashore?{x:this.ashore.x,y:this.ashore.y,walk:0}:null;}
 snapshot(){return {id:this.id};}
 sceneDone(){}
 retry(){return false;}
 dialogueDone(){return false;}
 blocked(){return false;}
 drive(){return false;}
 roomView(){return null;}
 onEnterInterior(){}
 onLeaveInterior(){}
 doorShut(){return true;}
 objective(){return null;}
 begin(g){
  const two=g.story.two;this.boat=two.canoe;this.ashore={x:g.player.x,y:g.player.y};this.from={x:g.player.x,y:g.player.y,a:g.player.a};Object.assign(this.boat,{tied:false});g.family?.heelys?.stop();g.playerMoving=false;
 }
 end(g){if(this.ended)return;this.ended=true;const p=g.player;p.lift=0;if(isRiver(p.x,p.y)&&this.ashore)Object.assign(p,{x:this.ashore.x,y:this.ashore.y});}
 again(g){this.leave(g);g.emit('scene');}
 leave(g){this.end(g);g.story.two.quest=null;g.resetDrivingInputs?.(true);g.emit('save');}
 crane(dt,input){this.input=input;return true;}
 // Somewhere dry, close by, with nothing standing on it.
 landing(g){
  const b=this.boat;if(dist(b,RAFT)<130&&[.9,.45,0,-.45,-.9].some(k=>{const p=b.bow(k);return dist(p,onRaft(p.x,p.y))<24;}))return {...onRaft(b.x,b.y,12),raft:true};
  let best=null,far=1e9;for(const k of [.35,-.1,-.5]){const p=b.bow(k);for(let r=22;r<=50;r+=7)for(let i=0;i<16;i++){
   const x=p.x+Math.cos(i*PI/8)*r,y=p.y+Math.sin(i*PI/8)*r;if(isRiver(x,y))continue;const n=Math.hypot(x-b.x,y-b.y);if(n<far&&!g.isBlocked(x,y,13)&&[0,1,2,3].every(q=>!isRiver(x+Math.cos(q*PI/2)*9,y+Math.sin(q*PI/2)*9))){far=n;best={x,y};}}}
  return best;
 }
 actionLabel(){return this.phase==='raft'?HOP_IN:this.phase==='paddle'&&this.spot&&this.boat.speed<95?this.spot.raft?MOOR:HOP_OUT:'';}
 act(g){if(!this.actionLabel())return true;if(this.phase==='raft'){this.from={x:g.player.x,y:g.player.y};this.slip('in',g);g.emit('lockInput');return true;}this.to=this.spot;this.from={x:g.player.x,y:g.player.y};this.slip('out',g);g.emit('lockInput');return true;}
 cameraTarget(g,w,h){
  if(this.phase!=='lair'){const b=this.boat,p=this.quick||this.phase==='raft'?g.player:b,z=clamp(Math.min(w/980,h/690),.55,1.15)*(cameras.foot==='far'?.95:1.28);return {x:p.x+b.vx*.55,y:p.y+b.vy*.55,zoom:z,lead:0};}
  const e=this.state.elapsed,tall=w<h,zoom=clamp(Math.min(w/(tall?400:560),h/(tall?640:400)),.62,1.5),k=ease((e-4.6)/1.6)*(1-ease((e-12.2)/1.2));
  return {x:this.boat.x+k*14,y:this.boat.y-k*(tall?70:100)-6,zoom:zoom*(1+.08*ease(e/3)-(tall?.06:.13)*k),lead:0};
 }
 seat(g){const b=this.boat,lean=this.stroke(b);Object.assign(g.player,{x:b.x-Math.cos(b.a)*7,y:b.y-Math.sin(b.a)*7,a:b.a+b.side*lean*.3,walk:0});}
 stroke(b){return b.stroke>0?Math.sin(b.stroke*PI):0;}
 paddle(dt,g){
  const b=this.boat,i=this.input||{};let dx=(i.right?1:0)-(i.left?1:0)+(Number.isFinite(i.axisX)?i.axisX:0),dy=(i.down?1:0)-(i.up?1:0)+(Number.isFinite(i.axisY)?i.axisY:0);const m=Math.min(1,Math.hypot(dx,dy));
  if(m>.15){
   const off=turn(Math.atan2(dy,dx)-b.a),steer=clamp(off/.9,-1,1),hard=i.sprint?1:.62;
   // Straight behind him: back-paddle a little while the bow comes round.
   b.va+=(steer*(1.35+.3*hard)-b.va)*Math.min(1,dt*2.6);const push=Math.max(0,Math.cos(off))*(.35+.65*m);
   if((this.wait=(this.wait||0)-dt)<=0){this.wait=i.sprint?.56:.74;b.pull(g,hard,steer);this.kick=push*(i.sprint?55:47);}
   // The pull lasts for the first half of the stroke. Then he glides.
   if(b.stroke>.35){const f=this.kick*dt*2.7;b.vx+=Math.cos(b.a)*f;b.vy+=Math.sin(b.a)*f;b.roll+=b.side*dt*.5;}
  }else this.wait=Math.min(this.wait||0,.08);
  b.float(dt,g);
 }
 // A few paces in any direction, and then it is all river.
 stroll(dt,g){
  const p=g.player,i=this.input||{};let dx=(i.right?1:0)-(i.left?1:0)+(Number.isFinite(i.axisX)?i.axisX:0),dy=(i.down?1:0)-(i.up?1:0)+(Number.isFinite(i.axisY)?i.axisY:0);const m=Math.hypot(dx,dy);p.lift=0;if(m<.15)return;if(m>1){dx/=m;dy/=m;}
  const to=onRaft(p.x+dx*112*dt,p.y+dy*112*dt,9),d=dist(to,p);p.a=Math.atan2(dy,dx);g.playerMoving=d>.001;p.walk+=d/16;Object.assign(p,to);if((this.paces=(this.paces||0)+d)>42){this.paces=0;this.foot=1-(this.foot||0);g.emit('footstep',{surface:'indoor',side:this.foot});}
 }
 step(dt,g){
  const s=this.state,b=this.boat;s.elapsed+=dt;this.clock+=dt;const e=s.elapsed;if(this.locked){g.time+=dt;g.collisionFX.step(dt);}this.speak(dt);
  if(this.phase==='in'){
   const u=clamp(e/.55),k=ease(u);Object.assign(g.player,{x:this.from.x+(b.x-this.from.x)*k,y:this.from.y+(b.y-this.from.y)*k,lift:Math.sin(u*PI)*17,a:Math.atan2(b.y-this.from.y,b.x-this.from.x)});
   if(u>=1){g.player.lift=0;b.roll=.9;for(const q of [.6,0,-.6]){const p=b.bow(q);b.ring(p.x,p.y,1.3);}g.emit('a2Sound',{kind:'canoeBump',level:.55});g.emit('a2Sound',{kind:'paddleDip',level:.7});this.slip('paddle',g);this.seat(g);}
   return;
  }
  if(this.phase==='out'){
   const u=clamp(e/.55),k=ease(u),t=this.to;Object.assign(g.player,{x:this.from.x+(t.x-this.from.x)*k,y:this.from.y+(t.y-this.from.y)*k,lift:Math.sin(u*PI)*17,a:Math.atan2(t.y-this.from.y,t.x-this.from.x)});if(!t.raft)b.float(dt,g,true);else{b.vx=b.vy=b.va=0;}
   this.at('push',.05,()=>{b.roll=.8;if(t.raft){b.ring(b.x,b.y,1.2);g.emit('a2Sound',{kind:'canoeBump',level:.4});return;}b.vx-=Math.cos(g.player.a)*16;b.vy-=Math.sin(g.player.a)*16;b.ring(b.x,b.y,1.5);g.emit('a2Sound',{kind:'paddleDip',level:.6});});
   if(u>=1&&t.raft){g.player.lift=0;g.player.walk=0;for(const side of [0,1])g.emit('footstep',{surface:'indoor',side});this.slip('raft',g);g.resetDrivingInputs?.(true);return;}
   if(u>=1){this.ashore={x:t.x,y:t.y};this.leave(g);}return;
  }
  if(this.phase==='raft'){this.stroll(dt,g);return;}
  if(this.phase==='lair'){this.lair(dt,g);return;}
  this.paddle(dt,g);this.seat(g);
  if((this.look=(this.look||0)-dt)<=0){this.look=.12;this.spot=this.landing(g);if(this.spot&&!this.spot.raft)this.ashore=this.spot;}
  if(b.y<LAIR.edge&&!g.compendium.has('nennie')){this.anchor={x:b.x,y:b.y,a:b.a};this.slip('lair',g);b.wake=b.wake.slice(-20);g.emit('lockInput');}
 }
 // ---- Just short of the bridge ----------------------------------------------------------------
 // Seconds: bubbles, turning, spinning, something underneath, her, the tail, nothing.
 lair(dt,g){
  const b=this.boat,e=this.state.elapsed,sound=(kind,o={})=>g.emit('a2Sound',{kind,...o}),home={x:clamp(b.x,midRiver(LAIR.y)-70,midRiver(LAIR.y)+30),y:LAIR.y};
  // Drawn in, gently at first, and then round and round.
  const pull=ease(e/2.4)*(e<11?1:0);b.vx+=(clamp(home.x-b.x,-60,60)*.9-b.vx)*dt*1.5*pull;b.vy+=(clamp(home.y-b.y,-60,60)*.9-b.vy)*dt*1.5*pull;
  const spin=ease((e-1.5)/2.6)*(1-ease((e-5.4)/1.3))*3.5;if(e<8)b.va+=(spin-b.va)*Math.min(1,dt*3);b.x+=b.vx*dt;b.y+=b.vy*dt;b.va*=Math.exp(-dt*(e<8?0:1.4));b.a=turn(b.a+b.va*dt);b.contain(g,true);b.trail(dt,0);
  b.roll+=Math.sin(e*7.3)*dt*(e>1&&e<7?2.1:0);this.dark=ease((e-1.2)/2.5)*(1-ease((e-11.3)/2));this.swirl=ease((e-1.3)/2)*(1-ease((e-6)/1.4));
  if(e>.5&&e<6.4&&(this.fizz=(this.fizz||0)-dt)<=0){this.fizz=.16-.1*ease((e-.5)/3);const a=Math.random()*TAU,r=24+Math.random()*78;b.ring(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*.7,.3+Math.random()*.6,.8);if(e>2.4&&Math.random()<.5)b.splash(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*.7,2,.5);}
  this.at('fizz',.4,()=>sound('bubbles'));this.at('what',1.7,()=>this.say(null,LAIR_SAYS.what,2.1));this.at('deep',2.5,()=>sound('deepMoan',{level:.8}));this.at('whoa',4.2,()=>this.say(null,LAIR_SAYS.whoa,1.6));
  // She goes underneath him first, and only then comes up to have a look.
  const at={x:b.x+(this.lean??=b.x>midRiver(b.y)?-26:26),y:b.y-104};
  this.at('up',6.1,()=>{this.beast={x:at.x,y:at.y,side:this.lean>0?-1:1};sound('riverRise');for(let i=0;i<7;i++)b.ring(at.x+(i-3)*20,at.y+Math.random()*14,1.6,1.9);b.splash(at.x,at.y,34,1.7);});
  this.at('roar',7.3,()=>sound('nennieCall'));this.at('dive',10.2,()=>{sound('riverRise',{level:.6,rate:1.15});b.splash(this.beast.x,this.beast.y,18,1.2);});
  this.at('slap',11.5,()=>{const t=this.tail();sound('tailSlap');b.splash(t.x,t.y,60,2.3);for(let i=0;i<5;i++)b.ring(t.x,t.y,2+i*1.1,1.5+i*.35);this.shove=1;});
  this.at('hit',11.95,()=>{b.vy+=58;b.vx+=(Math.random()-.5)*30;b.va+=1.1;b.roll=1.6;sound('canoeBump',{level:.7});});
  this.at('after',13.7,()=>{this.line=null;this.say(null,LAIR_SAYS.after,2);});
  if(e>5.9&&e<9.8&&(this.pour=(this.pour||0)-dt)<=0&&this.beast){this.pour=.07;const n=this.pose();b.splash(n.x+(Math.random()-.5)*90,n.y+4,2,.6);}
  this.seat(g);if(e>11.9)g.player.a=b.a+Math.sin(e*3)*.25*(1-ease((e-12)/2));
  if(e>15.9){this.beast=null;g.compendium.discover('nennie',g);this.slip('paddle',g);g.resetDrivingInputs?.(true);g.emit('lockInput');}
 }
 // How far out of the water she is, and what she is doing with her head.
 pose(){const e=this.state.elapsed,q=this.beast;if(!q)return null;const up=ease((e-6.1)/1.15),down=ease((e-10)/1.35);return {...q,up:up*(1-down),down,humps:ease((e-6.7)/1.2)*(1-ease((e-10.7)/1.1)),sway:Math.sin((e-6)*1.5),mouth:e>7.35&&e<8.8?Math.sin((e-7.35)/1.45*PI):0,blink:e%2.7<.13,tail:ease((e-10.7)/.5)*(1-ease((e-11.35)/.3)),slap:ease((e-11.2)/.3),e};}
 tail(){const q=this.beast;return {x:q.x+q.side*120,y:q.y+8};}
 // The long dark shape, on its way past below.
 get shadow(){if(this.phase!=='lair')return null;const e=this.state.elapsed,u=(e-3)/3.1;if(u<=0||u>=1.1)return null;const b=this.boat;return {x:b.x+(this.lean||0)*u,y:b.y+250-u*354,fade:Math.sin(clamp(u/1.1)*PI),t:e};}
 voices(g){return this.line?[{actor:g.player,player:true,text:this.line.text,id:'canoe-'+this.line.text,exact:true}]:[];}
}
