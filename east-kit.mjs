// Shared brushes for everything over the river, so the new places look like
// one hand drew them.
import {signText} from './text-legibility.mjs?v=161';
const TAU=Math.PI*2;
export const box=(c,x,y,w,h,fill,r=2)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
export const line=(c,ax,ay,bx,by,colour,width=2)=>{c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();};
export const dot=(c,x,y,r,colour)=>{c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
export const oval=(c,x,y,rx,ry,colour,a=0)=>{c.fillStyle=colour;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();};
export const shape=(c,points,fill)=>{c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
export const hash=(i,j)=>{let n=Math.imul(i|0,73856093)^Math.imul(j|0,19349663);n=Math.imul(n^n>>>13,1274126177);return (n^n>>>16)>>>0;};
export const seen=(b,a,pad=0)=>b.x+b.w+pad>a.left&&b.x-pad<a.right&&b.y+b.h+pad>a.top&&b.y-pad<a.bottom;
export const about=(p,a,l,t=l,r=l,b=t)=>p.x+r>a.left&&p.x-l<a.right&&p.y+b>a.top&&p.y-t<a.bottom;
export const words=(c,t,x,y,size,colour,width=Infinity,font='Arial,sans-serif')=>signText(c,t,x,y,size,colour,font,width);
// Trodden or gritted ground: snow cleared with a soft, rounded edge.
export function cleared(c,x,y,w,h,k=.8,r=30){const a=c.globalAlpha,n=6,s=1-(1-Math.min(.97,k))**(1/n);c.globalAlpha=s;for(let i=0;i<n;i++){const q=i*5-10;if(w-q*2<4||h-q*2<4)break;c.beginPath();c.roundRect(x+q,y+q,w-q*2,h-q*2,Math.max(4,r-q));c.fill();}c.globalAlpha=a;}
export const mix=(a,b,t)=>a+(b-a)*t;
export function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+[n>>16&255,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('');}

// ---- Yards ----------------------------------------------------------------------
// Concrete slabs with joints, stains and weeds in the cracks.
export function slabs(c,r,a,{base='#a8a79e',joint='#8d8d86',size=96,seed=1}={}){
 if(!seen(r,a))return;c.save();c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,6);c.fillStyle=base;c.fill();c.clip();
 const x0=Math.max(r.x,r.x+Math.floor((a.left-r.x)/size)*size),y0=Math.max(r.y,r.y+Math.floor((a.top-r.y)/size)*size),x1=Math.min(r.x+r.w,a.right),y1=Math.min(r.y+r.h,a.bottom);
 for(let x=x0;x<x1;x+=size)for(let y=y0;y<y1;y+=size){const n=hash(x+seed,y);c.fillStyle=n%2?'#ffffff':'#3c4650';c.globalAlpha=.02+(n>>>5)%50/900;c.fillRect(x,y,size,size);
  if(n%7===0)for(let k=0;k<4;k++){c.globalAlpha=.045;oval(c,x+20+n%50,y+20+(n>>>8)%50,(16+n%19)*(1-k*.2),(9+n%9)*(1-k*.2),'#3c4548',n%3);}
  c.globalAlpha=.75;if(n%6===1)for(let k=0;k<4;k++)line(c,x+k*5,y+4,x+k*5+(n>>k)%5-2,y-4-(n>>k)%5,'#7f8a68',1.6);}
 c.globalAlpha=1;c.strokeStyle=joint;c.lineWidth=1.6;c.beginPath();for(let x=x0;x<x1;x+=size){c.moveTo(x,r.y);c.lineTo(x,r.y+r.h);}for(let y=y0;y<y1;y+=size){c.moveTo(r.x,y);c.lineTo(r.x+r.w,y);}c.stroke();c.restore();
}
export function tarmac(c,r,a,colour='#5f6672'){
 if(!seen(r,a))return;c.save();c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,r.r??10);c.fillStyle=colour;c.fill();c.clip();
 for(let i=Math.floor(Math.max(a.left,r.x)/17);i<=Math.min(a.right,r.x+r.w)/17;i++)for(let j=Math.floor(Math.max(a.top,r.y)/15);j<=Math.min(a.bottom,r.y+r.h)/15;j++){const n=hash(i,j);if(n%3===0)continue;c.fillStyle=n%2?'#3f465266':'#8b929b4d';c.fillRect(i*17+n%15,j*15+(n>>>4)%13,2+n%2,1.6);}
 c.restore();
}
export function hatch(c,x,y,w,h,colour='#e0b545',gap=20,width=6){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=colour;c.lineWidth=width;c.beginPath();for(let u=-h;u<w+h;u+=gap){c.moveTo(x+u,y+h);c.lineTo(x+u+h,y);}c.stroke();c.strokeRect(x+width/2,y+width/2,w-width,h-width);c.restore();}
export function bays(c,x,y,n,w=62,h=112,colour='#e6e2d2'){c.strokeStyle=colour;c.lineWidth=3;c.beginPath();for(let i=0;i<=n;i++){c.moveTo(x+i*w,y);c.lineTo(x+i*w,y+h);}c.moveTo(x,y);c.lineTo(x+n*w,y);c.stroke();}

