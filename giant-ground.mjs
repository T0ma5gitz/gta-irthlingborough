// The ground the giant walks on: the borough's own streets, painted onto sheets
// that can be trodden into, knocked about and left that way until the dream ends.
import {BoroughPainter,drawBoroughForeground,drawBoroughDetails,tree,SCENERY_TREES,PADDOCK_TREES,gardenTrees} from './borough-view.mjs?v=141';
import {drawYards,drawOverhead} from './christmas.mjs?v=141';
import {sceneActors} from './east-scenes.mjs?v=141';
import {openSurvey} from './ground-survey.mjs?v=112';
import {RIVER} from './east-plan.mjs?v=141';
import {BRIDGE_STATE,DECK_AREA,GAP,BRIDGE,bridgePoint} from './bridge-state.mjs?v=141';
import {drawTraffic} from './traffic-art.mjs?v=139';
import {drawPoliceCar} from './police-art.mjs?v=139';
import {drawPole} from './street-fixtures.mjs?v=141';
import {coolingTower,chimney} from './power-art.mjs?v=141';
import {turbine} from './pod-art.mjs?v=141';
import {COOLING} from './power-plan.mjs?v=122';
import {drawPrint} from './giant-legs.mjs?v=137';
import {W,H,waters} from './terrain.mjs?v=141';
const TAU=Math.PI*2,SIZE=1024,SCALE=.78,SIDE=Math.ceil(SIZE*SCALE),COLS=Math.ceil(W/SIZE),ROWS=Math.ceil(H/SIZE);
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};
export const dice=seed=>{let s=Math.imul(seed|0,2654435761)|1;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};};
const shade=(hex,k)=>{const n=parseInt(hex.slice(1,7),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`;};
const pond=p=>({p,l:Math.min(...p.map(q=>q.x)),r:Math.max(...p.map(q=>q.x)),t:Math.min(...p.map(q=>q.y)),b:Math.max(...p.map(q=>q.y))}),WET=[...waters,...RIVER].map(pond),HOLE=pond([[GAP.from,-1],[GAP.to,-1],[GAP.to,1],[GAP.from,1]].map(([u,k])=>bridgePoint(u,k*(BRIDGE.half+4))));
export const TREES=[...SCENERY_TREES,...PADDOCK_TREES,...gardenTrees];
export class GiantGround{
 constructor(g){
  this.felled=new Set();
  // A borrowed look at the real town, with nobody in it and nobody home.
  this.g=Object.create(g,{interior:{value:null},circuit:{value:{active:false}},actor:{value:{x:-9e3,y:-9e3}},player:{value:{x:-9e3,y:-9e3}},time:{value:20},felled:{value:this.felled}});
  this.painter=new BoroughPainter();this.tiles=new Map();this.marks=[];this.fallen=false;this.baking=null;this.sprites=new Map();
  this.survey=openSurvey('assets/winter-overview.jpg?v=112');
 }
 key(i,j){return i+','+j;}
 cells({left,top,right,bottom}){const out=[];for(let j=Math.max(0,Math.floor(top/SIZE));j<=Math.min(ROWS-1,Math.floor(bottom/SIZE));j++)for(let i=Math.max(0,Math.floor(left/SIZE));i<=Math.min(COLS-1,Math.floor(right/SIZE));i++)out.push({i,j,key:this.key(i,j)});return out;}
 // One coat a frame: the ground, then what stands on it, then whatever has been
 // done to it since. A sheet is only shown once it has had the lot.
 work(near,ahead){
  if(!this.baking){
   const want=[...this.cells(near),...this.cells(ahead)].find(q=>{const t=this.tiles.get(q.key);return !t||t.stale;});if(!want)return false;
   this.baking={...want,q:canvas(SIDE,SIDE),coat:0,marks:this.marks.length};
  }
  const b=this.baking,c=b.q.getContext('2d',{alpha:false}),x=b.i*SIZE,y=b.j*SIZE,a={left:x-6,top:y-6,right:x+SIZE+6,bottom:y+SIZE+6};
  c.setTransform(SCALE,0,0,SCALE,-x*SCALE,-y*SCALE);c.still=true;const was=BRIDGE_STATE.phase;BRIDGE_STATE.phase=this.fallen?'gone':'whole';
  try{
   c.save();
   if(b.coat===0){this.painter.ground(c,a);c.restore();c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.55;c.fillStyle='#ffe08a';c.fillRect(a.left,a.top,SIZE+12,SIZE+12);}
   else if(b.coat===1){const view={x:x+SIZE/2,y:y+SIZE/2,zoom:1};drawBoroughDetails(c,this.g,0,a);drawYards(c,this.g,a);sceneActors(c,this.g,a,20,()=>{});drawBoroughForeground(c,this.g,view,SIZE+300,SIZE+300);drawOverhead(c,this.g,a);}
   else for(const m of this.marks)if(m.r>x&&m.l<x+SIZE&&m.b>y&&m.t<y+SIZE){this.stamp(c,m);}
   c.restore();
  }catch(e){c.restore();this.trouble=e;}
  BRIDGE_STATE.phase=was;
  if(++b.coat>2){const old=this.tiles.get(b.key);this.tiles.delete(b.key);this.tiles.set(b.key,{q:b.q,i:b.i,j:b.j});if(old)old.q.width=0;this.baking=null;this.trim(near);}
  return true;
 }
 trim(near){if(this.tiles.size<=15)return;const x=(near.left+near.right)/2/SIZE-.5,y=(near.top+near.bottom)/2/SIZE-.5,far=[...this.tiles.entries()].sort((a,b)=>Math.hypot(b[1].i-x,b[1].j-y)-Math.hypot(a[1].i-x,a[1].j-y))[0];far[1].q.width=0;this.tiles.delete(far[0]);}
 ready(area){return this.cells(area).every(q=>this.tiles.has(q.key));}
 draw(c,area){
  for(const {i,j,key} of this.cells(area)){
   const t=this.tiles.get(key),x=i*SIZE,y=j*SIZE;if(t)c.drawImage(t.q,x,y,SIZE+.7,SIZE+.7);else if(this.survey.ready)this.survey.draw(c,{x,y},SIZE);else{c.fillStyle='#a9b489';c.fillRect(x,y,SIZE+1,SIZE+1);}
  }
 }
 // Something that is there for good, or at least for the rest of the minute.
 // Water does not hold a footprint.
 stamp(c,m){
  c.save();for(const w of this.fallen?[...WET,HOLE]:WET){if(w.r<m.l||w.l>m.r||w.b<m.t||w.t>m.b)continue;c.beginPath();c.rect(m.l-9,m.t-9,m.r-m.l+18,m.b-m.t+18);w.p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.clip('evenodd');}
  m.paint(c);c.restore();
 }
 mark(l,t,r,b,paint){const m={l,t,r,b,paint};this.marks.push(m);for(const s of this.tiles.values()){const x=s.i*SIZE,y=s.j*SIZE;if(s.stale||r<x||l>x+SIZE||b<y||t>y+SIZE)continue;const c=s.q.getContext('2d',{alpha:false});c.setTransform(SCALE,0,0,SCALE,-x*SCALE,-y*SCALE);this.stamp(c,m);}}
 again(area){for(const q of this.cells(area)){const t=this.tiles.get(q.key);if(t)t.stale=true;if(this.baking?.key===q.key)this.baking=null;}}
 picture(x,y,w,h,k=.7){const q=canvas(w*k,h*k),c=q.getContext('2d');c.scale(k,k);c.translate(-x,-y);this.draw(c,{left:x,top:y,right:x+w,bottom:y+h});return q;}
 // ---- Little pictures that get used over and over --------------------------------------
 sprite(key,w,h,k,paint){let s=this.sprites.get(key);if(!s){const q=canvas(w*k,h*k),c=q.getContext('2d');c.scale(k,k);c.translate(w/2,h/2);c.still=true;try{paint(c);}catch(e){this.trouble=e;}s={q,w,h};this.sprites.set(key,s);}return s;}
 car(v){return v.law?this.sprite('law'+(Math.sin((v.flash||0)*12)>0),110,70,1.3,c=>drawPoliceCar(c,{x:0,y:0,a:0},v.flash||0)):this.sprite(v.model+v.color,118,66,1.3,c=>drawTraffic(c,{x:0,y:0,a:0,model:v.model,color:v.color}));}
 tree(t,n){const r=Math.round(t.r/6)*6,high=t.christmas?t.height+60:0;return this.sprite('tree'+(t.christmas?t.x:(t.bare?'b':'')+r+'.'+n%5+(t.t>.5)),t.r*2.6+30,Math.max(t.r*2.6+30,high*2),.8,c=>{c.translate(-t.x,-t.y);tree(c,t);});}
 pole(){return this.sprite('pole',30,74,1.2,c=>drawPole(c,{pole:true,px:0,py:20}));}
 tall(b){const t=b.tall,q=canvas(t.w,t.h),c=q.getContext('2d');c.translate(-t.x,-t.y);c.still=true;try{if(b.id==='chimney')chimney(c);else if(b.id==='turbine')turbine(c,this.g,20,0);else coolingTower(c,COOLING[+b.id.slice(-1)]);}catch(e){this.trouble=e;}return q;}
 // ---- What gets left behind --------------------------------------------------------------
 footprint(f,hard=1){
  const R=dice(f.x*7+f.y),c0=Math.cos(f.a),s0=Math.sin(f.a),X=f.x+c0*77,Y=f.y+s0*77,rays=Array.from({length:hard>.8?13:6},()=>{const a=R()*TAU,l=40+R()*(hard>1?190:120),p=[];let q=a,x=X+Math.cos(a-0)*0,y=Y;const u=Math.cos(a-f.a),v=Math.sin(a-f.a),edge=1/Math.hypot(u/165,v/70);x=X+Math.cos(a)*edge;y=Y+Math.sin(a)*edge;p.push([x,y]);for(let i=0;i<4;i++){q=a+(R()-.5)*1.1;x+=Math.cos(q)*l/4;y+=Math.sin(q)*l/4;p.push([x,y]);}return p;}),clods=Array.from({length:30},()=>{const a=R()*TAU,u=Math.cos(a-f.a),v=Math.sin(a-f.a),e=(1.02+R()*.45)/Math.hypot(u/172,v/76);return [X+Math.cos(a)*e,Y+Math.sin(a)*e,2+R()*6,R()];});
  this.mark(X-340,Y-340,X+340,Y+340,c=>{
   c.lineJoin='round';c.lineCap='round';for(const p of rays){for(const [w,col,o] of [[7,'#e9dcbc55',2],[5,'#2a211acc',0]]){c.strokeStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+o,y+o):c.moveTo(x+o,y+o));c.lineWidth=w;c.stroke();}c.lineWidth=2.4;c.strokeStyle='#15100c';c.stroke();}
   drawPrint(c,f.x+3,f.y+5,f.a,f.side,.5,1.13,'#dccba4');drawPrint(c,f.x-2,f.y-2,f.a,f.side,.95,1.05,'#241c16');drawPrint(c,f.x+4,f.y+8,f.a,f.side,1,.97,'#5b4a39');drawPrint(c,f.x+6,f.y+13,f.a,f.side,.45,.9,'#8a745a');
   // The pattern on the bottom of his trainers.
   c.save();c.translate(f.x+4,f.y+8);c.rotate(f.a);c.scale(1,f.side);c.strokeStyle='#2c221a88';c.lineWidth=6;for(let i=0;i<13;i++){const x=-66+i*23,w=i<4?28:i<7?27:44-Math.max(0,i-9)*6;c.beginPath();c.moveTo(x,-w);c.lineTo(x+9,0);c.lineTo(x,w);c.stroke();}c.restore();
   for(const [x,y,r,k] of clods){c.fillStyle='#1d161166';c.fillRect(x-r*.6+2,y-r*.5+3,r*1.4,r*1.2);c.fillStyle=k<.4?'#6b5844':k<.7?'#8d7759':'#4c3d30';c.fillRect(x-r*.7,y-r*.6,r*1.4,r*1.2);}
  });
 }
 bigCrater(x,y,r){
  const R=dice(x*3+y),rays=Array.from({length:22},(_,i)=>{const a=i/22*TAU+R()*.2,p=[[x+Math.cos(a)*70,y+Math.sin(a)*70]];let q=70;while(q<r*(.55+R()*.4)){q+=50+R()*46;const b=a+(R()-.5)*.24;p.push([x+Math.cos(b)*q,y+Math.sin(b)*q]);}return p;}),slabs=Array.from({length:46},()=>{const a=R()*TAU,d=120+R()*r*.5;return [x+Math.cos(a)*d,y+Math.sin(a)*d,10+R()*22,a+R(),R()];});
  this.mark(x-r,y-r,x+r,y+r,c=>{const g=c.createRadialGradient(x,y,40,x,y,r*.75);g.addColorStop(0,'#2b211a99');g.addColorStop(.6,'#4a3a2c55');g.addColorStop(1,'#4a3a2c00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.lineJoin='round';for(const p of rays){c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.strokeStyle='#ecdfc04a';c.lineWidth=11;c.stroke();c.strokeStyle='#1b1410dd';c.lineWidth=6;c.stroke();}
   for(const [u,v,s,a,k] of slabs){c.save();c.translate(u,v);c.rotate(a);c.fillStyle='#120e0b77';c.fillRect(-s/2+3,-s/3+5,s,s*.7);c.fillStyle=k<.5?'#77706a':k<.8?'#8f8275':'#5f5145';c.fillRect(-s/2,-s/3,s,s*.7);c.fillStyle='#ffffff22';c.fillRect(-s/2,-s/3,s,3);c.restore();}});
 }
 scorch(x,y,r){this.mark(x-r,y-r,x+r,y+r,c=>{const g=c.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,'#120e0cd0');g.addColorStop(.5,'#1d171388');g.addColorStop(1,'#1d171300');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);});}
 squash(v){
  const s=this.car(v),R=dice(v.x+v.y*3),bits=Array.from({length:18},()=>[(R()-.5)*130,(R()-.5)*90,2+R()*5,R()]);
  this.mark(v.x-90,v.y-90,v.x+90,v.y+90,c=>{c.translate(v.x,v.y);c.rotate(v.a);c.fillStyle='#17120f66';c.beginPath();c.ellipse(0,3,62,38,0,0,TAU);c.fill();c.drawImage(s.q,-s.w*.54,-s.h*.6,s.w*1.08,s.h*1.2);c.fillStyle='#1a14168c';c.fillRect(-41,-20,82,40);c.strokeStyle='#e9eef266';c.lineWidth=1.6;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-34+i*11,-18);c.lineTo(-40+i*12+(i%3)*6,0);c.lineTo(-32+i*11,18);c.stroke();}
   for(const [x,y,r,k] of bits){c.fillStyle=k<.4?'#cfe3e8':k<.7?'#2a2f34':'#8b9298';c.fillRect(x,y,r,r*.7);}});
 }
 stump(o,a,n){
  const R=dice(o.x+o.y);if(o.pole){this.mark(o.x-80,o.y-80,o.x+80,o.y+80,c=>{c.translate(o.x,o.y);c.rotate(a);c.strokeStyle='#1a1a1c55';c.lineWidth=7;c.beginPath();c.moveTo(0,4);c.lineTo(44,8);c.stroke();c.strokeStyle='#52667e';c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(20,2);c.lineTo(42,-3);c.stroke();c.fillStyle='#484953';c.beginPath();c.arc(46,-4,6,0,TAU);c.fill();c.fillStyle='#f7dbb5';for(let i=0;i<6;i++)c.fillRect(44+R()*18,-10+R()*16,3,2);});return;}
  const s=this.tree(o.tree,n),r=o.r;this.mark(o.x-r*3.4,o.y-r*3.4,o.x+r*3.4,o.y+r*3.4,c=>{c.translate(o.x,o.y);c.rotate(a);c.globalAlpha=.82;c.save();c.translate(r*1.25,0);c.scale(1.1,.86);c.drawImage(s.q,-s.w/2,-s.h/2,s.w,s.h);c.restore();c.globalAlpha=1;c.strokeStyle='#2a1e1555';c.lineWidth=11;c.beginPath();c.moveTo(0,4);c.lineTo(r*1.5,6);c.stroke();c.strokeStyle='#6d5038';c.lineWidth=8;c.beginPath();c.moveTo(0,0);c.lineTo(r*1.6,0);c.stroke();c.fillStyle='#d9b183';c.beginPath();c.ellipse(-2,0,4,6,0,0,TAU);c.fill();});
 }
 cracks(b,from){
  const R=dice(b.x*5+b.y),px=Math.max(b.x+20,Math.min(b.x+b.w-20,from.x)),py=Math.max(b.y+20,Math.min(b.y+b.h-20,from.y)),rays=Array.from({length:9},(_,i)=>{const p=[[px,py]];let a=i/9*TAU+R()*.5,x=px,y=py;for(let k=0;k<7;k++){a+=(R()-.5)*1.1;x+=Math.cos(a)*(16+R()*34);y+=Math.sin(a)*(16+R()*34);p.push([x,y]);}return p;}),hole=Array.from({length:11},(_,i)=>{const a=i/11*TAU,r=(24+R()*30)*Math.min(1,b.w/220);return [px+Math.cos(a)*r*1.3,py+Math.sin(a)*r];}),bits=Array.from({length:26},()=>[px+(R()-.5)*170,py+(R()-.5)*120,4+R()*9,R()]);
  this.mark(b.x,b.y,b.x+b.w,b.y+b.h,c=>{c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();c.lineJoin='round';for(const p of rays){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#ffffff3d';c.lineWidth=8;c.stroke();c.strokeStyle='#120d0be8';c.lineWidth=4.5;c.stroke();}
   c.beginPath();hole.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle='#1a120e';c.fill();c.strokeStyle='#e8d8bd88';c.lineWidth=4;c.stroke();const g=c.createRadialGradient(px,py,2,px,py,40);g.addColorStop(0,'#ff8a2ecc');g.addColorStop(1,'#ff8a2e00');c.save();c.clip();c.fillStyle=g;c.fillRect(px-60,py-60,120,120);c.restore();
   for(const [x,y,r,k] of bits){c.fillStyle='#100c0a66';c.fillRect(x+2,y+3,r,r*.7);c.fillStyle=k<.5?shade(b.colour,-.15):shade(b.colour,.25);c.fillRect(x,y,r,r*.7);}});
 }
 // What is left of a building once it has stopped being one.
 ruin(b,img){
  const R=dice(b.x*3+b.y*7),k=Math.sqrt(b.w*b.h)/200,wall=b.colour,n=Math.min(300,Math.round(120*k*k+40)),{x,y,w,h}=b;
  const spill=Array.from({length:n},()=>{const out=R()<.4,a=R()*TAU,u=out?.5+R()*.22:R()*.48,v=out?.5+R()*.22:R()*.48;return [x+w/2+Math.sign(Math.cos(a))*u*w*(out&&R()<.5?R()*2:1)*(out?1:1),y+h/2+Math.sign(Math.sin(a))*v*h*(out&&R()<.5?R()*2:1),4+R()*10,R()*TAU,R()];}),slabs=Array.from({length:Math.min(34,Math.round(14*k+8))},()=>[x+w*(.06+R()*.88),y+h*(.08+R()*.86),34+R()*46*Math.min(1.7,k),(R()-.5)*2.4,R(),R(),R()]),beams=Array.from({length:Math.round(6+4*k)},()=>[x+w*(.1+R()*.8),y+h*(.12+R()*.76),40+R()*70*Math.min(2,k),R()*Math.PI,R()]);
  const edge=[];for(const [x0,y0,x1,y1] of [[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]]){const l=Math.hypot(x1-x0,y1-y0);let d=0;while(d<l){const s=18+R()*58,gap=R()*50;edge.push([x0+(x1-x0)*d/l,y0+(y1-y0)*d/l,x0+(x1-x0)*Math.min(l,d+s)/l,y0+(y1-y0)*Math.min(l,d+s)/l]);d+=s+gap;}}
  const blobs=Array.from({length:26},(_,i)=>{const a=i/26*TAU;return [x+w/2+Math.cos(a)*w*.53,y+h/2+Math.sin(a)*h*.55,24+R()*30];});
  this.mark(x-w*.25-60,y-h*.25-60,x+w*1.25+60,y+h*1.25+60,c=>{
   c.fillStyle='#4b403566';for(const [u,v,r] of blobs){c.beginPath();c.arc(u,v,r,0,TAU);c.fill();}
   c.fillStyle='#2f2722';c.fillRect(x-4,y-4,w+8,h+8);c.fillStyle=b.tin?'#4b4a48':'#6b5d50';c.fillRect(x+7,y+7,w-14,h-14);
   // Rooms, still just about there.
   if(!b.tin&&w>120){const R2=dice(x+w);for(let i=0;i<Math.max(2,w/130);i++){const u=x+14+R2()*(w-90),v=y+14+R2()*(h-70);c.fillStyle=['#8d6d5a','#7d8a80','#8a8f98','#a08a5e'][R2()*4|0];c.globalAlpha=.7;c.fillRect(u,v,50+R2()*60,40+R2()*50);}c.globalAlpha=1;}
   for(const [u,v,s,a,q] of beams){c.save();c.translate(u,v);c.rotate(a);c.fillStyle='#0e0a0877';c.fillRect(-s/2+4,1,s,8);c.fillStyle=q<.6?'#6d4b31':'#59636b';c.fillRect(-s/2,-4,s,8);c.fillStyle='#ffffff2a';c.fillRect(-s/2,-4,s,2);c.restore();}
   if(img)for(const [u,v,s,a,p,q,z] of slabs){const sw=Math.min(w,s*1.5),sh=Math.min(h,s);const sx=p*(w-sw),sy=q*(h-sh),r=img.width/w;const path=()=>{c.beginPath();c.moveTo(-sw*.5,-sh*(.2+.3*z));c.lineTo(sw*.1,-sh*.5);c.lineTo(sw*.5,-sh*.1);c.lineTo(sw*(.2+.2*z),sh*.5);c.lineTo(-sw*.3,sh*.4);c.closePath();};c.save();c.translate(u+5,v+9);c.rotate(a);path();c.fillStyle='#0d090788';c.fill();c.restore();c.save();c.translate(u,v);c.rotate(a);path();c.save();c.clip();c.drawImage(img,sx*r,sy*r,sw*r,sh*r,-sw/2,-sh/2,sw,sh);c.fillStyle='#2a1c1433';c.fillRect(-sw/2,-sh/2,sw,sh);c.restore();c.strokeStyle='#efe2c866';c.lineWidth=2.5;c.stroke();c.restore();}
   c.lineCap='butt';for(const [u,v,p,q] of edge){c.strokeStyle='#120d0a88';c.lineWidth=13;c.beginPath();c.moveTo(u+4,v+6);c.lineTo(p+4,q+6);c.stroke();c.strokeStyle=shade(wall,-.28);c.lineWidth=12;c.beginPath();c.moveTo(u,v);c.lineTo(p,q);c.stroke();c.strokeStyle=shade(wall,.22);c.lineWidth=5;c.beginPath();c.moveTo(u,v-3);c.lineTo(p,q-3);c.stroke();}
   for(const [u,v,s,a,q] of spill){c.save();c.translate(u,v);c.rotate(a);c.fillStyle='#0d090866';c.fillRect(-s/2+2,-s/4+3,s,s*.6);c.fillStyle=q<.35?shade(wall,-.2):q<.65?shade(wall,.08):q<.85?shade(wall,.32):'#8b8078';c.fillRect(-s/2,-s/4,s,s*.6);c.restore();}
   const g=c.createRadialGradient(x+w/2,y+h/2,10,x+w/2,y+h/2,Math.max(w,h)*.7);g.addColorStop(0,'#15100c8c');g.addColorStop(.7,'#15100c40');g.addColorStop(1,'#15100c00');c.fillStyle=g;c.fillRect(x-w*.2,y-h*.2,w*1.4,h*1.4);
  });
 }
 dropSpan(){this.fallen=true;this.again(DECK_AREA);}
 topple(id,box){this.felled.add(id);this.again({left:box.x,top:box.y,right:box.x+box.w,bottom:box.y+box.h});}
 close(){for(const t of this.tiles.values())t.q.width=0;this.tiles.clear();for(const s of this.sprites.values())s.q.width=0;this.sprites.clear();if(this.baking)this.baking.q.width=0;this.baking=null;this.marks=[];}
}
