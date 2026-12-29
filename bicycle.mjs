import {RIDER} from './brother-look.mjs?v=114';
import {drawDented} from './panel-art.mjs?v=127';
import {healthScale,drawVehicleDamage} from './vehicle-health.mjs?v=127';
import {MPH_PER_UNIT} from './speed-units.mjs?v=71';
import {BIKE_HOME} from './borough-plan.mjs?v=125';
import {MOTOCROSS_HOME} from './borough-layout.mjs?v=125';
import {wheeliePose} from './bike-stunts.mjs?v=71';
// Keep the original cycling coefficients for handling. Patch 13 raises only
// the motocross speed cap; the bicycle retains seventy percent performance.
export const ORIGINAL_CYCLE={topSpeed:340,grassLimit:245,acceleration:200,braking:470,coast:56,steer:2.8,driftSteer:3.5,driftDrag:42,grassSettle:18,roadSettle:210,driftGrip:2.6,grip:10,slipLimit:.65,driftMinimum:70,gripMinimum:40,alignMinimum:8};
export const BIKE={name:'Mountain Bike',mphPerUnit:MPH_PER_UNIT,radius:12,...Object.fromEntries(Object.entries(ORIGINAL_CYCLE).map(([k,v])=>[k,v*.7]))};
export const MOTO={name:'Motocross bike',mphPerUnit:MPH_PER_UNIT,radius:12,allTerrain:true,...ORIGINAL_CYCLE,topSpeed:95/MPH_PER_UNIT};
export const bikeStats=b=>{const spec=b?.type==='moto'?MOTO:BIKE;return healthScale(b)===1?spec:{...spec,...Object.fromEntries(Object.keys(ORIGINAL_CYCLE).map(k=>[k,spec[k]*.5]))};};
export const isTwoWheel=b=>b?.type==='bike'||b?.type==='moto';
export const createBike=()=>({...BIKE_HOME,type:'bike',name:BIKE.name,speed:0,pedals:0});
export const createMotocross=()=>({...MOTOCROSS_HOME,type:'moto',name:MOTO.name,speed:0,pedals:0,hp:100});
export const createBikeMotion=()=>({angle:null,slip:0,sliding:false,fxClock:0,soundClock:0,exhaustClock:0,hit:false});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function cycle(b,dt,input,{surface,move,motion=createBikeMotion()}){
 motion.hit=false;
 const steps=Math.max(1,Math.ceil(dt*120-1e-8));let travelled=0;
 for(let i=0;i<steps;i++)travelled+=cycleStep(b,dt/steps,input,{surface,move,motion});
 return travelled;
}
function cycleStep(b,dt,input,{surface,move,motion}){
 const spec=bikeStats(b),previous={x:b.x,y:b.y},braking=!!input.down,drift=!!input.brake&&!braking,throttle=!!input.up&&!braking&&!drift;
 const limit=!spec.allTerrain&&surface==='grass'?spec.grassLimit:spec.topSpeed,entrySpeed=b.speed,m=motion;
 if(!Number.isFinite(m.angle)||b.speed<spec.alignMinimum){m.angle=b.a;m.slip=0;m.sliding=false;}
 if(braking)b.speed=Math.max(0,b.speed-spec.braking*dt);
 else if(drift)b.speed=Math.max(0,b.speed-spec.driftDrag*dt);
 else if(throttle){if(b.speed<limit)b.speed=Math.min(limit,b.speed+spec.acceleration*dt);}
 else b.speed=Math.max(0,b.speed-spec.coast*dt);
 if(b.speed>limit)b.speed=Math.min(b.speed,Math.max(limit,entrySpeed-(surface==='grass'?spec.grassSettle:spec.roadSettle)*dt));
 const steer=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1);
 const steeringRatio=b.type==='moto'?Math.min(1,b.speed/(ORIGINAL_CYCLE.topSpeed*healthScale(b))):b.speed/spec.topSpeed;
 b.a+=steer*(drift?spec.driftSteer:spec.steer)*(1-.3*steeringRatio)*dt;
 if(drift&&b.speed>spec.driftMinimum){m.angle=b.a-clamp(angleDiff(b.a,m.angle),-spec.slipLimit,spec.slipLimit);m.angle+=angleDiff(b.a,m.angle)*(1-Math.exp(-spec.driftGrip*dt));}
 else if(b.speed>spec.gripMinimum&&Math.abs(m.slip)>.015)m.angle+=angleDiff(b.a,m.angle)*(1-Math.exp(-spec.grip*dt));
 else m.angle=b.a;
 m.slip=angleDiff(b.a,m.angle);
 const hit=move(b,Math.cos(m.angle)*b.speed*dt,Math.sin(m.angle)*b.speed*dt,spec.radius);
 if(hit){b.speed*=.55;m.angle=b.a;m.slip=0;m.hit=true;}
 m.sliding=!hit&&b.speed>spec.driftMinimum&&(drift||Math.abs(m.slip)>.08);
 const travelled=Math.hypot(b.x-previous.x,b.y-previous.y);if(throttle)b.pedals+=travelled/15;
 return travelled;
}

