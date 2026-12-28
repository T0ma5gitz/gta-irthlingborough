import {route,roadPoint} from './terrain.mjs?v=112';
import {CROSS} from './borough-layout.mjs?v=112';
import {REPAIR_TRANSPORTER} from './familiar-car.mjs?v=114';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cache=new Map();
function measured(points){let d=0;return points.filter((p,i)=>!i||distance(p,points[i-1])>.01).map((p,i,a)=>{if(i)d+=distance(p,a[i-1]);return {...p,d};});}
function at(path,along){along=clamp(along,0,path.at(-1).d);let lo=1,hi=path.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(path[mid].d<along)lo=mid+1;else hi=mid;}const a=path[lo-1],b=path[lo],f=clamp((along-a.d)/(b.d-a.d||1),0,1);return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};}
function lane(points){return points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],heading=Math.atan2(b.y-a.y,b.x-a.x);return {x:p.x+Math.sin(heading)*24,y:p.y-Math.cos(heading)*24};});}
export function transporterPath(origin=null){
 const key=origin?origin.x+','+origin.y:'ward-autos';if(cache.has(key))return cache.get(key);
 const start=origin||{x:3800,y:2700},road=lane(route(roadPoint(start),{x:1250,y:3500}));
 let points=origin?[origin,...road.slice(1)]:[{x:REPAIR_TRANSPORTER.x,y:REPAIR_TRANSPORTER.y},{x:REPAIR_TRANSPORTER.x,y:2785},...road];
 points.push({x:1190,y:3500});
 // Corner cutting produces a continuous broad curve instead of steering at
 // each graph sample. It may use the road shoulder, as a long truck needs to.
 for(let pass=0;pass<3;pass++){const rounded=[points[0]];for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];rounded.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}rounded.push(points.at(-1));points=rounded;}
 const curve=measured(points),samples=[];for(let d=0;d<curve.at(-1).d;d+=8)samples.push(at(curve,d));samples.push(curve.at(-1));const result=measured(samples);cache.set(key,result);return result;
}
export function truckPose(along,origin=null){const path=transporterPath(origin),p=at(path,along),a=at(path,Math.max(0,along-60)),b=at(path,along+60);return {...p,a:Math.atan2(b.y-a.y,b.x-a.x)};}
// Only used to preserve an already-running v54 tail: continue directly from
 // its actual old position instead of jumping the truck or losing the save.
export function legacyTruckPose(along){const key='legacy';let path=cache.get(key);if(!path){const stops=[{x:3800,y:2700},{x:CROSS.x,y:CROSS.y+150},{x:3100,y:1250},{x:2480,y:2250},{x:2570,y:3070},{x:1250,y:3500}],centres=[];for(let i=1;i<stops.length;i++)centres.push(...route(stops[i-1],stops[i]).slice(i===1?0:1));path=measured([{x:REPAIR_TRANSPORTER.x,y:REPAIR_TRANSPORTER.y},{x:REPAIR_TRANSPORTER.x,y:2785},...lane(centres),{x:1190,y:3500}]);cache.set(key,path);}return at(path,along);}
