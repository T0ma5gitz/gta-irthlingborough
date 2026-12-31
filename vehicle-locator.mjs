// "Find my car": the ride chirps and flashes like a key fob, and if it is out
// of sight the usual minimap route leads Charlie to it. Summoning one brings it round.
import {bodyShape} from './impact-physics.mjs?v=151';
import {recoveryPose} from './recovery.mjs?v=151';
import {VEHICLES} from './vehicles.mjs?v=151';
const flashes=new WeakMap(),compass=['east','south-east','south','south-west','west','north-west','north','north-east'];
export const rideName=(g,id)=>id==='rs3'?'Gertrude':g[id]?.name||({bicycle:'Mountain bike',motocross:'Motocross bike'})[id]||VEHICLES[id]?.model||id;
export const rideOutside=(g,id)=>{const v=g[id];return !!v&&[...g.vehicles,...g.bikes].includes(v)&&v.visible!==false&&g.impounded!==id;};
export function canLocate(g,id){return rideOutside(g,id)&&!g.circuit.active&&!(g.riding&&g.actor===g[id]);}
// Laid up: in bits at Ward Autos, or under the sheet at home.
export const laidUp=(g,id)=>id==='rs3'&&!!g.story?.two?.stowed;
export function canSummon(g,id){
 return !!g[id]&&g.garage.owned.includes(id)&&!laidUp(g,id)&&g.impounded!==id&&!(g.riding&&g.actor===g[id])&&!g.pursuitActive&&!g.interior&&!g.circuit.active&&!g.repair&&!g.destroyed&&!g.arrested&&!g.incident&&!g.custody.active&&(!g.story?.active||g.story.two?.duty?.roaming)&&!g.story?.controlLocked;
}
// The car comes to him. He does not go anywhere.
export function summon(g,id,signal){
 if(!canSummon(g,id))return false;const body=g[id],p=recoveryPose(g,body,g.mapActor);
 if(!p){g.emit('toast',{text:'Nowhere clear to put it. Try nearer a road.'});return false;}
 if(id==='kart')g.kartAtTrack=false;Object.assign(body,{x:p.x,y:p.y,a:p.a,speed:0});g.impacts.clear(body);
 for(const r of Object.values(g.family?.records||{}))if(r.ride===id)r.ride=null;
 if(!g.riding){if(g.bikes.includes(body))g.activeBike=id;else if(!g.car.temporary)g.activeVehicle=id;g.clearGhost();}
 g.emit('save');locate(g,id,signal,true);return true;
}
export function direction(from,to){return compass[Math.round(((Math.atan2(to.y-from.y,to.x-from.x)+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8];}
export function locate(g,id,{play,onScreen=()=>false,now=()=>performance.now(),later=setTimeout},brought=false){
 if(!canLocate(g,id))return false;
 const car=g[id],me=g.mapActor,away=Math.hypot(car.x-me.x,car.y-me.y),level=Math.max(.3,Math.min(1,1.15-away/2600));
 const chirp=()=>{if(!canLocate(g,id))return;flashes.set(car,now()+190);play('lockChirp',{level});};
 // A car that has just been brought round says so once. Nothing chirps at whoever is already in it.
 for(const at of [120,430,...(away<700&&!brought?[1500,1810]:[])])later(chirp,at);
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
 if(Math.hypot(pin.x-g.mapActor.x,pin.y-g.mapActor.y)<(pin.near||(pin.ride?170:140)))g.adventure.pin=null;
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
