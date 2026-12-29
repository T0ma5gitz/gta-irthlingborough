import {drawSadLarry} from './larry-job-art.mjs?v=136';
import {winter} from './season.mjs?v=112';
import {STOP_ROOM} from './stop-rooms.mjs?v=135';
import {star} from './stop-art.mjs?v=135';
import {box,line,dot,oval,shape,hash,words,shade} from './east-kit.mjs?v=135';
const TAU=Math.PI*2,navy='#1f3a63',gold='#ffc93f',cream='#f6f1e3',W=STOP_ROOM.width,H=STOP_ROOM.height,packs=['#c8322a','#e0b133','#3f7f6a','#2f6fb5','#7a4a8a','#e8842a','#f1ece0','#d9618c'];
const mug=(c,x,y,col='#f6f1e3')=>{dot(c,x+1,y+1.5,5,'#0003');dot(c,x+4.6,y,2.6,col);dot(c,x,y,4.8,col);dot(c,x,y,3.4,'#5d3a26');};
const under=(c,x,y,w,h,r=3)=>box(c,x+4,y+6,w,h,'#0000002c',r);
const steam=(c,x,y,t,k=1)=>{for(let i=0;i<3;i++){const q=(t*.4+i/3)%1;c.globalAlpha=.35*(1-q)*k;dot(c,x+Math.sin(t*2+i*2)*3,y-q*20,2.5+q*4,'#fff');}c.globalAlpha=1;};
function breakfast(c,x,y){dot(c,x+1,y+2,13,'#0003');dot(c,x,y,13,'#f7f5ee');dot(c,x,y,10.4,'#e9e5da');oval(c,x-4,y-4,4.6,3.8,'#fff');dot(c,x-4,y-4,1.9,'#f7b52c');oval(c,x+5,y-4,4,3,'#c9602a',.4);oval(c,x+3,y+4,5,1.8,'#8a4a2a',-.4);oval(c,x+1,y+7,5,1.8,'#7a4024',-.3);oval(c,x-6,y+4,3.4,2.4,'#c23a2a');}
const paint={
 fridge(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#dfe5e6',3);for(let k=0;k<5;k++){const u=x+5+k*58.4;box(c,u,y+4,56,h-12,'#26343d',1);box(c,u+2,y+6,52,h-16,'#dff3f8',1);for(let r=0;r<2;r++)for(let i=0;i<7;i++)box(c,u+4+i*7.1,y+8+r*13,5.6,11,packs[hash(k+i,r)%8],1.4);box(c,u+50,y+10,2.4,20,'#8b979e',1);line(c,u+6,y+30,u+18,y+8,'#ffffff90',2);}box(c,x,y+h-8,w,8,'#9aa6ab',1);words(c,'MEAL DEAL (NO DEAL)',x+w/2,y+h-3.8,6.5,navy);},
 coffee(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#7a4a34',3);box(c,x+3,y+2,w-6,h-14,'#a8774c',2);for(const u of [16,60]){box(c,x+u,y+3,34,26,'#23282e',3);box(c,x+u+4,y+6,26,9,'#8fd0c8',1);dot(c,x+u+17,y+22,4,'#f6f1e3');steam(c,x+u+17,y+20,t+u);}words(c,'PROPER COFFEE',x+w/2,y+h-5,7.4,'#ffe2a4');},
 pies(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#59656e',3);box(c,x+4,y+4,w-8,h-14,'#3a2620',2);c.globalAlpha=.35;box(c,x+4,y+4,w-8,h-14,'#ff9a3a',2);c.globalAlpha=1;for(let r=0;r<2;r++)for(let i=0;i<7;i++){oval(c,x+12+i*12.6,y+11+r*13,5,4,'#c98638');oval(c,x+12+i*12.6,y+10+r*13,3.6,2.4,'#e8b266');}words(c,'HOT-ISH',x+w/2,y+h-4.6,7,gold);},
 shelf(c,f){const {x,y,w,h,n}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#aeb8bc',2);for(const r of [0,1])for(let i=0;i<19;i++){const m=hash(i+n*30,r),v=y+3+r*24,q=8+m%5;box(c,x+5+i*12.7,v+12-q+4,10.4,q+5,packs[(m>>>4)%8],1.5);box(c,x+6+i*12.7,v+13-q+6,8,2.4,'#ffffff80',0);}box(c,x,y+22,w,4,'#7f8b91',0);box(c,x,y+h-5,w,5,'#e0b133',0);box(c,x+w/2-36,y-9,72,13,navy,2);words(c,['CRISPS','BISCUITS','CAR STUFF'][n],x+w/2,y-2.4,8,cream);for(const u of [-7,w-5]){box(c,x+u,y+4,12,h-8,'#8b979e',2);for(let k=0;k<3;k++)box(c,x+u+2,y+8+k*12,8,9,packs[(k+n)%8],1);}},
 till(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h,5);box(c,x,y,w,h,navy,5);box(c,x+3,y+3,w-6,h-12,'#c3935c',4);for(const v of [34,120]){box(c,x+14,y+v,28,24,'#23282e',2);box(c,x+17,y+v+3,16,18,'#8fd0c8',1);box(c,x+35,y+v+4,5,16,'#59656e',1);}for(let k=0;k<6;k++)box(c,x+5,y+66+k*7,14,5.6,packs[k],1);for(let k=0;k<4;k++)dot(c,x+13,y+154+k*7,3,packs[k+1]);box(c,x+6,y+8,22,16,cream,1);words(c,'LOTTO',x+17,y+16,6,'#c8322a');star(c,x+w/2,y+h-22,8);},
 papers(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#6d4f35',2);for(let k=0;k<5;k++){box(c,x+4,y+4+k*22,w-8,19,'#f3f0e6',1);words(c,['BRIDGE SHUT','SOUP PRICES','CAT FOUND','TRUCKERS','CROSSWORD'][k],x+w/2,y+9+k*22,5.4,'#23282e',w-12);box(c,x+7,y+13+k*22,14,8,packs[k],0);for(let i=0;i<3;i++)line(c,x+24,y+14+i*3+k*22,x+w-7,y+14+i*3+k*22,'#a9a59a',1);}},
 basket(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);for(let k=0;k<3;k++){box(c,x+k*2,y-k*4,w-6,h-8,'#a3281f',4);box(c,x+3+k*2,y+3-k*4,w-12,h-14,'#d8443a',3);}for(let k=0;k<4;k++)line(c,x+10+k*7,y-4,x+10+k*7,y+13,'#a3281f',1.6);},
 screenwash(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);for(let r=0;r<3;r++)for(let i=0;i<9-r;i++){const u=x+4+i*16+r*8,v=y+h-22-r*13;box(c,u,v,14,20,'#2f7fc0',3);box(c,u+2,v+7,10,8,'#dff3f8',1);box(c,u+4,v-3,6,4,'#d8343d',1);}box(c,x+w/2-34,y-10,68,14,gold,2);words(c,'BUY 6. WHY?',x+w/2,y-2.8,8,'#23282e');},
 grill(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#8b979e',3);box(c,x+3,y+3,w-6,h-14,'#c9d2d5',2);box(c,x+10,y+6,92,28,'#2b3037',2);for(let i=0;i<10;i++){const u=x+18+i%5*18,v=y+13+Math.floor(i/5)*13;if(i%3===0){oval(c,u,v,6,4.6,'#fff');dot(c,u,v,2.3,'#f7b52c');}else oval(c,u,v,7,2.4,i%3===1?'#9c4f2a':'#c9602a',.2);if(i%4===1)steam(c,u,v,t+i,.7);}box(c,x+116,y+6,70,28,'#e9e4d3',2);for(let i=0;i<4;i++){dot(c,x+127+i*16,y+20,7,'#d99a5a');dot(c,x+127+i*16,y+19,5,'#efc48a');}breakfast(c,x+214,y+20);breakfast(c,x+246,y+20);box(c,x+270,y+5,50,30,'#23282e',3);for(const u of [282,306])dot(c,x+u,y+20,7,'#59656e');box(c,x,y+h-11,w,11,'#c8322a',1);for(let i=0;i<11;i++)box(c,x+i*30,y+h-11,15,11,'#f6f1e3',0);},
 sauce(c,f){const {x,y,w,h}=f;under(c,x,y,w,h,5);box(c,x,y,w,h,'#c3935c',5);for(const [u,q] of [[14,'#c8322a'],[26,'#7a3f24'],[38,'#e0b133']]){dot(c,x+u,y+14,4.6,shade(q,-.2));dot(c,x+u,y+13,3.4,q);dot(c,x+u,y+13,1.2,'#fff');}box(c,x+50,y+7,20,15,'#e8ecec',2);for(let k=0;k<3;k++)line(c,x+54+k*5,y+9,x+54+k*5,y+19,'#8b979e',1.6);},
 booth(c,f){const {x,y,w,h}=f;for(const v of [0,h-24]){under(c,x,y+v,w,24,6);box(c,x,y+v,w,24,'#8a2a25',7);box(c,x+3,y+v+(v?3:8),w-6,14,'#c8443a',5);for(let u=x+20;u<x+w-8;u+=20)line(c,u,y+v+(v?4:9),u,y+v+(v?16:21),'#8a2a25',1.4);}under(c,x+8,y+31,w-16,38,5);box(c,x+8,y+31,w-16,38,'#d5cdb8',6);box(c,x+11,y+33,w-22,31,'#f3eee0',5);const n=hash(x,y);if(n%3){breakfast(c,x+38,y+48);mug(c,x+64,y+42,'#c8322a');}else{mug(c,x+48,y+46);box(c,x+62,y+38,20,20,'#f6f1e3',1);line(c,x+65,y+43,x+78,y+43,'#8b979e',1.4);}box(c,x+w-34,y+38,9,14,'#c8322a',2);box(c,x+w-23,y+38,9,14,'#e0b133',2);},
 fruit(c,f,t){const {x,y,w,h,n=0}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#23282e',4);box(c,x+3,y+3,w-6,h-6,n?'#5b3a86':'#c8322a',3);box(c,x+6,y+18,w-12,20,'#f6f1e3',1);for(let k=0;k<3;k++){const q=Math.floor(t*2+k*.7)%3;dot(c,x+12+k*10,y+28,3.8,['#d8343d','#e0b133','#3f9c5a'][(q+n)%3]);}words(c,n?'LUCKY 7ISH':'CASH COW',x+w/2,y+10,6.4,gold,w-8);for(let k=0;k<4;k++)dot(c,x+9+k*8.6,y+46,2.6,Math.sin(t*5+k+n)>0?'#ffe07a':'#7a5a2a');box(c,x+10,y+54,w-20,8,'#15181c',1);},
 rack(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#59656e',2);for(let r=0;r<3;r++)for(let i=0;i<4;i++)box(c,x+4+i*13.4,y+5+r*21,11,17,packs[hash(i,r+4)%8],1);}
};
export function drawStopInterior(c,g,time,person){
 if(g.interior!=='truck-stop')return false;const t=time;box(c,6,10,W,H,'#00000055',6);box(c,0,0,W,H,'#5b564e',5);box(c,18,18,W-36,H-36,'#756e62',2);
 // Shop in pale tiles, cafe in chequerboard.
 for(let x=28;x<602;x+=41)for(let y=28;y<H-28;y+=41){c.fillStyle=(x+y-56)/41%2?'#d5d0c2':'#ccc6b7';c.fillRect(x,y,Math.min(41,602-x),Math.min(41,H-28-y));}
 for(let x=602,i=0;x<W-28;x+=35,i++)for(let y=28,j=0;y<H-28;y+=35,j++){c.fillStyle=(i+j)%2?'#b8564a':'#ead9bd';c.fillRect(x,y,Math.min(35,W-28-x),Math.min(35,H-28-y));}
 c.fillStyle='#e9e2cf';c.fillRect(28,28,568,20);c.fillStyle=navy;c.fillRect(28,44,568,6);c.fillStyle='#f3e6c9';c.fillRect(608,28,W-636,20);c.fillStyle='#c8322a';c.fillRect(608,44,W-636,6);c.fillStyle='#0000001c';c.fillRect(28,50,W-56,8);
 box(c,448,H-100,104,66,'#4a5560',3);for(let y=H-96;y<H-38;y+=6)line(c,452,y,548,y,'#5d6974',1.6);words(c,'WIPE YOUR FEET',500,H-66,10,'#d5dadb');
 line(c,428,220,428,390,'#e0b13399',4);words(c,'QUEUE',396,424,11,'#8b8472');
 for(const [x,y,r,q] of [[220,110,150,'#dff3ff'],[770,320,240,'#ffdc9a'],[500,300,130,'#fff3cf']]){const o=c.createRadialGradient(x,y,0,x,y,r);o.addColorStop(0,q+'38');o.addColorStop(1,q+'00');c.fillStyle=o;c.fillRect(x-r,y-r,r*2,r*2);}
 for(const f of STOP_ROOM.furniture)paint[f.kind]?.(c,f,t);
 for(const s of STOP_ROOM.walls){box(c,s.x+3,s.y+5,s.w,s.h,'#0000002c',1);box(c,s.x,s.y,s.w,s.h,'#8f8676',1);box(c,s.x,s.y,4,s.h,'#c3b9a4',0);}
 box(c,625,12,320,20,'#23282e',2);words(c,'BIG BREAKFAST £6 · BIGGER BREAKFAST £7 · TEA: MUG OR BUCKET',785,22.5,8.6,'#ffe2a4',306);
 // Two regulars who never seem to leave, and a view of the lorries.
 person(c,{x:705,y:204,a:Math.PI/2,seated:true},'#4f7f5a',.96);person(c,{x:872,y:276,a:-Math.PI/2,seated:true},'#c98f3a',.96);
 for(const y of [180,340]){box(c,W-30,y,14,116,'#3a444d',1);box(c,W-27,y+4,9,108,winter?'#a9c4d6':'#8fc3dc',0);line(c,W-24,y+20,W-20,y+70,'#ffffff90',2);}
 if(winter)for(let k=0;k<22;k++){const x=50+k*42;if(x>596&&x<608)continue;dot(c,x,34+Math.sin(k*1.4)*3,2.6,['#ff5a4a','#ffd257','#6fe08f','#6fc3ff'][(k+Math.floor(t*1.4))%4]);}
 const x=STOP_ROOM.exit.x;box(c,x-64,H-28,128,12,'#c9c1b0',1);box(c,x-54,H-24,108,7,'#a9c9d1',1);words(c,'↓',x,H-13,13,'#f3e6cc');
 drawSadLarry(c,g,person,t);person(c,g.player,'#73d3d3',1.1);return true;
}
