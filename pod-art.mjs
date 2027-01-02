import {EAST_SIGNS,BROKEN,paintProp} from './east-props.mjs?v=148';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {BLACKOUT} from './blackout.mjs?v=127';
import {winter,tone} from './season.mjs?v=112';
import {STUNT,FLAT,FLAT_CARS,KICKERS} from './stunt-plan.mjs?v=142';
import {SHOW,POD,STRIP,STANDS,BANK,PATH,TOWER,TOWER_LEG,GALLERY,TREE,PADDOCK,PITS,GANTRY,BOARD,TURBINE,BOWL,WRECKS,VILLAGE,CHALET,PIZZA,ICECREAM,MONSTERS,TABLES,BINS,HATS,TIPIS,FLAGPOLES,PAD,TYRES,PAD_CARS,CARPARK,DRIFT_LANE,PARKED,CAMPERS,RIGS,STONE,FLOODS,POD_FENCES,STRIP_WALLS,BARRIERS,BANNERS,SITTERS,RUGS,LINERS,TERRACE,GATEWAY} from './pod-plan.mjs?v=148';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,tarmac,block,bricks,pane,shutter,fence,car,flood,signBoard,flag,unionFlag,chequers,hatch} from './east-kit.mjs?v=161';
const TAU=Math.PI*2,ink='#191c22',cream='#f6f1e3';
const coats=['#c14a3f','#3f6c9c','#5a8f63','#d99a3a','#6d5a8c','#38424c','#b9b3a4','#d8693f','#4f8f96','#8f4766','#2f3b57','#c7ad63'];
const hair=['#4b3527','#2b2320','#8a6239','#c9a566','#6d4a33','#a8a49c'];
const fan=(c,x,y,i,lift=0)=>{if(c.deserted)return;if(lift)oval(c,x,y+1,5,3,'#00000030');box(c,x-4.6,y-4.4-lift,9.2,9,coats[i%12],3);dot(c,x+1,y-lift,3.1,hair[(i>>2)%6]);};
export function logo(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.font='italic 900 30px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=6;c.strokeText('Santa Pod',0,-7);c.fillStyle='#d5261f';c.fillText('Santa Pod',0,-7);box(c,-74,10,148,17,'#1f3f8f',2);c.font='italic 900 13px Arial,sans-serif';c.fillStyle='#fff';c.fillText('R A C E W A Y',0,19);c.restore();}
function tyreRing(c,x,y,r){dot(c,x+3,y+5,r+2,'#0000002e');for(let i=0,n=Math.round(r*TAU/17);i<n;i++){const a=i*TAU/n;dot(c,x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,9,'#24282d');dot(c,x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,4.4,i%2?'#e8e4d8':'#c93a2e');}dot(c,x,y,r*.55,winter?'#83937a':'#7f9a5c');}
// ---- Ground ------------------------------------------------------------------------
function strip(c,a){
 const s=STRIP,b={x:s.x-12,y:1440,w:s.w+24,h:s.bottom-1440};if(!seen(b,a,20))return;c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();
 c.fillStyle='#676d75';c.fillRect(b.x,b.y,b.w,b.h);
 const y0=Math.max(b.y,a.top-20),y1=Math.min(b.y+b.h,a.bottom+20);for(let i=0;i<13;i++)for(let j=Math.floor(y0/15);j<=y1/15;j++){const n=hash(i+90,j);if(n%3)box(c,b.x+i*17+n%15,j*15+(n>>>4)%13,2+n%2,1.6,n%2?'#4b525b80':'#8a909866',0);}
 // Rubber laid down lane by lane, thickest off the start line.
 for(const x of s.lanes){const g=c.createLinearGradient(0,s.start+150,0,s.finish-200);g.addColorStop(0,'#15181dcc');g.addColorStop(.12,'#15181dd0');g.addColorStop(.4,'#15181d88');g.addColorStop(1,'#15181d30');c.fillStyle=g;for(const u of [-22,8])c.fillRect(x+u,s.finish-240,15,s.start+150-s.finish+240);c.globalAlpha=.5;c.fillRect(x-30,s.finish-240,62,s.start+150-s.finish+240);c.globalAlpha=1;}
 c.fillStyle='#8e9298';c.globalAlpha=.4;c.fillRect(s.x,s.start-430,s.w,430);c.globalAlpha=1;
 c.fillStyle='#f3efe2';for(const x of [s.x+1,s.x+s.w-5])c.fillRect(x,1500,4,s.bottom-1500);c.fillStyle='#f0c33a';for(const x of [10852,10857])c.fillRect(x,s.finish-60,2.4,s.start-s.finish+60);
 for(const x of s.lanes)for(const v of [0,13])box(c,x-40,s.start+v,80,v?3:5,v?'#ffffff99':'#fff',0);
 chequers(c,s.x+5,s.finish-9,s.w-10,18,20,2);for(const [y,t] of [[4270,'60 ft'],[3345,'1/8'],[2400,'1000 ft']]){for(const x of s.lanes)box(c,x-41,y,82,2.4,'#ffffff80',0);words(c,t,10855,y-12,11,'#ffffffa8');}
 // Water box behind the line.
 for(const x of s.lanes){c.globalAlpha=.4;oval(c,x,4848,38,20,'#a9c4d4');oval(c,x-6,4842,20,9,'#dcebf2');c.globalAlpha=1;}
 const g=c.createLinearGradient(0,1560,0,1440);g.addColorStop(0,'#cdb88400');g.addColorStop(.3,'#cdb884');g.addColorStop(1,'#bda56f');c.fillStyle=g;c.fillRect(b.x,1440,b.w,124);for(let i=0;i<34;i++){const n=hash(i,44);line(c,b.x+n%200,1450+(n>>>8)%80,b.x+n%200+18,1450+(n>>>8)%80,'#a58d5a66',2);}
 c.restore();
}
function wallRun(c,s,a){const x=s.a.x,y0=Math.max(s.a.y,a.top-20),y1=Math.min(s.b.y,a.bottom+20);if(s.a.y===s.b.y){box(c,s.a.x-6,s.a.y-14,s.b.x-s.a.x+12,20,'#b9b6ac',1);box(c,s.a.x-6,s.a.y-16,s.b.x-s.a.x+12,8,cream,1);return;}if(x<a.left-20||x>a.right+20||y1<y0)return;
 line(c,x+6,y0,x+6,y1,'#1b242a30',8);line(c,x,y0,x,y1,'#a5a39b',12);line(c,x-.5,y0,x-.5,y1,'#f1eee4',8.5);
 for(let k=Math.floor(y0/70);k<=y1/70;k++){const y=k*70;if(y<s.a.y||y>s.b.y)continue;const blue=y<2620;if(blue)box(c,x-4.7,y,8.5,68,k%2?'#3f6fae':'#4d7fbe',0);line(c,x-5,y,x+4,y,'#8f8d86',1.6);if(k%6===0)box(c,x-5.5,y+28,10,13,'#c8322a',1);}}
function stand(c,s,i,a){
 if(!seen(s,a,20))return;box(c,s.x+7,s.y+8,s.w,s.h,'#1b242a38',2);box(c,s.x,s.y,s.w,s.h,'#5d6871',2);const rows=9,step=(s.w-10)/rows;
 c.save();c.beginPath();c.rect(s.x,s.y,s.w,s.h);c.clip();
 for(let r=0;r<rows;r++){const x=s.x+4+r*step;box(c,x,s.y+2,step-1,s.h-4,shade('#8d979e',.22-r*.045),0);box(c,x+step-3.4,s.y+2,2.4,s.h-4,'#4a555d',0);box(c,x+2,s.y+3,7.4,s.h-6,(i%2?['#b8322b','#c9473d']:['#2d5b9a','#3a6bad'])[r%2],1);}
 for(let v=s.y+130;v<s.y+s.h-20;v+=130){box(c,s.x+3,v-9,s.w-8,18,'#9aa4aa',0);for(let r=0;r<rows*2;r++)line(c,s.x+6+r*step/2,v-9,s.x+6+r*step/2,v+9,'#6d7880',1.4);for(const u of [-9,9])line(c,s.x+4,v+u,s.x+s.w-6,v+u,'#e0b133',1.6);}
 for(let r=0;r<rows;r++)for(let v=s.y+11,k=0;v<s.y+s.h-8;v+=11.5,k++){const n=hash(r*31+i*7,k);if(n%100<46-r*2||Math.abs(((v-s.y+65)%130)-65)<16)continue;fan(c,s.x+10+r*step,v,n>>>7);}
 c.restore();c.strokeStyle='#39434b';c.lineWidth=3;c.strokeRect(s.x+1.5,s.y+1.5,s.w-3,s.h-3);line(c,s.x+1,s.y,s.x+1,s.y+s.h,'#aab4ba',3);
}
function bank(c,a){
 const b=BANK;if(!seen(b,a,30))return;c.save();c.beginPath();c.roundRect(b.x-8,b.y,b.w+12,b.h,38);c.fillStyle='#22301f2e';c.fill();c.beginPath();c.roundRect(b.x,b.y,b.w,b.h-6,36);c.clip();
 const g=c.createLinearGradient(b.x,0,b.x+b.w,0);for(const [k,v] of winter?[[0,'#73866a'],[.18,'#8fa37f'],[.44,'#b1c19c'],[.58,'#a1b28c'],[.8,'#87997a'],[1,'#697b61']]:[[0,'#6f9350'],[.18,'#8db463'],[.44,'#aece7d'],[.58,'#9cc06f'],[.8,'#7fa659'],[1,'#64874a']])g.addColorStop(k,v);c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h);
 for(let k=Math.floor(Math.max(b.y,a.top-10)/9);k<Math.min(b.y+b.h,a.bottom+10)/9;k++){const n=hash(k,61),x=b.x+4+n%72,y=k*9+(n>>>7)%8;line(c,x,y,x+(n%2?5:-5),y+3,(winter?n%3?'#78896a':'#ccd6bd':n%3?'#7c9e55':'#c3dc92')+'80',1.8);}
 for(const u of [18,40])for(let k=Math.floor(Math.max(b.y,a.top)/60);k<Math.min(b.y+b.h,a.bottom)/60;k++){c.globalAlpha=.16;oval(c,b.x+u+hash(k,u)%14,k*60,9,17,'#8a7a52');c.globalAlpha=1;}c.restore();
 const p=PATH;box(c,p.x-2,p.y,p.w+4,p.h,'#96948c',3);box(c,p.x,p.y,p.w,p.h,'#c4c1b6',2);for(let y=Math.max(p.y,Math.floor(a.top/46)*46);y<Math.min(p.y+p.h,a.bottom);y+=46)line(c,p.x,y,p.x+p.w,y,'#a19e94',1.4);
 for(const r of RUGS)if(about(r,a,40)){c.save();c.translate(r.x,r.y);c.rotate(r.a);box(c,-18,-13,38,28,'#00000022',2);box(c,-19,-14,38,28,cream,2);c.fillStyle=r.color;for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(-19+i*6.34,-14+j*7,6.34,7);box(c,8,-10,12,9,'#a9743f',2);line(c,9,-6,19,-6,'#6d4826',1.2);dot(c,-10,8,2.2,'#d5453a');c.restore();}
}
function bowl(c,a){
 const b=BOWL,r={x:b.x-b.ox-20,y:1400,w:b.ox*2+40,h:1450};if(!seen(r,a,20))return;c.save();
 // The track peters out in muddy tyre marks where it meets the tarmac.
 for(let i=0;i<34;i++){const n=hash(i,71);oval(c,b.x-50+n%100,1486-(n>>>7)%38,9+n%13,5+n%7,'#9b7d58'+(n%2?'cc':'88'));}
 c.lineCap='butt';line(c,b.x,1474,b.x,b.y-b.ry+40,'#9b7d58',104);c.lineCap='round';line(c,b.x,b.y+b.ry-40,b.x,2860,'#9b7d58',104);
 oval(c,b.x+7,b.y+11,b.ox+6,b.oy+6,'#1b242a30');oval(c,b.x,b.y,b.ox,b.oy,winter?'#8b9f7b':'#8bb062');oval(c,b.x-4,b.y-6,b.ox-12,b.oy-12,winter?'#a5b692':'#a7c977');oval(c,b.x,b.y,b.rx+22,b.ry+24,'#6f7a50');
 oval(c,b.x,b.y,b.rx+9,b.ry+10,'#77583c');oval(c,b.x,b.y,b.rx,b.ry,'#96744f');oval(c,b.x,b.y,b.rx*.74,b.ry*.76,'#a5835b');oval(c,b.x,b.y,b.rx*.4,b.ry*.46,'#93714d');
 c.beginPath();c.ellipse(b.x,b.y,b.rx,b.ry,0,0,TAU);c.clip();for(let i=0;i<16;i++){const n=hash(i,3),k=.36+(n%60)/100;c.strokeStyle=i%3?'#7b5b3a66':'#c3a27455';c.lineWidth=5+n%6;c.beginPath();c.ellipse(b.x+n%30-15,b.y+(n>>>6)%40-20,b.rx*k,b.ry*k,0,(n%6),(n%6)+2.2+n%3);c.stroke();}
 for(let i=0;i<9;i++){const n=hash(i,17);oval(c,b.x-200+n%400,b.y-380+(n>>>8)%760,16+n%22,9+n%12,'#6e5a48aa',n%3);oval(c,b.x-203+n%400,b.y-383+(n>>>8)%760,9+n%12,5+n%6,'#a7b5bb66',n%3);}
 for(let i=0;i<60;i++){const n=hash(i,23);box(c,b.x-280+n%560,b.y-480+(n>>>9)%960,3+n%5,2+n%4,['#c23b30','#8b979f','#5b636a','#e4d9b6'][n%4],1);}c.restore();
 line(c,b.x,b.y-b.oy-10,b.x,b.y-b.ry+16,'#96744f',104);line(c,b.x,b.y+b.oy+10,b.x,b.y+b.ry-16,'#96744f',104);
 // Tyre wall all the way round, then the crowd on the terraces.
 for(let i=0,n=150;i<n;i++){const t=i*TAU/n,x=b.x+Math.cos(t)*(b.rx+8),y=b.y+Math.sin(t)*(b.ry+9);if(Math.abs(x-b.x)<b.gate+4)continue;dot(c,x+2,y+3,9.6,'#0000002e');dot(c,x,y,9.4,'#23272c');dot(c,x,y,4.6,i%6<3?'#d13c30':'#f1ede2');}
 for(let i=0,n=230;i<n;i++){const h=hash(i,57),t=i*TAU/n,k=.35+(h%3)*.27,x=b.x+Math.cos(t)*(b.rx+16+(b.ox-b.rx-22)*k),y=b.y+Math.sin(t)*(b.ry+18+(b.oy-b.ry-24)*k);if(Math.abs(x-b.x)<b.gate+12||h%10<3)continue;fan(c,x,y,h>>>6);}
 if(SHOW.wrecks)for(const w of WRECKS){car(c,w.x,w.y,w.a,w.color);c.save();c.translate(w.x,w.y);c.rotate(w.a);box(c,16,-15,17,30,'#4a4f55',3);line(c,18,-8,31,6,'#9fa7ac',2);line(c,-30,-12,-12,-4,'#00000055',3);words(c,String(hash(w.x,1)%90+9),-6,0,13,cream);dot(c,34,18,7,'#23272c');c.restore();}
}
function chalet(c){const r=CHALET,{x,y,w,h}=r,f=y+62;box(c,x+6,y+8,w,h,'#1b242a38',2);box(c,x,f,w,h-62,'#8d5a31',1);for(let v=f+5;v<y+h;v+=6)line(c,x,v,x+w,v,'#6b4223',1.6);
 shape(c,[[x-9,f+5],[x-1,y],[x+w+1,y],[x+w+9,f+5]],'#5b3a24');c.save();c.beginPath();c.rect(x-9,y,w+18,67);c.clip();for(let v=y+7,k=0;v<f+3;v+=8,k++)for(let u=x-9+(k%2)*6;u<x+w+9;u+=12)box(c,u,v-5,11,7,k%2?'#7a4f30':'#6c452a',2);c.restore();line(c,x-8,f+5,x+w+8,f+5,'#d9b98a',3);
 pane(c,x+12,f+11,26,20,2,'#ffd98a','#4d2f1a');box(c,x+54,f+10,70,20,'#2c211a',1);box(c,x+50,f+29,78,6,'#c99a5f',1);for(let i=0;i<4;i++)box(c,x+59+i*16,f+24,11,4,'#a3512e',2);line(c,x+60,f+15,x+116,f+15,'#ffb347',1.4);
 box(c,x+20,y+8,118,24,'#2a2422',2);words(c,'CHALET GRILL',x+79,y+20,14,'#ffd98a',108);dot(c,x+142,f-2,15,'#4d2f1a');dot(c,x+142,f-2,12.5,'#e9c98f');words(c,'HOT',x+142,f-6,7,'#4d2f1a');words(c,'FOOD',x+142,f+3,7,'#a3382c');}
