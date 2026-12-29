// The Christmas tree farm: rows of firs, cut trees with prices on, cocoa, a
// fire to stand round, and a maze with a decorated tree in the middle.
import {EAST_SIGNS,FARM_POLES} from './east-props.mjs?v=135';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {BLACKOUT} from './blackout.mjs?v=127';
import {winter} from './season.mjs?v=112';
import {FARMYARD,LODGE,TREE_BARN,COCOA,FIRE,NETTER,TRACTOR,FARM_CARS,LOGS,SALE,ROWS,FAR_ROWS,MAZE,HEDGES,FARM_RAILS} from './yards-plan.mjs?v=135';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,cleared,tarmac,block,pane,car,signBoard} from './east-kit.mjs?v=139';
import {standing} from './power-art.mjs?v=139';
import {festoon} from './pod-art.mjs?v=139';
import {firTree} from './christmas.mjs?v=139';
const TAU=Math.PI*2,F=FARMYARD,at=(c,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore();};
export function drawTreeFarmGround(c,a){
 if(!seen(F,a,60))return;
 // Trodden earth in the yard, chippings on the paths, bare strips between rows.
 c.save();c.beginPath();c.roundRect(F.x+10,F.y+10,F.w-16,F.h-20,16);c.clip();c.fillStyle=winter?'#8e9b7a':'#7ea860';c.fillRect(F.x,F.y,F.w,F.h);
 for(let r=0;r<13;r++){const y=6164+r*60;if(y>a.top-40&&y<a.bottom+40)box(c,10826,y-3,424,17,winter?'#7f866a':'#6f8f52',8);}
 tarmac(c,{x:10800,y:5846,w:470,h:112,r:20},a,'#a3937a');tarmac(c,{x:10838,y:5778,w:300,h:180,r:14},a,'#a3937a');tarmac(c,{x:11150,y:5910,w:700,h:226,r:40},a,'#ab9a7e');tarmac(c,{x:11640,y:5920,w:214,h:70,r:10},a,'#a3937a');tarmac(c,{x:11250,y:6090,w:34,h:830,r:14},a,'#ab9a7e');
 for(let i=0;i<120;i++){const n=hash(i,44),x=11160+n%670,y=5918+(n>>>10)%206;c.globalAlpha=.5;box(c,x,y,4+n%3,2.4,n%2?'#cdbd9c':'#8a7a60',1);}c.globalAlpha=1;
 // Inside the maze: straw underfoot.
 const m=MAZE;box(c,m.x-8,m.y-8,m.w+16,m.h+16,'#b7a273',4);for(let i=0;i<520;i++){const n=hash(i,29),x=m.x+n%m.w,y=m.y+(n>>>10)%m.h;if(x<a.left-9||x>a.right+9||y<a.top-9||y>a.bottom+9)continue;line(c,x,y,x+5-n%11,y+3-n%6,n%2?'#d8c594':'#94814f',1.4);}
 dot(c,m.tree.x,m.tree.y-10,54,'#c9b57f');c.restore();
 for(const x of [10870,10932,10994,11056,11118])line(c,x,5784,x,5880,'#e2d6bb',3);
 dot(c,FIRE.x,FIRE.y,54,'#80705a');dot(c,FIRE.x,FIRE.y,30,'#4a4038');
}
function lodge(c){
 const b=LODGE,{x,y,w,h,front}=b,v=y+h-front;block(c,b);for(let k=0;k<6;k++){box(c,x,v+2+k*8.6,w,7.4,k%2?'#a8774c':'#b98558',3);dot(c,x+2,v+6+k*8.6,3.7,'#d1a06a');dot(c,x+w-2,v+6+k*8.6,3.7,'#d1a06a');}
 for(const p of b.panes){box(c,p.x-5,p.y-5,p.w+10,p.h+10,'#6b4a35',1);pane(c,p.x,p.y,p.w,p.h,2,'#ffdf9e','#6b4a35');box(c,p.x-4,p.y+p.h+2,p.w+8,6,'#4f7f4a',2);for(let k=0;k<5;k++)dot(c,p.x+2+k*9,p.y+p.h+3,2.3,k%2?'#d8343d':'#f6f1e3');}
 const d=x+w/2;box(c,d-19,y+h-42,38,42,'#6b4a35',2);box(c,d-15,y+h-38,30,38,'#3f6b4f',1);dot(c,d+10,y+h-18,2,'#e8c35a');c.strokeStyle='#2f7a48';c.lineWidth=4;c.beginPath();c.arc(d,y+h-26,7.5,0,TAU);c.stroke();dot(c,d,y+h-18,2.6,'#d8343d');box(c,d-28,y+h-1,56,7,'#c3a57a',1);box(c,d-35,v-9,70,14,'#4a2f1f',2);box(c,d-33,v-7,66,10,'#7a4e2f',1);words(c,'FARM SHOP',d,v+1.2,8.6,'#ffe2a4',62);box(c,x+w-40,y+16,20,22,'#8d6a5c',1);box(c,x+w-43,y+12,26,6,'#a98a7a',1);dot(c,x+w-30,y+15,5,'#2b2522');
}
function barn(c){
 const b=TREE_BARN,{x,y,w,h,front}=b,v=y+h-front;block(c,b);for(let u=x+9;u<x+w;u+=11)line(c,u,v+4,u,y+h-3,'#7d3229',2);box(c,x+42,v+10,102,front-10,'#2a211c',1);for(const u of [x+18,x+146]){box(c,u,v+10,24,front-12,'#b5564a',1);line(c,u+2,v+13,u+22,y+h-6,'#f1e6d2',2.4);line(c,u+22,v+13,u+2,y+h-6,'#f1e6d2',2.4);c.strokeStyle='#f1e6d2';c.lineWidth=2;c.strokeRect(u+1,v+11,22,front-14);}
 for(let k=0;k<4;k++)netted(c,x+58+k*22,y+h-10,30,0);box(c,x+38,v+6,110,5,'#f1e6d2',1);
}
function netted(c,x,y,l,a){at(c,x,y,a,()=>{shape(c,[[-6,4],[6,4],[3,-l],[-3,-l]],'#23503b');c.strokeStyle='#e8ecec88';c.lineWidth=1;c.beginPath();for(let k=0;k<l;k+=5){c.moveTo(-5,-k);c.lineTo(5,-k-5);c.moveTo(5,-k);c.lineTo(-5,-k-5);}c.stroke();box(c,-2,3,4,6,'#7a5636',1);});}
export function drawTreeFarmStructures(c,a){
 if(!seen(F,a,80))return;lodge(c);barn(c);
 for(const p of FARM_CARS.filter(p=>p.tree)){car(c,p.x,p.y,p.a,p.color);if(p.tree)at(c,p.x,p.y-4,p.a+Math.PI/2,()=>{for(let k=0;k<3;k++)shape(c,[[-10+k*2,26-k*14],[0,0-k*14],[10-k*2,26-k*14]],k%2?'#2f6a4a':'#23503b');line(c,-13,12,13,12,'#e0b133',2);line(c,-13,-12,13,-12,'#e0b133',2);});}
 // Cocoa hatch.
 const k=COCOA;box(c,k.x+5,k.y+7,k.w,k.h,'#1f2a3140',3);box(c,k.x,k.y,k.w,k.h,'#7a4a34',3);box(c,k.x+7,k.y+20,k.w-14,20,'#2a211c',1);for(let i=0;i<9;i++)shape(c,[[k.x-4+i*12.4,k.y-6],[k.x+8.4+i*12.4,k.y-6],[k.x+8.4+i*12.4,k.y+14],[k.x+2.2+i*12.4,k.y+19],[k.x-4+i*12.4,k.y+14]],i%2?'#f6f1e3':'#c8322a');box(c,k.x+3,k.y+39,k.w-6,8,'#c3935c',1);for(let i=0;i<6;i++){dot(c,k.x+16+i*14,k.y+42,3.6,i%2?'#d8343d':'#f6f1e3');dot(c,k.x+16+i*14,k.y+42,2.2,'#5d3a26');}words(c,'COCOA',k.x+k.w/2,k.y+51.5,9,'#ffe2a4');
 // Netting machine with a tree halfway through.
 const n=NETTER;box(c,n.x-38,n.y+4,84,14,'#1f2a3138',2);for(const u of [-32,26])line(c,n.x+u,n.y-4,n.x+u,n.y+12,'#59656e',4);shape(c,[[n.x-50,n.y-15],[n.x-2,n.y-6],[n.x-2,n.y+4],[n.x-50,n.y+13]],'#2f7a55');for(let i=0;i<7;i++)line(c,n.x-48+i*6,n.y-1,n.x-53+i*6,n.y-13+i,'#23503b',2.4);box(c,n.x-10,n.y-15,24,30,'#c8322a',5);box(c,n.x-7,n.y-12,18,24,'#e8ecec',4);netted(c,n.x+14,n.y,42,Math.PI/2);words(c,'NET-O-MATIC',n.x+2,n.y+23,8,'#4c3f30');
 tractor(c,TRACTOR);for(const l of LOGS){const u=l.flat?26:8,v=l.flat?7:24;box(c,l.x-u+3,l.y-v+4,u*2,v*2,'#1f2a3138',6);box(c,l.x-u,l.y-v,u*2,v*2,'#6d4f35',6);box(c,l.x-u+2,l.y-v+1,u*2-4,v*2-5,'#8a6748',5);if(l.flat){dot(c,l.x-u+4,l.y-1,5,'#c99a63');dot(c,l.x-u+4,l.y-1,2,'#8a6035');}else{oval(c,l.x,l.y+v-4,7,4.6,'#c99a63');oval(c,l.x,l.y+v-4,3,2,'#8a6035');}}
}
function tractor(c,p){at(c,p.x,p.y,p.a,()=>{box(c,-40,-18,84,44,'#1f2a3140',5);for(const s of [-1,1]){box(c,-34,s*19-7,34,14,'#23272c',5);for(let u=-32;u<0;u+=6)line(c,u,s*19-6,u+3,s*19+6,'#4b525c',2);box(c,20,s*15-4,18,8,'#23272c',3);}box(c,-6,-10,48,20,'#3f7f48',4);box(c,-4,-8,44,7,'#6fb074',3);box(c,-32,-14,32,28,'#33683b',4);box(c,-28,-11,22,22,'#9fc6cf',3);box(c,-24,-7,14,14,'#23282e',3);dot(c,28,0,3,'#23282e');for(const s of [-1,1])box(c,40,s*6-2,3,4,'#fff3cf',1);});}
// ---- Firs, painted once at a good size and stamped ------------------------------------
const stamps=new Map();
function stamp(k,snow){const id=k+(snow?'s':'');if(stamps.has(id))return stamps.get(id);const s=document.createElement('canvas');s.width=150;s.height=216;const c=s.getContext('2d');c.translate(75,204);const H=184,dark=['#1f4d38','#24563f','#2c5a3a'][k],lit=['#3a7853','#417f5b','#4d8353'][k],n=5;
 if(!snow)box(c,-7,-20,14,26,'#5d4230',2);for(let q=0;q<n;q++){const y0=-14-q*31,w=62-q*10.5,h=62-q*4,pts=[[-w,y0]];pts.push([0,y0-h],[w,y0]);const teeth=7;for(let j=1;j<teeth;j++){const u=w-2*w*j/teeth;pts.push([u,y0+(j%2?8:0)+3*(1-Math.abs(u)/w)]);}
  if(!snow){shape(c,pts,dark);shape(c,[[-w,y0],[0,y0-h],[-w*.08,y0+4],[-w*.4,y0+7]],lit);for(let j=0;j<16;j++){const m=hash(j+q*20,k),v=(m%100)/100,x=(((m>>>7)%200)/100-1)*w*(1-v)*.82;line(c,x,y0-h*v*.9,x+(x<0?-5:5),y0-h*v*.9+5,m%2?'#ffffff1c':'#0a261c55',2);}}
  else shape(c,[[-w*.97,y0-2],[-w*.12,y0-h*.93],[0,y0-h-1],[w*.3,y0-h*.7],[w*.7,y0-h*.3],[w*.34,y0-h*.3],[w*.12,y0-h*.16],[-w*.16,y0-h*.24],[-w*.42,y0-h*.06],[-w*.66,y0-3]],q%2?'#eef5fa':'#fafdff');}
 if(!snow&&winter){c.globalAlpha=.4;for(let j=0;j<26;j++){const m=hash(j,k+60),v=(m%100)/100;dot(c,(((m>>>7)%200)/100-1)*54*(1-v),-20-v*140,1.6,'#e9f3f2');}}stamps.set(id,s);return s;}
