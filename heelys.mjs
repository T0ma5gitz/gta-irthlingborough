// Lewis's black and white Heelys: three steps, then a long glide that slowly
// fades. Quicker than walking overall, but they turn wide and stop late.
export const HEELYS={strides:3,stride:50,walk:150,run:190,burst:300,sprint:360,indoor:210,fade:.38,coast:1.55,brake:4.2,turn:3.6};
export class Heelys{
 constructor(){this.stop();}
 stop(){this.gliding=false;this.v=0;this.a=0;this.gone=0;this.steps=0;}
 // Which way and how fast this moment, from which way the player is pushing.
 step(dt,x,y,{sprint=false,indoor=false,facing=0}={}){
  const push=Math.hypot(x,y),want=Math.atan2(y,x),floor=sprint?HEELYS.run:HEELYS.walk;
  if(!this.gliding){
   if(!push){this.stop();return {x:0,y:0};}
   const v=(indoor?145:floor)*Math.min(1,push);this.a=want;this.v=v;return {x:Math.cos(want)*v,y:Math.sin(want)*v};
  }
  let turn=push?Math.atan2(Math.sin(want-this.a),Math.cos(want-this.a)):0;
  const against=Math.abs(turn)>1.9;
  if(!against)this.a+=Math.sign(turn)*Math.min(Math.abs(turn),HEELYS.turn*(indoor?1.6:1)*dt);
  this.v*=Math.exp(-dt*(against?HEELYS.brake:push?HEELYS.fade*(indoor?1.8:1):HEELYS.coast));
  if(against?this.v<70:push?this.v<(indoor?130:floor):this.v<38){this.gliding=false;this.gone=0;this.steps=0;if(!push){this.stop();return {x:0,y:0};}}
  return {x:Math.cos(this.a)*this.v,y:Math.sin(this.a)*this.v};
 }
 // After the ground has had its say.
 moved(distance,hit,{sprint=false,indoor=false}={}){
  if(this.gliding){if(hit&&distance<this.v*.006){this.stop();}return false;}
  if(hit&&distance<.05){this.gone=0;return false;}
  this.gone+=distance;if(this.gone<HEELYS.stride)return false;
  this.gone-=HEELYS.stride;
  if(++this.steps>=HEELYS.strides){this.steps=0;this.gone=0;this.gliding=true;this.v=indoor?HEELYS.indoor:sprint?HEELYS.sprint:HEELYS.burst;}
  return true;
 }
}
