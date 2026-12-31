import {lens} from './vehicle-lights.mjs?v=95';
import {box,dot} from './effect-draw.mjs?v=95';
export function poly(c,p,fill,stroke){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
export function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
import {drawCab,drawTrailer,drawForklift} from './lorry-art.mjs?v=161';
import {drawPodillac,drawSupercar,drawIceCreamVan,drawPickup,drawMuscle,drawBoxVan,drawCaravan,roofNumber} from './pod-cars.mjs?v=151';
import {drawSleigh} from './sleigh-art.mjs?v=161';
import {trafficModels} from './traffic-models.mjs?v=151';

const trim='#24323a',glass='#273f4a',shine='#ffffff55',shade='#14233255';
export function drawTraffic(c,p){drawModel(c,p);if(p.no&&p.model!=='icecream')roofNumber(c,p);}
function drawModel(c,p){
 if(p.model==='icecream')return drawIceCreamVan(c,p);if(p.model==='supercar')return drawSupercar(c,p);if(p.model==='pickup')return drawPickup(c,p);if(p.model==='muscle')return drawMuscle(c,p);if(p.model==='podillac')return drawPodillac(c,p);if(p.model==='boxvan')return drawBoxVan(c,p);if(p.model==='caravan')return drawCaravan(c,p);
 if(p.model==='lorry')return drawCab(c,p);if(p.model==='trailer')return drawTrailer(c,p);if(p.model==='sleigh')return drawSleigh(c,p);if(p.model==='forklift')return drawForklift(c,p);
 const {length,width}=trafficModels[p.model],x=length/2,y=width/2,paint=p.color;
 const van=p.model==='van',suv=p.model==='suv',short=p.model==='hatchback',sport=p.model==='coupe';
 const tail=van?4:suv?5:short?9:7,nose=van?7:sport?15:10;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 if(!c.night)box(c,-x+5,-y+7,length,width,'#14271d50',tail);
 for(const axle of [-x+14,x-14])for(const side of [-1,1])box(c,axle-7,side*(y-1)-2,14,4,'#1d2529');
 rr(c,-x,-y,length,width,[tail,nose,nose,tail],paint,trim);
 for(const s of [-1,1]){
  box(c,-x+tail,s*(y-2)-1,length-tail-nose,2,s<0?shine:shade);
  box(c,van?21:12,s*y-1.5,5,3,trim);
 }
 if(van){
  // Ribbed cargo box, split rear doors and a short, separate cab.
  rr(c,-x+2,-y+2,54,width-4,3,paint,shade);
  for(let i=-12;i<=12;i+=6){box(c,-37,i,41,2,shade);box(c,-37,i,40,1,shine);}
  box(c,-x,-2,4,4,trim);box(c,12,-y+2,22,width-4,glass,4);
  rr(c,13,-y+5,12,width-10,2,paint,shine);box(c,27,-12,2,24,shine);
 }else if(sport){
  // Tapered glazing, swept bonnet vents and raised tail spoiler.
  poly(c,[[-32,0],[-19,-14],[7,-14],[19,-9],[19,9],[7,14],[-19,14]].map(([x,y])=>({x,y})),glass);
  rr(c,-14,-10,20,20,7,paint,shine);
  for(const s of [-1,1])box(c,21,s*7-1.5,10,3,shade);
  box(c,-x+3,-15,4,30,trim);box(c,-x+4,-13,1,26,shine);
 }else{
  const rear=suv?-35:short?-29:-25,front=short?16:suv?22:20;
  box(c,rear,-y+3,front-rear,width-6,glass,short?8:4);
  rr(c,rear+(short?5:9),-y+6,front-rear-(short?14:19),width-12,4,paint,shine);
  for(const s of [-1,1]){
   box(c,-6,s*(y-5)-2,3,4,trim);
   box(c,front+3,s*(y-8),x-front-10,1.5,shine);
   if(suv)rr(c,-28,s*12-1.5,39,3,1,trim,'#909b99');
   else if(!short)for(const a of [-18,1])box(c,a,s*(y-2)-.8,5,1.6,trim);
  }
  if(suv){
   for(const a of [-22,4])box(c,a,-12,3,24,trim);
   box(c,-x,-10,8,20,trim,4);box(c,-x+2,-7,2,14,shine);
  }else if(short)box(c,rear,-11,3,22,trim);
  else{box(c,-32,-12,2,24,shade);dot(c,-35,0,2,shine);}
 }
 box(c,x-4,-8,4,16,trim);
 box(c,-x,-5,3,10,'#ecd088');
 for(const s of [-1,1]){
  box(c,x-(sport?10:6),s*(y-7)-3,sport?7:5,6,lens(p,1,s,'#fff1c6'));
  box(c,-x+1,s*(y-7)-3,short?6:4,7,lens(p,-1,s,'#ff5642'));
  box(c,-x+2,s*(y-7)-2,2,3,lens(p,-1,s,'#ffc284'));
 }
 if(p.windowSide){
  const side=p.windowSide,k=van?18:5;
  box(c,k-5,side*(y-3)-2,12,4,'#101c28');
  for(let i=0;i<3;i++)box(c,k-4+i*4,side*(y-2),2,1,'#bce5ea');
 }
 c.restore();
}

export function alarmGlow(c,v,still){
 const {length,width}=trafficModels[v.model]||{length:76,width:37};
 c.save();c.translate(v.x,v.y);c.rotate(v.a);
 for(const end of [1,-1])for(const side of [-1,1]){
  const col=end>0?'#fff6be':'#ff5946';
  if(lens(v,end,side,col)!==col)continue;
  const x=end*(length/2-3),y=side*(width/2-7);
  if(!still){const halo=c.createRadialGradient(x,y,0,x,y,21);halo.addColorStop(0,col);halo.addColorStop(1,col+'00');dot(c,x,y,21,halo);}
  dot(c,x,y,4,end>0?'#fffef5':'#ffb77f');
 }
 c.restore();
}
