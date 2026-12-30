// The Nene Bridge: whole, not there, or there again more or less.
import {BRIDGE,bridgePoint,onBridge} from './east-plan.mjs?v=142';
export const BRIDGE_STATE={phase:'whole'};
// Between these the deck is gone. What was mended is one lane of planks.
export const GAP={from:168,to:896},PLANKS={from:330,to:716,left:-63,right:13};
// Every board, one by one, because each of them has a noise to make.
const mix=n=>{let h=Math.imul(n+41,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;return (h^h>>>13)>>>0;};
export const SLATS=[];for(let i=0,u=PLANKS.from-10;u<PLANKS.to+8;i++){const n=mix(i),w=19+n%7;SLATS.push({u,w,n,glass:i%9===6,note:.88+(n>>>9)%24/100});u+=w;}
export const DECK_AREA={left:7900,top:740,right:9240,bottom:1180};
export function deckBlocked(x,y,r){
 if(BRIDGE_STATE.phase==='whole'||x<7900||x>9240||y<740||y>1200)return false;const p=onBridge(x,y);if(Math.abs(p.across)>BRIDGE.half+30)return false;
 if(BRIDGE_STATE.phase==='gone')return p.along>GAP.from-r&&p.along<GAP.to+r;
 return p.along>PLANKS.from-r*.6&&p.along<PLANKS.to+r*.6&&p.across>PLANKS.right+4-r;
}
export const ISH=[{...bridgePoint(20,76),flip:false},{...bridgePoint(BRIDGE.length-10,-78),flip:true}];
export {bridgePoint,onBridge,BRIDGE};
