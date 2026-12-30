import {CAMPUS,CLUB_GATE} from './borough-layout.mjs?v=148';
import {VEHICLES,VEHICLE_IDS,tyrePoints} from './vehicles.mjs?v=151';
import {BIKE,MOTO} from './bicycle.mjs?v=151';
export const RACE_IDS=[...VEHICLE_IDS,'bicycle','motocross'];
export const raceVehicleInfo=id=>(VEHICLES[id]?.displayName?{...VEHICLES[id],model:VEHICLES[id].displayName}:VEHICLES[id])||(id==='motocross'?{model:MOTO.name,color:'#e6a354'}:{model:BIKE.name,color:'#d38ca8'});
export const CIRCUIT_GATE=CLUB_GATE;
export const CIRCUIT_CAMPUS=CAMPUS;
export const CLUB_RECORD={seconds:28.67,holder:'Grandma',vehicle:'clio',car:'Renault Clio',color:'#d84b50'};
export const TRACK_LAYOUT='photo-clockwise-1';
export const CIRCUIT_START_ID='left-straight-1';
export const START_LINE_PHOTO=[138,610];
export const CIRCUIT={width:2600,height:1800,roadWidth:148,start:null,exit:{x:500,y:1570},name:'Whilton Mill',direction:'clockwise'};
export const TRACK_EDGE=CIRCUIT.roadWidth/2+12;
export const SECTOR_HALF_WIDTH=TRACK_EDGE+Math.max(...VEHICLE_IDS.map(id=>Math.hypot(VEHICLES[id].axle,VEHICLES[id].track)))+4;
export const CIRCUIT_OVERVIEW={scale:Math.min((CIRCUIT_CAMPUS.w-32)/CIRCUIT.width,(CIRCUIT_CAMPUS.h-32)/CIRCUIT.height)};
CIRCUIT_OVERVIEW.x=CIRCUIT_CAMPUS.x+(CIRCUIT_CAMPUS.w-CIRCUIT.width*CIRCUIT_OVERVIEW.scale)/2;CIRCUIT_OVERVIEW.y=CIRCUIT_CAMPUS.y+16;
export const circuitWorldPoint=p=>({x:CIRCUIT_OVERVIEW.x+p.x*CIRCUIT_OVERVIEW.scale,y:CIRCUIT_OVERVIEW.y+p.y*CIRCUIT_OVERVIEW.scale});
export function clubRecord(records={}){let best={...CLUB_RECORD};for(const id of RACE_IDS){const r=records[id];if(r&&Number.isFinite(r.seconds)&&r.seconds>5&&r.seconds<best.seconds)best={seconds:r.seconds,holder:'Charlie',vehicle:id,car:raceVehicleInfo(id).model,color:raceVehicleInfo(id).color};}return best;}
// Centreline traced in the uploaded 1536 × 979 aerial photo's coordinates.
// A single uniform transform preserves the orientation and proportions in every view.
export const PHOTO_TRANSFORM={scale:1.6,x:60,y:60};
export const photoToCircuit=([x,y])=>({x:PHOTO_TRANSFORM.x+x*PHOTO_TRANSFORM.scale,y:PHOTO_TRANSFORM.y+y*PHOTO_TRANSFORM.scale});
export const PHOTO_START=[390,881];
export const PHOTO_CURVES=[
 [[465,883],[547,883],[594,865]],
 [[663,840],[716,770],[754,696]],
 [[789,629],[810,576],[808,511]],
 [[806,441],[815,394],[857,367]],
 [[909,332],[976,341],[1017,372]],
 [[1061,405],[1094,457],[1105,505]],
 [[1115,555],[1078,589],[1030,621]],
 [[977,656],[912,685],[881,733]],
 [[858,769],[843,814],[881,850]],
 [[917,883],[964,869],[1024,858]],
 [[1123,840],[1245,822],[1314,793]],
 [[1375,767],[1407,703],[1404,625]],
 [[1401,539],[1367,469],[1313,395]],
 [[1246,303],[1170,222],[1091,168]],
 [[1015,116],[930,101],[828,99]],
 [[735,97],[660,98],[610,112]],
 [[552,128],[534,158],[526,217]],
 [[520,272],[516,328],[482,365]],
 [[448,401],[405,410],[361,399]],
 [[304,385],[277,365],[271,312]],
 [[267,271],[277,207],[261,168]],
 [[244,125],[210,107],[177,113]],
 [[139,120],[112,150],[101,191]],
 [[89,238],[97,291],[104,348]],
 [[114,442],[137,586],[150,684]],
 [[159,755],[183,807],[230,840]],
 [[274,871],[328,879],[390,881]]
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const trackPoints=[];
let previous=photoToCircuit(PHOTO_START);
for(const curve of PHOTO_CURVES){
 const [b,c,d]=curve.map(photoToCircuit),a=previous,steps=Math.max(12,Math.ceil((distance(a,b)+distance(b,c)+distance(c,d))/12));
 for(let j=0;j<steps;j++){const t=j/steps,u=1-t;trackPoints.push({x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y});}
 previous=d;
}
trackPoints.push({...trackPoints[0]});
// The photo's lower straight is driven right-to-left: clockwise around the club.
trackPoints.reverse();
// Re-index the same closed path at the marked left-hand straight. Every view,
// sector, grid reset and timer then shares this one start/finish position.
const loopPoints=trackPoints.slice(0,-1),finishTarget=photoToCircuit(START_LINE_PHOTO);
let firstIndex=0;for(let i=1;i<loopPoints.length;i++)if(distance(loopPoints[i],finishTarget)<distance(loopPoints[firstIndex],finishTarget))firstIndex=i;
trackPoints.splice(0,trackPoints.length,...loopPoints.slice(firstIndex),...loopPoints.slice(0,firstIndex),{...loopPoints[firstIndex]});
export const trackSegments=[];let length=0;
for(let i=1;i<trackPoints.length;i++){const a=trackPoints[i-1],b=trackPoints[i],len=distance(a,b);trackSegments.push({a,b,dx:b.x-a.x,dy:b.y-a.y,len,along:length});length+=len;}
export const TRACK_LENGTH=length;
export function trackPoint(fraction){
 const along=((fraction%1)+1)%1*length,s=trackSegments.find(s=>s.along+s.len>=along)||trackSegments.at(-1),t=(along-s.along)/s.len;
 return {x:s.a.x+s.dx*t,y:s.a.y+s.dy*t,a:Math.atan2(s.dy,s.dx),along};
}
export function nearestTrack(p){
 let best=null;
 for(const s of trackSegments){const t=clamp(((p.x-s.a.x)*s.dx+(p.y-s.a.y)*s.dy)/(s.len*s.len),0,1),x=s.a.x+t*s.dx,y=s.a.y+t*s.dy,d=Math.hypot(p.x-x,p.y-y);if(!best||d<best.d)best={x,y,d,a:Math.atan2(s.dy,s.dx),along:s.along+s.len*t};}
 return best;
}
// Short, separated two-row barriers beside selected bends. All views and the
// collision sampler use these same tyre centres; the racing ribbon is unchanged.
export const TYRE_RADIUS=11;
const wallSpecs=[{fraction:.155,side:-1,count:9},{fraction:.205,side:1,count:10},{fraction:.405,side:-1,count:11},{fraction:.49,side:-1,count:10},{fraction:.74,side:-1,count:9},{fraction:.85,side:1,count:10},{fraction:.945,side:1,count:8}];
function wallRow(spec,row){
 // Even spacing along the offset curve, rather than along the racing line:
 // the outside of a bend is longer, so centreline spacing leaves loose tyres.
 const points=[],lengths=[0],offset=178+row*22;
 for(let i=-80;i<=80;i++){const p=trackPoint(spec.fraction+i*2/TRACK_LENGTH);points.push({x:p.x-Math.sin(p.a)*offset*spec.side,y:p.y+Math.cos(p.a)*offset*spec.side,a:p.a});if(points.length>1)lengths.push(lengths.at(-1)+distance(points.at(-2),points.at(-1)));}
 return Array.from({length:spec.count},(_,i)=>{const along=lengths[80]+(i-(spec.count-1)/2+(row?.5:0))*21;let j=0;while(j<points.length-2&&lengths[j+1]<along)j++;const a=points[j],b=points[j+1],u=clamp((along-lengths[j])/(lengths[j+1]-lengths[j]||1),0,1);return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,row,a:a.a};});
}
export const TYRE_WALLS=wallSpecs.map((spec,id)=>{
 const tyres=[];for(let row=0;row<2;row++)for(const t of wallRow(spec,row)){
  const {x,y}=t;
  if(x<125||x>CIRCUIT.width-125||y<130||y>CIRCUIT.height-130||nearestTrack({x,y}).d<TRACK_EDGE+80)continue;
  tyres.push(t);
 }
 const xs=tyres.map(t=>t.x),ys=tyres.map(t=>t.y);return {id:'tyre-wall-'+id,tyres,bounds:{x:Math.min(...xs)-TYRE_RADIUS,y:Math.min(...ys)-TYRE_RADIUS,w:Math.max(...xs)-Math.min(...xs)+TYRE_RADIUS*2,h:Math.max(...ys)-Math.min(...ys)+TYRE_RADIUS*2}};
}).filter(w=>w.tyres.length>=8);
export function tyreWallBlocked(x,y,r=10){
 return TYRE_WALLS.some(w=>x+r>w.bounds.x&&x-r<w.bounds.x+w.bounds.w&&y+r>w.bounds.y&&y-r<w.bounds.y+w.bounds.h&&w.tyres.some(t=>Math.hypot(x-t.x,y-t.y)<r+TYRE_RADIUS));
}
export function allTyresOnGrass(car){return tyrePoints(car).every(p=>nearestTrack(p).d>TRACK_EDGE);}
export const circuitSurface=(x,y)=>nearestTrack({x,y}).d<=CIRCUIT.roadWidth/2+8?'road':'grass';
export const circuitBlocked=(x,y,r=10)=>x<95+r||x>CIRCUIT.width-95-r||y<100+r||y>CIRCUIT.height-90-r||tyreWallBlocked(x,y,r);
export const sectorGates=Array.from({length:6},(_,i)=>trackPoint(i/6));
const gridPose=trackPoint(-100/TRACK_LENGTH);CIRCUIT.start={x:gridPose.x,y:gridPose.y,a:gridPose.a};
export const LAP_TARGETS={skyline:{gold:40,silver:52,bronze:72},f1:{gold:34,silver:44,bronze:60},rs3:{gold:43,silver:56,bronze:75},clio:{gold:49,silver:62,bronze:82},panda:{gold:58,silver:73,bronze:95},kart:{gold:39,silver:51,bronze:70},bicycle:{gold:80,silver:105,bronze:140},motocross:{gold:60,silver:80,bronze:110},podmobile:{gold:36,silver:47,bronze:64}};
export function raceTime(seconds){if(!Number.isFinite(seconds))return '—';const rounded=Math.round(Math.max(0,seconds)*1000),m=Math.floor(rounded/60000),s=((rounded%60000)/1000).toFixed(3).padStart(6,'0');return `${m}:${s}`;}
export function crossedGate(before,after,gate){
 const tx=Math.cos(gate.a),ty=Math.sin(gate.a),a=(before.x-gate.x)*tx+(before.y-gate.y)*ty,b=(after.x-gate.x)*tx+(after.y-gate.y)*ty;
 if(!(a<0&&b>=0))return null;
 const t=-a/(b-a),x=before.x+(after.x-before.x)*t,y=before.y+(after.y-before.y)*t;
 // The centre can be beyond a kerb while one or two tyres remain legal.
 // Include the actual tyre footprint, even when the car crosses at an angle.
 const car={...after,x,y},halfFootprint=Math.max(...tyrePoints(car).map(p=>Math.abs(-(p.x-x)*ty+(p.y-y)*tx)));
 return Math.abs(-(x-gate.x)*ty+(y-gate.y)*tx)<=TRACK_EDGE+halfFootprint+4?t:null;
}
export function replayPose(record,time){
 const s=record?.samples;if(record?.replayReady===false||!Array.isArray(s)||s.length<2||time<0||time>record.seconds)return null;
 let lo=0,hi=s.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(s[mid][0]<=time)lo=mid;else hi=mid;}
 const a=s[lo],b=s[hi],u=clamp((time-a[0])/(b[0]-a[0]||1),0,1),angle=Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]));
 return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,a:a[3]+angle*u,speed:0};
}
export function retimeLapRecord(record,type){
 // A full lap still covers the same course. Preserve the PB and rotate its
 // replay clock, rather than sending an old ghost away from the previous line.
 const original=record.samples,pose=s=>({x:s[1],y:s[2],a:s[3],type});
 for(let i=1;i<original.length;i++){
  const a=original[i-1],b=original[i],u=crossedGate(pose(a),pose(b),sectorGates[0]);if(u===null)continue;
  const cut=a[0]+(b[0]-a[0])*u,angle=a[3]+Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]))*u,start=[0,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,angle];
  let samples=[start,...original.filter(s=>s[0]>cut).map(s=>[s[0]-cut,...s.slice(1)]),...original.filter(s=>s[0]>0&&s[0]<cut).map(s=>[s[0]+record.seconds-cut,...s.slice(1)]),[record.seconds,...start.slice(1)]];
  if(samples.length>5001)samples=samples.filter((_,j)=>j===0||j===samples.length-1||j%2===0);
  const sectors=[];for(let gate=1;gate<sectorGates.length;gate++)for(let j=1;j<samples.length;j++){const a=samples[j-1],b=samples[j],u=crossedGate(pose(a),pose(b),sectorGates[gate]);if(u!==null){const time=a[0]+(b[0]-a[0])*u;if(time>(sectors.at(-1)||0)){sectors.push(time);break;}}}
  return {...record,samples:samples.map(s=>s.map((n,j)=>+n.toFixed(j===0?3:2))),sectors,replayReady:true};
 }
 // Keep the time from a damaged/partial historical replay, without drawing it.
 return {...record,replayReady:false};
}
export class CircuitSession {
 constructor(){this.active=false;this.returnPose=null;this.resetRun();}
 resetRun(car=null){this.running=false;this.elapsed=0;this.nextGate=0;this.valid=true;this.offTime=0;this.limitNotice=0;this.wasAllOff=false;this.invalidReason='';this.samples=[];this.sampleClock=0;this.sectors=[];this.previous=null;this.lastLap=null;this.message='Cross the chequered line to start.';if(car)Object.assign(car,CIRCUIT.start,{speed:0});}
 enter(car,vehicle){this.active=true;this.vehicle=vehicle;this.townVehicle=vehicle;this.returnPose={x:car.x,y:car.y,a:car.a};this.resetRun(car);}
 leave(car){if(this.returnPose)Object.assign(car,this.returnPose,{speed:0});this.active=false;this.running=false;this.previous=null;}
 update(dt,car,inCar=true){
  if(!this.active)return null;this.limitNotice=Math.max(0,this.limitNotice-dt);
  const previous=this.previous||{x:car.x,y:car.y};this.previous={x:car.x,y:car.y};
  if(!inCar){if(this.running){this.valid=false;this.message='Lap invalid · stay on your vehicle.';}return null;}
  const priorTime=this.elapsed;if(this.running)this.elapsed+=dt;
  const off=allTyresOnGrass(car);this.offTime=off?this.offTime+dt:0;
  if(this.running&&off){this.valid=false;this.invalidReason='track-limits';this.message='Track limits · lap time invalid.';if(!this.wasAllOff)this.limitNotice=2.2;}this.wasAllOff=off;
  if(this.running&&this.elapsed>600){this.valid=false;this.message='Return to the line or restart from the pits.';}
  if(this.running){this.sampleClock+=dt;if(this.sampleClock>=.12&&this.samples.length<5000){this.sampleClock=0;this.samples.push([this.elapsed,car.x,car.y,car.a]);}}
  let result=null;
  for(let i=0;i<sectorGates.length;i++){
   const crossing=crossedGate(previous,car,sectorGates[i]);if(crossing===null)continue;
   if(i===0){
    const lineX=previous.x+(car.x-previous.x)*crossing,lineY=previous.y+(car.y-previous.y)*crossing;
    if(this.running){
     const seconds=priorTime+dt*crossing,valid=this.valid&&this.nextGate===0&&seconds>5;
     result={vehicle:this.vehicle,seconds,valid,sectors:[...this.sectors],samples:[...this.samples.filter(v=>v[0]<seconds),[seconds,lineX,lineY,car.a]].map(v=>v.map((n,j)=>+n.toFixed(j===0?3:2)))};
     this.lastLap={seconds,valid};this.message=valid?'Lap complete. Keep going for another.':'Lap not recorded · follow all six sectors.';
    }else this.message='Lap started · follow the mint sector gates.';
    this.running=true;this.elapsed=dt*(1-crossing);this.nextGate=1;this.valid=true;this.offTime=0;this.limitNotice=0;this.wasAllOff=false;this.invalidReason='';this.sectors=[];this.samples=[[0,lineX,lineY,car.a]];this.sampleClock=0;
   }else if(this.running){
    if(i===this.nextGate){this.sectors.push(priorTime+dt*crossing);this.nextGate=(i+1)%sectorGates.length;}
    else{this.valid=false;this.message='Lap invalid · sector missed.';}
   }
  }
  return result;
 }
}
