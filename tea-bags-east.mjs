// Ten more of Dad's teabags, over the river. Act 2's own hunt, with its own
// count, so nobody's finished set from Act 1 is suddenly unfinished.
import {ACT} from './act.mjs?v=112';
import {RAFT} from './river-plan.mjs?v=145';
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
 at(28,RAFT.x,RAFT.y,'On the raft, a long way down the river',{raft:true}),
 at(29,ON_ROOF.x,ON_ROOF.y,'On top of the flattened cars',{by:'jump'}),
 at(30,10068,2435,'Danger of death',{who:'isaac'})
]);
// One of them cannot simply be walked up to.
export function reached(p,g){
 if(p.by==='jump')return !!g.family?.stunt?.over;
 return null;
}
// Some of them are worth a word.
export function picked(p,g){
 if(p.who==='isaac'&&g.family?.active==='isaac'){const said=g.speech.active;if(said)said.remaining=Math.min(said.remaining,.7);g.speech.enqueue({speaker:'Charlie',text:'Hehe'});}
}
