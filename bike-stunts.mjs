export const STUNT_METRES_PER_UNIT=.24;
// A collision/stop consumes this hold. Lift before starting the next stunt.
export class Wheelie {
 constructor(){this.active=false;this.held=false;this.blocked=false;this.distance=0;this.lift=0;}
 sample(held,speed){
  this.held=!!held;if(!held)this.blocked=false;
  if(!this.active&&held&&!this.blocked&&speed>8){this.active=true;this.distance=0;}
  return this.active;
 }
 travel(units){if(this.active)this.distance+=Math.max(0,units)*STUNT_METRES_PER_UNIT;}
 animate(dt){this.lift+=(Number(this.active)-this.lift)*(1-Math.exp(-Math.max(0,dt)*13));if(this.lift<.001)this.lift=0;}
 finish(reason='release'){
  if(!this.active)return null;const metres=this.distance;this.active=false;
  if(reason==='impact'||reason==='stop')this.blocked=true;
  return {metres,reason};
 }
}
// The rear contact stays anchored while the raised front projects above its
// ground shadow. This is a visual transform only; collisions use both wheels.
export function wheeliePose(lift=0){const t=Math.max(0,Math.min(1,lift));return {scaleX:1-.24*t,shear:-.25*t,dx:-22*.24*t,dy:-22*.25*t};}
