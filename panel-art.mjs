import {bluesOn,drawBlues} from './police-art.mjs?v=151';
import {bodyShape} from './impact-physics.mjs?v=151';
import {workingLights} from './vehicle-lights.mjs?v=95';

const cache=new WeakMap(),scale=2;
let scratch;
function canvas(w,h){
 const surface=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
 surface.width=w;surface.height=h;
 return surface.getContext('2d');
}
const clamp=(x,l,r)=>Math.min(r,Math.max(l,x));
function stroke(c,points,color,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function crack(c,v,p,X,Y){
 if(p.dent<.38||['f1','kart','moto'].includes(v.type)||v.model==='trailer'||v.model==='sleigh')return;
 const bus=v.type==='london-bus',lorry=v.model==='lorry',van=v.model==='van'||lorry,side=Math.abs(p.x)<.7&&Math.abs(p.y)>.78;
 if(van&&p.x<.25)return;
 let x,y,w,h;
 if(side){
  const limit=bus?46:van?30:X*.51;
  w=bus?15:van?12:14;h=bus?6:3.8;
  x=clamp(p.x*X,van?19:-limit,limit);y=Math.sign(p.y)*(Y-(bus?6.5:4.3));
  if(bus)x=-40+19*Math.round((x+40)/19);
 }else{
  const front=p.x>0;
  x=bus?(front?50:-55):lorry?33:van?30:v.type==='golf'?(front?17:-26):
    v.type==='london-taxi'?(front?19:-19):front?(v.model==='coupe'?12:15):(v.model==='suv'?-30:v.model==='hatchback'?-26:-19);
  w=bus?10:van?8:front?10:8;h=Y*1.38;y=0;
 }
 c.save();c.translate(x,y);c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();
 const a=side?0:Math.sign(p.x)*1.6,b=side?0:p.y*h*.36;
 if(p.dent>=.76){
  c.fillStyle='#0d1923ed';c.beginPath();
  for(let i=0;i<16;i++){
   const r=i%3===0?.74:.48,t=i*Math.PI/8;
   c.lineTo(a+w*r*Math.cos(t),b+h*r*Math.sin(t));
  }
  c.fill();
 }
 for(let i=0;i<8;i++){
  const t=i*2.4+p.x*7+p.y,dx=Math.cos(t)*w*.68,dy=Math.sin(t)*h*.68;
  stroke(c,[[a,b],[a+dx*.36+.7,b+dy*.4],[a+dx*.68-.4,b+dy*.56],[a+dx,b+dy]],i%2?'#e1fcffd9':'#9abfc7cf',i%3?.55:.95);
 }
 if(!side)stroke(c,[[a-3,b-2],[a+2,b-3],[a+3,b+2],[a-1,b+4],[a-3,b-2]],'#c2eef097',.6);
 c.restore();
}
function panel(c,v,p,X,Y,fade){
 const end=Math.abs(p.x)===1,span=end?Y:X,d=p.dent;
 c.save();c.globalAlpha=fade;c.globalCompositeOperation='source-atop';
 c.save();c.translate(X*p.x,Y*p.y);c.rotate(end?(p.x>0?0:Math.PI):Math.sign(p.y)*Math.PI/2);
 const reach=Math.min(span,4+11*p.wear);
 if(d>.08){
  const depth=(end?19:12)*d+2;
  const shade=c.createRadialGradient(0,0,0,0,0,depth);
  shade.addColorStop(0,'#10151def');shade.addColorStop(.6,'#23283195');shade.addColorStop(1,'#15192300');
  c.fillStyle=shade;c.fillRect(-depth,-depth,depth,depth*2);
  for(let i=-2;i<=2;i++){
   const y=i*reach*.36,k=(.7+.23*Math.sin(i*5+p.x*4+p.y*9))*depth;
   const tip=[-k,y+Math.sin(i*4)*3];
   c.fillStyle=i%2?'#242934ad':'#a6a6a55e';c.beginPath();c.moveTo(-1,y-3);c.lineTo(...tip);c.lineTo(-2,y+3);c.fill();
   stroke(c,[[-1,y-3],tip,[-k*.68,y+1]],i%2?'#151921cf':'#e1e0d594',.76);
  }
 }
 c.globalAlpha*=Math.min(1,.34+p.wear);
 for(let i=0;i<Math.ceil(1+p.wear*4);i++){
  const u=-1.4-i*1.45,r=reach*(.53+.42*Math.cos(2*i+p.x*5));
  stroke(c,[[u,-r],[u-.8,-r*.56],[u+.25,r*.22],[u-.4,r]],'#252832d9',1.5);
  stroke(c,[[u-.5,-r],[u-1,-r*.46],[u-.6,r*.65]],i%2?'#b6aba0':'#d9dddc',.72);
 }
 c.restore();crack(c,v,p,X,Y);c.restore();
}

// Compress just the outer bands of the original sprite. Integer scan lines
// seal adjacent strips without introducing seams when the car rotates.
function compress(src,dst,panels,X,Y,fade,vertical){
 const w=src.width,h=src.height,total=vertical?h:w,across=vertical?w:h;
 const radius=vertical?Y:X,span=vertical?X:Y;
 const band=Math.round((vertical?Y*.64:Math.min(26,X*.62))*scale),pad=Math.round(total/2-radius*scale);
 dst.clearRect(0,0,w,h);
 if(vertical)dst.drawImage(src,0,band,w,h-band*2,0,band,w,h-band*2);
 else dst.drawImage(src,band,0,w-band*2,h,band,0,w-band*2,h);
 for(const sign of [-1,1]){
  const dents=panels.filter(p=>p.dent>.08&&(vertical?p.y:p.x)*sign>.78);
  const edge=sign<0?0:total-band;
  const draw=(i,len,cut)=>{
   const dest=edge+(sign<0?cut:0);
   if(vertical)dst.drawImage(src,i,edge,len,band,i,dest,len,band-cut);
   else dst.drawImage(src,edge,i,band,len,dest,i,band-cut,len);
  };
  let start=0,prev=0;
  if(dents.length)for(let i=0;i<across;i++){
   const z=(i+.5-across/2)/scale;
   let crush=0;
   for(const p of dents){
    const offset=z-(vertical?p.x:p.y)*span;
    const f=Math.max(0,1-(offset/(8+14*p.dent))**2);
    const weight=((vertical?p.y:p.x)*sign-.78)/.22;
    const ripple=.85+.11*Math.cos(offset*1.04)+.08*Math.sin(z*2.1);
    crush=Math.max(crush,weight*f*f*ripple*p.dent);
   }
   const cut=Math.round(crush*fade*(band-pad)*(vertical?.57:.63));
   if(cut!==prev){if(i>start)draw(start,i-start,prev);start=i;prev=cut;}
  }
  draw(start,across-start,prev);
 }
}

// Half way through changing, the Podmobile is neither one size nor the other.
const podShape=k=>({length:84+20*k,width:40+6*k}),NOSE=41.8;
export function drawDented(c,v,time,draw){
 const panels=v.panels,fade=1-(v.repairFade||0);
 if(!panels?.length||fade<=0||typeof OffscreenCanvas==='undefined'&&typeof document==='undefined')return false;
 const pod=v.type==='podmobile',morph=v.morph||0,shape=pod?podShape(morph):bodyShape(v),spare=pod?9:6,X=v.criminal?41:shape.length/2,Y=v.criminal?18.5:shape.width/2;
 const w=Math.ceil(X+spare)*2*scale,h=Math.ceil(Y+spare)*2*scale;
 // Gang cars share the police chassis and pursuit, but never the blue light.
 const police=!v.criminal&&(v.police||v.type==='police')&&bluesOn(v),flash=police&&Math.sin(time*12)>0;
 const key=[panels.reduce((n,p)=>n*1.17+p.dent+p.wear*.3+p.x*2+p.y*3,0),panels.length,v.brokenLights,v.windowSide,v.model,Math.round(fade*120),v.passenger,v.tint,v.livery,v.rider,v.drsActive,v.pookie,v.aldiMorph,morph,flash,v.plate,v.color,v.wheelieLift,v.type].join('/');
 let image=cache.get(panels);
 if(!image||image.canvas.width!==w||image.canvas.height!==h){image=canvas(w,h);cache.set(panels,image);}
 if(image.key!==key){
  if(!scratch||scratch.canvas.width!==w||scratch.canvas.height!==h)scratch=canvas(w,h);
  image.clearRect(0,0,w,h);image.save();image.translate(w/2,h/2);image.scale(scale,scale);image.outdoorLighting=true;
  image.save();image.translate(-v.x,-v.y);draw(image,{...v,a:0,boostActive:false,omitHalo:true});image.restore();
  // A broken lens stays dark in daylight as well as losing its night beam.
  const {head,tail}=workingLights(v);
  for(const side of [-1,1]){
   const bit=side<0?1:2,y=v.type==='moto'?0:side*Y*.6;
   image.fillStyle='#323944';image.globalCompositeOperation='source-atop';
   if(!(head&bit))image.fillRect((pod?Math.min(X,NOSE):X)-6.5,y-4.7,7,9.4);
   if(!(tail&bit))image.fillRect(-X-1,y-4.7,6,9.4);
  }
  for(const p of panels)panel(image,v,p,X,Y,fade);
  image.restore();
  compress(image.canvas,scratch,panels,X,Y,fade,false);
  compress(scratch.canvas,image,panels,X,Y,fade,true);
  image.key=key;
 }
 c.save();c.translate(v.x,v.y);c.rotate(v.a);
 c.drawImage(image.canvas,-w/(2*scale),-h/(2*scale),w/scale,h/scale);
 if(police&&!c.night&&!v.omitHalo)drawBlues(c,time);
 c.restore();return true;
}
