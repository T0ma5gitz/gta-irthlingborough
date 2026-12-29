// Painting for the land east of the Nene: river, bridge, fields and wires.
// Ground art is baked into terrain tiles; anything with height is drawn in the
// foreground pass so cars and people pass beneath it.
import {BRIDGE_STATE,GAP,PLANKS} from './bridge-state.mjs?v=128';
import {eastOpen} from './act.mjs?v=112';
import {tone,winter} from './season.mjs?v=112';
import {signText} from './text-legibility.mjs?v=71';
import {sceneGround,sceneStructures,sceneForeground,sceneBare,sceneSnow,sceneMap} from './east-scenes.mjs?v=130';
import {RIVER,WEST_BANK,EAST_BANK,RIVERSIDE,WORLD_EAST,riverAt,isRiver,BRIDGE,bridgePoint,BRIDGE_LAMPS,CLOSURE,EAST_WOODS,EAST_FIELDS,PYLONS} from './east-plan.mjs?v=128';
const TAU=Math.PI*2,clamp=n=>n<0?0:n>1?1:n;
export const box=(c,x,y,w,h,fill,r=2)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
export const line=(c,ax,ay,bx,by,colour,width=2)=>{c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();};
export const dot=(c,x,y,r,colour)=>{c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
export const oval=(c,x,y,rx,ry,colour,a=0)=>{c.fillStyle=colour;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();};
export const hash=(i,j)=>{let n=Math.imul(i|0,73856093)^Math.imul(j|0,19349663);n=Math.imul(n^n>>>13,1274126177);return (n^n>>>16)>>>0;};
export const seen=(b,a,pad=0)=>b.x+b.w+pad>a.left&&b.x-pad<a.right&&b.y+b.h+pad>a.top&&b.y-pad<a.bottom;
const trace=(c,p)=>{c.moveTo(p[0].x,p[0].y);for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y);};
// Everything on the deck is drawn lying along the x axis, then turned.
function deck(c,paint){c.save();c.translate(BRIDGE.a.x,BRIDGE.a.y);c.rotate(BRIDGE.angle);paint(c);c.restore();}
const deckArea={x:7920,y:760,w:1260,h:380};

// ---- Water --------------------------------------------------------------------
// Reeds and stones along both banks, sampled once.
const margins=[];
for(const [side,bank] of [[-1,WEST_BANK],[1,EAST_BANK]])for(let i=1;i<bank.length;i++){
 const p=bank[i-1],q=bank[i],n=hash(p.x*3,p.y*7+side);if(p.y<-40||p.y>7260||n%5===0||p.y>820&&p.y<1090)continue;
 margins.push({x:p.x+(q.x-p.x)*(n%97/97),y:p.y+(q.y-p.y)*(n%97/97),n,side,angle:Math.atan2(q.y-p.y,q.x-p.x)});
}
const ink=winter?{edge:'#7f8b76',lip:'#d3d2c4',near:'#8fb3bd',mid:'#6b97a8',deep:'#4f7b92',light:'#d9ecf0',dark:'#3c637a',reeds:['#8c7a5a','#a8956c','#c7b88f'],head:'#6f5140',stone:'#939a96'}
 :{edge:'#649355',lip:'#e2d29b',near:'#77c7ba',mid:'#4eacb7',deep:'#34849b',light:'#c8f3dd',dark:'#246f91',reeds:['#346c52','#659743','#a9c649'],head:'#905331',stone:'#919b81'};
