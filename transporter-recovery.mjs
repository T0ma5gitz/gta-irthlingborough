// Mission 3 only: normal road following/yielding remains in FollowingTrail.
import {stepScriptedCar} from './scripted-driving.mjs?v=103';
import {bodyClear,distance} from './npc-driving.mjs?v=103';
import {truckPose} from './trail-route.mjs?v=107';
const states=new WeakMap();
function state(trail,g){let s=states.get(trail);if(!s||s.game!==g){const navigation=Object.create(g);navigation.worldBlocked=(x,y,r)=>g.worldBlocked(x,y,r,'trail-transporter');s={game:g,navigation,still:0,retry:0,attempt:0,last:null};states.set(trail,s);}return s;}
function obstacles(g){return [...g.traffic,...g.vehicles.filter(v=>!g.inCar||v!==g.car),...g.bikes.filter(v=>!g.onBike||v!==g.bike),...(g.riding?[g.actor]:[])];}
function plan(trail,g,s){
 const current=trail.state.detour||{...trail.transporter,a:trail.transporter.angle,speed:0},others=obstacles(g),total=trail.path.at(-1).d;
 for(const offset of [260,420,650].slice(s.attempt%3).concat([260,420,650].slice(0,s.attempt%3))){const along=Math.min(total,trail.state.along+offset),goal=truckPose(along,trail.state.routeOrigin),body={x:current.x,y:current.y,a:current.a,speed:0,navLength:154,navWidth:54};if(along<=trail.state.along||!bodyClear(s.navigation,body,goal,others))continue;trail.state.detour={...body,path:[{x:goal.x,y:goal.y,a:goal.a}],pathIndex:0,goalAlong:along};s.last={...body};s.still=0;s.attempt++;g.emit('save');return true;}s.retry=.3;return false;
}
export function noteTransporterObstruction(trail,g,dt,moved,blocked){
 const s=state(trail,g);s.still=blocked&&moved<.01?s.still+dt:0;s.retry=Math.max(0,s.retry-dt);
 if(s.still>1+1e-8&&!s.retry&&!trail.state.detour)plan(trail,g,s);
}
export function driveTransporterDetour(trail,g,dt){
 const body=trail.state.detour;if(!body)return false;const s=state(trail,g),before={x:body.x,y:body.y},done=stepScriptedCar(s.navigation,body,dt,{speed:110,others:obstacles(g),steerRate:2.2});trail.state.truckSpeed=Math.max(0,body.speed);
 s.still=distance(before,body)<.01?s.still+dt:0;
 if(done){trail.state.along=body.goalAlong;trail.state.detour=null;s.still=0;s.attempt=0;g.emit('save');}
 else if(s.still>1+1e-8){s.still=0;plan(trail,g,s);}
 return true;
}
export function transporterRecoveryState(trail){const s=states.get(trail);return {stationary:s?.still||0,attempts:s?.attempt||0,detouring:!!trail.state.detour};}
