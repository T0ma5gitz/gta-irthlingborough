// Everything solid over the river, gathered from each place's own plan.
// Geometry only: collisions, lighting, snow, walkers and maps all read this.
import {eastOpen} from './act.mjs?v=112';
import {StaticGrid} from './frame-space.mjs?v=90';
import {squeezed} from './nooks.mjs?v=142';
import {POWER,POWER_BUILDINGS,POWER_SOLIDS,POWER_ROUNDS,POWER_FENCES,YARD_FENCES,POWER_NPCS,POWER_GAP,POWER_LANES} from './power-plan.mjs?v=122';
import {POD,PITS,POD_SOLIDS,POD_ROUNDS,POD_FENCES,STRIP_WALLS,BARRIERS,BANNERS,POD_LANES,POD_SWEPT,POD_NPCS,TURBINE,podBlocked,podSurface,podRacing} from './pod-plan.mjs?v=142';
import {PRISON,PRISON_BUILDINGS,PRISON_SOLIDS,PRISON_ROUNDS,PRISON_WALLS,CAGE_FENCES,PRISON_NPCS,PRISON_LANES,PRISON_SWEPT} from './prison-plan.mjs?v=118';
import {BROKEN,propRound,propBox} from './east-props.mjs?v=145';
import * as Y from './yards-plan.mjs?v=145';
export const PLACES=[
 {id:'power',name:'NENE POWER',area:POWER,pad:40,buildings:POWER_BUILDINGS,solids:POWER_SOLIDS,rounds:POWER_ROUNDS,fences:[...POWER_FENCES,...YARD_FENCES],gate:POWER.gate,npcs:POWER_NPCS,lanes:POWER_LANES},
 {id:'pod',name:'SANTA POD RACEWAY',area:POD,buildings:[PITS],solids:POD_SOLIDS,rounds:POD_ROUNDS,fences:[...POD_FENCES,...STRIP_WALLS,...BARRIERS,...BANNERS],blocked:podBlocked,surface:podSurface,racing:podRacing,npcs:POD_NPCS,lanes:POD_LANES,swept:POD_SWEPT,tint:'#8fa27b'},
 {id:'prison',name:'HMP NENE VIEW',area:PRISON,buildings:PRISON_BUILDINGS,solids:PRISON_SOLIDS,rounds:PRISON_ROUNDS,fences:[...PRISON_WALLS,...CAGE_FENCES],gate:PRISON.gate,npcs:PRISON_NPCS,lanes:PRISON_LANES,swept:PRISON_SWEPT,tint:'#a9a69d'},
 {id:'stop',name:'TRUCK STOP',area:Y.STOP,buildings:[Y.STOP_SHOP],solids:Y.STOP_SOLIDS,rounds:Y.STOP_ROUNDS,fences:Y.STOP_FENCES,npcs:Y.STOP_NPCS,lanes:Y.STOP_LANES,tint:'#8f969d'},
 {id:'scrap',name:'SCRAPYARD',area:Y.SCRAP,buildings:[...Y.TINS,Y.SCRAP_OFFICE],solids:Y.SCRAP_SOLIDS,rounds:Y.SCRAP_ROUNDS,fences:Y.SCRAP_FENCES,npcs:Y.SCRAP_NPCS,lanes:Y.SCRAP_LANES,swept:Y.SCRAP_SWEPT,tint:'#a3947f'},
 {id:'boat',name:'BOATYARD',area:Y.BOAT,buildings:[Y.BOAT_SHED,Y.BOAT_OFFICE],solids:Y.BOAT_SOLIDS,rounds:Y.BOAT_ROUNDS,fences:Y.BOAT_FENCES,npcs:Y.BOAT_NPCS,lanes:Y.BOAT_LANES,tint:'#b3ac9c'},
 {id:'trees',name:'TREE FARM',area:Y.FARMYARD,buildings:[Y.LODGE,Y.TREE_BARN],solids:Y.FARM_SOLIDS,rounds:Y.FARM_ROUNDS,fences:[...Y.FARM_RAILS,...Y.HEDGES],npcs:Y.FARM_NPCS,lanes:Y.FARM_LANES,tint:'#5f8a63'},
 {id:'turbine',area:{x:TURBINE.x-46,y:TURBINE.y-46,w:92,h:92},buildings:[],solids:[],rounds:[{x:TURBINE.x,y:TURBINE.y,rx:17,ry:13}],fences:[]}
];
export const GATES=Object.fromEntries(PLACES.filter(p=>p.gate).map(p=>[p.id,0]));
// Only the smallest brother fits through a gap in a fence.