// The river is kept in two halves either side of the bridge; with the deck gone it is one again.
const under=()=>{const l=[],r=[];for(let y=700;y<=1240;y+=12){const q=riverAt(y);l.push({x:q.left,y});r.push({x:q.right,y});}return [...l,...r.reverse()];};
function water(c,a,bare=false){
 if(a.right<RIVERSIDE-40||a.left>9480)return;
 for(const p of RIVER){c.beginPath();trace(c,p);c.closePath();c.lineJoin='round';c.strokeStyle=ink.edge;c.lineWidth=24;c.stroke();c.strokeStyle=ink.lip;c.lineWidth=12;c.stroke();}
 c.save();c.beginPath();if(bare)trace(c,under());else for(const p of RIVER){trace(c,p);c.closePath();}c.closePath();c.fillStyle=ink.near;c.fill();c.clip();
 // Deeper and darker towards the middle of the channel.
 const top=Math.max(-190,a.top-20),bottom=Math.min(7390,a.bottom+20);
 for(let k=0;k<14;k++){
  const inset=.04+k*.031;c.globalAlpha=k<7?.17:.12;c.fillStyle=k<7?ink.mid:ink.deep;c.beginPath();const right=[];
  for(let y=top;y<=bottom+16;y+=16){const r=riverAt(y),w=r.right-r.left,s=Math.sin(y*.006+k*.35)*w*.03;c.lineTo(r.left+w*inset+s,y);right.push([r.right-w*inset+s,y]);}
  for(const [x,y] of right.reverse())c.lineTo(x,y);c.fill();
 }
 c.globalAlpha=1;
 // Long threads of current, always running south.
 c.lineCap='round';
 for(let j=Math.floor((top-80)/34);j<=bottom/34;j++)for(let i=0;i<9;i++){
  const n=hash(i+3,j+91);if(n%3===0)continue;const y=j*34+n%30,r=riverAt(y),w=r.right-r.left,u=r.left+w*(.06+.88*((n>>>8)%1000)/1000),len=26+n%58,q=riverAt(y+len);
  const v=q.left+(u-r.left)/w*(q.right-q.left);c.strokeStyle=n%2?ink.light:ink.dark;c.globalAlpha=n%2?.3:.2;c.lineWidth=1.2+n%3*.5;c.beginPath();c.moveTo(u,y);c.quadraticCurveTo((u+v)/2+n%9-4,y+len/2,v,y+len);c.stroke();
 }
 c.globalAlpha=1;
 for(const p of margins)if(p.x>a.left-90&&p.x<a.right+90&&p.y>a.top-90&&p.y<a.bottom+90){
  oval(c,p.x,p.y,46,20,winter?'#d5e8ef45':'#bcf5bf36',p.angle);oval(c,p.x,p.y,34,11,winter?'#e6f3f766':'#d4efaa44',p.angle);
 }
 // The deck's shade falls on the water, south-east like every other shadow.
 if(!bare)deck(c,()=>{c.fillStyle='#17334a4d';c.fillRect(-60,BRIDGE.half-6,BRIDGE.length+120,46);
  for(const d of piers){c.fillStyle='#17334a40';c.beginPath();c.moveTo(d-20,BRIDGE.half);c.lineTo(d+20,BRIDGE.half);c.lineTo(d+30,BRIDGE.half+74);c.lineTo(d+4,BRIDGE.half+84);c.closePath();c.fill();}});
 c.restore();
 for(const p of margins){
  if(p.x<a.left-26||p.x>a.right+26||p.y<a.top-26||p.y>a.bottom+26)continue;const {x,y,n}=p;
  if(n%5<2){oval(c,x,y+1,8,5,'#3d5a6060');oval(c,x,y,6,4,ink.stone);oval(c,x-1.5,y-1,4,2,winter?'#dfe6e6':'#d1d3a8');continue;}
  oval(c,x+2,y+2,13,4,'#3f5c5a4a');c.lineCap='round';
  for(let k=0;k<11;k++){const m=hash(n,k),u=x+m%17-9,v=y+(m>>>6)%5-2,h=7+(m>>>9)%13;line(c,u,v,u+(m>>>14)%11-5,v-h,ink.reeds[k%3],2.2);if(k===1||k===7)line(c,u,v-h,u,v-h-4,ink.head,2.8);}
 }
}
// Glints sliding downstream, over the baked water.
export function drawRiverLight(c,g,area,time,still=false){
 if(area.right<RIVERSIDE||area.left>9400)return;const flow=still?0:time*26;
 c.save();c.lineCap='round';c.strokeStyle=winter?'#eef8fb':'#eafff2';
 for(let j=Math.floor((area.top-flow)/62)-1;j<=(area.bottom-flow)/62;j++)for(let i=0;i<7;i++){
  const n=hash(i+17,j);if(n%4===0)continue;const y=j*62+flow+n%50,r=riverAt(y),w=r.right-r.left,x=r.left+w*(.05+.9*((n>>>7)%1000)/1000),pulse=Math.sin(time*(1+n%5*.13)+n%628/100);
  if(x<area.left-20||x>area.right+20||pulse<.1||!isRiver(x,y)||!isRiver(x+9,y+9))continue;
  c.globalAlpha=pulse*.4*g.clock.light.sun+.1*pulse;c.lineWidth=1.6;c.beginPath();c.moveTo(x-5-n%5,y);c.quadraticCurveTo(x,y+2.4,x+5+n%6,y);c.stroke();
 }
 // Wakes curl off the bridge piers.
 for(const d of piers){const p=bridgePoint(d,BRIDGE.half+20);if(p.x<area.left-90||p.x>area.right+90||p.y<area.top-120||p.y>area.bottom+90)continue;
  for(let k=0;k<4;k++){const t=still?k/4:(time*.36+k/4)%1;c.globalAlpha=.34*(1-t)*Math.min(1,t*5);c.lineWidth=1.8;for(const s of [-1,1]){c.beginPath();c.moveTo(p.x+s*(9+t*17),p.y+t*70);c.quadraticCurveTo(p.x+s*(16+t*24),p.y+12+t*76,p.x+s*(14+t*30),p.y+26+t*82);c.stroke();}}
 }
 c.restore();
}

