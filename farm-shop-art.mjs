// A winter farm shop: warm boards, a hot stove, and nothing without a light on it.
import {box,line,dot,oval,shape,hash,words,shade} from './east-kit.mjs?v=161';
import {firTree,wreath} from './christmas.mjs?v=169';
import {lamp,glowOf} from './sleigh-art.mjs?v=161';
import {drawJobRing} from './odd-jobs-two.mjs?v=145';
import {FARM_SHOP} from './farm-shop-room.mjs?v=145';
import {TILL} from './worth-plan.mjs?v=139';
const W=FARM_SHOP.width,H=FARM_SHOP.height,TAU=Math.PI*2,MIX=['#ff3b3f','#ffc23c','#45d468','#4a8dff','#ff7ec2'],warm='#ffe2a6',cream='#f6f1e3',ink='#4a3020';
const under=(c,x,y,w,h,r=3)=>box(c,x+4,y+6,w,h,'#0000002e',r);
const parcel=(c,x,y,w,h,a,b)=>{box(c,x+1.5,y+2,w,h,'#0003',1);box(c,x,y,w,h,a,1.5);box(c,x+w/2-1.3,y,2.6,h,b,0);box(c,x,y+h/2-1.3,w,2.6,b,0);dot(c,x+w/2-2.6,y+h/2-1.6,2.2,b);dot(c,x+w/2+2.6,y+h/2-1.6,2.2,b);};
const ball=(c,x,y,r,col)=>{dot(c,x+.7,y+1.2,r,'#0003');dot(c,x,y,r,col);dot(c,x-r*.3,y-r*.35,r*.3,'#ffffffbb');};
const paint={
 counter(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h,5);box(c,x,y,w,h,'#6d4327',5);box(c,x+2,y+2,w-4,h-14,'#b98450',4);for(let u=x+12;u<x+w-6;u+=22)line(c,u,y+h-11,u,y+h-2,'#5a361f',1.6);
  for(let i=0;i<=18;i++){const u=x+6+i*(w-12)/18,v=y+h-8+Math.sin((i%3)/3*Math.PI)*3.6;dot(c,u,v,3.1,'#2f6a4a');if(i%2)lamp(c,u,v+1.6,MIX[i%5],glowOf(i,t));}
  box(c,x+82,y+5,36,19,'#23282e',3);box(c,x+85,y+7,18,11,'#9fd8cf',1);for(let k=0;k<6;k++)box(c,x+106+k%3*3.4,y+8+(k>>1)*4,2.4,2.8,'#d5dadb',.5);
  // Mince pies, and a bell nobody is brave enough to ring.
  oval(c,x+36,y+15,17,9,'#f3eee0');for(let i=0;i<6;i++){dot(c,x+26+i%3*10,y+12+(i>2?6:0),4,'#c98638');dot(c,x+26+i%3*10,y+11.4+(i>2?6:0),2.6,'#efc484');}dot(c,x+66,y+16,4.4,'#a8791f');dot(c,x+66,y+15,3.2,'#ffd766');
  box(c,x+136,y+5,18,18,'#d9c9a8',2);for(let k=0;k<5;k++)line(c,x+139+k*3,y+7,x+141+k*3,y+20,k%2?'#d8343d':'#f7f3ea',2.2);ball(c,x+166,y+12,5,'#c8322a');ball(c,x+178,y+15,4.4,'#e0b133');},
 dresser(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#7a4e2f',2);for(const r of [0,1]){box(c,x+3,y+3+r*19,w-6,16,'#54331d',1);for(let i=0;i<9;i++){const m=hash(i+r*9,3),u=x+7+i*12.2;box(c,u,y+6+r*19,8.6,11,['#a3281f','#d08a2a','#6a3f7a','#2f6f55','#c3622a'][m%5],2);box(c,u,y+4+r*19,8.6,4,['#f1ece0','#d8343d','#3f7f4a'][m%3],1);box(c,u+1.6,y+10+r*19,5.4,4,'#f6f1e3cc',.5);}}words(c,'JAMS & CHUTNEYS',x+w/2,y+h+7,6.6,ink);},
 hooks(c,f){const {x,y,w,h}=f;box(c,x,y+2,w,5,'#7a4e2f',2);for(let i=0;i<4;i++){const u=x+16+i*29;line(c,u,y+4,u,y+12,'#c8322a',1.4);wreath(c,u,y+24,13);}words(c,'WREATHS',x+w/2,y+h+7,6.6,ink);},
 trees(c,f){const {x,y,w,h}=f;box(c,x-2,y+h-16,w+8,18,'#0000001f',8);for(const [u,v,s,k] of [[24,56,54,1],[70,60,60,2],[46,92,62,0],[20,124,66,3],[74,126,70,1]]){firTree(c,x+u,y+v,s,{top:null,n:k?1:26,snow:k===3?.5:0,glow:0});}box(c,x+30,y+h-10,38,14,cream,2);words(c,'REAL TREES',x+49,y+h-2.4,6,ink);},
 stove(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x-4,y-6,w+8,h+14,'#8d7f73',3);box(c,x,y,w,h,'#24282d',5);box(c,x+3,y+3,w-6,h-24,'#363c43',4);dot(c,x+w/2,y+18,10,'#171a1e');dot(c,x+w/2,y+18,7.5,'#4a525a');const k=.7+.3*Math.sin(t*9)*Math.sin(t*5.3+1);box(c,x+10,y+h-19,w-20,14,'#5a1d10',2);for(let i=0;i<6;i++){const q=.5+.5*Math.sin(t*(7+i)+i*2);shape(c,[[x+13+i*8,y+h-6],[x+17+i*8,y+h-11-q*7],[x+21+i*8,y+h-6]],i%2?'#ffb03a':'#ff6d2a');}
  const g=c.createRadialGradient(x+w/2-10,y+h+16,4,x+w/2-10,y+h+16,90);g.addColorStop(0,'#ffb04a5c');g.addColorStop(1,'#ffb04a00');c.globalAlpha=k;c.fillStyle=g;c.fillRect(x-80,y-30,190,190);c.globalAlpha=1;
  for(let i=0;i<4;i++){const u=x+10+i*17;line(c,u,y-4,u,y+2,'#c8322a',1);box(c,u-3,y+1,6,9,i%2?'#d8343d':'#3f7f4a',1.5);box(c,u-3.6,y-1,7.2,3.4,cream,1);box(c,u-3,y+8,8.4,4,i%2?'#d8343d':'#3f7f4a',1.8);}},
 logs(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#5a3a24',3);for(let r=0;r<3;r++)for(let i=0;i<6-r%2;i++){const u=x+7+i*10+r%2*5,v=y+7+r*10;dot(c,u,v,5,'#7a5233');dot(c,u,v,3.6,'#d6a86f');dot(c,u,v,1.3,'#a8774c');}},
 table(c,f,t){const {x,y,w,h,n}=f;under(c,x,y,w,h,6);box(c,x,y,w,h,'#7f1f26',7);box(c,x+2,y+2,w-4,h-6,n?'#2f6a4a':'#a82a31',6);for(let i=0;i<13;i++)dot(c,x+5+i*(w-10)/12,y+h-3,2.3,cream);
  if(n){for(let i=0;i<8;i++){const u=x+13+i%4*20.6,v=y+17+(i>3?21:0);box(c,u-4,v-3,8,13,i%2?'#f3e3c0':'#c8322a',2);const q=.8+.2*Math.sin(t*8+i*2);oval(c,u,v-7,1.9*q,4*q,'#ffcf5a');dot(c,u,v-6,1.1,'#fff');c.globalAlpha=.16*q;dot(c,u,v-6,13,'#ffd98a');c.globalAlpha=1;}}
  else{parcel(c,x+9,y+9,22,17,'#2f6f55',cream);parcel(c,x+36,y+7,17,21,'#e0b133','#c8322a');parcel(c,x+59,y+10,21,16,'#3b5f9c',cream);parcel(c,x+18,y+31,24,16,cream,'#c8322a');parcel(c,x+50,y+31,20,17,'#8a3f86','#f2d68a');}},
 baubles(c,f){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#8a5a36',3);for(let r=0;r<4;r++){box(c,x+4,y+4+r*24.6,w-8,21,'#54331d',2);for(let i=0;i<10;i++)ball(c,x+11+i%5*12.4,y+10+(i>4?8.4:0)+r*24.6,4.6,shade(['#d8343d','#e0b133','#2f8f5a','#3f78c8'][r],(hash(i,r)%5-2)*.09));}words(c,'BAUBLES',x+w/2,y-4,6.6,ink);},
 lights(c,f,t){const {x,y,w,h}=f;under(c,x,y,w,h);box(c,x,y,w,h,'#2c3b35',3);box(c,x+3,y+3,w-6,h-6,'#1d2a25',2);for(let r=0;r<8;r++){c.strokeStyle='#4a6a58';c.lineWidth=1;c.beginPath();for(let i=0;i<=6;i++){const u=x+7+i*(w-14)/6,v=y+12+r*13.4+(i%2?3:0);i?c.lineTo(u,v):c.moveTo(u,v);}c.stroke();for(let i=0;i<=6;i++){const on=glowOf(i+r*7,t),col=r%4===1?warm:r%4===3?'#cfe6ff':MIX[(i+r)%5];c.globalAlpha=.2*on;dot(c,x+7+i*(w-14)/6,y+13+r*13.4+(i%2?3:0),6,col);c.globalAlpha=1;lamp(c,x+7+i*(w-14)/6,y+13+r*13.4+(i%2?3:0),col,on);}}words(c,'LIGHTS',x+w/2,y-4,6.6,ink);},
 big(c,f){const {x,y,w,h}=f;c.globalAlpha=.25;oval(c,x+w/2,y+h-4,40,12,'#000');c.globalAlpha=1;firTree(c,x+w/2,y+h,122,{n:52,glow:0,pattern:'twinkle'});for(const [u,v,s,a,b] of [[2,42,16,'#c8322a',cream],[60,44,15,'#3b5f9c','#f2d68a'],[22,48,13,'#e0b133','#c8322a']])parcel(c,x+u,y+v,s,s*.8,a,b);},
 sacks(c,f){const {x,y,w,h}=f;for(const [u,v,col] of [[20,18,'#b89a6a'],[60,16,'#c9ab78'],[42,36,'#d3b684']]){oval(c,x+u+3,y+v+5,20,15,'#0003');oval(c,x+u,y+v,20,15,shade(col,-.14));oval(c,x+u,y+v-2,16,11,col);for(let i=0;i<7;i++)dot(c,x+u-9+i*3.1,y+v-3+Math.sin(i*2)*3,2.4,col==='#d3b684'?'#7a4a2a':col==='#c9ab78'?'#e07a2a':'#5d7f3f');}words(c,'NUTS',x+42,y+53,6,ink);}
};
export function drawFarmShop(c,g,time,person){
 if(g.interior!=='farm-shop')return false;const t=time,worth=g.story?.two?.worth;
 box(c,6,10,W,H,'#00000055',6);box(c,0,0,W,H,'#4b2f1d',6);
 // Log walls.
 for(let k=0;k<4;k++){box(c,2+k*7,2+k*7,W-4-k*14,H-4-k*14,k%2?'#8a5c39':'#a26e45',6-k);}
 c.save();c.beginPath();c.rect(28,28,W-56,H-56);c.clip();
 for(let y=28,r=0;y<H-28;y+=17,r++){box(c,28,y,W-56,17,['#c39563','#ba8b59','#c99c6b','#b58452'][r%4],0);line(c,28,y,W-28,y,'#8a5f3a',1);for(let u=28+(r*97)%140;u<W-28;u+=140)line(c,u,y,u,y+17,'#8a5f3a',1);if(r%3===1)oval(c,60+(r*83)%440,y+8,5,2.6,'#a07144');}
 box(c,28,28,W-56,22,'#a87449',0);for(const y of [35,42])line(c,28,y,W-28,y,'#7d5232',1);c.fillStyle='#0000001f';c.fillRect(28,50,W-56,7);
 // A long red runner from the door to the till.
 box(c,245,180,80,264,'#7f1f26',3);box(c,249,184,72,256,'#b2343b',2);for(let y=196;y<436;y+=24){shape(c,[[285,y-8],[295,y],[285,y+8],[275,y]],'#f1dcae');dot(c,258,y,2.4,'#f1dcae');dot(c,312,y,2.4,'#f1dcae');}
 // Snow light through the panes.
 for(const x of [206,316]){box(c,x-3,29,54,18,'#6d4327',2);box(c,x,31,48,13,g.clock.light.dark>.5?'#33476a':'#cfe4ef',1);line(c,x+24,31,x+24,44,'#6d4327',2);box(c,x-2,42,52,4,'#f7fbfd',2);}
 c.restore();
 if(worth?.ringed(g))drawJobRing(c,{x:TILL.x,y:TILL.y},t);
 if(worth)person(c,worth.staff,worth.staff.color,1.08);
 for(const f of FARM_SHOP.furniture)paint[f.kind]?.(c,f,t);
 box(c,240,H-30,90,14,'#c9b08a',2);box(c,245,H-27,80,8,'#4f6f5a',1);words(c,'↓',285,H-14,13,cream);
 person(c,g.player,'#73d3d3',1.1);
 // Strings across the beams, over everybody's heads.
 for(const [y,sag,o] of [[62,12,0],[214,20,3],[338,20,1]]){c.globalAlpha=.2;box(c,28,y-9,W-56,8,'#3a2415',0);c.globalAlpha=1;c.strokeStyle='#33463c';c.lineWidth=1.1;c.beginPath();const at=i=>({x:30+i*(W-60)/30,y:y+Math.sin((i%7.5)/7.5*Math.PI)*sag-6});for(let i=0;i<=30;i++){const p=at(i);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}c.stroke();for(let i=0;i<=30;i++){const p=at(i),on=glowOf(i+o,t);c.globalAlpha=.17*on;dot(c,p.x,p.y+2,8,warm);c.globalAlpha=1;lamp(c,p.x,p.y+2,o===3?MIX[i%5]:warm,on);}}
 return true;
}