// ---- Buildings ---------------------------------------------------------------------
// Roof above, front wall below: the same viewpoint as the rest of the borough.
export function block(c,b){
 const {x,y,w,h,front=46,color='#74808a',wall='#8c8f90',roof='ribs'}=b,rh=h-front,edge=shade(color,-.32),lit=shade(color,.16);
 box(c,x+7,y+9,w,h,'#1f2a3138',3);box(c,x,y,w,h,edge,3);box(c,x+4,y+4,w-8,rh-6,color,2);
 c.save();c.beginPath();c.rect(x+4,y+4,w-8,rh-6);c.clip();
 if(roof==='ribs'){c.strokeStyle=shade(color,-.16);c.lineWidth=2;c.beginPath();for(let u=x+14;u<x+w-6;u+=15){c.moveTo(u,y+5);c.lineTo(u,y+rh);}c.stroke();line(c,x,y+rh/2,x+w,y+rh/2,lit,5);c.fillStyle='#00000014';c.fillRect(x,y+rh/2+3,w,rh/2);}
 else if(roof==='saw'){for(let u=x+4,k=0;u<x+w;u+=56,k++){c.fillStyle=shade(color,-.2);c.fillRect(u,y,14,rh);c.fillStyle='#9fc0c8';c.fillRect(u+14,y+8,9,rh-20);c.fillStyle=lit;c.fillRect(u+23,y,3,rh);}}
 else if(roof==='flat'){c.strokeStyle=shade(color,-.1);c.lineWidth=1.5;c.beginPath();for(let v=y+34;v<y+rh;v+=38){c.moveTo(x,v);c.lineTo(x+w,v);}c.stroke();}
 c.restore();c.strokeStyle=lit;c.lineWidth=2.5;c.strokeRect(x+3,y+3,w-6,rh-5);
 box(c,x,y+rh-2,w,front+2,wall,2);c.fillStyle='#0000001f';c.fillRect(x,y+rh-2,w,6);c.fillStyle='#00000018';c.fillRect(x,y+h-5,w,5);
}
export function bricks(c,x,y,w,h,ink='#00000016'){c.strokeStyle=ink;c.lineWidth=1;c.beginPath();for(let v=y+6,r=0;v<y+h;v+=6,r++){c.moveTo(x,v);c.lineTo(x+w,v);for(let u=x+(r%2)*7;u<x+w;u+=14){c.moveTo(u,v-6);c.lineTo(u,v);}}c.stroke();}
export function pane(c,x,y,w,h,n=2,glass='#8fb2bd',frame='#3f4a55'){box(c,x-2,y-2,w+4,h+4,frame,1);c.fillStyle=glass;c.fillRect(x,y,w,h);c.fillStyle='#ffffff40';c.beginPath();c.moveTo(x,y+h*.6);c.lineTo(x+w*.6,y);c.lineTo(x+w*.85,y);c.lineTo(x,y+h);c.fill();c.strokeStyle=frame;c.lineWidth=1.6;c.beginPath();for(let i=1;i<n;i++){c.moveTo(x+w*i/n,y);c.lineTo(x+w*i/n,y+h);}c.stroke();}
export function shutter(c,x,y,w,h,colour='#7f8a93'){box(c,x-3,y-4,w+6,h+4,shade(colour,-.45),1);box(c,x,y,w,h,colour,0);c.strokeStyle=shade(colour,-.22);c.lineWidth=1.5;c.beginPath();for(let v=y+5;v<y+h;v+=5){c.moveTo(x,v);c.lineTo(x+w,v);}c.stroke();}
export function fan(c,x,y,r){dot(c,x+2,y+3,r,'#20293040');dot(c,x,y,r,'#59646d');dot(c,x,y,r*.8,'#333c45');for(let i=0;i<5;i++){const a=i*TAU/5+.4;line(c,x,y,x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74,'#87939b',r*.26);}dot(c,x,y,r*.2,'#aeb8bd');}

