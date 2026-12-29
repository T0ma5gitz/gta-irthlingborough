// One magnet on a very long rope. The stick moves the end of the arm; whatever
// is hanging from it turns up a little later, and then goes past.
import {CRANE,REACH,REST,HIGH,TOUCH} from './crane-plan.mjs?v=135';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// How it handles, and how it handles with most of a car park stuck to it.
export const FEEL={normal:{top:188,pull:3.4,swing:2.55,settle:.62,limit:74},heavy:{top:138,pull:2.3,swing:2,settle:.7,limit:52}};
export const within=p=>{
 // Into the yard first, then on to the arm's own circle.
 let x=clamp(p.x,REACH.left,REACH.right),y=clamp(p.y,REACH.top,REACH.bottom);const dx=x-CRANE.x,dy=y-CRANE.y,d=Math.hypot(dx,dy)||1,r=clamp(d,REACH.near,REACH.far);
 return {x:CRANE.x+dx/d*r,y:CRANE.y+dy/d*r};
};
export class Rig{
 constructor(at=REST){Object.assign(this,{x:at.x,y:at.y,vx:0,vy:0,ox:0,oy:0,ux:0,uy:0,lift:HIGH,high:HIGH,floor:TOUCH,mode:'idle',held:null,heavy:false,stuck:false,jolt:0,work:0,goal:null,on:0});}
 // Where the load really is, as opposed to where it ought to be.
 get load(){return {x:this.x+this.ox,y:this.y+this.oy};}
 get swinging(){return Math.hypot(this.ox,this.oy);}
 get busy(){return this.mode!=='idle';}
 get a(){return Math.atan2(this.y-CRANE.y,this.x-CRANE.x);}
 // Straight to a new spot: only ever while nobody can see it.
 put(p){const q=within(p);Object.assign(this,q,{vx:0,vy:0,ox:0,oy:0,ux:0,uy:0,mode:'idle',lift:this.high});}
 drop(){if(this.busy)return false;this.mode='down';return true;}
 // Every shake sets the whole lot going.
 shake(){this.jolt=1;this.uy+=(this.uy>=0?1:-1)*60;this.ux+=(Math.random()<.5?-1:1)*70;}
 step(dt,input={}){
  const f=this.heavy?FEEL.heavy:FEEL.normal;let dx=(input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),dy=(input.down?1:0)-(input.up?1:0)+(Number.isFinite(input.axisY)?input.axisY:0),m=Math.hypot(dx,dy);
  if(this.goal){const d=dist(this,this.goal);if(d<4){this.goal=null;m=0;}else{const k=clamp(d/70,.12,.8);dx=(this.goal.x-this.x)/d*k;dy=(this.goal.y-this.y)/d*k;m=k;}}
  if(m>1){dx/=m;dy/=m;}const slow=this.busy?.18:1,wx=dx*f.top*slow,wy=dy*f.top*slow,k=1-Math.exp(-dt*(m>.05?f.pull:f.pull*1.35)),bx=this.vx,by=this.vy;
  this.vx+=(wx-this.vx)*k;this.vy+=(wy-this.vy)*k;
  // Pushed straight at its own middle, the arm slides round the outside instead.
  let to={x:this.x+this.vx*dt,y:this.y+this.vy*dt},q=within(to);const lost=dist(to,q);
  if(lost>1e-6){const rx=this.x-CRANE.x,ry=this.y-CRANE.y,r=Math.hypot(rx,ry)||1;if(r<REACH.near+3&&m>.05){const s=Math.sign(rx*this.vy-ry*this.vx)||1;q=within({x:q.x-ry/r*s*lost*.9,y:q.y+rx/r*s*lost*.9});}}
  const nx=(q.x-this.x)/(dt||1),ny=(q.y-this.y)/(dt||1);this.x=q.x;this.y=q.y;this.vx+=(nx-this.vx)*.6;this.vy+=(ny-this.vy)*.6;
  // The rope: whatever the arm does, the load does the opposite, and then does it again.
  const w=f.swing*f.swing,damp=f.settle+(this.busy?3.4:0)+(this.held?0:.5),ax=(this.vx-bx)/(dt||1),ay=(this.vy-by)/(dt||1);
  this.ux+=(-w*this.ox-damp*this.ux-ax)*dt;this.uy+=(-w*this.oy-damp*this.uy-ay)*dt;this.ox+=this.ux*dt;this.oy+=this.uy*dt;
  const s=this.swinging;if(s>f.limit){this.ox*=f.limit/s;this.oy*=f.limit/s;this.ux*=.8;this.uy*=.8;}
  this.work+=(clamp(Math.hypot(this.vx,this.vy)/f.top+(this.busy?.5:0))-this.work)*Math.min(1,dt*9);this.jolt=Math.max(0,this.jolt-dt*3.2);
  if(this.mode==='down'){this.lift=Math.max(this.floor,this.lift-250*dt);if(this.lift<=this.floor){this.mode='up';return 'touch';}}
  else if(this.mode==='up'){this.lift=Math.min(this.high,this.lift+205*dt);if(this.lift>=this.high){this.mode='idle';return 'up';}}
  else this.lift+=(this.high-this.lift)*Math.min(1,dt*3);
  return null;
 }
}
