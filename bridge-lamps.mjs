// Old iron lamps along the Nene Bridge parapets.
import {BLACKOUT} from './blackout.mjs?v=127';
import {BRIDGE_STATE,GAP,onBridge} from './bridge-state.mjs?v=144';
import {drawIshSigns} from './bridge-crew.mjs?v=144';
const lost=p=>{if(BRIDGE_STATE.phase==='whole')return false;const u=onBridge(p.x,p.y).along;return u>GAP.from-14&&u<GAP.to+14;};
import {BRIDGE_LAMPS} from './east-plan.mjs?v=144';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {box,line,dot,oval,about} from './east-kit.mjs?v=139';
export function drawBridgeLamps(c,g,a){
 const lit=g.clock.light.dark>.25&&!BLACKOUT.on;drawIshSigns(c,a);for(const p of BRIDGE_LAMPS){if(!about(p,a,20,90)||lost(p))continue;sceneryLayer(c,g.scenery,p,k=>lampPost(k,p,lit&&!k.bent?.off));}
}
function lampPost(c,p,lit){const {x,y}=p;oval(c,x+3,y+2,8,4,'#1f2a3140');box(c,x-5,y-8,10,10,'#2b343c',2);line(c,x,y-4,x,y-58,'#2b343c',4);line(c,x-1,y-4,x-1,y-58,'#59656e',1.3);line(c,x-9,y-54,x+9,y-54,'#2b343c',2.4);box(c,x-6,y-72,12,15,'#2b343c',2);box(c,x-4,y-70,8,11,lit?'#ffe9b8':'#c9d6d8',1);oval(c,x,y-73,9,3.4,'#2b343c');dot(c,x,y-77,2.2,'#2b343c');}
export function bridgeLampLights(n,g,a){for(const p of BRIDGE_LAMPS)if(about(p,a,240)&&!lost(p)&&g.scenery.lit(p)){n.point(p.x,p.y+(p.side>0?-26:26),175,'#ffd49a',.72);n.glow(p.x,p.y-64,40,'#ffd49a',.6);}}