// ---- Fences ----------------------------------------------------------------------------
// style: mesh (sports grounds), high (steel and barbed wire), wall (concrete).
export function fence(c,s,style,area){
 const ax=s.a.x,ay=s.a.y,bx=s.b.x,by=s.b.y;if(Math.max(ax,bx)<area.left-40||Math.min(ax,bx)>area.right+40||Math.max(ay,by)<area.top-60||Math.min(ay,by)>area.bottom+40)return;
 const len=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/len,dy=(by-ay)/len,flat=Math.abs(dx)>.7,tall=style==='wall'?30:style==='high'?24:style==='rail'?12:17;
 const lo=flat?Math.max(0,((area.left-60)-(dx>0?ax:bx))):Math.max(0,((area.top-60)-(dy>0?ay:by))),hi=Math.min(len,lo+(flat?area.right-area.left:area.bottom-area.top)+160);
 const at=d=>{const t=(flat?dx:dy)>=0?d:len-d;return [ax+dx*t,ay+dy*t];},[ux,uy]=at(lo),[vx,vy]=at(hi);
 line(c,ux+5,uy+8,vx+5,vy+8,'#26343b38',flat?9:7);
 if(style==='wall'){
  c.lineCap='butt';if(flat){c.fillStyle='#918f89';c.fillRect(Math.min(ux,vx),uy-tall+6,Math.abs(vx-ux),tall);c.fillStyle='#c9c6bc';c.fillRect(Math.min(ux,vx),uy-tall+2,Math.abs(vx-ux),7);c.strokeStyle='#7b7a76';c.lineWidth=2;c.beginPath();for(let d=Math.ceil(lo/64)*64;d<=hi;d+=64){const [x,y]=at(d);c.moveTo(x,y-tall+8);c.lineTo(x,y+6);}c.stroke();}
  else{line(c,ux,uy-tall+4,vx,vy+4,'#918f89',13);line(c,ux,uy-tall+4,vx,vy-6,'#c9c6bc',9);for(let d=Math.ceil(lo/64)*64;d<=hi;d+=64){const [x,y]=at(d);line(c,x-6,y-8,x+6,y-8,'#8f8d86',2);}}
 }else{
  const post=style==='high'?'#59656e':style==='rail'?'#7c878d':'#6d7b80',wire=style==='high'?'#aab4b899':'#b7c2c490',gap=style==='rail'?30:44;
  if(style==='rail'){line(c,ux,uy-tall,vx,vy-tall,'#9ba6ab',3);line(c,ux,uy-2,vx,vy-2,'#8a969b',2);c.strokeStyle='#8f9ba0';c.lineWidth=1.3;c.beginPath();for(let d=Math.ceil(lo/7)*7;d<=hi;d+=7){const [x,y]=at(d);c.moveTo(x,y-tall);c.lineTo(x,y-1);}c.stroke();}
  else if(flat){c.strokeStyle=wire;c.lineWidth=1;c.beginPath();for(let d=Math.ceil(lo/8)*8;d<=hi;d+=8){const [x,y]=at(d);c.moveTo(x,y-tall);c.lineTo(x+tall*.8,y);c.moveTo(x+tall*.8,y-tall);c.lineTo(x,y);}c.stroke();line(c,ux,uy-tall,vx,vy-tall,'#8f9ca2',2.5);line(c,ux,uy,vx,vy,'#6f7c82',2);}
  else{line(c,ux,uy-tall,vx,vy,'#7f8c92',4);c.strokeStyle=wire;c.lineWidth=1;c.beginPath();for(let d=Math.ceil(lo/9)*9;d<=hi;d+=9){const [x,y]=at(d);c.moveTo(x-4,y-9);c.lineTo(x+4,y);}c.stroke();}
  for(let d=Math.ceil(lo/gap)*gap;d<=hi+.1;d+=gap){const [x,y]=at(d);c.fillStyle=post;c.fillRect(x-2.4,y-tall-1,4.8,tall+3);c.fillStyle='#c4cdd0';c.fillRect(x-2.4,y-tall-1,1.5,tall+2);}
 }
 if(style==='high'||style==='wall'&&s.wire!==false){
  c.strokeStyle='#5d676e';c.lineWidth=1.3;c.beginPath();const y0=tall+(style==='wall'?2:5);
  for(let d=Math.ceil(lo/9)*9;d<=hi;d+=9){const [x,y]=at(d);c.moveTo(x+5,y-y0);c.arc(x,y-y0,5,0,TAU);}c.stroke();
 }
}
export const runs=(points,close=false)=>points.slice(close?0:1).map((p,i,l)=>{const [a,b]=close?[points[i],points[(i+1)%points.length]]:[points[i],p];return {a:{x:a[0],y:a[1]},b:{x:b[0],y:b[1]}};});

