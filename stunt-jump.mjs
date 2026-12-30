// Up one ramp, over three flattened cars, down the other. It takes a proper
// run-up and wheels in both shoes, which narrows it down to one brother.
import {STUNT,KICKERS} from './stunt-plan.mjs?v=142';
import {cheerJump} from './jump-fans.mjs?v=144';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const ENOUGH=190,HOP=1.02;
export const SHORT={
 lewis:['I need a proper run-up.','Not fast enough. Again.','Three steps, then roll. Easy.'],
 others:['That’s a long way to jump.','I’d need wheels on my shoes for that.','If only Lewis was here.','Not without a serious run-up.']
};
// One of a list, but never the same one twice running.
export function another(list,last,rnd=Math.random){const pick=list.filter(t=>t!==last);return pick[Math.floor(rnd()*pick.length)]||list[0];}
export class StuntJump{
 constructor(){this.go=null;this.quiet=0;this.raised=false;this.over=false;this.last='';}
 // Saved halfway across, he is still at the bottom of the ramp.
 get footing(){return this.go?{x:this.go.k.foot-this.go.k.way*20,y:STUNT.y,lift:0}:null;}
 cancel(g){if(this.go){Object.assign(g.player,this.footing);this.go=null;}this.raised=false;this.over=false;g.player.lift=0;}
 // True while it is doing the walking for him.
 step(dt,input,g){
  this.quiet=Math.max(0,this.quiet-dt);const p=g.player;
  if(this.go)return this.fly(dt,g);
  if(g.interior||Math.abs(p.x-STUNT.x)>170||Math.abs(p.y-STUNT.y)>60){if(this.raised){this.raised=false;p.lift=0;}return false;}
  const k=KICKERS.find(q=>Math.abs(p.y-q.y)<q.half+4&&(p.x-q.foot)*q.way>-4&&(p.x-q.lip)*q.way<9);
  if(!k){if(this.raised){this.raised=false;p.lift=0;}return false;}
  // The boards go up, so he does.
  const up=clamp((p.x-k.foot)*k.way/Math.abs(k.lip-k.foot));this.raised=true;p.lift=up*13;
  const wheels=g.family.wheels?g.family.heelys:null,dx=(input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),near=(k.lip-p.x)*k.way<14;if(!near)return false;
  if(wheels?.gliding&&wheels.v>=ENOUGH&&Math.abs(turn(wheels.a-(k.way>0?0:PI)))<.75){this.go={k,t:0,x:p.x,y:p.y,v:wheels.v,to:STUNT.x+k.way*112};g.emit('a2Sound',{kind:'whoosh',level:1});g.emit('stunt');return this.fly(dt,g);}
  if(dx*k.way>.3&&!this.quiet){this.quiet=5;this.last=another(g.family.active==='lewis'?SHORT.lewis:SHORT.others,this.last);g.speech.enqueue({speaker:'Charlie',text:this.last});}
  return false;
 }
 fly(dt,g){
  const q=this.go,p=g.player,k=q.k;q.t+=dt;const u=clamp(q.t/HOP),s=u*u*(3-2*u)*.25+u*.75;
  p.x=q.x+(q.to-q.x)*s;p.y=q.y+(STUNT.y-q.y)*Math.min(1,u*2.4);p.a=k.way>0?0:PI;p.lift=13*(1-u)+5*u+Math.sin(u*PI)*35;g.playerMoving=true;g.walkVX=k.way*q.v;g.walkVY=0;
  const was=this.over;this.over=Math.abs(p.x-STUNT.x)<16;if(this.over&&!was)cheerJump();
  if(u>=1){
   this.go=null;this.over=false;p.y=STUNT.y;const w=g.family.heelys;Object.assign(w,{gliding:true,v:Math.max(235,q.v*.95),a:p.a,steps:0,gone:0});
   for(const side of [0,1])g.emit('footstep',{surface:'road',side,sprint:true});g.emit('heelys',{indoor:false});
   for(let i=0;i<7;i++)g.particles.push({kind:'dust',x:p.x+(Math.random()-.5)*16,y:p.y+(Math.random()-.5)*12,vx:(Math.random()-.5)*46,vy:(Math.random()-.5)*30,life:.35+Math.random()*.2,max:.55,size:3+Math.random()*2});
  }
  return true;
 }
}
