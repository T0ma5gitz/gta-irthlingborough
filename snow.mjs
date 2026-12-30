// Lying snow. Painted once per ground tile, then thinned by a patchy melt
// pattern and cut by real tyres and feet, so whatever is underneath shows
// through. Nothing here is read by the simulation: grip still follows light.wet.
import {roads,junctionPatches,waters,isWater,surfaceAt} from './terrain.mjs?v=148';
import {NATURE,CROSS,SCHOOL_FIELD} from './borough-layout.mjs?v=148';
import {RIVER,RIVERSIDE} from './east-plan.mjs?v=148';
import {eastBare,eastSnow} from './east-art.mjs?v=149';
import {EAST_LANES} from './east-places.mjs?v=148';
import {CONTAINERS,TYRE_ISLANDS} from './outskirts-plan.mjs?v=142';
import {INTERIORS} from './interiors.mjs?v=149';
import {trackPoints,CIRCUIT,CIRCUIT_OVERVIEW} from './circuit.mjs?v=148';
import {bodyShape} from './impact-physics.mjs?v=148';
import {random,seed} from './summer.mjs?v=103';
import {ripple} from './rain-art.mjs?v=148';
import {snowyShrub} from './winter.mjs?v=112';
import {buildings} from './lighting.mjs?v=150';
import {WORLD_WEST} from './world-bounds.mjs?v=71';
const TAU=Math.PI*2,clamp=n=>n<0?0:n>1?1:n;
const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const path=(c,p)=>{c.moveTo(p[0].x,p[0].y);for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y);};
const ribbon=(c,p,w)=>{c.beginPath();path(c,p);c.lineWidth=w;c.stroke();};