export function pizza(c){const {x,y,w,h}=PIZZA;box(c,x+6,y+8,w,h,'#1b242a38',3);box(c,x,y+16,w,h-16,'#5e1f26',3);box(c,x+3,y+19,w-6,34,'#7c2c34',2);box(c,x+16,y+56,96,24,'#241a1c',1);box(c,x+12,y+78,104,6,'#d9b98a',1);for(let i=0;i<4;i++){dot(c,x+30+i*22,y+74,6,'#e0a457');dot(c,x+30+i*22,y+74,4.6,'#f3cf6d');dot(c,x+28+i*22,y+73,1.3,'#b8342b');dot(c,x+33+i*22,y+75,1.3,'#b8342b');}
 box(c,x+122,y+58,16,24,'#3e1419',1);box(c,x+146,y+54,22,30,cream,1);for(let i=0;i<5;i++)line(c,x+149,y+59+i*5,x+165,y+59+i*5,'#9a6a5a',1.2);for(const u of [24,150]){dot(c,x+u,y+h,8,'#23272c');dot(c,x+u,y+h,3.6,'#8b979f');}for(let u=x+16;u<x+112;u+=12)box(c,u,y+52,12,7,(u-x-16)/12%2?'#fff':'#c8322a',1);}
function icecream(c){const {x,y,w,h}=ICECREAM;c.save();c.translate(x+w/2,y+h/2);box(c,-w/2+5,-h/2+7,w,h,'#1b242a40',8);for(const u of [-28,30])for(const s of [-1,1])box(c,u-9,s*h/2-4,18,8,'#23272c',2);box(c,-w/2,-h/2,w,h,'#a72720',9);box(c,-w/2+2,-h/2+2,w-4,h-6,'#d8382e',8);box(c,w/2-26,-h/2+6,12,h-14,'#2f3e4a',3);box(c,-w/2+10,-h/2+6,54,h-14,'#f4efe2',4);words(c,'ICES',-5,1,14,'#d8382e',34);shape(c,[[-36,2],[-28,2],[-32,14]],'#d9a05a');dot(c,-32,-1,5.2,'#fff7ea');dot(c,-30,-5,3,'#f6a9c0');box(c,-w/2+12,h/2-8,48,5,'#ffd98a',1);c.restore();}
export function monster(c,m){c.save();c.translate(m.x,m.y);c.rotate(m.a);const dark=m.kind==='black';box(c,-46,-34,100,76,'#1b242a40',10);
 for(const u of [-30,30])for(const s of [-1,1]){box(c,u-17,s*27-10,34,20,'#17191d',5);for(let k=0;k<5;k++)box(c,u-15+k*7,s*27-10,3.4,20,'#33383e',0);box(c,u-6,s*27+(s<0?6:-9),12,3,'#a9b1b6',1);}
 box(c,-47,-20,94,40,dark?'#15171b':'#3a2266',5);if(dark){box(c,-45,-18,90,36,'#23262c',4);box(c,-30,-15,42,30,'#30343b',3);for(let k=0;k<3;k++)line(c,-26+k*14,-15,-26+k*14,15,'#1a1c20',2);box(c,14,-15,8,30,'#5a6b78',1);for(const u of [28,38])line(c,u,-12,u,12,'#15171b',2);}
 else{box(c,-45,-18,90,36,'#6b3fa8',4);shape(c,[[-45,-18],[6,-18],[-14,0],[4,18],[-45,18]],'#e8622a');shape(c,[[-45,-10],[-10,-6],[-24,4],[-45,8]],'#ffd257');box(c,34,-18,11,36,'#7fd06a',4);box(c,0,-14,9,28,'#4c5f6e',1);box(c,-42,-14,34,28,'#1f1a2a',2);for(const u of [-38,-14]){line(c,u,-16,u,16,'#e8622a',4);}line(c,-38,0,4,0,'#e8622a',4);line(c,-38,-14,-14,14,'#e8622a',3);}
 const roof=dark?18:4;for(let k=0;k<6;k++){dot(c,roof,-13+k*5.2,2.9,dark?'#1e3f77':'#2c3038');dot(c,roof+.6,-13+k*5.2,2,dark?'#6fb1ff':'#ffe9a8');}for(const s of [-1,1])box(c,44,s*12-3,4,6,'#fff3c9',1);c.restore();}