// ---- Vehicles that never move ------------------------------------------------------------
export function car(c,x,y,a,colour,kind='car'){
 c.save();c.translate(x,y);c.rotate(a);const van=kind==='van',l=van?84:70,w=van?36:32;
 box(c,-l/2+4,-w/2+5,l,w,'#1c252c45',8);for(const u of [-l*.31,l*.31])for(const s of [-1,1])box(c,u-7,s*w/2-3.5,14,7,'#23282f',2);
 box(c,-l/2,-w/2,l,w,shade(colour,-.28),van?6:9);box(c,-l/2+1.5,-w/2+1.5,l-3,w-3,colour,van?5:8);
 if(van){box(c,-l/2+4,-w/2+4,l*.6,w-8,shade(colour,.25),3);box(c,l*.13,-w/2+4,11,w-8,'#34424f',2);box(c,l*.3,-w/2+5,l*.16,w-10,shade(colour,.12),3);}
 else{box(c,-l*.27,-w/2+4,l*.52,w-8,'#2f3b47',5);box(c,-l*.17,-w/2+5,l*.29,w-10,shade(colour,.2),3);}
 for(const s of [-1,1]){box(c,l/2-5,s*(w/2-6)-3,4,6,'#f7eccb',1);box(c,-l/2+1,s*(w/2-6)-3,3,6,'#b7372f',1);}
 c.restore();
}