// ---- The bridge -----------------------------------------------------------------
const piers=[128,322,516,710,904];
function bridge(c){
 const {length:L,half}=BRIDGE;
 deck(c,()=>{
  // Cutwaters stand proud of the deck on both sides.
  for(const d of piers)for(const s of [-1,1]){
   c.fillStyle='#8f8a82';c.beginPath();c.moveTo(d-21,s*(half-8));c.lineTo(d+21,s*(half-8));c.lineTo(d+15,s*(half+14));c.lineTo(d,s*(half+29));c.lineTo(d-15,s*(half+14));c.closePath();c.fill();
   c.fillStyle='#b9b2a5';c.beginPath();c.moveTo(d-16,s*(half-8));c.lineTo(d+16,s*(half-8));c.lineTo(d+11,s*(half+11));c.lineTo(d,s*(half+22));c.lineTo(d-11,s*(half+11));c.closePath();c.fill();
  }
  box(c,-62,-half,L+124,half*2,'#837f7b',3);box(c,-60,-half+2,L+120,half*2-4,'#c9c2b4',3);
  // Worn footways, then the carriageway.
  for(const s of [-1,1]){const y=s<0?-half+11:half-20;c.fillStyle='#b5ae9f';c.fillRect(-60,y,L+120,9);c.strokeStyle='#8d867a';c.lineWidth=1;c.beginPath();for(let d=-54;d<L+58;d+=27){c.moveTo(d,y);c.lineTo(d,y+9);}c.stroke();}
  c.fillStyle='#545d69';c.fillRect(-64,-67,L+128,134);c.fillStyle='#616976';c.fillRect(-64,-64,L+128,128);
 });
}
// Laid over the road ribbon: patched tarmac, joints and hairline cracks.
function bridgeSurface(c,area){
 const {length:L}=BRIDGE;
 deck(c,()=>{
  for(const [x,y,w,h,k] of [[150,-52,96,44,0],[286,6,74,50,1],[470,-58,120,52,1],[640,-4,88,58,0],[806,-46,70,40,1],[930,12,84,46,0]]){box(c,x,y,w,h,k?'#535b68':'#6d7480',2);c.strokeStyle='#3f4753';c.lineWidth=1.6;c.strokeRect(x+.5,y+.5,w-1,h-1);}
  for(const d of [30,...piers.map(d=>d+97),L-30].filter(d=>d<L)){c.fillStyle='#2f3540';c.fillRect(d-4,-66,8,132);c.fillStyle='#98a0a8';c.fillRect(d-1.4,-66,2.8,132);}
  c.strokeStyle='#262b35';c.lineCap='round';
  for(let k=0;k<11;k++){
   let x=70+k*88+hash(k,5)%40,y=-56+hash(k,9)%104,a=hash(k,13)%628/100;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);const fork=[];
   for(let i=0;i<7;i++){a+=(hash(k*11,i)%100/100-.5)*1.5;const s=9+hash(k,i+40)%14;x+=Math.cos(a)*s;y=Math.max(-62,Math.min(62,y+Math.sin(a)*s));c.lineTo(x,y);if(i===2||i===4)fork.push([x,y,a+1]);}
   c.stroke();c.lineWidth=1;for(const [u,v,b] of fork){c.beginPath();c.moveTo(u,v);c.lineTo(u+Math.cos(b)*13,v+Math.sin(b)*13);c.lineTo(u+Math.cos(b+.6)*24,v+Math.sin(b+.6)*22);c.stroke();}
  }
  c.setLineDash([22,26]);line(c,-60,0,L+60,0,'#fff6d8bb',2);c.setLineDash([]);
  for(const s of [-1,1])line(c,-60,s*59,L+60,s*59,'#fff6d87a',2);
 });
 if(BRIDGE_STATE.phase!=='whole')mended(c,area);
}
// Where the deck used to be, and what they have put there since.
const torn=(end,s)=>Array.from({length:13},(_,i)=>[end+s*(-6+hash(i,end)%19),-BRIDGE.half-4+i*(BRIDGE.half*2+8)/12]);
function mended(c,area){
 const {length:L,half}=BRIDGE,open=BRIDGE_STATE.phase==='gone',P=PLANKS;
 c.save();deck(c,()=>{c.beginPath();c.rect(GAP.from-30,-half-44,GAP.to-GAP.from+60,half*2+88);});c.clip();
 // The river again, and only the river, all the way across.
 c.save();deck(c,()=>{const a=torn(GAP.from,1),b=torn(GAP.to,-1).reverse(),e=[[GAP.from+4,-half-44],...a,[GAP.from+4,half+44],[GAP.to-4,half+44],...b,[GAP.to-4,-half-44]];c.beginPath();e.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();});c.clip();water(c,area,true);
 deck(c,()=>{
  // What is left of the piers: stumps, each at its own idea of level.
  for(const d of piers.filter(d=>d>GAP.from&&d<GAP.to)){c.fillStyle='#17334a50';c.beginPath();c.ellipse(d+12,14,40,half*.95,0,0,TAU);c.fill();const p=Array.from({length:18},(_,i)=>{const n=i/18*TAU,k=.84+hash(i,d)%30/100;return [d+Math.cos(n)*24*k,Math.sin(n)*(half+10)*k];}),draw=(k,f,dx=0,dy=0)=>{c.fillStyle=f;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(d+(x-d)*k+dx,y*k+dy):c.moveTo(d+(x-d)*k+dx,y*k+dy));c.closePath();c.fill();};draw(1,'#6f6a63',4,6);draw(1,'#8f8a82');draw(.82,'#a9a296');
   for(let i=0;i<9;i++){const n=hash(i,d+5),x=d-14+n%28,y=-half*.8+(n>>>6)%Math.round(half*1.6);line(c,x,y,x+(n>>>4)%9-4,y-7-(n>>>9)%7,'#7a4a34',1.8);}c.fillStyle='#e9f4f8';c.globalAlpha=.55;for(const s of [-1,1]){c.beginPath();c.ellipse(d,s*(half+4),30,7,0,0,TAU);c.fill();}c.globalAlpha=1;}
  // Slabs that did not get far.
  for(let i=0;i<15;i++){const n=hash(i,77),x=GAP.from+30+n%Math.round(GAP.to-GAP.from-60),y=-half+(n>>>8)%(half*2),s=9+(n>>>5)%19;c.save();c.translate(x,y);c.rotate(n%628/100);c.globalAlpha=.9;box(c,-s+3,-s*.5+4,s*2,s,'#28485a',2);box(c,-s,-s*.55,s*2,s*1.1,i%3?'#8e877c':'#5d6572',2);box(c,-s,-s*.55,s*2,2.6,'#c9c2b4',1);c.restore();c.fillStyle='#e9f4f8';c.globalAlpha=.4;c.beginPath();c.ellipse(x,y+s*.7,s*1.2,3,0,0,TAU);c.fill();c.globalAlpha=1;}
 });c.restore();
 deck(c,()=>{
  // Torn edges: broken tarmac, concrete underneath it, and what held it up.
  for(const [end,s] of [[GAP.from,1],[GAP.to,-1]]){const e=torn(end,s);for(const [w,k,o] of [[11,'#6f6a63',2],[6,'#a9a296',0],[2,'#3f4753',-4]]){c.strokeStyle=k;c.lineWidth=w;c.lineJoin='round';c.beginPath();e.forEach(([x,y],i)=>i?c.lineTo(x+s*o,y):c.moveTo(x+s*o,y));c.stroke();}
   if(open)for(let i=0;i<14;i++){const y=-half+6+i*(half*2-12)/13,x=end+s*4,l=9+hash(i,end|0)%15;c.strokeStyle='#7a4a34';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*l*.6,y,x+s*l,y+(hash(i,3)%9-4));c.stroke();}
   for(let i=0;i<12;i++){const n=hash(i,end|0+9);c.save();c.globalAlpha=.5;c.strokeStyle='#22272f';c.lineWidth=1.5;c.beginPath();const y=-60+n%120;c.moveTo(end-s*2,y);c.lineTo(end-s*(14+n%26),y+(n>>>7)%22-11);c.stroke();c.restore();}}
  if(open)return;
  // Fresh concrete at either end, still a completely different colour.
  for(const [x,w] of [[GAP.from-4,P.from-GAP.from+4],[P.to,GAP.to-P.to+4]]){box(c,x+5,-half+8,w,half*2,'#17334a55',2);box(c,x,-half,w,half*2,'#8f8a82',2);box(c,x+1,-half+2,w-2,half*2-5,'#cfcabf',2);for(let u=x+26;u<x+w-6;u+=41)line(c,u,-half+3,u,half-4,'#b2ada1',1.4);for(let i=0;i<9;i++){const n=hash(i,x|0);c.globalAlpha=.16;c.fillStyle=n%2?'#fff':'#6f6a63';c.beginPath();c.ellipse(x+12+n%Math.round(w-24),-half+14+(n>>>7)%(half*2-28),14+n%12,7,n%3,0,TAU);c.fill();c.globalAlpha=1;}line(c,x+w*.1,58,x+w*.9,58,'#e0a92f',3);}
  // Poles and couplings below; one lane of planks on top of them.
  const w=P.to-P.from,m=(P.left+P.right)/2,h=P.right-P.left;box(c,P.from,P.left+20,w,h,'#17334a5a',0);for(let u=P.from+16;u<P.to;u+=48){line(c,u,P.left-14,u,P.right+15,'#59656e',5);line(c,u,P.left-14,u,P.right+15,'#a9b4b9',2);for(const v of [P.left-9,P.right+10])dot(c,u,v,4,'#3a454e');}
  for(const v of [P.left+7,m,P.right-7])line(c,P.from-8,v,P.to+8,v,'#6b4a2e',7);
  for(let i=0,u=P.from-10;u<P.to+8;i++){const n=hash(i,41),g=11+n%5,j=(n>>>4)%7-3,k=(n>>>8)%7-3,tone=['#b98c57','#a87a47','#c79a64','#9a7044','#bd8f5b','#d0a873'][n%6];if(i%13!==7){c.save();c.translate(u+g/2,m);c.rotate(((n>>>3)%9-4)*.006);box(c,-g/2+.6,P.left-m+j,g-1.4,h+k,'#6b4a2e',1);box(c,-g/2+.6,P.left-m+j,g-2.6,h+k-1.4,tone,1);line(c,-g/4,P.left-m+j+5,-g/4,P.right-m+k-6,'#7d5a3666',1);for(const v of [P.left-m+9,-3,P.right-m-9])dot(c,0,v,1.2,'#4c4038');c.restore();}
   else box(c,u+.6,P.left+2,g-2,h-6,'#6f9db5',1);u+=g;}
  // One of them was somebody's front door.
  box(c,P.from+188,P.left+3,23,h-9,'#2f6a4c',1);box(c,P.from+191,P.left+8,17,24,'#3f8562',1);box(c,P.from+191,P.left+37,17,26,'#3f8562',1);dot(c,P.from+195,P.left+35,1.8,'#e0c15a');
  for(const v of [P.left-9,P.right+10]){line(c,P.from-6,v,P.to+6,v,'#e0a92f',2.4);c.setLineDash([9,9]);line(c,P.from-6,v,P.to+6,v,'#20242b',2.4);c.setLineDash([]);}
 });
 c.restore();
}
// Parapets have height, so they sit above cars that hug the edge.
function parapets(c,cap){
 const {length:L,half}=BRIDGE;
 const ends=BRIDGE_STATE.phase==='whole'?[[-60,L+60]]:[[-60,GAP.from-4],[GAP.to+4,L+60]];
 deck(c,()=>{for(const [from,to] of ends)for(const s of [-1,1]){
  const y=s*(half-5);c.fillStyle='#3b434d55';c.fillRect(from,y+4,to-from,9);
  c.fillStyle='#8e877c';c.fillRect(from,y-6,to-from,13);c.fillStyle='#d6cfc0';c.fillRect(from,y-7,to-from,9);
  c.strokeStyle='#a59d90';c.lineWidth=1;c.beginPath();for(let d=from+14;d<to-2;d+=31){c.moveTo(d,y-7);c.lineTo(d,y+2);}c.stroke();
  if(ends.length>1){const d=from<0?to:from;c.fillStyle='#8e877c';c.beginPath();c.moveTo(d-3,y-8);c.lineTo(d+(from<0?9:-9),y-2);c.lineTo(d+(from<0?2:-2),y+7);c.lineTo(d-3,y+7);c.fill();}
  for(const d of [-60,...piers,L+60].filter(d=>d>=from&&d<=to)){box(c,d-13,y-11,26,22,'#8e877c',2);box(c,d-12,y-13,24,19,'#e0d9ca',2);}
  if(cap>.03){c.globalAlpha=cap;c.fillStyle='#f7fbfd';c.beginPath();c.roundRect(from,y-8,to-from,6,3);for(const d of [-60,...piers,L+60].filter(d=>d>=from&&d<=to))c.roundRect(d-12,y-14,24,12,4);c.fill();c.globalAlpha=1;}
 }
 // Netting on poles, where there used to be a wall.
 if(BRIDGE_STATE.phase==='patched')for(const [v,a,b] of [[-half+4,GAP.from+12,PLANKS.from],[half-6,GAP.from+12,PLANKS.from],[-half+4,PLANKS.to,GAP.to-12],[half-6,PLANKS.to,GAP.to-12],[PLANKS.left-9,PLANKS.from,PLANKS.to]]){c.globalAlpha=.55;c.fillStyle='#e9702c';c.fillRect(a,v-17,b-a,14);c.globalAlpha=1;c.strokeStyle='#b8481c';c.lineWidth=1;c.beginPath();for(let u=a;u<b;u+=7){c.moveTo(u,v-17);c.lineTo(u,v-3);}c.stroke();line(c,a,v-18,b,v-18,'#c9ced1',2.4);for(let u=a;u<=b;u+=Math.max(30,(b-a)/Math.round((b-a)/46)))line(c,u,v+2,u,v-22,'#a9b4b9',3);}
 });
}
function digger(c,p){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 box(c,-46,-27,96,58,'#20283255',6);
 for(const s of [-1,1]){box(c,-44,s*22-9,84,18,'#2b3038',7);for(let x=-38;x<36;x+=9)line(c,x,s*22-8,x,s*22+8,'#4b525c',2);}
 box(c,-30,-20,56,40,'#c98c1f',5);box(c,-42,-19,30,38,'#e2a52b',5);box(c,-40,-14,12,28,'#a8731a',3);
 box(c,-8,-20,31,21,'#39485a',4);box(c,-5,-17,25,15,'#9fc6cf',3);line(c,-2,-4,14,-16,'#dff0f2',2);
 // Boom, stick and a bucket resting on the road.
 c.lineCap='round';line(c,14,10,58,15,'#8b5f14',14);line(c,14,10,58,14,'#e8ad32',10);line(c,58,14,92,3,'#8b5f14',11);line(c,58,14,92,2,'#e8ad32',7);line(c,30,6,56,8,'#c9ced2',3);
 c.fillStyle='#5b6068';c.beginPath();c.moveTo(88,-10);c.lineTo(108,-8);c.lineTo(110,11);c.lineTo(90,14);c.closePath();c.fill();for(let y=-6;y<12;y+=5)line(c,108,y,114,y,'#b8bdc1',3);
 dot(c,-2,14,4,'#ff9d2e');c.restore();
}
function cone(c,p){oval(c,p.x+3,p.y+4,9,5,'#20283240');box(c,p.x-8,p.y-5,16,11,'#c9541f',2);dot(c,p.x,p.y-2,5.5,'#ef6d2c');dot(c,p.x,p.y-4,3.6,'#fff4e6');dot(c,p.x,p.y-6,2.2,'#ef6d2c');}
export function drawClosure(c,area){
 if(eastOpen||!seen(deckArea,area))return;
 for(const p of CLOSURE.cones)cone(c,p);digger(c,CLOSURE.digger);
 for(const p of CLOSURE.blocks){c.save();c.translate(p.x,p.y);c.rotate(BRIDGE.angle);box(c,-9,-13,24,28,'#2c343e50',3);box(c,-12,-14,24,28,'#8d8c86',3);box(c,-12,-15,20,26,'#c8c5ba',3);c.fillStyle='#d35a2b';c.fillRect(-12,-9,4,7);c.fillRect(-12,3,4,7);c.restore();}
}
function closureSign(c){
 const p=CLOSURE.sign,x=p.x-6,y=p.y-104;
 for(const s of [-1,1])box(c,x+s*82-4,y+28,8,42,'#5c666f',1);
 box(c,x-116,y-35,232,72,'#2a2f38',5);box(c,x-113,y-32,226,66,'#f4c531',4);box(c,x-108,y-27,216,56,'#1f242c',3);box(c,x-106,y-25,212,52,'#f4c531',3);
 signText(c,'BRIDGE CLOSED',x,y-8,24,'#1f242c','Arial,sans-serif',200);signText(c,'BACK SOON.',x,y+15,16,'#1f242c','Arial,sans-serif',200);
 for(const s of [-1,1]){dot(c,x+s*103,y-38,7,'#7a4b10');dot(c,x+s*103,y-39,5,'#ffb039');}
}

