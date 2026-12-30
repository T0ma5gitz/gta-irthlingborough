import {sayAmbient} from './speech.mjs?v=149';
import {VEHICLES,VEHICLE_IDS} from './vehicles.mjs?v=151';
import {BIKE,MOTO} from './bicycle.mjs?v=153';
import {ENGINE_VOICES,accelerationAt} from './engine.mjs?v=151';
import {bodyShape,bodyContact} from './impact-physics.mjs?v=151';
export const GARAGE_DOOR={x:3160,y:4960},GARAGE_PARK={x:3160,y:5040,a:Math.PI/2};
export const GARAGE_IDS=['bicycle','rs3','clio','panda','motocross','kart','f1','skyline'];
// Not one of the eight. It has no space waiting for it, and nothing counts it.
export const BONUS_IDS=['podmobile'],ALL_GARAGE=[...GARAGE_IDS,...BONUS_IDS];
const copy=v=>JSON.parse(JSON.stringify(v));
export const VEHICLE_NOTES={
 bicycle:{description:'Charlie’s faithful mountain bike. Quiet, light and welcome on the lakes trails.',joke:'Zero cylinders. Still somehow needs a service.',line:'Hopefully Dad repaired that puncture…'},
 rs3:{description:'Dad’s pride and joy: 4 wheel drive, 5 cylinders, 1 car seat.',joke:'Careful when you open the doors…',line:'Left, right, left, right, up, up…'},
 clio:{description:'Grandma’s red Renault Clio. A small hatchback with a surprisingly large reputation.',joke:'Sunday lunch waits for no one.',line:'The legendary Grandma-mobile'},
 panda:{description:'Perfect for the twisty roads of Como… or Irthlingborough',joke:'Looks innocent but packs a punch',line:'Bambi?! How did you get here??'},
 motocross:{description:'Three gears, knobbly tyres and full performance on every surface.',joke:'Gets you to Wildward in no time',line:'I wonder who left this here'},
 kart:{description:'One seat, one gear and a proper little racing chassis.',joke:'Watch out for speedy 12 year olds',line:'Let’s see if I can improve my lap time'},
 f1:{description:'McLaren’s single-seater, with four gears and working DRS.',joke:'It’s lights out and away we go!',line:'I can’t believe Oscar just left this here…'},
 skyline:{description:'A silver-and-blue R34. Six gears, twin turbos and a 170 mph boost.',joke:'I owe you a ten second car',line:'I promise to take good care of her, Brian.'},
 podmobile:{description:'A gift from the Podfather. Drag mode is savage off the line. Stop, press DERBY, and it’s a snow plough with flames on.',joke:'Crushed? What crushed?',line:'Respect.'}
};
export const VEHICLE_REACTIONS={rs3:['Rev it mate','That five-pot sounds angry.','That must be a Milltek…','No way that’s stock'],f1:['is that Piastri?','Mind the front wing!','Track limits!','Woah!'],skyline:['is that a Skyline??','Listen to those turbos!','Nice wheels!','Brian??'],panda:['Sick Panda, bro!','That Panda’s got places to be.'],clio:['she always drives like that…','Your grandma was quicker.'],motocross:['is that legal?','The neighbours heard that one.','Pop a wheelie!'],bicycle:['Watch it!','Do a wheelie!'],kart:['What the…?','Clip the apex!'],podmobile:['Isn’t that the Podfather’s?','PODMOBILE!','I thought that got crushed!','Respect!']};
export function garageInfo(id){const bike=id==='bicycle'?BIKE:id==='motocross'?MOTO:null,v=VEHICLES[id];return {id,name:id==='rs3'?'Gertrude · Audi RS3':v?.displayName||v?.model||bike.name,topMPH:v?.topMPH||bike.topSpeed*bike.mphPerUnit,gears:bike?(id==='bicycle'?0:3):ENGINE_VOICES[id].ratios.length,acceleration:bike?bike.acceleration*.24:accelerationAt(id,0)*.24,handling:bike?bike.steer:v.steer,...VEHICLE_NOTES[id]};}
export class HomeGarage {
 constructor(profile){this.profile=profile;const found=[...(profile.garageVehicles||[]),...profile.discoveries].filter(id=>ALL_GARAGE.includes(id));profile.garageVehicles=[...new Set(['bicycle','rs3',...found])];profile.garageUnlocked=!!profile.garageUnlocked||found.some(id=>!['bicycle','rs3'].includes(id));profile.garagePageOrder=[...new Set([...(profile.garagePageOrder||[]),...profile.garageVehicles])].filter(id=>profile.garageVehicles.includes(id));this.reactionClock=5;this.reactionIndex=0;}
 get pages(){const known=this.profile.garagePageOrder.filter(id=>this.owned.includes(id));return [...known,...Array(GARAGE_IDS.length-known.filter(id=>!BONUS_IDS.includes(id)).length).fill(null)];}
 get available(){return this.profile.garageUnlocked;}
 get owned(){return ALL_GARAGE.filter(id=>this.profile.garageVehicles.includes(id));}
 unlock(id,g){if(!GARAGE_IDS.includes(id)||this.profile.garageVehicles.includes(id))return false;const first=!this.available;this.profile.garageVehicles.push(id);this.profile.garagePageOrder.push(id);this.profile.garageUnlocked=true;g?.emit('vehicleUnlock',{id,first,line:VEHICLE_NOTES[id].line});g?.emit('save');return true;}
 // Handed over, rather than found: no key, no fanfare from the garage.
 gift(id,g){if(!BONUS_IDS.includes(id)||this.owned.includes(id))return false;this.profile.garageVehicles.push(id);this.profile.garagePageOrder.push(id);g?.emit('save');return true;}
 near(g){
  if(!this.available||g.riding||g.interior||g.circuit.active||g.arrested||g.player.y<4936)return false;
  const d=Math.hypot(g.player.x-GARAGE_DOOR.x,g.player.y-GARAGE_DOOR.y);if(d>34)return false;
  // Prefer the actual vehicle footprint when the player is standing beside it.
  return [...g.vehicles,...g.bikes].every(b=>{const a=b.a||0,dx=g.player.x-b.x,dy=g.player.y-b.y,s=bodyShape(b),edge=Math.hypot(Math.max(0,Math.abs(dx*Math.cos(a)+dy*Math.sin(a))-s.length/2),Math.max(0,Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))-s.width/2));return d+6<edge;});
 }
 summon(id,g){if(!this.owned.includes(id)||id==='rs3'&&g.story?.two?.stowed||!this.near(g)||g.destroyed||g.repair)return false;
  const bike=['bicycle','motocross'].includes(id),body=g[id],others=[...g.vehicles,...g.bikes].filter(v=>v!==body),parking=copy(GARAGE_PARK),candidate={...body,...parking};
  const spaces=Array.from({length:16},(_,i)=>({x:i%2?3290:3030,y:5010+Math.floor(i/2)*82,a:Math.PI/2}));
  for(const other of others)if(bodyContact(candidate,other,16)){const spot=spaces.find(p=>!g.isBlocked(p.x,p.y,35)&&!bodyContact(candidate,{...other,...p},14)&&others.every(v=>v===other||!bodyContact({...other,...p},v,12)));if(spot)Object.assign(other,spot,{speed:0});}
  Object.assign(body,parking,{speed:0});if(id==='kart')g.kartAtTrack=false;if(g.impounded===id)g.impounded=null;
  g.onBike=false;g.inCar=false;if(bike)g.activeBike=id;else g.activeVehicle=id;Object.assign(g.player,{x:3220,y:5040,a:Math.PI,walk:0});g.resetDrivingInputs(true);g.clearGhost();g.syncPookie();g.emit('scene');g.emit('toast',{text:garageInfo(id).name+' · ready on the driveway.'});g.emit('save');return true;
 }
 react(dt,g){this.reactionClock=Math.max(0,this.reactionClock-dt);if(g.speech?.blocked||g.speech?.active||this.reactionClock||!g.riding||g.interior||g.circuit.active||Math.abs(g.actor.speed)<25)return;const lines=VEHICLE_REACTIONS[g.rideId];if(!lines)return;const p=g.peds.find(p=>Math.hypot(p.x-g.actor.x,p.y-g.actor.y)<200);if(p){sayAmbient(p,lines[this.reactionIndex++%lines.length]);g.adventure.ambientClock=Math.max(g.adventure.ambientClock,20);this.reactionClock=16+this.reactionIndex%4*3;}}
}
