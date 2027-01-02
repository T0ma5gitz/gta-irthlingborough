// The town's own artwork, drained and weathered as each square is painted, so
// that none of the grading costs anything once it is down.
import {BoroughPainter,drawBoroughDetails,drawTreeCanopies,drawBoroughForeground} from './borough-view.mjs?v=169';
import {drawFarmGround,drawFarmCrops} from './farm-art.mjs?v=169';
import {drawTrackAccess} from './track-access.mjs?v=148';
import {drawStingGround,drawStingForeground} from './sting-art.mjs?v=169';
import {drawBoatActors} from './boat-art.mjs?v=161';
import {drawWayfinding} from './wayfinding.mjs?v=148';
import {drawWorldForeground} from './expansion-view.mjs?v=169';
import {drawYards,drawOverhead,beginChristmas} from './christmas.mjs?v=169';
import {dustGround} from './snow.mjs?v=169';
import {cover} from './season.mjs?v=112';
import {waters,roads,isWater,onRoad,W,H} from './terrain.mjs?v=148';
import {blocked} from './world.mjs?v=169';
import {RIVER,BRIDGE,bridgePoint} from './east-plan.mjs?v=148';
import {NATURE} from './borough-layout.mjs?v=148';
import {JETTY} from './yards-plan.mjs?v=145';
import {SNOWMEN} from './christmas.mjs?v=169';
import {ART} from './after-art.mjs?v=177';
import {taint,hash} from './after-plan.mjs?v=177';
import {LEFT_OUT} from './after-tall.mjs?v=177';
import {visibleArea} from './frame-space.mjs?v=90';
// Where a patch of old snow lies, worked out the same way by whoever asks.
// Whatever crosses the water stands over it, and does not go dark with it.
const flat=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],DECKS=[flat(NATURE.bridge.x-NATURE.bridge.w/2,NATURE.bridge.y,NATURE.bridge.w,NATURE.bridge.h),...[JETTY.deck,JETTY.head].map(b=>flat(b.x,b.y,b.w,b.h)),[[-60,-1],[BRIDGE.length+60,-1],[BRIDGE.length+60,1],[-60,1]].map(([d,s])=>{const p=bridgePoint(d,s*BRIDGE.half);return [p.x,p.y];})];
const patch=(x,y)=>{if(hash(x,y,66)>.34)return null;const u=(x+hash(x,y,67))*96,v=(y+hash(x,y,68))*96,q=13+hash(x,y,69)**2*44;return onRoad(u,v,q*.8)||isWater(u,v)||blocked(u,v,q*.7)||taint(u,v)>.45?null:{x:u,y:v,size:q,a:hash(x,y,70)*.9-.45,n:Math.floor(hash(u,v,1)*1e6)};};
const within=(t,x,y,k)=>{const c=Math.cos(t.a),s=Math.sin(t.a),u=(x-t.x)*c+(y-t.y)*s,v=(y-t.y)*c-(x-t.x)*s;return (u/t.size)**2+(v/t.size/k)**2<.92;};
export function snowAt(world,x,y){for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const t=patch(Math.floor(x/96)+i,Math.floor(y/96)+j);if(t&&within(t,x,y,.55))return true;}for(const {item:t} of world.low.query(x-4,y-4,x+4,y+4))if(t.k==='bank'&&within(t,x,y,8.5/t.size))return true;return false;}
const SIZE=512,BLEED=4;
const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const idle=fn=>typeof requestIdleCallback==='function'?requestIdleCallback(fn,{timeout:400}):setTimeout(fn,40);
// Colour goes, warmth goes, and the shadows turn slightly blue.
export function drain(p,w,h,{grey=.34,wash='#c3c6ab',lift='#171d26'}={}){
 p.save();p.setTransform(1,0,0,1,0,0);
 p.globalCompositeOperation='saturation';p.globalAlpha=grey;p.fillStyle='#808080';p.fillRect(0,0,w,h);
 p.globalCompositeOperation='multiply';p.globalAlpha=1;p.fillStyle=wash;p.fillRect(0,0,w,h);
 p.globalCompositeOperation='lighten';p.fillStyle=lift;p.fillRect(0,0,w,h);p.restore();
}
export class Sheets{
 constructor(draw,alpha,scale){this.draw=draw;this.alpha=alpha;this.scale=scale;this.px=Math.round(SIZE*scale);this.side=this.px+BLEED*2;this.tiles=new Map();this.limit=12;this.next=[];this.made=0;}
 cells(a){const l=[];for(let y=Math.max(0,Math.floor(a.top/SIZE));y<=Math.min(Math.ceil(H/SIZE)-1,Math.floor(a.bottom/SIZE));y++)for(let x=Math.max(0,Math.floor(a.left/SIZE));x<=Math.min(Math.ceil(W/SIZE)-1,Math.floor(a.right/SIZE));x++)l.push({key:x+','+y,x:x*SIZE,y:y*SIZE});return l;}
 tile({key,x,y}){
  let t=this.tiles.get(key);if(t){this.tiles.delete(key);this.tiles.set(key,t);return t;}
  if(this.tiles.size>=this.limit){const old=this.tiles.keys().next().value;t=this.tiles.get(old);this.tiles.delete(old);}else t=canvasOf(this.side,this.side);
  const p=t.getContext('2d',{alpha:this.alpha}),k=this.px/SIZE,pad=BLEED/k+2;p.save();p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,this.side,this.side);p.setTransform(k,0,0,k,BLEED-x*k,BLEED-y*k);
  this.draw(p,{left:x-pad,top:y-pad,right:x+SIZE+pad,bottom:y+SIZE+pad},k,this.side);p.restore();this.made++;this.tiles.set(key,t);return t;
 }
 // Every square in view is ready before the picture comes up. After that they
 // arrive one at a time, ahead of whoever is walking.
 paint(c,cam,w,h,all=false){
  const seen=this.cells(visibleArea(cam,w,h));this.limit=Math.max(this.limit,Math.min(40,seen.length+7));let spare=all?99:1;
  for(const cell of seen){if(!this.tiles.has(cell.key)&&spare--<=0)continue;c.drawImage(this.tile(cell),BLEED,BLEED,this.px,this.px,cell.x,cell.y,SIZE,SIZE);}
  const was=this.last;if(!was||Math.hypot(cam.x-was.x,cam.y-was.y)>40){const dx=was?cam.x-was.x:0,dy=was?cam.y-was.y:0,a=visibleArea(cam,w,h,190),far=q=>Math.hypot(q.x+SIZE/2-cam.x-dx*5,q.y+SIZE/2-cam.y-dy*5);this.next=this.cells(a).filter(q=>!this.tiles.has(q.key)).sort((p,q)=>far(p)-far(q)).slice(0,6);this.last={x:cam.x,y:cam.y};}
  if(this.next.length&&!this.busy){this.busy=true;idle(()=>{this.busy=false;const q=this.next.shift();if(q&&!document.hidden&&!this.gone&&!this.tiles.has(q.key))this.tile(q);});}
 }
 drop(){this.gone=true;for(const t of this.tiles.values())t.width=t.height=0;this.tiles.clear();this.next=[];}
}
export class AfterGround{
 constructor(world,g,dpr=2){
  this.world=world;this.g=g;this.town=new BoroughPainter();const k=Math.max(1,Math.min(1.35,dpr*.62));
  this.low=new Sheets((p,a,s,side)=>this.ground(p,a,s,side),false,k);this.high=new Sheets((p,a,s,side)=>this.above(p,a,s,side),true,k);
 }
 // Anything in the town's own painters that reads the weather is told the same thing every time.
 steady(fn){const was={...cover};cover.depth=.34;cover.fall=0;beginChristmas(0,true);const men=SNOWMEN.splice(0);try{fn();}finally{SNOWMEN.push(...men);beginChristmas(0,true);Object.assign(cover,was);}}
 ground(p,a,k,side){
  const {g}=this,cam={x:(a.left+a.right)/2,y:(a.top+a.bottom)/2,zoom:1},w=a.right-a.left,h=a.bottom-a.top;
  this.steady(()=>{
   p.still=p.deserted=true;this.town.ground(p,a);dustGround(p,a,k,.5);
   this.water(p,a);
   drawBoroughDetails(p,g,0,a);drawYards(p,g,a);drawFarmGround(p,g,0,cam,w,h);drawTrackAccess(p,g,()=>{});drawStingGround(p,g,0);drawWayfinding(p,g.woodenSigns,false);drawBoatActors(p,g,a,0);
  });
  drain(p,side,side);this.grime(p,a);
  for(const {item:t} of this.world.low.query(a.left,a.top,a.right,a.bottom)){p.save();p.translate(t.x,t.y);ART[t.k]?.(p,t);p.restore();}
 }
 // Every road picks up the same film of slush and grit, and loses its paint.
 grime(p,a){
  p.save();p.lineCap='round';p.lineJoin='round';
  for(const r of roads){if(r.surface!=='road'||r.driveway)continue;const near=r.points.some(q=>q.x>a.left-90&&q.x<a.right+90&&q.y>a.top-90&&q.y<a.bottom+90);if(!near)continue;
   const path=()=>{p.beginPath();r.points.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));};
   path();p.strokeStyle='#33312a40';p.lineWidth=r.width-4;p.stroke();
   // Two wet tracks where the last of the traffic went, and slush between them.
   for(const [o,w,col] of [[-.27,15,'#20282c4d'],[-.13,15,'#20282c4d'],[.13,15,'#20282c4d'],[.27,15,'#20282c4d'],[0,16,'#a4a69c2e'],[.43,9,'#a4a69c33'],[-.43,9,'#a4a69c33']]){p.beginPath();r.points.forEach((q,i)=>{const m=r.points[Math.max(0,i-1)],n=r.points[Math.min(r.points.length-1,i+1)],d=Math.hypot(n.x-m.x,n.y-m.y)||1,x=q.x-(n.y-m.y)/d*o*r.width,y=q.y+(n.x-m.x)/d*o*r.width;i?p.lineTo(x,y):p.moveTo(x,y);});p.strokeStyle=col;p.lineWidth=w;p.setLineDash(o===0||Math.abs(o)>.4?[46,30,88,22]:[260,24]);p.stroke();}p.setLineDash([]);}
  // Old damp patches, and the ground going the wrong colour near the Cross.
  for(let y=Math.floor(a.top/150)-1;y<=a.bottom/150+1;y++)for(let x=Math.floor(a.left/150)-1;x<=a.right/150+1;x++){const u=(x+hash(x,y,61))*150,v=(y+hash(x,y,62))*150,t=taint(u,v),q=50+hash(x,y,63)*90,sick=hash(x,y,64)<t*1.1,d=p.createRadialGradient(u,v,0,u,v,q),col=sick?'150,150,24':hash(x,y,65)<.5?'44,40,28':'30,38,44';d.addColorStop(0,'rgba('+col+','+(sick?.15+t*.2:.11)+')');d.addColorStop(1,'rgba('+col+',0)');p.fillStyle=d;p.fillRect(u-q,v-q,q*2,q*2);}
  p.restore();
  // The last of the snow, where nobody trod and the sun never reached.
  for(let y=Math.floor(a.top/96)-2;y<=a.bottom/96+1;y++)for(let x=Math.floor(a.left/96)-2;x<=a.right/96+1;x++){const t=patch(x,y);if(!t)continue;p.save();p.translate(t.x,t.y);ART.melt(p,t);p.restore();}
 }
 water(p,a){
  p.save();for(const d of DECKS){if(!d.some(([x,y])=>x>a.left-1200&&x<a.right+1200&&y>a.top-400&&y<a.bottom+400))continue;p.beginPath();p.rect(a.left-50,a.top-50,a.right-a.left+100,a.bottom-a.top+100);d.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.clip('evenodd');}
  for(const l of [...waters,...RIVER]){if(!l.some(q=>q.x>a.left-700&&q.x<a.right+700&&q.y>a.top-700&&q.y<a.bottom+700))continue;p.save();p.beginPath();l.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));p.closePath();p.globalCompositeOperation='multiply';p.fillStyle='#56645a';p.fill();p.globalCompositeOperation='source-over';p.clip();for(let y=Math.floor(a.top/90)-1;y<=a.bottom/90+1;y++)for(let x=Math.floor(a.left/120)-1;x<=a.right/120+1;x++){const u=(x+hash(x,y,71))*120,v=(y+hash(x,y,72))*90;p.fillStyle=hash(x,y,73)<.5?'#1d28242e':'#6d725433';p.beginPath();p.ellipse(u,v,30+hash(x,y,74)*60,8+hash(x,y,75)*16,0,0,7);p.fill();}p.restore();}
  p.restore();
 }
 // Trees, signs, wires and roofs over your head.
 above(p,a,k,side){
  const {g}=this,cam={x:(a.left+a.right)/2,y:(a.top+a.bottom)/2,zoom:1},w=a.right-a.left,h=a.bottom-a.top;
  const felled=g.felled;g.felled=LEFT_OUT;this.steady(()=>{p.still=p.deserted=true;drawFarmCrops(p,g,0,cam,w,h);drawStingForeground(p,g,0);drawTreeCanopies(p,g,cam,w,h);drawBoroughForeground(p,g,cam,w,h);drawWayfinding(p,g.woodenSigns,true);drawWorldForeground(p,g);drawOverhead(p,g,a);});g.felled=felled;
  const keep=this.mask??=canvasOf(side,side),m=keep.getContext('2d');m.globalCompositeOperation='copy';m.drawImage(p.canvas,0,0);
  drain(p,side,side,{grey:.5,wash:'#bdbda8'});p.save();p.setTransform(1,0,0,1,0,0);p.globalCompositeOperation='destination-in';p.drawImage(keep,0,0);p.restore();
  for(const {item:t} of this.world.high.query(a.left,a.top,a.right,a.bottom)){p.save();p.translate(t.x,t.y);ART[t.k]?.(p,t);p.restore();}
 }
 drop(){this.low.drop();this.high.drop();if(this.mask)this.mask.width=0;}
}
