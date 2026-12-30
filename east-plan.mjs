import {eastOpen} from './act.mjs?v=112';
import {placesBlocked,placeName} from './east-places.mjs?v=148';
import {onJetty} from './yards-plan.mjs?v=145';
// The land east of the Nene. Geometry only: painting, collisions, snow and the
// maps all read from here. Everything west of x 7950 is untouched by Act 2.
export const WORLD_EAST=12000;
export const RIVERSIDE=7950;
// Catmull-Rom through the controls, as the roads are drawn.
export function curve(controls,step=28){
 const p=controls.map(([x,y])=>({x,y})),out=[];
 for(let i=0;i<p.length-1;i++){
  const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(4,Math.ceil(Math.hypot(c.x-b.x,c.y-b.y)/step));
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;out.push({x:.5*(2*b.x+(c.x-a.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(3*b.x-a.x-3*c.x+d.x)*t3),y:.5*(2*b.y+(c.y-a.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(3*b.y-a.y-3*c.y+d.y)*t3)});}
 }
 out.push(p.at(-1));return out;
}

// ---- River Nene -------------------------------------------------------------
export const WEST_BANK=curve([[8060,-200],[8050,500],[8080,1000],[8230,1600],[8070,2250],[8270,2950],[8060,3650],[8260,4350],[8060,5050],[8300,5750],[8150,6450],[8400,7400]]);
export const EAST_BANK=curve([[9330,-200],[9200,450],[9010,1000],[8620,1600],[8380,2250],[8570,2950],[8360,3650],[8560,4350],[8360,5050],[8600,5750],[8450,6450],[8700,7400]]);
// Both banks only ever run south, so a row table answers "is this the river?"
// in one step instead of walking several hundred edges.
const ROW=16,TOP=-200,ROWS=Math.floor((7400-TOP)/ROW);
const rows=bank=>{const out=new Float64Array(ROWS+1);let i=0;for(let n=0;n<=ROWS;n++){const y=TOP+n*ROW;while(i<bank.length-2&&bank[i+1].y<y)i++;const a=bank[i],b=bank[i+1];out[n]=a.x+(b.x-a.x)*Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y||1)));}return out;};
const west=rows(WEST_BANK),east=rows(EAST_BANK);
export function riverAt(y){const u=Math.max(0,Math.min(ROWS-1e-6,(y-TOP)/ROW)),n=Math.floor(u),t=u-n;return {left:west[n]+(west[n+1]-west[n])*t,right:east[n]+(east[n+1]-east[n])*t};}

// ---- The bridge -------------------------------------------------------------
export const BRIDGE={a:{x:8020,y:999},b:{x:9070,y:901},half:86,road:134};
{const dx=BRIDGE.b.x-BRIDGE.a.x,dy=BRIDGE.b.y-BRIDGE.a.y,n=Math.hypot(dx,dy);Object.assign(BRIDGE,{length:n,ux:dx/n,uy:dy/n,angle:Math.atan2(dy,dx)});}
// Distance along the deck, and across it (south positive).
export const onBridge=(x,y)=>{const dx=x-BRIDGE.a.x,dy=y-BRIDGE.a.y;return {along:dx*BRIDGE.ux+dy*BRIDGE.uy,across:dy*BRIDGE.ux-dx*BRIDGE.uy};};
export const bridgePoint=(along,across=0)=>({x:BRIDGE.a.x+BRIDGE.ux*along-BRIDGE.uy*across,y:BRIDGE.a.y+BRIDGE.uy*along+BRIDGE.ux*across});
export function isRiver(x,y){
 if(x<RIVERSIDE||x>9500)return false;
 if(y>780&&y<1120){const p=onBridge(x,y);if(Math.abs(p.across)<BRIDGE.half&&p.along>-60&&p.along<BRIDGE.length+60)return false;}
 if(eastOpen&&onJetty(x,y))return false;
 const r=riverAt(y);return x>r.left&&x<r.right;
}
const pool=(from,to)=>{const l=[],r=[];for(let n=0;n<=ROWS;n++){const y=TOP+n*ROW,p={x:west[n],y},q={x:east[n],y};if(from(p))l.push(p);if(from(q))r.push(q);}return to(l,r);};
const deckY=(x,side)=>BRIDGE.a.y+(x-BRIDGE.a.x)*BRIDGE.uy/BRIDGE.ux+side*BRIDGE.half/BRIDGE.ux;
const bankAt=(side,which)=>{let y=950;for(let i=0;i<30;i++){y=deckY(riverAt(y)[which],side);}return {x:riverAt(y)[which],y};};
// Two stretches of open water, either side of the deck.
export const RIVER_NORTH=pool(p=>p.y<deckY(p.x,-1),(l,r)=>[...l,bankAt(-1,'left'),bankAt(-1,'right'),...r.reverse()]);
export const RIVER_SOUTH=pool(p=>p.y>deckY(p.x,1),(l,r)=>[bankAt(1,'left'),...l,...r.reverse(),bankAt(1,'right')]);
export const RIVER=[RIVER_NORTH,RIVER_SOUTH];
const seg=(p,q)=>({a:p,b:q});
export const PARAPETS=[-1,1].map(s=>seg(bridgePoint(-46,s*(BRIDGE.half-5)),bridgePoint(BRIDGE.length+46,s*(BRIDGE.half-5))));
export const BRIDGE_LAMPS=[95,300,505,710,915].flatMap((d,i)=>[{...bridgePoint(d,(i%2?1:-1)*(BRIDGE.half-5)),side:i%2?1:-1}]);
// Act 1: summer roadworks that never seem to finish.
export const CLOSURE={line:104,digger:{...bridgePoint(236,16),a:BRIDGE.angle+2.75},sign:bridgePoint(66,0),blocks:[-58,-29,0,29,58].map(v=>bridgePoint(104,v)),cones:[[62,-62],[48,-34],[44,34],[60,62],[150,-52],[168,40],[330,-46],[350,44]].map(([d,v])=>bridgePoint(d,v))};
const closureWall=seg(bridgePoint(CLOSURE.line,-BRIDGE.half),bridgePoint(CLOSURE.line,BRIDGE.half));