function village(c,a){
 if(!seen(VILLAGE,a,40))return;tarmac(c,{...VILLAGE,r:14},a,'#70757d');
 chalet(c);if(SHOW.pizza)pizza(c);if(SHOW.van)icecream(c);for(const m of MONSTERS)monster(c,m);
 box(c,11640,3022,226,5,'#c9302a',1);for(let u=11640;u<=11868;u+=57)box(c,u-3,3012,6,17,'#5b676e',1);
 for(const t of TABLES)if(!BROKEN.has(t))table(c,t);
 for(const b of BINS)if(!BROKEN.has(b))bin(c,b);
 // Animal hats of every species.
 const h=HATS;box(c,h.x+5,h.y+7,h.w,h.h,'#1b242a38',2);box(c,h.x,h.y+24,h.w,h.h-24,'#6b4a2f',1);for(let i=0;i<13;i++){const u=h.x+10+i*14.8,v=h.y+37+(i%2)*13,col=['#f08a6c','#8fc7d6','#4a4d55','#e7a4c4','#c79a5b','#f1ede2','#7fbf76'][i%7];for(const s of [-1,1])dot(c,u+s*4,v-5,2.6,shade(col,-.2));dot(c,u,v,5.6,col);for(const s of [-1,1])dot(c,u+s*2,v,.9,ink);dot(c,u,v+2.4,1.2,shade(col,-.4));}
 for(let u=0;u<h.w;u+=20)box(c,h.x+u,h.y,20,28,u/20%2?cream:'#c8322a',0);for(let u=0;u<h.w;u+=20){c.fillStyle=u/20%2?cream:'#c8322a';c.beginPath();c.arc(h.x+u+10,h.y+28,10,0,Math.PI);c.fill();}box(c,h.x+38,h.y+5,124,17,'#2a2422',2);words(c,'WILD HATS',h.x+100,h.y+14,12,'#ffd98a',116);
 for(const t of TIPIS){const {x,y,r}=t;oval(c,x+7,y+12,r,r*.72,'#1b242a38');const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'#f7efdc');g.addColorStop(.5,'#e7d9ba');g.addColorStop(1,'#b7a37f');shape(c,[[x,y-r*1.35],[x+r,y+r*.34],[x+r*.5,y+r*.62],[x-r*.5,y+r*.62],[x-r,y+r*.34]],g);for(const u of [-.5,.5])line(c,x,y-r*1.35,x+r*u,y+r*.62,'#a8946f66',1.6);shape(c,[[x,y-r*.35],[x+r*.24,y+r*.64],[x-r*.24,y+r*.64]],'#5d452e');shape(c,[[x,y-r*.35],[x-r*.24,y+r*.64],[x-r*.4,y+r*.6]],'#fdf6e4');for(const u of [-7,-1,6])line(c,x,y-r*1.3,x+u*1.6,y-r*1.35-15,'#7a5a38',2.4);}
}
function drift(c,a){
 const p=PAD;if(seen({...DRIFT_LANE},a,20))tarmac(c,{...DRIFT_LANE,r:4},a,'#666c75');
 if(seen(p,a,20)){tarmac(c,{...p,r:8},a,'#5a6069');c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();
  // Years of burnt rubber.
  for(const [i,t] of TYRES.entries())for(let k=0;k<11;k++){const n=hash(k,i+5);c.strokeStyle=`rgba(18,20,24,${.1+n%12/70})`;c.lineWidth=5+n%5;c.beginPath();c.ellipse(t.x+n%26-13,t.y+(n>>>6)%26-13,72+k*9+n%10,68+k*8+n%8,n%3,n%6,n%6+2.6+n%3);c.stroke();}
  for(let k=0;k<9;k++){const n=hash(k,99);c.strokeStyle='#12141830';c.lineWidth=6;c.beginPath();c.moveTo(p.x+n%700,p.y+30);c.bezierCurveTo(p.x+(n>>>5)%760,p.y+400,p.x+(n>>>9)%760,p.y+600,p.x+(n>>>13)%760,p.y+p.h-40);c.stroke();}c.restore();
  for(const t of TYRES)tyreRing(c,t.x,t.y,t.r);for(const q of PAD_CARS)car(c,q.x,q.y,q.a,q.color);c.save();c.globalAlpha=.55;logo(c,11480,4096,1.6);c.restore();}
 const k=CARPARK;if(seen(k,a,30)){box(c,k.x+118,k.y+122,646,56,tone('#a9a276')+'99',14);box(c,k.x+118,k.y+444,646,62,tone('#a9a276')+'99',14);for(let r=0;r<3;r++)for(let i=0;i<10;i++){c.globalAlpha=.16;oval(c,11266+i*62,4792+r*158,20,44,'#5f553a');c.globalAlpha=1;}}
}
function tower(c){
 const t=TOWER,{x,y,w,h}=t,f=y+h-74;box(c,x+7,y+9,w,h,'#1b242a38',2);box(c,x,y,w,h,'#22282e',2);box(c,x+3,y+3,w-6,h-80,'#4a545d',1);for(let v=y+24;v<f-6;v+=26)line(c,x+4,v,x+w-4,v,'#3e4750',1.6);
 for(const [u,v] of [[26,34],[60,30]]){line(c,x+u,y+v,x+u,y+v-30,'#8b979f',2);line(c,x+u-5,y+v-26,x+u+5,y+v-26,'#8b979f',1.4);line(c,x+u-3,y+v-20,x+u+3,y+v-20,'#8b979f',1.4);}dot(c,x+36,y+96,14,'#8b979f');dot(c,x+34,y+94,11,'#dfe4e5');line(c,x+34,y+94,x+40,y+84,'#5b676e',2);
 // Ribbed grey cladding with a dark trim.
 box(c,x,f,w,74,'#8f999f',0);for(let u=x+3;u<x+w;u+=6)line(c,u,f+3,u,y+h,'#7b858c',1.8);box(c,x,f-3,w,6,'#1c2126',0);box(c,x,y+h-4,w,5,'#1c2126',0);
 box(c,x+8,f+10,34,18,'#1c2126',1);pane(c,x+10,f+12,30,14,2,'#9fbcc6','#1c2126');box(c,x+52,f+30,24,40,'#2a3138',1);dot(c,x+72,f+51,1.6,'#e4d8ac');
 for(let k=0;k<9;k++){box(c,x+84+k*6,f+66-k*6.5,16,4,'#3a434a',0);box(c,x+84+k*6,f+66-k*6.5,16,1.3,'#a9b3b8',0);}line(c,x+82,f+56,x+142,f-6,'#c6ced2',2);
}
export function drawPodGround(c,a){
 if(!seen(POD,a,60))return;
 strip(c,a);tarmac(c,{...PADDOCK,r:12},a,'#686e76');bank(c,a);bowl(c,a);village(c,a);drift(c,a);stunt(c,a);for(const [i,s] of STANDS.entries())stand(c,s,i,a);for(const s of STRIP_WALLS)wallRun(c,s,a);
 if(!seen({x:10560,y:4400,w:560,h:1040},a,40))return;
 tower(c);const l=TOWER_LEG;box(c,l.x+5,l.y+7,l.w,l.h,'#1b242a38',1);box(c,l.x,l.y,l.w,l.h,'#4a545d',1);box(c,l.x,l.y+l.h-46,l.w,46,'#8f999f',0);for(let u=l.x+3;u<l.x+l.w;u+=6)line(c,u,l.y+l.h-44,u,l.y+l.h,'#7b858c',1.8);
 block(c,PITS);for(let i=0;i<6;i++){const x=PITS.x+12+i*59;if(i%3===1){box(c,x-2,5172,54,58,'#1b1f24',1);box(c,x+4,5196,42,30,'#30363d',2);dot(c,x+14,5219,6,'#17191d');dot(c,x+36,5219,6,'#17191d');box(c,x+8,5203,34,11,['#d63a2e','#2f6fb5','#e0b133'][i%3],3);line(c,x+2,5178,x+46,5178,'#fff3c9',2);}else shutter(c,x,5178,50,52,i%2?'#b8322b':'#3a66a3');words(c,String(i+1),x+25,5170,10,'#2a3138');}
 for(const q of CAMPERS){car(c,q.x,q.y,q.a,q.color,'van');c.save();c.translate(q.x,q.y);c.rotate(q.a);box(c,-26,-9,22,18,'#c9d2d6',2);box(c,-24,-7,18,14,'#8fb2bd',1);line(c,-40,17,38,17,'#a5553f',3);c.restore();for(let k=0;k<5;k++)box(c,q.x+20,q.y-36+k*14,14,14,k%2?cream:'#3f7f78',0);}
 for(const q of RIGS){c.save();c.translate(q.x,q.y);c.rotate(q.a);box(c,-46,-16,98,36,'#1b242a38',4);box(c,-48,-19,96,38,shade(q.color,-.3),4);box(c,-46,-17,92,34,q.color,3);box(c,-42,-4,84,8,'#fff',0);words(c,'RACE TEAM',0,0,8,ink);c.restore();}
 const s=STONE;box(c,s.x+3,s.y+4,s.w,s.h,'#0000002c',2);box(c,s.x,s.y-20,s.w,s.h+20,'#8d8f8b',4);box(c,s.x+2,s.y-18,s.w-4,s.h+15,'#b4b6b0',3);for(let k=0;k<4;k++)line(c,s.x+6,s.y-13+k*5,s.x+s.w-6,s.y-13+k*5,'#7d807b',1.2);for(let k=0;k<4;k++)dot(c,s.x+4+k*6,s.y+16,2.6,'#c8322a');
 for(const [x,y] of [[10590,5060],[11050,4920],[10960,5080]])for(let k=0;k<3;k++){dot(c,x,y-k*2,9,'#23272c');dot(c,x,y-k*2,4,'#5b636a');}
}
// What is left after a monster truck has been over them, and a ramp each side.
function stunt(c,a){
 if(!seen({x:STUNT.x-150,y:STUNT.y-60,w:300,h:120},a,20))return;
 for(const k of KICKERS){
  const L=Math.min(k.foot,k.lip),w=Math.abs(k.lip-k.foot),t=k.y-k.half,h=k.half*2;shape(c,[[k.foot,t+6],[k.lip,t+8],[k.lip,t+h+14],[k.foot,t+h+3]],'#1b242a3a');
  shape(c,[[k.foot,t],[k.lip,t-4],[k.lip,t+h-4],[k.foot,t+h]],'#8a633f');for(let i=0;i<9;i++){const u=L+i*w/9,m=u+w/18,v=Math.abs(m-k.foot)/w*4;box(c,u+.8,t-v+1,w/9-1.4,h-2,i%2?'#b88a5a':'#c79a67',1);for(const s of [5,h-7])dot(c,m,t-v+s,1,'#5c3f28');}
  // The high end, and the side of it.
  shape(c,[[k.foot,t+h],[k.lip,t+h-4],[k.lip,t+h+9],[k.foot,t+h+1]],'#6d4a2f');const e=k.lip-k.way*3;for(let i=0;i<5;i++)box(c,e-2.5,t-3+i*h/5,5,h/5,i%2?'#f1ede2':'#c8322a',0);
  c.save();c.globalAlpha=.7;for(const n of [0,1]){const x=(k.foot+k.lip)/2+k.way*(n*15-11);line(c,x,k.y-11,x+k.way*9,k.y-2,'#f7f1e1',3);line(c,x+k.way*9,k.y-2,x,k.y+7,'#f7f1e1',3);}c.restore();
 }
 for(const [i,q] of FLAT_CARS.entries()){
  car(c,q.x,q.y,q.a,q.color);c.save();c.translate(q.x,q.y);c.rotate(q.a);
  // Roof down to the door handles, and two big tyres' worth of dents.
  box(c,-17,-12,30,24,shade(q.color,-.22),4);box(c,-14,-9.5,24,19,shade(q.color,-.08),4);for(const [u,v,z,m] of [[-12,-7,-2,1],[-4,-2,8,-8],[-9,7,3,3],[4,9,8,4]])line(c,u,v,z,m,shade(q.color,-.42),1.6);for(const s of [-20,16])for(let n=0;n<4;n++)line(c,s+n*2.2-3,-13,s+n*2.2-6,13,'#1b1e2338',1.5);
  for(let n=0;n<7;n++){const z=hash(i*9+n,41);dot(c,(z%40)-20,((z>>>6)%2?1:-1)*(15+(z>>>8)%5),1,'#cfe3ea');}c.restore();
 }
}
// ---- Actors: cars, crowd, smoke -----------------------------------------------------------
export function dragster(c,q,time){
 c.save();c.translate(q.x,q.y);c.rotate(q.a);box(c,-50,-14,112,32,'#1b242a38',5);
 if(q.chute>0){const k=q.chute,w=1+Math.sin(time*19)*.05;c.strokeStyle='#e9e4d6';c.lineWidth=1.2;c.beginPath();for(const s of [-1,-.4,.4,1]){c.moveTo(-46,0);c.lineTo(-46-64*k,s*21*k*w);}c.stroke();c.fillStyle=q.color;c.beginPath();c.ellipse(-46-68*k,0,17*k,25*k*w,0,0,TAU);c.fill();for(let i=-2;i<3;i+=2)oval(c,-46-68*k,i*7*k,15*k,3*k,cream);dot(c,-46-66*k,0,4*k,ink);}
 for(const s of [-1,1]){box(c,-44,s*15-7.5,28,15,'#15171b',4);line(c,-40,s*15,-20,s*15,'#33383e',3);box(c,50,s*8.5-1.6,8,3.2,'#15171b',1);}
 line(c,-34,-15,-34,15,'#8b979f',3);line(c,52,-8,52,8,'#8b979f',1.6);shape(c,[[-42,-6],[-6,-7.5],[62,-1.4],[62,1.4],[-6,7.5],[-42,6]],shade(q.color,-.25));shape(c,[[-40,-4.6],[-6,-6],[60,-.8],[60,.8],[-6,6],[-40,4.6]],q.color);line(c,2,0,56,0,q.trim,1.6);
 box(c,-26,-6,16,12,'#5b636a',2);for(const s of [-1,1])for(let k=0;k<4;k++)line(c,-25+k*4.4,s*5,-29+k*4.4,s*13,'#d9dfe1',2.2);box(c,-23,-3.4,9,6.8,'#c9d2d6',1);
 dot(c,-1,0,4.6,'#17191d');dot(c,-1,0,3.4,q.trim);box(c,-54,-17,9,34,'#23272c',1);box(c,-53,-17,3,34,q.color,0);
 if(q.flame>.05)for(const s of [-1,1])for(let k=0;k<4;k++){const f=q.flame*(9+Math.sin(time*41+k*2+s)*4);shape(c,[[-31+k*4.4,s*13],[-26+k*4.4,s*13],[-31+k*4.4-f*.3,s*(13+f)]],k%2?'#ffd257':'#ff7a2b');}
 c.restore();
}
const earHat=(c,p)=>{if(!p.fur)return;c.save();c.translate(p.x,p.y);c.rotate(p.a||0);for(let k=0;k<6;k++){const u=k*TAU/6;dot(c,4+Math.cos(u)*5,-1+Math.sin(u)*5,2.6,p.fur);}dot(c,4,-1,5,shade(p.fur,-.18));dot(c,4,-1,3,p.fur);c.restore();};
export function drawPodActors(c,g,a,time,person){
 if(!seen(POD,a,60))return;const pod=g.east.pod,wave=pod.t*2.1;
 // Some of the crowd leap up as the cars go by.
 for(const [i,s] of STANDS.entries())if(seen(s,a))for(let k=0;k<34;k++){const n=hash(k,i+200),y=s.y+14+(n>>>4)%(s.h-28);if(y<a.top||y>a.bottom)continue;const lead=pod.cars.reduce((m,q)=>Math.min(m,Math.abs(q.y-y)),1e4),up=Math.max(0,Math.sin(wave*3+k*1.9))*(pod.phase==='run'&&lead<420?7:pod.cheer*5);fan(c,s.x+10+(n%9)*15.3,y,n>>>9,up);if(up>3)for(const z of [-1,1])line(c,s.x+10+(n%9)*15.3,y-up,s.x+14+(n%9)*15.3,y-up+z*8,'#d5b28a',2);}
 // On their feet whenever there is something worth standing up for.
 const loud=Math.max(pod.cheer,g.story?.two?.quest?.crowd?.noise||0),jump=(i,k=6)=>loud>.06?Math.max(0,Math.sin(time*9+i*1.9))*loud*k:0;
 for(const [i,p] of LINERS.entries())if(about(p,a,30)){const up=jump(i),y=p.y;p.y-=up;person(c,p,p.color,.86);earHat(c,p);if(up>1.6)for(const z of [-1,1])line(c,p.x+z*7,p.y,p.x+z*10,p.y-9,'#d5b28a',3);p.y=y;}
 if(seen({x:BOWL.x-BOWL.ox,y:BOWL.y-BOWL.oy,w:BOWL.ox*2,h:BOWL.oy*2},a,30))for(const [i,p] of TERRACE.entries())if(about(p,a,20)){const up=jump(i,8);fan(c,p.x,p.y,p.n,up);if(up>2)for(const z of [-1,1])line(c,p.x+z*4,p.y-up,p.x+z*7,p.y-up-8,'#d5b28a',2);}
 for(const p of SITTERS)if(about(p,a,30)){person(c,p,p.color,.78);earHat(c,p);}
 for(const q of pod.cars)if(about(q,a,130))dragster(c,q,time);
 for(const d of pod.drift)if(about(d,a,60)){car(c,d.x,d.y,d.a,d.color);c.save();c.translate(d.x,d.y);c.rotate(d.a);box(c,-37,-17,6,34,d.trim,1);line(c,-28,0,32,0,d.trim,3);c.restore();}
}
// ---- Tall things ------------------------------------------------------------------------
const seg7={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
function digits(c,text,x,y,h,on='#ffb326'){const w=h*.5,gap=h*.24;for(const ch of text){if(ch==='.'){box(c,x-gap*.55,y+h-2.4,2.4,2.4,on,0);continue;}const t=h*.13;for(const [k,u,v,q,z] of [['a',t,0,w-2*t,t],['g',t,h/2-t/2,w-2*t,t],['d',t,h-t,w-2*t,t],['f',0,t,t,h/2-t],['b',w-t,t,t,h/2-t],['e',0,h/2,t,h/2-t],['c',w-t,h/2,t,h/2-t]]){c.fillStyle=seg7[ch]?.includes(k)?on:'#33301f';c.fillRect(x+u,y+v,q,z);}x+=w+gap;}}
function gantry(c,pod){
 const y=GANTRY.y,L=GANTRY.left,R=GANTRY.right,top=y-150;oval(c,L+4,y+3,12,5,'#1b242a44');oval(c,R+4,y+3,12,5,'#1b242a44');
 for(const x of [L,R]){for(const s of [-7,7])line(c,x+s,y,x+s,top,'#1b1e23',4);for(let v=y-6;v>top+8;v-=16)line(c,x-7,v,x+7,v-14,'#30353c',2);box(c,x-12,y-5,24,9,'#83837c',1);}
 const arch=u=>top-7*(1-((u-(L+R)/2)/((R-L)/2))**2);c.strokeStyle='#1b1e23';c.lineWidth=4;for(const d of [0,20]){c.beginPath();for(let x=L-104;x<=R+104;x+=8)c.lineTo(x,(x<L||x>R?top:arch(x))+d);c.stroke();}c.lineWidth=2;c.beginPath();for(let x=L-104,k=0;x<R+104;x+=14,k++){const q=x<L||x>R?top:arch(x),z=x+14<L||x+14>R?top:arch(x+14);c.moveTo(x,q+(k%2?20:0));c.lineTo(x+14,z+(k%2?0:20));}c.stroke();
 c.save();c.font='900 35px Arial,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';const t='SANTA POD',step=25.6;[...t].forEach((ch,i)=>{const x=(L+R)/2+(i-4)*step+(i>5?-5:i<5?5:0),v=arch(x)+22.5;c.strokeStyle='#ffffffd0';c.lineWidth=5;c.strokeText(ch,x,v);c.fillStyle='#0f1114';c.fillText(ch,x,v);});c.restore();
 for(const [i,x] of [[0,L-106],[1,R+16]]){for(const [k,v] of [[0,top-26],[1,top+10]]){box(c,x-3,v-3,96,34,'#3a4047',2);box(c,x,v,90,28,'#101216',1);const b=pod.board[i],s=k?b.speed.toFixed(2):b.time.toFixed(3);digits(c,s,x+(k?6:14),v+5,18);}
  box(c,x+20,top+48,56,20,i?'#e0b133':'#5b3a86',1);words(c,i?'GERTRUDE':'WARDSTAR',x+48,top+58,9,i?ink:'#f6f1e3',50);}
}
function gallery(c,pod){
 const b=GALLERY,y=b.y-6;c.fillStyle='#10161b38';c.fillRect(b.x+8,b.y+62,b.w,34);
 box(c,b.x,y,b.w,40,'#20262c',2);box(c,b.x+3,y+3,b.w-6,32,'#56616a',1);for(let u=b.x+30;u<b.x+b.w-10;u+=34)line(c,u,y+4,u,y+34,'#48525b',1.6);
 // Glazed bridge with the race-control crew watching.
 box(c,b.x,y+38,b.w,30,'#1c2126',1);for(let u=b.x+6;u<b.x+b.w-20;u+=33){box(c,u,y+42,30,20,'#a9c8d1',0);shape(c,[[u,y+58],[u+17,y+42],[u+25,y+42],[u+5,y+62],[u,y+62]],'#ffffff45');if(hash(u,3)%3===0){dot(c,u+15,y+52,4,'#6d4a33');box(c,u+9,y+55,12,7,coats[hash(u,5)%12],2);}}
 box(c,b.x-4,y+66,b.w+8,26,'#1f3f8f',1);box(c,b.x-4,y+66,b.w+8,3,'#e8e4d8',0);c.save();c.font='italic 900 17px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('SANTA POD RACEWAY',b.x+b.w/2,y+80);c.restore();
 // Commentary box leaning out over the west lane.
 const x=10692,v=4730;shape(c,[[x-8,v],[x+82,v-8],[x+88,v+8],[x-12,v+14]],'#15181c');box(c,x-8,v-34,92,40,'#3a434b',2);box(c,x-5,v-31,86,30,'#56616a',1);shape(c,[[x-10,v+8],[x+86,v+4],[x+78,v+36],[x-4,v+38]],'#1c2126');for(let k=0;k<4;k++)shape(c,[[x-6+k*23,v+11],[x+14+k*23,v+10],[x+13+k*21.6,v+33],[x-2+k*21.6,v+34]],k%2?'#b6d3da':'#9fc0ca');dot(c,x+30,v+23,4.4,'#6d4a33');box(c,x+23,v+27,14,7,'#c14a3f',2);dot(c,x+30,v+23,0.1,ink);line(c,x+26,v+19,x+34,v+19,ink,2);dot(c,x+53,v+23,4.4,'#a8a49c');box(c,x+46,v+27,14,7,'#38424c',2);box(c,x-6,v+36,86,20,'#c8322a',1);words(c,'COMMENTARY',x+37,v+46,11,'#fff',80);
 const t=TREE;box(c,t.x-2.5,t.y-54,5,56,'#3a4149',1);oval(c,t.x+3,t.y+3,8,4,'#0000003a');box(c,t.x-11,t.y-70,22,50,'#15181c',2);const n=pod.lights,ph=pod.phase;for(const s of [-1,1]){for(let k=0;k<2;k++)dot(c,t.x+s*5.5-1.6+k*3.2,t.y-66,1.3,ph==='stage'?'#ffe9a8':'#4a4636');for(let k=0;k<3;k++){const on=ph==='stage'&&n>k;dot(c,t.x+s*5.5,t.y-58+k*9,3.6,on?'#ffb326':'#5b4620');}const go=ph==='run'&&pod.t<3;dot(c,t.x+s*5.5,t.y-30,3.6,go?'#53ef6c':'#1f4a28');dot(c,t.x+s*5.5,t.y-22.5,2.6,'#5a1f1c');}
}
const designs=[unionFlag,(c,w,h)=>{c.fillStyle='#f3f1ec';c.fillRect(0,0,w,h);c.fillStyle='#c8322a';c.fillRect(w/2-3,0,6,h);c.fillRect(0,h/2-3,w,6);},(c,w,h)=>{c.fillStyle='#17191d';c.fillRect(0,0,w,h);dot(c,w/2,h*.42,h*.26,cream);box(c,w/2-h*.14,h*.56,h*.28,h*.16,cream,1);for(const s of [-1,1])dot(c,w/2+s*h*.1,h*.42,h*.07,'#17191d');line(c,w*.25,h*.78,w*.75,h*.9,cream,2);line(c,w*.75,h*.78,w*.25,h*.9,cream,2);},(c,w,h)=>{c.fillStyle='#17191d';c.fillRect(0,0,w,h);dot(c,w/2,h/2,h*.36,'#ffd935');for(const s of [-1,1])dot(c,w/2+s*h*.12,h*.42,h*.05,ink);c.strokeStyle=ink;c.lineWidth=1.4;c.beginPath();c.arc(w/2,h*.52,h*.17,.2,Math.PI-.2);c.stroke();},(c,w,h)=>chequers(c,0,0,w,h,6,4),(c,w,h)=>{for(let k=0;k<7;k++){c.fillStyle=k%2?'#f3f1ec':'#b8322b';c.fillRect(0,h*k/7,w,h/7+.4);}c.fillStyle='#2b3f7a';c.fillRect(0,0,w*.45,h*.55);for(let k=0;k<6;k++)dot(c,w*(.08+k%3*.14),h*(.14+(k>2?.26:0)),1.1,'#fff');},(c,w,h)=>{c.fillStyle='#d8693f';c.fillRect(0,0,w,h);shape(c,[[0,h],[w*.4,h*.2],[w*.55,h*.6],[w*.75,h*.1],[w,h]],'#ffd257');},(c,w,h)=>{c.fillStyle='#2f6fb5';c.fillRect(0,0,w,h);c.font='italic 900 '+h*.42+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('VROOM',w/2,h/2);}];
function bannerPole(c,f,time){
 // A whippy pole that bends over under its own flags.
 const at=t=>({x:f.x+f.s*f.h*.52*t**2.3,y:f.y-f.h*(t-.13*t**3)});oval(c,f.x+3,f.y+2,9,4,'#1b242a44');for(let k=0;k<8;k++){const p=at(.24+k*.1);flag(c,p.x-(42-k*2),p.y-2,42-k*2,24-k,time+k*.7,designs[(k*3+Math.round(f.x))%8]);}
 c.strokeStyle='#d9dde0';c.lineCap='round';for(let k=0;k<14;k++){const p=at(k/14),q=at((k+1)/14);c.lineWidth=4.6-k*.25;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();}
}
export function pizzaSign(c){const p=PIZZA;box(c,p.x+8,p.y-34,p.w-16,38,'#d9b98a',2);box(c,p.x+11,p.y-31,p.w-22,32,'#5e1f26',1);words(c,'PIZZERIA',p.x+p.w/2,p.y-15,25,'#f4dfb8',p.w-34);}
export function festoon(c,ax,ay,bx,by,sag,time,lit){c.strokeStyle='#2a2f35';c.lineWidth=1.4;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2,(ay+by)/2+sag*2,bx,by);c.stroke();const n=Math.round(Math.hypot(bx-ax,by-ay)/17);for(let i=1;i<n;i++){const t=i/n,x=(1-t)**2*ax+2*t*(1-t)*(ax+bx)/2+t*t*bx,y=(1-t)**2*ay+2*t*(1-t)*((ay+by)/2+sag*2)+t*t*by;dot(c,x,y+3,2.5,lit?'#ffe7a6':'#f3e3b4');if(lit){c.globalAlpha=.25;dot(c,x,y+3,6,'#ffcf72');c.globalAlpha=1;}}}
const LINES=[[11286,2900,11424,3190,14],[11424,3190,11640,3010,16],[11126,3246,11286,3000,12],[11536,3190,11640,3010,8]];
// The turbine: white tower, slow blades, the same angles for the shadow.
export const turbineAngle=(time,still)=>still?.5:time*.42;
function blade(c,x,y,r,a,s=1){const u=Math.cos(a),v=Math.sin(a),p=(d,w)=>[x+u*d-v*w,y+(v*d+u*w)*s];shape(c,[p(0,-3),p(r*.2,-8.4),p(r*.55,-4.6),p(r,-.6),p(r,.8),p(r*.3,3),p(0,3)],'#f4f5f3');shape(c,[p(0,1),p(r*.3,.4),p(r,.2),p(r,.8),p(r*.3,3),p(0,3)],'#c5cbcd');}
export function turbine(c,g,time,cap){
 const t=TURBINE,top=t.y-t.h,a=turbineAngle(time,c.still);oval(c,t.x,t.y+2,20,10,'#8e9088');oval(c,t.x,t.y,16,7,'#b7b9b1');
 const s=c.createLinearGradient(t.x-12,0,t.x+12,0);s.addColorStop(0,'#c3c9cb');s.addColorStop(.35,'#ffffff');s.addColorStop(1,'#a9b1b5');shape(c,[[t.x-11,t.y],[t.x-5,top],[t.x+5,top],[t.x+11,t.y]],s);box(c,t.x-4,t.y-15,8,14,'#7d878c',2);
 box(c,t.x-10,top-10,20,20,'#dfe3e3',5);box(c,t.x-10,top+3,20,7,'#aab2b5',4);for(let k=0;k<3;k++)blade(c,t.x,top,t.blade,a+k*TAU/3);dot(c,t.x,top,9,'#c5cbcd');dot(c,t.x-1,top-1,7,'#fbfcfa');dot(c,t.x,top,2.4,'#aab2b5');
}
export function podShadow(c,l,a,time){
 const t=TURBINE,h=t.h*.8,dx=l.x*h,dy=l.y*h;c.save();c.fillStyle='#163342';c.globalAlpha=l.sun*(.24-.08*l.soft);
 if(seen({x:t.x-700,y:t.y-700,w:1400,h:1400},a)){c.beginPath();const n=Math.hypot(dx,dy)||1,ux=-dy/n,uy=dx/n;c.moveTo(t.x+ux*11,t.y+uy*11);c.lineTo(t.x-ux*11,t.y-uy*11);c.lineTo(t.x+dx-ux*5,t.y+dy-uy*5);c.lineTo(t.x+dx+ux*5,t.y+dy+uy*5);c.closePath();
  // Each blade tip has its own height, so the shadow turns as the blades do.
  const A=turbineAngle(time,!time),R=t.blade,q=(d,w,u,v)=>{const side=u*d-v*w,up=-(v*d+u*w)*.8;return [t.x+dx+side+l.x*up,t.y+dy+l.y*up];};for(let k=0;k<3;k++){const u=Math.cos(A+k*TAU/3),v=Math.sin(A+k*TAU/3);[[0,-3],[R*.2,-8.4],[R*.55,-4.6],[R,0],[R*.3,3],[0,3]].forEach(([d,w],i)=>{const p=q(d,w,u,v);i?c.lineTo(...p):c.moveTo(...p);});c.closePath();}c.fill();}
 if(seen({x:10600,y:1700,w:560,h:500},a)){c.beginPath();const y=GANTRY.y,H=130;for(const x of [GANTRY.left,GANTRY.right]){c.moveTo(x-7,y);c.lineTo(x+7,y);c.lineTo(x+7+l.x*H,y+l.y*H);c.lineTo(x-7+l.x*H,y+l.y*H);c.closePath();}const x0=GANTRY.left-104,x1=GANTRY.right+104;c.moveTo(x0+l.x*H*.86,y+l.y*H*.86);c.lineTo(x1+l.x*H*.86,y+l.y*H*.86);c.lineTo(x1+l.x*H*1.2,y+l.y*H*1.2);c.lineTo(x0+l.x*H*1.2,y+l.y*H*1.2);c.closePath();c.fill();}
 c.restore();
}
function advert(c,s,a){const flat=s.a.y===s.b.y,ads=[['SANTA POD','#1f3f8f'],['WARD AUTOS','#c8322a'],['COD & DISORDER','#2f6f6a'],['2sub2way','#5b3a86'],['NENE POWER','#1f5f86'],['WILDWARD','#a3512e']];if(!flat){const y0=Math.max(s.a.y,a.top-60),y1=Math.min(s.b.y,a.bottom+60);for(let k=Math.floor((y0-s.a.y)/90);s.a.y+k*90<y1;k++)if(k>=0){box(c,s.a.x-4,s.a.y+k*90,8,86,ads[k%6][1],1);box(c,s.a.x-4,s.a.y+k*90,2.4,86,'#ffffff66',0);}return;}
 for(let x=s.a.x,k=0;x<s.b.x-20;x+=128,k++)if(x+128>a.left&&x<a.right){box(c,x+3,s.a.y-16,122,27,'#1b242a30',1);box(c,x+1,s.a.y-24,124,26,ads[k%6][1],1);box(c,x+1,s.a.y-24,124,3,'#ffffff55',0);words(c,ads[k%6][0],x+63,s.a.y-10,14,'#fff',112);}}