// ---- What a white tile looks like ------------------------------------------
const town=roads.filter(r=>r.surface==='road'),lanes=[...roads.filter(r=>r.surface==='dirt'),...EAST_LANES];
const extents=new Map();
function near(points,pad,a){
 let b=extents.get(points);
 if(!b){const xs=points.map(p=>p.x),ys=points.map(p=>p.y);extents.set(points,b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]);}
 return b[0]-pad<a.right&&b[2]+pad>a.left&&b[1]-pad<a.bottom&&b[3]+pad>a.top;
}
const shifted=new Map();
function offset(points,d){
 const key=d.toFixed(1);let set=shifted.get(points);if(!set)shifted.set(points,set=new Map());
 let out=set.get(key);if(out)return out;
 out=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;return {x:p.x-dy/n*d,y:p.y+dx/n*d};});
 set.set(key,out);return out;
}
function drifts(c,a){
 c.fillStyle='#edf3f8';c.fillRect(a.left,a.top,a.right-a.left,a.bottom-a.top);
 for(let i=Math.floor((a.left-170)/190);i<=(a.right+170)/190;i++)for(let j=Math.floor((a.top-150)/160);j<=(a.bottom+150)/160;j++){
  const r=random(seed(i+77,j-31)),x=i*190+r()*190,y=j*160+r()*160,w=70+r()*85,h=24+r()*34,t=(r()-.5)*.7;
  c.save();c.translate(x,y);c.rotate(t);c.scale(w,h);
  const g=c.createRadialGradient(-.15,-.25,.1,0,0,1);
  if(r()<.55){g.addColorStop(0,'#ffffffd8');g.addColorStop(1,'#ffffff00');}else{g.addColorStop(0,'#c3d5e47a');g.addColorStop(1,'#c3d5e400');}
  c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();
 }
 c.beginPath();
 for(let i=Math.floor(a.left/46);i<=a.right/46;i++)for(let j=Math.floor(a.top/38);j<=a.bottom/38;j++){
  const n=seed(i+9,j+5);if(n%3)continue;const x=i*46+(n>>>6)%46,y=j*38+(n>>>13)%38;c.moveTo(x,y);c.quadraticCurveTo(x+6,y-3,x+9+n%8,y);
 }
 c.strokeStyle='#b9cddd66';c.lineWidth=1.5;c.stroke();
}
function prints(c,x,y,a,side,big=1){
 const u=x-Math.sin(a)*3.4*side,v=y+Math.cos(a)*3.4*side;
 c.moveTo(u+4*big,v);c.ellipse(u,v,4*big,1.9*big,a,0,TAU);
}
// Everybody who walked here before Charlie arrived.
function wander(c,points,a,count){
 for(let k=0;k<count;k++){
  const base=offset(points,(k-(count-1)/2)*15);let side=1,carry=k*7;
  c.beginPath();
  for(let i=1;i<base.length;i++){
   const p=base[i-1],q=base[i],d=Math.hypot(q.x-p.x,q.y-p.y),t=Math.atan2(q.y-p.y,q.x-p.x);
   for(;carry<d;carry+=15){
    const x=p.x+(q.x-p.x)*carry/d,y=p.y+(q.y-p.y)*carry/d;side=-side;
    if(x<a.left||x>a.right||y<a.top||y>a.bottom)continue;
    const sway=Math.sin((x+y)*.011+k*2)*9;prints(c,x-Math.sin(t)*sway,y+Math.cos(t)*sway,t,side);
   }
   carry-=d;
  }
  c.fillStyle='#000';c.globalAlpha=.62;c.fill();c.globalAlpha=1;
 }
}
function roofSnow(c,x,y,w,h,s,axis){
 // A soft lip hangs over the gutter; one slope sits in the light.
 c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);
 const n=Math.max(3,Math.round(w/17));
 for(let i=n;i>0;i--){const u=x+w*(i-1)/n;c.quadraticCurveTo(u+w/n/2,y+h+3+((s*7+i*13)%5),u,y+h);}
 c.closePath();c.fillStyle='#c4d5e2';c.fill();
 c.fillStyle='#f3f8fc';c.beginPath();c.roundRect(x+1,y+1,w-3,h-2,3);c.fill();
 const g=axis?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);
 g.addColorStop(0,'#ffffff');g.addColorStop(.49,'#f6fafd');g.addColorStop(.51,'#d6e3ed');g.addColorStop(1,'#e4edf4');
 c.fillStyle=g;c.fillRect(x+1,y+1,w-3,h-2);
 c.strokeStyle='#b4c8d899';c.lineWidth=1;c.beginPath();
 for(let v=y+11,k=0;v<y+h-3;v+=13,k++){const u=x+5+((s+k*29)%23);c.moveTo(u,v);c.lineTo(Math.min(x+w-5,u+w*(.25+((s+k*7)%5)*.09)),v);}
 c.stroke();
 c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();if(axis){c.moveTo(x+w/2,y+2);c.lineTo(x+w/2,y+h-3);}else{c.moveTo(x+3,y+h/2);c.lineTo(x+w-3,y+h/2);}c.stroke();
}
// A front gable: the slope sheds snow down to its bargeboards, so the white edge
// climbs to the peak and the timbered face underneath stays bare.
function gabled(c,x,y,w,h,s,[ax,ay,left,right,base]){
 c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(right,base);c.lineTo(ax,ay);c.lineTo(left,base);c.closePath();c.clip();
 roofSnow(c,x,y,w,Math.max(h,base-y+4),s,true);
 // Shade gathers in the two valleys above the slopes.
 c.strokeStyle='#b9cddc70';c.lineWidth=13;c.beginPath();c.moveTo(left,base-3);c.lineTo(ax,ay-3);c.lineTo(right,base-3);c.stroke();c.restore();
 const n=Math.max(3,Math.round(Math.hypot(ax-left,base-ay)/15));
 for(const [ink,lift] of [['#bccfdd',1.6],['#fbfdff',-1.6]]){
  c.fillStyle=ink;c.beginPath();c.moveTo(left-2,base+lift-4);c.lineTo(ax,ay+lift-6);c.lineTo(right+2,base+lift-4);
  // The lip droops a little unevenly between rafters.
  for(const [u,v,p,q] of [[right+2,base,ax,ay],[ax,ay,left-2,base]])for(let i=0;i<n;i++){const t=(i+.5)/n,e=(i+1)/n;c.quadraticCurveTo(u+(p-u)*t,v+(q-v)*t+lift+4.5+((s*5+i*11)%4),u+(p-u)*e,v+(q-v)*e+lift+2);}
  c.closePath();c.fill();
 }
}
function house(c,b){
 const {x,y,w,h,id,type}=b,s=[...id].reduce((n,k)=>n+k.charCodeAt(0),0);
 // Walls, doors, windows and fascias stay clear.
 c.globalCompositeOperation='destination-out';c.fillStyle='#000';
 for(const p of b.parts)c.fillRect(p.x-2,p.y-2,p.w+4,p.h+5);
 c.globalCompositeOperation='source-over';
 if(id==='home'){gabled(c,x-2,y-2,168,151,s,[x+82,y+120,x-1,x+166,y+168]);gabled(c,x+165,y-2,60,101,s+3,[x+194,y+99,x+164,x+224,y+127]);roofSnow(c,x+50,y+167,48,15,s,false);roofSnow(c,x+170,y+125,52,16,s,false);}
 else if(id==='grandma'){roofSnow(c,x-2,y-2,w+4,h-58,s,false);roofSnow(c,x+w-2,y+88,62,64,s,false);roofSnow(c,x+105,y+h-36,50,20,s,true);}
 else if(id.endsWith('Garage'))roofSnow(c,x-2,y-2,w+4,h-33,s,false);
 else if(type==='church'){
  const mx=x+w/2;roofSnow(c,x+12,y+230,w-24,38,s,false);roofSnow(c,x+34,y+276,w-68,24,s,true);roofSnow(c,x+34,y+212,w-68,17,s,true);
  c.fillStyle='#f1f7fb';for(const u of [mx-62,mx-59])c.fillRect(u,y+94,122,5);for(let u=mx-45;u<mx+45;u+=18)c.fillRect(u-1,y+57,12,4);
  c.beginPath();c.moveTo(mx-1,y+27);c.lineTo(mx-8,y+68);c.lineTo(mx-28,y+65);c.closePath();c.fill();
 }else{
  const axis=(type==='house'||type==='cottage')&&s%3!==0;
  if(b.front)roofSnow(c,x+2,y+2,w-4,h-b.front-3,s,false);else roofSnow(c,x+6,y+6,w-12,h-(type==='foundry'||type==='barn'||type==='warehouse'?46:52),s,axis);
 }
 if(id==='grandma'){snowyShrub(c,x+224,y+h+4,25,0);snowyShrub(c,x+254,y+h+4,22,2);}
 if(b.cuts){c.globalCompositeOperation='destination-out';c.beginPath();for(const [u,v,q,z] of b.cuts){if(z)c.rect(u-2,v-2,q+4,z+4);else{c.moveTo(u+q+2,v);c.arc(u,v,q+2,0,TAU);}}c.fill();c.globalCompositeOperation='source-over';c.fillStyle='#f5fafd';for(const [u,v,q,z] of b.cuts)if(z)c.fillRect(u-2,v-6,q+4,6);}
 // Cut the skylights, dormers and vents back out, then dress the sills.
 for(const p of b.panes){
  c.globalCompositeOperation='destination-out';c.fillRect(p.x-4,p.y-4,p.w+8,p.h+7);c.globalCompositeOperation='source-over';
  c.fillStyle='#f5fafd';c.beginPath();c.roundRect(p.x-4,p.y+p.h-1,p.w+8,4,2);c.fill();
  if(p.y<y+h-60){c.beginPath();c.roundRect(p.x-5,p.y-7,p.w+10,5,2);c.fill();}
 }
 if(type==='house'||type==='cottage'){
  c.globalCompositeOperation='destination-out';c.fillRect(x+w-36,y+17,19,27);c.globalCompositeOperation='source-over';
  c.fillStyle='#fbfdff';c.beginPath();c.roundRect(x+w-39,y+13,25,6,3);c.fill();
 }
}
// One flat composite per pass: overlapping roads never double up at a junction.
const sheets={};
function pressed(c,alpha,paint,use='tile'){
 const scratch=sheets[use]??=canvasOf(1,1);if(scratch.width!==c.canvas.width||scratch.height!==c.canvas.height){scratch.width=c.canvas.width;scratch.height=c.canvas.height;}
 const s=scratch.getContext('2d');s.save();s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,scratch.width,scratch.height);s.setTransform(c.getTransform());
 s.lineCap=s.lineJoin='round';s.strokeStyle=s.fillStyle='#000';paint(s);s.restore();
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.globalAlpha=alpha;c.drawImage(scratch,0,0);c.restore();
}
// Traffic does not run on rails: each wheel path drifts a little and breaks up.
const worn=new Map();
function path2(points,d){
 const key=d.toFixed(1);let set=worn.get(points);if(!set)worn.set(points,set=new Map());
 let out=set.get(key);if(out)return out;out=[];const n=seed(points[0].x+d*9,points[0].y);let run=0;
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],len=Math.hypot(q.x-p.x,q.y-p.y);if(!len)continue;const steps=Math.max(1,Math.round(len/34));
  for(let k=i>1?1:0;k<=steps;k++){const u=k/steps,at=run+len*u,sway=d+Math.sin(at*.0131+n%7)*4.2+Math.sin(at*.031+n%5)*2.2;out.push({x:p.x+(q.x-p.x)*u-(q.y-p.y)/len*sway,y:p.y+(q.y-p.y)*u+(q.x-p.x)/len*sway});}
  run+=len;
 }
 set.set(key,out);return out;
}
const gardenPaths=buildings.filter(b=>b.type==='house').map(b=>[{x:b.x+b.w/2,y:b.y+b.h+4},{x:b.x+b.w/2+3,y:b.y+b.h+34},{x:b.x+b.w/2-1,y:b.y+b.h+68}]);
function paintTown(c,a){
 drifts(c,a);c.lineJoin=c.lineCap='round';
 const list=town.filter(r=>near(r.points,r.width/2+30,a));
 // Ploughed lips against the kerb, then a thinner, dirtier sheet on the tarmac.
 c.strokeStyle='#bfd0dd';for(const r of list)if(!r.driveway)ribbon(c,r.points,r.width+7);
 c.strokeStyle='#ffffff';for(const r of list)if(!r.driveway)ribbon(c,r.points,r.width+2);
 c.strokeStyle=c.fillStyle='#e3e9ef';for(const r of list)ribbon(c,r.points,r.width-7);
 for(const p of junctionPatches)if(p.surface==='road'&&near(p.points,10,a)){c.beginPath();path(c,p.points);c.fill();}
 c.globalCompositeOperation='destination-out';c.strokeStyle='#000';
 pressed(c,.13,s=>{for(const r of list)if(!r.driveway)ribbon(s,r.points,r.width-14);});
 const wheels=(s,w,dash,shift)=>{s.setLineDash(dash);s.lineCap=dash.length?'butt':'round';for(const [n,r] of list.entries())if(!r.driveway)for(const lane of [-1,1])for(const wheel of [-1,1]){s.lineDashOffset=n*37+lane*50+wheel*23+shift;ribbon(s,path2(r.points,lane*r.width*.235+wheel*12),w);}s.setLineDash([]);};
 pressed(c,.17,s=>{for(const r of list)if(!r.driveway)for(const lane of [-1,1])ribbon(s,path2(r.points,lane*r.width*.235),41);});
 pressed(c,.2,s=>wheels(s,14,[],0));
 pressed(c,.3,s=>wheels(s,7.5,[190,34,90,60],0));
 pressed(c,.22,s=>wheels(s,4.5,[70,120,150,45],80));
 for(const r of lanes)if(near(r.points,60,a)){c.globalAlpha=.14;ribbon(c,r.points,r.width*.6);c.globalAlpha=1;wander(c,r.points,a,3);}
 for(const p of gardenPaths)if(near(p,20,a))wander(c,p,a,1);
 // Swept doorsteps.
 for(const room of Object.values(INTERIORS)){
  const p=room.door;if(!p||p.x<a.left-60||p.x>a.right+60||p.y<a.top-60||p.y>a.bottom+60)continue;
  c.save();c.translate(p.x,p.y+2);c.scale(1,.7);const g=c.createRadialGradient(0,0,12,0,0,44);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-46,-46,92,92);c.restore();
 }
 // Water, solid clutter and fence lines are never buried.
 c.fillStyle='#000';c.beginPath();for(const w of [...waters,...RIVER])if(near(w,20,a)){path(c,w);c.closePath();}c.fill();if(a.right>RIVERSIDE)eastBare(c,a);
 c.fillRect(a.left,NATURE.top-14,Math.max(0,Math.min(a.right,NATURE.fenceEnd)-a.left),18);
 for(const x of [NATURE.entrance.x-27,NATURE.entrance.x+27])c.fillRect(x-10,NATURE.top-18,20,35);
 const f=SCHOOL_FIELD;c.lineWidth=3;c.strokeRect(f.x,f.y,f.w,f.h);
 for(const t of TYRE_ISLANDS){c.beginPath();c.arc(t.x,t.y,t.r+9,0,TAU);c.fill();}
 for(const [x,y] of [[7520,335],[7525,365],[7560,330],[7600,330],[7500,420]]){c.beginPath();c.arc(x,y,18,0,TAU);c.fill();}
 for(const b of CONTAINERS)c.fillRect(b.x-1,b.y-1,b.w+2,b.h+2);
 const k=CROSS;if(k.x>a.left-120&&k.x<a.right+120&&k.y>a.top-120&&k.y<a.bottom+120){
  c.fillRect(k.x-19,k.y-66,38,138);c.fillRect(k.x-48,k.y-36,96,34);
  c.globalAlpha=.5;for(let i=0;i<4;i++){const rr=57+i*12;c.beginPath();for(let j=0;j<=8;j++){const t=j*TAU/8+TAU/16;c.lineTo(k.x+Math.cos(t)*rr,k.y+Math.sin(t)*rr);}c.lineWidth=2.5;c.stroke();}c.globalAlpha=1;
 }
 c.globalCompositeOperation='source-over';
 const br=NATURE.bridge;
 if(br.y+br.h>a.top&&br.y<a.bottom){
  for(let y=br.y+1;y<br.y+br.h;y+=15)for(const side of [-1,1]){c.fillStyle='#edf4f8';c.fillRect(br.x+(side<0?-br.w/2+2:9),y+1,br.w/2-11,12);}
  c.globalCompositeOperation='destination-out';wander(c,[{x:br.x,y:br.y-20},{x:br.x,y:br.y+br.h+20}],a,2);c.globalCompositeOperation='source-over';
 }
 c.fillStyle='#f8fbfd';if(k.x>a.left-120&&k.x<a.right+120){c.beginPath();c.roundRect(k.x-18,k.y-67,36,7,3);c.roundRect(k.x-49,k.y-37,31,6,3);c.roundRect(k.x+18,k.y-37,31,6,3);c.fill();}
 for(const b of CONTAINERS)if(b.id!=='skyline-vault'&&b.x<a.right&&b.x+b.w>a.left&&b.y<a.bottom&&b.y+b.h>a.top)roofSnow(c,b.x+3,b.y+3,b.w-6,b.h-(b.w>b.h?16:20),b.w,b.h>b.w);
 // Garden walls and hedges stand up out of the snow.
 for(const [n,b] of buildings.entries()){
  if(b.x-60>a.right||b.x+b.w+90<a.left||b.y-60>a.bottom||b.y+b.h+110<a.top)continue;const {x,y,w,h}=b;
  if(b.type==='house'){
   for(const [ink,d,wide] of [['#a9bccb',3,6],['#cbbfae',0,5],['#fafcfe',-1.6,4]]){c.strokeStyle=ink;c.lineWidth=wide;c.lineCap='round';c.beginPath();
    c.moveTo(x-22,y-20+d);c.lineTo(x-22,y+h+62+d);c.lineTo(x+w/2-30,y+h+62+d);c.moveTo(x+w/2+30,y+h+62+d);c.lineTo(x+w+22,y+h+62+d);c.lineTo(x+w+22,y-20+d);c.stroke();}
   for(let i=0;i<3;i++)snowyShrub(c,x+6+i*20,y+h+27,11,n+i);for(let i=0;i<2;i++)snowyShrub(c,x+w-8-i*21,y+h+30,13,n);
  }else if(b.id==='grandma')for(const u of [26,57,186,216])snowyShrub(c,x+u,y+h+39,12,2);
 }
 if(a.right>RIVERSIDE)eastSnow(c,a,roofSnow);
 for(const b of buildings)if(b.x-12<a.right&&b.x+b.w+75>a.left&&b.y-12<a.bottom&&b.y+b.h+12>a.top)house(c,b);
}
function paintTrack(c,a){
 drifts(c,a);c.lineJoin=c.lineCap='round';
 // Racing needs an honest road edge: kerbs are swept and the line is black.
 c.globalCompositeOperation='destination-out';c.strokeStyle='#000';
 c.globalAlpha=.93;ribbon(c,trackPoints,CIRCUIT.roadWidth+20);c.globalAlpha=1;
 c.globalCompositeOperation='source-over';c.strokeStyle='#e6edf2';c.globalAlpha=.5;ribbon(c,trackPoints,CIRCUIT.roadWidth-8);c.globalAlpha=1;
 c.globalCompositeOperation='destination-out';
 for(const [d,w,k] of [[0,CIRCUIT.roadWidth*.52,.5],[-18,9,.5],[18,9,.5],[4,9,.4]]){c.globalAlpha=k;ribbon(c,d?offset(trackPoints,d):trackPoints,w);}
 c.globalAlpha=1;c.fillStyle='#000';c.fillRect(715,1555,1370,120);c.fillRect(2230,180,250,230);
 c.lineWidth=20;c.strokeRect(90,95,2420,1610);c.globalCompositeOperation='source-over';
}

