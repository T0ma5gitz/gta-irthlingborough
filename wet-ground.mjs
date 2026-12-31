// A single transparent mask keeps junctions the same shade as straight roads.
// Cache some extra ground around the camera. No map-sized texture or dry work.
import {roads,junctionPatches,waters,pointOnRoad} from './terrain.mjs?v=148';
import {PAVING,BUILDINGS} from './borough-plan.mjs?v=148';
import {OUTSKIRT_PAVING,OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=142';
import {trackPoints,CIRCUIT} from './circuit.mjs?v=161';
import {RIVER} from './east-plan.mjs?v=148';
import {ripple} from './rain-art.mjs?v=151';

const town=roads.filter(r=>r.surface==='road');
const track=[{points:trackPoints,width:CIRCUIT.roadWidth}];
const paving=[...PAVING,...OUTSKIRT_PAVING].filter(p=>p.id!=='school-field');
const roofs=[...BUILDINGS,...OUTSKIRT_BUILDINGS];
let mask,box,pools;
function path(c,points){
 c.beginPath();c.moveTo(points[0].x,points[0].y);
 for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
}
function patch(c,p){
 if(p.points){path(c,p.points);c.fill();}
 else c.fillRect(p.x,p.y,p.w,p.h);
}
function refresh(v,circuit){
 const x=Math.floor(v.left/128)*128-256,y=Math.floor(v.top/128)*128-256;
 const w=Math.ceil((v.right-x+320)/128)*128,h=Math.ceil((v.bottom-y+320)/128)*128;
 const scale=Math.min(.5,1280/w,1280/h);
 if(!mask)mask=document.createElement('canvas');
 const width=Math.ceil(w*scale),height=Math.ceil(h*scale);
 if(mask.width!==width)mask.width=width;
 if(mask.height!==height)mask.height=height;
 const c=mask.getContext('2d');c.save();c.clearRect(0,0,width,height);
 c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
 box={x,y,right:x+w,bottom:y+h,circuit,scale};
 c.lineCap='round';c.lineJoin='round';
 const routes=circuit?track:town;
 if(!circuit){
  c.fillStyle='#444c53';for(const p of paving)patch(c,p);
  c.strokeStyle='#444c53';
  for(const r of town)if(!r.driveway){path(c,r.points);c.lineWidth=r.width+34;c.stroke();}
 }
 c.fillStyle=c.strokeStyle='#182331';
 for(const r of routes){path(c,r.points);c.lineWidth=r.width;c.stroke();}
 if(!circuit){
  for(const j of junctionPatches)if(j.surface==='road')patch(c,j);
  c.globalCompositeOperation='destination-out';
  for(const points of [...waters,...RIVER]){path(c,points);c.fill();}
  for(const b of roofs)patch(c,b);
 }
 c.globalCompositeOperation='source-atop';
 for(let j=Math.floor(y/41)-1;j<=Math.ceil((y+h)/41);j++){
  for(let i=Math.floor(x/71)-1;i<=Math.ceil((x+w)/71);i++){
   const n=Math.imul(i,1631349)^Math.imul(j,178691);
   const u=i*71+((n>>>12)&63),z=j*41+((n>>>5)&31),len=9+(n&31);
   c.fillStyle='#fff9d585';c.fillRect(u,z,len,2.1);
   c.fillStyle='#bddce954';c.fillRect(u-5,z+4,len*.42,2.7);
  }
 }
 c.restore();
}
// Shallow roadside pools form only after sustained rain, then recede.
// Their shape and position are independent of the traffic and story RNG.
function roadside(){
 const out=[];
 for(const [i,r] of town.entries()){
  if(r.driveway||r.width<90)continue;
  for(let d=164+(i*113)%213;d<r.length-90;d+=405+(i*7)%145){
   const p=pointOnRoad(r,d/r.length),n=(i*171+d*17)%97,side=(r.width/2-14)*(n%2?1:-1);
   out.push({x:p.x-side*Math.sin(p.a),y:p.y+side*Math.cos(p.a),a:p.a,r:20+n%18,phase:n/97});
  }
 }
 return out;
}
export function drawWetGround(c,g,v,reduced=false){
 const {wet,rain}=g.clock.light;
 if(!wet||g.interior)return;
 const circuit=g.circuit.active;
 if(!box||box.circuit!==circuit||v.left<box.x||v.top<box.y||v.right>box.right||v.bottom>box.bottom||
    (box.scale<.49&&Math.max(v.right-v.left,v.bottom-v.top)*box.scale<550))refresh(v,circuit);
 c.save();c.globalAlpha=wet*.205;
 c.drawImage(mask,box.x,box.y,mask.width/box.scale,mask.height/box.scale);
 c.restore();
 if(circuit||wet<.28)return;
 for(const p of pools??=roadside()){
  const {x,y,a,r,phase}=p;
  if(x<v.left-42||x>v.right+42||y<v.top-42||y>v.bottom+42)continue;
  const depth=Math.min(1,(wet-.28-phase*.29)*2.4);
  if(depth<=0)continue;
  c.save();c.globalAlpha=depth;c.translate(x,y);c.rotate(a);c.scale(.4+.6*depth,depth);
  c.fillStyle='#accbda80';c.strokeStyle='#3e505e99';c.lineWidth=1.3;
  c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r,-9,-5,-5,2,-8);c.bezierCurveTo(10,-10,r,-6,r,0);
  c.bezierCurveTo(r,6,9,4,3,7);c.bezierCurveTo(-5,10,-r,6,-r,0);c.fill();c.stroke();
  c.fillStyle='#eaf7f6aa';c.fillRect(-r*.62,-3,r*.65,1.5);c.fillRect(r*.26,2,r*.38,1.4);
  c.restore();
  if(rain&&!reduced)ripple(c,x,y,9,(g.time*1.8+phase)%1,depth*rain);
 }
}
