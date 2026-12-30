// Ten more of Dad's teabags, over the river. Act 2's own hunt, with its own
// count, so nobody's finished set from Act 1 is suddenly unfinished.
import {ACT} from './act.mjs?v=112';
import {RAFT} from './river-plan.mjs?v=142';
import {ON_ROOF} from './stunt-plan.mjs?v=142';
const at=(id,x,y,name,more={})=>Object.freeze({id,x,y,z:0,scene:'world',name,east:true,...more});
export const EAST_TEA=Object.freeze(ACT<2?[]:[
 // Easy: you more or less drive past them.
 at(21,10572,374,'By the truck stop sign'),
 at(22,9474,5742,'Outside the prison gates'),
 at(23,9996,3986,'Where the river lane meets the main road'),
 // Worth a wander.
 at(24,8928,4352,'Between two boats at the boatyard'),
 at(25,9112,5238,'Behind the scrap heaps'),
 at(26,11462,6592,'Lost in the tree farm maze'),
 // Nobody goes here by accident.
 at(27,10855,1566,'The far end of the drag strip'),
 at(28,RAFT.x,RAFT.y-3,'On the raft, a long way down the river',{by:'canoe'}),
 at(29,ON_ROOF.x,ON_ROOF.y,'On top of the flattened cars',{by:'jump'}),
 at(30,10068,2435,'Danger of death',{who:'isaac'})
]);
// Two of them cannot simply be walked up to.
export function reached(p,g){
 if(p.by==='jump')return !!g.family?.stunt?.over;
 if(p.by==='canoe'){
  const q=g.story?.two?.quest;if(q?.id!=='canoe'||q.phase!=='paddle')return false;const b=g.story.two.canoe,c=Math.cos(b.a),s=Math.sin(b.a),u=Math.max(-34,Math.min(34,(p.x-b.x)*c+(p.y-b.y)*s));
  return Math.hypot(p.x-b.x-c*u,p.y-b.y-s*u)<46;
 }
 return null;
}