function fir(c,p,cap){const w=p.h*.815,h=p.h*1.174,x=p.x-w/2,y=p.y+4-h*.944;c.drawImage(stamp(p.k,false),x,y,w,h);if(cap>.05){const o=c.globalAlpha;c.globalAlpha=o*cap*.78;c.drawImage(stamp(p.k,true),x,y,w,h);c.globalAlpha=o;}}
// The maze is one drawing: clipped firs, tall enough to hide in.
let maze=null;
function mazeSheet(){
 if(maze)return maze;const m=MAZE,z=2,pad=20,W=m.w+pad*2,H=m.h+pad*2+20,make=()=>{const s=document.createElement('canvas');s.width=W*z;s.height=H*z;const c=s.getContext('2d');c.scale(z,z);c.translate(pad-m.x,pad+20-m.y);return [s,c];},[green,c]=make(),[white,q]=make();
 const tufts=[];for(const s of HEDGES){const n=Math.ceil(Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y)/9);for(let i=0;i<=n;i++)tufts.push({x:s.a.x+(s.b.x-s.a.x)*i/n,y:s.a.y+(s.b.y-s.a.y)*i/n});}tufts.sort((p,o)=>p.y-o.y);
 c.fillStyle='#1c2a2130';for(const p of tufts)c.fillRect(p.x-9,p.y+2,24,10);
 for(const p of tufts){const n=hash(p.x*3,p.y),h=17+n%5;box(c,p.x-9,p.y-h,18,h+7,'#1d4634',6);box(c,p.x-8,p.y-h,16,11,n%2?'#2f6a4a':'#35714f',6);for(let k=0;k<5;k++){const m2=hash(k,n);line(c,p.x-7+m2%14,p.y-h+4+(m2>>>5)%17,p.x-9+m2%18,p.y-h+(m2>>>5)%17,m2%2?'#4f8f63':'#16382a',1.5);}if(n%13===0)dot(c,p.x-3,p.y-7,1.9,'#d8343d');box(q,p.x-9.5,p.y-h-2,19,13,n%5?'#f8fbfd':'#eaf2f8',6);}
 return maze={green,white,x:m.x-pad,y:m.y-pad-20,W,H};
}
export function drawTreeFarmActors(c,g,a,time){
 if(!about(FIRE,a,90))return;const t=c.still?1:time,{x,y}=FIRE;for(let i=0;i<9;i++){const u=i*TAU/9;dot(c,x+Math.cos(u)*22,y+Math.sin(u)*16,6,'#6d747a');dot(c,x+Math.cos(u)*22-1,y+Math.sin(u)*16-2,4.4,'#969da2');}for(const r of [.4,1.9,2.8])at(c,x,y,r,()=>box(c,-15,-3.4,30,7,'#4f3526',3));oval(c,x,y,13,8,'#ff8a2b');
 for(let i=0;i<7;i++){const u=x-11+i*3.7,s=17+Math.sin(t*(7+i)+i*2)*7-Math.abs(i-3)*3;shape(c,[[u-6,y+3],[u-3,y-s*.6],[u+Math.sin(t*6+i)*3,y-s*1.5],[u+4,y-s*.5],[u+6,y+3]],['#ff7a22','#ffb53c','#ffe08a'][i%3]);}
 for(let i=0;i<6;i++){const k=(t*.45+i/6)%1;c.globalAlpha=(1-k)*.9;dot(c,x+Math.sin(i*3+t*2)*11*k+(i%3-1)*6,y-18-k*58,1.5,'#ffcf6a');c.globalAlpha=1;}
}
const POLES=FARM_POLES.map(p=>[p.x,p.y]);
// A string of lights needs a pole at each end.
const hung=(g,i)=>!g.scenery.gone(FARM_POLES[i])&&!g.scenery.gone(FARM_POLES[(i+1)%POLES.length]);
export function drawTreeFarmForeground(c,g,a,time){
 if(!seen({x:F.x-20,y:F.y-60,w:F.w+40,h:F.h+80},a,60))return;const t=c.still?0:time,cap=winter?g.clock.light.wet:0,lit=g.clock.light.dark>.2&&!BLACKOUT.on;
 const rail=s=>{const flat=s.a.y===s.b.y,lo=flat?Math.max(s.a.x,a.left-40):Math.max(s.a.y,a.top-40),hi=flat?Math.min(s.b.x,a.right+40):Math.min(s.b.y,a.bottom+40);if(lo>=hi)return;if(flat){for(const v of [-14,-6]){line(c,lo,s.a.y+v,hi,s.a.y+v,'#6d4f35',4);line(c,lo,s.a.y+v-1,hi,s.a.y+v-1,'#a07a52',2);}for(let u=Math.ceil(lo/46)*46;u<=hi;u+=46){box(c,u-3,s.a.y-20,6,22,'#7d5c3c',1);}if(cap>.05){c.globalAlpha=cap;line(c,lo,s.a.y-16,hi,s.a.y-16,'#f6fafc',2.4);c.globalAlpha=1;}}else{line(c,s.a.x,lo-12,s.a.x,hi-12,'#6d4f35',5);line(c,s.a.x-1,lo-13,s.a.x-1,hi-13,'#a07a52',2.4);for(let v=Math.ceil(lo/46)*46;v<=hi;v+=46)box(c,s.a.x-3,v-20,6,22,'#7d5c3c',1);}};
 rail(FARM_RAILS[0]);
 // Trees and hedges from north to south, so each one stands in front of the last.
 const p=g.actor,near=p.x>a.left&&p.x<a.right,view=q=>q.x>a.left-60&&q.x<a.right+60&&q.y>a.top-10&&q.y<a.bottom+130;
 for(const q of [...FAR_ROWS,...SALE,...ROWS])if(view(q)){const hid=near&&Math.abs(p.x-q.x)<q.h*.3&&p.y<q.y&&p.y>q.y-q.h;c.globalAlpha=hid?.5:1;if(q.cut){box(c,q.x-9,q.y-1,18,6,'#8a6748',1);}fir(c,q,cap);c.globalAlpha=1;}
 for(const [i,[s,v]] of [['SMALL','£20'],['MEDIUM','£35'],['HOW BIG IS','YOUR CAR?']].entries()){const y=5990+i*46;box(c,11504,y-26,3,30,'#6d4f35',1);box(c,11494,y-34,58,20,'#f6f1e3',2);words(c,s,11523,y-28.6,6.6,'#23503b',54);words(c,v,11523,y-19.8,i===2?6.8:9,'#c8322a',54);}
 const m=MAZE;if(seen({x:m.x-20,y:m.y-60,w:m.w+40,h:m.h+80},a)){const s=mazeSheet();c.drawImage(s.green,s.x,s.y,s.W,s.H);if(cap>.05){c.globalAlpha=cap;c.drawImage(s.white,s.x,s.y,s.W,s.H);c.globalAlpha=1;}
  const hid=Math.abs(p.x-m.tree.x)<34&&p.y<m.tree.y&&p.y>m.tree.y-120;c.globalAlpha=hid?.4:1;oval(c,m.tree.x+6,m.tree.y+4,40,14,'#1c2a2140');firTree(c,m.tree.x,m.tree.y+4,132,{snow:cap,n:58,glow:7});c.globalAlpha=1;
  // The way in.
  const x=m.x+m.cell*1.5;for(const s2 of [-1,1]){box(c,x+s2*34-4,m.y-62,8,66,'#7d5c3c',1);}box(c,x-46,m.y-78,92,24,'#c3935c',3);box(c,x-43,m.y-75,86,18,'#23503b',2);words(c,'THE MAZE',x,m.y-65.6,13,'#ffe2a4');box(c,x+44,m.y-34,78,17,'#f6f1e3',1);box(c,x+80,m.y-18,4,20,'#7d5c3c',1);words(c,'LOST? SHOUT.',x+83,m.y-25,8,'#c8322a',74);}
 // Bulbs strung from pole to pole over the yard.
 for(const p of FARM_POLES)if(about(p,a,20,100))sceneryLayer(c,g.scenery,p,c=>{const {x,y}=p;box(c,x-2.5,y-78,5,80,'#6d4f35',1);dot(c,x,y-79,3.4,'#a07a52');});
 for(const [i,p0] of POLES.entries())if(hung(g,i)){const p1=POLES[(i+1)%POLES.length];if(Math.max(p0[0],p1[0])>a.left&&Math.min(p0[0],p1[0])<a.right&&Math.max(p0[1],p1[1])>a.top&&Math.min(p0[1],p1[1])-90<a.bottom)festoon(c,p0[0],p0[1]-78,p1[0],p1[1]-78,14,t,lit);}
 for(const s of FARM_RAILS.slice(1))rail(s);
 sceneryLayer(c,g.scenery,EAST_SIGNS.farm,c=>signBoard(c,10824,5974,176,'CHRISTMAS TREES','NEARLY ALL OF THEM GREEN',{face:'#23503b',ink:'#ffe2a4',trim:'#c3935c',h:52,size:17}));
}
export function treeFarmLights(n,g,a,time){
 if(!seen(F,a,300))return;const warm='#ffd08a',k=.9+Math.sin(time*9)*.06+Math.sin(time*14.3)*.05;n.point(FIRE.x,FIRE.y,210*k,'#ff9b45',.9);n.glow(FIRE.x,FIRE.y-14,60,'#ffb45a',.7*k);
 for(const [i,p] of POLES.entries())if(hung(g,i)){const q=POLES[(i+1)%POLES.length];n.point((p[0]+q[0])/2,(p[1]+q[1])/2,170,warm,.42);n.glow((p[0]+q[0])/2,(p[1]+q[1])/2-66,120,'#ffd27a',.18,40);}
 n.point(LODGE.x+93,LODGE.y+LODGE.h+24,140,warm,.55);for(const p of LODGE.panes)n.glow(p.x+20,p.y+11,40,'#ffc873',.55);n.point(COCOA.x+52,COCOA.y+66,110,warm,.4);n.point(10900,5930,170,warm,.5);n.point(TREE_BARN.x+93,TREE_BARN.y+TREE_BARN.h+20,150,warm,.7);
 const m=MAZE;n.point(m.x+m.cell*1.5,m.y-10,130,warm,.8);n.point(m.tree.x,m.tree.y-30,190,'#ffdca0',.95);n.glow(m.tree.x,m.tree.y-60,80,'#ffd9a0',.3,130);for(const [u,v] of [[1,2],[6,1.4],[2,8],[6.6,7.6],[4,3],[.8,5.4],[7.2,4.6],[4.4,9]])n.point(m.x+u*m.cell,m.y+v*m.cell,120,warm,.55);
}
export function treeFarmBare(c,a){
 if(!seen(F,a,40))return;c.save();cleared(c,10806,5850,470,108,.5);cleared(c,11160,5916,680,206,.5,50);cleared(c,FIRE.x-72,FIRE.y-60,144,120,.85,60);c.globalAlpha=.3;c.fillRect(MAZE.x,MAZE.y,MAZE.w,MAZE.h);c.globalAlpha=1;for(const l of LOGS)c.fillRect(l.x-(l.flat?26:8),l.y-(l.flat?8:24),l.flat?52:16,l.flat?14:46);
 const p=COCOA;c.fillRect(p.x-5,p.y+8,p.w+10,p.h-6);const n=NETTER;c.fillRect(n.x-54,n.y-16,112,46);c.fillRect(TRACTOR.x-26,TRACTOR.y-46,52,92);c.beginPath();c.arc(FIRE.x,FIRE.y,34,0,TAU);c.fill();c.restore();
}
