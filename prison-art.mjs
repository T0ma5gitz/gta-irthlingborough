import {EAST_SIGNS,BROKEN,paintProp} from './east-props.mjs?v=148';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {winter} from './season.mjs?v=112';
import {BLACKOUT} from './blackout.mjs?v=127';
import {drawGateWreck} from './finale-art.mjs?v=151';
import {PRISON,BLOCK,PRISON_DOOR,YARD_DOOR,PRISON_BUILDINGS,TOWERS,SWEEPS,sweepAt,CAGE,HELIPAD,PRISON_FLOODS,VANS,CRATES,OLD_VAN,CARTS,BENCHES,WEIGHTS,TUNNEL,PRISON_WALLS,CAGE_FENCES,PRISON_INTERCOM,VISITOR_BAYS} from './prison-plan.mjs?v=118';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,slabs,tarmac,hatch,block,bricks,pane,fan,fence,car,flood,signBoard} from './east-kit.mjs?v=139';
import {standing} from './power-art.mjs?v=148';
const TAU=Math.PI*2,G=PRISON.gate,stone='#c9bda6';
export function crest(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);shape(c,[[-15,-14],[15,-14],[15,4],[0,19],[-15,4]],'#d9b45c');shape(c,[[-12,-11],[12,-11],[12,3],[0,15],[-12,3]],'#27405c');line(c,-7,-6,7,8,'#e8dfc6',3);line(c,7,-6,-7,8,'#e8dfc6',3);dot(c,-7,-6,3.2,'#e8dfc6');dot(c,7,-6,3.2,'#e8dfc6');box(c,-10,-23,20,8,'#d9b45c',1);for(const u of [-8,0,8])dot(c,u,-24,2.4,'#f0d27e');c.restore();}
export function drawPrisonGround(c,a){
 if(!seen(PRISON,a,60))return;
 tarmac(c,{x:G.x-64,y:5822,w:128,h:112,r:0},a);
 slabs(c,{x:8832,y:5932,w:1416,h:976},a,{base:'#a29f97',joint:'#89877f',seed:9});
 // The forecourt and drive, big enough to slide a car across.
 tarmac(c,{x:9420,y:5932,w:372,h:560,r:12},a,'#676d76');tarmac(c,{x:9200,y:6462,w:592,h:148,r:22},a,'#676d76');
 c.save();c.setLineDash([20,18]);line(c,G.x,5960,G.x,6460,'#f3e9c999',3);c.setLineDash([]);c.restore();
 hatch(c,G.x-72,5958,144,44,'#e0b545bb',22,5);hatch(c,9438,6162,64,226,'#e7e2d088',26,3);words(c,'SLOW',G.x-34,6400,20,'#f3e9c988');
 // Visitor parking, by the front door.
 // The same tarmac as the drive, with paint that has seen a few winters.
 for(const [i,b] of VISITOR_BAYS.entries()){c.strokeStyle='#e9e4d2a8';c.lineWidth=2.6;c.beginPath();c.moveTo(b.x+b.w,b.y+4);c.lineTo(b.x,b.y+4);c.lineTo(b.x,b.y+b.h+4);c.lineTo(b.x+b.w,b.y+b.h+4);c.stroke();words(c,'VISITOR',b.x+b.w/2+4,b.y+b.h/2+5,13,'#e9e4d296');for(let k=0;k<9;k++){const n=hash(k+i*31,77);c.fillStyle='#676d76';c.fillRect(b.x+(k%2?n%b.w:-2),b.y+(k%2?2:n%b.h),4+n%5,4);}oval(c,b.x+b.w*.68,b.y+b.h/2+6,9,6,'#3f465238',i);}
 // Red "do not cross" line round the foot of the wall.
 c.strokeStyle='#b9443a88';c.lineWidth=4;c.strokeRect(8862,5964,1356,914);
 // Path worn by years of walking in circles.
 c.globalAlpha=.3;c.strokeStyle='#7d786c';c.lineWidth=26;c.beginPath();c.ellipse(9300,6690,300,120,0,0,TAU);c.stroke();c.globalAlpha=1;
 const p=CAGE;tarmac(c,{...p,r:2},a,'#5f7f78');c.strokeStyle='#eef0e4cc';c.lineWidth=3;c.strokeRect(p.x+28,p.y+44,p.w-56,p.h-72);line(c,p.x+p.w/2,p.y+44,p.x+p.w/2,p.y+p.h-28,'#eef0e4cc',3);c.beginPath();c.arc(p.x+p.w/2,p.y+180,40,0,TAU);for(const s of [0,1]){const u=p.x+(s?p.w-28:28);c.moveTo(u,p.y+110);c.arc(u,p.y+180,70,-Math.PI/2,Math.PI/2,!!s);}c.stroke();
 const h=HELIPAD;dot(c,h.x,h.y,h.r+6,'#8a8880');dot(c,h.x,h.y,h.r,'#5b636c');c.strokeStyle='#f0c33a';c.lineWidth=5;c.beginPath();c.arc(h.x,h.y,h.r-14,0,TAU);c.stroke();c.strokeStyle='#f4f1e6';c.lineWidth=4;c.beginPath();c.arc(h.x,h.y,78,0,TAU);c.stroke();for(const u of [-26,26])box(c,h.x+u-7,h.y-40,14,80,'#f4f1e6',1);box(c,h.x-26,h.y-7,52,14,'#f4f1e6',0);for(let i=0;i<16;i++)dot(c,h.x+Math.cos(i*TAU/16)*(h.r-3),h.y+Math.sin(i*TAU/16)*(h.r-3),3,i%2?'#ffd257':'#7fe08f');
 // Somebody has been digging here before.
 const t=TUNNEL;oval(c,t.x+2,t.y+3,34,24,'#6f6a60');oval(c,t.x,t.y,30,20,'#c9c7bf');oval(c,t.x-4,t.y-3,22,12,'#d8d6ce');for(let i=0;i<14;i++){const n=hash(i,12);box(c,t.x-46+n%92,t.y-30+(n>>>8)%62,5+n%5,4+n%3,'#8b7a62',2);}
}
function facade(c){
 const b=BLOCK,{x,y,w,h,front}=b,wall=y+h-front,d=PRISON_DOOR;block(c,{...b,roof:'flat'});
 for(const v of [6056,6184]){box(c,8934,v+5,432,44,'#343d45',2);box(c,8930,v,432,42,'#7d8890',2);for(let u=8938;u<9334;u+=34)pane(c,u,v+7,25,26,2,'#a4c2ca');}
 fan(c,8916,6120,14);fan(c,9376,6120,14);box(c,9133,6117,92,54,'#343d45',2);box(c,9130,6112,92,52,'#8a9299',2);for(let k=0;k<6;k++)line(c,9138,6120+k*7,9214,6120+k*7,'#5e676e',2);
 bricks(c,x,wall,w,front);for(const v of [wall+4,wall+54,wall+98])box(c,x,v,w,5,stone,0);box(c,x,y+h-10,w,10,'#a3947f',0);
 // Battlements along the parapet.
 for(let u=x;u<x+w-8;u+=26)box(c,u,wall-11,15,13,stone,1);
 for(const p of b.panes||PRISON_BUILDINGS[0].panes){box(c,p.x-4,p.y-5,p.w+8,p.h+9,stone,1);box(c,p.x,p.y,p.w,p.h,'#2b343d',0);box(c,p.x,p.y,p.w,5,'#55707b',0);for(let u=p.x+4;u<p.x+p.w;u+=6)line(c,u,p.y,u,p.y+p.h,'#aab4ba',1.8);}
 // Twin-towered entrance with the crest and a clock that has stopped.
 box(c,d.x-58,wall-26,116,front+26,'#7a594d',1);bricks(c,d.x-58,wall-26,116,front+26);
 for(const s of [-1,1]){const u=d.x+s*66;box(c,u-18+4,wall-44+6,36,front+40,'#00000030',2);const g=c.createLinearGradient(u-18,0,u+18,0);g.addColorStop(0,'#6b4d43');g.addColorStop(.35,'#a37d6c');g.addColorStop(1,'#61453c');box(c,u-18,wall-44,36,front+44,g,2);for(const v of [wall-46,wall+30,y+h-10])box(c,u-20,v,40,7,stone,1);for(let k=0;k<3;k++)box(c,u-20+k*15,wall-57,10,12,stone,1);box(c,u-3,wall-20,6,28,'#20272e',2);box(c,u-3,wall+58,6,28,'#20272e',2);}
 crest(c,d.x,wall+2,1.05);dot(c,d.x,wall+38,14,stone);dot(c,d.x,wall+38,11.5,'#f3efe2');line(c,d.x,wall+38,d.x+6,wall+34,ink,2);line(c,d.x,wall+38,d.x-1,wall+29,ink,1.6);
 c.fillStyle=stone;c.beginPath();c.roundRect(d.x-40,d.y-82,80,82,[40,40,0,0]);c.fill();c.fillStyle='#2f3942';c.beginPath();c.roundRect(d.x-33,d.y-75,66,75,[33,33,0,0]);c.fill();for(const s of [-1,1]){box(c,d.x+(s<0?-31:1),d.y-52,30,52,'#46606f',1);for(let v=d.y-44;v<d.y;v+=11)for(const u of [6,24])dot(c,d.x+(s<0?-31:1)+u,v,1.6,'#a8b6bd');}line(c,d.x-31,d.y-54,d.x+31,d.y-54,'#c9d2d5',2);
 box(c,d.x-52,d.y-2,104,8,'#c9c1b0',1);box(c,d.x-60,d.y+5,120,8,'#b3ab9b',1);
 // Laundry doors, where the long corridor ends.
 const q=YARD_DOOR;box(c,q.x-38,q.y-58,76,58,'#2b343c',1);for(const s of [-1,1]){box(c,q.x+(s<0?-34:2),q.y-54,32,54,'#8b979e',1);box(c,q.x+(s<0?-27:9),q.y-46,18,13,'#a7c6cc',1);box(c,q.x+(s<0?-34:2),q.y-15,32,15,'#6b777f',0);}box(c,q.x-32,q.y-74,64,14,'#f0ede2',1);words(c,'LAUNDRY',q.x,q.y-67,10,'#27405c',56);dot(c,q.x,q.y-80,4,'#ff6b4a');
}
const ink='#20262c';
export function drawPrisonStructures(c,a){
 if(!seen(PRISON,a,60))return;facade(c);
 const [,l,p]=PRISON_BUILDINGS;block(c,l);for(const q of l.panes)pane(c,q.x,q.y,q.w,q.h,q.n);box(c,l.x+66,l.y+70,20,32,'#48545e',1);
 block(c,p);for(let k=0;k<5;k++)box(c,p.x+12,p.y+64+k*5,58,3,'#59636b',0);box(c,p.x+92,p.y+62,36,31,'#c7a233',1);shape(c,[[p.x+110,p.y+66],[p.x+101,p.y+80],[p.x+109,p.y+80],[p.x+106,p.y+90],[p.x+119,p.y+75],[p.x+111,p.y+75]],ink);
 for(const b of BENCHES)if(!BROKEN.has(b))yardBench(c,b);
 const w=WEIGHTS;box(c,w.x,w.y,w.w,w.h,'#3c4650',3);box(c,w.x+14,w.y+16,38,14,'#b8443a',3);line(c,w.x+4,w.y+20,w.x+62,w.y+20,'#c9d2d5',3);for(const u of [8,14,52,58])box(c,w.x+u-2.5,w.y+8,5,24,'#171b20',1);
 for(const v of VANS){car(c,v.x,v.y,v.a,'#eef0ee','van');c.save();c.translate(v.x,v.y);c.rotate(v.a);for(let k=0;k<4;k++)box(c,-37+k*11,-12,7,5,'#2b343d',1);box(c,-38,8,48,5,'#27405c',0);words(c,'HMP',-14,1,11,'#27405c');c.restore();}
 {const v=OLD_VAN;car(c,v.x,v.y,v.a,'#8c9aa3','van');c.save();c.translate(v.x,v.y);c.rotate(v.a);oval(c,-14,-4,22,10,'#8a5a3c55');c.restore();}
 for(const k of CRATES.filter(k=>!k.top).concat(CRATES.filter(k=>k.top)))if(!BROKEN.has(k))crate(c,k);
 for(const k of CARTS)if(!BROKEN.has(k))laundryCart(c,k.x,k.y);
 const t=TUNNEL;box(c,t.x+36,t.y-30,4,34,'#6d5a42',1);box(c,t.x+12,t.y-46,52,22,'#f3efe2',2);words(c,'NO DIGGING',t.x+38,t.y-35,8.5,'#b3241f',48);
}
export function laundryCart(c,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);box(c,-19,-9,42,28,'#1b242a40',3);for(const u of [-15,15])for(const v of [-12,12])dot(c,u,v+2,3.4,'#23272c');box(c,-21,-14,42,28,'#5b7f95',3);box(c,-18,-11,36,21,'#3f5c70',2);for(const [u,v,r,q] of [[-9,-3,8,'#f3f1ea'],[3,1,9,'#dfe4e4'],[11,-4,7,'#f8f6ef'],[-4,4,6,'#c9d2d6']])oval(c,u,v,r,r*.72,q,u);line(c,-6,-6,2,-2,'#30363d',2);line(c,-6,-2,2,2,'#30363d',2);c.restore();}
export function helicopter(c,x,y,a,time,on=0){
 c.save();c.translate(x,y);c.rotate(a);oval(c,6,10,52,22,'#1b242a3a');for(const s of [-1,1]){line(c,-30,s*20,34,s*20,'#2b343c',4);for(const u of [-12,18])line(c,u,s*8,u,s*20,'#59656e',3);}
 shape(c,[[-20,-7],[-92,-3],[-92,3],[-20,7]],'#27405c');shape(c,[[-84,-2],[-102,-17],[-96,-17],[-80,0],[-96,17],[-102,17]],'#1d3147');const g=c.createLinearGradient(0,-22,0,22);g.addColorStop(0,'#3a5a7c');g.addColorStop(.5,'#27405c');g.addColorStop(1,'#1a2c40');c.fillStyle=g;c.beginPath();c.ellipse(6,0,44,21,0,0,TAU);c.fill();c.fillStyle='#a9c8d1';c.beginPath();c.ellipse(28,0,20,16,0,-1.35,1.35);c.fill();line(c,30,-14,30,14,'#27405c',3);box(c,-24,-14,30,28,'#e0b133',2);words(c,'HMP',-9,0,11,ink);
 dot(c,2,0,7,'#8b979f');c.rotate(on?time*22:.6);for(let i=0;i<4;i++){c.rotate(Math.PI/2);box(c,0,-3,84,6,'#2b343ce0',2);line(c,72,-3,72,3,'#e0b133',4);}dot(c,0,0,4,'#c9d2d5');c.restore();
}
export function drawPrisonActors(c,g,a,time){if(about(HELIPAD,a,120))helicopter(c,HELIPAD.x,HELIPAD.y,-2.4,time);}
// ---- Standing up: towers, gates, wire -------------------------------------------------
function tower(c,t){
 const {x,y,h}=t,top=y-h;oval(c,x+3,y+3,30,18,'#1b242a50');for(const [u,v] of [[-22,-8],[22,-8]])line(c,x+u,y+v,x+u*.7,top+36,'#4a545c',6);
 for(let k=0;k<4;k++){const v=y-6-k*30,q=1-k*.075;line(c,x-22*q,v,x+22*q,v-28,'#5d686f',3);line(c,x+22*q,v,x-22*q,v-28,'#5d686f',3);line(c,x-22*q,v-28,x+22*q,v-28,'#6d7880',3);}
 for(const s of [-1,1]){line(c,x+s*24,y,x+s*18,top+34,'#808c94',7);line(c,x+s*24-2,y,x+s*18-2,top+34,'#b4bec3',2);}
 // Ladder up the middle, then the cabin with its balcony.
 line(c,x-5,y,x-5,top+30,'#39424a',2);line(c,x+5,y,x+5,top+30,'#39424a',2);for(let v=y-4;v>top+34;v-=7)line(c,x-5,v,x+5,v,'#39424a',1.6);
 box(c,x-37,top+24,74,14,'#4a545c',2);box(c,x-37,top+22,74,5,'#a7b1b6',1);box(c,x-29,top-20,58,46,'#7a8389',2);box(c,x-26,top-15,52,22,'#1f2930',1);for(let k=0;k<4;k++)box(c,x-25+k*13,top-14,11.4,20,'#a9c8d1',0);for(let k=0;k<4;k++)shape(c,[[x-25+k*13,top+2],[x-17+k*13,top-14],[x-14+k*13,top-14],[x-25+k*13,top+6]],'#ffffff50');
 dot(c,x-4,top-2,4,'#d5b28a');box(c,x-10,top+1,12,6,'#34465a',2);box(c,x-9,top-8,10,4,'#1d2631',1);for(let u=x-36;u<=x+37;u+=9)line(c,u,top+10,u,top+24,'#9aa5ab',1.6);line(c,x-37,top+10,x+37,top+10,'#b7c1c6',2.4);
 shape(c,[[x-38,top-18],[x-24,top-38],[x+24,top-38],[x+38,top-18]],'#343d45');shape(c,[[x-34,top-20],[x-22,top-36],[x+22,top-36],[x+34,top-20]],'#59646c');line(c,x,top-38,x,top-58,'#8b979f',2);
}
export const lampAt=t=>({x:t.x,y:t.y-t.h-26});
function gates(c,open){
 const {x,y,half}=G,h=78;
 // Two steel leaves on rollers, sliding into the turrets.
 for(const s of [-1,1]){c.save();c.beginPath();c.rect(s<0?x-half-6:x,y-h-10,half+6,h+22);c.clip();c.translate(s*open*half,0);const u=s<0?x-half:x;box(c,u,y-h,half,h+4,'#2f3a43',1);box(c,u+3,y-h+3,half-6,h-4,'#5a6a75',1);for(let k=0;k<4;k++){box(c,u+8+k*17,y-h+8,12,h-16,'#6d7e89',1);box(c,u+8+k*17,y-h+8,3,h-16,'#91a1aa',0);}for(const v of [y-h+18,y-h/2,y-14]){box(c,u,v,half,6,'#3b4750',0);for(let k=0;k<5;k++)dot(c,u+8+k*16,v+3,1.8,'#b4c0c6');}hatch(c,u,y-5,half,9,'#e0b133',14,5);c.restore();}
 line(c,x-half,y+5,x+half,y+5,'#59626a',3);
}
function turrets(c,open,time=0){
 const {x,y,half}=G;for(const s of [-1,1]){const u=x+s*(half+20);box(c,u-22+6,y-20,46,52,'#1b242a44',2);const g=c.createLinearGradient(u-23,0,u+23,0);g.addColorStop(0,'#6b4d43');g.addColorStop(.35,'#a37d6c');g.addColorStop(1,'#61453c');box(c,u-23,y-124,46,156,g,2);bricks(c,u-23,y-124,46,156,'#0000001a');for(const v of [y-128,y-70,y+24])box(c,u-26,v,52,8,stone,1);for(let k=0;k<3;k++)box(c,u-26+k*20,y-142,12,15,stone,1);box(c,u-4,y-108,8,30,'#1f262d',3);box(c,u-4,y-52,8,30,'#1f262d',3);const lit=open>.02&&open<.98;dot(c,u,y-10,6,'#4c1512');dot(c,u,y-11,4.4,lit?'#ffb52e':open>.5?'#69e07f':'#ff4a35');
  if(lit){const a=time*5.2*s;c.save();c.globalCompositeOperation='lighter';c.translate(u,y-136);for(const q of [0,Math.PI]){c.save();c.rotate(a+q);const b=c.createLinearGradient(0,0,150,0);b.addColorStop(0,'rgba(255,176,46,.5)');b.addColorStop(1,'rgba(255,150,30,0)');c.fillStyle=b;c.beginPath();c.moveTo(0,0);c.lineTo(150,-34);c.lineTo(150,34);c.fill();c.restore();}c.restore();}
  box(c,u-7,y-148,14,12,lit?'#ffb52e':'#8a5a20',4);box(c,u-9,y-138,18,4,'#30383f',1);}
 if(open>.02&&open<.98)for(let i=0;i<34;i++){const q=(time*.9+hash(i,3)%97/97)%1,u=x-half+hash(i,7)%(half*2);c.globalAlpha=(1-q)*.9;dot(c,u+Math.sin(i+time*3)*3,y-80+q*q*84,1.2+hash(i,5)%3*.7,'#fff');}c.globalAlpha=1;
 box(c,x-half-2,y-116,half*2+4,34,'#27323b',2);box(c,x-half+2,y-112,half*2-4,26,'#f0ede2',1);words(c,'HMP NENE VIEW',x,y-98,16,'#27405c',half*2-16);
}
export function drawPrisonForeground(c,g,a,time){
 if(!seen({x:PRISON.x-40,y:PRISON.y-260,w:PRISON.w+80,h:PRISON.h+300},a,40))return;
 const t=c.still?0:time,open=g.east?.gates.prison||0,cap=winter?g.clock.light.wet:0,night=BLACKOUT.on?g.story?.two?.finale:null;
 for(const s of PRISON_WALLS.slice(0,2))fence(c,s,'wall',a);
 if(about(G,a,140,170,140,40)){if(g.story?.two?.finale?.smashed)drawGateWreck(c,G,g.story.two.finale.wreck);else gates(c,open);turrets(c,open,t);}
 {const k=g.east?.lodge||0,x=PRISON_BUILDINGS[1].x+66,y=PRISON_BUILDINGS[1].y+70;if(k>0){box(c,x,y,20,32,'#10151a',1);box(c,x+2,y+3,16,29,'#2a2f33',0);const w=20*(1-.72*k);box(c,x+20-w,y-1*k,w,32+4*k,'#5b6973',1);box(c,x+20-w,y-1*k,2,32+4*k,'#36414a',0);}}
 for(const s of CAGE_FENCES)fence(c,s,'high',a);
 if(seen(CAGE,a,60)){const p=CAGE;c.strokeStyle='#c4cfd366';c.lineWidth=1;c.beginPath();for(let u=p.x+22;u<p.x+p.w;u+=22){c.moveTo(u,p.y-24);c.lineTo(u,p.y+p.h-24);}for(let v=p.y;v<p.y+p.h;v+=22){c.moveTo(p.x,v-24);c.lineTo(p.x+p.w,v-24);}c.stroke();for(let k=1;k<3;k++){line(c,p.x+p.w*k/3,p.y-24,p.x+p.w*k/3,p.y+p.h-24,'#7f8c92',3);}line(c,p.x,p.y+p.h/2-24,p.x+p.w,p.y+p.h/2-24,'#7f8c92',3);
  for(const s of [-1,1]){const u=p.x+p.w/2+s*(p.w/2-22);line(c,u,p.y+182,u,p.y+122,'#59656e',4);box(c,u-(s<0?1:5),p.y+106,6,32,'#f0ede2',1);c.strokeStyle='#e8622a';c.lineWidth=2.6;c.beginPath();c.ellipse(u-s*12,p.y+128,9,5,0,0,TAU);c.stroke();}}
 // Razor wire on the roofline.
 const b=BLOCK;if(seen(b,a,30)){c.strokeStyle='#68737a';c.lineWidth=1.3;c.beginPath();for(let u=b.x+6;u<b.x+b.w;u+=9){c.moveTo(u+5,b.y+2);c.arc(u,b.y+2,5,0,TAU);}c.stroke();line(c,b.x+30,b.y+26,b.x+30,b.y-64,'#a8b4ba',2.6);const s=Math.sin(t*2);shape(c,[[b.x+31,b.y-62],[b.x+60,b.y-59+s*2],[b.x+88,b.y-61-s*2],[b.x+88,b.y-39-s*2],[b.x+60,b.y-37+s*2],[b.x+31,b.y-40]],'#27405c');crest(c,b.x+58,b.y-49,.5);}
 for(const f of PRISON_FLOODS)if(about(f,a,60,150,60,20))sceneryLayer(c,g.scenery,f,k=>flood(k,f));
 for(const s of PRISON_WALLS.slice(2))fence(c,s,'wall',a);
 for(const q of TOWERS){if(!about(q,a,60,260,60,40))continue;const k=standing(c,g,'watch'+q.i,q.x-46,q.y-q.h-62,92,q.h+88,q.y-6,p=>tower(p,q));if(cap>.05){c.globalAlpha=cap*k;shape(c,[[q.x-34,q.y-q.h-21],[q.x-22,q.y-q.h-38],[q.x+22,q.y-q.h-38],[q.x+34,q.y-q.h-21]],'#fafcfd');c.globalAlpha=1;}
  const w=SWEEPS.find(s=>s.t===q.i),l=lampAt(q),p=night?night.beams().find(b=>b.t===q.i)||{x:q.x,y:q.y+200}:w?sweepAt(w,t):{x:q.x,y:q.y+200},n=Math.atan2(p.y-l.y,p.x-l.x);c.save();c.globalAlpha=k;c.translate(l.x,l.y+48);box(c,-3,-6,6,14,'#4a545c',1);c.rotate(n);box(c,-10,-8,18,16,'#2b343c',4);box(c,6,-8,4,16,'#fff7dc',1);c.restore();
  if(Math.sin(t*2.2+q.i)>0)dot(c,q.x,q.y-q.h-58,3,'#ff4a35');}
 // Beams, only once it is dark enough to need them.
 const dark=night?0:g.clock.light.dark;if(dark>.25)for(const s of SWEEPS){const q=TOWERS[s.t],l=lampAt(q),p=sweepAt(s,t);l.y+=48;const n=Math.atan2(p.y-l.y,p.x-l.x),d=Math.hypot(p.x-l.x,p.y-l.y),v=46;c.save();c.globalCompositeOperation='screen';const z=c.createLinearGradient(l.x,l.y,p.x,p.y);z.addColorStop(0,`rgba(225,238,255,${.42*dark})`);z.addColorStop(1,`rgba(205,225,255,${.05*dark})`);const nx=-Math.sin(n),ny=Math.cos(n);shape(c,[[l.x+nx*5,l.y+ny*5],[p.x+nx*v,p.y+ny*v*.8],[p.x-nx*v,p.y-ny*v*.8],[l.x-nx*5,l.y-ny*5]],z);c.translate(p.x,p.y);c.scale(1,.74);const o=c.createRadialGradient(0,0,8,0,0,74);o.addColorStop(0,`rgba(240,246,255,${.4*dark})`);o.addColorStop(.62,`rgba(228,239,255,${.26*dark})`);o.addColorStop(1,'rgba(215,230,255,0)');dot(c,0,0,74,o);c.restore();}
 const i=PRISON_INTERCOM;if(about(i,a,60)){box(c,i.x-3,i.y-34,6,36,'#626e76',1);box(c,i.x-10,i.y-52,20,27,'#3a454e',3);box(c,i.x-7,i.y-48,14,8,'#a9d1c5',1);for(const v of [0,4,8])line(c,i.x-5,i.y-37+v,i.x+5,i.y-37+v,'#87949b',1.4);}
 for(const b of VISITOR_BAYS){const x=b.x-9,y=b.y+b.h/2+9;if(!seen({x:x-30,y:y-40,w:60,h:50},a))continue;sceneryLayer(c,g.scenery,b,c=>{oval(c,x+3,y+2,7,3,'#1f2a3138');box(c,x-1.6,y-24,3.2,26,'#77828a',1);box(c,x-19,y-37,38,16,'#d9d4c4',2);box(c,x-17.5,y-35.5,35,13,'#27405c',1.5);words(c,'VISITORS',x,y-28.8,7.2,'#fff6e2',32);});}
 if(seen({x:9700,y:5740,w:290,h:120},a,20))sceneryLayer(c,g.scenery,EAST_SIGNS.prison,c=>signBoard(c,9738,5772,214,'HMP NENE VIEW','VISITORS PLEASE USE THE INTERCOM',{face:'#27405c',h:58,size:22}));
}
export function prisonShadow(c,l,a){
 if(!seen(PRISON,a,200))return;c.save();c.fillStyle='#163342';c.globalAlpha=l.sun*(.22-.07*l.soft);c.beginPath();
 for(const t of TOWERS){const h=t.h*.8,dx=l.x*h,dy=l.y*h,n=Math.hypot(dx,dy)||1,ux=-dy/n,uy=dx/n;c.moveTo(t.x+ux*20,t.y+uy*20);c.lineTo(t.x+dx+ux*17,t.y+dy+uy*17);c.lineTo(t.x+dx-ux*17,t.y+dy-uy*17);c.lineTo(t.x-ux*20,t.y-uy*20);c.closePath();const q=1.24;c.moveTo(t.x+dx*q+36,t.y+dy*q);c.ellipse(t.x+dx*q,t.y+dy*q,36,28,0,0,TAU);}
 c.fill();c.restore();
}
export function prisonLights(n,g,a,time){
 if(!seen(PRISON,a,420))return;const ice='#d7e6ff',warm='#ffc783',d=PRISON_DOOR;
 for(const p of PRISON_FLOODS)if(g.scenery.lit(p)){n.point(p.x,p.y-108,215,ice,.72);n.glow(p.x,p.y-115,34,ice,.5);}
 for(const s of SWEEPS){const p=sweepAt(s,time),l=lampAt(TOWERS[s.t]);n.point(p.x,p.y,130,'#f0f6ff',.85);n.glow(l.x,l.y+48,46,'#f0f6ff',.75);}
 for(const t of TOWERS){n.glow(t.x,t.y-t.h-4,42,warm,.45,26);if(Math.sin(time*2.2+t.i)>0)n.glow(t.x,t.y-t.h-58,26,'#ff3b28',.6);}
 n.point(d.x,d.y+20,175,warm,.95);n.glow(d.x,d.y-100,110,warm,.32,80);n.point(YARD_DOOR.x,YARD_DOOR.y+20,95,'#ff8a5c',.6);n.point(G.x,G.y+10,200,ice,.8);n.glow(G.x,G.y-98,100,'#fff0cf',.35,24);
 for(const p of PRISON_BUILDINGS[0].panes)if(hash(p.x,p.y)%5)n.glow(p.x+11,p.y+11,24,warm,.26);
 for(let i=0;i<16;i++)if((i+Math.floor(time*3))%4===0)n.glow(HELIPAD.x+Math.cos(i*TAU/16)*129,HELIPAD.y+Math.sin(i*TAU/16)*129,14,'#8dffb0',.6);n.point(HELIPAD.x,HELIPAD.y,190,ice,.5);n.point(CAGE.x+CAGE.w/2,CAGE.y+CAGE.h/2,260,ice,.7);
}
export function prisonBare(c,a){if(!seen(PRISON,a,40))return;c.save();
 // Visitors' wheels have pressed a way in and out of each space; the rest stays white.
 for(const b of VISITOR_BAYS)for(const s of [-1,1]){const x=b.x+20,l=c.createLinearGradient(x,0,x+230,0);for(const [at,k] of [[0,0],[.12,.2],[.6,.17],[1,0]])l.addColorStop(at,`rgba(0,0,0,${k})`);c.fillStyle=l;for(const w of [10,6])c.fillRect(x,b.y+b.h/2+4+s*13-w/2,230,w);}c.fillStyle='#000';
 c.globalAlpha=.94;c.beginPath();c.arc(HELIPAD.x,HELIPAD.y,HELIPAD.r+4,0,TAU);c.fill();c.globalAlpha=1;c.fillRect(TUNNEL.x+10,TUNNEL.y-48,56,52);c.restore();}
