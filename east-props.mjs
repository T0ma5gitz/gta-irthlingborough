// Everything loose over the river that a car ought to be able to knock down:
// the lampposts and floodlights, the signs, and whatever people have left about.
// People still walk round them. Cars do not.
import {POWER_FLOODS} from './power-plan.mjs?v=122';
import {FLOODS,FLAGPOLES,BINS,TABLES} from './pod-plan.mjs?v=125';
import {PRISON_FLOODS,CRATES,CARTS,BENCHES,VISITOR_BAYS} from './prison-plan.mjs?v=118';
import {STOP_FLOODS,SCRAP_FLOODS,BOAT_FLOODS,SCRAP} from './yards-plan.mjs?v=112';
export const FARM_POLES=[[11160,5930],[11396,5922],[11640,5936],[11826,6012],[11738,6158],[11528,6162]].map(([x,y])=>({x,y}));
const board=(x,y,w,h)=>({x,y,w,h});
export const EAST_SIGNS={prison:board(9738,5772,214,58),power:board(10170,1770,150,58),danger:board(9892,2268,196,44),pod:board(10316,5030,214,62),scrap:board(SCRAP.x+SCRAP.w-12,4562,190,56),ferry:board(8578,4270,142,50),boat:board(8890,3874,150,46),farm:board(10824,5974,176,52)};
const lamp=(p,h=112)=>({key:p,kind:'lamp',x:p.x,y:p.y,h:p.h||h,r:6});
// `ground` things are painted into the cached ground, so that is redrawn when they go.
export const EAST_PROPS=[
 ...[POWER_FLOODS,FLOODS,PRISON_FLOODS,STOP_FLOODS,SCRAP_FLOODS,BOAT_FLOODS].flat().map(p=>lamp(p)),
 ...FLAGPOLES.map(p=>({key:p,kind:'sign',x:p.x,y:p.y,h:90,r:6})),...FARM_POLES.map(p=>({key:p,kind:'sign',x:p.x,y:p.y,h:78,r:5})),
 ...Object.values(EAST_SIGNS).map(p=>({key:p,kind:'sign',x:p.x+p.w/2,y:p.y+p.h+26,h:p.h+26,r:8,span:p.w-24})),
 ...VISITOR_BAYS.map(b=>({key:b,kind:'sign',x:b.x-9,y:b.y+b.h/2+9,h:36,r:5})),
 ...BINS.map(p=>({key:p,kind:'sign',x:p.x,y:p.y,h:20,r:9,ground:true})),
 ...[TABLES,BENCHES].flat().map(p=>({key:p,kind:'wood',x:p.x+p.w/2,y:p.y+p.h/2,h:14,r:Math.min(12,p.h/2),span:p.w-14,ground:true})),
 ...CRATES.map(p=>({key:p,kind:'crate',x:p.x,y:p.y-(p.top?16:6),h:40,r:19,ground:true})),...CARTS.map(p=>({key:p,kind:'crate',x:p.x,y:p.y,h:30,r:16,ground:true}))
];
const known=new Map(EAST_PROPS.map(p=>[p.key,p])),paints=new Map();
export const propOf=key=>known.get(key);
// How a thing painted into the ground is drawn once it is flying through the air.
export const paintProp=(keys,fn)=>{for(const k of keys)paints.set(k,fn);};
export const propPaint=key=>paints.has(key)?c=>paints.get(key)(c,key):null;
export const BROKEN=new Set();
export const stale=[];
const freshen=p=>{if(p?.ground)stale.push({left:p.x-90,right:p.x+90,top:p.y-90,bottom:p.y+70});};
export function setBroken(key,yes){const p=known.get(key);if(!p||BROKEN.has(key)===yes)return;if(yes)BROKEN.add(key);else BROKEN.delete(key);freshen(p);}
export function mendAll(){for(const key of [...BROKEN])setBroken(key,false);}
// Matching a solid from the plans back to the thing it belongs to.
const at=(x,y)=>Math.round(x*2)+','+Math.round(y*2),where=new Map(EAST_PROPS.map(p=>[at(p.key.x,p.key.y),p]));
export const propRound=o=>where.get(at(o.x,o.y))||null;
export const propBox=s=>known.get(s)||where.get(at(s.x+20,s.y+14))||where.get(at(s.x+20,s.y+32))||where.get(at(s.x+20,s.y+42))||null;
