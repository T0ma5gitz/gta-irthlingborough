import {bodyContact} from './impact-physics.mjs?v=112';
export const activePursuit=g=>g.wanted>0||!!g.story?.chasing||!!g.story?.audi?.policeActive||!!g.story?.trail?.pursued;
// Feedback observes the existing solver's contact. It never applies an impulse,
// changes health or modifies separation, and treats a sustained scrape as one hit.
export class VehicleIncidents {
 constructor(){this.contacts=new Map();this.total=0;this.lastPursuerSpeech=-Infinity;}
 release(bodies,time){const present=new Set(bodies);for(const [a,pairs] of this.contacts){for(const [b,state] of pairs){if(!present.has(a)||!present.has(b))pairs.delete(b);else if(bodyContact(a,b,18))state.clearSince=null;else if(state.clearSince===null)state.clearSince=time;else if(time-state.clearSince>=.35)pairs.delete(b);}if(!pairs.size)this.contacts.delete(a);}}
 contact(a,b,hit,g){if(!hit||hit.closing<8||g.circuit.active&&g.race.driving)return false;let first=a,second=b;if(this.contacts.get(b)?.has(a)){first=b;second=a;}let pairs=this.contacts.get(first);if(!pairs){pairs=new Map();this.contacts.set(first,pairs);}if(pairs.has(second))return false;pairs.set(second,{clearSince:null});
  const distance=Math.hypot((a.x+b.x)/2-g.actor.x,(a.y+b.y)/2-g.actor.y);if(distance<900)g.emit('vehicleBump',{presented:g.collisionFX?.playerAt===g.time,severity:Math.min(1,hit.closing/250),level:Math.max(.12,1-distance/900)});
  this.pursuerSpeech(a,b,g);
  if(hit.closing>=72&&!g.incidentLocked&&g.riding&&(a===g.actor||b===g.actor)&&!g.circuit.active&&!g.story?.active&&!activePursuit(g)){this.total++;if(!g.wanted)g.addHeat(1);g.emit('trafficIncident',{number:this.total});g.emit('save');}return true;
 }
 pursuerSpeech(a,b,g){
  if(!g.inCar||g.circuit.active||a!==g.actor&&b!==g.actor)return false;
  const other=a===g.actor?b:a,criminal=!!g.story?.chasing&&g.story.pursuit.cars.includes(other),police=g.wanted>0&&!other.vacant&&g.cops.includes(other);
  if(!criminal&&!police)return false;
  // The roll belongs to this collision, even if an overlay suppresses speech.
  if(g.rng()>=.1||g.time-this.lastPursuerSpeech<5||g.speech.blocked||g.speech.active||g.speech.queue.length||g.speech.voices(g).length)return false;
  const pool=criminal?['Get back here!','You can’t escape!','You’re not getting away!','We’re coming for you!']:['Oi! Pull over!','You’re having a laugh!','Watch it, sunshine!','That’s coming out of your insurance!','Now you’ve done it!'];
  const text=pool[Math.floor(g.rng()*pool.length)];this.lastPursuerSpeech=g.time;
  g.speech.enqueue({speaker:criminal?'Stranger':'Officer',text,actor:other.id});return true;
 }

}
