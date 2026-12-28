import {bodyContact} from './impact-physics.mjs?v=112';
import {nearestTrack} from './circuit.mjs?v=113';

const dot=(v,n)=>v.x*n.x+v.y*n.y;
const wrongWay=(body,v)=>{const t=nearestTrack(body);return v.x*Math.cos(t.a)+v.y*Math.sin(t.a)<-Math.hypot(v.x,v.y)*.35;};

// Judge the approach before the solver changes either car's speed. A faster
// car behind Charlie, or a car turning into his side, must not penalise him.
export function playerCausedRaceCollision(player,other,normal,playerVelocity,otherVelocity,closing){
 if(closing<8)return false;
 const approach=dot(playerVelocity,normal),incoming=-dot(otherVelocity,normal);
 if(approach<8)return false;
 // Circuit direction settles an opposing approach even when the innocent
 // driver is travelling faster than the car coming the wrong way.
 if(incoming>8){
  const playerWrong=wrongWay(player,playerVelocity),otherWrong=wrongWay(other,otherVelocity);
  if(playerWrong!==otherWrong)return playerWrong;
 }
 return approach>Math.max(0,incoming)+4;
}

export class RaceCollisions {
 constructor(){this.contacts=new Map();this.shuntedUntil=-Infinity;}
 release(bodies,time){
  const present=new Set(bodies);
  for(const [a,pairs] of this.contacts){
   for(const [b,contact] of pairs){
    if(!present.has(a)||!present.has(b)){pairs.delete(b);continue;}
    // The solid solver deliberately leaves a six-unit clearance. A wider
    // margin and a short separation period keep that same scrape one event.
    if(bodyContact(a,b,18))contact.clearSince=null;
    else if(contact.clearSince===null)contact.clearSince=time;
    else if(time-contact.clearSince>=.35)pairs.delete(b);
   }
   if(!pairs.size)this.contacts.delete(a);
  }
 }
 impact(a,b,hit,motion,g,race){
  if(!['racing','finishing'].includes(race.phase)||hit.closing<8)return;
  let pairs=this.contacts.get(a);if(!pairs){pairs=new Map();this.contacts.set(a,pairs);}
  if(pairs.has(b))return;pairs.set(b,{clearSince:null});
  const player=race.player,body=player?.body,centre={x:(a.x+b.x)/2,y:(a.y+b.y)/2},distance=Math.hypot(centre.x-g.actor.x,centre.y-g.actor.y);
  if(distance<900)g.emit('raceBump',{severity:Math.min(1,hit.closing/250),level:Math.max(.12,1-distance/900)});
  if(!player||player.finished||(a!==body&&b!==body))return;
  const first=a===body,other=first?b:a,normal=first?hit.normal:{x:-hit.normal.x,y:-hit.normal.y};
  const caused=playerCausedRaceCollision(body,other,normal,first?motion.aDrive:motion.bDrive,first?motion.bVelocity:motion.aVelocity,hit.closing);
  if(caused&&g.time>=this.shuntedUntil)race.penalty(player,'Collision',g);
  else if(!caused)this.shuntedUntil=g.time+.75;
 }
}
