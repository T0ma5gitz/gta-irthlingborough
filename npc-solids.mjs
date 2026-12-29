// The existing visible world geometry, indexed for rare NPC contact recovery.
// This is a navigation view of the colliders, never a second physics solver.
import {BUILDINGS} from './borough-plan.mjs?v=141';
import {houseParts} from './house-art.mjs?v=112';
import {OUTSKIRT_BUILDINGS,CONTAINERS,WORKS_FENCES,COURT_FENCES,PADDOCK_FENCES,TYRE_ISLANDS} from './outskirts-plan.mjs?v=122';
import {FARM_FENCES,FARM_CLUTTER,VAULT_CRATE,FARM_GATE} from './farm-plan.mjs?v=71';
import {SIZE,POLICE_YARD,CAMPUS,NATURE,CROSS} from './borough-layout.mjs?v=141';
import {TRACK_KIOSK,TRACK_BARRIER} from './track-access.mjs?v=141';
import {WORLD_WEST} from './world-bounds.mjs?v=71';
import {STING_TREES} from './sting-plan.mjs?v=71';
import {EAST_SOLIDS,EAST_FENCES} from './east-places.mjs?v=141';
const rect=q=>({x:q.x+q.w/2,y:q.y+q.h/2,a:0,navLength:q.w,navWidth:q.h});
const fence=s=>({x:(s.a.x+s.b.x)/2,y:(s.a.y+s.b.y)/2,a:Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x),navLength:Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),navWidth:6});
export const navigationFences=[...WORKS_FENCES,...COURT_FENCES,...PADDOCK_FENCES,...FARM_FENCES];
const bodies=[...BUILDINGS.flatMap(houseParts),...OUTSKIRT_BUILDINGS,...CONTAINERS,...FARM_CLUTTER,VAULT_CRATE,...EAST_SOLIDS,POLICE_YARD.kiosk,TRACK_KIOSK,CAMPUS,
 {x:WORLD_WEST-100,y:0,w:100,h:7200},{x:SIZE.width-25,y:0,w:100,h:7200},{x:WORLD_WEST,y:-75,w:SIZE.width+100,h:100},{x:WORLD_WEST,y:7175,w:SIZE.width+100,h:100},
 {x:WORLD_WEST,y:NATURE.top-20,w:NATURE.entrance.x-20-WORLD_WEST,h:40},{x:NATURE.entrance.x+20,y:NATURE.top-20,w:NATURE.fenceEnd-NATURE.entrance.x-20,h:40}
].map(rect).concat([...WORKS_FENCES,...COURT_FENCES,...PADDOCK_FENCES,...FARM_FENCES,...EAST_FENCES].map(fence));
const index=new Map();for(const b of bodies){const radius=Math.hypot(b.navLength,b.navWidth)/2;for(let x=Math.floor((b.x-radius)/256);x<=Math.floor((b.x+radius)/256);x++)for(let y=Math.floor((b.y-radius)/256);y<=Math.floor((b.y+radius)/256);y++){const k=x+','+y;if(!index.has(k))index.set(k,[]);index.get(k).push(b);}}
export function nearbySolids(g,p,r){
 const found=new Set();for(let x=Math.floor((p.x-r)/256);x<=Math.floor((p.x+r)/256);x++)for(let y=Math.floor((p.y-r)/256);y<=Math.floor((p.y+r)/256);y++)for(const b of index.get(x+','+y)||[])found.add(b);
 if(g.track&&!g.track.raised)found.add(rect(TRACK_BARRIER));
 const t=g.story?.transporter;if(t)found.add({x:t.x,y:t.y,a:t.angle||0,navLength:g.story.third?154:t.w,navWidth:g.story.third?54:t.h});
 const trail=g.story?.trail;if(trail&&!trail.state.gatesBroken&&trail.state.gateOpen<.96)found.add({x:FARM_GATE.x,y:FARM_GATE.y,a:Math.PI/2,navLength:FARM_GATE.width,navWidth:14});
 return [...found];
}
export const solidCircles=[{...CROSS,r:54},...TYRE_ISLANDS,{x:3415,y:2070,r:35},...STING_TREES.map(t=>({x:t.x,y:t.y,r:7}))];
