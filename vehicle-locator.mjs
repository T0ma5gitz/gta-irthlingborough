// "Find my car": the ride chirps and flashes like a key fob, and if it is out
// of sight the usual minimap route leads Charlie to it. It never moves a car.
import {bodyShape} from './impact-physics.mjs?v=119';
import {VEHICLES} from './vehicles.mjs?v=119';
const flashes=new WeakMap(),compass=['east','south-east','south','south-west','west','north-west','north','north-east'];
export const rideName=(g,id)=>id==='rs3'?'Gertrude':g[id]?.name||({bicycle:'Mountain bike',motocross:'Motocross bike'})[id]||VEHICLES[id]?.model||id;
export const rideOutside=(g,id)=>{const v=g[id];return !!v&&[...g.vehicles,...g.bikes].includes(v)&&v.visible!==false&&g.impounded!==id;};
export function canLocate(g,id){return rideOutside(g,id)&&!g.circuit.active&&!(g.riding&&g.actor===g[id]);}
export function direction(from,to){return compass[Math.round(((Math.atan2(to.y-from.y,to.x-from.x)+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8];}
export function locate(g,id,{play,onScreen=()=>false,now=()=>performance.now(),later=setTimeout}){
 if(!canLocate(g,id))return false;
 const car=g[id],me=g.mapActor,away=Math.hypot(car.x-me.x,car.y-me.y),level=Math.max(.3,Math.min(1,1.15-away/2600));
 const chirp=()=>{if(!rideOutside(g,id))return;flashes.set(car,now()+190);play('lockChirp',{level});};
 for(const at of [120,430,...(away<700?[1500,1810]:[])])later(chirp,at);
 const name=rideName(g,id),metres=Math.round(away*.24);
 if(away<240||onScreen(car)){g.emit('toast',{text:name+' is right here.'});return true;}
 // An unfinished mission or job keeps its own route; say where the car is instead.
 const main=g.story.active||g.adventure.busy||g.navigationObjective?.extra&&!g.adventure.pin;
 if(!main)g.adventure.pin={x:car.x,y:car.y,title:'Find '+name+'.',hint:'Follow the route on the minimap.',ride:id};
 g.emit('toast',{text:name+' · '+metres+' m '+direction(me,car)});return true;
}
// Pins are finished with once Charlie arrives, or gets into the car he wanted.
export function stepPin(g){
 const pin=g.adventure.pin;if(!pin||g.interior)return;
 if(pin.ride){const car=g[pin.ride];if(!rideOutside(g,pin.ride)||g.riding&&g.actor===car){g.adventure.pin=null;return;}pin.x=car.x;pin.y=car.y;}
 if(Math.hypot(pin.x-g.mapActor.x,pin.y-g.mapActor.y)<(pin.ride?170:140))g.adventure.pin=null;
}
export function drawLocator(c,g,now=performance.now()){
 for(const v of [...g.vehicles,...g.bikes]){
  if(!(flashes.get(v)>now))continue;
  const {length,width}=bodyShape(v),two=['bike','moto'].includes(v.type);
  c.save();c.translate(v.x,v.y);c.rotate(v.a);
  for(const end of [1,-1])for(const side of two?[0]:[1,-1]){
   const x=end*(length/2-3),y=side*width*.32,rgb=end>0?'255,190,84':'255,96,60',halo=c.createRadialGradient(x,y,1,x,y,30);
   halo.addColorStop(0,'rgba('+rgb+',.95)');halo.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=halo;c.beginPath();c.arc(x,y,30,0,7);c.fill();
   c.fillStyle='#fff6df';c.beginPath();c.arc(x,y,4,0,7);c.fill();
  }
  c.restore();c.night?.point(v.x,v.y,150,'#ffd9a0',.7);
 }
}
