// Everything a canoe needs to know about the River Nene.
import {riverAt} from './east-plan.mjs?v=142';
import {JETTY,NARROWBOATS} from './yards-plan.mjs?v=141';
export const CANOE={l:86,w:25},PI=Math.PI;
// Tied to the upstream side of the jetty, pointing at whatever is up there.
export const MOORING={x:8390,y:3978,a:-PI/2};
// A line of buoys either end. Nobody paddles under a bridge that is being mended.
export const BOOMS=[{y:1232,text:'NO BOATS',sub:'BRIDGE WORKS. AGAIN.'},{y:7040,text:'NO BOATS',sub:'WEIR AHEAD. PROBABLY.'}];
// Where the river opens out, just short of the bridge.
export const LAIR={edge:1530,x:8500,y:1452};
export const midRiver=y=>{const r=riverAt(y);return (r.left+r.right)/2;};
const boats=NARROWBOATS.map(b=>({x:b.x,y:b.y,c:Math.cos(b.a),s:Math.sin(b.a),l:b.l/2,w:17}));
// Big enough to get out on. Moored a very long way downstream, for no reason anybody has written down.
export const RAFT={x:Math.round(midRiver(6690)),y:6690,w:98,h:78};
const decks=[JETTY.deck,JETTY.head,{x:RAFT.x-RAFT.w/2,y:RAFT.y-RAFT.h/2,w:RAFT.w,h:RAFT.h}];
// Push a round thing back out of whatever it is touching. {x,y} of the shove, or null.
export function shore(x,y,r=11){
 let dx=0,dy=0;const b=riverAt(y);if(x-r<b.left+5)dx+=b.left+5-(x-r);else if(x+r>b.right-5)dx-=x+r-(b.right-5);
 if(y-r<BOOMS[0].y+10)dy+=BOOMS[0].y+10-(y-r);if(y+r>BOOMS[1].y-10)dy-=y+r-(BOOMS[1].y-10);
 for(const d of decks){const qx=Math.max(d.x,Math.min(d.x+d.w,x)),qy=Math.max(d.y,Math.min(d.y+d.h,y)),ex=x-qx,ey=y-qy,n=Math.hypot(ex,ey);if(n>=r)continue;if(n>.01){dx+=ex/n*(r-n);dy+=ey/n*(r-n);}else dx+=r;}
 for(const d of boats){const ex=x-d.x,ey=y-d.y,u=ex*d.c+ey*d.s,v=-ex*d.s+ey*d.c,qu=Math.max(-d.l,Math.min(d.l,u)),qv=Math.max(-d.w,Math.min(d.w,v)),n=Math.hypot(u-qu,v-qv);if(n>=r)continue;const k=n>.01?(r-n)/n:0,pu=n>.01?(u-qu)*k:0,pv=n>.01?(v-qv)*k:r;dx+=pu*d.c-pv*d.s;dy+=pu*d.s+pv*d.c;}
 return dx||dy?{x:dx,y:dy}:null;
}
