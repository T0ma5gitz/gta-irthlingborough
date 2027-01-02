// What is lying about, painted once into the ground. Nothing here moves.
import {drawTraffic} from './traffic-art.mjs?v=161';
import {drawPoliceCar} from './police-art.mjs?v=161';
import {rng} from './after-plan.mjs?v=169';
const TAU=Math.PI*2;
export const box=(c,x,y,w,h,col,r=1)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
export const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
export const oval=(c,x,y,rx,ry,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();};
export const ln=(c,p,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke();};
export const pl=(c,p,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.closePath();c.fill();};
export const words=(c,s,x,y,size,col,a=0,font='800')=>{c.save();c.translate(x,y);c.rotate(a);c.font=font+' '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0);c.restore();};
// An uneven closed edge, the same every time for the same seed.
export function blob(c,rx,ry,seed,n=14,rough=.24){const r=rng(seed),p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1-rough+r()*rough*2;p.push([Math.cos(a)*rx*k,Math.sin(a)*ry*k]);}c.beginPath();for(let i=0;i<=n;i++){const a=p[i%n],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?c.quadraticCurveTo(a[0],a[1],...m):c.moveTo(...m);}c.closePath();}
export const fillBlob=(c,rx,ry,seed,col,n,rough)=>{blob(c,rx,ry,seed,n,rough);c.fillStyle=col;c.fill();};

// A stain with no edge to speak of.
export const stain=(c,rx,ry,seed,rgb,a)=>{const r=rng(seed);for(let i=0;i<7;i++){const q=rx*(i?.34+r()*.3:.8),x=i?(r()-.5)*rx*1.25:0,y=i?(r()-.5)*ry*1.2:0,k=ry/rx;c.save();c.translate(x,y);c.scale(1,k);const g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,'rgba('+rgb+','+(a*.62).toFixed(3)+')');g.addColorStop(.55,'rgba('+rgb+','+(a*.34).toFixed(3)+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.beginPath();c.arc(0,0,q,0,TAU);c.fill();c.restore();}};

// ---- The yellow ---------------------------------------------------------------
export const GOO={deep:'#6d7208',edge:'#a3a70c',body:'#d3d312',light:'#ebe83a',shine:'#fbfac0'};
// A puddle that is still pulling itself apart: a thick middle, and necks that
// run out to drops. Each layer is the whole shape again, a little smaller.
export function goop(c,size,seed,{thin=false}={}){
 const r=rng(seed),mid=[],arms=[];for(let i=0;i<4;i++){const a=r()*TAU,d=size*.24*(i?1:0);mid.push([Math.cos(a)*d,Math.sin(a)*d*.85,size*(.34+r()*.14)]);}
 const n=3+Math.floor(r()*3),turn=r()*TAU;for(let i=0;i<n;i++){const a=turn+(i+r()*.7)/n*TAU,d=size*(.55+r()*.45),q=size*(.09+r()*.13)*(1.25-d/size*.4);arms.push([Math.cos(a)*d,Math.sin(a)*d*.85,q,a]);}
 const lip=Math.max(.9,Math.min(4.5,size*.075));c.lineCap='round';
 const all=(dx,dy,ins,col)=>{c.fillStyle=c.strokeStyle=col;for(const [x,y,q] of arms){const w=Math.max(.5,q-ins);c.lineWidth=Math.max(.6,(q*.95-ins)*1.5);c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(x*.55+y*.12+dx,y*.55-x*.12+dy,x+dx,y+dy);c.stroke();c.beginPath();c.ellipse(x+dx,y+dy,w,w*.92,0,0,TAU);c.fill();}c.beginPath();for(const [x,y,q] of mid){const w=Math.max(.5,q-ins);c.moveTo(x+dx+w,y+dy);c.ellipse(x+dx,y+dy,w,w*.88,0,0,TAU);}c.fill();};
 if(!thin)all(1.5,2.5,-.8,'#1f220a55');all(0,0,-.7,'#5b6007');all(0,-.3,lip*.45,GOO.edge);all(-lip*.14,-lip*.45,lip*1.05,'#d0cf14');
 if(size>6){const [x,y,q]=mid[0];c.save();c.globalAlpha*=.75;const g=c.createRadialGradient(x-q*.3,y-q*.4,0,x,y,q*1.25);g.addColorStop(0,'#f1ef58');g.addColorStop(1,'#d9d81a00');c.fillStyle=g;c.beginPath();c.arc(x,y,q*.96-lip*.8,0,TAU);c.fill();c.restore();
  c.strokeStyle=GOO.shine;c.lineWidth=Math.max(.7,size*.04);c.beginPath();c.ellipse(-size*.05,-size*.07,size*.33,size*.27,0,Math.PI*1.08,Math.PI*1.38);c.stroke();for(const [u,v,w] of arms)if(w>3){c.lineWidth=Math.max(.6,w*.15);c.beginPath();c.arc(u-lip*.1,v-lip*.4,w*.52,Math.PI*1.1,Math.PI*1.45);c.stroke();}}
 for(let i=0;i<1+size/9;i++){const a=r()*TAU,d=size*(.95+r()*.55),q=.6+r()*1.6,x=Math.cos(a)*d,y=Math.sin(a)*d*.86;dot(c,x+.4,y+.6,q+.45,'#5b6007');dot(c,x,y,q,GOO.body);}
 for(let i=0;i<size/11;i++){const a=r()*TAU,d=r()*size*.34,q=1.2+r()*size*.05,x=Math.cos(a)*d,y=Math.sin(a)*d*.86;c.strokeStyle='#8f9410';c.lineWidth=.9;c.beginPath();c.arc(x,y,q,0,TAU);c.stroke();dot(c,x-q*.3,y-q*.35,q*.28,GOO.shine);}
}
export function hand(c,x,y,a,k=1){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);oval(c,0,0,2.7,3,GOO.body);for(let i=0;i<4;i++){const u=-2.3+i*1.5;c.strokeStyle=GOO.body;c.lineWidth=1.15;c.lineCap='round';c.beginPath();c.moveTo(u,-2.2);c.lineTo(u*1.35,-6.2+Math.abs(i-1.5)*.8);c.stroke();}c.beginPath();c.moveTo(2.3,.4);c.lineTo(4.6,-1.7);c.stroke();ln(c,[-1,2.6,-1.4,8],GOO.edge,1);ln(c,[1,2.6,.8,6],GOO.edge,.8);c.restore();}
export function veins(c,len,seed){
 const r=rng(seed),seg=[];const grow=(x,y,a,l,w)=>{if(w<.5||l<6)return;let u=x,v=y;const n=4;for(let i=0;i<n;i++){a+=(r()-.5)*.55;const p=u+Math.cos(a)*l/n,q=v+Math.sin(a)*l/n,ww=w*(1-i/n*.4);seg.push([u,v,p,q,ww]);u=p;v=q;if(r()<.52)grow(u,v,a+(r()<.5?-1:1)*(.5+r()*.7),l*(.3+r()*.25),ww*.52);}grow(u,v,a,l*.56,w*.56);};
 grow(0,0,0,len*.62,Math.min(9,2.2+len*.022));c.lineCap='round';
 for(const [dx,k,col] of [[1.4,2.4,'#14160a55'],[0,1,'#1d1d12'],[-.5,.36,'#4c4a22']]){c.strokeStyle=col;for(const [x,y,u,v,w] of seg){c.lineWidth=Math.max(.5,w*k);c.beginPath();c.moveTo(x+dx,y+dx);c.lineTo(u+dx,v+dx);c.stroke();}}
 for(const [x,y,,,w] of seg)if(w>1.8&&r()<.26){dot(c,x,y,w*.62,GOO.edge);dot(c,x-w*.15,y-w*.2,w*.34,GOO.light);}
}
export function sacs(c,size,seed){
 const r=rng(seed);c.save();stain(c,size*2.9,size*2.4,seed,'34,35,16',.6);c.restore();veins(c,size*2.8,seed+4);
 const l=[];for(let i=0;i<5+Math.floor(r()*4);i++){const a=r()*TAU,d=size*(.2+r()*1.15);l.push([Math.cos(a)*d,Math.sin(a)*d*.8,size*(.34+r()*.42)]);}l.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,q] of l){oval(c,x+2,y+q*.55,q*1.05,q*.7,'#1113078a');const g=c.createRadialGradient(x-q*.3,y-q*.4,q*.1,x,y,q);g.addColorStop(0,'#fbf9c0');g.addColorStop(.3,'#e6e236');g.addColorStop(.75,'#b0a81a');g.addColorStop(1,'#565010');c.fillStyle=g;c.beginPath();c.ellipse(x,y,q,q*1.06,0,0,TAU);c.fill();c.strokeStyle='#3a351588';c.lineWidth=.9;c.beginPath();c.arc(x+q*.1,y,q*.72,-.6,1.5);c.stroke();c.beginPath();c.moveTo(x,y+q*.9);c.quadraticCurveTo(x+q*.5,y,x+q*.2,y-q*.8);c.stroke();}
}

