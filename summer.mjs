// Irthlingborough, midsummer. All geometry here is paint only. World-space
// seeds keep the tile gutters and a later visit to an evicted tile identical.
const TAU=Math.PI*2;
export function random(seed){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
}
export function seed(x,y){return (Math.imul(Math.floor(x),73856093)^Math.imul(Math.floor(y),19349663))>>>0;}
export function oval(c,x,y,w,h,colour,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=colour;c.fill();
}
export function line(c,x,y,u,v,w,colour){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=colour;c.stroke();
}
export function sprite(size,paint){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');paint(c,size);return canvas;
}
// Use a single small repeating texture for the road aggregate. Paint
// vegetation directly into the cached ground, behind paths and buildings.
let roadPattern;
export function roadTexture(c){
 if(!roadPattern){
  const tile=sprite(128,(p,s)=>{
   const r=random(19);
   for(let i=0;i<204;i++){
    const x=r()*s,y=r()*s;
    p.fillStyle=i%2?'#fff4e323':'#192b4826';
    p.fillRect(x,y,1+r()*2,1+r()*1.4);
   }
  });
  roadPattern=c.createPattern(tile,'repeat');
 }
 return roadPattern;
}
// Batch the grass marks into three fills, anchored to world cells.
export function turf(c,x,y,w,h){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let layer=0;layer<3;layer++){
  c.beginPath();
  for(let u=Math.floor((x-64)/128);u<=(x+w+30)/128;u++)
  for(let v=Math.floor((y-42)/128);v<=(y+h+30)/128;v++){
   const r=random(seed(u,v)^((layer+1)*55287));
   const a=u*128+r()*128,b=v*128+r()*128;
   for(let k=0;k<6;k++){
    const xx=a+r()*40,yy=b+r()*25;
    if(layer===2){
     const tx=u*128+r()*128,ty=v*128+r()*128;
     c.moveTo(tx-5,ty-5);c.lineTo(tx,ty-1);c.lineTo(tx+3,ty-6);
     c.lineTo(tx+1,ty+1);c.closePath();
    }else{
     const dx=4+r()*20;
     c.moveTo(xx-dx,yy+dx*.34);c.quadraticCurveTo(xx,yy-10,xx+dx,yy-dx*.34);
     c.quadraticCurveTo(xx,yy+9,xx-dx,yy+dx*.34);
    }
   }
  }
  c.fillStyle=['#54854225','#dff78b28','#38743f4a'][layer];c.fill();
 }
 c.restore();
}
// All crown variants share a light source in the upper left. The lower
// lobes shade the trunk and the upper leaves catch the afternoon light.
const palettes=[
 ['#225549','#337453','#52964e','#7ab449','#aed45b','#def289'],
 ['#205447','#2b7355','#439055','#67aa58','#95ca63','#c6eb88'],
 ['#285641','#447d41','#68a244','#99be48','#bddb57','#e1ef88'],
 ['#214e48','#316c50','#438657','#5c9e59','#8cbe66','#c4df75'],
 ['#365a39','#537e38','#79a43e','#9fc348','#c8da62','#f0f491']
];
const crowns=new Map();
function crown(id){
 if(crowns.has(id))return crowns.get(id);
 const art=sprite(160,(c,s)=>{
  const r=random(id*883+451),pal=palettes[id%palettes.length];
  c.translate(s/2,s/2);
  const lobes=[[-17,7,35],[19,6,33],[-2,-14,31]];
  for(let i=0;i<12;i++){
   const a=i*TAU/12,reach=32+r()*8;
   lobes.push([Math.cos(a)*reach,Math.sin(a)*reach*.85,15+r()*9]);
  }
  for(const [x,y,w] of lobes)oval(c,x,y+4,w+1,w*.94,pal[0]);
  function cluster(x,y,w,i){
   oval(c,x,y+2,w,w*.94,pal[i]);
   for(let j=0;j<7;j++){
    const a=j*2.4,rad=w*(.23+r()*.23);
    oval(c,x-2+w*.61*Math.cos(a),y-4+w*.51*Math.sin(a),rad,rad*.95,pal[i+1]);
   }
   oval(c,x-3,y-5,w*.72,w*.62,pal[i+1]);
   for(let j=0;j<8;j++){
    const a=j*2.4,len=w*r()*.68;
    oval(c,x-4+len*Math.cos(a),y-7+len*Math.sin(a),w*(.10+r()*.17),w*.14,pal[i+2],r()*2-1);
   }
  }
  for(const [x,y,w] of lobes)cluster(x,y,w,x*.45+y>6?0:1);
  for(const [x,y,w] of [[17,13,21],[-19,14,20],[22,-15,19],[-14,-15,25],[4,-1,18]])
   cluster(x,y,w, x+y>12?1:2);
  for(let j=0;j<21;j++){
   const a=j*2.4,d=r()*30;
   oval(c,-12+d*Math.cos(a),-17+d*Math.sin(a),2+r()*3,1.8,pal[5],-.6);
  }
 });
 crowns.set(id,art);return art;
}
export function canopy(c,t,alpha=1){
 const id=seed(t.x,t.y)%20;
 const s=t.r/49,sz=160*s;
 const old=c.globalAlpha;c.globalAlpha*=alpha;
 c.drawImage(crown(id),t.x-sz/2,t.y-12-sz/2,sz,sz);
 c.globalAlpha=old;
}
export function shrub(c,x,y,r,id){
 const sz=r*2.36;
 c.drawImage(crown(id%20),x-sz/2,y-sz/2,sz,sz);
}
export function bed(c,x,y,id,r=14){
 shrub(c,x,y,r,id);
 const rand=random(seed(x,y));
 for(let j=0;j<6;j++){
  const a=j*2.4,d=r*rand()*.65,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d-2;
  oval(c,xx,yy,2.7,2.3,['#ff958c','#fff9d5','#c7a3fb','#ffe278'][id%4]);
  oval(c,xx-1,yy-.7,1,1,'#fff9db');
 }
}
// One non-zero path for the union of the crowns. Overlapping shade has the
// same density under a group of trees as under an isolated tree.
export function treeShade(c,trees){
 c.save();
 for(const [pad,ink] of [[5,'#24494d16'],[2,'#20484c20'],[0,'#18394732']]){
  c.beginPath();
  for(const t of trees){
   const r=t.r;
   for(const [dx,dy,s] of [[.22,.42,.75],[.84,.37,.67],[.50,-.01,.68]]){
    const x=t.x+r*dx,y=t.y+dy*r,rx=r*s+pad;
    c.moveTo(x+rx,y);c.ellipse(x,y,rx,rx*.92,0,0,TAU);
   }
  }
  c.fillStyle=ink;c.fill();
 }
 c.restore();
}
export function buildingShade(c,{x,y,w,h},height=26){
 const dx=height*.81,dy=height;
 for(const [pad,ink] of [[4,'#2637520e'],[2,'#1c35491c'],[0,'#18364736']]){
  c.fillStyle=ink;c.beginPath();c.moveTo(x,y+h);
  c.lineTo(x+w,y);c.lineTo(x+w+dx+pad,y+dy);
  c.lineTo(x+w+dx+pad,y+h+dy+pad);c.lineTo(x+dx,y+h+dy+pad);
  c.closePath();c.fill();
 }
}
export function lawn(c,x,y,w,h){
 c.fillStyle='#92bd68';c.fillRect(x,y,w,h);
 turf(c,x,y,w,h);
}
const verges=new Map(),blooms=new Map();
export function verge(c,t){
 const id=seed(t.x,t.y)%12;
 if(!verges.has(id))verges.set(id,sprite(128,p=>{
  const rand=random(id*12539);
  for(let i=0;i<7;i++){
   const a=i*2.4,r=36*(.67+.39*rand()),x=64+r*Math.cos(a),y=64+r*Math.sin(a);
   oval(p,x,y,8+rand()*11,4+rand()*5,'#51844560',a);
   if(i%3)continue;
   for(let j=0;j<6;j++){
    const u=x+rand()*14-7,v=y+rand()*10-5;
    oval(p,u,v,3.3,1.8,rand()<.5?'#507c42':'#93be52',j*2.4);
    if(j===1||j===3)oval(p,u-1,v-2,1.9,1.7,i===0?'#ffde72':'#fff7d3');
   }
  }
 }));
 const half=t.r*1.78;
 c.drawImage(verges.get(id),t.x-half,t.y-half,half*2,half*2);
}
function flowers(id){
 if(!blooms.has(id))blooms.set(id,sprite(112,p=>{
  const r=random(id*25471+432);
  for(let k=0;k<9+id%8;k++){
   const a=k*2.4,d=r()*50,u=56+Math.cos(a)*d,v=56+Math.sin(a)*d*.6;
   oval(p,u,v,3.8,2,'#57834588',a);
   oval(p,u+1,v-2,2.1,2,k%4?'#fffbd6':'#ffd55c');
  }
 }));
 return blooms.get(id);
}
export function meadow(c,{left,top,right,bottom}){
 turf(c,left,top,right-left,bottom-top);
 // Shared world cells, not tile-local random numbers, so clusters can
 // straddle seams. These are painted before every road, garden and path.
 for(let i=Math.floor((left-180)/210);i<=Math.floor((right+180)/210);i++)
 for(let j=Math.floor((top-160)/170);j<=Math.floor((bottom+160)/170);j++){
  const r=random(seed(i,j)),x=i*210+r()*210,y=j*170+r()*170;
  const wash=c.createRadialGradient(x,y,0,x,y,155);
  wash.addColorStop(0,r()<.5?'#ffe37945':'#3884593b');wash.addColorStop(1,'#d9ea8300');
  c.fillStyle=wash;c.fillRect(x-155,y-155,310,310);
  if(x>left-56&&x<right+56&&y>top-56&&y<bottom+56)
   c.drawImage(flowers(seed(i,j)%16),x-56,y-56);
 }
}

