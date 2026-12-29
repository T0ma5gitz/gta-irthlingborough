// The Nene Bridge: whole, not there, or there again more or less.
import {BRIDGE,bridgePoint,onBridge} from './east-plan.mjs?v=125';
export const BRIDGE_STATE={phase:'whole'};
// Between these the deck is gone. What was mended is one lane of planks.
export const GAP={from:168,to:896},PLANKS={from:330,to:716,left:-63,right:13};
export const DECK_AREA={left:7900,top:740,right:9240,bottom:1180};
export function deckBlocked(x,y,r){
 if(BRIDGE_STATE.phase==='whole'||x<7900||x>9240||y<740||y>1200)return false;const p=onBridge(x,y);if(Math.abs(p.across)>BRIDGE.half+30)return false;
 if(BRIDGE_STATE.phase==='gone')return p.along>GAP.from-r&&p.along<GAP.to+r;
 return p.along>PLANKS.from-r*.6&&p.along<PLANKS.to+r*.6&&p.across>PLANKS.right+4-r;
}
export const ISH=[{...bridgePoint(20,76),flip:false},{...bridgePoint(BRIDGE.length-10,-78),flip:true}];
export {bridgePoint,onBridge,BRIDGE};