export function prisonSnow(c,a){if(!seen(PRISON,a,40))return;const v=OLD_VAN;c.save();c.translate(v.x,v.y);c.rotate(v.a);c.globalAlpha=.95;box(c,-42,-18,84,36,'#f4f8fb',9);c.globalAlpha=1;c.restore();}

function yardBench(c,b){box(c,b.x+3,b.y+5,b.w,b.h,'#0000002c',2);box(c,b.x,b.y,b.w,b.h,'#8a6a49',2);for(let k=1;k<3;k++)line(c,b.x,b.y+k*6,b.x+b.w,b.y+k*6,'#67492f',1.2);}
function crate(c,k){const x=k.x-20,y=k.y-20-(k.top?10:0);box(c,x+5,y+8,40,40,'#1b242a40',1);box(c,x,y-12,40,52,'#7b5a38',1);box(c,x+1,y-11,38,34,'#b08a5a',1);for(let i=1;i<4;i++)line(c,x+i*10,y-11,x+i*10,y+23,'#8a6840',1.4);box(c,x,y+24,40,16,'#94703f',0);line(c,x+2,y+25,x+38,y+39,'#6d4f2c',2.4);line(c,x+2,y+32,x+38,y+32,'#6d4f2c',1.4);}
paintProp(BENCHES,yardBench);paintProp(CRATES,crate);paintProp(CARTS,(c,k)=>laundryCart(c,k.x,k.y));
