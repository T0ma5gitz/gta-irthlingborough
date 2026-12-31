import {cameras} from './phone-preferences.mjs?v=98';
import {arrivalPose} from './arrival.mjs?v=145';
import {START_LIGHTS} from './three-lap-race.mjs?v=161';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Both vehicles use their own velocity and heading. A faster ride opens the
// view and puts more space ahead of the rider, independent of the parked car.
export function cameraTarget(g,width,height,plain=false){
 const out=g.story?.two?.arriveT;if(out!=null&&!plain)return arrivalPose(g.player,cameraTarget(g,width,height,true),width,height,out);
 // In a little closer while she thinks about starting, and back out for the reaction.
 if(g.beast?.fold>0||g.beast?.boot&&g.beast.boot.t<5.4)return {x:g.rs3.x,y:g.rs3.y-12,zoom:Math.max(.5,Math.min(1.5,Math.min(width/360,height/350))),lead:0};
 if(g.podcar?.changing&&g.podcar.driving)return {x:g.podmobile.x,y:g.podmobile.y-12,zoom:Math.max(.5,Math.min(1.7,Math.min(width/300,height/300))),lead:0};
 const garage=g.garageIntro?.camera(width,height);if(garage)return garage;const two=plain?null:g.story?.two?.cameraTarget(g,width,height);if(two)return two;
 const actor=g.actor,base=clamp(Math.min(width/980,height/690),.55,1.15),trail=g.story?.third?g.story.trail:null,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 const audi=g.story?.fourth?g.story.audi:null;
 const sting=g.story?.fifth?g.story.sting:null;if(sting?.active){const focus=sting.cameraTarget?.(g,width,height);if(focus)return focus;}

 if(audi?.state.heli){const zoom=Math.min(base*.84,width/760,height/850);return {x:actor.x,y:actor.y-75,zoom,lead:0};}
 if(audi&&['exit-walk','comedy-dialog'].includes(audi.phase)){
  const plan=audi.state.exitPlan,p=plan.rescue||plan.bicycle||plan.gertrude,from=plan.cameraStart||actor,f=audi.phase==='exit-walk'?smooth(audi.state.elapsed/1.4):1;
  return {x:from.x+(p.x-35-from.x)*f,y:from.y+(p.y+20-from.y)*f,zoom:base+(Math.min(base*.94,width/490)-base)*f,lead:0};
 }
 if(g.circuit.active&&g.race.driving&&g.race.startCameraBlend>0){const f=smooth(g.race.startCameraBlend),normal={x:actor.x+Math.cos(actor.a)*(actor.speed||0)*.5,y:actor.y+Math.sin(actor.a)*(actor.speed||0)*.5},zoom=base*.88,focus={x:START_LIGHTS.x,y:START_LIGHTS.y-height*.14/zoom};return {x:normal.x+(focus.x-normal.x)*f,y:normal.y+(focus.y-normal.y)*f,zoom,lead:0};}
 if(trail&&['panda-pan','panda-return'].includes(trail.phase)){const returning=trail.phase==='panda-return',f=returning?1-smooth(trail.state.elapsed/.8):smooth(trail.state.elapsed/1.3),small=width<height&&height<650,focus={x:g.panda.x,y:g.panda.y-(small?130:0)},start=returning?actor:{x:300,y:3980};return {x:start.x+(focus.x-start.x)*f,y:start.y+(focus.y-start.y)*f,zoom:base*((returning?1.08:1.02)-((returning?1.08:1.02)-.82)*f),lead:0};}
 if(trail&&['arrival','gate-pan','gate-return'].includes(trail.phase)){const s=trail.state;let f=trail.phase==='arrival'?smooth(s.elapsed/1.2):trail.phase==='gate-return'?1-smooth(s.elapsed/.8):smooth(s.elapsed/1.3);if(trail.phase==='arrival'&&s.enteredAt)f*=1-smooth((s.elapsed-s.enteredAt-1)/.8);const shortPhone=trail.phase!=='arrival'&&width<height&&height<650,fx=1570+(shortPhone?90:0),fy=3280-(shortPhone?150:0);return {x:actor.x+(fx-actor.x)*f,y:actor.y+(fy-actor.y)*f,zoom:base*(1-.2*f),lead:0};}
 if(trail&&['encounter','confrontation'].includes(trail.phase))return {x:300,y:3980,zoom:base*1.02,lead:0};
 if(!g.inCar&&!g.onBike)return {x:actor.x,y:actor.y,zoom:base*(cameras.foot==="far"?.78:1.08),lead:0};
 const bike=!!g.onBike,speed=actor.speed||0,ratio=Math.min(Math.abs(speed)/(bike?bikeStats(actor).topSpeed:540),1);
 const lead=Math.min(Math.abs(speed)*(bike?.52:.5),bike?175:180)*Math.sign(speed);
 return {x:actor.x+Math.cos(actor.a)*lead,y:actor.y+Math.sin(actor.a)*lead,
  zoom:base*(cameras.vehicle==="close"?(bike?1.62:1.2):(bike?1.28:.88))*(1-ratio*(bike?.14:.09)),lead};
}
import {bikeStats} from './bicycle.mjs?v=161';
