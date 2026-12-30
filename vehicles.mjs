import {CAR_SPAWNS,CANOPY,KART_HIDE} from './borough-layout.mjs?v=148';
// Shared identities, handling and tyre footprints for every drivable car.
export const VEHICLES={
 rs3:{name:'Gertrude',model:'Audi RS3',topMPH:105,reverseSpeed:100,steer:2.32,driftDrag:30,driftGrip:1.6,driftMax:1.25,mass:1.5,length:82,width:37,axle:24,track:20,color:'#969da7',spawn:CAR_SPAWNS.rs3},
 f1:{name:'McLaren MCL40',model:'McLaren MCL40',topMPH:110,reverseSpeed:115,steer:2.7,driftDrag:36,driftGrip:3.25,mass:.8,length:94,width:54,axle:26,track:22,color:'#ef8e32',spawn:CAR_SPAWNS.f1},
 clio:{name:'Grandma’s Clio',model:'Renault Clio',topMPH:75,reverseSpeed:85,steer:2.4,driftDrag:28,driftGrip:2.65,mass:1.05,length:70,width:34,axle:21,track:17,color:'#d84b50',spawn:CAR_SPAWNS.clio},
 panda:{name:'Bambi',model:'Fiat Panda',displayName:'Bambi · Fiat Panda',topMPH:85,allTerrain:true,reverseSpeed:75,steer:2.5,driftDrag:25,driftGrip:2.5,mass:.88,length:64,width:34,axle:18,track:17,color:'#24282f',spawn:CAR_SPAWNS.panda},
 skyline:{name:'Nissan Skyline GT-R',model:'Nissan Skyline GT-R R34',topMPH:105,boostMPH:170,reverseSpeed:100,steer:2.32,driftDrag:30,driftGrip:1.6,driftMax:1.25,mass:1.5,length:92,width:40,axle:26,track:20,color:'#c0c8d1',spawn:CAR_SPAWNS.skyline},
 kart:{name:'Wardstar Kart',model:'Wardstar Kart',topMPH:95,reverseSpeed:75,steer:3.35,driftDrag:29,driftGrip:3.15,mass:.3,length:60,width:42,axle:19,track:18,color:'#dc6863',atTrack:true,spawn:KART_HIDE.spawn},
 // Not on any list until the very end. It lives at the back of the garage.
 podmobile:{name:'The Podmobile',model:'The Podmobile',topMPH:131,reverseSpeed:115,steer:2.4,driftDrag:26,driftGrip:1.5,driftMax:1.3,mass:1.45,length:84,width:40,axle:26,track:19,color:'#f4f5f3',bonus:true,spawn:{x:3160,y:4900,a:Math.PI/2},
  voice:{idleHz:58,redlineHz:318,idleRPM:1100,redlineRPM:9200,topSpeed:131.25/.24,reverseSpeed:115,ratios:[.2,.36,.5,.64,.77,.89,1],gearSeconds:[.38,.46,.52,.6,.7,.82,.98],filterHz:640,texture:.1,waveform:'sawtooth'}}
};
export const VEHICLE_IDS=Object.keys(VEHICLES);
// Handling profiles for civilian models are never collectible vehicle IDs.
import {streetProfiles} from './traffic-models.mjs?v=151';
Object.assign(VEHICLES,streetProfiles);
// Gertrude 2.0: a quarter more of everything, on tyres that do not mind what they are on.
VEHICLES.beast={...VEHICLES.rs3,name:'Gertrude 2.0',model:'Audi RS3, more or less',topMPH:131,reverseSpeed:125,steer:2.55,brake:400,allTerrain:true,mass:3.4,
 voice:{idleHz:27,redlineHz:152,idleRPM:720,redlineRPM:7600,topSpeed:131.25/.24,reverseSpeed:125,ratios:[.13,.25,.37,.49,.61,.73,.86,1],gearSeconds:[.5,.54,.58,.62,.66,.7,.8,.9],filterHz:560,texture:.3,waveform:'sawtooth'}};
// The same car with its other coat on. Gertrude's numbers, and a plough.
VEHICLES.podderby={...VEHICLES.rs3,name:'The Podmobile',model:'The Podmobile',allTerrain:true,mass:3,length:104,width:46,axle:26,track:21,
 voice:{idleHz:24,redlineHz:128,idleRPM:680,redlineRPM:6200,topSpeed:105/.24,reverseSpeed:100,ratios:[.17,.33,.5,.67,.84,1],gearSeconds:[.7,.75,.8,.85,.95,1],filterHz:470,texture:.32,waveform:'sawtooth'}};
VEHICLES.podblade={length:24,width:54,mass:1};
export const PANDA_CANOPY=CANOPY;
export function createVehicle(type){const v=VEHICLES[type];return {...v.spawn,type,name:v.name,speed:0,hp:100};}
export function tyrePoints(car){const a=car.a||0,c=Math.cos(a),s=Math.sin(a);if(car.type==='bike'||car.type==='moto')return [-22,23].map(x=>({x:car.x+c*x,y:car.y+s*x}));const v=VEHICLES[car.form||car.key||car.type]||VEHICLES.rs3;return [-v.axle,v.axle].flatMap(x=>[-v.track,v.track].map(y=>({x:car.x+c*x-s*y,y:car.y+s*x+c*y})));}
export class VehicleCaption {
 constructor(){this.clear();}
 clear(){this.model='';this.type=null;this.remaining=0;}
 enter(type,model=null){if(!VEHICLES[type]&&!model)return;if(type==='rs3'&&model){this.type=type;this.model=model;this.remaining=2.8;return;}this.type=type;this.model=VEHICLES[type]?.displayName||model||VEHICLES[type].model;this.remaining=2.8;}
 step(dt,visible=true){if(visible)this.remaining=Math.max(0,this.remaining-Math.max(0,dt));return visible&&this.remaining>0;}
}