// ---- Tiles ------------------------------------------------------------------
const SIZE=512,PX=256,PAD=2,LIMIT=60;
const caches={town:new Map(),track:new Map()};
export const snowStats={tiles:0,painted:0,marks:0};
function tile(kind,i,j,make=true){
 const cache=caches[kind],key=i+','+j;let art=cache.get(key);if(!art&&!make)return null;
 if(art){cache.delete(key);cache.set(key,art);return art;}
 if(cache.size>=LIMIT){const old=cache.keys().next().value;art=cache.get(old);cache.delete(old);}else art=canvasOf(PX+2*PAD,PX+2*PAD);
 const c=art.getContext('2d'),k=PX/SIZE,m=PAD/k+2;
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,art.width,art.height);
 c.setTransform(k,0,0,k,PAD-i*SIZE*k,PAD-j*SIZE*k);
 (kind==='town'?paintTown:paintTrack)(c,{left:i*SIZE-m,top:j*SIZE-m,right:(i+1)*SIZE+m,bottom:(j+1)*SIZE+m});
 c.restore();cache.set(key,art);snowStats.painted++;return art;
}

// ---- Melt pattern -----------------------------------------------------------
// Smooth repeating noise. A point is white once the depth passes its value,
// so snow arrives as patches that join up and leaves as patches that shrink.
const N=256,CELL=2.4;let field,melt,dots,meltAt=-1,spread;
function noise(){
 field=new Float32Array(N*N);let lo=9,hi=-9;
 for(const [step,amp] of [[64,.2],[32,.24],[16,.25],[8,.2],[4,.13]]){
  const n=N/step,v=new Float32Array(n*n),r=random(step*991+7);for(let i=0;i<v.length;i++)v[i]=r();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x/step,w=y/step,i=u|0,j=w|0,s=(t=>t*t*(3-2*t)),fx=s(u-i),fy=s(w-j),a=v[j*n+i],b=v[j*n+(i+1)%n],c=v[(j+1)%n*n+i],d=v[(j+1)%n*n+(i+1)%n];
   field[y*N+x]+=amp*((a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy);
  }
 }
 for(const v of field){lo=Math.min(lo,v);hi=Math.max(hi,v);}
 for(let i=0;i<field.length;i++)field[i]=(field[i]-lo)/(hi-lo);
}
// Most of the noise sits near its middle, so a plain threshold would flip nearly
// the whole town at once. This finds the threshold that whitens a given share of
// the ground, so the white spreads as evenly as the depth does.
const softness=at=>.16+.42*(1-at),edgeAt=at=>at*(1.02+softness(at))-.02;
function threshold(share){
 spread??=Array.from({length:65},(_,n)=>{const at=n/64,soft=softness(at),edge=edgeAt(at);let s=0,k=0;for(let i=0;i<field.length;i+=17,k++){const u=clamp((edge-field[i])/soft);s+=u*(1.35-.35*u);}return s/k;});
 if(share>.96){const at=threshold(.96);return at+(1-at)*(share-.96)/.04;}
 let n=1;while(n<64&&spread[n]<share)n++;
 const at=(n-1+clamp((share-spread[n-1])/Math.max(1e-6,spread[n]-spread[n-1])))/64;
 return at;
}
function meltPattern(depth,exact){
 if(!field)noise();
 const at=exact?depth:threshold(Math.round(depth*512)/512);if(melt&&at===meltAt)return melt;
 melt??=canvasOf(N,N);meltAt=at;
 const c=melt.getContext('2d'),img=dots??=c.createImageData(N,N),d=img.data,soft=softness(at),edge=edgeAt(at);
 for(let i=0;i<field.length;i++){const u=clamp((edge-field[i])/soft);d[i*4+3]=255*u*(1.35-.35*u);}
 c.putImageData(img,0,0);return melt;
}
// Tarmac holds its warmth: roads whiten last and clear first.
const widths=[...new Set(town.map(r=>r.width))];
function thaw(c,depth,a,kind){
 const k=Math.min(1,(1-depth)*1.25);if(k<.04||kind!=='town')return;
 pressed(c,k*.86,s=>{
  for(const w of widths){s.beginPath();let any=false;for(const r of town)if(r.width===w&&!r.driveway&&near(r.points,w/2,a)){any=true;path(s,r.points);}if(any){s.lineWidth=w-6;s.stroke();}}
  for(const p of junctionPatches)if(p.surface==='road'&&near(p.points,10,a)){s.beginPath();path(s,p.points);s.closePath();s.fill();}
 },'frame');
}
function thin(c,depth,a,kind='town',exact=false){
 thaw(c,depth,a,kind);c.save();c.globalCompositeOperation='destination-in';
 const p=c.createPattern(meltPattern(depth,exact),'repeat');p.setTransform(new DOMMatrix().scale(CELL));
 c.fillStyle=p;c.fillRect(a.left,a.top,a.right-a.left,a.bottom-a.top);c.restore();
}

