import {bodyShape} from './impact-physics.mjs?v=128';
import {connection} from './terrain.mjs?v=128';
const registries=new WeakMap();
// Cars already going round the Cross keep going, so the roundabout can empty.
// Story missions keep the original queueing.
const circulating=(g,c)=>!g.story?.active&&!!c.from?.links&&!!connection(c.from,c.to)?.road.id.startsWith('cross-ring');
// A short lease lets one vehicle finish a junction before the next enters.
export function junctionPermission(g,c,dt){
 let registry=registries.get(g);if(!registry){registry={leases:new Map(),frame:null,time:0};registries.set(g,registry);}
 const frame=g.npcFrame??g.time;if(frame!==registry.frame){registry.frame=frame;registry.time+=dt;}
 const node=c.to;if(!node?.links||node.links.length<3||circulating(g,c))return true;
 const distance=Math.hypot(c.x-node.x,c.y-node.y);if(distance>185)return true;
 let lease=registry.leases.get(node.index);
 if(lease){const owner=lease.owner,clear=!g.traffic.includes(owner)||Math.hypot(owner.x-node.x,owner.y-node.y)>190||registry.time>lease.until;if(clear){registry.leases.delete(node.index);lease=null;}}
 if(!lease){const inside=g.traffic.filter(o=>Math.hypot(o.x-node.x,o.y-node.y)<78+bodyShape(o).length/2&&o!==c).sort((a,b)=>(b.roadSpeed||0)-(a.roadSpeed||0))[0];lease={owner:inside||c,until:registry.time+9};registry.leases.set(node.index,lease);}
 return lease.owner===c||distance<80;
}