// ---- Fields, woods and wires ------------------------------------------------------
function fields(c,a){
 for(const [k,f] of EAST_FIELDS.entries()){
  if(!seen(f,a,90))continue;c.save();c.translate(f.x+f.w/2,f.y+f.h/2);c.rotate(f.turn);const w=f.w,h=f.h;
  box(c,-w/2,-h/2,w,h,(winter?['#a4ab94','#adab93','#99a48c']:['#a9b18b','#b9b084','#9eae81'])[k%3],34);c.beginPath();c.roundRect(-w/2,-h/2,w,h,34);c.clip();
  c.strokeStyle='#7f8a6447';c.lineWidth=4;c.beginPath();for(let y=-h/2+12;y<h/2;y+=22){c.moveTo(-w/2,y);c.lineTo(w/2,y);}c.stroke();
  c.strokeStyle='#5f6a4d3a';c.lineWidth=7;c.beginPath();for(let x=-w/2+70;x<w/2;x+=190)for(const s of [0,24]){c.moveTo(x+s,-h/2);c.lineTo(x+s,h/2);}c.stroke();c.restore();
 }
 for(const w of EAST_WOODS){if(!seen({x:w.x-w.rx,y:w.y-w.ry,w:w.rx*2,h:w.ry*2},a))continue;c.save();c.translate(w.x,w.y);c.scale(w.rx,w.ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,tone('#569054'));g.addColorStop(.66,tone('#639a55bd'));g.addColorStop(1,tone('#68934f00'));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();}
}
function pylonFoot(c,p){box(c,p.x-26,p.y-20,56,46,'#2b343c30',3);for(const [u,v] of [[-20,-15],[20,-15],[-20,17],[20,17]]){box(c,p.x+u-6,p.y+v-5,12,11,'#a5a79f',2);box(c,p.x+u-3,p.y+v-3,6,6,'#6d7780',1);}}
const PYLON=170;
function pylon(c,p){
 const {x,y}=p,top=y-PYLON;c.lineCap='round';
 for(const [w,col] of [[4.4,'#56616b'],[2.2,'#a9b4bb']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();
  for(const s of [-1,1]){c.moveTo(x+s*20,y+15);c.lineTo(x+s*6,top+34);c.lineTo(x,top);}
  for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6,wa=20-14*a,wb=20-14*b,ya=y+15+(top+34-y-15)*a,yb=y+15+(top+34-y-15)*b;c.moveTo(x-wa,ya);c.lineTo(x+wb,yb);c.moveTo(x+wa,ya);c.lineTo(x-wb,yb);}
  for(const [d,h] of [[38,30],[52,56],[40,82]]){c.moveTo(x-d,top+h);c.lineTo(x+d,top+h);c.moveTo(x-d,top+h);c.lineTo(x,top+h-12);c.lineTo(x+d,top+h);}
  c.stroke();}
 for(const [d,h] of [[38,30],[52,56],[40,82]])for(const s of [-1,1])line(c,x+s*d,top+h,x+s*d,top+h+9,'#7c5a45',3);
}
export function drawWires(c,area){
 c.save();c.strokeStyle='#39434dbf';c.lineWidth=1.3;c.beginPath();
 for(let i=1;i<PYLONS.length;i++){const p=PYLONS[i-1],q=PYLONS[i];if(!seen({x:Math.min(p.x,q.x)-60,y:p.y-PYLON,w:Math.abs(p.x-q.x)+120,h:q.y-p.y+PYLON},area))continue;
  for(const [d,h] of [[38,39],[52,65],[40,91]])for(const s of [-1,1]){const ax=p.x+s*d,ay=p.y-PYLON+h,bx=q.x+s*d,by=q.y-PYLON+h;c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2+26,(ay+by)/2+38,bx,by);}}
 c.stroke();c.restore();
 for(const p of PYLONS)if(seen({x:p.x-60,y:p.y-PYLON,w:120,h:PYLON+40},area))pylon(c,p);
}

