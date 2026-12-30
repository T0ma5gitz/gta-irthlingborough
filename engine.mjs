import {PANDA_BOOST,SKYLINE_BOOST} from './panda-boost.mjs?v=71';
import {VEHICLES,VEHICLE_IDS} from './vehicles.mjs?v=151';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

import {MPH_PER_UNIT} from './speed-units.mjs?v=71';
export {MPH_PER_UNIT};
// Each voice uses the same road-speed scale as the speedometer and terrain.
export const ENGINE_VOICES={
 rs3:{idleHz:35,redlineHz:163,idleRPM:950,redlineRPM:7000,topSpeed:105/MPH_PER_UNIT,reverseSpeed:100,ratios:[.17,.33,.5,.67,.84,1],gearSeconds:[.7,.75,.8,.85,.95,1]},
 clio:{idleHz:48,redlineHz:218,idleRPM:900,redlineRPM:6500,topSpeed:75/MPH_PER_UNIT,reverseSpeed:85,ratios:[.2,.4,.6,.8,1],gearSeconds:[.63,.714,.779,.779,.779]},
 panda:{idleHz:27,redlineHz:116,idleRPM:800,redlineRPM:5400,topSpeed:85/MPH_PER_UNIT,reverseSpeed:75,ratios:[.2,.4,.6,.8,1],gearSeconds:[1,1.171,1.311,1.311,1.311]},
 f1:{idleHz:85,redlineHz:415,idleRPM:3500,redlineRPM:15000,topSpeed:110/MPH_PER_UNIT,reverseSpeed:115,ratios:[.25,.5,.75,1],gearSeconds:[.8,.9,1,1.1]},
 skyline:{idleHz:43,redlineHz:204,idleRPM:950,redlineRPM:8000,topSpeed:105/MPH_PER_UNIT,reverseSpeed:100,ratios:[.17,.33,.5,.67,.84,1],gearSeconds:[.7,.75,.8,.85,.95,1]},
 kart:{idleHz:68,redlineHz:365,idleRPM:1800,redlineRPM:11500,topSpeed:95/MPH_PER_UNIT,reverseSpeed:75,ratios:[1],gearSeconds:[4.8]}
};
for(const [id,spec] of Object.entries(VEHICLES))if(spec.voice)ENGINE_VOICES[id]=spec.voice;
export const CLIO_ALDI_VOICE={...ENGINE_VOICES.clio,redlineHz:264,redlineRPM:7800,topSpeed:ENGINE_VOICES.rs3.topSpeed,ratios:[.14,.29,.45,.62,.8,1]};
const SHIFT_TIME=.10;
// Retain each original normal torque curve and double it at the same actual
// speed. The new five-speed sound thresholds do not reduce that requested gain.
const accelerationProfiles={panda:{topSpeed:55/MPH_PER_UNIT,ratios:[.34,.67,1],gearSeconds:[2.2,2.5,2.8]},clio:{topSpeed:70/MPH_PER_UNIT,ratios:[.34,.67,1],gearSeconds:[2,2.2,2.4]}};

export function accelerationAt(type,speed){
 const v=accelerationProfiles[type]||ENGINE_VOICES[type]||ENGINE_VOICES.rs3;let gear=0;
 while(gear<v.ratios.length-1&&speed>=v.topSpeed*v.ratios[gear])gear++;
 return v.topSpeed*(v.ratios[gear]-(v.ratios[gear-1]||0))/v.gearSeconds[gear]*(accelerationProfiles[type]?2:1);
}

