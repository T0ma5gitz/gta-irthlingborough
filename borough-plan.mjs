import {BUILDINGS as draft,CAMPUS,CROSS,HOME,BICYCLE_HOME,NATURE,PAVING,CANOPY,CAR_SPAWNS,LEWIS,ISAAC,POOKIE_POINT,FLOWER_POINT,OPEN_PLOTS} from './borough-layout.mjs?v=148';
import {roads,waters,inPoly} from './terrain.mjs?v=148';

// One settled plan feeds rendering, collisions, trees and map thumbnails.
// Include gardens, fences and roof shadows in spacing, not only solid walls.
export const overlap=(a,b,gap=0)=>a.x+a.w+gap>b.x&&a.x-gap<b.x+b.w&&a.y+a.h+gap>b.y&&a.y-gap<b.y+b.h;
export const expand=(a,n)=>({x:a.x-n,y:a.y-n,w:a.w+n*2,h:a.h+n*2});
export function segmentHitsRect(a,b,r){
 let lo=0,hi=1;const dx=b.x-a.x,dy=b.y-a.y;
 for(const [p,q] of [[-dx,a.x-r.x],[dx,r.x+r.w-a.x],[-dy,a.y-r.y],[dy,r.y+r.h-a.y]]){
  if(Math.abs(p)<1e-9){if(q<0)return false;continue;}
  const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return false;
 }return true;
}
const segments=roads.flatMap(road=>road.points.slice(1).map((b,i)=>({a:road.points[i],b,road})));
const cells=new Map();
for(const s of segments){const p=s.road.width/2+20;for(let x=Math.floor((Math.min(s.a.x,s.b.x)-p)/256);x<=Math.floor((Math.max(s.a.x,s.b.x)+p)/256);x++)for(let y=Math.floor((Math.min(s.a.y,s.b.y)-p)/256);y<=Math.floor((Math.max(s.a.y,s.b.y)+p)/256);y++){const k=x+','+y;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s);}}
function nearby(rect){const found=new Set();for(let x=Math.floor(rect.x/256);x<=Math.floor((rect.x+rect.w)/256);x++)for(let y=Math.floor(rect.y/256);y<=Math.floor((rect.y+rect.h)/256);y++)for(const s of cells.get(x+','+y)||[])found.add(s);return found;}
export function roadConflicts(rect,gap=0){const hits=new Set();for(const s of nearby(expand(rect,gap))){const margin=s.road.width/2+(s.road.surface==='dirt'?6:17)+gap;if(segmentHitsRect(s.a,s.b,expand(rect,margin)))hits.add(s.road.id);}return [...hits];}
export function waterConflicts(rect,gap=0){const r=expand(rect,gap),corners=[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}];return waters.some(poly=>corners.some(p=>inPoly(p.x,p.y,poly))||poly.some((b,i)=>segmentHitsRect(poly[(i+poly.length-1)%poly.length],b,r)));}
export function parcelFor(b){if(['home','grandma','house'].includes(b.type))return {x:b.x-24,y:b.y-26,w:b.w+48,h:b.h+102};if(b.type==='church')return {x:b.x-91,y:b.y-57,w:b.w+115,h:b.h+75};return {x:b.x-5,y:b.y-5,w:b.w+28,h:b.h+37};}
export {PAVING};
export const bounds=p=>p.points?{x:Math.min(...p.points.map(p=>p.x)),y:Math.min(...p.points.map(p=>p.y)),w:Math.max(...p.points.map(p=>p.x))-Math.min(...p.points.map(p=>p.x)),h:Math.max(...p.points.map(p=>p.y))-Math.min(...p.points.map(p=>p.y))}:p;
const adjustments={schoolWing:{y:570,w:220,h:160},bakery:{x:3905,w:275},garage:{x:3905},barber:{y:1395},library:{y:1375,h:205},pub:{y:1375,h:205},chippy:{y:1850,w:220,h:185}};
export const BUILDINGS=draft.filter(b=>b.type!=='house').map(b=>({...b,...adjustments[b.id]}));
const reserved=[{x:1415,y:4290,w:190,h:170},{x:1440,y:4325,w:140,h:180},...OPEN_PLOTS,...PAVING.map(bounds),expand(CANOPY,45),...Object.values(CAR_SPAWNS).map(p=>({x:p.x-70,y:p.y-90,w:140,h:180})),...[LEWIS,ISAAC,POOKIE_POINT,FLOWER_POINT,BICYCLE_HOME,{x:3000,y:2370},{x:1880,y:5050},{x:4020,y:2080},{x:3360,y:3030},{x:3180,y:1080},{x:2200,y:2090},{x:3580,y:3010}].map(p=>({x:p.x-60,y:p.y-60,w:120,h:120})),expand(CAMPUS,60),{x:CROSS.x-250,y:CROSS.y-250,w:500,h:500}];
export const PLACEMENT_MOVES=[];
for(const original of draft.filter(b=>b.type==='house')){
 const b={...original},fits=(x,y)=>{const p=parcelFor({...b,x,y});return p.x>150&&p.x+p.w<7850&&p.y>150&&p.y+p.h<NATURE.top-120&&!roadConflicts(p,14).length&&!waterConflicts(p,20)&&!reserved.some(r=>overlap(p,r,24))&&!BUILDINGS.some(a=>overlap(p,parcelFor(a),30));};
 if(!fits(b.x,b.y)){
  let candidate=null;for(let radius=70;radius<=1260&&!candidate;radius+=70){const options=[];for(let i=0;i<32;i++){const a=i*Math.PI/16,x=Math.round(original.x+Math.cos(a)*radius),y=Math.round(original.y+Math.sin(a)*radius);if(fits(x,y))options.push({x,y});}candidate=options[0];}
  if(!candidate)throw new Error('No clear parcel for '+b.id);Object.assign(b,candidate);PLACEMENT_MOVES.push({id:b.id,from:{x:original.x,y:original.y},to:candidate});
 }
 BUILDINGS.push(b);
}
export const BIKE_HOME=BICYCLE_HOME;
