// Patch 8: the authorised farm boundary follows the existing farm parcels,
// stepping west before the two residential properties on the eastern side.
export const FARM_BOUNDARY=[{x:115,y:2980},{x:1570,y:2980},{x:1570,y:4600},{x:1338,y:4600},{x:1338,y:5610},{x:115,y:5610}];
export const FARM_GATE={x:1570,y:3280,width:240};
export const FARM_OFFICE_DOOR={x:300,y:3795};
export const VAULT_CRATE={x:63,y:5470,w:42,h:42,start:{x:80,y:5525},end:{x:168,y:5492}};
export const FARM_FENCES=FARM_BOUNDARY.flatMap((a,i)=>{const b=FARM_BOUNDARY[(i+1)%FARM_BOUNDARY.length];return i===1?[{a,b:{x:1570,y:3160}},{a:{x:1570,y:3400},b}]:[{a,b}];});
// Soil, leaves and shadows all fit the existing field textures, clear of paths.
export const CROP_PATCHES=[
 ...[{x:195,y:5440},{x:200,y:5160},{x:200,y:5020},{x:520,y:4930},{x:800,y:4930},{x:1080,y:4930},{x:800,y:5160},{x:1080,y:5160},{x:1000,y:5400},{x:1180,y:5400},
 {x:195,y:4390},{x:300,y:4200},{x:195,y:4040},{x:193,y:3860},{x:205,y:3530},{x:390,y:3530},{x:1000,y:3090},{x:1270,y:3090}].map(p=>({...p,w:90,h:90})),
 ...[3700,3970,4300].map(y=>({x:1404,y,w:78,h:78}))
];
export const FARM_CLUTTER=[{kind:'crates',x:560,y:5050,w:62,h:42},{kind:'barrels',x:730,y:5250,w:55,h:30},{kind:'tractor',x:1030,y:3635,w:95,h:50},{kind:'crates',x:760,y:3730,w:52,h:43},{kind:'barrels',x:570,y:4450,w:52,h:30},...Array.from({length:3},(_,i)=>({kind:'covered-car',x:410+i*140,y:5420,w:90,h:56}))];
export function inFarm(p){let hit=false;for(let i=0,j=FARM_BOUNDARY.length-1;i<FARM_BOUNDARY.length;j=i++){const a=FARM_BOUNDARY[i],b=FARM_BOUNDARY[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;}
export const inCrop=p=>CROP_PATCHES.some(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h);
const segmentDistance=(x,y,s)=>{const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,t=Math.max(0,Math.min(1,((x-s.a.x)*dx+(y-s.a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s.a.x-dx*t,y-s.a.y-dy*t);};
export function farmStaticBlocked(x,y,r=10){if(FARM_FENCES.some(s=>segmentDistance(x,y,s)<r+4))return true;return [...FARM_CLUTTER,VAULT_CRATE].some(q=>x+r>q.x&&x-r<q.x+q.w&&y+r>q.y&&y-r<q.y+q.h);}
export function gateBlocked(x,y,r,open=0,broken=false){return !broken&&open<.96&&Math.abs(x-FARM_GATE.x)<r+7&&Math.abs(y-FARM_GATE.y)<FARM_GATE.width/2+r;}
export const GUARD_ROUTES=[[{x:170,y:5550},{x:350,y:5550}],[{x:400,y:4700},{x:400,y:4470}],[{x:300,y:3840},{x:300,y:3920}]];
export const ENCOUNTER_GUARDS=[{x:190,y:4160},{x:350,y:4135},{x:475,y:4170}];
export const CONE={range:340,halfAngle:.62};
export function detects(guard,p){if(!inFarm(p))return false;const dx=p.x-guard.x,dy=p.y-guard.y,d=Math.hypot(dx,dy);return d<CONE.range&&Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-guard.a),Math.cos(Math.atan2(dy,dx)-guard.a)))<CONE.halfAngle;}
