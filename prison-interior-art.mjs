import {winter} from './season.mjs?v=112';
import {drawRiot,drawRiotOver} from './finale-art.mjs?v=145';
import {PRISON_ROOM,TIER,AREAS,cellAt,PONG,ping,BOOTH,CELL_GATE} from './prison-rooms.mjs?v=145';
import {crest,laundryCart} from './prison-art.mjs?v=145';
import {box,line,dot,oval,shape,hash,words,shade,hatch,pane} from './east-kit.mjs?v=139';
const TAU=Math.PI*2,steel='#8b979e',dark='#2f3942',navy='#27405c',red='#b3241f',cream='#f3efe2',H=PRISON_ROOM.height,W=PRISON_ROOM.width;
const mug=(c,x,y,col)=>{dot(c,x+1,y+1.5,4,'#0003');dot(c,x+4,y,2.3,col);dot(c,x,y,3.8,col);dot(c,x,y,2.7,'#5d3a26');};
const tray=(c,x,y,n)=>{box(c,x+1,y+2,24,17,'#0000002a',2);box(c,x,y,24,17,'#a9b3b8',2);box(c,x+2,y+2,20,13,'#c8d0d3',2);dot(c,x+8,y+8,4.6,cream);dot(c,x+8,y+8,3,['#c9813a','#7fa659','#c14a3f','#d9b45c'][n%4]);box(c,x+15,y+4,5,4,'#d9b45c',1);box(c,x+15,y+10,5,3,'#7fa659',1);};
const stool=(c,x,y)=>{dot(c,x+1,y+2,8,'#00000028');dot(c,x,y,7.5,'#59656d');dot(c,x,y,5.6,'#94a1a8');};
function floor(c,r,base,size,seed,joint='#00000018'){c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.fillStyle=base;c.fillRect(r.x,r.y,r.w,r.h);for(let x=r.x;x<r.x+r.w;x+=size)for(let y=r.y;y<r.y+r.h;y+=size){const n=hash(x+seed,y);c.globalAlpha=.025+n%9/300;c.fillStyle=n%2?'#fff':'#34404a';c.fillRect(x,y,size,size);}c.globalAlpha=1;c.strokeStyle=joint;c.lineWidth=1.4;c.beginPath();for(let x=r.x;x<r.x+r.w;x+=size){c.moveTo(x,r.y);c.lineTo(x,r.y+r.h);}for(let y=r.y;y<r.y+r.h;y+=size){c.moveTo(r.x,y);c.lineTo(r.x+r.w,y);}c.stroke();c.restore();}
function lino(c,r,a,b,s=34){for(let x=r.x,i=0;x<r.x+r.w;x+=s,i++)for(let y=r.y,j=0;y<r.y+r.h;y+=s,j++){c.fillStyle=(i+j)%2?a:b;c.fillRect(x,y,Math.min(s,r.x+r.w-x),Math.min(s,r.y+r.h-y));}}
// The upper wall of each room is seen face on: paint, dado and a skirting board.
function face(c,r,top,low,h=26){c.fillStyle=top;c.fillRect(r.x,r.y,r.w,h);c.fillStyle=low;c.fillRect(r.x,r.y+h-10,r.w,10);c.fillStyle='#00000024';c.fillRect(r.x,r.y+h,r.w,9);}
function person2(person,c,x,y,a,color,kit,scale=.96,more={}){person(c,{x,y,a,kit,seated:true,...more},color,scale);}
// ---- Cell block -------------------------------------------------------------------
const loose=g=>!!g.story?.two?.finale?.riot;
function cell(c,g,i,t,open,person){
 const s=TIER.cell,x=28+i*s,own=i===TIER.grandma,n=hash(i,7);c.save();c.beginPath();c.rect(x,28,s,TIER.bars-28);c.clip();
 c.fillStyle='#a9aca2';c.fillRect(x,28,s,130);c.fillStyle='#c5c7ba';c.fillRect(x,28,s,20);c.fillStyle='#7f9a94';c.fillRect(x,40,s,8);for(let v=70;v<150;v+=24)line(c,x,v,x+s,v,'#8d9087',1.2);
 box(c,x+s/2-13,30,26,12,'#26313a',1);box(c,x+s/2-11,31,22,10,'#a9c8d6',0);for(let k=0;k<4;k++)line(c,x+s/2-8+k*5.4,30,x+s/2-8+k*5.4,42,'#59656e',1.8);
 // Bunk, basin, bucket.
 box(c,x+9,56,38,76,'#0000002e',3);box(c,x+7,52,38,76,'#59656e',3);box(c,x+10,55,32,70,own?'#b9a3c8':['#6f8ea5','#8a9a86','#a48a72'][n%3],3);box(c,x+13,57,26,17,'#f3f1ea',4);if(own){for(let k=0;k<3;k++)for(let m=0;m<3;m++)box(c,x+12+k*10,78+m*15,9,13,['#e7a4c4','#f0d27e','#8fc7d6'][(k+m)%3],1);}else line(c,x+12,92,x+40,92,'#ffffff40',3);
 box(c,x+s-30,54,20,16,'#e9ece8',4);dot(c,x+s-20,62,4,'#9fb3ba');dot(c,x+s-18,96,8,'#8b979e');dot(c,x+s-18,96,5.6,'#59656e');
 if(own){// Grandma's poster is hanging slightly away from the wall.
  c.save();c.translate(x+80,46);c.rotate(.05);box(c,-12,-15,26,32,'#00000040',1);box(c,-13,-17,26,32,'#f2d9a0',1);dot(c,0,-3,7,'#e08a4a');shape(c,[[-7,-6],[-6,-13],[-1,-9]],'#e08a4a');shape(c,[[7,-6],[6,-13],[1,-9]],'#e08a4a');dot(c,-2.5,-4,1.1,'#23282e');dot(c,2.5,-4,1.1,'#23282e');words(c,'HANG ON',0,10,5.2,red,24);c.restore();for(let k=0;k<5;k++)box(c,x+70+k*7,132+k%2*3,4,3,'#8b7a62',1);
  dot(c,x+58,120,7,'#c86a8c');line(c,x+62,116,x+74,108,'#d9b45c',1.6);line(c,x+60,122,x+75,117,'#d9b45c',1.6);}
 else{for(let k=0;k<4+n%8;k++)line(c,x+54+k*4,34,x+54+k*4,41,'#59656e',1.2);if(n%3===0)box(c,x+72,56,16,20,['#c14a3f','#3f6c9c','#d9b45c'][n%9%3],1);}
 c.restore();
 if(own){if(!g.story?.two?.done&&!g.east?.freed&&g.family?.guise!=='grandma'&&!g.story?.two?.booth&&!loose(g))person(c,{name:'Grandma',x:x+72+Math.sin(t*.45)*14,y:104+Math.sin(t*.9)*7,a:Math.PI/2+Math.sin(t*.3)*.5,kit:'stripes',seated:true},'#eceae2',1.02);}
 else if(n%4&&open<.5&&!loose(g))person2(person,c,x+72+Math.sin(t*.35+i*2)*12,100+Math.cos(t*.3+i)*12,Math.PI/2+Math.sin(t*.4+i)*.8,'#eceae2','stripes');
}
function bars(c,i,open,t){const s=TIER.cell,x=28+i*s,y=TIER.bars;box(c,x-4,28,8,y-22,'#6d777d',0);box(c,x-4,28,3,y-22,'#98a3a8',0);
 line(c,x+4,y-34,x+s-4,y-34,dark,4);line(c,x+4,y+3,x+s-4,y+3,dark,3);const d=x+50-open*42;for(let u=x+8;u<x+48;u+=7)line(c,u,y-34,u,y+3,'#59656e',2.2);for(let u=x+94;u<x+s-4;u+=7)line(c,u,y-34,u,y+3,'#59656e',2.2);for(let u=d;u<=d+42;u+=7)line(c,u,y-35,u,y+4,'#a9b4b9',2.6);line(c,d,y-16,d+42,y-16,'#a9b4b9',3);box(c,d+36,y-20,8,9,'#c9a04a',1);dot(c,x+s-10,y-40,2.6,open>.5?'#69e07f':'#ff4a35');words(c,String(i+1).padStart(2,'0'),x+20,y-40,8,cream);}
