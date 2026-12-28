import {roads,pointOnRoad} from './terrain.mjs?v=125';
import {inFarm} from './farm-plan.mjs?v=71';
import {NATURE} from './borough-layout.mjs?v=125';
import {bodyContact,bodyShape} from './impact-physics.mjs?v=126';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// A public-road candidate must clear the entire vehicle and a place to stand.
// Private farm/industrial/club paths are never recovery destinations.
// With `to`, it is brought to somebody instead: near enough to see, on the right
// side of the road, and not on top of anyone.
// Service roads he can drive straight out of again.
const near=(r,g)=>/^(raceway|truck-stop|east-prison|power-gate|tree-farm|scrapyard|boatyard)/.test(r.id)||/^works/.test(r.id)&&!g.story?.two?.sealed;
export function recoveryPose(g,body,to=null){
 const candidates=[];
 for(const road of roads.filter(r=>r.surface==='road'&&(!r.private||to&&near(r,g))))for(let d=35;d<road.length-25;d+=45){
  const p=pointOnRoad(road,d/road.length);
  for(const side of[-1,1])candidates.push({...p,x:p.x+Math.sin(p.a)*24*side,y:p.y-Math.cos(p.a)*24*side,roadId:road.id,side});
 }
 if(to)for(const p of candidates)if(p.side<0)p.a+=Math.PI;const from=to||body;candidates.sort((a,b)=>distance(a,from)-distance(b,from));
 const shape=bodyShape(body),others=[...g.vehicles,...g.bikes,...g.traffic,...g.cops].filter(b=>b!==body&&b.type!==g.impounded);
 for(const p of candidates){
  if(to&&(distance(p,to)<58+shape.length*.5||(g.peds||[]).some(q=>distance(p,q)<shape.length*.5+20)))continue;
  if(inFarm(p)||p.y>NATURE.top-100||g.worldBlocked(p.x,p.y,28))continue;
  const candidate={...body,...p,speed:0};let clear=true;
  for(const u of[-shape.length/2,0,shape.length/2])for(const v of[-shape.width/2,shape.width/2])if(g.worldBlocked(p.x+Math.cos(p.a)*u-Math.sin(p.a)*v,p.y+Math.sin(p.a)*u+Math.cos(p.a)*v,5))clear=false;
  if(!clear||others.some(b=>bodyContact(candidate,b,14)))continue;
  for(const sign of[1,-1]){
   const foot={x:p.x-Math.sin(p.a)*65*sign,y:p.y+Math.cos(p.a)*65*sign};
   if(!inFarm(foot)&&!g.worldBlocked(foot.x,foot.y,12)&&!others.some(b=>distance(b,foot)<55))return {...p,foot};
  }
 }
 return null;
}
