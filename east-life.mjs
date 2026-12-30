// What moves by itself over the river: gates that open and shut.
import {eastOpen} from './act.mjs?v=112';
import {GATES,PLACES} from './east-places.mjs?v=148';
import {PodLife} from './pod-life.mjs?v=148';
import {INTERCOM,POWER} from './power-plan.mjs?v=122';
import {PRISON_INTERCOM,PRISON} from './prison-plan.mjs?v=118';
const BUZZERS=[{id:'power',at:INTERCOM,gate:POWER.gate,out:p=>p.x>POWER.gate.x},{id:'prison',at:PRISON_INTERCOM,gate:PRISON.gate,out:p=>p.y<PRISON.gate.y}];
const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class EastLife{
 gates=GATES;wants={};lever=0;pod=new PodLife();
 constructor(){for(const k of Object.keys(GATES)){GATES[k]=0;this.wants[k]=false;}}
 buzzer(g){return eastOpen&&!g.interior&&!g.circuit.active&&Math.abs(g.actor.speed||0)<70?BUZZERS.find(b=>!this.wants[b.id]&&!(b.id==='prison'&&g.story?.two?.phase==='drive')&&!(b.id==='power'&&g.story?.two?.powerShut)&&this.gates[b.id]<.05&&b.out(g.actor)&&(far(g.actor,b.at)<(g.riding||g.inCar?118:58)||far(g.actor,b.gate)<150)):null;}
 canBuzz(g){return !!this.buzzer(g);}
 actionLabel(g){return this.canBuzz(g)?'PRESS INTERCOM':'';}
 act(g){const b=this.buzzer(g);if(!b)return false;this.wants[b.id]=true;g.emit('door',{kind:'shop'});return true;}
 step(g,dt){
  if(!eastOpen||g.interior||g.circuit.active)return;
  this.pod.step(g,dt);
  for(const p of PLACES){if(!p.gate||p.gate.locked)continue;const q=p.gate,d=far(g.actor,q);
   // A sensor lets anyone out; the gate shuts once the way is clear.
   if(!this.wants[p.id]&&(p.id==='power'?g.actor.x<q.x&&!g.story?.two?.duty:g.actor.y>q.y)&&d<210)this.wants[p.id]=true;
   if(this.wants[p.id]&&d>430)this.wants[p.id]=false;
   if(p.id==='prison'&&g.story?.two?.gateFor(g))this.wants.prison=true;
   if(p.id==='prison'&&g.story?.two?.finale?.gateHeld){this.wants.prison=false;GATES.prison=Math.max(0,GATES.prison-dt*2);continue;}
   const busy=[...g.vehicles,...g.bikes,g.player].some(v=>far(v,q)<q.half+30),want=this.wants[p.id]||busy&&GATES[p.id]>0?1:0;
   GATES[p.id]+=Math.max(-dt*.45,Math.min(dt*.45,want-GATES[p.id]));
  }
 }
}
