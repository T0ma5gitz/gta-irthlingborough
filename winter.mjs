// The same borough in December. These painters answer to the same names as
// summer.mjs, so the ground cache and the tree pass only choose a season once.
import {random,seed,oval,line,sprite,roadTexture,treeShade,buildingShade,shoreline,sparkle} from './summer.mjs?v=103';
import {cover} from './season.mjs?v=103';
export {roadTexture,treeShade,buildingShade,shoreline,sparkle};
const TAU=Math.PI*2;

// Short tired grass with rime on the tips, laid out on the summer cells.
export function turf(c,x,y,w,h){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let layer=0;layer<3;layer++){
  c.beginPath();
  for(let u=Math.floor((x-64)/128);u<=(x+w+30)/128;u++)
  for(let v=Math.floor((y-42)/128);v<=(y+h+30)/128;v++){
   const r=random(seed(u,v)^((layer+1)*55287)),a=u*128+r()*128,b=v*128+r()*128;
   for(let k=0;k<6;k++){
    const xx=a+r()*40,yy=b+r()*25;
    if(layer===2){
     const tx=u*128+r()*128,ty=v*128+r()*128;
     c.moveTo(tx-4,ty-4);c.lineTo(tx,ty-1);c.lineTo(tx+3,ty-5);c.lineTo(tx+1,ty+1);c.closePath();
    }else{
     const dx=5+r()*22;
     c.moveTo(xx-dx,yy+dx*.34);c.quadraticCurveTo(xx,yy-10,xx+dx,yy-dx*.34);
     c.quadraticCurveTo(xx,yy+9,xx-dx,yy+dx*.34);
    }
   }
  }
  c.fillStyle=['#6f7f6326','#eef6f330','#e3ece66e'][layer];c.fill();
 }
 c.restore();
}
export function lawn(c,x,y,w,h){c.fillStyle='#98a587';c.fillRect(x,y,w,h);turf(c,x,y,w,h);}

