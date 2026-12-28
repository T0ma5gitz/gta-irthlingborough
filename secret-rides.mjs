import {RIDER} from './brother-look.mjs?v=114';
import {KART_HIDE} from './borough-layout.mjs?v=112';
const box=(c,x,y,w,h,color,r=2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
function bush(c,x,y,r){dot(c,x-7,y,r*.8,'#51766c');dot(c,x+8,y-2,r*.8,'#6e9a7e');dot(c,x,y-10,r*.8,'#93af88');}
export function drawKartGround(c){
 const s=KART_HIDE;box(c,s.x-16,s.y-16,s.w+32,s.h+49,'#8d9c85',14);box(c,s.x+6,s.y+10,s.w-12,s.h+26,'#b7ad95');
 for(const [x,y,r] of [[s.x-22,s.y+24,25],[s.x+s.w+27,s.y+49,24],[s.x-18,s.y+117,20],[s.x+s.w+21,s.y+130,22],[s.x+43,s.y-24,29],[s.x+116,s.y-20,25]])bush(c,x,y,r);
}
export function drawKartCanopy(c,occupied=false){
 const s=KART_HIDE;c.save();c.globalAlpha=occupied?.24:1;box(c,s.x+8,s.y+9,s.w+6,s.h+7,'#26384748',3);box(c,s.x,s.y,s.w,s.h,'#5e7475',3);
 for(let x=s.x+7;x<s.x+s.w;x+=13)box(c,x,s.y+4,3,s.h-8,'#91a6a06b',1);box(c,s.x,s.y+s.h-7,s.w,7,'#344c5a');box(c,s.x+s.w/2-3,s.y,6,s.h,'#b8c1ac');c.restore();
 for(const x of [s.x+4,s.x+s.w-9])box(c,x,s.y+s.h-7,6,18,'#415a62');
}
export function drawKart(c,car,rider=false,pookie=false){
 c.save();c.translate(car.x,car.y);c.rotate(car.a);const body=car.livery==='ghost'?'#b1e9ef':car.tint||'#dc6863';
 box(c,-29+4,-21+6,62,45,'#2135443f',8);
 for(const x of [-19,19])for(const y of [-20,13]){box(c,x-7,y,14,8,'#283441',2);box(c,x-3,y+1,6,6,'#758b8f',1);}
 c.strokeStyle='#b9b7a2';c.lineWidth=3;c.beginPath();c.roundRect(-28,-17,58,34,8);c.stroke();box(c,-23,-12,21,24,'#454f5c',4);box(c,-18,-9,16,18,'#253a4c',4);box(c,5,-11,17,22,body,5);box(c,22,-17,11,34,body,4);box(c,-31,-15,7,30,'#ded4b8',3);box(c,-20,12,20,7,'#7e918e',3);box(c,-18,14,4,3,'#d1b789');
 c.strokeStyle='#4b6570';c.lineWidth=3;c.beginPath();c.arc(6,0,6,0,Math.PI*2);c.stroke();
 if(rider){c.strokeStyle='#415b6b';c.lineWidth=5;c.beginPath();c.moveTo(-8,-3);c.lineTo(9,-8);c.moveTo(-8,3);c.lineTo(9,8);c.stroke();dot(c,-9,0,10,RIDER.top==='#73d3d3'?'#76d2cf':RIDER.top);dot(c,-2,0,7,'#d7b792');dot(c,0,0,6,'#567f94');box(c,3,-5,3,10,'#cad8cd');}
 if(pookie&&rider){dot(c,-23,0,6,'#47515a');box(c,-26,-8,3,7,'#98a5a4');box(c,-21,-8,3,7,'#98a5a4');}
 c.restore();
}
