import {pursuitGoal,pursuitRecovering,pursuitPoseClear,pursuitSpeedLimit,movePursuer} from './pursuit-navigation.mjs?v=135';
import {clamp,headingError,distance} from './npc-driving.mjs?v=135';
import {accelerationAt} from './engine.mjs?v=135';
const controllers=new WeakMap();
// One drivetrain/steering controller for police and criminals. Navigation,
// passing and engagement select ONE aim; physical recovery alone owns reverse.
export function drivePursuer(g,c,target,dt,{cruise,acceleration=1,accelerationRate=null,terrain=Infinity,proximity=null,performanceDeceleration=420}={}){
 let s=controllers.get(c);if(!s||s.actor!==target){s={actor:target,yaw:0};controllers.set(c,s);}
 const goal=pursuitGoal(g,c,target,dt);
 if(pursuitRecovering(g,c)){s.yaw=0;movePursuer(g,c,dt,target);return;}
 const separation=distance(c,goal),error=separation>.5?headingError(Math.atan2(goal.y-c.y,goal.x-c.x),c.a):0;
 const look=Math.max(38,separation),curvature=2*Math.sin(clamp(error,-1.25,1.25))/look;
 const corner=Math.abs(curvature)>.001?Math.max(38,2.9/Math.abs(curvature)*.88):Infinity;
 if(proximity)cruise=Math.min(cruise,cruise+(proximity.maxSpeed-cruise)*proximity.near);
 const performanceLimit=Math.min(cruise,terrain),safe=c.navWaiting?0:Math.min(pursuitSpeedLimit(g,c,target,cruise),corner),desired=Math.min(performanceLimit,safe);
 c.speed=Math.max(0,c.speed);
 // Performance limits settle progressively; real obstacles/corners retain
 // normal safety braking. Close-range torque never exceeds the player's curve.
 const wet=(g.clock?.light.wet||0)*Math.min(1,(c.speed/300)**2);
 if(desired<c.speed)c.speed=Math.max(desired,c.speed-(safe<Math.min(c.speed,performanceLimit)-.01?420*(1-.08*wet):performanceDeceleration)*dt);
 else{
  let rate=accelerationRate??(desired-c.speed)*2*acceleration;
  if(proximity?.near>0&&proximity.playerType){const cap=accelerationAt(proximity.playerType,c.speed);rate+=(Math.min(rate,cap)-rate)*proximity.near;}
  c.speed+=Math.min(desired-c.speed,rate*dt);
 }
 const requested=clamp(curvature*Math.abs(c.speed),-2.9,2.9),limit=Math.min(2.9,Math.abs(c.speed)/38);
 s.yaw=clamp(s.yaw+clamp(requested-s.yaw,-7.5*dt,7.5*dt),-limit,limit);
 const next=c.a+s.yaw*dt;
 if(pursuitPoseClear(g,c,{...c,a:next}))c.a=next;else s.yaw=0;
 movePursuer(g,c,dt,target,wet*s.yaw*.055);
}