// Only sample true shoreline. The overlapping polygons also contain seams
// where the channel opens into a lake. The bridge has a clear approach.
export function shoreline(waters,isWater,clear,bridge){
 const reeds=[],ripples=[];
 for(const water of waters)for(const [i,a] of water.entries()){
  const b=water[(i+1)%water.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  if(len<1)continue;
  const r=random(seed(a.x,a.y));
  for(let d=7;d<len;d+=20+r()*22){
   const x=a.x+dx*d/len,y=a.y+dy*d/len;
   if(Math.abs(x-bridge.x)<bridge.w/2+35||isWater(x+dy/len*14,y-dx/len*14))continue;
   if(!isWater(x-dy/len*8,y+dx/len*8)||!clear(x,y,21))continue;
   reeds.push({x,y,angle:Math.atan2(dy,dx),n:seed(x,y)});
  }
 }
 for(let i=0;i<1450;i++){
  const r=random(i*13217+417),x=1150+r()*3950,y=5830+r()*1200;
  if(isWater(x-19,y)&&isWater(x+19,y)&&isWater(x,y-6)&&isWater(x,y+6))
   ripples.push({x,y,phase:r()*TAU,w:4+r()*13});
 }
 return {reeds,ripples};
}
export function lakeBed(c,waters,bank,area){
 if(area.bottom<5750||area.left>5100||area.right<1100)return;
 c.save();
 c.beginPath();
 for(const points of waters){
  c.moveTo(points[0].x,points[0].y);
  for(const p of points)c.lineTo(p.x,p.y);
  c.closePath();
 }
 const blue=c.createLinearGradient(0,5950,120,6950);
 blue.addColorStop(0,'#77c7ba');blue.addColorStop(.46,'#4eacb7');blue.addColorStop(1,'#388b9f');
 c.fillStyle=blue;c.fill();
 c.save();c.clip();
 for(const p of bank.reeds){
  if(p.x<area.left-60||p.x>area.right+60||p.y<area.top-60||p.y>area.bottom+60)continue;
  oval(c,p.x,p.y,52,18,'#bcf5bf36',p.angle);
  oval(c,p.x,p.y,32,8,'#d4efaa44',p.angle);
 }
 for(const {x,y,w,phase} of bank.ripples){
  if(x<area.left-22||x>area.right+22||y<area.top-8||y>area.bottom+8)continue;
  oval(c,x,y,w,1.35,phase>3?'#c8f3dd50':'#246f913b',-.045);
  oval(c,x+w*.4,y+4,w*.47,.9,'#b9eced62');
 }
 c.restore();
 for(const {x,y,n} of bank.reeds){
  if(x<area.left-24||x>area.right+24||y<area.top-24||y>area.bottom+24)continue;
  const r=random(n);
  if(n%5<2){
   oval(c,x,y+1,7,4,'#3d675a65');oval(c,x,y,5,3,'#919b81');oval(c,x-1,y-1,4,2,'#d1d3a8');
   continue;
  }
  oval(c,x+2,y+2,12,4,'#28595554');
  for(let k=0;k<10;k++){
   const u=x+r()*15-8,v=y+r()*4-2,h=5+r()*12;
   line(c,u,v,u+(r()-.5)*9,v-h,2.6,['#346c52','#659743','#a9c649'][k%3]);
   if(k===1||k===6)line(c,u,v-h,u,v-h-4,2.7,'#905331');
  }
 }
 c.restore();
}
export function sparkle(c,bank,area,time){
 if(!area||area.bottom<5750||area.left>5100||area.right<1100)return;
 c.save();c.fillStyle='#fffcd9';
 for(const {x,y,phase,w} of bank.ripples){
  if(x<area.left||x>area.right||y<area.top||y>area.bottom)continue;
  const pulse=Math.sin(time*(1+w*.055)+phase);
  if(pulse<.55)continue;
  c.globalAlpha=(pulse-.55)*1.7;
  c.fillRect(x-w*.5+Math.sin(time+phase)*3,y,w,1.6);
  if(pulse>.96&&w>12)c.fillRect(x,y-2,1.8,6);
 }
 c.restore();
}

// Quiet, world-anchored movement. These do not participate in wildlife
// discovery and never change the simulation's random number stream.
export function summerAir(c,area,time,reduced,clear=1){
 if(reduced||clear<=0)return;
 const {left,top,right,bottom}=area;
 c.save();
 for(let i=Math.floor(left/240)-1;i<=Math.ceil(right/240);i++)
 for(let j=Math.floor(top/215)-1;j<=Math.ceil(bottom/215);j++){
  const n=seed(i,j),phase=n%628/100;
  const x=i*240+n%219+Math.sin(time*.33+phase)*47;
  const y=j*215+(n>>>8)%201+Math.cos(time*.58+phase)*15;
  const strength=.5+Math.sin(time*.85+phase)*.5;
  c.globalAlpha=.5*strength*clear;
  oval(c,x,y,2.2,1.1,'#fffabe',phase+time);
 }
 // Swifts cross on a fixed track, casting a much softer shadow beneath.
 const t=time%42;
 if(t<30){
  const x=t*295-280,y=850+(Math.floor(time/42)*1747)%4600+t*37;
  if(x>left-130&&x<right+130&&y>top-100&&y<bottom+100){
   for(let i=0;i<3;i++){
    const u=x-i*53,v=y+[0,48,-33][i]+Math.sin(t+i)*21;
    const wing=5+Math.sin(t*10+i)*5;
    for(let shadow=1;shadow>=0;shadow--){
     c.save();c.translate(u+shadow*34,v+shadow*42);c.rotate(.15);
     c.globalAlpha=(shadow?.16:.81)*clear;c.fillStyle='#233d4b';
     c.beginPath();c.moveTo(-6,-13);c.quadraticCurveTo(wing,-6,5,0);
     c.quadraticCurveTo(wing,6,-6,13);c.lineTo(0,2);c.lineTo(-7,0);c.lineTo(0,-2);c.fill();c.restore();
    }
   }
  }
 }
 c.restore();
}
