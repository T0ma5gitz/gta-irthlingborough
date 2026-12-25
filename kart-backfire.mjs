import {MPH_PER_UNIT} from './speed-units.mjs?v=71';
export const KART_BACKFIRE={armMPH:95,fireMPH:70,vibrationSeconds:.18};
// Simulation-owned, so the bang happens on one speed crossing, never once per
// audio/render frame. Braking, drifting, impacts or changing rides cancel it.
export class KartBackfire {
 constructor(){this.armed=false;this.coasting=false;this.remaining=0;this.count=0;}
 cancel(){this.armed=false;this.coasting=false;}
 tick(dt){this.remaining=Math.max(0,this.remaining-dt);}
 step({active=false,throttle=false,braking=false,drifting=false,hit=false,speed=0,previousSpeed=speed}={}){
  if(!active||speed<0||braking||drifting||hit){this.cancel();return false;}
  const mph=speed*MPH_PER_UNIT,previous=previousSpeed*MPH_PER_UNIT;
  if(throttle&&this.coasting&&mph<KART_BACKFIRE.armMPH-.001)this.cancel();
  if(mph>=KART_BACKFIRE.armMPH-.001){this.armed=true;this.coasting=false;}
  if(!this.armed)return false;
  if(!throttle)this.coasting=true;
  if(this.coasting&&!throttle&&previous>KART_BACKFIRE.fireMPH&&mph<=KART_BACKFIRE.fireMPH){this.cancel();this.remaining=KART_BACKFIRE.vibrationSeconds;this.count++;return true;}
  return false;
 }
 get pose(){const t=KART_BACKFIRE.vibrationSeconds-this.remaining,fade=this.remaining/KART_BACKFIRE.vibrationSeconds;return {dy:Math.sin(t*145)*.7*fade,angle:Math.sin(t*112)*.018*fade};}
}
export function kartBackfireSmoke(car,random=Math.random){
 const ca=Math.cos(car.a),sa=Math.sin(car.a),x=car.x-ca*24-sa*16,y=car.y-sa*24+ca*16;
 return Array.from({length:5},()=>{const life=.24+random()*.16;return {kind:'smoke',source:'kart-backfire',x,y,vx:-ca*28+(random()-.5)*18,vy:-sa*28+(random()-.5)*18,life,duration:life,size:4+random()*3,growth:16,opacity:.8};});
}