export class EngineTone {
 constructor(){this.reset();}
 reset(type='rs3'){this.type=type;this.gear=1;this.shiftRemaining=0;this.upshifts=0;}
 step(dt,{type='rs3',speed=0,engaged=true,throttle=false,launchRev=null,launchBoost=false,topSpeed=null,baseTopSpeed=null,aldi=false,flare=null}={}){
  type=VEHICLE_IDS.includes(type)||type==='beast'||type==='podderby'?type:'rs3';if(type!==this.type)this.reset(type);
  const transformed=type==='clio'&&aldi,voice=transformed?CLIO_ALDI_VOICE:ENGINE_VOICES[type],maxSpeed=topSpeed||voice.topSpeed,extended=['rs3','panda','skyline','f1','clio'].includes(type),gearTop=transformed?maxSpeed:extended?(baseTopSpeed||Math.min(voice.topSpeed,maxSpeed)):maxSpeed,v=Math.abs(Number.isFinite(speed)?speed:0),reverse=speed<-.1;
  this.shiftRemaining=Math.max(0,this.shiftRemaining-Math.max(0,dt));
  const previous=this.gear;
  this.gear=Math.min(this.gear,voice.ratios.length);
  if(!engaged||v<1||reverse){this.gear=1;this.shiftRemaining=0;}
  else{
   while(this.gear<voice.ratios.length&&v>=gearTop*voice.ratios[this.gear-1])this.gear++;
   // A wide downshift band prevents a hovering throttle from hunting gears.
   while(this.gear>1&&v<gearTop*voice.ratios[this.gear-2]*.72)this.gear--;
  }
  const upshift=engaged&&!reverse&&this.gear>previous;
  if(upshift){this.shiftRemaining=SHIFT_TIME;this.upshifts+=this.gear-previous;}
  const staging=type==='rs3'&&Number.isFinite(launchRev)&&engaged;
  const extendedMPH=type==='panda'?PANDA_BOOST.topMPH:type==='skyline'?SKYLINE_BOOST.topMPH:type==='clio'?(transformed?105:110):130;
  const pitchCeiling=extended&&this.gear===voice.ratios.length?Math.max(1,extendedMPH/(voice.topSpeed*MPH_PER_UNIT)):1;
  const roadRev=clamp(v/(reverse?voice.reverseSpeed:gearTop*voice.ratios[this.gear-1]),0,pitchCeiling);
  const rev=engaged?(staging?clamp(launchRev,0,1):type==='rs3'&&launchBoost&&this.gear===1?Math.max(.59,roadRev):flare?Math.max(flare,roadRev):roadRev):0;
  const shiftCut=this.shiftRemaining>0?.48+.52*(1-this.shiftRemaining/SHIFT_TIME):1;
  return {gear:this.gear,reverse,rpm:voice.idleRPM+(voice.redlineRPM-voice.idleRPM)*rev,
   frequency:voice.idleHz+(voice.redlineHz-voice.idleHz)*rev,
   waveform:voice.waveform|| (type==='clio'||type==='kart'?'square':type==='panda'?'triangle':'sawtooth'),filterHz:voice.filterHz||(type==='kart'?1250:type==='clio'?720:type==='panda'?430:type==='f1'?380*Math.max(1,rev):380),texture:voice.texture??(type==='kart'?.23:type==='panda'?.12:0),
   gain:engaged?(staging?.11:.055+Math.min(v,voice.topSpeed)*.00024)*(throttle?1:.85)*shiftCut*(type==='kart'?.65:type==='beast'?1.3:type==='podderby'?1.2:1):0,
   gearChanged:engaged&&!reverse&&this.gear!==previous,shifting:this.shiftRemaining>0,upshift,upshifts:this.upshifts,rev};
 }
}

// A stateful cue plan keeps lift-off sounds out of braking, drift and pause.
export class ExhaustCues {
 constructor(){this.reset();}
 reset(){this.armed=false;this.wasThrottle=false;this.popClock=0;this.flutterCount=0;this.popCount=0;}
 step(dt,{type='rs3',active=false,throttle=false,braking=false,drifting=false,speed=0,upshift=false}={}){
  if(!active||type!=='rs3'){this.armed=false;this.wasThrottle=false;this.popClock=0;return {flutter:false,pop:false,burble:0};}
  const v=Math.abs(speed),flutter=false;
  if(flutter)this.flutterCount++;
  if(throttle&&v>35)this.armed=true;
  if(braking||drifting||v<3)this.armed=false;
  const coast=this.armed&&!throttle&&!braking&&!drifting;
  if(this.wasThrottle&&coast)this.popClock=.16;
  let pop=false;
  if(coast){this.popClock-=Math.max(0,dt);if(this.popClock<=0){pop=true;this.popCount++;this.popClock=.48+(this.popCount%3)*.17;}}
  else this.popClock=0;
  this.wasThrottle=throttle;
  return {flutter,pop,burble:coast?clamp(v/ENGINE_VOICES.rs3.topSpeed,.24,1):0};
 }
}