// ---- Tyre tracks and footprints ---------------------------------------------
const MAX_TYRE=2400,MAX_FOOT=1300;
const tyres=[],feet=[],movers=new WeakMap();let tyreAt=0,footAt=0,filled=0,last=0,scene=null;
const put=(list,at,max,v)=>{list[at%max]=v;return at+1;};
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function rolled(p,v,exact){
 const shape=bodyShape(p),two=p.type==='bike'||p.type==='moto'||!!p.pedals||p.pedals===0,m=movers.get(p),h0=p.a||0;
 // Traffic noses about as it steers; its rear axle follows more calmly.
 const a=m&&!exact?m.a+turn(m.a,h0)*.22:h0,ca=Math.cos(a),sa=Math.sin(a),back=two?-22:-shape.length*.31;
 const x=p.x+ca*back,y=p.y+sa*back,h=two?0:shape.width*.39;
 if(!m){movers.set(p,{x,y,ca,sa,a});return;}
 const d=Math.hypot(x-m.x,y-m.y);if(d<8)return;
 if(d<95&&(p.x>v.left&&p.x<v.right&&p.y>v.top&&p.y<v.bottom))for(const s of two?[0]:[-1,1])
  tyreAt=put(tyres,tyreAt,MAX_TYRE,{x:m.x-m.sa*h*s,y:m.y+m.ca*h*s,u:x-sa*h*s,v:y+ca*h*s,w:two?2.6:p.type==='f1'?8:5.6,at:filled});
 m.x=x;m.y=y;m.a=a;m.ca=ca;m.sa=sa;
}
// Called by whatever draws a person or an animal, with where they really stand.
// Somebody rolling leaves one thin line; the moment he steps, footprints again.
export function tread(p,x=p.x,y=p.y,size=1,wheels=false){
 if(!scene)return;const m=movers.get(p);
 if(!m){movers.set(p,{x,y,side:1});return;}
 const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);
 if(wheels){if(d<6)return;if(d<60&&!p.hop?.lift)tyreAt=put(tyres,tyreAt,MAX_TYRE,{x:m.x,y:m.y,u:x,v:y,w:1.9,at:filled});m.x=x;m.y=y;return;}
 if(d<13*size)return;
 if(d<60&&!p.hop?.lift){const a=Math.atan2(dy,dx);m.side=-m.side;footAt=put(feet,footAt,MAX_FOOT,{x,y,a,side:m.side,size,at:filled});}
 m.x=x;m.y=y;
}
// Four little wheels that point wherever they are pushed leave two thin lines.
export function runners(key,x,y,half=11,facing=null){
 if(!scene)return;const m=movers.get(key);if(!m){movers.set(key,{x,y,a:null});return;}
 const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(d<5)return;if(d>60){Object.assign(m,{x,y,a:null});return;}
 const to=facing??Math.atan2(dy,dx),a=facing??(m.a==null?to:m.a+turn(m.a,to)*.45),was=m.a??a;
 for(const s of [-1,1])tyreAt=put(tyres,tyreAt,MAX_TYRE,{x:m.x-Math.sin(was)*half*s,y:m.y+Math.cos(was)*half*s,u:x-Math.sin(a)*half*s,v:y+Math.cos(a)*half*s,w:2.6,at:filled});
 Object.assign(m,{x,y,a});
}
function cut(c,v){
 const bands=[[],[],[]],steps=[[],[],[]],band=q=>{const k=(filled-q.at)*3;return k<3?k|0:-1;};let marks=0;
 for(const q of tyres){const b=band(q);if(b<0||Math.max(q.x,q.u)<v.left||Math.min(q.x,q.u)>v.right||Math.max(q.y,q.v)<v.top||Math.min(q.y,q.v)>v.bottom)continue;bands[b].push(q);marks++;}
 for(const q of feet){const b=band(q);if(b<0||q.x<v.left||q.x>v.right||q.y<v.top||q.y>v.bottom)continue;steps[b].push(q);marks++;}
 snowStats.marks=marks;if(!marks)return;
 c.save();c.lineCap='round';
 for(let i=0;i<3;i++){
  const strength=1-i*.3;
  for(const pass of [0,1]){
   // First press a cool shadow into the snow, then open it down to the ground.
   c.globalCompositeOperation=pass?'destination-out':'source-atop';c.globalAlpha=strength*(pass?.74:.8);c.strokeStyle=c.fillStyle=pass?'#000':'#9fb6c8';
   for(const w of [1.9,2.6,5.6,8]){let any=false;c.beginPath();for(const q of bands[i])if(q.w===w){any=true;c.moveTo(q.x,q.y+(pass?0:-.8));c.lineTo(q.u,q.v+(pass?0:-.8));}if(any){c.lineWidth=w+(pass?-.4:2.2);c.stroke();}}
   if(steps[i].length){c.beginPath();for(const q of steps[i])prints(c,q.x,q.y-(pass?0:.7),q.a,q.side,q.size*(pass?.92:1.25));c.fill();}
  }
 }
 c.restore();
}

