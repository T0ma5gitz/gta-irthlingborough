// Placement only: the existing pursuit controller takes over unchanged.
import {bodyShape} from './impact-physics.mjs?v=119';
import {bodyClear,sweepClear,distance} from './npc-driving.mjs?v=119';
import {lanePose,trafficRoad} from './traffic.mjs?v=120';
import {isLakes} from './borough-layout.mjs?v=118';
export function policeSpawnPose(g,candidates,start=0){
 const body={type:'police',police:true},separation=bodyShape(body).length*3,player=g.mapActor,others=[...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles].filter(c=>c.type!==g.impounded&&c.visible!==false);
 const clear=p=>distance(p,player)>480&&distance(p,player)<1300&&!isLakes(p.x,p.y)&&g.cops.every(c=>distance(c,p)>=separation)&&bodyClear(g,body,p,others)&&sweepClear(g,body,p,{x:p.x+Math.cos(p.a)*80,y:p.y+Math.sin(p.a)*80,a:p.a},others,16);
 for(let i=0;i<candidates.length;i++){
  const n=candidates[(start+i)%candidates.length],edges=n.links.filter(e=>e.road.surface==='road'&&!e.road.private).sort((a,b)=>distance(a.node,player)-distance(b.node,player));
  for(const edge of edges){const leg=trafficRoad(n,edge.node),centre={x:n.x,y:n.y,a:lanePose(leg,0).a};if(clear(centre))return centre;for(let along=0;along<leg.length;along+=separation){const p=lanePose(leg,along/leg.length);if(clear(p))return p;}}
 }
 // Defer this spawn instead of forcing a car into an invalid fallback pose.
 return null;
}
