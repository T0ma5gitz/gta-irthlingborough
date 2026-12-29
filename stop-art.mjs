// The truck stop: a British petrol station with a shop, a lorry park, a jet
// wash and a price sign that nobody likes looking at.
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {BLACKOUT} from './blackout.mjs?v=127';
import {STOP,STOP_SHOP,STOP_DOOR,FORECOURT,PUMPS,LEGS,TOTEM,STOP_FLOODS,WASH,AIR,STOP_FENCES} from './yards-plan.mjs?v=141';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,cleared,tarmac,hatch,bays,block,pane,fence,flood} from './east-kit.mjs?v=139';
import {standing} from './power-art.mjs?v=141';
const TAU=Math.PI*2,navy='#1f3a63',gold='#ffc93f',cream='#f6f1e3';
export function star(c,x,y,r,fill=gold,a=-Math.PI/2){c.fillStyle=fill;c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.44:r,u=a+i*TAU/10;i?c.lineTo(x+Math.cos(u)*q,y+Math.sin(u)*q):c.moveTo(x+Math.cos(u)*q,y+Math.sin(u)*q);}c.closePath();c.fill();}
export function wardstar(c,x,y,s=1,ink=cream){star(c,x-52*s,y,13*s);words(c,'WARDSTAR',x+10*s,y+.5*s,19*s,ink,100*s);}
export function drawStopGround(c,a){
 if(!seen(STOP,a,60))return;const s=STOP;
 tarmac(c,{x:s.x-6,y:346,w:80,h:210,r:0},a,'#666d77');tarmac(c,{x:s.x+10,y:s.y+10,w:s.w-20,h:s.h-20,r:12},a,'#666d77');
 // Concrete under the pumps, the shop front and its path.
 const f=FORECOURT;box(c,f.x-16,f.y+10,f.w+32,f.h+16,'#a3a39b',4);c.strokeStyle='#8b8b84';c.lineWidth=1.6;c.beginPath();for(let x=f.x+40;x<f.x+f.w;x+=64){c.moveTo(x,f.y+10);c.lineTo(x,f.y+f.h+26);}c.stroke();for(let i=0;i<14;i++){const n=hash(i,52);c.globalAlpha=.1;oval(c,f.x+10+n%(f.w-20),f.y+30+(n>>>8)%(f.h-10),8+n%14,4+n%7,'#2f3437',n%3);}c.globalAlpha=1;
 box(c,11272,326,390,46,'#b9b3a4',4);c.strokeStyle='#a19b8d';c.lineWidth=1.3;c.beginPath();for(let x=11302;x<11660;x+=30){c.moveTo(x,326);c.lineTo(x,372);}c.stroke();box(c,11272,368,390,5,'#dcd6c6',1);
 for(const y of [488,572]){box(c,11150+3,y-13+4,276,30,'#1f2a3130',10);box(c,11150,y-13,276,28,'#c9c5b8',10);box(c,11154,y-10,268,20,'#dedacd',8);for(let x=11158;x<11420;x+=22)box(c,x,y+8,11,6,'#e0b133',0);}
 c.save();c.setLineDash([22,18]);line(c,10440,450,11060,450,'#f1ead2aa',3);c.setLineDash([]);c.restore();for(const [x,y,t] of [[10570,478,'IN'],[10570,422,'OUT']])words(c,t,x,y,22,'#f1ead2aa');
 for(const [x,y,d] of [[11090,531,1],[11480,531,1],[11090,620,1],[11480,620,1]])shape(c,[[x-14*d,y-9],[x,y-9],[x,y-17],[x+15*d,y],[x,y+17],[x,y+9],[x-14*d,y+9]],'#f1ead299');
 // Car park, lorry bays, air and water.
 bays(c,10577,172,11,62,112);words(c,'STAFF',11228,192,13,'#e6e2d2aa');
 c.strokeStyle='#e6e2d2';c.lineWidth=4;c.beginPath();for(const y of [547,621,695]){c.moveTo(10726,y);c.lineTo(11012,y);}c.stroke();words(c,'HGV',10660,611,24,'#e6e2d2cc');words(c,'ONLY',10660,633,17,'#e6e2d2cc');for(const y of [584,658])shape(c,[[10716,y-7],[10704,y-7],[10704,y-14],[10690,y],[10704,y+14],[10704,y+7],[10716,y+7]],'#f1ead299');
 for(const [x,y] of [[11560,500],[11600,500],[11560,540]]){dot(c,x,y,13,'#565d66');dot(c,x,y,10,['#c14a3f','#3f7f6a','#2b3037'][(x+y)%3]);dot(c,x,y,4,'#dcd6c6');}
 tarmac(c,{x:WASH.x,y:WASH.y,w:WASH.w,h:WASH.h+24,r:2},a,'#7d8a93');for(let y=WASH.y+20;y<WASH.y+WASH.h+20;y+=16)line(c,WASH.x+12,y,WASH.x+WASH.w-12,y,'#6b7881',1.4);box(c,WASH.x+WASH.w/2-34,WASH.y+96,68,9,'#39444d',1);for(let k=0;k<8;k++)line(c,WASH.x+WASH.w/2-30+k*8.6,WASH.y+97,WASH.x+WASH.w/2-30+k*8.6,WASH.y+104,'#8f9ca3',1.6);
 hatch(c,11720,338,86,44,'#e0b545aa',20,4);hatch(c,11290,402,346,12,'#e0b54588',22,4);
 // Wheelie-bin corner and a picnic strip of tired turf.
 box(c,11662,162,162,118,'#8f9f78',6);for(let i=0;i<46;i++){const n=hash(i,91);line(c,11668+n%150,172+(n>>>9)%102,11669+n%150,168+(n>>>9)%102,'#a9b78c',1.5);}
}
function shop(c){
 const b=STOP_SHOP,{x,y,w,h,front}=b,wall=y+h-front,d=STOP_DOOR;block(c,b);
 for(const u of [11330,11530]){box(c,u+4,y+26,60,40,'#39434b',2);box(c,u,y+20,60,40,'#8f9ba1',2);for(let k=0;k<5;k++)line(c,u+6,y+26+k*7,u+54,y+26+k*7,'#66727a',2);}dot(c,11470,y+42,15,'#59646d');dot(c,11470,y+42,10,'#333c45');
 // Fascia, big windows full of offers, automatic doors.
 box(c,x-3,wall-20,w+6,24,shade(navy,-.35),2);box(c,x-1,wall-18,w+2,20,navy,1);box(c,x-1,wall-1,w+2,4,gold,0);star(c,x+20,wall-8,8);words(c,'NENE VALLEY TRUCK STOP',x+w/2-20,wall-7.5,13.5,cream,210);words(c,'CAFE · 24 HRS',x+w-54,wall-7.5,10.5,gold,90);
 for(const p of b.panes){box(c,p.x-3,p.y-4,p.w+6,p.h+7,'#3a444d',1);const g=c.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,'#9fc3cc');g.addColorStop(1,'#6f97a4');c.fillStyle=g;c.fillRect(p.x,p.y,p.w,p.h);shape(c,[[p.x+6,p.y+p.h],[p.x+30,p.y],[p.x+42,p.y],[p.x+18,p.y+p.h]],'#ffffff44');for(let k=1;k<p.n;k++)box(c,p.x+p.w*k/p.n-1,p.y,2,p.h,'#3a444d',0);}
 for(const [u,v,q,col,t] of [[11308,290,26,'#d8343d','PIES'],[11336,296,22,gold,'2 FOR 3'],[11364,290,22,'#3f7f6a','ICE'],[11541,290,26,gold,'COFFEE'],[11569,296,28,'#d8343d','MILK?'],[11599,290,26,'#2f6fb5','DE-ICER']]){box(c,u,v,q,15,col,1);words(c,t,u+q/2,v+7.8,6.8,col===gold?'#23282e':'#fff',q-2);}
 box(c,d.x-40,d.y-50,80,50,'#2f3942',1);for(const s of [-1,1]){box(c,d.x+(s<0?-36:2),d.y-46,34,46,'#a9c9d1',1);line(c,d.x+s*5,d.y-28,d.x+s*5,d.y-14,'#3a444d',2.4);}words(c,'PUSH',d.x-19,d.y-34,7,'#d8343d');words(c,'PULL',d.x+19,d.y-34,7,'#d8343d');box(c,d.x-46,d.y-1,92,6,'#cfc9ba',1);
 // Cash machine, logs, ice, gas bottles, papers.
 box(c,11511,288,22,34,'#3f5f86',2);box(c,11514,292,16,10,'#8fd0c8',1);for(let k=0;k<6;k++)dot(c,11517+k%3*5,308+Math.floor(k/3)*5,1.5,'#e6e2d2');
 box(c,11397,335,34,16,'#0000002a',1);box(c,11394,328,34,20,'#8a6748',1);for(let k=0;k<8;k++){dot(c,11399+k%4*8,333+Math.floor(k/4)*8,3.7,'#c99a63');dot(c,11399+k%4*8,333+Math.floor(k/4)*8,1.7,'#8a6035');}
 box(c,11603,334,40,22,'#0000002a',1);box(c,11600,328,40,22,'#59656e',1);for(let k=0;k<4;k++){dot(c,11606+k*9.4,339,4.4,k%2?'#c8322a':'#2f6fb5');dot(c,11606+k*9.4,338,2,'#e8ecec');}line(c,11600,328,11640,328,'#a9b4b9',2);
}
function pump(c,p){
 const {x,y,n}=p;box(c,x-12,y-8,30,22,'#1f2a3140',3);box(c,x-14,y-30,28,40,'#d8d8d0',3);box(c,x-14,y-30,28,11,navy,3);star(c,x,y-24.5,4.6);box(c,x-10,y-17,20,11,'#1f2a31',1);words(c,['£78.40','£50.01','£92.17','£20.00','£61.99','£7.03'][n-1],x,y-11.3,5.6,'#ffb52e',18);
 for(const s of [-1,1]){c.strokeStyle='#20262c';c.lineWidth=2;c.beginPath();c.moveTo(x+s*14,y-22);c.bezierCurveTo(x+s*24,y-16,x+s*23,y+8,x+s*15,y+2);c.stroke();box(c,x+s*14-2.5,y-8,5,9,s<0?'#3f9c5a':'#23282e',1);}
 box(c,x-9,y-2,18,8,'#b7bcb8',1);words(c,String(n),x,y+2.4,8,'#23282e');
}
export function drawStopStructures(c,a){
 if(!seen(STOP,a,80))return;shop(c);for(const p of PUMPS)pump(c,p);
 // Jet wash: two splash walls and a lance on a boom.
 const w=WASH;box(c,w.x+4,w.y+6,w.w,14,'#1f2a3138',2);for(const u of [0,w.w-10]){box(c,w.x+u+4,w.y+6,10,w.h,'#1f2a3138',1);box(c,w.x+u,w.y-16,10,w.h+16,'#3f8fb0',1);box(c,w.x+u,w.y-16,4,w.h+16,'#7fc3da',0);}box(c,w.x,w.y-16,w.w,30,'#3f8fb0',2);box(c,w.x,w.y-16,w.w,6,'#7fc3da',1);words(c,'JET WASH',w.x+w.w/2,w.y+3,15,'#fff',120);box(c,w.x+w.w-28,w.y+22,16,26,gold,2);box(c,w.x+w.w-25,w.y+26,10,7,'#23282e',1);c.strokeStyle='#23282e';c.lineWidth=2.4;c.beginPath();c.moveTo(w.x+w.w-24,w.y+46);c.bezierCurveTo(w.x+90,w.y+90,w.x+112,w.y+44,w.x+66,w.y+70);c.stroke();line(c,w.x+66,w.y+70,w.x+44,w.y+78,'#8f9ca3',3);
 const p=AIR;box(c,p.x-21,p.y-8,48,20,'#1f2a3138',2);box(c,p.x-24,p.y-26,22,34,'#c8322a',2);box(c,p.x+2,p.y-26,22,34,'#2f6fb5',2);words(c,'AIR',p.x-13,p.y-16,8,'#fff');words(c,'H2O',p.x+13,p.y-16,8,'#fff');dot(c,p.x-13,p.y-4,5,'#f6f1e3');line(c,p.x-13,p.y-4,p.x-10,p.y-7,'#23282e',1.4);box(c,p.x+9,p.y-7,8,8,'#dfe6e8',1);
 for(const [x,y] of [[11676,186],[11752,186]]){box(c,x+4,y+4,54,18,'#1f2a3130',2);box(c,x-2,y,58,5,'#6d4f35',1);box(c,x-2,y+22,58,5,'#6d4f35',1);box(c,x,y+6,54,14,'#9b7249',1);line(c,x,y+13,x+54,y+13,'#7a5736',1.2);}
 for(const [x,q] of [[11742,'#3f6b4f'],[11768,'#30363d'],[11794,'#3f6c9c']]){box(c,x+3,240,20,24,'#1f2a3130',2);box(c,x,234,20,26,shade(q,-.25),2);box(c,x,234,20,14,q,2);line(c,x+3,246,x+17,246,'#ffffff40',1.4);}
}
function canopy(c){
 const f=FORECOURT,x=f.x,y=f.y-f.rise,w=f.w,h=f.h;for(const p of LEGS){box(c,p.x-7,y+h-24,14,Math.max(4,p.y-(y+h-24)),'#c9cfd1',1);box(c,p.x-7,y+h-24,5,Math.max(4,p.y-(y+h-24)),'#eef1f1',0);}
 box(c,x,y,w,h-20,'#8f9aa1',3);box(c,x+5,y+5,w-10,h-30,'#a7b1b6',2);c.strokeStyle='#929da3';c.lineWidth=2;c.beginPath();for(let u=x+24;u<x+w-8;u+=24){c.moveTo(u,y+6);c.lineTo(u,y+h-26);}c.stroke();for(const [u,v] of [[.2,.35],[.8,.35],[.5,.6]]){box(c,x+w*u-13,y+h*v-9,26,18,'#6d787f',2);box(c,x+w*u-11,y+h*v-8,22,12,'#bcc5c9',1);}
 box(c,x-3,y+h-24,w+6,28,navy,2);box(c,x-3,y+h-3,w+6,5,gold,0);wardstar(c,x+82,y+h-11,1);words(c,'FUEL FOR HEROES',x+w-82,y+h-11,12,gold,130);
}
function totem(c,lit){
 const {x,y,h}=TOTEM;oval(c,x+4,y+4,38,8,'#1f2a3140');for(const u of [-24,16])box(c,x+u,y-28,8,30,'#8b979e',1);box(c,x-34,y-h,68,h-24,'#c9cfd1',4);box(c,x-31,y-h+3,62,h-30,navy,3);star(c,x,y-h+24,16);words(c,'WARDSTAR',x,y-h+49,10.5,cream,56);
 for(const [i,[t,q,col]] of [['UNLEADED','146.9','#3f9c5a'],['DIESEL','153.9','#23282e'],['PREMIUM','OUCH','#c8322a']].entries()){const v=y-h+60+i*28;box(c,x-28,v,56,25,'#f3f0e6',1);box(c,x-28,v,56,8,col,1);words(c,t,x,v+4.3,6,'#fff',50);words(c,q,x,v+16.8,13,lit?'#d8541f':'#23282e',50);}
}
export function drawStopForeground(c,g,a,time){
 if(!seen({x:STOP.x-20,y:STOP.y-40,w:STOP.w+40,h:STOP.h+60},a,40))return;const lit=g.clock.light.dark>.3&&!BLACKOUT.on,cap=g.clock.light.wet,f=FORECOURT;
 for(const s of STOP_FENCES)fence(c,s,'rail',a);
 if(seen({x:f.x,y:f.y-f.rise,w:f.w,h:f.h+80},a,30)){const k=standing(c,g,'forecourt',f.x-8,f.y-f.rise-6,f.w+16,f.h+f.rise+4,f.y+f.h-f.rise+16,canopy);if(cap>.05){c.globalAlpha=k*cap*.94;box(c,f.x+2,f.y-f.rise+1,f.w-4,f.h-27,'#eef4f8',7);c.globalAlpha=1;}}
 for(const p of STOP_FLOODS)if(about(p,a,40,150,40,20))sceneryLayer(c,g.scenery,p,k=>flood(k,p));
 if(about(TOTEM,a,60,200,60,20)){standing(c,g,'totem'+lit,TOTEM.x-44,TOTEM.y-TOTEM.h-6,88,TOTEM.h+22,TOTEM.y-6,q=>totem(q,lit));}
}
export function stopShadow(c,l,a){
 if(!seen(STOP,a,120))return;const f=FORECOURT,h=f.rise*.8,dx=l.x*h,dy=l.y*h;c.save();c.fillStyle='#163342';c.globalAlpha=l.sun*(.22-.07*l.soft);c.fillRect(f.x+dx,f.y+dy,f.w,f.h);c.restore();
}
export function stopLights(n,g,a){
 if(!seen(STOP,a,300))return;const ice='#dfeaff',warm='#ffd49a',f=FORECOURT;
 for(const p of STOP_FLOODS)if(g.scenery.lit(p)){n.point(p.x,p.y+(p.y>600?-80:34),245,ice,.58);n.glow(p.x,p.y-115,32,ice,.5);}
 for(const x of [11190,11380])for(const y of [490,580])n.point(x,y,160,'#f2f6ff',.55);n.glow(f.x+f.w/2,f.y-f.rise+f.h-10,200,'#8fb8ff',.34,24);n.glow(f.x+30,f.y-f.rise+f.h-11,40,gold,.4);
 n.point(STOP_DOOR.x,366,150,warm,.55);n.glow(STOP_SHOP.x+STOP_SHOP.w/2,260,200,'#9cc0ff',.3,20);for(const p of STOP_SHOP.panes)n.glow(p.x+p.w/2,p.y+16,p.w*.7,warm,.5,34);
 n.glow(TOTEM.x,TOTEM.y-90,90,'#ffcf8a',.42,130);n.point(TOTEM.x,TOTEM.y+14,80,warm,.3);n.point(WASH.x+78,WASH.y+70,110,'#bfe6ff',.7);
}
export function stopBare(c,a){
 if(!seen(STOP,a,40))return;const f=FORECOURT;c.save();cleared(c,f.x-10,f.y+14,f.w+20,f.h+8,.94);cleared(c,STOP.x-30,404,700,92,.6);cleared(c,11440,390,190,300,.5);cleared(c,11282,330,370,44,.75,14);
 for(const p of PUMPS)c.fillRect(p.x-20,p.y-31,40,42);c.fillRect(AIR.x-24,AIR.y-26,48,34);c.fillRect(WASH.x,WASH.y-16,WASH.w,30);for(const u of [0,WASH.w-10])c.fillRect(WASH.x+u,WASH.y-16,10,WASH.h+16);c.fillRect(11738,232,80,30);c.fillRect(STOP_SHOP.x-3,248,STOP_SHOP.w+6,24);c.restore();
}