export const EAST_BUILDINGS=eastOpen?PLACES.flatMap(p=>p.buildings):[];
export const EAST_NPCS=eastOpen?PLACES.flatMap(p=>p.npcs||[]):[];
export const EAST_LANES=eastOpen?PLACES.flatMap(p=>p.lanes||[]).map(l=>({...l,points:l.points.map(([x,y])=>({x,y}))})):[];
export const EAST_FENCES=PLACES.flatMap(p=>p.fences);
// Cars the places move about by themselves: circles, only while standing still.
export const MOVERS=new Set();
export const eastSurface=(x,y,e)=>{const p=PLACES.find(q=>q.surface&&inside(x,y,q.area,0));return p?p.surface(x,y,e):null;};
export const strolling=(x,y)=>{const p=PLACES.find(q=>inside(x,y,q.area,0));return p?!p.racing?.(x,y):null;};
const solids=PLACES.flatMap(p=>p.solids),loose=solids.map(s=>({s,key:propBox(s)?.key})).filter(q=>q.key),fixed=new Set(loose.map(q=>q.s)),grid=new StaticGrid(solids.filter(s=>!fixed.has(s)),s=>s);
// Lampposts, crates and the like: people go round them, cars go through them.
const rounds=new Map(PLACES.map(p=>[p,(p.rounds||[]).map(o=>({o,key:propRound(o)?.key||null}))]));
export const EAST_SOLIDS=solids;
const inside=(x,y,b,pad)=>x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad;
export const inPlace=(x,y,pad=0)=>PLACES.some(p=>inside(x,y,p.area,pad));
export const placeName=p=>PLACES.find(q=>inside(p.x,p.y,q.area,10))?.name||null;
const near=(x,y,s)=>{const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,t=Math.max(0,Math.min(1,((x-s.a.x)*dx+(y-s.a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s.a.x-dx*t,y-s.a.y-dy*t);};
export const gateShut=p=>{const g=p.gate,o=GATES[p.id]*g.half*2;return g.flat?{a:{x:g.x-g.half,y:g.y},b:{x:g.x+g.half-o,y:g.y}}:{a:{x:g.x,y:g.y-g.half},b:{x:g.x,y:g.y+g.half-o}};};
export function placesBlocked(x,y,r=10){
 const p=PLACES.find(q=>inside(x,y,q.area,60));if(!p)return false;
 if(grid.intersects(x-r,y-r,x+r,y+r))return true;
 for(const {o,key} of rounds.get(p))if((!key||r<19&&!BROKEN.has(key))&&((x-o.x)/(o.rx+r))**2+((y-o.y)/(o.ry+r))**2<1)return true;
 if(r<19)for(const {s,key} of loose)if(x+r>s.x&&x-r<s.x+s.w&&y+r>s.y&&y-r<s.y+s.h&&!BROKEN.has(key))return true;
 if(!squeezed(x,y,r))for(const s of p.fences)if(near(x,y,s)<r+4)return true;
 // A double gate parts in the middle.
 if(p.gate?.double){const g=p.gate,o=GATES[p.id]*g.half;if(o<g.half*.97&&[-1,1].some(s=>near(x,y,{a:{x:g.x+s*o,y:g.y},b:{x:g.x+s*g.half,y:g.y}})<r+6))return true;}
 else if(p.gate&&GATES[p.id]<.97&&near(x,y,gateShut(p))<r+6)return true;
 if(p.blocked?.(x,y,r))return true;
 for(const m of MOVERS)if(Math.hypot(x-m.x,y-m.y)<r+m.r)return true;
 return p.id==='power'&&!squeezed(x,y,r)&&Math.abs(y-POWER_GAP.y)<r+4&&Math.abs(x-POWER_GAP.x)<POWER_GAP.half;
}