// ---- Vehicles --------------------------------------------------------------------
const wheel=(c,x,y,w=15,h=6)=>box(c,x-w/2,y-h/2,w,h,'#191f21',1.5);
const squares=(c,x,y,n,w,h,a,b)=>{for(let i=0;i<n;i++)for(let j=0;j<2;j++)box(c,x+i*w,y+j*h,w,h,(i+j)%2?a:b,0);};
function body(c,t){
 const {length:l,width:w,model}=t,x=-l/2,y=-w/2;
 if(model==='patrol')return drawPoliceCar(c,{x:0,y:0,a:0,emergency:false,still:true});
 if(model==='ambulance'){for(const u of [x+18,-x-20])for(const s of [-1,1])wheel(c,u,s*(w/2-1),17);box(c,x,y,l,w,'#c9cbb2',5);box(c,x+2,y+2,70,w-4,'#d6d8c4',3);squares(c,x+4,y+1,9,7,3.4,'#4f7f43','#c9cc4a');squares(c,x+4,-y-8,9,7,3.4,'#4f7f43','#c9cc4a');box(c,x+22,-3,22,6,'#4f7f43');box(c,x+30,-11,6,22,'#4f7f43');box(c,20,y+4,12,w-8,'#3f4d4b',3);pl(c,[27,y+5,38,y+8,38,-y-8,27,-y-5],'#2b3b42');box(c,39,y+6,10,w-12,'#d0d2bc',3);box(c,12,y+6,6,w-12,'#27476b',2);box(c,x,y+4,3,w-8,'#9a9c8a');return;}
 if(model==='engine'){for(const u of [x+30,x+46,-x-28])for(const s of [-1,1])wheel(c,u,s*(w/2-1),20,7);box(c,x,y,l,w,'#8e2f2a',5);squares(c,x+4,y+1,13,8,3.2,'#b9b45a','#a3322c');squares(c,x+4,-y-8,13,8,3.2,'#b9b45a','#a3322c');box(c,x+8,y+9,94,w-18,'#75777a',2);for(let i=0;i<11;i++)box(c,x+12+i*8,y+11,2,w-22,'#4a4e52');for(const s of [-1,1])ln(c,[x+4,s*7,x+112,s*7],'#b8bbb8',2);for(let i=0;i<14;i++)ln(c,[x+6+i*8,-7,x+6+i*8,7],'#a5a9a8',1.2);pl(c,[50,y+4,64,y+7,64,-y-7,50,-y-4],'#26353c');box(c,38,y+7,8,w-14,'#27476b',2);return;}
 if(model==='army'){for(const u of [x+22,x+42,-x-26])for(const s of [-1,1])wheel(c,u,s*(w/2-1),19,7);box(c,x,y+1,84,w-2,'#525a41',3);for(let i=0;i<7;i++){box(c,x+4+i*12,y+2,2,w-4,'#3b422f');box(c,x+6+i*12,y+2,3,w-4,'#69714f');}box(c,20,y+2,l/2-22,w-4,'#4b533a',4);pl(c,[34,y+5,44,y+7,44,-y-7,34,-y-5],'#232d2e');box(c,47,y+8,15,w-16,'#565e43',2);ln(c,[22,0,33,0],'#39402c',2);dot(c,27,-11,5,'#3f4632');return;}
 if(model==='coach'){for(const u of [x+34,-x-40])for(const s of [-1,1])wheel(c,u,s*(w/2-1),21,7);box(c,x,y,l,w,t.color,7);box(c,x+3,y+2,l-6,4,'#25323a');box(c,x+3,-y-6,l-6,4,'#25323a');for(let i=0;i<11;i++){box(c,x+8+i*16,y+2,1.6,4,t.color,0);box(c,x+8+i*16,-y-6,1.6,4,t.color,0);}box(c,x+10,y+9,l-34,w-18,'#00000018',4);for(const u of [-54,0,48])box(c,u,-9,22,18,'#8f9694',2);pl(c,[-x-13,y+4,-x-4,y+7,-x-4,-y-7,-x-13,-y-4],'#26363e');return;}
 if(model==='jeep'){for(const u of [x+15,-x-15])for(const s of [-1,1])wheel(c,u,s*(w/2-1),16,7);box(c,x,y,l,w,'#525a41',4);box(c,x+4,y+4,40,w-8,'#646c4d',3);pl(c,[6,y+4,15,y+6,15,-y-6,6,-y-4],'#232d2e');dot(c,31,0,6,'#2c3027');return;}
 drawTraffic(c,{type:'traffic',model,color:t.color,x:0,y:0,a:0});
}
export function vehicle(c,t){
 const {length:l,width:w}=t,r=rng(t.n+5),big=l>110,x=-l/2,y=-w/2;c.save();c.rotate(t.a);
 c.save();c.rotate(-t.a);c.translate(4,7);c.rotate(t.a);box(c,x-1,y-1,l+4,w+3,'#0d141744',8);c.restore();
 if(t.rolled){
  // On its roof, wheels to the sky.
  box(c,x,y+2,l,w-4,'#2a2d2e',7);box(c,x+5,y+5,l-10,w-10,'#3c4040',4);ln(c,[x+14,-2,x+l*.55,-2,x+l*.6,5,x+l-12,5],'#6a5a48',3.4);box(c,x+l*.42,-8,17,9,'#57534b',3);for(const u of [x+15,-x-15]){ln(c,[u,y+5,u,-y-5],'#77736a',3);for(const s of [-1,1]){box(c,u-8,s*(w/2-3)-4,16,8,'#15191a',3);oval(c,u,s*(w/2-3),4,2.4,'#82857f');}}
  for(let i=0;i<9;i++)dot(c,x+8+r()*(l-16),y+6+r()*(w-12),1+r()*2.4,'#7a4f33aa');
 }else{
  if(t.burnt){body(c,{...t,color:'#41362f'});c.save();c.beginPath();c.roundRect(x-1,y-1,l+2,w+2,6);c.clip();c.fillStyle='#17130fb8';c.fillRect(x-2,y-2,l+4,w+4);for(let i=0;i<22;i++)oval(c,x+r()*l,y+r()*w,3+r()*9,2+r()*5,['#6b3f2566','#0c0a0999','#7d796f44','#54301f77'][i%4],r()*3);box(c,-18,y+6,26,w-12,'#0a0908',4);for(let i=0;i<4;i++)ln(c,[-15+i*7,y+8,-15+i*7,-y-8],'#4a3a30',1.3);c.restore();}
  else{
   body(c,t);
   c.save();c.beginPath();c.roundRect(x,y,l,w,6);c.clip();
   for(let i=0;i<7+l/16;i++)oval(c,x+r()*l,y+r()*w,4+r()*12,2+r()*5,['#4b453833','#c9c6b22e','#37332a33'][i%3],r()*3);
   if(!t.goop||t.goop<.5)for(let i=0;i<3+l/50;i++){const u=x+10+r()*(l-20),v=y+5+r()*(w-10);c.save();c.translate(u,v);fillBlob(c,6+r()*9,4+r()*6,t.n+i,'#cfd2cbdd',9,.35);c.restore();}
   c.restore();
   if(t.glass&&!big){const u=t.model==='van'?17:t.model==='patrol'?16:15;for(let i=0;i<9;i++){const a=i/9*TAU;ln(c,[u,2,u+Math.cos(a)*6,2+Math.sin(a)*11],'#dfe9e8aa',.7);}dot(c,u,2,2.6,'#0c1416');}
  }
  // Doors, hinged at the front and left where they swung.
  const at=big?l*.3:t.model==='van'?14:6,d=big?20:19;for(const [bit,s,u] of [[1,-1,at],[2,1,at],[4,-1,at-22],[8,1,at-22]])if(t.open&bit&&!(u<at&&['van','coupe','boxvan'].includes(t.model))&&!(t.model==='ambulance'&&bit>3)){box(c,u-d+3,s*(w/2-4)-3,d-4,6,'#11181a');c.save();c.translate(u,s*(w/2-1));c.rotate(s*(1.95+r()*.35)-(s<0?0:0));box(c,0,-1.9,d,3.8,t.burnt?'#2c231e':t.color||'#6a6f6c',1.5);box(c,4,-1.1,d-8,2.2,'#26343a');c.restore();}
  if(t.model==='ambulance'&&t.open&4){box(c,x-1,y+6,9,w-12,'#151b1c');for(const s of [-1,1]){c.save();c.translate(x,s*(w/2-3));c.rotate(Math.PI+s*.5);box(c,0,-1.6,17,3.2,'#c9cbb2');c.restore();}}
  if(t.boot&&!big){box(c,x+1,y+7,11,w-14,'#101617',2);c.save();c.translate(x+13,0);box(c,-5,y+6,7,w-12,t.color||'#777',2);c.restore();box(c,x+3,-7,6,7,'#6c5a42');}
 }
 if(t.goop){const n=2+Math.floor(t.goop*5);for(let i=0;i<n;i++){c.save();c.translate(x+r()*l,y+r()*w);goop(c,7+t.goop*13*r(),t.n+i*9,{thin:true});c.restore();}for(let i=0;i<3;i++)hand(c,-12+r()*26,(r()<.5?-1:1)*(w/2-4),r()*6,.9);}
 c.restore();
}