// ---- Tall things, drawn standing up in the foreground pass --------------------------------
export function flood(c,p){
 const {x,y,h=112}=p;c.fillStyle='#1f2a3138';c.beginPath();c.ellipse(x+4,y+3,11,5,0,0,TAU);c.fill();box(c,x-7,y-5,14,9,'#8c8d88',2);box(c,x-2.5,y-h,5,h,'#5d6871',1);box(c,x-2.5,y-h,1.7,h,'#a8b4ba',0);
 box(c,x-19,y-h-9,38,5,'#4a555f',1);for(const u of [-17,-5,7]){box(c,x+u,y-h-7,11,9,'#39434d',2);box(c,x+u+1.5,y-h-1,8,3,'#fff7dc',1);}
}
export function signBoard(c,x,y,w,title,sub,{face='#2d4b5f',ink='#fff6e2',trim='#d9cdb1',h=62,size=26}={}){
 for(const u of [16,w-24]){box(c,x+u,y+h-6,8,34,'#5b676e',1);box(c,x+u-4,y+h+24,16,5,'#6f7a77',1);}
 box(c,x,y,w,h,trim,4);box(c,x+4,y+4,w-8,h-8,face,3);words(c,title,x+w/2,y+(sub?h*.4:h/2),size,ink,w-20);if(sub)words(c,sub,x+w/2,y+h*.74,12,ink,w-20);
}
export function flag(c,x,y,w,h,time,paint){c.save();c.translate(x,y);const s=Math.sin(time*2.3+x*.05);c.transform(1,s*.1,0,1,0,0);paint(c,w,h);c.fillStyle=`rgba(0,0,0,${.07+.06*s})`;c.fillRect(w*.5,0,w*.22,h);c.restore();}
export function unionFlag(c,w,h){c.fillStyle='#27407e';c.fillRect(0,0,w,h);for(const [k,col] of [[h*.24,'#f3f1ec'],[h*.1,'#c13a3a']]){c.strokeStyle=col;c.lineWidth=k;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke();}for(const [k,col] of [[h*.36,'#f3f1ec'],[h*.2,'#c13a3a']]){c.fillStyle=col;c.fillRect(w/2-k/2,0,k,h);c.fillRect(0,h/2-k/2,w,k);}}
export function chequers(c,x,y,w,h,n,m){c.fillStyle='#f3f0e8';c.fillRect(x,y,w,h);c.fillStyle='#20242b';for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2)c.fillRect(x+w*i/n,y+h*j/m,w/n+.3,h/m+.3);}