// ---- Trees ------------------------------------------------------------------
// Two in five keep their needles. The rest are bare: real forking limbs, a haze
// of twigs, and the same upper-left light the summer crowns use.
const evergreen=id=>id%5===1||id%5===3;
function limbs(id){
 const r=random(id*883+451),out=[];
 const grow=(x,y,a,len,w,depth)=>{
  const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len*.94;
  out.push([x,y,u,v,w,depth]);
  if(depth>3||w<.7)return;
  const n=depth<1?3:2;
  for(let i=0;i<n;i++)grow(u,v,a+(i-(n-1)/2)*(.62+r()*.4)+(r()-.5)*.35,len*(.62+r()*.2),w*.62,depth+1);
 };
 const n=6+id%3;
 for(let i=0;i<n;i++)grow(0,2,i*TAU/n+r()*.5,15+r()*6,4.6,0);
 return out;
}
function stroke(c,segs,colour,extra,dx=0,dy=0,keep=()=>true){
 c.strokeStyle=colour;c.lineCap='round';
 for(const [x,y,u,v,w,d] of segs){
  if(!keep(d,x,y,u,v))continue;
  c.lineWidth=Math.max(.5,w+extra);c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(u+dx,v+dy);c.stroke();
 }
}
// A conifer from above: skirts of needles, each smaller, lighter and higher.
function skirt(c,r,radius,points,y,colour,spin){
 c.beginPath();
 for(let i=0;i<=points*2;i++){
  const a=spin+i*Math.PI/points,k=i%2?radius*(.74+r()*.06):radius*(.94+r()*.1);
  const x=Math.cos(a)*k,v=y+Math.sin(a)*k*.93;i?c.lineTo(x,v):c.moveTo(x,v);
 }
 c.closePath();c.fillStyle=colour;c.fill();
}
const needles=[
 ['#1d3b37','#28504a','#356459','#457868','#5e907a'],
 ['#22403a','#2e5647','#3e6b53','#527f60','#729a75']
];
const crowns=new Map();
function crown(id,snowy){
 const key=id*2+(snowy?1:0);
 if(crowns.has(key))return crowns.get(key);
 const art=sprite(160,(c,s)=>{
  c.translate(s/2,s/2);
  if(evergreen(id)){
   const pal=needles[id%2],r=random(id*177+9),tiers=5;
   for(let i=0;i<tiers;i++){
    const radius=53-i*10.5,y=8-i*5,spin=id+i*.61;
    if(!snowy){
     skirt(c,r,radius+2,15-i,y+4,'#132b2b66',spin);
     skirt(c,r,radius,15-i,y,pal[Math.min(4,i)],spin);
     c.strokeStyle=pal[Math.min(4,i+1)]+'99';c.lineWidth=1.3;c.beginPath();
     for(let k=0;k<26-i*4;k++){const a=k*TAU/(26-i*4)+spin,q=radius*(.62+r()*.26);c.moveTo(Math.cos(a)*q*.55,y+Math.sin(a)*q*.5);c.lineTo(Math.cos(a)*q,y+Math.sin(a)*q*.9);}
     c.stroke();
    }else{
     // Boughs carry the snow; the gaps between tiers stay green.
     skirt(c,r,radius*.86,15-i,y-2,i%2?'#dfe9f0f2':'#eef5f9f5',spin);
     c.fillStyle='#a9bfd0a0';c.beginPath();c.ellipse(4,y+5,radius*.62,radius*.5,0,0,TAU);c.fill();
     skirt(c,r,radius*.6,13-i,y-3,'#f7fbfd',spin+.2);
    }
   }
   return;
  }
  const segs=limbs(id);
  if(snowy){
   stroke(c,segs,'#cfdde7',.9,-.4,-1.2,d=>d<4);
   stroke(c,segs,'#f8fcff',-.2,-.7,-1.9,d=>d<4);
   const r=random(id*91+3);
   for(const [, ,u,v,,d] of segs)if(d>1&&r()<.42)oval(c,u-1,v-2,1.8+r()*2.6,1.4+r()*1.4,'#f4fafdeb',r()*2);
   return;
  }
  const g=c.createRadialGradient(-6,-6,8,0,0,62);
  g.addColorStop(0,'#77695c2e');g.addColorStop(.7,'#6d62582b');g.addColorStop(1,'#6d625800');
  c.fillStyle=g;c.beginPath();c.arc(0,0,62,0,TAU);c.fill();
  stroke(c,segs,'#3b322f',1.5,.8,1.1,d=>d<3);
  stroke(c,segs,'#5d4c42',.3);
  stroke(c,segs,'#a08a74',-1.7,-.7,-.8,d=>d<3);
  stroke(c,segs,'#cfd4cda8',-.4,-.5,-.6,d=>d>3);
 });
 crowns.set(key,art);return art;
}
// Lay snow a touch late on trees, and shake it off a touch early.
const laden=()=>Math.max(0,Math.min(1,(cover.depth-.1)*1.25));
export function canopy(c,t,alpha=1){
 const id=t.bare?t.x%2?5:2:seed(t.x,t.y)%20,s=t.r/49,sz=160*s,old=c.globalAlpha,snow=laden();
 c.globalAlpha=old*alpha;c.drawImage(crown(id,false),t.x-sz/2,t.y-12-sz/2,sz,sz);
 if(snow>.02){c.globalAlpha=old*alpha*snow;c.drawImage(crown(id,true),t.x-sz/2,t.y-12-sz/2,sz,sz);}
 c.globalAlpha=old;
}
// Clipped evergreen bushes and holly, so beds and hedges stay solid all winter.
const bushes=new Map();
function bush(id,snowy){
 const key=id*2+(snowy?1:0);
 if(bushes.has(key))return bushes.get(key);
 const art=sprite(96,(c,s)=>{
  const r=random(id*401+77),pal=needles[id%2];c.translate(s/2,s/2);
  const lobes=Array.from({length:9},(_,i)=>{const a=i*2.4,d=Math.sqrt(i)*9;return [Math.cos(a)*d,Math.sin(a)*d*.86,14+r()*5];});
  if(!snowy){
   for(const [x,y,w] of lobes)oval(c,x,y+3,w+1,w*.95,pal[0]);
   for(const [x,y,w] of lobes){oval(c,x,y,w,w*.9,pal[1]);oval(c,x-2,y-3,w*.72,w*.62,pal[2]);}
   for(let i=0;i<48;i++){const a=i*2.4,d=Math.sqrt(i)*5.4;oval(c,Math.cos(a)*d-2,Math.sin(a)*d*.86-3,2.6+r()*1.6,1.5,i%3?pal[3]:pal[4],a);}
   if(id%2===0)for(let i=0;i<15;i++){const a=i*2.4+1,d=Math.sqrt(i)*8;oval(c,Math.cos(a)*d,Math.sin(a)*d*.86,1.9,1.9,'#c9333b');oval(c,Math.cos(a)*d-.6,Math.sin(a)*d*.86-.6,.7,.7,'#ffb9b2');}
  }else for(const [x,y,w] of lobes)if(y<14){oval(c,x-1,y-4,w*.86,w*.62,'#c9d9e4e8');oval(c,x-2,y-6,w*.76,w*.5,'#f6fbfe');}
 });
 bushes.set(key,art);return art;
}
export function shrub(c,x,y,r,id){
 const sz=r*2.5,old=c.globalAlpha,snow=laden();
 c.drawImage(bush(id%8,false),x-sz/2,y-sz/2,sz,sz);
 if(snow>.02){c.globalAlpha=old*snow;c.drawImage(bush(id%8,true),x-sz/2,y-sz/2,sz,sz);c.globalAlpha=old;}
}
// The same bush at any time of year, already loaded with snow.
export function snowyShrub(c,x,y,r,id){const sz=r*2.5;c.drawImage(bush(id%8,false),x-sz/2,y-sz/2,sz,sz);c.drawImage(bush(id%8,true),x-sz/2,y-sz/2,sz,sz);}
export const bare=t=>t.bare||!t.christmas&&!evergreen(seed(t.x,t.y)%20);
// Winter heather and hellebores: small, low and few.
export function bed(c,x,y,id,r=14){
 shrub(c,x,y,r,id);
 if(id%4!==1&&id%4!==3)return;
 const rand=random(seed(x,y));
 for(let j=0;j<7;j++){
  const a=j*2.4,d=r*rand()*.62,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d-2;
  oval(c,xx,yy,2.2,1.8,id%4===1?'#b58aa8':'#e9ece2');oval(c,xx-.7,yy-.6,.8,.8,'#fbf6ee');
 }
}
const verges=new Map(),tufts=new Map();
// A ring of last autumn's leaves under each tree, dark and pressed flat.
export function verge(c,t){
 const id=seed(t.x,t.y)%12;
 if(!verges.has(id))verges.set(id,sprite(128,p=>{
  const rand=random(id*12539);
  for(let i=0;i<7;i++){const a=i*2.4,r=30*(.6+.4*rand());oval(p,64+r*Math.cos(a),64+r*Math.sin(a),10+rand()*11,5+rand()*5,'#6f755f3d',a);}
  if(id%5===1||id%5===3)return;
  for(let i=0;i<30;i++){
   const a=i*2.4,d=8+Math.sqrt(i)*8*(.7+rand()*.4),x=64+Math.cos(a)*d,y=64+Math.sin(a)*d*.86;
   oval(p,x,y,2.6+rand(),1.4,['#7d5e45b0','#93704bb0','#6a5647b0','#a4814fa0'][i%4],rand()*3);
  }
 }));
 const half=t.r*1.78;c.drawImage(verges.get(id),t.x-half,t.y-half,half*2,half*2);
}
// Dead seed heads and rimed clumps where the wild flowers were.
function clump(id){
 if(!tufts.has(id))tufts.set(id,sprite(112,p=>{
  const r=random(id*25471+432);
  for(let k=0;k<7+id%6;k++){
   const a=k*2.4,d=r()*46,u=56+Math.cos(a)*d,v=56+Math.sin(a)*d*.6;
   oval(p,u,v+1,4.4,2,'#7c856b70',a);
   for(let j=0;j<4;j++)line(p,u+j*1.6-2,v+1,u+j*2.4-4+r()*2,v-4-r()*5,1,j%2?'#a69a7cc0':'#dfe5dbd8');
   if(k%3===0)oval(p,u,v-7,1.4,1.7,'#8b7355');
  }
 }));
 return tufts.get(id);
}
export function meadow(c,{left,top,right,bottom}){
 turf(c,left,top,right-left,bottom-top);
 for(let i=Math.floor((left-180)/210);i<=Math.floor((right+180)/210);i++)
 for(let j=Math.floor((top-160)/170);j<=Math.floor((bottom+160)/170);j++){
  const r=random(seed(i,j)),x=i*210+r()*210,y=j*170+r()*170;
  const wash=c.createRadialGradient(x,y,0,x,y,155);
  wash.addColorStop(0,r()<.55?'#e4eeee4d':'#6e80673b');wash.addColorStop(1,'#d8e2d800');
  c.fillStyle=wash;c.fillRect(x-155,y-155,310,310);
  if(seed(i,j)%3&&x>left-56&&x<right+56&&y>top-56&&y<bottom+56)c.drawImage(clump(seed(i,j)%16),x-56,y-56);
 }
}
// Cold deep water with a rim of thin, broken ice. Nobody can stand on it.
export function lakeBed(c,waters,bank,area){
 if(area.bottom<5750||area.left>5100||area.right<1100)return;
 c.save();c.beginPath();
 for(const points of waters){c.moveTo(points[0].x,points[0].y);for(const p of points)c.lineTo(p.x,p.y);c.closePath();}
 const blue=c.createLinearGradient(0,5950,120,6950);
 blue.addColorStop(0,'#8fb3bd');blue.addColorStop(.46,'#6b97a8');blue.addColorStop(1,'#527e94');
 c.fillStyle=blue;c.fill();c.save();c.clip();
 for(const p of bank.reeds){
  if(p.x<area.left-90||p.x>area.right+90||p.y<area.top-90||p.y>area.bottom+90)continue;
  oval(c,p.x,p.y,58,24,'#d5e8ef45',p.angle);oval(c,p.x,p.y,40,14,'#e6f3f766',p.angle);
 }
 for(const p of bank.reeds){
  if(p.n%4||p.x<area.left-60||p.x>area.right+60||p.y<area.top-60||p.y>area.bottom+60)continue;
  const r=random(p.n);c.strokeStyle='#ffffffa0';c.lineWidth=1.1;c.beginPath();
  let x=p.x-20+r()*20,y=p.y-8+r()*16;c.moveTo(x,y);for(let k=0;k<4;k++){x+=9+r()*9;y+=(r()-.5)*15;c.lineTo(x,y);}c.stroke();
 }
 for(const {x,y,w,phase} of bank.ripples){
  if(x<area.left-22||x>area.right+22||y<area.top-8||y>area.bottom+8)continue;
  oval(c,x,y,w,1.35,phase>3?'#d9ecf048':'#3c637a38',-.045);oval(c,x+w*.4,y+4,w*.47,.9,'#c9e0e85a');
 }
 c.restore();
 for(const {x,y,n} of bank.reeds){
  if(x<area.left-24||x>area.right+24||y<area.top-24||y>area.bottom+24)continue;
  const r=random(n);
  if(n%5<2){oval(c,x,y+1,7,4,'#4a595f65');oval(c,x,y,5,3,'#939a96');oval(c,x-1,y-1,4,2,'#dfe6e6');continue;}
  oval(c,x+2,y+2,12,4,'#4b5c5a4a');
  for(let k=0;k<10;k++){
   const u=x+r()*15-8,v=y+r()*4-2,h=5+r()*12;
   line(c,u,v,u+(r()-.5)*11,v-h,2.3,['#8c7a5a','#a8956c','#c7b88f'][k%3]);
   if(k===1||k===6)line(c,u,v-h,u,v-h-4,2.7,'#6f5140');
  }
 }
 c.restore();
}
// Rooks going home, and the odd sparkle of frost in the sun.
export function seasonAir(c,area,time,reduced,clear=1){
 if(reduced||clear<=0)return;
 const {left,top,right,bottom}=area;c.save();
 for(let i=Math.floor(left/190)-1;i<=Math.ceil(right/190);i++)
 for(let j=Math.floor(top/170)-1;j<=Math.ceil(bottom/170);j++){
  const n=seed(i,j),pulse=Math.sin(time*.9+n%628/100);if(pulse<.8)continue;
  const x=i*190+n%180,y=j*170+(n>>>8)%160,k=(pulse-.8)*5*clear;
  c.globalAlpha=.75*k;c.fillStyle='#ffffff';c.fillRect(x-3*k,y-.5,6*k,1);c.fillRect(x-.5,y-3*k,1,6*k);
 }
 const t=time%46;
 if(t<34){
  const x=t*205-280,y=850+(Math.floor(time/46)*1747)%4600+t*29;
  if(x>left-160&&x<right+160&&y>top-130&&y<bottom+130)for(let i=0;i<5;i++){
   const u=x-[0,46,38,95,120][i],v=y+[0,40,-34,8,62][i]+Math.sin(t*.8+i)*14,flap=Math.sin(t*6.5+i*1.7)*.42+.9;
   for(let shadow=1;shadow>=0;shadow--){
    c.save();c.translate(u+shadow*32,v+shadow*44);c.rotate(.14);c.globalAlpha=(shadow?.13:.86)*clear;c.fillStyle='#22262f';
    c.beginPath();c.ellipse(0,0,7,2.6,0,0,TAU);c.fill();
    for(const side of [-1,1]){c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(3,side*9*flap,-3,side*14*flap);c.lineTo(-6,side*11*flap);c.quadraticCurveTo(-4,side*4,-5,0);c.fill();}
    c.beginPath();c.moveTo(-6,0);c.lineTo(-12,-3);c.lineTo(-12,3);c.fill();c.restore();
   }
  }
 }
 c.restore();
}