// ---- Everything else ------------------------------------------------------------------
const r2=(n,i)=>((Math.imul(n+i*7919,2654435761)>>>0)/4294967296);
const WOOD=['#6f5b43','#5d4c39','#7d6a50'];
const crate=(c,x,y,w,h,col='#5d6347')=>{box(c,x+2,y+3,w,h,'#0d141740');box(c,x,y,w,h,col);ln(c,[x+2,y+2,x+w-2,y+h-2],'#00000033',1.2);c.strokeStyle='#00000044';c.lineWidth=1.2;c.strokeRect(x+1.5,y+1.5,w-3,h-3);};
export const ART={
 car:vehicle,
 // Stains and wear
 mud(c,t){c.rotate(t.n%7);stain(c,t.size*1.1,t.size*.68,t.n,'62,50,32',.5);const r=rng(t.n);for(let i=0;i<7;i++){const x=(r()-.5)*t.size*1.3,y=(r()-.5)*t.size*.6;oval(c,x,y,3+r()*5,1.4+r()*1.6,'#2f281b66',r());}},
 melt(c,t){c.rotate(t.a);const s=t.size;fillBlob(c,s*1.08+2,s*.6+2.5,t.n,'#2d2c2433',17,.34);fillBlob(c,s,s*.55,t.n,'#aeb4b2',17,.34);c.save();blob(c,s,s*.55,t.n,17,.34);c.clip();c.translate(-1.5,-2.4);fillBlob(c,s*.97,s*.52,t.n,'#dde1df',17,.34);const r=rng(t.n);for(let i=0;i<s/4;i++)oval(c,(r()-.5)*s*2,(r()-.5)*s,2+r()*5,1+r()*2,['#b7bcb7aa','#f1f3f1aa','#8d8a7a66'][i%3],r());c.restore();for(let i=0;i<4;i++){const a=r2(t.n,i)*TAU;oval(c,Math.cos(a)*s*1.2,Math.sin(a)*s*.72,2+r2(t.n,i+9)*4,1.5+r2(t.n,i+5)*2,'#ced3d0');}},
 blight(c,t){stain(c,t.size*1.15,t.size*.85,t.n,'30,30,16',.5);const r=rng(t.n);for(let i=0;i<14;i++){const a=r()*TAU,d=Math.sqrt(r())*t.size*.85,x=Math.cos(a)*d,y=Math.sin(a)*d*.75;ln(c,[x,y,x+(r()-.5)*7,y-5-r()*7],['#1d1c14','#2e2c1b'][i%2],1.2);}},
 leaves(c,t){const r=rng(t.n);for(let i=0;i<13;i++){const a=r()*TAU,d=r()*38;oval(c,Math.cos(a)*d,Math.sin(a)*d,2.6,1.3,['#6b5233','#57432c','#7a6a40','#493c2a'][i%4]+'cc',r()*3);}},
 puddle(c,t){c.rotate(t.a);fillBlob(c,t.size+3,t.size*.5+3,t.n,'#3a352a55',14,.26);fillBlob(c,t.size,t.size*.5,t.n,t.ice?'#a9b8bc':'#39474d',14,.26);c.save();blob(c,t.size*.97,t.size*.48,t.n,14,.26);c.clip();if(t.ice){const r=rng(t.n);for(let i=0;i<5;i++){const x=(r()-.5)*t.size*1.6,y=(r()-.5)*t.size*.7;ln(c,[x,y,x+(r()-.5)*26,y+(r()-.5)*14,x+(r()-.5)*40,y+(r()-.5)*18],'#dfe9ea99',.8);}oval(c,-t.size*.3,-t.size*.14,t.size*.4,t.size*.1,'#e3ecec88',-.2);}else{oval(c,-t.size*.18,-t.size*.16,t.size*.62,t.size*.15,'#8299a144',-.12);oval(c,-t.size*.34,-t.size*.22,t.size*.26,t.size*.06,'#b9cbd055',-.12);}c.restore();},
 crack(c,t){const r=rng(t.n);c.rotate(t.a);c.lineCap='round';const go=(x,y,a,l,w)=>{for(let i=0;i<5;i++){const u=x+Math.cos(a)*l/5,v=y+Math.sin(a)*l/5;ln(c,[x+.8,y+1,u+.8,v+1],'#a3a69a33',w);ln(c,[x,y,u,v],'#1f2628bb',w);if(t.weed&&r()<.3)for(let j=0;j<3;j++)ln(c,[u,v,u+(r()-.5)*7,v-3-r()*5],['#6c7547','#58603b','#7d8354'][j],1.1);x=u;y=v;a+=(r()-.5)*1.1;if(r()<.35&&w>.9)go(x,y,a+(r()<.5?-1:1),l*.45,w*.6);}};go(-t.size/2,0,0,t.size,1.7);go(0,0,2.2,t.size*.5,1.2);},
 pothole(c,t){const s=t.size,r=rng(t.n);c.rotate(t.n%6);for(let i=0;i<5;i++){let a=i*1.26+r(),x=Math.cos(a)*s*.8,y=Math.sin(a)*s*.6;for(let j=0;j<3;j++){const u=x+Math.cos(a)*s*.32,v=y+Math.sin(a)*s*.32;ln(c,[x,y,u,v],'#1b2123aa',1.5-j*.4);x=u;y=v;a+=(r()-.5)*1.2;}}fillBlob(c,s*1.02,s*.72,t.n,'#1a2022',11,.42);c.save();blob(c,s*1.02,s*.72,t.n,11,.42);c.clip();c.translate(2,3);fillBlob(c,s*.98,s*.66,t.n,'#343634',11,.42);for(let i=0;i<7;i++)dot(c,(r()-.5)*s*1.5,(r()-.5)*s,1+r()*2,['#4c4b45','#26292a'][i%2]);oval(c,0,s*.1,s*.5,s*.24,'#4c5b61');oval(c,-s*.1,s*.04,s*.24,s*.06,'#8b9ea588');c.restore();for(let i=0;i<7;i++)dot(c,(r()-.5)*s*3,(r()-.5)*s*2.4,.8+r()*1.2,'#2b3031');},
 skid(c,t){c.rotate(t.a);c.lineCap='butt';const w=t.wide||22,b=(t.bend||0)*t.len*.4;for(const s of [-1,1])for(const [k,al] of [[1,.34],[.7,.3]]){c.strokeStyle='#101517';c.globalAlpha=al;c.lineWidth=6;c.beginPath();c.moveTo(0,s*w/2);c.quadraticCurveTo(t.len*.5*k,s*w/2+b*.3,t.len*k,s*w/2+b);c.stroke();}},
 oil(c,t){fillBlob(c,t.size,t.size*.7,t.n,'#14181aaa',13,.3);c.globalAlpha*=.3;oval(c,-2,-2,t.size*.5,t.size*.22,'#8a6fa0',.3);oval(c,2,0,t.size*.38,t.size*.16,'#5f9aa0',.3);},
 scorch(c,t){const q=52*(t.s||1),g=c.createRadialGradient(0,0,q*.15,0,0,q);c.scale(1/(t.s||1),1/(t.s||1));g.addColorStop(0,'#0c0a09cc');g.addColorStop(.55,'#15110f88');g.addColorStop(1,'#15110f00');c.fillStyle=g;c.beginPath();c.arc(0,0,q,0,TAU);c.fill();},
 bank(c,t){c.rotate(t.a);fillBlob(c,t.size+2,11,t.n,'#5b574b88',18,.34);c.translate(0,-1.5);fillBlob(c,t.size,8.5,t.n,'#a9aaa2',18,.34);c.translate(0,-2);fillBlob(c,t.size*.86,5,t.n+2,'#cdd0ca',16,.4);const r=rng(t.n);for(let i=0;i<12;i++)dot(c,(r()-.5)*t.size*1.7,(r()-.5)*11,.7+r()*1.3,'#4a453a99');},
 drain(c,t){c.rotate(t.a);box(c,-9,-6,18,12,'#2a3032');for(let i=0;i<5;i++)box(c,-7+i*3.3,-4.5,1.7,9,'#5d6664',0);},
 manhole(c,t){dot(c,0,0,12.5,'#4b5152');dot(c,0,0,10.5,'#060809');c.strokeStyle='#6d5a3c';c.lineWidth=1;ln(c,[-4,-8,-4,7],'#4a4334',1.4);ln(c,[3,-8,3,7],'#4a4334',1.4);for(let y=-6;y<7;y+=4)ln(c,[-4,y,3,y],'#4a4334',1.2);oval(c,25,8,11.5,10.5,'#101516');dot(c,24,6,11,'#5b6262');dot(c,24,6,8.6,'#4c5353');for(let i=0;i<4;i++)ln(c,[18,2+i*3,30,2+i*3],'#6a7271',1);},
 hole(c,t){const s=t.size;for(let i=0;i<5;i++){const a=i*1.3+.4;c.save();c.rotate(a);ART.crack(c,{n:t.n+i,a:0,size:s*1.1});c.restore();}fillBlob(c,s+5,s*.86+5,t.n,'#8b8d83',19,.2);fillBlob(c,s,s*.86,t.n,'#22282a',19,.2);c.save();blob(c,s,s*.86,t.n,19,.2);c.clip();c.translate(0,7);fillBlob(c,s*.95,s*.8,t.n,'#3d3326',19,.2);c.translate(2,7);fillBlob(c,s*.78,s*.6,t.n+2,'#15120e',15,.22);ln(c,[-s,2,s,-6],'#5d6b6e',5);ln(c,[-s,1,s,-7],'#84959833',2);const r=rng(t.n);for(let i=0;i<7;i++)box(c,(r()-.5)*s*1.3,(r()-.5)*s,6+r()*8,5+r()*5,'#565b58');c.restore();},
 drag(c,t){c.rotate(t.a);const r=rng(t.n);c.lineCap='round';for(let i=0;i<6;i++){c.globalAlpha=.35+r()*.4;const y=(i-2.5)*3;ln(c,[r()*12,y,t.len*(.4+r()*.25),y+(r()-.5)*6,t.len*(.7+r()*.3),y*.7+(r()-.5)*12],[GOO.edge,GOO.body][i%2],1+r()*2.2);}c.globalAlpha=1;goop(c,9,t.n,{thin:true});},
 foot(c,t){c.rotate(t.a);const col=t.mud?'#453a2acc':GOO.body+'cc';oval(c,2,0,4.6,2.5,col);oval(c,-4.6,0,2.3,2,col);},
 goop(c,t){if(t.drain){c.scale(1,.8);goop(c,t.size,t.n,{thin:true});}else{c.rotate(t.n%6);goop(c,t.size,t.n);}},
 slick(c,t){const r=rng(t.n),s=t.size;for(let i=0;i<9;i++){const x=(r()-.5)*s*2.4,y=(r()-.5)*s*.9,q=s*(.14+r()*.3);c.save();c.translate(x,y);c.globalAlpha=.34;fillBlob(c,q*1.5,q*.6,t.n+i,GOO.edge,13,.35);c.globalAlpha=.5;fillBlob(c,q*1.2,q*.42,t.n+i+20,GOO.body,13,.35);c.globalAlpha=.4;oval(c,-q*.3,-q*.1,q*.5,q*.07,GOO.shine);c.restore();}},
 veins(c,t){c.rotate(t.a);veins(c,t.size,t.n);},
 sacs(c,t){sacs(c,t.size,t.n);},
 fungus(c,t){const r=rng(t.n);oval(c,0,3,t.size*2.4,t.size*1.3,'#20211699');for(let i=0;i<11;i++){const a=r()*TAU,d=r()*t.size*2,q=1.6+r()*t.size*.42,x=Math.cos(a)*d,y=Math.sin(a)*d*.6;ln(c,[x,y+q,x,y+q*2],'#b5ab7c',q*.5);oval(c,x+.8,y+1,q*1.2,q*.85,'#17170f88');oval(c,x,y,q*1.2,q*.8,['#9d8a3a','#7d6b3c','#c2b743'][i%3]);oval(c,x-q*.3,y-q*.25,q*.4,q*.2,'#e9e08a');}},
 climb(c,t){veins(c,t.size*1.6,t.n);c.rotate(2.6);veins(c,t.size*1.4,t.n+2);c.rotate(-2.6);goop(c,t.size*.6,t.n);},
 heart(c,t){
  const s=t.size,r=rng(t.n);stain(c,s*1.75,s*1.55,t.n,'26,27,14',.75);
  for(let i=0;i<16;i++){c.save();c.rotate(i/16*TAU+.1);c.translate(s*.3,0);veins(c,s*1.1,t.n+i);c.restore();}
  // It has come up through the ground and pushed outwards, one skin over another.
  const skin=(k,seed,dx,dy,fill)=>{c.save();c.translate(dx,dy);blob(c,s*k,s*.9*k,seed,27,.15);c.fillStyle=fill;c.fill();c.restore();};
  for(let i=0;i<13;i++){const a=i/13*TAU+r()*.3,d=s*(.93+r()*.16);c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.9);goop(c,30+r()*34,t.n+i*7);c.restore();}
  skin(1.02,t.n+1,4,7,'#1b1e0788');skin(1.01,t.n+1,0,0,'#4f5406');
  for(const [k,a,b] of [[.985,'#b9bb14','#8c900b'],[.8,'#d0cf1a','#a1a50e'],[.6,'#e2e02a','#b4b612'],[.42,'#eeec46','#c3c417']]){const seed=t.n+(k>.9?1:Math.round(k*50));skin(k+.015,seed,2.5,4.5,'#5f640677');const g=c.createRadialGradient(-s*.2*k,-s*.3*k,s*.1,0,0,s*1.05*k);g.addColorStop(0,a);g.addColorStop(1,b);skin(k,seed,0,0,g);c.save();c.translate(-1.5,-2);blob(c,s*(k-.03),s*.9*(k-.03),seed,27,.15);c.strokeStyle='#f6f59a38';c.lineWidth=2.4;c.stroke();c.restore();}
  c.save();blob(c,s*.97,s*.87,t.n+1,27,.15);c.clip();
  // Folds running down into the middle of it.
  c.lineCap='round';for(let i=0;i<38;i++){const a=i/38*TAU+r()*.14,d=62+r()*26,e=s*(.5+r()*.55),w=(r()-.5)*.34;for(const [o,col,l] of [[1.6,'#6a6e08aa',3.4],[0,'#eeec6688',1.3]]){c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(Math.cos(a)*d+o,Math.sin(a)*d*.9+o);c.quadraticCurveTo(Math.cos(a+w)*(d+e)*.5+o,Math.sin(a+w)*(d+e)*.45+o,Math.cos(a+w*.4)*e+o,Math.sin(a+w*.4)*e*.9+o);c.stroke();}}
  for(let i=0;i<12;i++){c.save();c.rotate(r()*TAU);c.translate(66,0);c.globalAlpha=.85;veins(c,70+r()*70,t.n+60+i);c.restore();}
  for(let i=0;i<40;i++){const a=r()*TAU,d=76+r()*(s-60),q=2+r()*r()*9,x=Math.cos(a)*d,y=Math.sin(a)*d*.9;oval(c,x+1,y+2,q+1,q*.9,'#6a6e08aa');const g=c.createRadialGradient(x-q*.3,y-q*.4,q*.1,x,y,q);g.addColorStop(0,'#fbfac0');g.addColorStop(.4,'#e4e232');g.addColorStop(1,'#a3a70c');c.fillStyle=g;c.beginPath();c.arc(x,y,q,0,TAU);c.fill();}c.restore();
  // The steps, what can still be seen of them, and the Cross itself.
  for(let i=2;i>=0;i--){const q=46+i*11;c.beginPath();for(let j=0;j<8;j++)c.lineTo(Math.cos(j*TAU/8+TAU/16)*q,-6+Math.sin(j*TAU/8+TAU/16)*q);c.closePath();c.fillStyle=['#5c5d50','#484a3f','#56574b'][i];c.fill();c.strokeStyle='#24261d';c.lineWidth=1.4;c.stroke();}
  for(let i=0;i<7;i++){const a=i*.9+.5;c.save();c.translate(Math.cos(a)*(44+i%3*7),-6+Math.sin(a)*(44+i%3*7));goop(c,13+i%3*6,t.n+i*3,{thin:true});c.restore();}
  c.save();c.translate(9,13);c.fillStyle='#0d0f0799';c.beginPath();c.roundRect(-17,-71,34,94,3);c.roundRect(-47,-41,94,32,3);c.fill();c.restore();box(c,-18,-72,36,96,'#33352a',3);box(c,-48,-42,96,34,'#33352a',3);box(c,-16,-70,32,92,'#b9b5a0',2);box(c,-46,-40,92,30,'#b9b5a0',2);box(c,-11,-65,8,80,'#d6d2bd',2);box(c,-41,-36,80,7,'#d6d2bd',2);ln(c,[4,-66,8,-44,1,-30,6,-8,2,14],'#3c3c30',1.3);ln(c,[20,-38,28,-24,38,-20],'#3c3c30',1.2);
 },
 crown(c,t){
  // It has started up the Cross, and is hanging off the arms.
  const r=rng(t.n);c.lineCap='round';for(const [x,y,u,v] of [[-46,30,-15,4],[42,34,15,8],[26,50,6,16]])for(const [w,col] of [[7,'#15160d'],[4,'#2f2d17'],[1.4,GOO.edge]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x*.7,y-26,u*1.9,v+34,u,v);c.stroke();}
  for(const [x,y,q] of [[4,-68,9],[-40,-32,8],[40,-30,9],[2,20,15]]){c.save();c.translate(x,y);goop(c,q,t.n+Math.round(x+y*3),{fingers:3});c.restore();}
  for(const [x,y,l] of [[-43,-26,34],[-36,-24,20],[36,-22,40],[43,-25,24],[-5,18,22]]){ln(c,[x,y,x+1,y+l],GOO.edge,3.2);ln(c,[x-.5,y,x+.4,y+l],GOO.light,1.2);dot(c,x+1,y+l,3.2,GOO.edge);dot(c,x+.6,y+l-.6,2.2,GOO.light);}
 },
 // Small things
 glass(c,t){const r=rng(t.n);for(let i=0;i<26;i++){const a=r()*TAU,d=r()*r()*26,x=Math.cos(a)*d,y=Math.sin(a)*d,q=1+r()*2.3;pl(c,[x,y-q,x+q,y+q*.6,x-q*.7,y+q],['#c5d8d9cc','#93aeb3bb','#eaf4f2dd'][i%3]);}},
 paper(c,t){c.rotate(t.a);const r=rng(t.n),s=.9+r()*.4;c.scale(s,s);box(c,-7,-9.5,15,20,'#0d14173a');box(c,-8,-11,15,20,'#b9b5a2');for(let i=0;i<5;i++)ln(c,[-6,-6+i*3,i%2?3:5,-6+i*3],'#6a685b',.9);box(c,-6,-10,11,3,'#4b4a42');if(r()<.4){c.rotate(.5);box(c,5,2,13,17,'#a9a591');for(let i=0;i<4;i++)ln(c,[7,5+i*3.4,16,5+i*3.4],'#6a685b',.8);}},
 bag(c,t){c.rotate(t.a);if(t.school){box(c,-9,-7,19,16,'#0d14174a',5);box(c,-10,-9,19,16,'#2f4d72',5);box(c,-6,-1,11,7,'#3f6290',2);ln(c,[-5,-9,-3,-14,3,-14,4,-9],'#1e3350',2);return;}const col=['#8b8f86','#7a6a4f','#a8a79a','#5b4a55'][t.n%4];oval(c,1.5,2,9,7,'#0d14174a');fillBlob(c,8.5,6.8,t.n,col,9,.22);ln(c,[-3,-5,0,-9,3,-5],'#00000055',1.3);ln(c,[-4,0,3,2],'#00000033',1);},
 tin(c,t){for(let i=0;i<4;i++){const a=t.a+i*1.9,x=Math.cos(a)*9*((i%3)+.4),y=Math.sin(a)*7;c.save();c.translate(x,y);c.rotate(a*3);box(c,-3.6,-2.2,8,5,'#0d14174a');box(c,-4,-2.6,8,5,['#8a3a33','#5f7b58','#a98a45','#56708a'][(t.n+i)%4]);box(c,-4,-2.6,1.4,5,'#b9bcb6');box(c,2.6,-2.6,1.4,5,'#b9bcb6');c.restore();}},
 bottle(c,t){c.rotate(t.a);box(c,-6,-2,9,4.4,'#5d7f74cc',2);box(c,3,-1,4,2.4,'#5d7f74cc');ln(c,[-4,-1,1,-1],'#cfe0d888',.9);},
 bread(c,t){c.rotate(t.a);box(c,-7,-4,14,8,'#a98a58',3);for(let i=-1;i<2;i++)ln(c,[i*4,-3,i*4+1,3],'#7f6239',1);},
 box(c,t){c.rotate(t.a);box(c,-8,-6,18,15,'#0d14174a');box(c,-9,-8,18,15,'#8f7755');box(c,-7,-6,14,11,'#4c3f2d');pl(c,[-9,-8,-14,-5,-14,7,-9,7],'#a0875f');pl(c,[9,-8,15,-10,15,4,9,7],'#a0875f');},
 clothes(c,t){c.rotate(t.a);const col=t.bib?['#b58a2e','#4a7a86'][t.n%2]:['#5b6f85','#8a5650','#6f6a55','#4d4a5c','#9a8f7a'][t.n%5];fillBlob(c,10,7,t.n,col,10,.4);ln(c,[-6,-2,0,2,6,-1],'#00000038',1.4);ln(c,[-3,3,2,0],'#ffffff22',1);},
 case(c,t){c.rotate(t.a);const col=['#6b4a35','#3f5668','#5b3f4b','#4d5b45'][t.n%4];box(c,-9,-6,21,16,'#0d14174a',2);box(c,-11,-8,21,16,col,2);ln(c,[-5,-8,-5,8],'#00000044',1.6);ln(c,[4,-8,4,8],'#00000044',1.6);box(c,-3,-11,6,3,'#2a2a2a');if(t.n%3===0){box(c,-11,8,21,12,col,2);box(c,-9,7,17,11,'#b3a68f');fillBlob(c,9,6,t.n,'#7b6f86',8,.4);}},
 cone(c,t){c.rotate(t.a);if(t.fallen){oval(c,1,2,10,5,'#0d14174a');box(c,-9,-6,4,12,'#9c5228');pl(c,[-5,-5,10,-1.2,10,1.2,-5,5],'#b8612e');pl(c,[-1,-4,4,-2.8,4,2.8,-1,4],'#cfcabb');}else{box(c,-7,-7,14,14,'#9c5228',2);dot(c,0,0,5,'#b8612e');dot(c,0,0,3.4,'#cfcabb');dot(c,0,0,1.8,'#b8612e');}},
 mask(c,t){c.rotate(t.a);box(c,-4,-2.6,8,5.2,'#9fb7bb',2);ln(c,[-4,-2,-7,0,-4,2],'#c8d0cc',.7);ln(c,[4,-2,7,0,4,2],'#c8d0cc',.7);ln(c,[-3,0,3,0],'#7d979c',.7);},
 suit(c,t){c.rotate(t.a);c.lineCap='round';for(const [dx,col] of [[1.6,'#0d141744'],[0,'#b7b38f'],[-.6,'#cbc8a6']]){c.strokeStyle=col;c.lineWidth=dx?7:8;c.beginPath();c.moveTo(-8+dx,dx);c.lineTo(8+dx,1+dx);c.stroke();c.lineWidth=4.4;c.beginPath();c.moveTo(6+dx,-1+dx);c.lineTo(15+dx,-9+dx);c.moveTo(6+dx,2+dx);c.lineTo(13+dx,11+dx);c.moveTo(-8+dx,-1+dx);c.lineTo(-20+dx,-5+dx);c.moveTo(-8+dx,2+dx);c.lineTo(-21+dx,5+dx);c.stroke();}oval(c,13,1,4.6,4,'#a9a583');oval(c,14,1,2.4,2.8,'#39423f');ln(c,[-7,0,7,1],'#7f7c60',.9);},
 kit(c,t){c.rotate(t.a);box(c,-9,-6,20,14,'#0d14174a',2);box(c,-10,-8,20,14,'#4d6b52',2);box(c,-2,-5,4,9,'#c9ccbe');box(c,-4.5,-2.5,9,4,'#c9ccbe');box(c,13,-3,10,3,'#c9ccbe');box(c,12,4,4,8,'#8fa3a5');},
 crate(c,t){c.rotate(t.a);crate(c,-13,-10,26,20);words(c,'MOD',0,0,7,'#b9bb9a88');},
 panel(c,t){c.rotate(t.a);pl(c,[-18,-7,14,-10,20,3,-4,9,-15,6],'#4c5244');ln(c,[-14,-4,14,-6],'#737a66',1.2);ln(c,[-10,4,12,0],'#2a2e26',1);},
 brick(c,t){const r=rng(t.n);for(let i=0;i<12;i++){c.save();c.translate((r()-.5)*44,(r()-.5)*30);c.rotate(r()*3);box(c,-4,-2.4,9,6,'#0d14173a');box(c,-4.5,-3,9,5,['#7a4b3b','#8c5f4b','#6b453a','#8d8a7f'][i%4]);c.restore();}},
 branch(c,t){c.rotate(t.a);c.lineCap='round';const r=rng(t.n);const go=(x,y,a,l,w)=>{if(l<6)return;const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;ln(c,[x+1.4,y+2,u+1.4,v+2],'#0d141733',w);ln(c,[x,y,u,v],WOOD[t.n%2],w);go(u,v,a+.45+r()*.3,l*.6,w*.6);go(u,v,a-.4-r()*.3,l*.66,w*.6);};go(-26,0,0,24,3.6);},
 log(c,t){c.rotate(t.a);box(c,-40,-5,88,15,'#0d14174a',6);box(c,-42,-8,84,14,'#54442f',5);for(let i=0;i<5;i++)ln(c,[-38,-5+i*2.4,38,-5.5+i*2.4],i%2?'#6b573d':'#433625',1.1);oval(c,-42,-1,3.4,7,'#9b8258');oval(c,-42,-1,1.8,4,'#7c653f');c.translate(38,-3);ART.branch(c,{n:t.n,a:.3});c.rotate(-.9);ART.branch(c,{n:t.n+1,a:0});},
 tuft(c,t){const r=rng(t.n),s=t.size;c.lineCap='round';oval(c,0,2,s*.9,s*.3,'#232a1c44');for(let i=0;i<15;i++){const x=(r()-.5)*s*1.7,h=s*(.6+r()*.75),l=(r()-.5)*s*.9;c.strokeStyle=['#6f7448','#5d6440','#868557','#4d5336','#97906a'][i%5];c.lineWidth=.8+r()*.9;c.beginPath();c.moveTo(x,2+r()*4);c.quadraticCurveTo(x+l*.3,-h*.6,x+l,-h);c.stroke();}},
 weeds(c,t){ART.tuft(c,t);},
 reeds(c,t){const r=rng(t.n);for(let i=0;i<11;i++){const x=(r()-.5)*36,h=14+r()*22,l=(r()-.5)*14;ln(c,[x,4,x+l*.4,-h*.6,x+l,-h],['#8a7c55','#6d6344','#a0926a'][i%3],1.3);if(i%3===0)oval(c,x+l,-h,1.8,4,'#4b3a28',l*.03);}},
 spade(c,t){c.rotate(t.a);ln(c,[-16,0,8,0],'#8a6f4c',2.4);box(c,7,-4.5,11,9,'#7d8687',2);},
 carrot(c,t){c.rotate(t.a);pl(c,[-5,-1.6,6,0,-5,1.6],'#b8672c');},
 toy(c,t){if(t.ball||t.n%3===0){oval(c,1.5,2,6,5,'#0d14174a');dot(c,0,0,5.4,'#a4504a');c.strokeStyle='#d8cfb4';c.lineWidth=1.6;c.beginPath();c.arc(0,0,5.4,.4,2.6);c.stroke();}else{c.rotate(t.a);for(const [x,y,q] of [[-5,-4,2.4],[-5,4,2.4],[4,-5,2.2],[4,5,2.2],[0,0,5.2],[7,0,3.8],[9,-3.4,1.6],[9,3.4,1.6]])dot(c,x,y,q,'#8f6f4c');dot(c,9,0,1.5,'#c7ab82');}},
 ball(c){oval(c,1.5,2.4,6.5,5.4,'#0d14174a');dot(c,0,0,6,'#d3d2c8');for(const [x,y] of [[0,0],[3.8,2.6],[-3.6,2.8],[3.2,-3.6],[-3.4,-3.4]])dot(c,x,y,1.5,'#2c3132');},
 bauble(c,t){dot(c,0,0,3,t.n===3?'#a98a3a':'#94413b');dot(c,-1,-1,.9,'#e8dfc0');},
 seat(c,t){c.rotate(t.a);box(c,-9,-8,18,17,'#22282b',5);box(c,-6,-5,11,11,'#6f4d5a',4);ln(c,[-4,-3,3,4],'#b9b6a6',1.3);ln(c,[3,-3,-4,4],'#b9b6a6',1.3);},
 // Furniture, fences and other bulky things
 trolley(c,t){c.rotate(t.a);if(t.fallen){oval(c,2,4,20,11,'#0d14174a');c.strokeStyle='#8b9496';c.lineWidth=1.3;c.strokeRect(-15,-9,30,16);for(let i=1;i<7;i++)ln(c,[-15+i*4.3,-9,-15+i*4.3,7],'#8b9496',.8);for(let i=1;i<4;i++)ln(c,[-15,-9+i*4,15,-9+i*4],'#8b9496',.8);ln(c,[15,-9,22,-12,22,-2],'#a8543f',2);for(const y of [-11,9])dot(c,-10,y,2.2,'#22282a');}
  else{box(c,-14,-8,32,20,'#0d14174a',3);box(c,-16,-10,30,20,'#3f474988',2);if(t.full){const r=rng(t.n);for(let i=0;i<8;i++)box(c,-13+r()*19,-8+r()*12,5+r()*4,4+r()*3,['#8a3a33','#a98a45','#b9b5a2','#56708a','#5f7b58'][i%5]);}c.strokeStyle='#9aa3a4';c.lineWidth=1.3;c.strokeRect(-16,-10,30,20);for(let i=1;i<7;i++)ln(c,[-16+i*4.3,-10,-16+i*4.3,10],'#9aa3a4aa',.7);for(let i=1;i<4;i++)ln(c,[-16,-10+i*5,14,-10+i*5],'#9aa3a4aa',.7);box(c,14,-10,3.4,20,'#a8543f',1.5);}},
 pushchair(c,t){c.rotate(t.a);oval(c,2,4,17,10,'#0d14174a');ln(c,[-16,8,6,-6],'#3a4042',2);ln(c,[-10,-9,10,9],'#3a4042',2);pl(c,[-5,-9,11,-11,15,3,-1,7],'#5b4a66');pl(c,[6,-12,18,-9,16,4,11,0],'#6f5a7c');for(const [x,y] of [[-16,9],[-11,-10],[11,10]]){dot(c,x,y,4,'#1d2224');dot(c,x,y,1.8,'#8b9496');}},
 wheelchair(c,t){c.rotate(t.a);box(c,-10,-9,24,22,'#0d14174a',3);box(c,-9,-8,16,16,'#2b3338',2);box(c,-12,-9,4,18,'#1f2528',1);for(const s of [-1,1]){box(c,-9,s*11-2,20,4,'#15191a',2);box(c,-8,s*11-.7,18,1.4,'#8b9496');ln(c,[7,s*6,15,s*6],'#8b9496',1.6);box(c,13,s*6-2,6,4,'#4b5254');}},
 stretcher(c,t){c.rotate(t.a);box(c,-26,-9,58,24,'#0d14174a',3);box(c,-29,-11,58,22,'#7d8687',3);box(c,-27,-9,54,18,'#b3b7ab',3);box(c,-26,-7,11,14,'#d0d2c6',3);pl(c,[-10,-9,27,-9,27,9,2,9,-6,2],'#6b8f86');for(const x of [-6,12])box(c,x,-11,3,22,'#3f3a30');if(t.n%2)for(const [x,y] of [[-18,0],[-2,3]]){c.save();c.translate(x,y);goop(c,4,t.n,{thin:true});c.restore();}},
 bike(c,t){c.rotate(t.a);c.lineCap='round';for(const [o,k] of [[2.4,'#0d141755'],[0,null]]){for(const x of [-15,15]){c.strokeStyle=k||'#1e2426';c.lineWidth=2.4;c.beginPath();c.ellipse(x+o,o,10,8.6,0,0,TAU);c.stroke();if(!k){c.strokeStyle='#8b949677';c.lineWidth=.6;for(let i=0;i<5;i++){const a=i*.63;c.beginPath();c.moveTo(x-Math.cos(a)*9,-Math.sin(a)*8);c.lineTo(x+Math.cos(a)*9,Math.sin(a)*8);c.stroke();}}}const col=k||['#8a4640','#47697a','#6c7350'][t.n%3];ln(c,[-15+o,o,-5+o,-10+o,9+o,-9+o,-2+o,2+o,-15+o,o],col,2.2);ln(c,[-2+o,2+o,-6+o,-13+o],col,2);ln(c,[9+o,-9+o,15+o,o],col,2);ln(c,[9+o,-9+o,7+o,-15+o,2+o,-16+o],k||'#22282a',2);}box(c,-11,-16,10,3.6,'#22282a',2);},
 bin(c,t){c.rotate(t.a);const col=t.green?'#3e5a47':'#2f3638';if(t.fallen){oval(c,3,4,20,11,'#0d14174a');box(c,-13,-8,24,17,col,3);box(c,-16,-9,4,19,'#1f2527',2);box(c,-27,-6,11,14,col,2);const r=rng(t.n);for(let i=0;i<4;i++){c.save();c.translate(-22-r()*26,(r()-.5)*30);ART[['bag','tin','paper','bottle'][i]](c,{a:r()*6,n:t.n+i});c.restore();}}else{box(c,-6,-6,17,20,'#0d14174a',3);box(c,-8,-9,16,19,col,3);box(c,-9,-10,18,8,t.green?'#4c6c55':'#3c4547',2);ln(c,[-6,-6,6,-6],'#ffffff18',1);}},
 chair(c,t){c.rotate(t.a);oval(c,1,3,11,9,'#0d14174a');if(t.fallen){ln(c,[-9,-7,-16,-10],'#747a72',2);ln(c,[-9,7,-16,9],'#747a72',2);box(c,-10,-8,4,16,'#9a9c90',1);box(c,-6,-8,15,16,'#82867c',2);}else{box(c,-8,-8,15,16,'#9a9c90',2);box(c,-10,-9,4,18,'#7f847a',2);for(let i=0;i<4;i++)ln(c,[-5,-5+i*3.4,5,-5+i*3.4],'#6c706a',1);}},
 table(c,t){c.rotate(t.a);if(t.fallen){oval(c,2,4,26,10,'#0d14174a');box(c,-24,-6,48,9,'#8a7c62',2);for(const x of [-18,18])ln(c,[x,3,x+4,18],'#6d6049',2.4);return;}box(c,-20,-12,46,32,'#0d14174a',4);box(c,-23,-16,46,32,'#8a7c62',4);for(let i=1;i<5;i++)ln(c,[-22,-16+i*6.4,22,-16+i*6.4],'#6d604988',1);if(t.food)food(c,t.n);},
 picnic(c,t){c.rotate(t.a);box(c,-26,-28,62,62,'#0d14173a',4);for(const y of [-31,23])box(c,-32,y,64,10,'#6e5c43',2);box(c,-33,-15,66,32,'#7c694c',2);for(let i=1;i<5;i++)ln(c,[-32,-15+i*6.4,32,-15+i*6.4],'#5d4d37',1);pl(c,[-20,-15,16,-15,16,22,-20,19],'#9a4f48cc');for(let i=0;i<5;i++){ln(c,[-20+i*8,-15,-20+i*8,19],'#d3c9b455',2);ln(c,[-20,-12+i*7,16,-12+i*7],'#d3c9b455',2);}food(c,t.n);},
 bbq(c){oval(c,2,5,15,11,'#0d141755');for(const a of [.6,2.5,4.7])ln(c,[0,0,Math.cos(a)*15,Math.sin(a)*13],'#3a4042',2.4);dot(c,0,0,12.5,'#23292b');dot(c,0,0,10.4,'#151212');for(let i=0;i<9;i++)dot(c,Math.cos(i*2.4)*i*.9,Math.sin(i*2.4)*i*.9,2,['#7c3a1e','#3a302a','#a14a22'][i%3]);for(let i=-3;i<4;i++)ln(c,[i*3,-Math.sqrt(108-i*i*9),i*3,Math.sqrt(108-i*i*9)],'#6d7473',.9);for(const [x,y] of [[-4,-2],[2,2],[4,-4]])oval(c,x,y,3.4,1.7,'#33201a',.5);},
 washing(c,t){const w=t.x===1120?120:76;for(const s of [-1,1]){oval(c,s*w/2+2,24,5,3,'#0d14174a');ln(c,[s*w/2,24,s*w/2,-16],'#6d6049',3);}},
 snowman(c,t){oval(c,4,9,20,11,'#0d14174a');fillBlob(c,34,24,t.n,'#c3c8c688',15,.3);dot(c,0,0,17,'#c9cecc');dot(c,-3,-4,13,'#dee2df');dot(c,0,-17,10.5,'#c9cecc');dot(c,-2,-19,8,'#e2e6e3');for(const y of [-3,4])dot(c,1,y,1.5,'#2b2f30');ln(c,[-14,-4,-27,-13],'#5d4c39',2);},
 fir(c,t){c.rotate(t.a);c.lineCap='round';const r=rng(t.n);oval(c,4,9,66,24,'#0d14174a');ln(c,[-60,0,52,0],'#54442f',5);for(let i=0;i<46;i++){const u=-46+i*2.15,h=27*(1-i/50);for(const s of [-1,1]){ln(c,[u,0,u+11+r()*4,s*h*(.8+r()*.3)],['#2e4a3a','#3a5a45','#274034'][i%3],3);}}ln(c,[-40,-15,-14,12,8,-10,26,8,42,-3],'#8f7a3c',1.5);for(let i=0;i<9;i++)dot(c,-34+r()*72,(r()-.5)*26,2.4,['#94413b','#a98a3a','#56708a'][i%3]);box(c,-64,-4,7,8,'#9b8258',2);},
 fenceDown(c,t){c.rotate(t.a);box(c,-26,-9,56,22,'#0d141738');for(let i=0;i<7;i++){c.save();c.translate(-26+i*8.4,((t.n>>i)%3)-1);c.rotate((((t.n>>i)%5)-2)*.09);box(c,-3.4,-11,6.6,22,WOOD[i%3]);c.restore();}ln(c,[-29,-4,29,-6],'#4d3f2e',2.6);ln(c,[-28,6,20,4],'#4d3f2e',2.6);},
 rubble(c,t){const r=rng(t.n);pl(c,[-14,-34,10,-28,14,0,10,26,-14,32,-4,0],'#0b0d0e');for(let i=0;i<30;i++){c.save();c.translate(-30+r()*48,(r()-.5)*74);c.rotate(r()*3);box(c,-5,-3,10+r()*4,6,['#7a4b3b','#8c5f4b','#6b453a','#8d8a7f'][i%4]);c.restore();}},
 board(c,t){c.rotate(t.a);box(c,-10,-13,26,32,'#0d14174a',2);box(c,-13,-16,26,32,'#54442f',2);box(c,-10,-13,20,26,'#20282a');for(let i=0;i<4;i++)ln(c,[-7,-8+i*5,i%2?5:7,-8+i*5],'#b9b5a2aa',1.3);},
 shutter(c){},
 caved(c,t){const s=t.size,r=rng(t.n);fillBlob(c,s+6,s*.72+5,t.n,'#8a8375',15,.34);fillBlob(c,s+2,s*.72+2,t.n,'#3d3a33',15,.34);c.save();blob(c,s,s*.72,t.n,15,.34);c.clip();c.fillStyle='#0d0e0f';c.fillRect(-s*2,-s*2,s*4,s*4);for(let i=-3;i<4;i++)ln(c,[i*s*.34+r()*6,-s,i*s*.34+(r()-.5)*s*.5,s],['#54442f','#6a6e6c','#3f3324'][(i+3)%3],3);for(let i=0;i<12;i++){c.save();c.translate((r()-.5)*s*1.6,(r()-.2)*s*.8);c.rotate(r()*3);box(c,-5,-3,11,7,['#6b453a','#5d5850','#4a4d4c'][i%3]);c.restore();}c.restore();},
 barrier(c,t){c.rotate(t.a);box(c,-28,-5,62,18,'#0d141755',3);box(c,-31,-9,62,18,'#8b8d85',3);box(c,-31,-4,62,8,'#a7a99f',2);for(let i=0;i<4;i++)pl(c,[-28+i*16,-9,-20+i*16,-9,-24+i*16,-4,-32+i*16,-4],i%2?'#b8a94a':'#2a2d2c');const r=rng(t.n);for(let i=0;i<5;i++)oval(c,-28+r()*56,-6+r()*12,4+r()*5,2,'#4d4a3e44');},
 sandbags(c,t){c.rotate(t.a);box(c,-31,-9,68,26,'#0d14174a',5);for(let j=0;j<2;j++)for(let i=0;i<5;i++){const x=-32+i*13+(j?6:0),y=-10+j*9;box(c,x,y,13.6,10,'#5f573f',4);box(c,x+1,y+.6,11,7,['#8f8564','#84795a','#998f6d'][(i+j+t.n)%3],3.4);}},
 crates(c){crate(c,-20,-20,24,20);crate(c,6,-17,22,18,'#6b6f52');crate(c,-14,2,28,21,'#545a40');crate(c,-12,-9,20,17,'#6a7153');},
 pallet(c,t){c.rotate(t.a);box(c,-15,-13,34,32,'#0d14174a');for(let i=0;i<5;i++)box(c,-17,-16+i*7,34,5,WOOD[i%3]);},
 brazier(c){oval(c,2,5,15,10,'#0d141766');dot(c,0,0,12,'#3b2f28');dot(c,0,0,9.4,'#120d0a');for(let i=0;i<5;i++){const a=i*1.26;ln(c,[Math.cos(a)*8,Math.sin(a)*8,-Math.cos(a)*5,-Math.sin(a)*5],'#4c3626',2.6);}dot(c,0,0,4,'#c65a1e');},
 generator(c,t){c.rotate(t.a);box(c,-16,-10,38,26,'#0d14174a',3);box(c,-19,-13,38,26,'#8a7a35',3);box(c,-15,-9,18,18,'#2a3032',2);for(let i=0;i<5;i++)ln(c,[-13,-6+i*3,1,-6+i*3],'#596162',1.2);box(c,6,-8,9,7,'#3c4547');dot(c,8,5,2,'#a33a30');ln(c,[19,4,30,10,40,2],'#1b2022',1.8);},
 hazardSign(c){oval(c,2,16,12,4,'#0d14174a');ln(c,[-6,16,-2,-4],'#6a7271',2);ln(c,[6,16,2,-4],'#6a7271',2);pl(c,[0,-25,18,7,-18,7],'#1d2120');pl(c,[0,-20,14.5,5,-14.5,5],'#cfc42c');for(let i=0;i<3;i++){const a=i*TAU/3-Math.PI/2,x=Math.cos(a)*4.6,y=-3+Math.sin(a)*4.6;c.strokeStyle='#1d2120';c.lineWidth=2;c.beginPath();c.arc(x,y,3.3,a+.9,a+TAU-.9);c.stroke();}dot(c,0,-3,1.8,'#1d2120');},
 roadSign(c){oval(c,3,18,30,7,'#0d14174a');box(c,-20,6,40,13,'#8a7a35',3);for(const x of [-14,14])dot(c,x,18,4.5,'#1b2022');ln(c,[0,8,0,-16],'#5d6664',5);box(c,-37,-56,74,42,'#1f2628',3);box(c,-33,-52,66,34,'#0d1112');},
 vending(c,t){c.rotate(t.a);box(c,-16,-10,40,26,'#0d14174a',2);box(c,-19,-13,38,26,'#7b3a34',2);box(c,-16,-10,23,20,'#10181b');for(let i=0;i<3;i++)for(let j=0;j<4;j++)if((i*5+j*3+t.n)%3)box(c,-14+j*5.4,-8+i*6,3.4,4.4,['#a98a45','#5f7b58','#56708a'][(i+j)%3]);ln(c,[-14,-8,-5,-1,-10,6],'#dfe9e8aa',.9);box(c,10,-7,6,9,'#c9ccbe');},
 tent(c){box(c,-58,-46,124,102,'#0d14174a',4);box(c,-56,-43,112,86,'#6f7468',2);box(c,-44,-32,30,15,'#8f9a92',3);box(c,-6,-32,30,15,'#8f9a92',3);},
 tentTop(c,t){c.rotate(t.a);pl(c,[-56,-43,0,-46,0,0,-56,0],'#a4a797');pl(c,[0,-46,56,-43,56,0,0,0],'#9a9d8e');pl(c,[-56,0,56,0,56,43,-56,43],'#87897a');ln(c,[-56,0,56,0],'#c4c6b6',2.4);for(const x of [-28,0,28])ln(c,[x,-44,x,43],'#6f7264',1.2);box(c,-16,6,8,26,'#4d6b52');box(c,-25,15,26,8,'#4d6b52');if(t.torn){pl(c,[18,-40,40,-36,34,-12,22,-18],'#22282a');pl(c,[22,-18,34,-12,30,4,20,-2],'#b7baa9');c.save();c.translate(30,20);goop(c,12,t.n);c.restore();}box(c,-10,30,22,13,'#1a2022');},
 flood(c,t){oval(c,4,8,16,8,'#0d14174a');for(const a of [.5,2.6,4.7])ln(c,[0,0,Math.cos(a)*16,Math.sin(a)*13],'#39413f',2.4);ln(c,[0,0,0,-44],'#4b5453',3.6);box(c,-21,-58,42,15,'#2a3032',2);for(let i=0;i<4;i++)box(c,-18+i*9.4,-55,7.6,9,t.dead?'#56605f':'#dfe2cf',1);},
 signal(c){oval(c,3,3,7,4,'#0d14174a');ln(c,[0,2,0,-34],'#39413f',3.4);box(c,-7,-56,14,28,'#15191a',3);for(const [y,col] of [[-50,'#54231f'],[-42,'#6b4b1c'],[-34,'#1f4430']])dot(c,0,y,3.4,col);},
 barricade(c,t){const w=t.w;for(const [dy,a] of [[-7,.09],[1,-.07],[8,.05]]){c.save();c.translate(0,dy);c.rotate(a);box(c,-w/2,-3,w,6.4,'#0d14174a');box(c,-w/2,-4,w,6,WOOD[Math.abs(dy)%3]);for(const s of [-1,1])dot(c,s*(w/2-4),-1,.9,'#2a2622');c.restore();}},
 wallOfThings(c,t){c.rotate(t.a);box(c,-44,-12,96,32,'#0d14174a',4);for(let i=0;i<4;i++){c.save();c.translate(-34+i*23,0);c.rotate(((i*37+t.n)%9-4)*.03);if(i%2)for(let j=0;j<4;j++)box(c,-11,-14+j*7,24,5.4,WOOD[j%3]);else{box(c,-12,-13,24,27,['#58686b','#6b5b4a','#4d5b45'][(i+t.n)%3],2);for(let j=0;j<5;j++)ln(c,[-10,-10+j*5,10,-10+j*5],'#00000030',1.3);}c.restore();}ln(c,[-46,-15,-20,-18,6,-15,30,-18,48,-15],'#7b8385',1);for(let i=0;i<9;i++){c.strokeStyle='#7b8385';c.lineWidth=.8;c.beginPath();c.arc(-44+i*11.4,-16.5,3.6,0,TAU);c.stroke();}},
 dinghy(c,t){c.rotate(t.a);hull(c,t);},
 rod(c,t){c.rotate(t.a);ln(c,[-20,0,34,-2],'#3a3129',2);ln(c,[34,-2,60,6],'#c8d0cc66',.6);dot(c,-12,2,3,'#6d7473');},
 tackle(c){box(c,-8,-5,18,13,'#0d14174a');box(c,-9,-6,18,12,'#4f6a5c',2);box(c,-7,-4,14,4,'#25302b');},
 heli(c,t){
  c.rotate(t.a);c.save();c.translate(8,12);c.globalAlpha=.34;oval(c,16,0,52,25,'#0d1417');box(c,-96,-7,80,14,'#0d1417');c.restore();
  // The tail came off and kept going.
  c.save();c.translate(-70,10);c.rotate(.38);pl(c,[-44,-4,26,-8,26,8,-44,4],'#4c5644');pl(c,[-50,-18,-38,-5,-38,5,-48,14],'#5d6852');ln(c,[-46,0,20,0],'#333b2d',1.6);box(c,-58,-2,18,3,'#22282a');c.restore();
  oval(c,16,0,48,23,'#4c5644');oval(c,14,-3,42,17,'#5d6852');pl(c,[40,-17,58,-10,63,0,58,10,40,17,46,0],'#26343a');ln(c,[46,-13,50,0,46,13],'#7f9297',1.2);box(c,-4,-23,24,9,'#14191a',2);box(c,-2,15,20,8,'#14191a',2);pl(c,[-30,-13,-18,-20,-16,18,-30,12],'#20261f');for(const s of [-1,1])ln(c,[-12,s*29,38,s*27],'#2c3330',3.4);words(c,'ARMY',0,-1,10,'#a9ad8f99');for(let i=0;i<8;i++)ln(c,[-26+i*9,-9+i%3*7,-20+i*9,-6+i%3*7],'#2a3026',1.3);
 },
 bodyOfWater(){},
 // ---- Buildings -----------------------------------------------------------
 soot(c,t){const {b}=t,r=rng(t.n);c.translate(-t.x,-t.y);c.save();c.beginPath();c.rect(b.x,b.y-6,b.w,b.h+4);c.clip();for(let i=0;i<12;i++){const x=b.x+r()*b.w,y=b.y+r()*b.h*.8,q=24+r()*b.w*.26,g=c.createRadialGradient(x,y,2,x,y,q);g.addColorStop(0,'#0b0908b0');g.addColorStop(1,'#0b090800');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2);}c.restore();},
 wear(c,t){c.translate(-t.x,-t.y);wear(c,t.b,t.s,t.home,rng(t.n));}
};
export function hull(c,t){oval(c,3,6,37,17,'#0d14174a');if(t.over){pl(c,[-34,-12,20,-14,38,0,20,14,-34,12],'#5f7077');pl(c,[-34,-3,20,-4,38,0,20,4,-34,3],'#7d8f95');for(const y of [-9,9])ln(c,[-32,y,18,y],'#49575c',1);}else{pl(c,[-34,-13,20,-15,39,0,20,15,-34,13],'#6b4a3a');pl(c,[-30,-9,18,-11,32,0,18,11,-30,9],'#3a2c23');for(const x of [-16,6])box(c,x,-10,6,20,'#8a7455');c.globalAlpha*=.6;oval(c,-4,1,18,6,'#4f6468');}}
function food(c,n){for(const [x,y] of [[-12,-7],[10,-5],[-8,9],[11,10]]){dot(c,x+1,y+1,5.6,'#0d14173a');dot(c,x,y,5.4,'#c9ccc2');dot(c,x,y,3.8,'#b3b6ab');oval(c,x+.6,y,2.6,1.7,['#8a5f3a','#7d8354','#a9814a'][(n+x+20)%3|0]);}dot(c,0,1,2.7,'#8a3a33');dot(c,1,-9,2.5,'#56708a');box(c,-3,10,9,6,'#a98a58',2);}
const MARKS=['KEEP OUT','NO FOOD','DON’T OPEN','STAY AWAY','GONE','ALL GONE'];
function wear(c,b,s,home,r){
 const {x,y,w,h,type}=b,rx=x+9,ry=y+9,rw=w-18,rh=Math.max(30,h-52),foot=y+h,shop=['shop','subshop','pub','market','supermarket','restaurant'].includes(type),near=s.t||0;
 const lap=(u,v,k)=>{c.save();c.translate(u,v);k();c.restore();};
 // Moss and dirt everybody gets, damaged or not.
 c.save();c.beginPath();c.rect(x,y,w,h-4);c.clip();for(let i=0;i<w*h/5200;i++){const u=x+r()*w,v=y+r()*h;lap(u,v,()=>fillBlob(c,8+r()*22,5+r()*12,Math.floor(u),['#3f432d2c','#25272422','#5b60422a'][i%3],11,.4));}c.restore();
 if(s.hedge||home&&b.id!=='home')for(let i=0;i<4;i++){lap(x-14+r()*(w+28),foot+26+r()*24,()=>{const q=8+r()*7;fillBlob(c,q+1,q*.8,i+1,'#2c3324',11,.35);fillBlob(c,q*.8,q*.6,i+4,'#4c5639',11,.4);});}
 if(s.roof&&rh>40&&type!=='church')for(let k=0;k<1+(s.h>.4);k++){const u=rx+18+r()*(rw-36),v=ry+12+r()*(rh-30),q=9+r()*13;lap(u,v,()=>{fillBlob(c,q+4,q*.7+3,k+9,'#7d766a',13,.34);fillBlob(c,q,q*.7,k+9,'#101315',13,.34);c.save();blob(c,q,q*.7,k+9,13,.34);c.clip();for(let i=-2;i<3;i++)ln(c,[i*7,-20,i*7+2,20],'#54442f',2);ln(c,[-20,-2,20,1],'#3f3324',1.6);c.restore();for(let i=0;i<5;i++){c.save();c.translate((r()-.5)*q*3.4,q+r()*12);c.rotate(r()*3);box(c,-3,-2,6,4,'#5d5850');c.restore();}});}
 for(const p of b.panes||[]){const k=r(),{x:u,y:v,w:a,h:d}=p;
  if(s.board&&k<.72){box(c,u-3,v-2,a+6,d+4,'#1a1d1c');const n=3;for(let i=0;i<n;i++){c.save();c.translate(u+a/2,v+(i+.5)*d/n);c.rotate((r()-.5)*.16);box(c,-a/2-4,-d/n*.42,a+8,d/n*.84,WOOD[i%3]);dot(c,-a/2,0,.8,'#2a2622');dot(c,a/2,0,.8,'#2a2622');c.restore();}}
  else if(s.broken&&k<.8){box(c,u,v,a,d,'#0b0e10');c.save();c.beginPath();c.rect(u,v,a,d);c.clip();for(let i=0;i<6;i++){const e=i/6*TAU+r(),X=u+a/2,Y=v+d/2;pl(c,[X+Math.cos(e)*a,Y+Math.sin(e)*d,X+Math.cos(e+.5)*a,Y+Math.sin(e+.5)*d,X+Math.cos(e+.2)*a*(.24+r()*.2),Y+Math.sin(e+.2)*d*(.3+r()*.2)],'#9fb6b9bb');}c.restore();if(r()<.5&&home){ln(c,[u+3,v+2,u+5,v+d+5,u+9,v+d+8],'#8f8a78',4);}}
  else{c.save();c.globalAlpha=.42;box(c,u,v,a,d,'#22292a');c.restore();if(r()<.2&&home){box(c,u+2,v+1,a/2-2,d-2,'#8f8a7899');}}
  if(s.slime&&r()<s.slime){for(let i=0;i<4;i++){const e=u+r()*a,l=8+r()*26;ln(c,[e,v+d-3,e+(r()-.5)*3,v+d+l],GOO.edge,3.2);ln(c,[e-.5,v+d-3,e,v+d+l],GOO.body,1.7);dot(c,e,v+d+l,2.5,GOO.body);}lap(u+a/2,v+d/2,()=>goop(c,Math.min(a,d)*.62,Math.floor(u),{thin:true}));}
 }
 if(type==='house'||type==='cottage'){const mx=x+w/2;
  if(s.door){box(c,mx-10,foot-28,20,26,'#090c0d');c.save();c.translate(mx-10,foot-3);c.rotate(.5);box(c,-2,-2,20,4,'#5b6a66');c.restore();}
  else if(s.board){lap(mx,foot-16,()=>ART.barricade(c,{w:34}));}
  if(near>.12&&r()<near*2.4)for(let i=0;i<2+near*6;i++)hand(c,mx-22+r()*44,foot-8-r()*26,(r()-.5)*1.4,1.05);
 }
 if(shop||type==='civic'||type==='garage'){
  // Awnings torn, shutters stuck wherever the power left them.
  const n=Math.max(2,Math.floor(w/88));for(let i=0;i<n;i++){const u=x+8+i*(w-16)/n,a=(w-16)/n-8,k=r();
   if(shop&&k<.34){box(c,u,foot-33,a,16+r()*12,'#5b6466',1);for(let j=0;j<5;j++)ln(c,[u+1,foot-30+j*3.6,u+a-1,foot-30+j*3.6],'#3f4749',1);if(r()<.6)words(c,r()<.5?'X':MARKS[Math.floor(r()*MARKS.length)],u+a/2,foot-22,12,'#a83a30cc',(r()-.5)*.14);}
   else if(shop&&k<.34+s.h*.5){pl(c,[u+4,foot-34,u+a*.7,foot-34,u+a*.56,foot-12,u+a*.34,foot-20,u+10,foot-2],'#0f1416');}
   if(s.h>.4&&r()<.7)lap(u+a/2,foot+8,()=>ART.glass(c,{n:Math.floor(u)}));}
  if(r()<.7&&s.h>.3)lap(x+w*(.2+r()*.6),foot-46,()=>{c.globalAlpha=.9;box(c,-9,-7,18,14,'#c9c6b4');words(c,'CLOSED',0,0,4.3,'#33302a');});
 }else if(!home&&type!=='church'&&r()<.55){
  const u=x+w*(.25+r()*.5),v=foot-20;c.save();c.globalAlpha=.75;c.strokeStyle='#a83a30';c.lineWidth=2.4;c.beginPath();c.arc(u,v,10,0,TAU);c.moveTo(u-7,v-7);c.lineTo(u+7,v+7);c.moveTo(u+7,v-7);c.lineTo(u-7,v+7);c.stroke();c.restore();
 }
 if(near>.3){for(let i=0;i<near*7;i++){const u=x+r()*w,side=r();lap(side<.5?u:side<.75?x:x+w,side<.5?foot-2:y+r()*h,()=>{c.rotate(-Math.PI/2+(r()-.5)*1.4);veins(c,36+near*80*r(),Math.floor(u)+i);});}for(let i=0;i<near*4;i++)lap(x+r()*w,foot+r()*8,()=>goop(c,8+near*15*r(),i+Math.floor(x)));}
}
