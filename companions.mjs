import {walkingPath} from './following-trail.mjs?v=128';
import {POOKIE_POINT,FLOWER_POINT} from './borough-layout.mjs?v=128';
export const POOKIE_HOME=POOKIE_POINT;
export const DANDELIONS=FLOWER_POINT;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const plus=[{x:0,y:0},{x:0,y:-32},{x:0,y:0},{x:32,y:0},{x:0,y:0},{x:0,y:32},{x:0,y:0},{x:-32,y:0},{x:0,y:0}];

export class Pookie {
  constructor(){
    this.x=POOKIE_HOME.x;this.y=POOKIE_HOME.y;this.a=-Math.PI/2;
    this.age=0;this.z=0;this.following=false;this.discovered=false;
    this.insideShop=false;this.inVehicle=false;this.den=null;this.run=null;this.posed=false;this.trail=[];this.lastPlayer=null;this.hopPhase=0;
  }
  snapshot(){return {following:this.following,discovered:this.discovered,age:this.age};}
  restore(saved,context){
    this.following=saved?.following===true;this.discovered=this.following||saved?.discovered===true;
    if(Number.isFinite(saved?.age)&&saved.age>=0)this.age=saved.age;
    if(this.following)this.relocate(context);else this.wander();
  }
  // Act 2: she lives in the front room, and hops about there.
  settle(den){this.den=den;this.following=false;this.discovered=true;this.run=null;this.posed=false;this.inVehicle=false;this.trail=[];this.wander();}
  // Off she goes by herself.
  dash(path,then,wait=0){this.following=false;this.posed=false;this.trail=[];this.inVehicle=false;this.run={path,then,wait};}
  running(dt){
    if((this.run.wait-=dt)>0){this.z=0;return;}
    let left=185*dt;const path=this.run.path;
    while(left>0&&path.length){const to=path[0],d=distance(this,to);if(d>.01)this.a=Math.atan2(to.y-this.y,to.x-this.x);const n=Math.min(d,left);this.x+=Math.cos(this.a)*n;this.y+=Math.sin(this.a)*n;left-=n;this.hopPhase+=n/11;if(n>=d-.001)path.shift();}
    this.z=Math.abs(Math.sin(this.hopPhase))*6;if(!path.length){const then=this.run.then;this.run=null;then?.();}
  }
  wander(){
    const base=this.den||POOKIE_HOME;
    const leg=Math.floor(this.age/.72)%8,t=clamp((this.age%.72-.16)/.37,0,1),a=plus[leg],b=plus[leg+1];
    this.x=base.x+a.x+(b.x-a.x)*t;this.y=base.y+a.y+(b.y-a.y)*t;
    this.a=Math.atan2(b.y-a.y,b.x-a.x);this.z=Math.sin(t*Math.PI)*5;
  }
  safePose(context){
    const {actor,blocked}=context,a=actor.a||0;
    for(const radius of [36,44,56,72,96])for(const turn of [Math.PI,Math.PI*.75,-Math.PI*.75,Math.PI/2,-Math.PI/2,0]){
      const p={x:actor.x+Math.cos(a+turn)*radius,y:actor.y+Math.sin(a+turn)*radius};
      if(!blocked?.(p.x,p.y,6))return p;
    }
    return null;
  }
  relocate(context){
    const {actor,inCar,insideShop}=context,p=inCar?actor:this.safePose(context);
    if(!p)return;
    this.x=p.x;this.y=p.y;this.a=actor.a||0;this.z=0;this.stuck=0;
    this.inVehicle=inCar;this.insideShop=insideShop;this.trail=[];this.lastPlayer={x:actor.x,y:actor.y};
  }
  update(dt,context){
    this.age+=dt;
    if(this.run){this.running(dt);return;}
    if(this.posed)return;
    if(!this.following){this.wander();return;}
    const {actor,inCar,insideShop,blocked}=context;
    if(inCar||this.inVehicle||insideShop!==this.insideShop||!this.lastPlayer||distance(actor,this.lastPlayer)>240){this.relocate(context);return;}
    if(blocked(this.x,this.y,6)){
      let escaped=false;
      for(const radius of [10,16,24,32]){for(let i=0;i<16;i++){
        const a=this.a+Math.PI+i*Math.PI/8,x=this.x+Math.cos(a)*radius,y=this.y+Math.sin(a)*radius;
        if(!blocked(x,y,6)){this.x=x;this.y=y;this.a=a;this.z=4.5;escaped=true;break;}
      }if(escaped)break;}
      if(!escaped)this.relocate(context);
      return;
    }
    if(distance(actor,this.lastPlayer)>=3){this.trail.push({x:actor.x,y:actor.y});this.lastPlayer={x:actor.x,y:actor.y};}
    // Follow the actual walking route, retaining a small gap even around walls.
    let length=0,from=this;for(const p of this.trail){length+=distance(from,p);from=p;}
    let budget=Math.min(Math.max(0,length-32),(length>110?330:235)*dt),moved=0;
    while(budget>0&&this.trail.length){
      const target=this.trail[0],d=distance(this,target);
      if(d<.01){this.trail.shift();continue;}
      const step=Math.min(d,budget),a=Math.atan2(target.y-this.y,target.x-this.x);
      const x=this.x+Math.cos(a)*step,y=this.y+Math.sin(a)*step;
      if(blocked(x,y,6)){
        this.stuck=(this.stuck||0)+dt;this.z=0;
        if(this.stuck>.6){
          const goal=this.safePose(context),path=goal&&walkingPath(this,goal,blocked,6);
          if(path?.length){this.trail=[...path,{x:actor.x,y:actor.y}];this.stuck=0;}
          else if(context.scripted&&distance(this,actor)>180||this.stuck>2.6)this.relocate(context);
        }
        return;
      }
      this.stuck=0;
      this.x=x;this.y=y;this.a=a;budget-=step;moved+=step;
      if(step>=d-.001)this.trail.shift();
    }
    if(moved>0){this.hopPhase+=moved/8;this.z=Math.abs(Math.sin(this.hopPhase))*4.5;}else this.z=0;
  }
}