// ---- Passes called by the borough painter, snow and maps ----------------------------
export function drawEastGround(c,a){if(a.right<RIVERSIDE-40)return;fields(c,a);}
export function drawEastWater(c,a){if(a.right<RIVERSIDE-40)return;water(c,a);if(seen(deckArea,a))bridge(c);}
export function drawEastRoadDetail(c,a){if(a.right<RIVERSIDE-40)return;if(seen(deckArea,a))bridgeSurface(c,a);for(const p of PYLONS)if(seen({x:p.x-30,y:p.y-30,w:60,h:60},a))pylonFoot(c,p);sceneGround(c,a);sceneStructures(c,a);}
// Solid things that lying snow must not bury, and the snow that sits on them.
export function eastBare(c,a){
 if(seen(deckArea,a))deck(c,()=>{for(const s of [-1,1])c.fillRect(-62,s*BRIDGE.half-(s<0?0:14),BRIDGE.length+124,14);if(BRIDGE_STATE.phase==='gone')c.fillRect(GAP.from-2,-BRIDGE.half-30,GAP.to-GAP.from+4,BRIDGE.half*2+60);else if(BRIDGE_STATE.phase!=='whole'){const w=PLANKS.to-PLANKS.from;c.fillRect(PLANKS.from,PLANKS.right+2,w,BRIDGE.half-PLANKS.right+30);c.fillRect(PLANKS.from,-BRIDGE.half-30,w,BRIDGE.half+30+PLANKS.left);}});
 for(const p of PYLONS)for(const [u,v] of [[-20,-15],[20,-15],[-20,17],[20,17]])c.fillRect(p.x+u-6,p.y+v-5,12,11);
 sceneBare(c,a);
}
export function eastSnow(c,a,roof){c.fillStyle='#f2f7fb';sceneSnow(c,a,roof);}
export function drawEastForeground(c,g,area,time){
 if(area.right<RIVERSIDE-80)return;
 if(seen(deckArea,area)){parapets(c,winter?g.clock.light.wet:0);if(!eastOpen)closureSign(c);}
 sceneForeground(c,g,area,time);drawWires(c,area);
}
// Act 1: nobody can see what is over there yet.
let bank;
export function drawFarMist(c,area,time,still=false){
 if(eastOpen||area.right<8300)return;
 c.save();
 const step=40;c.beginPath();
 const grad=c.createLinearGradient(8400,0,8940,0);grad.addColorStop(0,winter?'#dfe7ec00':'#e9efea00');grad.addColorStop(.5,winter?'#dfe7ecb8':'#e9efeab8');grad.addColorStop(1,winter?'#dfe7ec':'#e9efea');
 c.fillStyle=grad;c.fillRect(8400,area.top,Math.max(0,area.right-8400),area.bottom-area.top);
 if(!bank){bank=document.createElement('canvas');bank.width=256;bank.height=128;const b=bank.getContext('2d');b.scale(1,.5);for(const [x,y,r,k] of [[128,128,128,.6],[74,140,74,.5],[184,118,72,.5]]){const f=b.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,`rgba(240,245,246,${k})`);f.addColorStop(1,'rgba(240,245,246,0)');b.fillStyle=f;b.fillRect(0,0,256,256);}}
 for(let j=Math.floor(area.top/150)-1;j<=area.bottom/150+1;j++)for(let i=0;i<4;i++){
  const n=hash(i,j+500),drift=still?0:Math.sin(time*.12+n%628/100)*46,x=8330+i*180+n%120+drift,y=j*150+(n>>>9)%90;
  c.globalAlpha=.34+i*.17;c.drawImage(bank,x-60,y-60,440+n%170,210);
 }
 c.restore();
}
export function drawEastMap(c){
 for(const f of EAST_FIELDS){c.save();c.translate(f.x+f.w/2,f.y+f.h/2);c.rotate(f.turn);box(c,-f.w/2,-f.h/2,f.w,f.h,'#ffffff12',30);c.restore();}
 for(const w of EAST_WOODS)oval(c,w.x,w.y,w.rx,w.ry,tone('#588b53'));
 for(const p of RIVER){c.beginPath();trace(c,p);c.closePath();c.fillStyle=tone('#65babc');c.fill();}
 sceneMap(c);
}
