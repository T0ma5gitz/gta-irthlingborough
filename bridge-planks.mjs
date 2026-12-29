// Dub-dub. Every wheel that rolls off one board of the patched bridge and on
// to the next makes a noise about it: front axle, back axle, and the sleigh's.
import {BRIDGE_STATE,PLANKS,SLATS,DECK_AREA,onBridge} from './bridge-state.mjs?v=141';
import {bodyShape} from './impact-physics.mjs?v=141';
const last=new WeakMap(),HEAR=900;
// Which board this is, or -1 for the road at either end.
export function slatAt(along){
 if(along<SLATS[0].u||along>=SLATS.at(-1).u+SLATS.at(-1).w)return -1;
 let a=0,b=SLATS.length-1;while(a<b){const m=(a+b+1)>>1;if(SLATS[m].u<=along)a=m;else b=m-1;}return a;
}
const near=v=>v.x>DECK_AREA.left&&v.x<DECK_AREA.right&&v.y>DECK_AREA.top&&v.y<DECK_AREA.bottom;
// Bicycles are light, lorries are not.
const weight=v=>v.cyclist||v.type==='bike'?.42:v.cab||v.trailer&&v.trailer.model!=='sleigh'||v.model==='trailer'?1.3:v.model==='sleigh'?.7:1;
export function stepPlanks(g,riders,play){
 if(BRIDGE_STATE.phase!=='patched'||g.interior||g.circuit?.active)return 0;const me=g.mapActor||g.actor;if(!near(me)&&Math.hypot(me.x-8540,me.y-950)>HEAR+300)return 0;
 const all=new Set([...g.traffic,...g.vehicles,...g.bikes,...g.cops,...g.missionVehicles,...(g.access?.cars||[]),...riders]);let hits=[];
 for(const v of [...all])if(v.trailer)all.add(v.trailer);
 for(const v of all){
  if(v.visible===false||v.alpha===0||v.crushed||!near(v)){last.delete(v);continue;}
  const L=v.cyclist||v.type==='bike'?44:(bodyShape(v)?.length||80)*.62,own=v===g.actor&&g.riding||v.cab&&v.cab===g.actor,was=last.get(v),now=[];
  for(const [i,k] of [L/2,-L/2].entries()){
   const p=onBridge(v.x+Math.cos(v.a)*k,v.y+Math.sin(v.a)*k),n=p.across>PLANKS.left-14&&p.across<PLANKS.right+14?slatAt(p.along):-1;now.push(n);
   if(was&&n>=0&&n!==was[i]&&Math.abs(n-was[i])<9||was&&n>=0&&was[i]<0)hits.push({v,n,i,level:weight(v)*(own?1:.62*Math.max(0,1-Math.hypot(v.x-me.x,v.y-me.y)/HEAR))});
  }
  last.set(v,now);
 }
 // More than a few at once is only a rumble.
 hits=hits.filter(h=>h.level>.05).sort((a,b)=>b.level-a.level).slice(0,4);
 for(const h of hits)play('plankDub',{level:h.level*(h.i?.86:1),rate:SLATS[h.n].note*(h.i?.93:1)*(h.v.cyclist||h.v.type==='bike'?1.28:1)});
 return hits.length;
}