// ---- One frame --------------------------------------------------------------
let layer;
// Lying snow is soft, so a phone that is struggling can have it a little softer.
let pace=16,stamp=0,detail=1;
function sharp(){
 const now=performance.now(),d=now-stamp;stamp=now;
 if(d>0&&d<200){pace+=(d-pace)*.02;if(detail===1&&pace>24){detail=.68;pace=16;}}
 return detail;
}
// One missing tile per call, so driving somewhere new never costs a long frame.
function ahead(kind,x0,y0,x1,y1){
 for(let j=Math.floor(y0/SIZE);j<=Math.floor(y1/SIZE);j++)for(let i=Math.floor(x0/SIZE);i<=Math.floor(x1/SIZE);i++)if(!caches[kind].has(i+','+j)){tile(kind,i,j);return;}
}
export function forgetSnow(a){for(let j=Math.floor(a.top/SIZE);j<=Math.floor(a.bottom/SIZE);j++)for(let i=Math.floor(a.left/SIZE);i<=Math.floor(a.right/SIZE);i++)caches.town.delete(i+','+j);}
export function resetSnow(){tyres.length=feet.length=0;tyreAt=footAt=0;}
export function drawSnow(c,g,camera,w,h,vehicles){
 const {wet:depth,rain:fall}=g.clock.light,dt=Math.max(0,Math.min(.2,g.time-last));last=g.time;
 const kind=g.circuit.active?'track':'town';
 if(depth<.02||g.interior){
  // The first flakes are the cue to get the white town ready, a tile a frame.
  if(fall&&!g.interior)ahead(kind,camera.x-w/2/camera.zoom,camera.y-h/2/camera.zoom,camera.x+w/2/camera.zoom,camera.y+h/2/camera.zoom);
  if(scene&&!g.interior){resetSnow();scene=null;}return;
 }
if(scene!==kind){resetSnow();scene=kind;}
 filled+=dt*(fall*.022+.0016);
 const m=26/camera.zoom,v={left:camera.x-w/2/camera.zoom-m,right:camera.x+w/2/camera.zoom+m,top:camera.y-h/2/camera.zoom-m,bottom:camera.y+h/2/camera.zoom+m};
 const wide={left:v.left-160,right:v.right+160,top:v.top-160,bottom:v.bottom+160};
 for(const p of vehicles)if(p&&!p.hidden&&p.alpha!==0&&p.model!=='sleigh')rolled(p,wide,p===g.actor);
 const uw=v.right-v.left,uh=v.bottom-v.top,k=Math.min(camera.zoom,1300/uw,1300/uh)*sharp();
 layer??=canvasOf(1,1);const lw=Math.ceil(uw*k),lh=Math.ceil(uh*k);
 if(layer.width!==lw||layer.height!==lh){layer.width=lw;layer.height=lh;}
 const l=layer.getContext('2d');l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.globalAlpha=1;l.clearRect(0,0,lw,lh);
 l.setTransform(k,0,0,k,-v.left*k,-v.top*k);
 let made=0;
 for(let j=Math.floor(v.top/SIZE);j<=Math.floor(v.bottom/SIZE);j++)for(let i=Math.floor(v.left/SIZE);i<=Math.floor(v.right/SIZE);i++){
  const had=snowStats.painted,art=tile(kind,i,j,depth>.12||!made);if(snowStats.painted>had)made++;
  if(art)l.drawImage(art,PAD,PAD,PX,PX,i*SIZE,j*SIZE,SIZE,SIZE);
 }
 if(!made)ahead(kind,v.left-230,v.top-230,v.right+230,v.bottom+230);
 cut(l,v);
 if(depth<.97)thin(l,depth,v,kind);
 snowStats.tiles=caches[kind].size;
 c.save();c.globalAlpha=.95;c.drawImage(layer,v.left,v.top,lw/k,lh/k);c.restore();
}
// Whilton Mill as seen from the lane is a small picture of the whole circuit. It
// gets the same white fields and swept road as the real one, melting in step.
let mill,millNow,millDepth=-1;
export function drawMillSnow(c,g){
 const depth=g.clock.light.wet;if(depth<.02)return;const {x,y,scale}=CIRCUIT_OVERVIEW,w=Math.ceil(CIRCUIT.width*scale),h=Math.ceil(CIRCUIT.height*scale);
 if(!mill){mill=canvasOf(w,h);const m=mill.getContext('2d');m.scale(scale,scale);paintTrack(m,{left:0,top:0,right:CIRCUIT.width,bottom:CIRCUIT.height});}
 let art=mill;
 if(depth<.97){
  millNow??=canvasOf(w,h);art=millNow;const now=Math.round(depth*50)/50;
  if(now!==millDepth){millDepth=now;const m=millNow.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.drawImage(mill,0,0);m.globalCompositeOperation='destination-in';m.setTransform(1,0,0,1,-x,-y);const p=m.createPattern(meltPattern(now),'repeat');p.setTransform(new DOMMatrix().scale(CELL));m.fillStyle=p;m.fillRect(x,y,w,h);}
 }
 c.save();c.globalAlpha=.95;c.drawImage(art,x,y);c.restore();
}
// The faint trace that never quite goes. Baked into each ground tile with the
// same melt pattern, so the last thaw settles onto it without a visible step.
let bake;
export function dustGround(c,a,scale,depth=.13){
 const w=a.right-a.left,h=a.bottom-a.top;if(w>1400||h>1400)return;
 const k=scale*.6,pw=Math.ceil(w*k),ph=Math.ceil(h*k);
 bake??=canvasOf(pw,ph);if(bake.width<pw)bake.width=pw;if(bake.height<ph)bake.height=ph;
 const p=bake.getContext('2d');p.save();p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,bake.width,bake.height);p.setTransform(k,0,0,k,-a.left*k,-a.top*k);
 paintTown(p,a);thin(p,depth,a,'town',true);p.restore();
 c.save();c.globalAlpha=.6;c.drawImage(bake,0,0,pw,ph,a.left,a.top,pw/k,ph/k);c.restore();
}