// ---- Roads ------------------------------------------------------------------
const road=(id,width,p,more={})=>({id,surface:'road',width,p,...more});
export const EAST_ROADS=[
 road('bridge-approach',134,[[7450,1470],[7630,1430],[7745,1270],[7830,1090],[7930,1016],[8020,999]]),
 road('nene-bridge',134,[[8020,999],[8370,966.333],[8720,933.667],[9070,901]],{bridge:true}),
 road('east-power',134,[[9070,901],[9360,872],[9700,850],[10040,930],[10270,1160],[10360,1560],[10370,1950]]),
 road('east-valley',134,[[10370,1950],[10360,2500],[10110,3050],[9930,3520],[9850,3950]]),
 road('east-south',134,[[9850,3950],[9960,4310],[10130,4650],[10130,4900],[10120,5130]]),
 road('east-prison',134,[[10120,5130],[9930,5450],[9700,5600],[9596,5720],[9590,5836]],{stub:true}),
 road('riverside-lane',112,[[9360,872],[9170,1080],[9010,1360],[8900,1700],[8850,2100],[8890,2600],[9030,3180],[9215,3580],[9500,3820],[9850,3950]]),
 road('power-gate-road',112,[[10370,1950],[10250,1950],[10130,1950]],{stub:true}),
 road('truck-stop-road',124,[[10040,930],[10140,710],[10260,530],[10420,450]],{stub:true}),
 road('raceway-north',96,[[10360,1560],[10470,1390],[10680,1310],[11000,1310],[11290,1312],[11420,1336],[11480,1420]],{stub:true}),
 road('raceway-south',104,[[10130,4900],[10280,5130],[10520,5320],[10820,5350],[11200,5350],[11560,5350]],{stub:true}),
 road('tree-farm-road',96,[[10120,5130],[10330,5440],[10560,5640],[10880,5900]],{stub:true}),
 road('scrapyard-road',96,[[10130,4650],[9900,4760],[9680,4830]],{stub:true}),
 road('boatyard-road',96,[[9215,3580],[9140,3760],[9120,3930]],{stub:true})
];

// ---- Woods, fields and wires --------------------------------------------------
export const EAST_WOODS=[{x:9330,y:3150,rx:250,ry:220},{x:9440,y:4300,rx:270,ry:150},{x:10440,y:6560,rx:190,ry:330},{x:9560,y:420,rx:330,ry:210},{x:8780,y:5500,rx:150,ry:210},{x:11930,y:3200,rx:90,ry:1500},{x:8790,y:3100,rx:110,ry:260}];
export const EAST_FIELDS=[
 {x:9300,y:2720,w:640,h:560,turn:-.12},{x:9330,y:3400,w:420,h:260,turn:.2},{x:10180,y:2700,w:300,h:1180,turn:.05},
 {x:9360,y:60,w:960,h:640,turn:.04},{x:8650,y:4480,w:1,h:1,turn:0},{x:10330,y:5560,w:330,h:900,turn:.16},{x:9000,y:5480,w:520,h:360,turn:-.1}
].filter(f=>f.w>1);
export const PYLONS=[[9760,1060],[10470,2480],[10240,3620],[10340,4560],[10260,5950]].map(([x,y])=>({x,y}));

// ---- Queries ------------------------------------------------------------------
const rectHit=(x,y,r,b)=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;
export function near(x,y,s){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,t=Math.max(0,Math.min(1,((x-s.a.x)*dx+(y-s.a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s.a.x-dx*t,y-s.a.y-dy*t);}
export function eastBlocked(x,y,r=10){
 if(x+r<RIVERSIDE)return false;
 if(y>760&&y<1140&&x<9200){
  if(PARAPETS.some(s=>near(x,y,s)<r+5))return true;
  if(!eastOpen&&near(x,y,closureWall)<r+13)return true;
 }
 return placesBlocked(x,y,r)||PYLONS.some(p=>rectHit(x,y,r,{x:p.x-24,y:p.y-20,w:48,h:40}));
}
export const eastSide=(x,y)=>x>RIVERSIDE&&x>riverAt(y).right;
export function eastDistrict(p){
 if(p.x<RIVERSIDE)return null;
 if(p.y>800&&p.y<1100){const b=onBridge(p.x,p.y);if(Math.abs(b.across)<BRIDGE.half&&b.along>-20&&b.along<BRIDGE.length+20)return 'NENE BRIDGE';}
 if(isRiver(p.x,p.y))return 'RIVER NENE';if(eastOpen&&onJetty(p.x,p.y))return 'BOATYARD';
 return eastSide(p.x,p.y)?placeName(p)||'NENE VALLEY':null;
}