// Hard hats, caps and hi-vis, painted over a person already facing east.
export function workwear(c,kit){
 if(kit==='officer-bare')return;
 // Everybody at Santa Pod has dressed for it.
 if(kit==='podfather'){c.strokeStyle='#c9c4b6';c.lineWidth=1;c.beginPath();c.moveTo(-6,0);c.lineTo(5,0);c.stroke();box(c,-7,-9.6,3,19.2,'#e2ddd0',1);dot(c,4,0,6.5,'#1b191b');oval(c,2.6,-.6,4.4,4.6,'#38333a');line(c,1,-2.6,6,-2.2,'#5b535c',1);box(c,8,-5,3,10,'#101418',1.4);box(c,8.6,-4.4,1.6,3.6,'#d6ecf4',.6);box(c,8.6,.8,1.6,3.6,'#a9d3e2',.6);return;}
 // Crash helmets, in whatever colour the car is.
 if(kit.startsWith('helmet')){const k=kit.slice(6)||'#c9d2d6';box(c,-6.6,-9.6,2.6,19.2,'#1d2329',.6);line(c,-4,0,5,0,'#1d2329',1.4);dot(c,4.4,0,7.4,'#11161b');dot(c,4,0,6.6,k);line(c,-1.6,0,8,0,'#ffffff',2.2);box(c,7.4,-4.6,3,9.2,'#1a2229',1.4);box(c,8,-3.6,1.4,4,'#9fc6d2',.5);return;}
 // Black and white, a cap, and a whistle he has been looking forward to using.
 if(kit==='referee'){box(c,-8,-10,15,20,'#f6f5f0',5);c.fillStyle='#17191d';for(let i=0;i<4;i++)c.fillRect(-7.4,-8.6+i*4.9,13.8,2.4);line(c,0,-3,7,0,'#d8402e',1);line(c,0,3,7,0,'#d8402e',1);dot(c,5,0,6.8,'#0e1013');box(c,8,-4.6,5,9.2,'#17191d',2);dot(c,4,0,5.4,'#24272c');line(c,0,0,8,0,'#f6f5f0',1.6);dot(c,13.2,1.4,1.7,'#ffd257');return;}
 // A bobble hat and a scarf somebody knitted him.
 if(kit==='father'){box(c,-8,-1,12,2,'#364b5b',0);c.strokeStyle='#8f2f3b';c.lineWidth=2.8;c.beginPath();c.arc(4,0,7.2,TAU*.27,TAU*.73);c.stroke();line(c,-2,6,-9,8,'#8f2f3b',2.8);dot(c,4.4,0,6.6,'#1f4236');dot(c,4,0,5.9,'#2f5d4c');dot(c,3.4,0,4,'#3f7a63');dot(c,2.8,0,2.5,'#e9e2d0');return;}
 // Bunches, bobble hats, and mittens on a string.
 if(kit==='girl-a'||kit==='girl-b'){const a=kit==='girl-a',q=a?'#7a4b2c':'#d9b063';for(const y of [-7.6,7.6]){oval(c,-.4,y,3.7,2.5,q,y*.05);dot(c,1.6,y*.84,1.2,a?'#fff':'#c8323a');}line(c,-6,-8,-6,8,a?'#ffffff':'#8f3a2f',1.8);dot(c,4.2,0,6.5,a?'#a83f68':'#2f6f7a');dot(c,3.8,0,5.7,a?'#f0a0be':'#5fb0b5');line(c,3.6,-5.4,3.6,5.4,a?'#ffffff':'#f6e2a4',1.8);dot(c,2.4,0,2.7,'#fffaf0');return;}
 // A green apron, and a hat with a bell he has stopped hearing.
 if(kit==='treeshop'){box(c,-2,-8.6,6.4,17.2,'#3f7f4a',2);for(const y of [-6,6])line(c,-7,y,0,y,'#2f6038',1.8);box(c,2.6,-3,1.6,6,'#f6f1e3',.6);dot(c,4.4,0,6.6,'#235237');dot(c,4,0,5.8,'#3f8a58');c.strokeStyle='#d8343d';c.lineWidth=1.8;c.beginPath();c.arc(4,0,5.2,0,TAU);c.stroke();dot(c,-2.6,2.4,2,'#ffd766');return;}
 if(kit==='mechanic'){box(c,-6.6,-6.4,3,12.8,'#24384c',1);line(c,-4,-6,6,-6,'#24384c',2);line(c,-4,6,6,6,'#24384c',2);box(c,-6,-2.4,2.2,4.8,'#d8402e',.6);dot(c,4.4,0,6.6,'#23323f');dot(c,3.8,0,5.4,'#33495b');box(c,-1.6,-3.6,2.6,7.2,'#1a2731',1);return;}
 if(kit==='official'){c.fillStyle='#fff';for(let i=0;i<3;i++)for(let j=0;j<6;j++)if((i+j)%2)c.fillRect(-7+i*3,-9.6+j*3.2,3,3.2);dot(c,5,0,6.6,'#b8bdbf');box(c,8,-4.4,5,8.8,'#d7dbdc',2);dot(c,4,0,5.2,'#f7f7f3');box(c,4,-1,5,2,'#d8402e',.6);return;}
 if(kit==='ices'){for(const u of [-6.6,-2.6,1.4])box(c,u,-9.4,2,18.8,'#f3a5bd',0);dot(c,4.4,0,6.4,'#d9d5c9');dot(c,4,0,5.7,'#ffffff');line(c,-.6,0,8.6,0,'#f3a5bd',2.2);return;}
 // A hat two sizes too big, and blonde hair getting out from under it.
 if(kit==='larry'){workwear(c,'hivis');for(const [x,y] of [[-1.6,-4.6],[-2.6,-1.4],[-2.6,1.8],[-1.4,4.8]])oval(c,x,y,2.6,1.7,'#ecd283',y*.12);return;}
 if(kit==='boss'){workwear(c,'hivis');dot(c,5,0,6.9,'#b9c0c2');dot(c,4.6,-.4,6.1,'#fbfbf7');line(c,0,-.4,9.6,-.4,'#ffffff',1.8);box(c,-9,-3.4,3,6.8,'#fff',1);return;}
 // Flat cap, gold chain, and a coat that cost more than the crane.
 if(kit==='scrap'){box(c,-8,-10,15,20,'#a5774a',6);box(c,-8,-1,13,2,'#7d5733',0);box(c,1,-9.4,4,18.8,'#c59a66',2);c.strokeStyle='#ffd257';c.lineWidth=1.8;c.beginPath();c.arc(4,0,7.6,TAU*.72,TAU*1.28);c.stroke();dot(c,5,0,6.9,'#3a3f38');dot(c,4.4,0,5.9,'#5d6457');box(c,8.6,-5,4.6,10,'#3a3f38',3);line(c,0,-3.4,8,-2.6,'#747c6b',1);line(c,0,3.4,8,2.6,'#747c6b',1);return;}
 // Whatever he had on when it left the ground.
 if(kit==='gown'){box(c,-8,-10,15,20,'#6f86a8',6);for(const u of [-5,0,4])box(c,u,-9.4,1.4,18.8,'#8fa5c4',0);line(c,-2,-9.6,-2,9.6,'#d9c9a8',2.2);oval(c,5,0,2.8,6.4,'#e9e0cc');dot(c,4,0,6.4,'#d9d5c9');dot(c,3.6,0,4.2,'#e4bd95');for(const y of [-5.4,5.4])oval(c,2.6,y,3,1.8,'#f3f0e6');return;}
 if(kit==='bluehat'){dot(c,5,0,6.9,'#2b6480');dot(c,4.6,-.4,6.1,'#4f9fc4');line(c,0,-.4,9.6,-.4,'#8acce6',1.8);return;}
 if(kit==='hivis'||kit==='hat'){if(kit==='hivis'){c.fillStyle='#e9efe4';c.fillRect(-5,-10,2.4,20);c.fillRect(1,-10,2,4);c.fillRect(1,6,2,4);}dot(c,5,0,6.9,'#c98f1c');dot(c,4.6,-.4,6.1,'#f7c83c');line(c,0,-.4,9.6,-.4,'#fbe08a',1.8);}
 else if(kit==='stripes'){c.fillStyle='#23282e';for(const u of [-7,-2.6,1.8])c.fillRect(u,-9.6,2.3,19.2);dot(c,4,0,6.6,'#23282e');dot(c,4,0,5.4,'#eceae2');line(c,2.6,-5,2.6,5,'#23282e',1.8);line(c,6.2,-4.4,6.2,4.4,'#23282e',1.6);}
 else if(kit==='cap'){dot(c,5,0,6.6,'#1f3a63');box(c,8,-4.4,5,8.8,'#16294a',2);dot(c,4,0,4.6,'#2f5590');}
 else if(kit==='police'){box(c,-6.4,-8.4,11,16.8,'#151d2b',3);box(c,-4.6,-8.4,2.4,16.8,'#e8ea62',0);box(c,-1.6,-8.4,1.6,16.8,'#dfe6ea',0);for(const y of [-9.6,7])box(c,-3,y,5,2.6,'#e8ea62',1);dot(c,5,0,6.8,'#141b27');box(c,8,-4.6,5,9.2,'#0c1119',2);dot(c,4,0,5,'#24344b');box(c,8.4,-1.4,1.6,2.8,'#cfd6d8',.6);for(let i=0;i<8;i+=2)box(c,4+Math.cos(i*.785)*5.6-.8,Math.sin(i*.785)*5.6-.8,1.6,1.6,'#f1f4f6',0);}
 else if(kit==='guard'){dot(c,5,0,6.6,'#1d2631');box(c,7,-4.6,5,9.2,'#141b24',2);dot(c,4,0,4.8,'#2e3b49');box(c,-5,-3,3,6,'#cfd6d8',1);}
}
