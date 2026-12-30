// The scrapyard: heaps, skips, containers, and a crane with a very big magnet.
import {EAST_SIGNS} from './east-props.mjs?v=148';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {SCRAP,TINS,SCRAP_OFFICE,CRANE,CRUSHER,HEAPS,SKIPS,CUBES,DIGGER,FORKLIFT,BUS,DOG,SCRAP_FLOODS,SCRAP_FENCES,RIG,cubeArt,craneAt} from './yards-plan.mjs?v=145';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,slabs,hatch,block,pane,flood,signBoard,car} from './east-kit.mjs?v=139';
const TAU=Math.PI*2,rust='#8f5a3a',yellow='#e2a52b';
const at=(c,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore();};
export function hulk(c,x,y,a,color,s=1){at(c,x,y,a,()=>{c.scale(s,s);box(c,-33,-14,66,28,shade(color,-.42),7);box(c,-31,-13,62,25,color,7);box(c,-16,-10,30,20,'#1f252b',4);box(c,-12,-8,20,16,shade(color,-.16),3);line(c,-24,-9,-28,8,rust,3);oval(c,20,3,8,5,rust);for(const u of [-21,20])for(const v of [-13,13])box(c,u-6,v-2.5,12,5,'#3a3230',1);});}
function cube(c,x,y,color){box(c,x-15+4,y-14+6,32,32,'#1f242840',1);box(c,x-16,y-20,32,20,shade(color,.12),2);box(c,x-16,y-1,32,16,shade(color,-.25),1);for(let k=0;k<9;k++){const n=hash(x+k,y);line(c,x-14+n%26,y-18+(n>>>6)%15,x-14+(n>>>10)%26,y-18+(n>>>14)%15,k%3?shade(color,-.35):'#d5dadb',1.6);}for(let k=0;k<4;k++)line(c,x-14,y+2+k*3.6,x+14,y+3+k*3.6,shade(color,k%2?-.45:.02),1.4);}
cubeArt.draw=cube;
const paints=['#b8433c','#3f6c9c','#c7913a','#5a8f63','#8a7f9a','#d9d4c6','#6b747b','#9c5a34'];
function heap(c,h){
 oval(c,h.x+8,h.y+12,h.rx+10,h.ry+8,'#1f242844');oval(c,h.x,h.y+3,h.rx+6,h.ry+5,'#5c5249');oval(c,h.x-4,h.y-8,h.rx*.86,h.ry*.8,'#6d6158');
 const N=Math.round(h.rx*h.ry/34),bits=Array.from({length:N},(_,i)=>{const n=hash(i,h.n*31),u=n%628/100,r=Math.sqrt((n>>>8)%1000/1000);return {x:h.x+Math.cos(u)*h.rx*r*.95,y:h.y+Math.sin(u)*h.ry*r*.92-(1-r)*26,n};}).sort((p,q)=>p.y-q.y);
 for(const b of bits){const n=b.n,col=paints[n%8],k=n%11;at(c,b.x,b.y,(n>>>5)%628/100,()=>{
  if(k<4){box(c,-9+1,-6+3,20,13,'#1a1d2055',1);box(c,-10,-7,20,13,shade(col,-.2),1);box(c,-10,-7,20,6,shade(col,.08),1);}
  else if(k<6){line(c,-15,2,15,2,'#1a1d2055',4);line(c,-15,0,15,0,k===4?'#8f9ba1':rust,3.6);line(c,-15,-1,15,-1,'#ffffff30',1);}
  else if(k===6){dot(c,1,2,9,'#1a1d2055');dot(c,0,0,9,'#25292e');dot(c,0,0,4.6,'#7d878c');}
  else if(k===7){c.strokeStyle='#a9b3b7';c.lineWidth=1.7;c.beginPath();for(let q=0;q<22;q++)c.lineTo(-8+q*.8,Math.sin(q*1.5)*5);c.stroke();}
  else if(k===8){box(c,-8,-10,17,21,'#dfe3e1',2);dot(c,0,1,6,'#5b6a73');dot(c,-1,0,3.6,'#a9c3cb');}
  else{shape(c,[[-11,5],[-5,-8],[9,-6],[12,6]],shade(col,-.05));line(c,-5,-8,9,-6,'#ffffff40',1.6);}});}
 // Whole cars, thrown on top.
 const tops=h.n===1?[[-52,8,.4,0],[30,26,2.7,1],[4,-34,1.1,3],[62,-8,-.6,4]]:h.n===2?[[-34,2,-.3,2],[36,6,.5,1]]:[[0,-6,.9,5]];for(const [u,v,a,k] of tops){oval(c,h.x+u+4,h.y+v+6,30,17,'#1a1d2040',a);hulk(c,h.x+u,h.y+v-4,a,paints[k],.92);}
}
function skip(c,p){const {x,y,color}=p;box(c,x+5,y+2,78,50,'#1f242840',3);shape(c,[[x,y-8],[x+76,y-8],[x+70,y+44],[x+6,y+44]],shade(color,-.35));shape(c,[[x+4,y-5],[x+72,y-5],[x+68,y+26],[x+8,y+26]],'#4a423b');for(let i=0;i<16;i++){const n=hash(i,x);at(c,x+13+n%52,y+(n>>>7)%22,n%6,()=>box(c,-7,-3,14,6,paints[n%8],1));}shape(c,[[x+7,y+27],[x+69,y+27],[x+67,y+44],[x+9,y+44]],color);line(c,x+8,y+27,x+68,y+27,shade(color,.35),3);for(const u of [20,38,56])line(c,x+u,y+29,x+u,y+43,shade(color,-.22),2);line(c,x+2,y-7,x+74,y-7,shade(color,.3),3);words(c,'WARDY WASTE',x+38,y+36,7.5,'#23282e',54);}
function digger(c,p){at(c,p.x,p.y,p.a,()=>{box(c,-44,-25,94,56,'#20283255',6);for(const s of [-1,1]){box(c,-42,s*21-8,80,16,'#2b3038',7);for(let x=-36;x<34;x+=9)line(c,x,s*21-7,x,s*21+7,'#4b525c',2);}box(c,-30,-19,54,38,'#c98c1f',5);box(c,-40,-18,30,36,yellow,5);box(c,-38,-13,12,26,'#a8731a',3);box(c,-8,-19,30,20,'#39485a',4);box(c,-5,-16,24,14,'#9fc6cf',3);line(c,14,9,54,14,'#8b5f14',13);line(c,14,9,54,13,'#e8ad32',9);line(c,54,13,82,2,'#8b5f14',10);line(c,54,13,82,1,'#e8ad32',6);for(const s of [-1,0,1]){c.strokeStyle='#5b6068';c.lineWidth=5;c.beginPath();c.moveTo(80,2);c.quadraticCurveTo(100,s*16,98,s*5);c.stroke();}});}
function forklift(c,p){at(c,p.x,p.y,p.a,()=>{box(c,-24,-15,54,34,'#1f242840',4);for(const v of [-15,15])for(const u of [-15,12])box(c,u-6,v-3,12,6,'#23272c',2);box(c,-26,-15,44,30,'#c8573a',5);box(c,-26,-13,12,26,'#7d3422',3);box(c,-10,-11,18,22,'#2b333a',3);line(c,-10,-11,8,-11,'#e8ecec',2);line(c,-10,11,8,11,'#e8ecec',2);box(c,17,-13,5,26,'#59656e',1);for(const v of [-7,7])box(c,21,v-2,28,4,'#aeb8bc',1);box(c,26,-14,22,28,'#a87a4c',1);box(c,28,-11,18,22,'#c14a3f',2);});}
function bus(c,p){at(c,p.x,p.y,p.a,()=>{box(c,-84,-20,176,50,'#1f242848',5);box(c,-88,-26,176,30,'#8a2a25',5);box(c,-85,-24,170,25,'#b53a33',4);for(let k=0;k<6;k++)oval(c,-70+k*28,-12,9,5,k%2?'#8f4a34':'#a3322c');box(c,-88,1,176,25,'#a3322c',2);for(let k=0;k<9;k++)box(c,-82+k*17.4,4,14,9,k===4||k===7?'#1a1f24':'#5f7f88',1);box(c,-88,15,176,2,'#e9ddc0',0);words(c,'14  NOT IN SERVICE',10,20.5,7,'#f5e6c0',100);oval(c,58,18,18,6,'#7a4a34');for(const u of [-58,50])box(c,u-10,22,20,7,'#2b2f33',3);});}
export function drawScrapGround(c,a){
 if(!seen(SCRAP,a,60))return;const s=SCRAP;slabs(c,{x:s.x+10,y:s.y+10,w:s.w-20,h:s.h-20},a,{base:'#938a7c',joint:'#7f7668',seed:12});
 // Oil, tyre ruts and rust stains; then a cleaner drive to the weighbridge.
 for(let i=0;i<34;i++){const n=hash(i,17);c.globalAlpha=.09+n%5/60;oval(c,s.x+40+n%(s.w-80),s.y+40+(n>>>9)%(s.h-80),18+n%44,10+n%22,n%3?'#4a4036':'#8f4f2c',n%3);}c.globalAlpha=.26;c.strokeStyle='#5a5046';c.lineWidth=9;for(const o of [-13,13]){c.beginPath();c.moveTo(9710,4830+o);c.bezierCurveTo(9500,4836+o,9400,4850+o,9330,4930+o);c.bezierCurveTo(9290,5000+o,9260,5060+o,9140,5080+o);c.stroke();}c.globalAlpha=1;
 box(c,9550,4790,120,80,'#59626a',2);box(c,9554,4794,112,72,'#8b969c',1);for(let x=9560;x<9664;x+=8)for(let y=4800;y<4862;y+=8)if((x+y)%16===0)line(c,x,y,x+4,y+3,'#a9b3b7',1.3);hatch(c,9550,4784,120,7,'#e0b133',14,5);hatch(c,9550,4869,120,7,'#e0b133',14,5);words(c,'WEIGHBRIDGE',9610,4830,12,'#39434b');
 for(const h of HEAPS)oval(c,h.x,h.y+6,h.rx+26,h.ry+20,'#4f463c55');
 oval(c,CRANE.x+6,CRANE.y+8,60,48,'#3a332c66');hatch(c,CRUSHER.x-12,CRUSHER.y-14,CRUSHER.w+24,CRUSHER.h+26,'#d9a92faa',24,5);
}
export function drawScrapStructures(c,a){
 if(!seen(SCRAP,a,60))return;
 for(const b of TINS){block(c,b);if(b.w>b.h){for(let u=b.x+8;u<b.x+b.w;u+=10)line(c,u,b.y+b.h-40,u,b.y+b.h-4,shade(b.color,-.18),2);words(c,b.name,b.x+b.w/2,b.y+b.h-21,18,'#f6f1e3dd',b.w-30);}else{for(const u of [8,55]){box(c,b.x+u,b.y+b.h-38,42,35,shade(b.color,.1),1);for(const v of [10,30])line(c,b.x+u+v,b.y+b.h-37,b.x+u+v,b.y+b.h-5,'#d5dadb',2);}}for(let k=0;k<5;k++){const n=hash(b.x+k,b.y);oval(c,b.x+14+n%(b.w-28),b.y+14+(n>>>7)%(b.h-66),9+n%9,4+n%4,'#8f4f2c77');}}
 const o=SCRAP_OFFICE;block(c,o);for(const p of o.panes)pane(c,p.x,p.y,p.w,p.h,p.n,'#9cc0c6');box(c,o.x+w2(o)-13,o.y+o.h-34,26,34,'#5b4636',1);dot(c,o.x+w2(o)+8,o.y+o.h-16,2,'#e8d9a8');box(c,o.x+30,o.y+o.h-52,o.w-60,14,'#23282e',1);words(c,'CASH FOR CARS*',o.x+w2(o),o.y+o.h-45,10,'#ffd257');box(c,o.x+w2(o)-18,o.y+o.h-1,36,8,'#8a7a64',1);
 for(const h of HEAPS)heap(c,h);for(const p of SKIPS)skip(c,p);for(const [i,p] of CUBES.entries()){cube(c,p.x,p.y,paints[(i*3+1)%8]);if(p.up)cube(c,p.x+2,p.y-17,paints[(i*5+2)%8]);}
 digger(c,DIGGER);forklift(c,FORKLIFT);bus(c,BUS);
 // Kennel.
 const d=DOG;box(c,d.x-31,d.y-16,30,28,'#1f242840',2);box(c,d.x-34,d.y-22,28,30,'#8a5a35',1);shape(c,[[d.x-37,d.y-4],[d.x-20,d.y-32],[d.x-3,d.y-4]],'#b8433c');box(c,d.x-26,d.y-6,12,14,'#23282e',5);
 // The crusher: an open pit in a hefty green frame.
 const q=CRUSHER;box(c,q.x+7,q.y+9,q.w,q.h,'#1f242850',4);box(c,q.x,q.y,q.w,q.h,'#2f5a48',4);box(c,q.x+4,q.y+4,q.w-8,q.h-40,'#4a8068',3);box(c,q.x+28,q.y+14,q.w-56,58,'#1c2126',2);box(c,q.x,q.y+q.h-38,q.w,38,'#3a6b56',2);for(const u of [14,q.w-34]){box(c,q.x+u,q.y+q.h-33,20,28,'#23473a',1);for(let k=0;k<4;k++)line(c,q.x+u+3,q.y+q.h-27+k*6,q.x+u+17,q.y+q.h-27+k*6,'#5f957c',2);}words(c,'THE CUBER',q.x+q.w/2,q.y+q.h-23,17,'#ffd257',100);words(c,'MIND YOUR FINGERS',q.x+q.w/2,q.y+q.h-9,7.6,'#e8ecec',100);
}
const w2=o=>o.w/2;
export function drawScrapActors(c,g,a,time){
 if(!seen(SCRAP,a,60))return;const t=c.still?0:time,s=craneAt(t),q=CRUSHER;
 // The dog minds the yard, mostly with his eyes shut.
 const d=DOG,home=!RIG.pose||!RIG.dogUp;if(home)at(c,d.x+18,d.y+12,0,()=>{const b=1+Math.sin(t*1.8)*.03;oval(c,2,4,18,10,'#1f242838');c.scale(b,b);oval(c,0,0,16,9.5,'#5a4030');oval(c,-3,-2,11,6,'#7a5a42');dot(c,14,1,6.6,'#5a4030');oval(c,19,2,4.6,3.4,'#a98a6a');dot(c,22.4,1.6,1.4,'#1b1e22');oval(c,12,-4,4,2.4,'#3a2a20',.6);oval(c,12,6,4,2.4,'#3a2a20',-.6);c.strokeStyle='#5a4030';c.lineWidth=3.4;c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-22,4+Math.sin(t*3)*3,-20,11);c.stroke();box(c,9,-4.6,2.6,11,'#c8322a',1);});
 if(home)for(let k=0;k<2;k++){const z=(t*.35+k*.5)%1;c.globalAlpha=(1-z)*.8;words(c,'z',d.x+38+z*10,d.y+4-z*20,8+z*5,'#fff');c.globalAlpha=1;}
 // Whatever is in the pit gets shorter.
 const x=q.x+30,y=q.y+16,k=s.press,W=q.w-60,left=x+k*(W-46);if(RIG.pose)RIG.pitArt?.(c);else if(s.inside){const len=70-k*30;c.save();c.beginPath();c.rect(x,y,W,54);c.clip();if(k<.75)at(c,Math.max(left+len/2,x+W/2),y+27,0,()=>{c.scale(len/70,1);hulk(c,0,0,0,s.color);});else cube(c,x+W-22,y+30,s.color);c.restore();}
 box(c,x,y,Math.max(8,left-x),54,'#8b979e',1);box(c,x,y,Math.max(8,left-x),5,'#c2cbcf',0);box(c,Math.max(x,left-9),y,9,54,'#59656e',1);hatch(c,Math.max(x,left-9),y,9,54,'#e0b133',12,4);
 dot(c,q.x+14,q.y+16,5,k>0&&k<1&&Math.sin(t*9)>0?'#ff4a35':'#6b2620');
 // The shadow of the load, right under where it will land.
 if(RIG.pose)return;c.globalAlpha=.32-.18*Math.min(1,s.lift/90);oval(c,s.x+s.swing,s.y+4,s.held?34:22,s.held?18:14,'#14181c');c.globalAlpha=1;
}
function crane(c,s,time){
 const {x,y,rise}=CRANE,tip={x:s.x,y:s.y-CRANE.tip},base={x:x+Math.cos(s.a)*20,y:y-rise+Math.sin(s.a)*16},ux=tip.x-base.x,uy=tip.y-base.y,n=Math.hypot(ux,uy)||1,nx=-uy/n,ny=ux/n;
 for(const v of [-1,1]){box(c,x-54,y+v*26-12,108,24,'#23272d',10);box(c,x-51,y+v*26-10,102,18,'#3a4047',8);for(let u=-46;u<50;u+=9)line(c,x+u,y+v*26-9,x+u,y+v*26+8,'#565e66',2);}
 oval(c,x,y-6,36,27,'#59656e');oval(c,x,y-14,33,24,'#7d8a92');
 // Body turns with the jib; the counterweight hangs out behind.
 at(c,x,y-rise,s.a,()=>{c.scale(1,.86);box(c,-58,-28,96,60,'#1f242830',6);box(c,-60,-29,92,58,shade(yellow,-.3),6);box(c,-58,-28,88,52,yellow,6);box(c,-60,-27,20,54,'#4a545c',4);hatch(c,-60,-27,20,54,'#e0b133',16,5);for(let k=0;k<5;k++)line(c,-32,-16+k*7,-10,-16+k*7,'#9c6c14',2.4);box(c,0,-26,30,24,'#2f3a44',4);box(c,4,-23,24,18,'#9fc6cf',3);if(RIG.pose&&RIG.driver){oval(c,14,-13,6,8,RIG.driver);dot(c,16,-13,5.4,'#c99d72');dot(c,15.4,-13,5,'#49352e');}line(c,8,-8,22,-22,'#e8f4f6',2);});
 // Lattice jib.
 const half=[13,5],p=(k,s)=>[base.x+ux*k+nx*s*(half[0]+(half[1]-half[0])*k),base.y+uy*k+ny*s*(half[0]+(half[1]-half[0])*k)],m=11;
 c.lineCap='round';for(let i=0;i<m;i++){const a=p(i/m,i%2?1:-1),b=p((i+1)/m,i%2?-1:1);line(c,...a,...b,'#a8731a',2.6);line(c,...p(i/m,-1),...p(i/m,1),'#c98c1f',2);}for(const s of [-1,1]){line(c,...p(0,s),...p(1,s),'#8b5f14',6);line(c,...p(0,s),...p(1,s),'#f0b63a',3.6);}
 const mast={x:x-Math.cos(s.a)*22,y:y-rise-62-Math.sin(s.a)*14};line(c,x-8,y-rise,mast.x,mast.y,'#b9801c',5);line(c,x+8,y-rise,mast.x,mast.y,'#d99f2a',5);line(c,mast.x,mast.y,tip.x,tip.y,'#2f363d',2);line(c,mast.x,mast.y,x-Math.cos(s.a)*54,y-rise-Math.sin(s.a)*40,'#2f363d',2);dot(c,tip.x,tip.y,7,'#4a545c');dot(c,tip.x,tip.y,3.4,'#c9d2d5');
 // Cable, magnet, and today's unlucky hatchback.
 const mx=s.x+s.swing,my=s.y-s.lift+(s.sway||0);if(RIG.pose)RIG.load?.(c);else if(s.held){at(c,mx,my+4,.12+s.swing*.02,()=>hulk(c,0,0,0,s.color));}
 for(const u of [-9,9])line(c,tip.x,tip.y,mx+u,my-15,'#23282e',2);dot(c,mx,my-14,4,'#59656e');oval(c,mx,my-3,25,16,'#1f242a');oval(c,mx,my-8,25,16,'#5b666e');oval(c,mx,my-9,20,12,s.dark?'#5b3a36':'#b8322a');oval(c,mx,my-10,9,5.6,'#e8ecec');if(s.held&&Math.sin(time*8)>.3){c.strokeStyle='#bfe6ff99';c.lineWidth=1.6;c.beginPath();c.ellipse(mx,my+2,29,18,0,0,TAU);c.stroke();}
}
function sheets(c,s,a){
 const flat=s.a.y===s.b.y,lo=flat?Math.max(s.a.x,a.left-40):Math.max(s.a.y,a.top-60),hi=flat?Math.min(s.b.x,a.right+40):Math.min(s.b.y,a.bottom+60);if(lo>=hi||(flat?s.a.y<a.top-60||s.a.y>a.bottom+60:s.a.x<a.left-40||s.a.x>a.right+40))return;const cols=['#7d8a90','#9c6a4a','#6d7f78','#8b949a','#a8775a','#5f7480'];
 if(flat){line(c,lo,s.a.y+6,hi,s.a.y+6,'#1f242844',8);for(let u=Math.floor(lo/44)*44;u<hi;u+=44){const n=hash(u,s.a.y),x=Math.max(u,s.a.x),w=Math.min(u+44,s.b.x)-x,q=n%5;if(w<=0)continue;box(c,x,s.a.y-32-q,w,34+q,cols[n%6],1);for(let k=5;k<w;k+=7)line(c,x+k,s.a.y-31-q,x+k,s.a.y+1,'#00000022',2);if(n%3===0)oval(c,x+w/2,s.a.y-10,w*.3,8,'#8f4f2c66');line(c,x,s.a.y-32-q,x+w,s.a.y-32-q,'#d5dadb',1.6);}}
 else for(let v=Math.floor(lo/40)*40;v<hi;v+=40){const n=hash(s.a.x,v),y=Math.max(v,s.a.y),h=Math.min(v+40,s.b.y)-y;if(h<=0)continue;box(c,s.a.x-4,y-28,12,h+30,'#1f242830',0);box(c,s.a.x-6,y-30,11,h+30,shade(cols[n%6],-.22),1);box(c,s.a.x-6,y-30,5,h,cols[n%6],0);}
}
export function drawScrapForeground(c,g,a,time){
 if(!seen({x:SCRAP.x-20,y:SCRAP.y-60,w:SCRAP.w+60,h:SCRAP.h+80},a,40))return;const t=c.still?0:time;
 sheets(c,SCRAP_FENCES[0],a);sheets(c,SCRAP_FENCES[1],a);sheets(c,SCRAP_FENCES[2],a);sheets(c,SCRAP_FENCES[3],a);
 const s=craneAt(t),P=CRANE;if(seen({x:P.x-330,y:P.y-330,w:660,h:560},a)){const p=RIG.pose&&RIG.manned?{x:0,y:0}:g.actor,x=Math.min(P.x-70,s.x-40),r=Math.max(P.x+70,s.x+40),y=Math.min(P.y-100,s.y-P.tip-10),hid=p.x>x&&p.x<r&&p.y>y&&p.y<Math.max(P.y-30,s.y-10)&&p.y<P.y+260;fade+=((hid?.5:1)-fade)*.12;c.save();c.globalAlpha=fade;crane(c,s,t);c.restore();}
 for(const p of SCRAP_FLOODS)if(about(p,a,40,150,40,20))sceneryLayer(c,g.scenery,p,k=>flood(k,p));sheets(c,SCRAP_FENCES[4],a);
 // Gateway: two posts, a beam made from an old rail, and the name in number plates.
 const G=SCRAP.gate,x=SCRAP.x+SCRAP.w-14;for(const v of [-1,1])box(c,x-8,G.y+v*G.half-70,14,74,'#59483a',2);sceneryLayer(c,g.scenery,EAST_SIGNS.scrap,c=>signBoard(c,x+2,4562,190,'NENE METALS','WE BUY ANY CAR. ANY. CAR.',{face:'#23282e',ink:'#ffd257',trim:'#b8573a',h:56,size:21}));
}
let fade=1;
export function scrapShadow(c,l,a,time){
 if(!seen(SCRAP,a,200))return;const s=craneAt(time||0),h=CRANE.tip*.8,p=CRANE;c.save();c.strokeStyle='#163342';c.lineCap='round';c.globalAlpha=l.sun*(.2-.07*l.soft);c.lineWidth=16;c.beginPath();c.moveTo(p.x+l.x*26,p.y+l.y*26);c.lineTo(s.x+l.x*h,s.y+l.y*h);c.stroke();c.restore();
}
export function scrapLights(n,g,a,time){
 if(!seen(SCRAP,a,300))return;const ice='#ffe9c4';for(const p of SCRAP_FLOODS)if(g.scenery.lit(p)){n.point(p.x,p.y-108,235,ice,.76);n.glow(p.x,p.y-115,34,ice,.5);}
 const s=craneAt(time);n.point(s.x,s.y,110,'#fff0cf',.6);n.glow(CRANE.x+Math.cos(s.a)*14,CRANE.y-40,40,'#ffd49a',.4);n.glow(s.x,s.y-CRANE.tip,26,'#ff3b28',Math.sin(time*2)>0?.6:.15);n.point(SCRAP_OFFICE.x+92,SCRAP_OFFICE.y+116,120,'#ffc783',.85);for(const p of SCRAP_OFFICE.panes)n.glow(p.x+20,p.y+9,34,'#ffc783',.5);n.point(9700,4830,150,ice,.6);n.glow(9798,4588,90,'#ffd08a',.3,40);
 if(s.press>0&&s.press<1&&Math.sin(time*9)>0)n.glow(CRUSHER.x+14,CRUSHER.y+16,60,'#ff3b28',.7);
}
export function scrapBare(c,a){
 if(!seen(SCRAP,a,40))return;c.save();for(const h of HEAPS){c.globalAlpha=.72;c.beginPath();c.ellipse(h.x,h.y,h.rx+4,h.ry+4,0,0,TAU);c.fill();c.globalAlpha=.3;c.beginPath();c.ellipse(h.x,h.y+4,h.rx+26,h.ry+20,0,0,TAU);c.fill();}c.globalAlpha=.42;c.lineWidth=70;c.lineCap='round';c.strokeStyle='#000';c.beginPath();c.moveTo(9720,4830);c.bezierCurveTo(9500,4836,9400,4850,9330,4930);c.bezierCurveTo(9290,5000,9260,5060,9140,5080);c.stroke();
 c.globalAlpha=1;for(const p of CUBES)c.fillRect(p.x-17,p.y-22-(p.up?17:0),36,38);c.fillRect(CRUSHER.x-1,CRUSHER.y-1,CRUSHER.w+2,CRUSHER.h+2);at(c,DIGGER.x,DIGGER.y,DIGGER.a,()=>c.fillRect(-44,-30,146,60));at(c,FORKLIFT.x,FORKLIFT.y,FORKLIFT.a,()=>c.fillRect(-27,-16,76,33));c.fillRect(DOG.x-38,DOG.y-32,36,42);c.restore();
}