// ---- In the air -------------------------------------------------------------
function hash(x){x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296;}
let puff;
function puffSprite(){
 if(puff)return puff;puff=canvasOf(48,48);const c=puff.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);
 g.addColorStop(0,'#ffffffe6');g.addColorStop(.45,'#f3f8fc99');g.addColorStop(1,'#e6eff600');c.fillStyle=g;c.fillRect(0,0,48,48);return puff;
}
// Three depths of flake, anchored to the world like the summer drops were.
// The wind leans and lulls, so it reads as flurries rather than a curtain.
export function drawFlurry(c,g,area,reduced=false){
 const fall=g.clock.light.rain;if(!fall||g.interior)return;
 const t=g.time,view=(area.right-area.left)*(area.bottom-area.top);
 const gust=reduced?0:Math.sin(t*.21)*.6+Math.sin(t*.53+1)*.3+.35;
 c.save();
 for(const [size,r,drop,drift,rate,ink,share] of [[46,1.5,66,26,.2,'#f6fafdd0',.44],[64,2.5,118,44,.26,'#fffffff0',.38],[112,4.2,205,78,.34,'#ffffffd8',.18]]){
  const cells=view/(size*size),cap=1050*share,keep=Math.min(1,cap/cells)*(.12+.88*fall)*(reduced?.4:1);
  c.fillStyle=ink;c.beginPath();
  for(let j=Math.floor((area.top-20)/size);j<=(area.bottom+drop)/size;j++)for(let i=Math.floor((area.left-drift*2)/size);i<=(area.right+drift*2)/size;i++){
   const key=Math.imul(i,1597334677)^Math.imul(j,3812015801)^size;
   if(hash(key+5)>keep)continue;
   const s=hash(key+8),time=t*rate*(.8+s*.4)+hash(key+1),cycle=Math.floor(time),u=time-cycle,id=key+Math.imul(cycle,15731);
   const x=(i+hash(id+3))*size+(u-.5)*drift*(gust*2)+Math.sin(u*7+s*9)*6,y=(j+hash(id+4))*size-(1-u)*drop;
   const q=r*(.7+s*.6)*Math.min(1,u*7,(1-u)*6);if(q<.2)continue;
   c.moveTo(x+q,y);c.arc(x,y,q,0,TAU);
  }
  c.fill();
 }
 c.restore();
 // Flakes vanish on the lakes with the faintest ring.
 if(!reduced&&area.bottom>5750)for(let i=0;i<14;i++){
  const n=hash(i*77+Math.floor(t*.8+i*.31)),m=hash(i*31+Math.floor(t*.8+i*.31)*7),x=area.left+n*(area.right-area.left),y=area.top+m*(area.bottom-area.top);
  if(isWater(x,y))ripple(c,x,y,5,(t*.8+i*.31)%1,fall*.5);
 }
}
// Powder thrown by tyres: small and wet over slush, a rolling cloud behind
// anything quick. Its own bounded pool, so gameplay particles are untouched.
const pools=new WeakMap();
export function drawPowder(c,g,v,cars,reduced=false){
 const depth=g.clock.light.wet;if(depth<.12||g.interior)return;
 let s=pools.get(g);const now=g.time;
 if(!s){s={time:now,seen:new WeakMap(),pool:[],next:0};pools.set(g,s);}
 const dt=Math.max(0,now-s.time);s.time=now;
 if(dt>0&&dt<.2)for(const p of cars){
  if(p.x<v.left-60||p.x>v.right+60||p.y<v.top-60||p.y>v.bottom+60)continue;
  let m=s.seen.get(p);if(!m){s.seen.set(p,{x:p.x,y:p.y,n:0,side:1});continue;}
  const vx=(p.x-m.x)/dt,vy=(p.y-m.y)/dt,speed=Math.hypot(vx,vy);m.x=p.x;m.y=p.y;
  if(speed<45||speed>1300)continue;
  const ca=Math.cos(p.a),sa=Math.sin(p.a),slide=Math.abs(-sa*vx+ca*vy)/speed,power=depth*clamp((speed-45)/330+slide*.6);
  m.n+=dt*power*46;if(m.n<1)continue;const shape=bodyShape(p);
  while(m.n>=1){
   m.n--;const d=s.pool[s.next++%150]??={},r=hash(s.next),side=m.side=-m.side;
   d.x=p.x-ca*shape.length*.4-sa*shape.width*.4*side;d.y=p.y-sa*shape.length*.4+ca*shape.width*.4*side;
   d.vx=vx*.1-sa*side*(8+r*26);d.vy=vy*.1+ca*side*(8+r*26);d.t=now;d.life=.42+r*.5+power*.35;d.size=5+r*6+power*7;d.power=.3+.4*power;
  }
 }
 if(reduced)return;
 c.save();const art=puffSprite();
 for(const d of s.pool){
  const age=now-d.t;if(age<0||age>=d.life)continue;
  const u=age/d.life,q=d.size*(.7+u*1.5),x=d.x+d.vx*age,y=d.y+d.vy*age-u*7;
  c.globalAlpha=d.power*(1-u)*Math.min(1,depth*1.6);c.drawImage(art,x-q,y-q,q*2,q*2);
 }
 c.restore();
}
// Breath and idling exhausts, a pure function of time: nothing to simulate.
export function vapour(c,x,y,a,key,time,size=1){
 const u=(time*.42+(key%97)/97)%1;if(u>.42)return;const k=u/.42,q=(3+k*7)*size,d=(7+k*9)*size;
 c.save();c.globalAlpha*=.42*Math.sin(Math.PI*Math.min(1,k*1.15+.05))**.8*(1-k*.3);c.drawImage(puffSprite(),x+Math.cos(a)*d-q,y+Math.sin(a)*d-k*5-q,q*2,q*2);c.restore();
}