export function drawBicycle(c,b,rider=false,pookie=false){
 if(b.type==='moto'){if(!drawDented(c,{...b,rider,pookie},0,(ctx,v)=>drawMotocross(ctx,v,rider,pookie))){drawMotocross(c,b,rider,pookie);drawVehicleDamage(c,b);}return;}
 c.save();c.translate(b.x,b.y);c.rotate(b.a);const rolling=Math.min(1,Math.abs(b.speed)/100),wobble=rider?Math.sin(b.pedals)*rolling*.8:0;c.translate(0,wobble);
 c.fillStyle='#273f4030';c.beginPath();c.ellipse(2,5,31,11,0,0,Math.PI*2);c.fill();
 liftBikeArt(c,b,rider);
 for(const x of [-22,22]){c.fillStyle='#324756';c.beginPath();c.ellipse(x,0,10,4.5,0,0,Math.PI*2);c.fill();c.strokeStyle='#b7c3bf';c.lineWidth=1.5;c.beginPath();c.moveTo(x-7,0);c.lineTo(x+7,0);c.stroke();}
 c.lineCap='round';c.lineJoin='round';c.strokeStyle='#d38ca8';c.lineWidth=4;c.beginPath();c.moveTo(-22,0);c.lineTo(-5,-7);c.lineTo(22,0);c.lineTo(-4,6);c.closePath();c.stroke();
 c.strokeStyle='#d9d7c2';c.lineWidth=2;c.beginPath();c.moveTo(0,-8);c.lineTo(0,8);c.moveTo(22,-12);c.lineTo(22,12);c.stroke();
 c.fillStyle='#3c5262';c.fillRect(-10,-5,12,10);c.fillRect(19,-13,6,4);c.fillRect(19,9,6,4);
 if(rider){const kick=Math.sin(b.pedals)*6;c.strokeStyle='#384f62';c.lineWidth=5;c.beginPath();c.moveTo(-2,-5);c.lineTo(-3+kick,-11);c.moveTo(-2,5);c.lineTo(-3-kick,11);c.stroke();c.fillStyle=RIDER.top;c.beginPath();c.ellipse(-2,0,12,9,0,0,Math.PI*2);c.fill();c.strokeStyle=RIDER.arm;c.lineWidth=4;c.beginPath();c.moveTo(4,-7);c.lineTo(20,-10);c.moveTo(4,7);c.lineTo(20,10);c.stroke();c.fillStyle='#d6b28f';c.beginPath();c.arc(8,0,7,0,Math.PI*2);c.fill();c.fillStyle='#5c6682';c.beginPath();c.ellipse(8,-1,7,5,0,0,Math.PI*2);c.fill();}
 if(pookie&&rider){c.fillStyle='#b59e90';c.fillRect(-25,-9,14,18);c.fillStyle='#414750';c.beginPath();c.ellipse(-18,0,7,5,0,0,Math.PI*2);c.fill();c.fillStyle='#8d969d';c.fillRect(-20,-6,3,6);c.fillRect(-16,-6,3,6);}
 c.restore();
}
export function drawMotocross(c,b,rider=false,pookie=false){
 c.save();c.translate(b.x,b.y);c.rotate(b.a);
 c.fillStyle='#263b4447';c.beginPath();c.ellipse(3,6,33,12,0,0,Math.PI*2);c.fill();
 liftBikeArt(c,b,rider);
 for(const x of [-23,24]){c.fillStyle='#293341';c.fillRect(x-10,-5,20,10);c.strokeStyle='#b8b9a6';c.lineWidth=1.3;for(let xx=x-8;xx<x+10;xx+=4){c.beginPath();c.moveTo(xx,-5);c.lineTo(xx+2,5);c.stroke();}}
 c.strokeStyle='#a8b4ad';c.lineWidth=3;c.beginPath();c.moveTo(-24,0);c.lineTo(4,-7);c.lineTo(24,0);c.moveTo(-24,0);c.lineTo(5,7);c.lineTo(24,0);c.stroke();
 c.fillStyle='#e6a354';c.beginPath();c.roundRect(-22,-9,30,18,5);c.fill();c.fillStyle='#eee5ce';c.fillRect(-26,-6,15,12);c.fillStyle='#d5764a';c.beginPath();c.roundRect(3,-8,18,16,5);c.fill();c.fillStyle='#eab966';c.fillRect(18,-5,16,10);
 c.fillStyle='#364659';c.fillRect(-13,-6,24,12);c.fillStyle='#77908e';c.fillRect(-7,-9,14,3);c.fillStyle='#b1bbb2';c.fillRect(-23,10,21,4);c.fillStyle='#354653';c.fillRect(-27,10,6,5);
 c.strokeStyle='#d0d1bb';c.lineWidth=3;c.beginPath();c.moveTo(20,-14);c.lineTo(20,14);c.stroke();c.fillStyle='#354653';c.fillRect(17,-17,7,5);c.fillRect(17,12,7,5);c.fillStyle='#f5eccf';c.fillRect(22,-5,6,10);
 if(rider){c.strokeStyle='#3d5366';c.lineWidth=5;c.beginPath();c.moveTo(-4,-3);c.lineTo(-8,-14);c.moveTo(-4,3);c.lineTo(-8,14);c.stroke();c.fillStyle=(RIDER.top==='#73d3d3'?'#75d2cf':RIDER.top);c.beginPath();c.ellipse(-1,0,13,9,0,0,Math.PI*2);c.fill();c.strokeStyle=(RIDER.top==='#73d3d3'?'#75d2cf':RIDER.top);c.lineWidth=4;c.beginPath();c.moveTo(4,-6);c.lineTo(20,-12);c.moveTo(4,6);c.lineTo(20,12);c.stroke();c.fillStyle='#e6c18e';c.beginPath();c.arc(9,0,8,0,Math.PI*2);c.fill();c.fillStyle='#567d93';c.beginPath();c.arc(10,0,7,0,Math.PI*2);c.fill();c.fillStyle='#d4dbca';c.fillRect(13,-5,4,10);}
 if(pookie&&rider){c.fillStyle='#b9a28a';c.fillRect(-28,-9,12,18);c.fillStyle='#414b52';c.beginPath();c.ellipse(-22,0,7,5,0,0,Math.PI*2);c.fill();c.fillStyle='#98a19e';c.fillRect(-25,-8,3,7);c.fillRect(-20,-8,3,7);}
 c.restore();
}
function liftBikeArt(c,b,rider){
 const lift=rider?b.wheelieLift||0:0;if(!lift)return;
 c.fillStyle='#263c4160';c.beginPath();c.ellipse(23,5,10,5,0,0,Math.PI*2);c.fill();
 const p=wheeliePose(lift);c.transform(p.scaleX,p.shear,0,1,p.dx,p.dy);
}
