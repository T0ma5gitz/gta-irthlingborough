import {bodyShape} from './impact-physics.mjs?v=127';
import {ENGINE_VOICES} from './engine.mjs?v=127';
import {resetGrip} from './tyre-dynamics.mjs?v=93';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

// Use the leading edge of the actual vehicle at this angle, even in a drift.
// A sideways scrape and a frontal collision at the same speed differ greatly.
export function wallContact(body,angle,normal){
 const length=normal&&Math.hypot(normal.x,normal.y);
 if(!length)return null;
 const nx=-normal.x/length,ny=-normal.y/length;
 const dx=Math.cos(angle)*body.speed,dy=Math.sin(angle)*body.speed;
 const a=Math.cos(body.a),b=Math.sin(body.a),shape=bodyShape(body);
 const u=shape.length*.5*clamp((a*nx+b*ny)*2.7,-1,1);
 const v=shape.width*.5*clamp((a*ny-b*nx)*2.7,-1,1);
 return {point:{x:body.x+u*a-v*b,y:body.y+u*b+v*a},closing:Math.max(0,dx*nx+dy*ny),slip:Math.abs(dy*nx-dx*ny)};
}

// The player must be driving into the contact at speed. Being rear-ended,
// hitting a car at nearly the same velocity or rubbing a wall cannot qualify.
export function instaWreck(g,closing,into=closing){
 if(!g.inCar||g.ghostTime>0||g.destroyed||g.circuit.active||g.story?.active||g.story?.controlLocked||
    g.repair||g.arrested||g.custody?.active||g.garageIntro?.active)return false;
 const ordinary=ENGINE_VOICES[g.performanceType].topSpeed;
 return Math.abs(g.car.speed)>=ordinary&&Math.min(into,closing)>=ordinary*.5;
}

// Sample motion before the solver converts an impulse into drive speed.
// Both explicit contacts and the iterative queue solver use this path.
export function vehicleContact(g,a,b,hit,velocity){
 g.collisionFX.contact(g,a,b,hit);
 if(g.incidentLocked)return false;
 const fresh=g.incidents.contact(a,b,hit,g);
 if(g.story?.fifth)g.story.sting.onContact(a,b,hit,g);
 if(!fresh||g.circuit.active||!g.riding||g.destroyed||!velocity)return;
 const playerA=g.actor===a;
 if(!playerA&&g.actor!==b)return;
 const other=playerA?b:a,n=hit.normal;
 const into=(playerA?1:-1)*(velocity.x*n.x+velocity.y*n.y);
 const fatal=instaWreck(g,hit.closing,into);
 if(!fatal&&(hit.closing<=45||g.hitCooldown>0||g.ghostTime>0))return;
 g.assist.cancelBoost();g.boost.stop();g.finishWheelie('impact');
 if(g.inCar&&hit.closing>115)resetGrip(g.motion);
 const damage=fatal?100:other.police?6:8+hit.closing*.025;
 g.crash(damage,{vehicleContact:true,point:hit.point,closing:hit.closing});
 return true;
}

// Separate cosmetic randomness from the simulation's traffic and mission RNG.
export function sparks(g,point,strength,count,scrape=false){
 const speed=scrape?g.car.speed:0,angle=g.motion.angle;
 for(let i=0;i<count;i++){
  const power=40+strength*125,a=Math.random()*Math.PI*2;
  g.particles.push({kind:'spark',source:'contact',x:point.x,y:point.y,
   vx:Math.cos(a)*power-speed*Math.cos(angle)*.28,
   vy:Math.sin(a)*power-speed*Math.sin(angle)*.28,
   life:.15+Math.random()*(scrape?.16:.34)});
 }
}
