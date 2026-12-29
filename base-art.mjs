import {drawSheet} from './pod-cars.mjs?v=129';
import {drawFinaleRoom} from './finale-art.mjs?v=141';
import {BASE_ROOM,BOARD_SPOT,BOARD_START,BULB,SIDE_DOOR} from './base-room.mjs?v=125';
import {drawBoard,BLANK} from './plan-board.mjs?v=131';
const TAU=Math.PI*2,W=BASE_ROOM.width,H=BASE_ROOM.height,X=28,Y=28;
const box=(c,x,y,w,h,k,r=2)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const line=(c,x,y,a,b,k,w=2)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
let shell=null;
// Brick and concrete never change, so they are only ever laid once.
function room(){
 if(shell||typeof document==='undefined')return shell;const k=2;shell=document.createElement('canvas');shell.width=W*k;shell.height=H*k;const c=shell.getContext('2d');c.scale(k,k);
 box(c,0,0,W,H,'#3b2f2b',5);
 const brick=(x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#8d7d70';c.fillRect(x,y,w,h);for(let r=0,yy=y;yy<y+h;yy+=7,r++)for(let xx=x-(r%2)*9;xx<x+w;xx+=18){const q=rnd(xx*3.1+yy*7.7);box(c,xx+.7,yy+.7,16.6,5.6,['#93503f','#a35b45','#86493b','#9b614b','#7d4538'][Math.floor(q*5)],.8);}c.restore();};
 brick(8,8,W-16,28);brick(8,36,20,H-44);brick(W-28,36,20,H-44);brick(8,H-28,W-16,20);
 c.fillStyle='#aaa69d';c.fillRect(X,36,W-56,H-64);
 for(let i=0;i<620;i++){c.globalAlpha=.05+rnd(i)*.12;dot(c,X+rnd(i+.3)*(W-56),36+rnd(i+.7)*(H-64),.6+rnd(i+.9)*2.6,rnd(i+.5)>.5?'#6d6a64':'#d3cfc4');}
 for(const [x,y,r,a] of [[330,300,46,.2],[352,322,22,.16],[180,240,34,.1],[430,220,26,.14],[250,330,18,.18]]){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(42,38,34,'+a*2+')');g.addColorStop(1,'rgba(42,38,34,0)');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.7,.3,0,TAU);c.fill();}
 c.globalAlpha=1;c.strokeStyle='#7f7a72';c.lineWidth=1.2;for(const pts of [[[60,300],[96,286],[130,294],[162,276],[204,282]],[[330,120],[352,146],[348,176],[372,196]],[[420,392],[396,372],[402,352]]]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 for(const x of [X+168,X+336,X+504])line(c,x,36,x,H-28,'#8f8b82',1.4);
 c.fillStyle='#00000030';c.fillRect(X,36,W-56,9);c.fillRect(X,36,6,H-64);
 // The big roller door the cars would use, shut.
 box(c,412,H-26,196,17,'#8b949a',1);for(let i=0;i<4;i++)line(c,414,H-22+i*4,606,H-22+i*4,'#6c757c',1);
 return shell;
}
const web=(c,x,y,sx,sy,r)=>{c.save();c.translate(x,y);c.scale(sx,sy);c.strokeStyle='#f2f0e855';c.lineWidth=.8;c.beginPath();for(const a of [0,.4,.8,1.2,1.57]){c.moveTo(0,0);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}for(const q of [.35,.6,.85])for(let i=0;i<4;i++){const a=[0,.4,.8,1.2,1.57];c.moveTo(Math.cos(a[i])*r*q,Math.sin(a[i])*r*q);c.quadraticCurveTo(Math.cos(a[i]+.2)*r*q*.86,Math.sin(a[i]+.2)*r*q*.86,Math.cos(a[i+1])*r*q,Math.sin(a[i+1])*r*q);}c.stroke();c.restore();};
const paint={
 sheet(c,f){c.save();c.translate(f.x+f.w/2,f.y+f.h/2);c.scale(2,2.08);drawSheet(c,0,0,-Math.PI/2);c.restore();},
 board(){},
 mower(c,f){const {x,y}=f;c.fillStyle='#0000002e';c.beginPath();c.ellipse(x+36,y+58,38,42,0,0,TAU);c.fill();for(const [u,v] of [[4,42],[54,42],[4,78],[54,78]])box(c,x+u,y+v,9,15,'#22252b',3);box(c,x+9,y+38,48,54,'#b7352d',8);box(c,x+13,y+42,40,40,'#d2483c',7);dot(c,x+33,y+62,13,'#2d3037');dot(c,x+33,y+62,9,'#4c525c');line(c,x+33,y+62,x+42,y+56,'#c9ced2',2);line(c,x+16,y+42,x+14,y+4,'#30343c',4);line(c,x+50,y+42,x+52,y+4,'#30343c',4);line(c,x+12,y+4,x+54,y+4,'#23262c',6);box(c,x+15,y+16,36,24,'#3f7a4a',5);c.strokeStyle='#2e5c38';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x+18,y+20+i*5);c.lineTo(x+48,y+20+i*5);c.stroke();}},
 racking(c,f){const {x,y,w,h}=f;box(c,x+4,y+5,w,h,'#0000002e',2);box(c,x,y,w,h,'#7b838a',1);for(let i=0;i<4;i++){const yy=y+4+i*48;box(c,x+4,yy,w-8,42,'#b9a37e',1);line(c,x+4,yy+42,x+w-4,yy+42,'#565d64',2);}
  box(c,x+9,y+9,24,14,'#4f7fb0',2);box(c,x+11,y+27,30,14,'#c98f3a',2);dot(c,x+18,y+68,9,'#e9e4d6');dot(c,x+18,y+68,6,'#3f8f56');dot(c,x+37,y+66,7,'#e9e4d6');dot(c,x+37,y+66,4.6,'#d2483c');box(c,x+10,y+106,32,20,'#8d6a48',1);line(c,x+12,y+116,x+40,y+116,'#d9c49a',2);box(c,x+9,y+154,14,28,'#5f7f95',3);box(c,x+27,y+158,15,24,'#d8d2bf',3);dot(c,x+34,y+158,4,'#c8322a');},
 bench(c,f){const {x,y,w,h}=f;box(c,x+4,y+5,w,h,'#0000002e',2);box(c,x,y,w,h,'#6f4d2d',2);box(c,x+2,y+2,w-4,h-10,'#a5794c',2);for(let i=0;i<4;i++)line(c,x+4,y+10+i*9,x+w-5,y+10+i*9,'#8b6239',1);
  box(c,x+12,y+8,26,20,'#4a5560',2);box(c,x+17,y+12,16,6,'#8b979e',1);line(c,x+54,y+26,x+84,y+14,'#7a4a24',4);box(c,x+80,y+8,11,13,'#8b949a',1);line(c,x+102,y+12,x+122,y+28,'#c9ced2',3);dot(c,x+123,y+29,4,'#8b949a');box(c,x+134,y+9,30,22,'#c8322a',2);line(c,x+140,y+9,x+158,y+9,'#7d2019',3);for(let i=0;i<5;i++)dot(c,x+100+i*5,y+33+i%2*2,1.2,'#d5d9dc');},
 paint(c,f){const {x,y}=f;for(const [u,v,k] of [[14,16,'#5b8fb5'],[40,14,'#efe9da'],[66,17,'#a56950'],[26,34,'#6f9a63'],[54,35,'#e0b13a']]){dot(c,x+u+2,y+v+3,12,'#0000002e');dot(c,x+u,y+v,11.5,'#9aa3a9');dot(c,x+u,y+v,9,'#d5dadd');dot(c,x+u,y+v,7,k);c.fillStyle=k;c.fillRect(x+u+6,y+v+3,3,8);}line(c,x+60,y+33,x+82,y+42,'#8b6239',3);},
 boxes(c,f){const {x,y}=f;box(c,x+3,y+4,48,52,'#0000002e',2);box(c,x,y,44,34,'#b58a58',1);line(c,x+22,y,x+22,y+34,'#d9bd8c',5);box(c,x+6,y+28,46,30,'#a57a4a',1);line(c,x+29,y+28,x+29,y+58,'#d9bd8c',5);},
 bikeparts(c,f){const {x,y}=f;c.strokeStyle='#23262c';c.lineWidth=4;c.beginPath();c.arc(x+20,y+16,15,0,TAU);c.stroke();c.strokeStyle='#aab2b8';c.lineWidth=.8;c.beginPath();for(let i=0;i<8;i++){c.moveTo(x+20,y+16);c.lineTo(x+20+Math.cos(i*.785)*13,y+16+Math.sin(i*.785)*13);}c.stroke();box(c,x+44,y+6,26,20,'#4f7fb0',3);box(c,x+48,y+10,18,4,'#dff2f8',1);}
};
export function drawBaseInterior(c,g,time,person,rabbit,body){
 if(g.interior!=='base')return false;const s=g.story.two,shellArt=room();box(c,5,9,W,H,'#00000066',6);if(shellArt)c.drawImage(shellArt,0,0,W,H);
 for(const f of BASE_ROOM.furniture)paint[f.kind]?.(c,f,time);
 web(c,28,36,1,1,34);web(c,W-28,36,-1,1,30);web(c,W-28,H-28,-1,-1,26);web(c,28,H-28,1,-1,22);
 // The way out, in the west wall.
 const e=BASE_ROOM.exit;box(c,9,e.y-26,20,52,'#5d4330',1);box(c,12,e.y-23,13,46,'#7d5c40',1);dot(c,22,e.y+15,2,'#e0c176');box(c,30,e.y-20,22,40,'#4a4d50',2);for(let i=0;i<6;i++)line(c,33+i*3.4,e.y-17,33+i*3.4,e.y+17,'#606468',1);
 const at=s?.boardAt||BOARD_SPOT;drawBoard(c,at.x,at.y,BOARD_SPOT.w,s?.board||BLANK,at.lean||0);
 drawFinaleRoom(c,g,person,body,time);if(g.pookie.following||g.pookie.posed)rabbit(c,g.pookie);person(c,g.player,'#73d3d3',1.1);
 // One bulb, and whatever it can reach.
 const lit=s?s.bulb:1,swing=Math.sin(time*1.1)*2.4,x=BULB.x+swing,y=BULB.y-60;
 c.save();c.globalCompositeOperation='multiply';const q=c.createRadialGradient(x+20,y+58,10,x+20,y+58,470),v=(a,b,n)=>'rgb('+a.map((k,i)=>Math.round(k+(b[i]-k)*n)).join(',')+')',dark=[7,8,14];
 q.addColorStop(0,v(dark,[255,246,222],lit));q.addColorStop(.42,v(dark,[232,205,164],lit));q.addColorStop(.78,v(dark,[126,106,96],lit));q.addColorStop(1,v(dark,[62,54,62],lit));c.fillStyle=q;c.fillRect(-4,-4,W+8,H+12);c.restore();
 // A sliver of daylight under the door, for when it is out.
 const day=c.createRadialGradient(34,e.y,2,34,e.y,74);day.addColorStop(0,'rgba(190,214,236,'+(.34-.2*lit)+')');day.addColorStop(1,'rgba(190,214,236,0)');c.fillStyle=day;c.beginPath();c.rect(28,e.y-80,90,160);c.fill();
 line(c,280+swing*.2,8,x,y-9,'#17181b',1.6);box(c,x-3.4,y-12,6.8,8,'#2b2e34',1.5);dot(c,x,y,6,lit>.05?'#fff6d6':'#6d6a63');
 if(lit>.02){c.save();c.globalCompositeOperation='lighter';const h=c.createRadialGradient(x,y,1,x,y,62);h.addColorStop(0,'rgba(255,232,170,'+.75*lit+')');h.addColorStop(.25,'rgba(255,205,120,'+.26*lit+')');h.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=h;c.fillRect(x-62,y-62,124,124);c.restore();
  for(let i=0;i<9;i++){const u=(time*.03+i*.113)%1;c.globalAlpha=.35*lit*Math.sin(u*Math.PI);dot(c,x-60+i*15+Math.sin(time*.4+i)*9,y+10+u*90,.9,'#fff3d0');}c.globalAlpha=1;}
 return true;
}
// Outside: a door, a step and a drainpipe. Nothing to see here.
export function drawSideDoor(c){
 const x=3090,y=SIDE_DOOR.y;box(c,x-17,y-15,15,30,'#8f887b',1);box(c,x-15,y-13,11,26,'#a9a294',1);box(c,x-4,y-17,6,34,'#4b3a2c',1);box(c,x-3,y-15,4,30,'#6d4f37',1);dot(c,x-3.4,y+9,1.4,'#dfc27a');
}
export {BOARD_START};
