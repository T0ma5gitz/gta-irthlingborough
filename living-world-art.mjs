import {tone,winter} from './season.mjs?v=112';
import {crowdOffset} from './crowd-hop.mjs?v=151';
import {PLAZA,FROG_HOME} from './living-world.mjs?v=151';
import {isWater,surfaceAt} from './terrain.mjs?v=148';
import {flowerClearOfRoutes} from './flower-placement.mjs?v=148';
const TAU=Math.PI*2,distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const disk=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
function line(c,pts,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function flowerbed(c,x,y,count=10){for(let i=0;i<count;i++){const dx=Math.cos(i*2.4)*Math.sqrt(i)*8,dy=Math.sin(i*2.4)*Math.sqrt(i)*5;if(!flowerClearOfRoutes(x+dx,y+dy,6))continue;disk(c,x+dx,y+dy,6,tone('#5e8b77'));for(let j=0;j<5;j++)disk(c,x+dx+Math.cos(j*TAU/5)*3,y+dy+Math.sin(j*TAU/5)*3,2.6,(winter?['#a88b72','#d5dbd2','#8f7f74']:['#d7a8c3','#dce8e1','#aba9d4'])[i%3]);disk(c,x+dx,y+dy,1.5,winter?'#6f5c4e':'#f3e4df');}}
export const LAKE_PLANTS=Array.from({length:350},(_,i)=>({x:1200+(i*137.2)%3900,y:5920+(i*61.8)%1070})).filter(p=>!isWater(p.x,p.y)&&surfaceAt(p.x,p.y,22)==='grass'&&[[-55,0],[55,0],[0,-55],[0,55]].some(([x,y])=>isWater(p.x+x,p.y+y)));
export function flourishSceneryClear(x,y,r=0){return !(x+r>PLAZA.x-25&&x-r<PLAZA.x+PLAZA.w+25&&y+r>PLAZA.y-25&&y-r<PLAZA.y+PLAZA.h+25)&&distance({x,y},FROG_HOME)>r+65;}
export const HIGH_STREET_CROSSING={x:4100,y:1630,w:48,h:140,stripes:8};
// Full beacon art, including its shadow, stays clear of the tarmac.
export const HIGH_STREET_BEACONS=[{x:4077,y:1610},{x:4171,y:1832}];
export const HIGH_STREET_BEDS=[{x:4030,y:2060},{x:4160,y:2060},{x:4700,y:2070},{x:4885,y:2020}];
export function drawFlourishGround(c){
 c.save();const p=PLAZA;c.fillStyle='#decdb8';c.beginPath();c.roundRect(p.x,p.y,p.w,p.h,60);c.fill();for(let y=p.y+20;y<p.y+p.h-10;y+=24)line(c,[[p.x+12,y],[p.x+p.w-12,y]],'#bba99455',1);
 // The crossing sits on the existing High Street tarmac.
 const crossing=HIGH_STREET_CROSSING;for(let i=0;i<crossing.stripes;i++){const y=crossing.y+i*(crossing.h-11)/(crossing.stripes-1);c.fillStyle='#efe5d6';c.fillRect(crossing.x,y,crossing.w,11);}
 for(const [i,q] of LAKE_PLANTS.entries()){if(i%3===0)flowerbed(c,q.x,q.y,4);else{if(!flowerClearOfRoutes(q.x,q.y-6,16))continue;line(c,[[q.x-7,q.y+6],[q.x-4,q.y-14],[q.x,q.y+5],[q.x+4,q.y-18],[q.x+8,q.y+6]],tone('#4c897b'),2);if(i%2===0){disk(c,q.x-4,q.y-14,3,winter?'#8a6f58':'#b8abd1');disk(c,q.x+4,q.y-18,3,winter?'#7c6350':'#e0bdd0');}}}
 c.restore();
}
export function drawFountain(c,time){const {x,y,r}=PLAZA.fountain;c.save();disk(c,x+6,y+8,r+5,'#2c47483b');disk(c,x,y,r+5,'#969e9b');disk(c,x,y,r,'#e3d2bd');disk(c,x,y,r-6,'#70b6bd');c.strokeStyle='#c4efe6a8';c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,7+((time*9+i*8)%20),0,TAU);c.stroke();}disk(c,x,y,9,'#c2d3cf');for(let i=0;i<7;i++){const a=i*TAU/7,reach=13+(Math.sin(time*3+i)+1)*3;line(c,[[x,y-3],[x+Math.cos(a)*reach*.7,y+Math.sin(a)*reach*.7-12],[x+Math.cos(a)*reach,y+Math.sin(a)*reach]],'#d4f1ed',1.4);}disk(c,x,y-5,4,'#e3faf4');c.restore();}
export function drawLivingActors(c,g,time,person){
 const world=g.living;if(g.interior)return;if(g.circuit.active){for(const p of world.spectators)person(c,p,p.color,1);return;}
 if(distance(g.actor,PLAZA.fountain)<1500)drawFountain(c,time);
 for(const p of world.townNPCs){if(distance(p,g.actor)>1500)continue;person(c,p,p.color,.94);c.save();const o=crowdOffset(p);c.translate(p.x+o.x,p.y+o.y-(p.hop?.lift||o.lift));c.rotate(p.a);
  if(p.role==='worker'){c.fillStyle='#f3e5c7';c.fillRect(-5,-9,4,18);c.fillRect(-9,-6,11,3);disk(c,4,0,8,'#f0ce54');line(c,[[2,-7],[2,7]],'#ffe790',2);}
  if(p.number){c.fillStyle=p.color==='#303442'?'#fff0d5':'#f2f1e4';c.font='bold 10px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(p.number),-2,0);c.fillStyle='#e9d8c8';c.fillRect(-8,-12,9,3);c.fillRect(-8,9,9,3);}
  c.restore();
 }
 for(const b of world.balls){if(distance(b,g.actor)>1500)continue;c.save();disk(c,b.x+3,b.y+4,b.r+1,'#213f423a');c.translate(b.x,b.y-b.z);c.rotate(b.rotation);disk(c,0,0,b.r,b.kind==='football'?'#fff0dc':'#d88443');c.strokeStyle=b.kind==='football'?'#40505a':'#663e37';c.lineWidth=1.5;c.beginPath();c.arc(0,0,b.r,0,TAU);c.stroke();if(b.kind==='football'){c.fillStyle='#3e4c57';c.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5;i?c.lineTo(Math.cos(a)*4.5,Math.sin(a)*4.5):c.moveTo(Math.cos(a)*4.5,Math.sin(a)*4.5);}c.fill();for(let i=0;i<5;i++){const a=i*TAU/5;line(c,[[Math.cos(a)*4,Math.sin(a)*4],[Math.cos(a)*9,Math.sin(a)*9]],'#4d5a61',1);}}else{line(c,[[-b.r,0],[b.r,0]],'#663e37',1.5);line(c,[[0,-b.r],[0,b.r]],'#663e37',1.5);c.beginPath();c.ellipse(0,0,b.r*.45,b.r,0,0,TAU);c.stroke();}c.restore();}
 const a=world.frog;if(distance(a,g.actor)<1500){c.save();c.translate(a.x,a.y);disk(c,3,4,9,'#24473930');c.translate(0,-a.z);c.rotate(a.a);const stretch=a.hop>0?3:0;for(const side of [-1,1]){disk(c,-5-stretch,side*7,4,'#4f8b68');disk(c,4,side*5,3.5,'#79ad78');}c.fillStyle='#78a87b';c.beginPath();c.ellipse(0,0,9,6,0,0,TAU);c.fill();for(const y of [-4,4]){disk(c,6,y,2.7,'#abc995');disk(c,7,y,1.2,'#243e3b');}c.restore();}
}

export const plazaBeds=[[3305,1950],[3515,2190],[3310,2210],[3515,1950]].map(([x,y])=>({x,y}));
export const drawBed=(c,p)=>flowerbed(c,p.x,p.y,plazaBeds.includes(p)?11:9);
export function drawBench(c,b){c.save();c.translate(b.x,b.y);c.rotate(b.a);c.fillStyle='#415a5940';c.fillRect(-35,-2,74,24);c.fillStyle='#927d6a';for(const y of [-8,0,8])c.fillRect(-34,y,68,5);c.fillStyle='#405b61';for(const x of [-27,24])c.fillRect(x,-12,5,30);c.restore();}
export function drawBeacon(c,b){const {x,y}=b;disk(c,x+3,y+4,10,'#31465333');c.fillStyle='#455363';c.fillRect(x-3,y-7,6,21);disk(c,x,y-10,8,c.failedFixture?'#4a4950':'#efca8f');}
