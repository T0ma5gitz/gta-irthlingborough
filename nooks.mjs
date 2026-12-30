// Ways in that only the smallest brother can manage. Each is a hole in a fence
// or a hedge that already stood there. Everyone else sees the hole and walks on.
import {ACT} from './act.mjs?v=112';
import {POWER_GAP} from './power-plan.mjs?v=122';
export const SQUEEZE={small:false};
// up: the fence runs up and down the map, so the way through runs across it.
export const NOOKS=ACT<2?[]:[
 {id:'power',name:'The gap in the power station fence',x:POWER_GAP.x,y:POWER_GAP.y,line:'I fit! Why do I always fit?'},
 {id:'maze',name:'The hole in the maze hedge',x:11282,y:6448,up:true,hedge:true,line:'That’s not cheating. That’s gardening.'},
 {id:'scrap',name:'The back way into the scrapyard',x:8960,y:5286,line:'Who puts a gate at the front and a hole at the back?'},
 {id:'works',name:'The bent mesh at Nene Works',x:5500,y:4700,up:true,line:'Good thing I skipped second breakfast.'},
 {id:'lakes',name:'The loose board by the lakes',x:4600,y:5740,board:true,line:'Short cut!'},
 {id:'transformers',name:'The hole by the transformers',x:9900,y:2470,line:'It says danger of death. It doesn’t say anything about me.',others:['No way I’m getting through that.','I’m not small enough for that.','I’m too big for that.','If only Isaac was here.','My head might fit. That’s about it.']}
];
const reach=11;
export function squeezed(x,y,r){
 if(!SQUEEZE.small||r>12)return false;
 return NOOKS.some(n=>Math.abs(n.up?y-n.y:x-n.x)<reach&&Math.abs(n.up?x-n.x:y-n.y)<34);
}
export const nookAt=p=>NOOKS.find(n=>Math.hypot(p.x-n.x,p.y-n.y)<15)||null;
export const cleanNooks=ids=>new Set((Array.isArray(ids)?ids:[]).filter(id=>NOOKS.some(n=>n.id===id)));