function cellBlock(c,g,t,person){
 const r=AREAS.cells,T=TIER,open=g.east?.cells||0,E=T.edge+T.drop;floor(c,{x:28,y:E,w:r.w,h:806-E},'#9aa39b',78,3);
 for(const [x,y,k] of [[158,560,1],[600,600,.8],[980,440,.9]]){const o=c.createRadialGradient(x,y,0,x,y,230*k);o.addColorStop(0,'#fff6d62e');o.addColorStop(1,'#fff6d600');c.fillStyle=o;c.fillRect(x-240,Math.max(E,y-240),480,Math.min(480,806-Math.max(E,y-240)));}
 // Painted lines everybody has to stand behind.
 c.strokeStyle='#d9b33288';c.lineWidth=4;c.beginPath();c.moveTo(64,E+34);c.lineTo(530,E+34);c.moveTo(668,E+34);c.lineTo(1150,E+34);c.stroke();
 for(let i=0;i<T.count;i++)cell(c,g,i,t,open,person);for(let i=0;i<T.count;i++)bars(c,i,i===T.grandma?Math.max(open,g.east?.hers||0):open,t);
 // Landing: steel grating on brackets.
 c.fillStyle='#77838a';c.fillRect(28,T.bars+6,r.w,T.edge-T.bars-6);c.strokeStyle='#5a656c';c.lineWidth=1.1;c.beginPath();for(let x=28;x<1186;x+=9){c.moveTo(x,T.bars+6);c.lineTo(x,T.edge);}for(let y=T.bars+12;y<T.edge;y+=9){c.moveTo(28,y);c.lineTo(1186,y);}c.stroke();c.fillStyle='#00000026';c.fillRect(28,T.bars+6,r.w,7);
 // One phone, at the end of the landing, on a very short cord.
 box(c,1165,162,24,46,'#00000030',3);box(c,1168,160,18,46,'#3f5f80',3);box(c,1171,164,12,38,'#23303c',2);box(c,1172,184,10,15,'#8b979e',1);for(let k=0;k<9;k++)dot(c,1174.4+k%3*2.7,187+Math.floor(k/3)*3.8,.9,'#1b2228');{const up=g.story?.two?.finale,on=up?.phase==='call'&&!!up.marks.lift&&!up.marks.hang;if(on){c.strokeStyle='#15181c';c.lineWidth=1.8;c.beginPath();c.moveTo(1172,176);c.quadraticCurveTo(1163,196,1157,181);c.stroke();}else box(c,1173,165,5,17,'#15181c',2);words(c,'PHONE',1176,155,6.5,cream);}
 // Lower tier: solid doors in the wall under the landing.
 for(const [x,q] of [[28,528],[640,546]]){c.fillStyle='#c5c7ba';c.fillRect(x,T.edge,q,T.drop);c.fillStyle='#7f9a94';c.fillRect(x,E-40,q,40);c.fillStyle='#5f7973';c.fillRect(x,E-42,q,3);c.fillStyle='#00000030';c.fillRect(x,T.edge+10,q,14);c.fillStyle='#00000026';c.fillRect(x,E,q,12);box(c,x,T.edge-4,q,14,'#4a555d',0);box(c,x,T.edge-4,q,4,'#93a0a7',0);hatch(c,x,T.edge+6,q,6,'#e0b133',14,5);}
 for(let i=0;i<T.count;i++){const x=28+(i+.5)*T.cell-24;if(x+48>550&&x<646)continue;box(c,x-4,E-78,56,78,'#4a555d',1);box(c,x,E-74,48,74,i%2?'#5f7f95':'#577689',1);box(c,x+3,E-71,42,68,i%2?'#6f8fa5':'#66869a',1);box(c,x+15,E-62,18,11,'#1f282f',1);for(let k=0;k<3;k++)line(c,x+19+k*5,E-62,x+19+k*5,E-51,'#93a0a7',1.4);box(c,x+12,E-34,24,7,'#3f5668',1);dot(c,x+40,E-38,2.4,'#d9b45c');for(const v of [E-68,E-10])for(const u of [6,42])dot(c,x+u,v,1.4,'#a9b9c2');words(c,String(i+11),x+24,E-43,7,cream);}
 // Railings and stairs.
 for(const [x,q] of [[28,528],[640,546]]){for(let u=x+4;u<x+q;u+=12)line(c,u,T.edge-30,u,T.edge-3,'#5a666e',1.6);line(c,x,T.edge-30,x+q,T.edge-30,'#c2cbcf',3.4);line(c,x,T.edge-16,x+q,T.edge-16,'#8b979e',2);}
 const s=T.stairs;box(c,s.x-6,T.edge,s.w+12,s.foot-T.edge+7,'#00000028',0);for(let i=0;i<16;i++){const v=T.edge+i*11.62;box(c,s.x,v,s.w,11.8,i%2?'#7c8890':'#8b979e',0);box(c,s.x,v+8,s.w,3.6,'#4d585f',0);box(c,s.x,v,s.w,1.6,'#b8c3c8',0);}for(const x of [s.x-4,s.x+s.w+1]){line(c,x+1.5,T.edge-28,x+1.5,s.foot,'#4a555d',5);line(c,x+.6,T.edge-28,x+.6,s.foot,'#c2cbcf',1.8);}

 words(c,'NO RUNNING',290,770,13,'#6d7a72');words(c,'NO JUMPING',290,787,13,'#6d7a72');words(c,'NO DIGGING',620,770,15,red);
}
// The guard who has come to fetch her, and what he does to the bars on the way.
function escort(c,g,person,t){
 const q=g.story?.two?.finale;if(q?.phase!=='call')return;const up=q.marks.lift&&!q.marks.hang;
 for(const p of q.actors){person(c,p,p.color,1.04,p.trim);if(p.baton){const j=Math.sin(t*46)*2.2,x=p.x+13+j,y=TIER.bars+1;line(c,p.x+8,p.y-9,x,y,'#0d1115',5.4);line(c,p.x+8,p.y-10,x,y-1,'#39434c',2);dot(c,p.x+8,p.y-9,3.3,'#d5b28a');if(Math.sin(t*46)>.2)for(const u of [-1,0,1])line(c,x+u*3,y-3,x+u*8,y-9-Math.abs(u?0:4),'#ffe9a8',1.5);}}
 if(up)line(c,g.player.x+9,g.player.y-6,g.player.x+12,g.player.y+5,'#15181c',4);
}
let blackGone=false;
const paint={
 mess(c,f){const {x,y,w,h}=f;for(const u of [16,w-16])for(const v of [-9,h+9])stool(c,x+u,y+v);box(c,x+4,y+6,w,h,'#0000002c',6);box(c,x,y,w,h,'#5d6971',6);box(c,x+3,y+3,w-6,h-9,'#97a4ab',5);for(let k=0;k<3;k++)box(c,x+16+k*9,y+18+k*4,13,18,k%2?'#f6f1e3':'#f3efe2',1);mug(c,x+70,y+24,'#c14a3f');box(c,x+52,y+42,16,10,'#d9b45c',1);},
 pingpong(c,f,t){const {x,y,w,h}=f;box(c,x+4,y+7,w,h,'#0000002c',2);box(c,x,y,w,h,'#e8ece6',2);box(c,x+3,y+3,w-6,h-6,'#2f6f5e',1);line(c,x+3,y+h/2,x+w-3,y+h/2,'#ffffff90',1.6);box(c,x+w/2-1.5,y-5,3,h+10,'#dfe6e2',1);PONG.clock=t;const b=ping(t);dot(c,b.x+2,b.y+3,2.4,'#0004');dot(c,b.x,b.y-b.z,2.8,'#fff');},
 pool(c,f){const {x,y,w,h}=f;box(c,x+4,y+7,w,h,'#0000002c',5);box(c,x,y,w,h,'#6b4527',6);box(c,x+7,y+7,w-14,h-14,'#2f7d54',2);for(const u of [9,w/2,w-9])for(const v of [9,h-9])dot(c,x+u,y+v,4.6,'#15181c');for(const [i,[u,v]] of [[40,40],[96,34],[104,44],[100,54],[112,39],[72,62],[118,60]].entries()){if(i===4&&blackGone)continue;dot(c,x+u+1,y+v+2,4,'#0003');dot(c,x+u,y+v,4,['#fff','#c8322a','#e0b133','#2f6fb5','#23282e','#c8322a','#6b3fa8'][i]);}line(c,x-14,y+h-8,x+34,y+44,'#d9b98a',3);},
 telly(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002c',2);box(c,x,y+18,w,h-18,'#6b4d36',2);box(c,x+16,y-12,64,40,'#1f262d',3);const n=Math.floor(t*.5)%3;box(c,x+19,y-9,58,34,['#6f9ec0','#c98f5a','#7fa659'][n],1);box(c,x+27,y+5,14,12,'#ffffff90',1);dot(c,x+58,y+3+Math.sin(t*4)*3,6,'#ffffffa0');line(c,x+40,y-12,x+30,y-26,'#8b979e',1.6);line(c,x+52,y-12,x+64,y-27,'#8b979e',1.6);},
 sofa(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002c',6);box(c,x,y,w,h,'#5a4a5f',7);box(c,x+6,y+8,w-12,h-8,'#7a6680',5);line(c,x+w/2,y+9,x+w/2,y+h-2,'#5a4a5f',2);box(c,x+62,y+14,16,9,'#a8a49c',1);},
 podium(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002c',3);box(c,x,y,w,h,navy,3);box(c,x+4,y+4,w-8,h-14,'#3f5f80',2);box(c,x+10,y+8,20,15,cream,1);mug(c,x+42,y+16,cream);},
 payphones(c,f){for(let i=0;i<3;i++){const x=f.x+i*52,y=f.y;box(c,x+3,y+3,42,32,'#0000002a',3);box(c,x,y,42,34,'#3f5f80',3);box(c,x+7,y+5,28,25,'#23303c',2);box(c,x+19,y+8,12,12,'#8b979e',1);for(let k=0;k<9;k++)dot(c,x+21+k%3*4,y+10+Math.floor(k/3)*3.6,1,'#1b2228');box(c,x+10,y+7,5,20,'#15181c',2);}},
 counter(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+7,w,h,'#0000002e',3);box(c,x,y,w,h,'#7c8890',3);box(c,x+3,y+3,w-6,h-14,'#c9d2d5',2);for(let i=0;i<7;i++){const u=x+14+i*88;if(u+74>x+w)break;box(c,u,y+7,74,30,'#59656e',2);box(c,u+3,y+10,68,24,['#d99a3a','#7fa659','#b0693a','#e9d9a0','#c14a3f','#a7774a','#e8e2cf'][i],2);for(let k=0;k<9;k++){const n=hash(i,k);dot(c,u+9+n%56,y+14+(n>>>7)%16,2.5+n%3,['#ffffff38','#0000001c'][k%2]);}for(let k=0;k<2;k++){const q=(t*.4+k/2+i*.3)%1;c.globalAlpha=.28*(1-q);dot(c,u+36+Math.sin(t+i+k*3)*8,y+14-q*32,5+q*10,'#fff');c.globalAlpha=1;}}box(c,x,y+h-11,w,11,'#59656e',1);line(c,x,y+h+6,x+w,y+h+6,'#aab4b9',3);},
 table(c,f){const {x,y,w,h}=f;for(const v of [-13,h+5]){box(c,x+5,y+v+3,w-10,9,'#0000002a',3);box(c,x+5,y+v,w-10,9,'#59656d',3);box(c,x+7,y+v+1,w-14,4,'#8f9ba2',2);}box(c,x+4,y+6,w,h,'#0000002c',4);box(c,x,y,w,h,'#6d7981',4);box(c,x+3,y+3,w-6,h-9,'#b4bec2',3);for(let k=0;k<Math.floor(w/52);k++){const n=hash(x+k,y);if(n%5)tray(c,x+14+k*52,y+10+n%5,n);}},
 trays(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002c',2);box(c,x,y,w,h,'#59656d',2);for(let k=0;k<6;k++)box(c,x+4,y+4+k*7,w-8,5,k%2?'#a9b3b8':'#c8d0d3',1);},
 cctv(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+6,w,h,'#0000002e',3);box(c,x,y+20,w,h-20,'#6b4d36',3);box(c,x+3,y+23,w-6,h-32,'#8a6748',2);for(let i=0;i<5;i++){const u=x+8+i*42;box(c,u,y-8,38,30,'#1f262d',2);box(c,u+2,y-6,34,25,'#2f4a4a',1);c.save();c.beginPath();c.rect(u+2,y-6,34,25);c.clip();if(i%2)for(let k=0;k<4;k++)line(c,u+7+k*8,y-6,u+7+k*8,y+19,'#6f9a96',1);else{box(c,u+4,y+4,18,14,'#6f9a96',0);line(c,u+2,y+10,u+36,y+12,'#8fbab4',1);}const q=(t*.12+i*.27)%1;dot(c,u+2+q*36,y+12,2.2,'#dff6ef');c.fillStyle='#ffffff18';c.fillRect(u+2,y-6+(t*14+i*7)%25,34,2);c.restore();dot(c,u+33,y-3,1.3,'#ff4a35');}box(c,x+24,y+34,60,12,'#2b343d',2);mug(c,x+110,y+38,'#7fa659');box(c,x+134,y+30,34,20,cream,1);box(c,x+182,y+30,26,18,'#e9ae5f',2);dot(c,x+190,y+38,4,'#d49a55');dot(c,x+190,y+38,1.3,'#e9ae5f');},
 keys(c,f){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002c',2);box(c,x,y,w,h,'#4a5a50',2);box(c,x+3,y+3,w-6,h-6,'#e6e0cc',1);for(let i=0;i<14;i++){const u=x+11+i%7*12,v=y+9+Math.floor(i/7)*14;if(i===9)continue;dot(c,u,v,2.6,'#c9a04a');dot(c,u,v,1.2,'#e6e0cc');line(c,u,v+2,u,v+8,'#c9a04a',1.4);line(c,u,v+7,u+3,v+7,'#c9a04a',1.4);}},
 lockers(c,f){for(let i=0;i<5;i++){const x=f.x+i*26;box(c,x,f.y,25,f.h,i%2?'#3f5668':navy,2);for(let k=0;k<3;k++)line(c,x+6,f.y+7+k*4,x+19,f.y+7+k*4,'#8fa3b2',1.3);dot(c,x+20,f.y+26,1.7,'#e4e2d6');}},
 teatable(c,f){const {x,y,w,h}=f;for(const u of [36,w-36])for(const v of [-12,h+12])stool(c,x+u,y+v);box(c,x+4,y+6,w,h,'#0000002c',5);box(c,x,y,w,h,'#6b4527',5);box(c,x+3,y+3,w-6,h-9,'#a77a4f',4);for(const [u,v,k] of [[24,22,'#c14a3f'],[60,48,cream],[128,20,'#3f6c9c'],[146,50,'#e0b133']])mug(c,x+u,y+v,k);for(let k=0;k<5;k++){c.save();c.translate(x+82+k*8,y+34);c.rotate((k-2)*.18);box(c,-5,-8,10,15,k%2?cream:'#fff',1);dot(c,0,0,1.8,k%2?red:'#23282e');c.restore();}box(c,x+100,y+44,22,14,'#d99a3a',2);},
 sofa2(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002c',6);box(c,x,y,w,h,'#4f5f4d',7);box(c,x+3,y+6,w-14,h-12,'#71836d',5);line(c,x+4,y+h/2,x+w-12,y+h/2,'#4f5f4d',2);},
 files(c,f){for(let i=0;i<4;i++){const x=f.x+i*27.5;box(c,x,f.y,26,f.h,'#64727b',2);box(c,x+2,f.y+2,22,f.h-16,'#8b989f',1);box(c,x+3,f.y+f.h-13,20,11,'#75838b',1);}},
 washer(c,f,t){const {x,y,w,h,n}=f;box(c,x-3,y+5,w,h,'#0000002c',3);box(c,x,y,w,h,'#aeb8bc',4);box(c,x+3,y+3,w-6,h-10,'#e6eaea',3);box(c,x+6,y+6,14,h-18,'#8b979e',2);for(let k=0;k<3;k++)dot(c,x+13,y+14+k*13,2.8,k===n%3?'#69e07f':'#59656e');c.save();c.translate(x+39,y+h/2-3);dot(c,0,0,18,'#59656e');dot(c,0,0,14.5,'#2f4a5c');c.beginPath();c.arc(0,0,14,0,TAU);c.clip();c.rotate(t*(1.6+n*.3));for(let k=0;k<4;k++)oval(c,Math.cos(k*1.57)*7,Math.sin(k*1.57)*7,8,5,k%2?'#f3f1ea':'#30363d',k);c.restore();c.globalAlpha=.35;oval(c,x+34,y+h/2-9,5,3,'#fff',-.6);c.globalAlpha=1;},
 dryers(c,f,t){for(let i=0;i<5;i++){const x=f.x+i*66,y=f.y;box(c,x+2,y-3,63,f.h,'#0000002a',3);box(c,x,y,63,f.h,'#8b979e',4);box(c,x+3,y+3,57,f.h-8,'#c9d2d5',3);dot(c,x+31,y+30,19,'#59656e');dot(c,x+31,y+30,15,'#7a4a32');const k=.5+Math.sin(t*3+i)*.2;c.globalAlpha=k;dot(c,x+31,y+30,13,'#ff9a4a');c.globalAlpha=1;for(let m=0;m<3;m++)oval(c,x+31+Math.cos(t*2+m*2+i)*7,y+30+Math.sin(t*2+m*2+i)*7,6,4,m%2?'#f3f1ea':'#30363d',m+t);}},
 folding(c,f){const {x,y,w,h}=f;box(c,x+4,y+7,w,h,'#0000002c',3);box(c,x,y,w,h,'#7c8890',3);box(c,x+3,y+3,w-6,h-10,'#dfe4e4',2);for(let k=0;k<5;k++){const u=x+12+k*34;for(let m=0;m<3;m++)box(c,u+m,y+14-m*3,27,32,m%2?'#dcdcd4':'#f6f4ec',2);for(let m=0;m<3;m++)box(c,u+2,y+13+m*9,27,4,k%2?'#8fa9bb':'#30363d',0);}},
 trolley(c,f){laundryCart(c,f.x+f.w/2,f.y+f.h/2);},
 shelves(c,f){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002a',2);box(c,x,y,w,h,'#6b4d36',2);for(let k=0;k<4;k++){box(c,x+4,y+6+k*24,w-8,18,['#e0b133','#6fa5c9','#f3f1ea','#e7a4c4'][k],2);words(c,k===0?'SOAP':'',x+w/2,y+15+k*24,7,'#23282e');}},
 desk(c,f){const {x,y,w,h}=f;box(c,x+4,y+7,w,h,'#0000002e',4);box(c,x,y,w,h,'#4f3a2b',4);box(c,x+3,y+3,w-6,h-13,'#8a6748',3);box(c,x+14,y+8,38,24,'#1f262d',2);box(c,x+17,y+10,32,18,'#8fc7d6',1);box(c,x+72,y+10,30,26,cream,1);for(let k=0;k<4;k++)line(c,x+76,y+16+k*5,x+98,y+16+k*5,'#8b979e',1);line(c,x+104,y+12,x+116,y+30,'#2f6fb5',2);dot(c,x+136,y+20,6,'#d9b45c');dot(c,x+136,y+18,2,'#fff');box(c,x+50,y+h-9,60,8,'#d9b45c',1);words(c,'RECEPTION',x+80,y+h-5,6.6,'#4c3420',56);},
 scanner(c,f,t){const {x,y,w,h}=f;box(c,x+4,y+6,w,h,'#0000002c',3);box(c,x,y+6,w,h-12,'#23282e',2);for(let k=0;k<13;k++)line(c,x+4+((k*14+t*12)%(w-8)),y+8,x+4+((k*14+t*12)%(w-8)),y+h-8,'#3b4249',2);const q=(t*12)%(w-30);box(c,x+q+4,y+14,24,18,'#7a5a3c',3);line(c,x+q+10,y+14,x+q+22,y+14,'#4f3a2b',3);box(c,x+58,y-5,66,h+8,'#8b979e',4);box(c,x+61,y-2,60,h-4,'#c9d2d5',3);words(c,'X-RAY',x+91,y+18,11,navy);dot(c,x+112,y+5,2.6,'#69e07f');},
 chairs(c,f){for(let k=0;k<5;k++){const x=f.x+k*37;box(c,x+2,f.y+4,31,30,'#0000002a',4);box(c,x,f.y,31,30,'#2f5f86',5);box(c,x+3,f.y+2,25,18,'#4f86b0',4);}},
 arch(c,f){box(c,f.x+2,f.y+4,f.w,f.h,'#0000002c',2);box(c,f.x,f.y,f.w,f.h,'#5d6971',2);box(c,f.x+3,f.y+3,f.w-6,f.h-6,'#aab4b9',1);},
 bucket(c,f){const {x,y}=f;dot(c,x+13,y+17,12,'#0000002c');dot(c,x+12,y+15,11,'#d9b332');dot(c,x+12,y+15,8,'#7fa9b8');line(c,x+14,y+12,x+44,y-4,'#b08a5a',3);shape(c,[[x+40,y+28],[x+49,y+6],[x+58,y+28]],'#f0c33a');words(c,'!',x+49,y+20,12,'#23282e');}
};
function canteen(c,g,t,person){
 const r=AREAS.canteen;lino(c,r,'#c9c3b0','#b7b09c');face(c,r,'#8fa8a0','#5f7973',28);
 if(!loose(g))for(let i=0;i<3;i++)person2(person,c,1360+i*200+Math.sin(t*.5+i*2)*22,46,Math.PI/2,'#f3f1ea',null,.98,{role:'worker'});
}
function menu(c){box(c,1300,14,520,24,'#23303a',2);words(c,'TODAY: SOUP     TOMORROW: SOUP     SUNDAY: LUNCH*     *SOUP',1560,26,13,'#f6e7c2',500);}
function office(c,g,t){
 const r=AREAS.office;lino(c,r,'#8fa0ab','#83949f',40);face(c,r,'#c9c3b0','#6d7d88',24);box(c,1466,492,30,20,cream,1);
}
function corridor(c,g,t){
 const r=AREAS.corridor;floor(c,r,'#a7a99f',70,8);face(c,r,'#c5c7ba','#7f9a94',22);c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
 for(let x=120;x<1390;x+=240){const o=c.createRadialGradient(x,896,0,x,896,120);o.addColorStop(0,'#fff6d64d');o.addColorStop(1,'#fff6d600');c.fillStyle=o;c.fillRect(x-120,820,240,140);}c.restore();
 line(c,70,888,1390,888,'#d9b33299',4);for(const [y,k] of [[826,'#c77b3c'],[833,'#5b8f9c']])line(c,28,y,1386,y,k,3.4);
 words(c,'← YARD',142,926,15,'#5f6a6e');words(c,'LAUNDRY →',1280,926,15,'#5f6a6e');
 // The yard doors have an old-fashioned lock.
 const o=g.east?.yardDoor||0;box(c,14,834,18,112,'#3a444c',1);for(const s of [0,1]){c.save();c.translate(30,s?944:836);c.rotate((s?-1:1)*-o*1.3);box(c,-5,s?-53:0,12,53,'#6f8296',1);box(c,-3,s?-50:3,4,47,'#a9b9c4',0);c.restore();}box(c,27,884,12,12,'#c9a04a',2);dot(c,33,889,1.8,'#23282e');dot(c,38,826,5,'#ff6b4a');
}
function laundry(c,g,t){
 const r=AREAS.laundry;lino(c,r,'#b9ccd0','#a9bfc5',36);face(c,{...r,x:1400,w:240},'#e4e8e2','#7fa3ad',24);face(c,{...r,x:1740,w:192},'#e4e8e2','#7fa3ad',24);
 for(const [x,y] of [[1610,960],[1800,1180]]){c.globalAlpha=.3;oval(c,x,y,40,16,'#dcecf2');c.globalAlpha=1;}
}
function washing(c,t){
 // Line after line of stripes, hung across the room.
 for(const [y,x0,x1] of [[968,1470,1840]]){line(c,x0,y,x1,y,'#6d7981',2);for(let k=0;k<8;k++){const x=x0+20+k*44,s=Math.sin(t*1.3+k)*1.6;c.save();c.translate(x,y);c.transform(1,0,s*.03,1,0,0);if(k%3===2){box(c,0,0,30,38,'#f6f4ec',1);}else{shape(c,[[4,0],[26,0],[34,10],[28,15],[25,12],[25,36],[5,36],[5,12],[2,15],[-4,10]],'#eceae2');for(let m=0;m<4;m++)box(c,5,8+m*8,20,3.6,'#23282e',0);}for(const u of [6,24])box(c,u,-3,2.4,6,'#c9a04a',0);c.restore();}}
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){const q=(t*.22+k/3+i*.21)%1;c.globalAlpha=.22*(1-q);dot(c,1480+i*88+Math.sin(t+i+k)*10,1230-q*90,10+q*26,'#fff');}c.globalAlpha=1;
}
function reception(c,g,t){
 const r=AREAS.reception;lino(c,r,'#c9c6ba','#b8b4a6',41);face(c,{...r,w:240},'#5f7f95',navy,30);face(c,{...r,x:1110,w:276},'#5f7f95',navy,30);
 c.globalAlpha=.55;crest(c,1060,1200,1.6);c.globalAlpha=1;for(const x of [1012,1108])line(c,x,1160,x,1296,'#d9b33288',3);
 box(c,776,978,132,26,'#a77a4f',1);for(let k=0;k<6;k++)box(c,781+k*21,981+k%2*4,17,15,[cream,'#e7a4c4','#f0d27e','#a9d1c5'][k%4],1);
 box(c,922,978,66,24,cream,1);words(c,'WELCOME*',955,987,9,navy,60);words(c,'*not really',955,996,6,'#6d7981',60);
 box(c,1180,978,150,24,cream,1);words(c,'NO PHONES · NO SPOONS',1255,990,9,red,142);
}
// Steel, with a little window, in the back wall. It slides.
function boothDoor(c,g){
 const {x}=BOOTH.door,o=g.story?.two?.booth?.open||0;box(c,x-28,974,56,45,'#4a555d',1);box(c,x-23,978,46,41,o>.02?'#151b20':'#5f7f95',0);if(o>.02){c.fillStyle='#fff6d61c';c.fillRect(x-23,978,46,41);}
 c.save();c.beginPath();c.rect(x-23,978,46,41);c.clip();const d=x-23-o*44;box(c,d,978,46,41,'#577689',0);box(c,d+3,981,40,35,'#66869a',1);box(c,d+13,985,20,11,'#1f282f',1);for(let k=0;k<3;k++)line(c,d+18+k*5,985,d+18+k*5,996,'#93a0a7',1.4);dot(c,d+39,1003,2.2,'#d9b45c');c.restore();dot(c,x+34,990,2.6,o>.02?'#69e07f':'#ff4a35');
}
function visits(c,g,t,person){
 const r=AREAS.visits;lino(c,r,'#a9b7b0','#9aaaa2',41);face(c,r,'#d8d2bf','#7f9a94',44);
 // The two things worth noticing, the map and the humming box, and the door she comes through.
 box(c,72,980,92,26,cream,1);words(c,'VISITS: 30 MINUTES. NO SINGING.',118,993,8,navy,84);
 boothDoor(c,g);
 box(c,300,977,96,34,'#6b4527',1);box(c,304,980,88,28,'#dfe3c6',0);c.strokeStyle='#5b8fb5';c.lineWidth=5;c.beginPath();c.moveTo(338,980);c.quadraticCurveTo(326,992,336,1008);c.stroke();line(c,308,990,330,988,'#8b7a62',2);line(c,330,988,344,987,red,2.6);line(c,344,987,372,992,'#8b7a62',2);line(c,372,992,368,1003,'#8b7a62',2);box(c,364,1000,9,6,dark,0);
 const hum=Math.sin(t*30)*.4;c.save();c.translate(-32,0);box(c,560+hum,978,62,40,'#5d6971',2);box(c,563+hum,981,56,33,'#8b979e',1);shape(c,[[592,984],[582,999],[590,999],[587,1011],[601,994],[593,994]],'#f2c230');for(let k=0;k<3;k++)dot(c,570+k*7,1009,1.8,Math.sin(t*5+k*2)>0?'#69e07f':'#ff5b46');line(c,622,998,778,998,'#1f262d',7);line(c,622,996.6,778,996.6,'#4a555d',2);c.restore();
 // Booths with armoured glass between.
 for(let k=0;k<=5;k++)box(c,28+k*143.6-4,1064,8,96,'#6d5a48',1);
 box(c,28,1092,718,34,'#7a5a3c',1);box(c,28,1092,718,12,'#a77a4f',1);box(c,28,1114,718,12,'#a77a4f',1);c.fillStyle='#bfe3ea99';c.fillRect(28,1103,718,11);c.strokeStyle=dark;c.lineWidth=1.8;c.strokeRect(28,1103,718,11);for(let x=40;x<740;x+=36)line(c,x,1113,x+12,1104,'#ffffff90',2);
 for(let k=0;k<5;k++){const x=28+(k+.5)*143.6;if(k===2)for(const u of Object.values(BOOTH.seats))stool(c,u,BOOTH.sit);else stool(c,x,1150);stool(c,x,1070);for(const y of [1098,1120]){box(c,x+(k===2?52:34),y-6,10,13,'#23282e',2);box(c,x+(k===2?54:36),y-4,4,9,'#59656e',1);}words(c,String(k+1),x-46,1098,9,cream);}
 words(c,'KEEP HANDS ON YOUR OWN SIDE',386,1286,11,'#6d7a72');
 if(!g.east?.freed&&!loose(g))for(const k of [0,3])person2(person,c,28+(k+.5)*143.6,1068,Math.PI/2,'#eceae2','stripes');
 const b=g.story?.two?.booth;if(b)for(const [p,k,n,trim] of [[b.guard,'#34465a',1.04,'#1d2631'],[b.her,'#eceae2',1.02]])if(b.open>.5||p.y>BOOTH.door.y)person(c,p,k,n,trim);
}
function mainDoors(c){const x=PRISON_ROOM.exit.x;box(c,x-64,H-28,128,12,'#c9c1b0',1);box(c,x-54,H-24,108,7,'#46606f',1);words(c,'↓',x,H-13,13,'#f3e6cc');}
export function drawPrisonInterior(c,g,time,person){
 if(g.interior!=='prison')return false;const riot=g.story?.two?.finale?.riot;blackGone=!!riot&&riot.black!=='table';const t=time,m=c.getTransform().inverse(),q=[[0,0],[c.canvas.width,c.canvas.height]].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f})),v={l:Math.min(q[0].x,q[1].x)-70,r:Math.max(q[0].x,q[1].x)+70,t:Math.min(q[0].y,q[1].y)-90,b:Math.max(q[0].y,q[1].y)+70},on=r=>r.x<v.r&&r.x+r.w>v.l&&r.y<v.b&&r.y+r.h>v.t;
 box(c,6,10,W,H,'#00000055',6);box(c,0,0,W,H,'#4b4f52',5);box(c,18,18,W-36,H-36,'#687076',2);
 const A=AREAS;if(on(A.cells))cellBlock(c,g,t,person);if(on(A.canteen))canteen(c,g,t,person);if(on(A.office))office(c,g,t);if(on(A.corridor))corridor(c,g,t);if(on(A.laundry))laundry(c,g,t);if(on(A.reception))reception(c,g,t);if(on(A.visits))visits(c,g,t,person);
 for(const [x,y,w,h] of [[1186,330,14,100],[1500,474,100,14],[560,806,120,14],[1640,806,100,14],[1000,960,110,14],[746,1170,14,100]])box(c,x,y,w,h,'#8f938c',0);
 for(const f of PRISON_ROOM.furniture)if(on(f))paint[f.kind]?.(c,f,t);
 for(const s of PRISON_ROOM.walls)if(!s.edge&&on(s)){box(c,s.x+3,s.y+6,s.w,s.h,'#0000002e',0);box(c,s.x,s.y,s.w,s.h,'#5f686e',1);box(c,s.x,s.y,s.w,s.h>s.w?s.h:5,s.h>s.w?'#0000':'#98a2a7',0);if(s.h>s.w)box(c,s.x,s.y,4,s.h,'#98a2a7',0);}
 // Barred gates between the wings, all standing open for now.
 for(const [x,y,a] of [[1193,332,Math.PI],[562,812,Math.PI/2],[1502,480,Math.PI/2],[1642,812,Math.PI/2]]){c.save();c.translate(x,y);c.rotate(a);box(c,0,-4,62,7,dark,1);for(let k=0;k<8;k++)dot(c,6+k*7.4,-.5,2,'#a9b4b9');box(c,50,-6,10,11,'#c9a04a',1);c.restore();}
 {const q=CELL_GATE,x=q.x-q.open*104,y=q.y;box(c,x+2,y+7,q.w,9,'#0000003a',1);box(c,q.x-4,y-7,q.w+8,3,'#39434a',1);box(c,x,y-5,q.w,5,dark,1);box(c,x,y+10,q.w,6,dark,1);for(let k=0;k<=13;k++){box(c,x+1.5+k*8.1,y-3,3,16,'#7f8b92',1);box(c,x+1.5+k*8.1,y-3,1,16,'#c3ccd1',0);}box(c,x+q.w-21,y-4,16,17,'#4a565e',2);box(c,x+q.w-17,y+1,8,6,'#c9a04a',1);dot(c,x+q.w-7.5,y+.5,1.5,q.open?'#7dff9c':'#ff5a4a');}
 if(on(A.canteen))menu(c);
 mainDoors(c);c.riotView=v;drawRiot(c,g,person,t);escort(c,g,person,t);person(c,g.player,'#73d3d3',1.1);drawRiotOver(c,g,t);if(on(A.laundry))washing(c,t);return true;
}
