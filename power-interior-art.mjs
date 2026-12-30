import {POWER_ROOM,VENT_ROOM,MEZZ,LEVER,HOT_VENTS,WEAK_VENTS,VENT_GRATES,VENT_END,ventHeat} from './power-rooms.mjs?v=137';
import {drawModelTable} from './model-town.mjs?v=148';
import {drawFinaleRoom} from './finale-art.mjs?v=148';
import {box,line,dot,oval,shape,hash,words,shade,hatch,pane} from './east-kit.mjs?v=139';
import {neneLogo} from './power-art.mjs?v=148';
import {drawFound,drawVentIsaac,drawVentScene,drawFan} from './isaac-art.mjs?v=148';
const TAU=Math.PI*2;
const halo=(c,x,y,r,colour,k=1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');c.globalAlpha=k;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;};
function dial(c,x,y,r,v,face='#f1eddc'){dot(c,x,y,r+1.6,'#39434c');dot(c,x,y,r,face);c.strokeStyle='#c5473a';c.lineWidth=r*.22;c.beginPath();c.arc(x,y,r*.72,-.6,.5);c.stroke();const a=-Math.PI*1.15+v*Math.PI*1.3;line(c,x,y,x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78,'#22292f',Math.max(1,r*.16));dot(c,x,y,r*.16,'#22292f');}
const lamps=['#ff5b46','#ffc04a','#74dc84','#6fc6ff'];
function lampRow(c,x,y,n,time,seed,gap=8,r=2.2){for(let i=0;i<n;i++){const h=hash(i+seed*17,seed),on=Math.sin(time*(.8+h%5*.35)+h%7)>-.2;dot(c,x+i*gap,y,r,on?lamps[h%4]:shade(lamps[h%4],-.62));}}
function doughnuts(c,x,y){box(c,x+2,y+3,36,26,'#0000002a',2);box(c,x,y,36,24,'#f59ac0',2);box(c,x+2,y+2,32,20,'#ffe9f2',1);for(let i=0;i<6;i++){if(i===4)continue;const u=x+8+(i%3)*10,v=y+7+(i>2?10:0);dot(c,u,v,4.4,'#d49a55');dot(c,u,v,3.7,['#f47fb0','#f47fb0','#7a4a32','#f47fb0','#fff','#f6b9d3'][i]);dot(c,u,v,1.3,'#ffe9f2');for(let k=0;k<3;k++)dot(c,u+Math.cos(k*2+i)*2.6,v+Math.sin(k*2+i)*2.6,.5,lamps[k]);}
 box(c,x,y-13,36,13,'#f27fb0',2);words(c,'DOUGHNUTS',x+18,y-6,5.4,'#fff',32);}
function chair(c,x,y,a,colour){c.save();c.translate(x,y);c.rotate(a);dot(c,2,3,13,'#0000002e');for(let k=0;k<5;k++)line(c,0,0,Math.cos(k*TAU/5)*13,Math.sin(k*TAU/5)*13,'#3b434b',2.5);box(c,-10,-10,20,20,shade(colour,-.15),6);box(c,-14,-10,7,20,colour,4);c.restore();}
function mug(c,x,y,colour){dot(c,x+1,y+1.5,4,'#0003');c.strokeStyle=colour;c.lineWidth=1.6;c.beginPath();c.arc(x+4,y,2.3,0,TAU);c.stroke();dot(c,x,y,3.8,colour);dot(c,x,y,2.7,'#5d3a26');}
// The drinking bird that keeps an eye on things.
function bird(c,x,y,time){const dip=Math.max(0,Math.sin(time*1.1))**4;box(c,x+9,y+1,7,8,'#bfe3ea',1);line(c,x-3,y+9,x,y,'#c3463b',1.6);line(c,x+3,y+9,x,y,'#c3463b',1.6);c.save();c.translate(x,y);c.rotate(dip*1.35);line(c,0,8,0,-9,'#d8ecf1',2);dot(c,0,8,3.4,'#e2554a');dot(c,0,-10,3.4,'#c33a34');line(c,2,-10,7,-9,'#f0b63f',2);box(c,-3.6,-16,7.2,4,'#23313f',1);box(c,-5,-13,10,1.6,'#23313f',0);c.restore();}
const paint={
 model:(c,f,t,g)=>drawModelTable(c,g,t),
 'boss-desk'(c,f,t){const {x,y,w,h}=f;chair(c,x+w/2,y-14,Math.PI/2,'#5a2f2c');box(c,x+4,y+6,w,h,'#0000002e',4);box(c,x,y,w,h,'#5c3626',4);box(c,x+3,y+3,w-6,h-12,'#8a5539',3);box(c,x+w/2-34,y+10,68,34,'#2f5a48',2);box(c,x+12,y+10,30,22,'#2c3640',2);box(c,x+15,y+12,24,16,'#8fc7d6',1);box(c,x+130,y+12,22,28,'#f4efdf',1);for(let i=0;i<4;i++)line(c,x+133,y+18+i*5,x+148,y+18+i*5,'#9aa0a3',1);mug(c,x+118,y+42,'#f7c83c');c.save();c.translate(x+60,y+42);box(c,0,0,50,9,'#d9b45c',1);words(c,'BOSS',25,4.8,7,'#4c3420',44);c.restore();},
 files(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002a',2);for(let i=0;i<4;i++){box(c,x+i*30,y,29,h,'#64727b',2);box(c,x+i*30+2,y+2,25,h-16,'#8b989f',1);box(c,x+i*30+3,y+h-13,23,11,'#75838b',1);box(c,x+i*30+10,y+h-9,9,3,'#d4dadb',1);}},
 trophies(c,f){const {x,y,w,h}=f;box(c,x,y,w,h,'#5c3626',2);box(c,x+3,y+3,w-6,h-9,'#7a4a33',1);for(let i=0;i<4;i++){const u=x+13+i*20;dot(c,u,y+13,5.5,'#d9a83a');dot(c,u-1,y+12,3.2,'#f7dd87');box(c,u-3,y+18,6,8,'#b98526',1);}},
 fishtank(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002c',3);box(c,x,y,w,h,'#33424c',3);box(c,x+4,y+4,w-8,h-10,'#58aebd',2);for(let i=0;i<3;i++){const u=x+w/2+Math.sin(t*.5+i*2.2)*(w/2-16),d=Math.cos(t*.5+i*2.2)>0?1:-1,v=y+12+i*8;oval(c,u,v,5,2.7,['#ff8b3d','#ffd257','#ff8b3d'][i]);shape(c,[[u-d*4,v],[u-d*9,v-3],[u-d*9,v+3]],'#ffb066');if(i===0)dot(c,u+d*3,v-3,1.4,'#fff');}},
 safe(c,f){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002c',3);box(c,x,y,w,h,'#3b454d',3);box(c,x+4,y+4,w-8,h-8,'#59656e',2);dial(c,x+w/2,y+h/2,9,.4,'#cfd6d8');},
 panels(c,f,t){const {x,y,w,h}=f;box(c,x,y+4,w,h,'#00000030',3);box(c,x,y,w,h,'#4b5a55',3);box(c,x+3,y+3,w-6,h-14,'#8fa69b',2);
  for(let i=0;i<8;i++){const u=x+8+i*62;box(c,u,y+7,56,h-22,'#a9bcb1',2);if(i===2||i===5){box(c,u+3,y+10,50,26,'#1d3229',1);c.strokeStyle='#76e49a';c.lineWidth=1.4;c.beginPath();for(let k=0;k<=46;k+=3)c.lineTo(u+5+k,y+23+Math.sin(k*.35+t*3+i)*5+Math.sin(k*.9-t*2)*2.5);c.stroke();}
   else if(i===3||i===4){// Mimic diagram: river, boiler, turbine, town.
    c.strokeStyle='#2f5f86';c.lineWidth=2;c.strokeRect(u+6,y+12,14,11);c.beginPath();c.moveTo(u+20,y+18);c.lineTo(u+32,y+18);c.lineTo(u+32,y+28);c.lineTo(u+48,y+28);c.stroke();dot(c,u+38,y+28,4,'#d9763a');lampRow(c,u+8,y+33,6,t,i);}
   else{dial(c,u+15,y+19,9,.5+Math.sin(t*.7+i)*.2);dial(c,u+40,y+19,9,.62+Math.sin(t*.9+i*2)*.14);lampRow(c,u+8,y+34,6,t,i);}}
  box(c,x,y+h-10,w,10,'#3a4742',1);},
 console(c,f,t){const {x,y,w,h}=f;for(const u of [70,165,258])chair(c,x+u,y-17,Math.PI/2,'#46607a');shape(c,[[x+5,y+7],[x+w-5,y+7],[x+w+8,y+h+6],[x-8,y+h+6]],'#0000002e');shape(c,[[x+10,y],[x+w-10,y],[x+w,y+h],[x,y+h]],'#56665f');shape(c,[[x+14,y+3],[x+w-14,y+3],[x+w-8,y+h-12],[x+8,y+h-12]],'#b7c7bb');
  for(let i=0;i<3;i++){const u=x+38+i*94;box(c,u,y+5,58,25,'#27332f',2);box(c,u+2,y+7,54,20,i===1?'#2a5a75':'#1e4a35',1);for(let k=0;k<5;k++)box(c,u+7+k*10,y+24-(6+Math.sin(t+k+i)*5+k),6,6+Math.sin(t+k+i)*5+k,['#6fe08f','#ffd257'][k%2],0);}
  for(let i=0;i<34;i++)box(c,x+18+i*8.8,y+34+(i%2)*6,5,4,['#d2503f','#e9d9a0','#4f7f95','#7c8c85'][hash(i,9)%4],1);lampRow(c,x+110,y+9,5,t,3,7,2);box(c,x-2,y+h-8,w+4,8,'#43514b',2);
  doughnuts(c,x+w-66,y+10);mug(c,x+22,y+14,'#d2503f');mug(c,x+215,y+18,'#eee7d6');bird(c,x+194,y+7,t);},
 servers(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002e',2);for(let i=0;i<2;i++){box(c,x+i*32,y,31,h,'#2b343c',2);for(let k=0;k<9;k++){box(c,x+i*32+3,y+5+k*12,25,9,'#414d57',1);lampRow(c,x+i*32+7,y+9.5+k*12,4,t*2.2,k+i*9,5,1.3);}}},
 boiler(c,f,t){const {x,y,w,h,n}=f;box(c,x+4,y+8,w,h,'#00000038',4);box(c,x,y,w,h,'#2e363d',5);box(c,x+3,y+3,w-6,h-12,'#4c5861',4);box(c,x+8,y+9,86,h-26,'#5e6c76',3);for(let i=0;i<4;i++)line(c,x+12,y+20+i*22,x+90,y+20+i*22,'#3f4a53',2);for(let i=0;i<5;i++)for(const u of [13,89])dot(c,x+u,y+14+i*20,1.6,'#96a5ad');
  // Flue away up the wall, and the fire door facing the hall.
  dot(c,x+50,y+h/2-6,25,'#3a454d');dot(c,x+50,y+h/2-6,20,'#7c8b94');dot(c,x+46,y+h/2-10,10,'#9babb3');words(c,'0'+n,x+50,y+h/2-6,17,'#2b343b');
  const k=.82+Math.sin(t*7+n*2)*.09+Math.sin(t*13+n)*.06;box(c,x+106,y+14,82,h-34,'#23282d',4);const g=c.createRadialGradient(x+147,y+58,4,x+147,y+58,52);g.addColorStop(0,'#fff3b8');g.addColorStop(.35,'#ffb53c');g.addColorStop(.75,'#e4541f');g.addColorStop(1,'#7c1f12');c.globalAlpha=k;box(c,x+112,y+20,70,h-46,g,3);c.globalAlpha=1;
  for(let i=0;i<5;i++){const u=x+120+i*14,s=20+Math.sin(t*(6+i)+i*1.7+n)*9;shape(c,[[u-7,y+h-27],[u-3,y+h-27-s*.6],[u+Math.sin(t*5+i)*3,y+h-27-s*1.5],[u+4,y+h-27-s*.6],[u+7,y+h-27]],i%2?'#ffd45e':'#ff8a2b');}
  for(let i=0;i<6;i++)box(c,x+116+i*12.4,y+18,3.4,h-42,'#1c2125',1);box(c,x+110,y+52,74,4,'#1c2125',1);dial(c,x+101,y+26,6,.7+Math.sin(t+n)*.15);box(c,x,y+h-10,w,10,'#22292f',2);hatch(c,x+104,y+h-9,88,8,'#e0b133',10,4);},
 turbine(c,f,t){const {x,y,w,h,n}=f;box(c,x+5,y+9,w,h,'#00000034',8);box(c,x,y,w,h,'#8d8f88',6);box(c,x+4,y+4,w-8,h-14,'#a7a89f',5);hatch(c,x+4,y+h-12,w-8,8,'#dba92e',14,5);
  const cy=y+h/2-5,barrel=(u,len,r,col)=>{const g=c.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,shade(col,-.3));g.addColorStop(.28,shade(col,.42));g.addColorStop(.6,col);g.addColorStop(1,shade(col,-.42));box(c,x+u,cy-r,len,r*2,g,r*.24);c.strokeStyle='#00000030';c.lineWidth=2;for(let k=u+14;k<u+len-6;k+=20){c.beginPath();c.moveTo(x+k,cy-r+1);c.lineTo(x+k,cy+r-1);c.stroke();}};
  barrel(18,50,20,'#7e8d95');line(c,x+66,cy,x+92,cy,'#c5cdd0',12);barrel(90,78,33,'#3f7f78');barrel(172,104,43,'#3f7f78');line(c,x+274,cy,x+312,cy,'#c5cdd0',13);
  for(let k=0;k<4;k++){const v=cy-6+((t*46+k*3.4)%13);box(c,x+280,v,28,1.5,'#6e7a80',0);}barrel(308,134,37,'#d9882f');barrel(444,26,18,'#7e8d95');
  words(c,'UNIT '+n,x+375,cy,17,'#fff3dc');neneLogo(c,x+224,cy,.86,false);for(const u of [102,150,186,262])for(const s of [-1,1])dot(c,x+u,cy+s*24,2.2,'#d7e4e1');
  for(const u of [130,226]){box(c,x+u-9,y-10,18,20,'#59666e',2);box(c,x+u-6,y-10,5,20,'#94a2aa',0);dot(c,x+u,y+9,7,'#c2453a');dot(c,x+u,y+9,3,'#59666e');}},
 coalbin(c,f){const {x,y,w,h}=f;box(c,x+3,y+5,w,h,'#0000002e',3);box(c,x,y,w,h,'#6c5238',3);box(c,x+5,y+5,w-10,h-14,'#1d1f23',2);for(let i=0;i<46;i++){const n=hash(i,71);box(c,x+9+n%(w-24),y+9+(n>>>8)%(h-28),6+n%5,5+n%4,n%3?'#2c3036':'#474d57',1);}line(c,x+w-20,y+8,x+w+22,y-22,'#a77a4c',4);box(c,x+w-34,y+2,18,14,'#8a969d',2);},
 lockers(c,f){const {x,y,w,h}=f;box(c,x+3,y-4,w,h,'#0000002a',2);for(let i=0;i<7;i++){box(c,x+i*27,y,26,h,i%2?'#537089':'#5d7c97',2);for(let k=0;k<3;k++)line(c,x+i*27+6,y+7+k*4,x+i*27+20,y+7+k*4,'#3a5064',1.4);dot(c,x+i*27+21,y+26,1.7,'#e4e2d6');}},
 gauges(c,f,t){const {x,y,w,h}=f;box(c,x+3,y+4,w,h,'#0000002a',2);box(c,x,y,w,h,'#546069',3);for(let i=0;i<3;i++)dial(c,x+w/2,y+19+i*33,12,.45+Math.sin(t*.8+i*2)*.22);},
 barrels(c,f){for(let i=0;i<2;i++){const u=f.x+18+i*36,v=f.y+18;dot(c,u+3,v+4,17,'#0000002e');dot(c,u,v,17,i?'#c9902a':'#3f7f78');dot(c,u,v,14,i?'#e5af42':'#57a097');dot(c,u+6,v-4,2.6,'#2b333a');}},
 bench(c,f){box(c,f.x+2,f.y+4,f.w,f.h,'#0000002a',2);box(c,f.x,f.y,f.w,f.h,'#93683f',2);for(let i=1;i<3;i++)line(c,f.x,f.y+i*8,f.x+f.w,f.y+i*8,'#6f4c2c',1);box(c,f.x+24,f.y+4,18,13,'#5a83a0',2);box(c,f.x+30,f.y+2,6,4,'#d6dde0',1);}
};
function vapour(c,x,y,t,seed){for(let i=0;i<5;i++){const k=(t*.35+i/5+seed)%1;c.globalAlpha=.3*(1-k);dot(c,x+Math.sin(i*2+t)*6*k,y-k*46,5+k*14,'#f4f7f8');}c.globalAlpha=1;}
function hall(c,g,t){
 const a=POWER_ROOM,{width:w,height:h}=a,M=MEZZ;box(c,6,10,w,h,'#00000055',6);box(c,0,0,w,h,'#4f453f',5);box(c,20,20,w-40,h-40,'#6c5a50',2);
 // Hall floor: poured concrete, painted walkways, oil, tyre marks.
 c.save();c.beginPath();c.rect(28,28,w-56,h-56);c.clip();c.fillStyle='#a5a49a';c.fillRect(28,M.y,w-56,h);
 for(let x=28;x<w;x+=124)for(let y=M.y;y<h;y+=124){const n=hash(x,y);c.fillStyle=n%2?'#ffffff':'#414b50';c.globalAlpha=.03+(n%9)/260;c.fillRect(x,y,124,124);}c.globalAlpha=1;c.strokeStyle='#89897f';c.lineWidth=1.6;c.beginPath();for(let x=28;x<w;x+=124){c.moveTo(x,M.y);c.lineTo(x,h);}for(let y=M.y;y<h;y+=124){c.moveTo(28,y);c.lineTo(w,y);}c.stroke();
 for(let i=0;i<16;i++){const n=hash(i,5);c.globalAlpha=.045;oval(c,270+n%940,470+(n>>>9)%430,14+n%26,8+n%12,'#2f3437',n%3);}c.globalAlpha=1;
 box(c,582,466,116,460,'#8fa09a66',4);for(const x of [582,694])line(c,x,466,x,890,'#e7c14a',4);line(c,256,440,256,900,'#e7c14a',4);line(c,256,440,482,440,'#e7c14a',4);line(c,700,640,1240,640,'#e7c14a88',3);
 for(let i=0;i<3;i++)halo(c,250,535+i*152,190,'#ff9a3a',.34+Math.sin(t*6+i*2)*.05);
 // Pipes run under the mezzanine and along the walls.
 for(const [y,col] of [[404,'#c77b3c'],[422,'#5b8f9c']]){line(c,40,y+4,478,y+4,'#00000026',9);line(c,40,y,478,y,shade(col,-.3),10);line(c,40,y-2,478,y-2,col,5);line(c,584,y+4,1240,y+4,'#00000026',9);line(c,584,y,1240,y,shade(col,-.3),10);line(c,584,y-2,1240,y-2,col,5);for(let x=90;x<1240;x+=130)if(x<470||x>600)box(c,x,y-7,9,14,'#59656c',1);}
 for(let i=0;i<3;i++)line(c,84,470+i*152,84,428,'#5b8f9c',12);
 for(const x of [842,942])for(const y of [422,470])line(c,x,422,x,470,'#5b8f9c',12);
 c.restore();
 // Mezzanine: grating on the landing, lino in the control room, boards in the office.
 box(c,28,28,402,M.y-28,'#9a6e4c',0);for(let y=28;y<M.y;y+=16)line(c,28,y,430,y,'#7f583b',1.4);for(let i=0;i<34;i++){const n=hash(i,2);line(c,28+n%400,28+Math.floor(n%19)*16,28+n%400,44+Math.floor(n%19)*16,'#7f583b',1.4);}
 box(c,440,28,174,M.y-28,'#78848b',0);c.strokeStyle='#5c676e';c.lineWidth=1.2;c.beginPath();for(let x=440;x<=614;x+=9){c.moveTo(x,28);c.lineTo(x,M.y);}for(let y=28;y<M.y;y+=9){c.moveTo(440,y);c.lineTo(614,y);}c.stroke();
 for(let x=624,i=0;x<1252;x+=28,i++)for(let y=28,j=0;y<M.y;y+=28,j++)box(c,x,y,Math.min(28,1252-x),Math.min(28,M.y-y),(i+j)%2?'#c4cec4':'#b3c0b8',0);
 for(const r of a.rugs){box(c,r.x,r.y,r.w,r.h,r.color,4);c.strokeStyle='#d9b45c';c.lineWidth=2;c.strokeRect(r.x+6,r.y+6,r.w-12,r.h-12);}
 // Office wall: framed chart (up and to the right, briefly) and the founder.
 box(c,186,30,120,46,'#5c3626',1);box(c,190,33,112,38,'#f3ecd9',0);c.strokeStyle='#c9423a';c.lineWidth=2.4;c.beginPath();c.moveTo(198,62);for(const [x,y] of [[218,54],[236,57],[256,42],[272,46],[292,66]])c.lineTo(x,y);c.stroke();
 box(c,300,214,112,9,'#3f8a57',4);dot(c,404,218,3.6,'#16281c');dot(c,322,218,2.4,'#fff');line(c,336,206,318,214,'#c3cbce',2);
 // Landing sign and the days-without board.
 box(c,452,36,150,50,'#233743',2);words(c,'DAYS SINCE LAST',527,48,11,'#f6e7c2');words(c,'ACCIDENT',500,68,11,'#f6e7c2');box(c,554,56,28,24,'#11181d',1);words(c,'0',568,69,20,'#ff5b46');
 // Lever: a very red reason to behave.
 const L=LEVER;box(c,L.x-34,32,68,70,'#d9b233',2);hatch(c,L.x-34,32,68,8,'#23282e',11,4);box(c,L.x-28,43,56,54,'#3a444c',2);const on=g.east?.lever||0;c.save();c.translate(L.x,72);box(c,-7,-20,14,40,'#171c20',3);const v=-13+on*26;line(c,0,0,0,v,'#c9d2d5',5);dot(c,0,v,9,'#a51d1d');dot(c,-1,v-2,7,'#ef3a32');dot(c,-3,v-4,2.2,'#ffb5a8');c.restore();box(c,L.x-33,104,66,15,'#f6e7c2',1);words(c,'DO NOT PULL',L.x,112,9,'#b3241f',62);
 for(const f of a.furniture)paint[f.kind]?.(c,f,t,g);
 if(g.story?.two?.ventBroken)wreck(c);
 // Front edge of the mezzanine: steel fascia, windows for the two rooms.
 const y=M.y;for(const [x,q] of [[28,460],[572,680]]){c.fillStyle='#00000038';c.fillRect(x,y+M.drop,q,34);box(c,x,y,q,M.drop,'#4a555d',0);box(c,x,y,q,5,'#8b99a1',0);for(let u=x+12;u<x+q-8;u+=40)dot(c,u,y+18,2,'#8b99a1');hatch(c,x,y+M.drop-7,q,7,'#e0b133',14,5);}
 for(const [x,q,n] of [[40,378,6],[636,604,9]]){box(c,x-4,y-13,q+8,15,'#39434b',1);pane(c,x,y-11,q,10,n,'#a7d0d6','#39434b');}
 for(const [x,q] of [[440,48],[572,42]]){line(c,x,y-14,x+q,y-14,'#e0b133',4);line(c,x,y-6,x+q,y-6,'#b98b1e',2);}
 words(c,'CONTROL ROOM',930,y+15,13,'#e9eef0');words(c,'MANAGER',230,y+15,13,'#e9eef0');
 // Stairs.
 const s=M.stairs;box(c,s.x-6,y,s.w+12,s.foot-y+6,'#00000026',0);for(let i=0;i<11;i++){const v=y+i*11.5;box(c,s.x,v,s.w,11.5,i%2?'#7c8890':'#8b979e',0);box(c,s.x,v+8,s.w,3.5,'#4d585f',0);box(c,s.x,v,s.w,1.6,'#b8c3c8',0);}
 for(const x of [s.x-4,s.x+s.w+1]){line(c,x+1.5,y-14,x+1.5,s.foot,'#e0b133',5);line(c,x+.6,y-14,x+.6,s.foot,'#f6d567',1.6);}
 for(const q of a.walls.filter(q=>!q.edge)){box(c,q.x+3,q.y+4,q.w,q.h,'#0000002c',0);box(c,q.x,q.y,q.w,q.h,'#5f6d75',1);box(c,q.x,q.y,3,q.h,'#8b99a1',0);}
 // Doors stand open onto the landing; the keypad waits by the control room.
 const shut=g.story?.two?.quest?.doorHeld||0;for(const [x,d] of shut>0?[[430,-1]]:[[430,-1],[614,1]]){box(c,x+(d<0?-46:10),M.door.y-2,46,6,'#8a5539',1);box(c,x+(d<0?-46:10),M.door.y-2,46,2,'#b2754f',0);}
 box(c,603,170,9,18,'#232b31',1);for(let i=0;i<6;i++)box(c,604.6+(i%2)*3.4,173+Math.floor(i/2)*4,2.2,2.6,'#a7e0c4',0);
 if(shut>0){// It slides away into the wall, once it feels like it.
  c.save();c.beginPath();c.rect(606,M.door.y-1,24,M.door.h+2);c.clip();const v=M.door.y-M.door.h*(1-shut);box(c,612,v,14,M.door.h,'#3a454d',1);box(c,613.5,v+1,11,M.door.h-2,'#a9b5bb',1);hatch(c,613.5,v+1,11,9,'#e0b133',8,3);hatch(c,613.5,v+M.door.h-10,11,9,'#e0b133',8,3);box(c,616,v+24,6,18,'#7a878e',1);c.restore();}
 box(c,624,M.door.y+M.door.h+6,12,24,'#20282e',2);for(let i=0;i<9;i++)box(c,626+(i%3)*2.8,M.door.y+M.door.h+15+Math.floor(i/3)*4,2,2.8,'#d9e6e2',0);box(c,626,M.door.y+M.door.h+8.5,8,4,shut>.5?'#ff5b46':'#7be39a',0);
 vapour(c,1150,474,t,.2);vapour(c,456,466,t,.6);vapour(c,1150,678,t,.45);
 // Front doors.
 box(c,a.exit.x-64,h-28,128,12,'#c9c1b0',1);box(c,a.exit.x-54,h-24,108,7,'#3f4a52',1);words(c,'↓',a.exit.x,h-14,13,'#f3e6cc');neneLogo(c,a.exit.x-26,h-52,.72);
}
function wreck(c){const x=1090,y=236;box(c,x-36,y-40,50,34,'#87949b',2);c.save();c.translate(x,y);c.rotate(.5);box(c,-24,-16,48,32,'#5a666e',2);box(c,-20,-12,40,24,'#99a7ae',1);for(let i=0;i<4;i++)line(c,-16,-8+i*6,16,-8+i*6,'#59656c',2);c.restore();for(let i=0;i<14;i++){const n=hash(i,81);box(c,x-50+n%100,y-34+(n>>>7)%66,3+n%6,2+n%4,n%2?'#d9d6cb':'#8f9a9f',1);}}
// ---- The vents: sheet metal in the dark ----------------------------------------------------
const trail=(c,p,colour,width)=>{c.strokeStyle=colour;c.lineWidth=width;c.lineJoin='round';c.lineCap='square';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();};
function vents(c,g,t){
 const a=VENT_ROOM;c.fillStyle='#040507';c.fillRect(-900,-900,a.width+1800,a.height+1800);
 for(const p of a.paths)trail(c,p,'#0e1418',84);for(const p of a.paths)trail(c,p,'#46535b',72);for(const p of a.paths)trail(c,p,'#77868e',62);for(const p of a.paths)trail(c,p,'#8f9da4',50);
 // Panel joints with rivets, and light catching the top edge.
 for(const p of a.paths)for(let i=1;i<p.length;i++){const q=p[i-1],r=p[i],n=Math.hypot(r.x-q.x,r.y-q.y),ux=(r.x-q.x)/n,uy=(r.y-q.y)/n;for(let d=34;d<n-20;d+=47){const x=q.x+ux*d,y=q.y+uy*d;line(c,x-uy*30,y+ux*30,x+uy*30,y-ux*30,'#66757d',2.4);line(c,x-uy*30+ux*2,y+ux*30+uy*2,x+uy*30+ux*2,y-ux*30+uy*2,'#a9b6bc',1.2);for(const s of [-24,-8,8,24])dot(c,x-uy*s+ux*6,y+ux*s+uy*6,1.5,'#5a686f');}}
 for(const [i,p] of HOT_VENTS.entries()){const k=ventHeat(t,i);c.globalAlpha=.25+.55*k;trail(c,p,'#e6491f',50);c.globalAlpha=.7*k;trail(c,p,'#ffb347',22);c.globalAlpha=1;for(let j=1;j<p.length;j++)for(let m=0;m<6;m++){const u=(m+.5)/6,x=p[j-1].x+(p[j].x-p[j-1].x)*u,y=p[j-1].y+(p[j].y-p[j-1].y)*u;if(k>.25)vapour(c,x+Math.sin(m*3)*12,y+8,t*1.6,m*.17+i*.3);}}
 for(const p of WEAK_VENTS){box(c,p.x-27,p.y-23,54,46,'#717f87',1);c.save();c.translate(p.x,p.y);c.rotate(.05);box(c,-24,-20,48,40,'#9aa8ae',1);c.restore();c.strokeStyle='#333e45';c.lineWidth=1.8;c.beginPath();c.moveTo(p.x-22,p.y-14);c.lineTo(p.x-6,p.y-4);c.lineTo(p.x-10,p.y+8);c.lineTo(p.x+7,p.y+17);c.moveTo(p.x-6,p.y-4);c.lineTo(p.x+12,p.y-12);c.stroke();for(const [u,v] of [[-19,-15],[19,15]])dot(c,p.x+u,p.y+v,2.4,'#2b343a');dot(c,p.x+20,p.y-22,2.4,'#d5a33b');}
 for(const p of VENT_GRATES){const warm=p.scene==='boiler'?'#ff9a3a':p.scene==='yard'?'#a9c9e8':'#ffe2a3';halo(c,p.x,p.y,70,warm,.4);box(c,p.x-24,p.y-20,48,40,'#2b343a',2);box(c,p.x-21,p.y-17,42,34,warm,1);if(p.scene==='talk')for(const s of [-1,1]){dot(c,p.x+s*10,p.y+Math.sin(t*2+s)*1.2,6.5,'#f08a24');dot(c,p.x+s*8,p.y+Math.sin(t*2+s)*1.2,4.4,'#f7c83c');}if(p.scene==='hall'){box(c,p.x-16,p.y-8,32,15,'#3f7f78',4);}for(let i=0;i<7;i++)box(c,p.x-21+i*6.4,p.y-18,2.6,36,'#3a454c',0);}
 // The way in, and a big slow fan before the last drop.
 const e=a.exit;halo(c,e.x-30,e.y,90,'#bcd9f2',.55);for(let i=0;i<5;i++)box(c,e.x-42,e.y-28+i*12,16,6,'#d8e8f4',1);
 const q=g.story?.two?.quest,gone=g.story?.two?.ventBroken;if(!gone)drawFan(c,q?.id==='isaac'?q:null,t);
 if(gone){// Where the floor used to be.
  const z=VENT_END;shape(c,[[z.x-29,z.y-34],[z.x-12,z.y-28],[z.x+6,z.y-37],[z.x+29,z.y-30],[z.x+29,z.y+36],[z.x-29,z.y+36]],'#0a0f12');box(c,z.x-25,z.y-18,50,50,'#b3c0b8',0);for(let i=0;i<4;i++)box(c,z.x-25+(i%2)*25,z.y-18+Math.floor(i/2)*25,25,25,(i+(i>>1))%2?'#c4cec4':'#aebab2',0);halo(c,z.x,z.y,96,'#dff3e6',.4);}
 else drawVentScene(c,g,t);
}
export function drawPowerInterior(c,g,time,person){
 if(g.interior==='power-station')hall(c,g,time);else if(g.interior==='power-vents')vents(c,g,time);else return false;
 c.save();if(g.interior==='power-station'){drawFound(c,g,person,time);drawFinaleRoom(c,g,person,null,time);}
 if(g.interior==='power-vents'){c.lineCap='butt';drawVentIsaac(c,g,person,time);}
 if(g.interior==='power-vents'){const p=g.player,k=c.createRadialGradient(p.x,p.y,90,p.x,p.y,330);k.addColorStop(0,'#04050700');k.addColorStop(1,'#040507a8');c.fillStyle=k;c.fillRect(-900,-900,VENT_ROOM.width+1800,VENT_ROOM.height+1800);}
 c.restore();return true;
}