// Both leaves folded right back: one flat along the fence, one along the drive.
function gateway(c){
 const {x,top,bottom}=GATEWAY;
 for(let i=0;i<9;i++){box(c,x+9,top-112+i*12,4,11,i%2?'#dfe4e8':'#1f3f8f',0);}box(c,x+8,top-114,2,110,'#5f86d1',0);
 box(c,x+8,bottom-22,108,3,'#5f86d1',1);box(c,x+8,bottom-7,108,3,'#1f3f8f',1);for(let i=0;i<10;i++)box(c,x+10+i*11.4,bottom-22,2,18,'#a9b6bf',0);
 for(const [y,h] of [[top+6,44],[bottom+8,30]]){oval(c,x+4,y+1,14,5,'#00000030');box(c,x-9,y-h,18,h,'#b9b3a4',2);box(c,x-9,y-h,18,8,'#1f3f8f',2);box(c,x-9,y-h+8,18,2,'#f3efe2',0);}
}
export function drawPodForeground(c,g,a,time){
 const t=c.still?0:time,cap=winter?g.clock.light.wet:0,pod=g.east.pod,lit=g.clock.light.dark>.3&&!BLACKOUT.on;
 if(!g.felled?.has('turbine')&&about(TURBINE,a,200,640,200,40))turbine(c,g,t,cap);
 if(!seen(POD,a,240))return;
 for(const s of POD_FENCES)fence(c,s,'mesh',a);for(const s of BARRIERS)fence(c,s,'rail',a);for(const s of BANNERS)advert(c,s,a);
 const b=BOARD;if(seen(b,a,60)){for(const u of [18,b.w-26])box(c,b.x+u,b.y-46,8,64,'#4a545d',1);box(c,b.x-4,b.y-84,b.w+8,80,'#2a3138',3);box(c,b.x,b.y-80,b.w,72,'#f8f6ef',2);logo(c,b.x+b.w/2,b.y-48,1.18);chequers(c,b.x,b.y-14,b.w,8,40,2);}
 if(seen({x:10600,y:1780,w:560,h:240},a,20))gantry(c,pod);
 if(seen({x:10560,y:4560,w:560,h:360},a,20))gallery(c,pod);
 if(seen(VILLAGE,a,260)){if(SHOW.pizza)pizzaSign(c);for(const l of LINES)festoon(c,...l,t,lit);for(const f of FLAGPOLES)sceneryLayer(c,g.scenery,f,c=>bannerPole(c,f,t));}
 if(seen({x:10300,y:5000,w:380,h:440},a,60)){gateway(c);sceneryLayer(c,g.scenery,EAST_SIGNS.pod,c=>signBoard(c,10316,5030,214,'SANTA POD RACEWAY','HOME OF BRITISH DRAG RACING',{face:'#1f3f8f',trim:'#e8e4d8',h:62,size:18}));}
 for(const f of FLOODS)if(about(f,a,60,150,60,20))sceneryLayer(c,g.scenery,f,c=>{flood(c,f);if(f.flag)flag(c,f.x+3,f.y-f.h-40,34,20,t,unionFlag),line(c,f.x,f.y-f.h,f.x,f.y-f.h-42,'#a8b4ba',2.4);});
 for(const p of pod.smoke){const k=Math.min(1,p.life*1.4)*.34;c.globalAlpha=k;dot(c,p.x,p.y,p.size*.62,'#eef1f2');c.globalAlpha=k*.6;dot(c,p.x+p.size*.2,p.y-p.size*.16,p.size,'#e4e8ea');}c.globalAlpha=1;
}
export function podLights(n,g,a,time){
 const t=TURBINE;if(seen({x:t.x-200,y:t.y-560,w:400,h:600},a)){n.point(t.x,t.y+16,120,'#cfe4ff',.55);n.glow(t.x,t.y-150,34,'#cfe4ff',.2,210);if(Math.sin(time*1.7)>.2)n.glow(t.x,t.y-t.h-12,34,'#ff3b28',.6);}
 if(!seen(POD,a,300))return;const ice='#d7e8ff',warm='#ffd08a',pod=g.east.pod;
 for(const f of FLOODS)if(g.scenery.lit(f)){n.point(f.x,f.y-f.h+4,265,ice,.85);n.glow(f.x,f.y-f.h-3,36,ice,.55);}
 for(let y=1760;y<4700;y+=290)n.point(10855,y,235,ice,.85);for(const [x,y] of [[11310,3760],[11660,3760],[11480,4100],[11300,4450],[11700,4420]])n.point(x,y,245,ice,.72);
 n.glow(10690,1850,74,'#ffb326',.3,40);n.glow(11030,1850,74,'#ffb326',.3,40);n.glow(10855,1846,150,ice,.22,40);
 n.point(10855,4790,190,warm,.8);n.glow(10866,4848,190,'#fff0c8',.24,30);n.glow(10730,4754,60,'#fff0c8',.4,30);n.glow(10855,1384,130,ice,.3,48);
 for(const [x,y] of [[11207,3000],[11400,3000],[11570,2970],[11226,3320],[11470,3340],[11770,3030],[11640,3240]])n.point(x,y,175,warm,.8);for(const l of LINES)n.glow((l[0]+l[2])/2,(l[1]+l[3])/2+l[4],110,'#ffd27a',.2,60);
 n.glow(PIZZA.x+88,PIZZA.y-15,96,'#ffd08a',.3,26);for(const s of TIPIS)n.glow(s.x,s.y,s.r,'#ffbe6a',.3);
 for(let k=0;k<4;k++)n.point(BOWL.x+(k%2?150:-150),BOWL.y+(k<2?-240:240),240,ice,.7);for(let i=0;i<6;i++)n.glow(PITS.x+37+i*59,5205,34,i%3===1?'#fff0c8':ice,i%3===1?.5:.14);
 for(const q of pod.cars)if(q.flame>.3)n.point(q.x,q.y,170*q.flame,'#ff9b39',.9);for(const d of pod.drift)if(d.v>.1)n.point(d.x+Math.cos(d.a)*90,d.y+Math.sin(d.a)*90,110,'#fff2cf',.7);
 if(pod.lights&&pod.phase==='stage')n.glow(TREE.x,TREE.y-48,40,'#ffb326',.5);if(pod.phase==='run'&&pod.t<3)n.glow(TREE.x,TREE.y-30,40,'#53ef6c',.6);
}
export function podMap(c){box(c,10555,1500,24,3400,'#d9d5c8',4);box(c,10760,1440,190,3460,'#5b616a',10);for(const s of STANDS)box(c,s.x,s.y,s.w,s.h,'#4f78b5',6);box(c,PAD.x,PAD.y,PAD.w,PAD.h,'#6b717a',16);box(c,VILLAGE.x,VILLAGE.y,VILLAGE.w,VILLAGE.h,'#c9a98a',16);oval(c,BOWL.x,BOWL.y,BOWL.ox,BOWL.oy,'#7a9160');oval(c,BOWL.x,BOWL.y,BOWL.rx,BOWL.ry,'#a5835b');}
// Derby bangers churn the bowl; tents, trucks and tyre stacks shake their snow off.
export function podBare(c,a){
 if(!seen(POD,a,60))return;const b=BOWL;
 c.save();c.lineWidth=20;c.beginPath();c.ellipse(b.x,b.y,b.rx+8,b.ry+9,0,0,TAU);c.stroke();c.globalAlpha=.8;c.beginPath();c.ellipse(b.x,b.y,b.rx-4,b.ry-4,0,0,TAU);c.fill();c.globalAlpha=.55;c.fillRect(b.x-50,1462,100,278);c.fillRect(b.x-50,b.y+b.ry-10,100,130);c.globalAlpha=.42;c.beginPath();c.ellipse(b.x,b.y,b.ox-6,b.oy-6,0,0,TAU);c.fill();c.globalAlpha=1;
 if(SHOW.wrecks)for(const w of WRECKS){c.beginPath();c.arc(w.x,w.y,38,0,TAU);c.fill();}
 for(const m of MONSTERS){c.save();c.translate(m.x,m.y);c.rotate(m.a);c.fillRect(-49,-38,98,76);c.restore();}
 c.fillRect(FLAT.x-2,FLAT.y-4,FLAT.w+4,FLAT.h+8);for(const k of KICKERS)c.fillRect(Math.min(k.foot,k.lip),k.y-k.half-4,Math.abs(k.lip-k.foot),k.half*2+14);
 for(const t of TIPIS)shape(c,[[t.x,t.y-t.r*1.6],[t.x+t.r+2,t.y+t.r*.34],[t.x+t.r*.5,t.y+t.r*.66],[t.x-t.r*.5,t.y+t.r*.66],[t.x-t.r-2,t.y+t.r*.34]],'#000');
 for(const t of BINS)if(!BROKEN.has(t))c.fillRect(t.x-10,t.y-17,20,24);c.fillRect(HATS.x-2,HATS.y-2,HATS.w+4,HATS.h+4);c.globalAlpha=.5;c.fillRect(VILLAGE.x+20,3000,VILLAGE.w-40,230);c.fillRect(11640,3006,230,24);c.restore();
}
export function podSnow(c,a){
 const b=BANK;if(!seen(b,a,30))return;c.save();c.beginPath();c.roundRect(b.x-3,b.y-3,b.w+8,b.h+2,38);c.fillStyle='#aebfce';c.fill();c.beginPath();c.roundRect(b.x,b.y,b.w,b.h-7,36);c.clip();
 const g=c.createLinearGradient(b.x,0,b.x+b.w,0);for(const [k,v] of [[0,'#c3d2df'],[.2,'#e3ecf3'],[.45,'#ffffff'],[.6,'#f1f6fa'],[.82,'#d5e1ea'],[1,'#b7c7d5']])g.addColorStop(k,v);c.fillStyle=g;c.fillRect(b.x,b.y,b.w,b.h);
 // Sledge runs down the west face, and trodden patches where people sit.
 for(let k=0;k<20;k++){const n=hash(k,83),y=b.y+90+k*146+n%50;c.strokeStyle='#a9bccc88';c.lineWidth=1.6;for(const u of [0,6]){c.beginPath();c.moveTo(b.x+44,y+u);c.quadraticCurveTo(b.x+22,y+u+(n%16)-8,b.x+4,y+u+(n%26)-10);c.stroke();}}
 for(const p of SITTERS){c.globalAlpha=.35;oval(c,p.x,p.y,17,12,'#a7b392');}c.globalAlpha=1;c.restore();
}
function table(c,t){box(c,t.x+3,t.y+5,t.w,t.h,'#0000002c',2);for(const v of [0,t.h-8])box(c,t.x,t.y+v,t.w,8,'#3a2a20',1);box(c,t.x+3,t.y+8,t.w-6,t.h-16,'#59402e',1);for(let k=1;k<3;k++)line(c,t.x+3,t.y+8+k*6,t.x+t.w-3,t.y+8+k*6,'#3a2a20',1);const n=hash(t.x,t.y);if(n%3){box(c,t.x+14,t.y+12,13,9,cream,1);dot(c,t.x+20,t.y+16,3,'#d99a3a');dot(c,t.x+40,t.y+16,2.6,'#c14a3f');}}
function bin(c,b){dot(c,b.x+2,b.y+3,10,'#0000002e');box(c,b.x-9,b.y-14,18,20,'#23272c',2);chequers(c,b.x-9,b.y-9,18,12,6,4);box(c,b.x-10,b.y-16,20,5,'#3a4149',2);}
paintProp(TABLES,table);paintProp(BINS,bin);
