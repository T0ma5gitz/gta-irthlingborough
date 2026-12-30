import {EAST_SIGNS} from './east-props.mjs?v=145';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {winter} from './season.mjs?v=112';
import {POWER,POWER_HALL,POWER_DOOR,POWER_VENT,POWER_GAP,POWER_BUILDINGS,COOLING,CHIMNEY,COAL,TRANSFORMERS,POWER_FENCES,YARD_FENCES,POWER_FLOODS,POWER_CARS,POWER_VAN,POWER_STACKS,INTERCOM} from './power-plan.mjs?v=122';
import {STACKS} from './stacks-art.mjs?v=139';
import {NEARLY} from './isaac-plan.mjs?v=122';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,slabs,tarmac,hatch,bays,block,bricks,pane,shutter,fan,fence,car,flood,signBoard} from './east-kit.mjs?v=139';
const TAU=Math.PI*2;
// The company mark: a lightning bolt over two river waves.
export function neneLogo(c,x,y,s=1,text=true,ink='#1f5f86'){
 c.save();c.translate(x,y);c.scale(s,s);dot(c,0,0,17,ink);shape(c,[[3,-13],[-8,3],[-1,3],[-4,13],[8,-4],[1,-4]],'#ffd257');
 c.strokeStyle='#d9f0f4';c.lineWidth=2;c.lineCap='round';for(const v of [8,12]){c.beginPath();c.moveTo(-12,v);c.quadraticCurveTo(-8,v-3,-4,v);c.moveTo(5,v);c.quadraticCurveTo(9,v-3,12,v);c.stroke();}
 if(text){words(c,'NENE',50,-7,17,ink,60);words(c,'POWER',52,9,14,'#e08a1e',60);}c.restore();
}
export function drawPowerGround(c,a){
 if(!seen(POWER,a,60))return;
 slabs(c,{x:POWER.x+6,y:POWER.y+6,w:POWER.w-12,h:POWER.h-12},a,{base:'#a7a59b',seed:4});
 // The drive in, the courtyard sweep and a staff car park.
 tarmac(c,{x:9890,y:1886,w:240,h:128,r:0},a);tarmac(c,{x:9886,y:1886,w:118,h:330,r:26},a);tarmac(c,{x:9400,y:2150,w:600,h:128,r:26},a);tarmac(c,{x:9490,y:2270,w:320,h:348,r:18},a);
 c.save();c.setLineDash([18,18]);line(c,9960,1950,10120,1950,'#f3e9c9aa',3);c.setLineDash([]);c.restore();
 bays(c,9530,2492,4,62,112);hatch(c,9486,2096,128,46,'#e0b545aa',22,5);words(c,'KEEP CLEAR',9550,2119,17,'#f4e4b0',120);
 // Pipes run from the towers into the back of the hall.
 for(const t of COOLING)for(const s of [-34,34]){line(c,t.x+s+4,t.y+42,t.x+s+4,1724,'#26323a45',17);line(c,t.x+s,t.y+42,t.x+s,1720,'#5a6871',16);line(c,t.x+s-3,t.y+42,t.x+s-3,1720,'#93a3aa',5);for(let v=t.y+64;v<1716;v+=26)box(c,t.x+s-10,v,20,5,'#47545d',1);}
 for(const t of COOLING){oval(c,t.x+5,t.y+7,t.rx+13,t.ry+13,'#2a363d40');oval(c,t.x,t.y,t.rx+10,t.ry+10,'#8b8c86');oval(c,t.x,t.y,t.rx+2,t.ry+3,'#54717b');for(let k=0;k<26;k++){const u=k*TAU/26;oval(c,t.x+Math.cos(u)*(t.rx-5),t.y+Math.sin(u)*(t.ry-3),8,3,'#8fb3bb66',u);}}
 // Coal: a heap, a halo of dust, and a digger's worth of tracks.
 oval(c,COAL.x,COAL.y+4,COAL.rx+24,COAL.ry+20,'#3b3d4055');oval(c,COAL.x,COAL.y,COAL.rx,COAL.ry,'#24262b');oval(c,COAL.x-8,COAL.y-12,COAL.rx*.72,COAL.ry*.62,'#30333a');oval(c,COAL.x-14,COAL.y-22,COAL.rx*.4,COAL.ry*.32,'#3d4149');
 for(let i=0;i<150;i++){const n=hash(i,33),u=n%628/100,r=Math.sqrt((n>>>9)%1000/1000)*1.1;const x=COAL.x+Math.cos(u)*COAL.rx*r,y=COAL.y+Math.sin(u)*COAL.ry*r;box(c,x-3,y-2,4+n%4,3+n%3,n%4?'#1a1c20':'#5b616c',1);}
 for(const t of TRANSFORMERS){box(c,t.x-t.w/2-10,t.y-8,t.w+20,t.h+18,'#8e8f88',3);}
 // The loose corner Isaac will find: bent mesh and a worn little path.
 for(let i=0;i<8;i++)oval(c,POWER_GAP.x+Math.sin(i*1.3)*5,POWER_GAP.y-44+i*14,7,11,winter?'#8f8a7899':'#8e855f88');
}
function hall(c){
 const b=POWER_HALL,{x,y,w,h,front}=b,wall=y+h-front;block(c,b);
 // Raised clerestory over the turbine line, roof fans and a gantry walkway.
 box(c,x+40,y+92,w-80,62,'#35414a',3);box(c,x+42,y+88,w-84,58,'#77858e',3);for(let u=x+54;u<x+w-70;u+=44)pane(c,u,y+98,32,30,3,'#a4c2ca');
 for(let u=x+70;u<x+w-40;u+=104)fan(c,u,y+46,19);for(let u=x+122;u<x+w-60;u+=208)fan(c,u,y+206,15);
 for(const v of [y+72,y+168])line(c,x+16,v,x+w-16,v,'#4b5760',4);box(c,x+w-92,y+184,62,44,'#4b5862',3);box(c,x+w-89,y+181,56,40,'#8b979d',2);
 bricks(c,x,wall,w,front);c.fillStyle='#d2b48e';c.fillRect(x,wall+2,w,7);c.fillRect(x,y+h-9,w,9);
 box(c,9308,wall+20,34,64,'#3b3431',2);box(c,9311,wall+24,28,56,'#1e2226',1);hatch(c,9308,wall+14,34,8,'#e0b133',9,3);for(const u of [9340,9382,9424,9634,9679,9724,9769,9814,9858])box(c,u-1,wall+9,7,front-18,'#7b5346',0);
 for(const p of POWER_BUILDINGS[0].panes){c.fillStyle='#4b3b36';c.beginPath();c.roundRect(p.x-4,p.y-9,p.w+8,p.h+12,[15,15,1,1]);c.fill();c.fillStyle='#9ab9c2';c.beginPath();c.roundRect(p.x,p.y-5,p.w,p.h+5,[13,13,0,0]);c.fill();c.fillStyle='#4b3b36';c.fillRect(p.x+p.w/2-1,p.y-4,2,p.h+4);for(let v=p.y+13;v<p.y+p.h;v+=15)c.fillRect(p.x,v,p.w,1.6);}
 // Entrance: steps, steel double doors, a lit canopy with the company name.
 const d=POWER_DOOR;box(c,d.x-66,wall+4,132,front-6,'#b79f80',2);box(c,d.x-50,d.y-62,100,62,'#2f3a44',2);
 for(const s of [-1,1]){box(c,d.x+(s<0?-46:2),d.y-58,44,57,'#53636f',1);box(c,d.x+(s<0?-38:10),d.y-50,28,22,'#a7c6cc',1);box(c,d.x+s*7-2,d.y-27,4,12,'#e8dcae',1);}
 box(c,d.x-62,d.y-2,124,7,'#c9c1b0',1);box(c,d.x-70,d.y+4,140,7,'#b3ab9b',1);
 const v=POWER_VENT;box(c,v.x-27,v.y-52,54,42,'#d8a931',2);box(c,v.x-22,v.y-47,44,32,'#2c343c',1);for(let k=0;k<5;k++)box(c,v.x-20,v.y-45+k*6,40,3,'#98a3a8',0);
}
export function drawPowerStructures(c,a){
 if(!seen(POWER,a,60))return;hall(c);
 for(const b of POWER_BUILDINGS.slice(1)){block(c,b);for(const p of b.panes)pane(c,p.x,p.y,p.w,p.h,p.n);}
 shutter(c,9204,2576,78,34,'#a3773f');box(c,10074,2100,20,32,'#48545e',1);dot(c,10079,2118,1.8,'#e9d9a0');
 for(const b of POWER_STACKS)STACKS[b.kind](c,b);
 for(const t of TRANSFORMERS){const x=t.x-t.w/2,y=t.y;box(c,x+5,y+7,t.w,t.h,'#1f2a3144',3);box(c,x,y,t.w,t.h,'#55665f',3);box(c,x+3,y+3,t.w-6,t.h-18,'#768a80',2);for(let u=x+6;u<x+t.w-6;u+=6)line(c,u,y+6,u,y+t.h-18,'#4d5d56',2);
  for(const u of [12,26,40]){box(c,x+u-4,y+4,8,17,'#8a5a40',2);for(let k=0;k<4;k++)box(c,x+u-6,y+5+k*4,12,2,'#c08a68',1);}shape(c,[[t.x,y+t.h-14],[t.x-9,y+t.h],[t.x+9,y+t.h]],'#f2c230');line(c,t.x,y+t.h-10,t.x,y+t.h-4,'#22262c',2);}
}
export function drawPowerVan(c,p,time=0,lit=false){
 car(c,p.x,p.y,p.a,'#f2f0ea','van');c.save();c.translate(p.x,p.y);c.rotate(p.a);if(Math.cos(p.a)<0)c.scale(-1,-1);const s=Math.cos(p.a)<0?-1:1;
 neneLogo(c,s<0?-6:-34,0,.52);for(const u of [-9,9]){const on=lit&&Math.sin(time*7+(u>0?Math.PI:0))>0;box(c,s*17-3,u-4,6,8,on?'#ffb52e':'#d07a14',2);if(on)dot(c,s*17,u,9,'#ffb52e55');}c.restore();
}
let puff;
function puffs(){if(puff)return puff;puff=document.createElement('canvas');puff.width=puff.height=128;const p=puff.getContext('2d');for(const [x,y,r,k] of [[64,66,60,.75],[42,54,36,.5],[88,58,38,.5],[62,38,34,.5]]){const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,255,255,${k})`);g.addColorStop(.55,`rgba(250,251,252,${k*.45})`);g.addColorStop(1,'rgba(245,248,250,0)');p.fillStyle=g;p.fillRect(0,0,128,128);}return puff;}
export function steam(c,x,y,size,time,{n=9,rise=250,drift=130,alpha=.62,seed=0,rate=.052}={}){
 for(let i=0;i<n;i++){const t=(time*rate+i/n+seed*.37)%1,s=size*(.6+t*1.75),k=alpha*Math.min(1,t*7)*(1-t)**1.25;c.globalAlpha=k;c.drawImage(puffs(),x+drift*t*t+Math.sin(time*.4+i*2.1)*10*t-s/2,y-rise*t-s/2,s,s*.92);}c.globalAlpha=1;
}
function profile(t,v){const u=v<.68?v/.68:1+(v-.68)/.32;return v<.68?1-.39*Math.sin(u*Math.PI/2):.61+.075*(1-Math.cos((v-.68)/.32*Math.PI/2));}
export function coolingTower(c,t,cap=0){
 const {x,y,rx,ry,h}=t,side=s=>Array.from({length:25},(_,i)=>{const v=i/24;return [x+s*rx*profile(t,v),y-h*v];});
 // Legs: a ring of leaning struts with darkness behind them.
 const legs=26,shell=p=>{c.beginPath();const l=side(-1),r=side(1).reverse();l.forEach(([u,v],i)=>i?c.lineTo(u,v-legs*(1-i/24)):c.moveTo(u,v-legs));r.forEach(([u,v],i)=>c.lineTo(u,v-legs*(i/24)));c.ellipse(x,y-legs,rx,ry,0,0,Math.PI,false);c.closePath();};
 oval(c,x,y,rx,ry,'#2b363c');c.strokeStyle='#b7b4ab';c.lineWidth=5;c.beginPath();for(let k=0;k<=18;k++){const u=Math.PI*k/18,px=x+Math.cos(u)*rx,py=y+Math.sin(u)*ry;c.moveTo(px,py);c.lineTo(x+Math.cos(u+.13)*rx*.985,y-legs+Math.sin(u+.13)*ry*.985);c.moveTo(px,py);c.lineTo(x+Math.cos(u-.13)*rx*.985,y-legs+Math.sin(u-.13)*ry*.985);}c.stroke();
 const g=c.createLinearGradient(x-rx,0,x+rx,0);for(const [k,col] of [[0,'#8f8d87'],[.16,'#c9c6bc'],[.36,'#e9e6db'],[.58,'#d3d0c6'],[.8,'#a5a39c'],[1,'#77767a']])g.addColorStop(k,col);
 shell();c.fillStyle=g;c.fill();c.save();shell();c.clip();
 // Lift rings and rain streaks down the concrete.
 c.strokeStyle='#8a887f42';c.lineWidth=1.6;for(let i=1;i<14;i++){const v=i/14,q=rx*profile(t,v),yy=y-h*v-legs*(1-v);c.beginPath();c.ellipse(x,yy,q,ry*profile(t,v),0,0,Math.PI);c.stroke();}
 for(let k=0;k<22;k++){const n=hash(k,Math.round(x)),u=(n%200-100)/100;c.globalAlpha=.09+(n>>>8)%7/100;const top=y-h+ry*.6*Math.sqrt(1-u*u),len=60+n%150;c.strokeStyle='#4e5356';c.lineWidth=3+n%6;c.beginPath();c.moveTo(x+u*rx*.66,top);c.quadraticCurveTo(x+u*rx*.6,top+len*.5,x+u*rx*.72,top+len);c.stroke();}
 c.globalAlpha=1;c.restore();
 const top=y-h,q=rx*profile(t,1),qy=ry*profile(t,1);oval(c,x,top,q+4,qy+4,'#e9e6db');oval(c,x,top,q-3,qy-2,'#6c6e70');oval(c,x,top+4,q-8,qy-6,'#3b4247');
 if(cap>.05){c.globalAlpha=cap;c.strokeStyle='#fafcfd';c.lineWidth=6;c.beginPath();c.ellipse(x,top-1,q+1,qy+1,0,0,TAU);c.stroke();c.globalAlpha=1;}
}
function beacons(c,time){const {x,y,r,h}=CHIMNEY;for(const v of [.55,.98]){const on=Math.sin(time*2.4)>-.1;for(const s of [-1,1])dot(c,x+s*(r*(1-.38*v)+2),y-h*v,on?3.6:2.4,on?'#ff4a35':'#7e2b24');}}
export function chimney(c){
 const {x,y,r,h}=CHIMNEY;oval(c,x,y,r+9,16,'#77736d');const at=v=>r*(1-.38*v);
 for(let i=0;i<14;i++){const a=i/14,b=(i+1)/14,p=at(a),q=at(b),ya=y-h*a,yb=y-h*b;c.fillStyle=i>=8?(i%2?'#ece6da':'#b8483c'):'#a5644f';c.beginPath();c.moveTo(x-p,ya);c.ellipse(x,ya,p,p*.36,0,Math.PI,0,true);c.lineTo(x+q,yb);c.ellipse(x,yb,q,q*.36,0,0,Math.PI,false);c.closePath();c.fill();}
 const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'#1b202833');g.addColorStop(.3,'#ffffff30');g.addColorStop(.65,'#00000000');g.addColorStop(1,'#12161d66');c.fillStyle=g;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-at(1),y-h);c.lineTo(x+at(1),y-h);c.lineTo(x+r,y);c.fill();
 oval(c,x,y-h,at(1)+3,8,'#6f4a40');oval(c,x,y-h,at(1)-2,5,'#22262b');
}
function gate(c,open){
 const g=POWER.gate,{x}=g,top=g.y-g.half,slide=open*(g.half*2-8);
 // The leaf rolls north along the wall on a toothed rail.
 line(c,x+3,top-128,x+3,g.y+g.half,'#59626a',3);c.save();c.translate(0,-slide);
 for(const v of [top+4,g.y+g.half-6])box(c,x-6,v-30,12,34,'#e0b133',1);line(c,x,top-20,x,g.y+g.half-30,'#e0b133',7);line(c,x,top+2,x,g.y+g.half-6,'#b98b1e',6);
 c.strokeStyle='#8d9aa1';c.lineWidth=2.4;c.beginPath();for(let v=top+10;v<g.y+g.half-8;v+=11){c.moveTo(x-5,v-26);c.lineTo(x+5,v-2);}c.stroke();box(c,x-9,g.y-24,18,27,'#d43f2f',2);box(c,x-6.5,g.y-14,13,5,'#fff',0);c.restore();
 for(const v of [top-6,g.y+g.half+6]){box(c,x-15,v-46,30,56,'#827f7a',2);box(c,x-13,v-50,26,48,'#c7c2b6',2);hatch(c,x-13,v-14,26,12,'#d9a92c',11,4);dot(c,x,v-54,6,'#7a4b10');dot(c,x,v-56,4.5,open>.02&&open<.98?'#ffb52e':'#a8651c');}
}
// Not today, thank you.
function chain(c){
 const g=POWER.gate,x=g.x,y=g.y+g.half-13;c.lineCap='round';for(const [col,w] of [['#2b333a',5.4],['#aeb9be',2.6]]){c.strokeStyle=col;c.lineWidth=w;for(const [r,v] of [[10,-9],[12,0]]){c.beginPath();c.ellipse(x,y+v,r,6,0,0,TAU);c.setLineDash(w<3?[4,3]:[]);c.stroke();}}c.setLineDash([]);
 c.strokeStyle='#5d666c';c.lineWidth=3;c.beginPath();c.arc(x+11,y+4,4.6,Math.PI,0);c.stroke();box(c,x+4,y+4,14,12,'#7b4a10',2);box(c,x+5,y+5,12,10,'#e2a52e',2);dot(c,x+11,y+9.5,1.7,'#3a2608');
}
// Tall things are painted once, then fade while Charlie is behind them.
const sheets=new Map(),veil=new Map();
function sheet(key,x,y,w,h,paint){let s=sheets.get(key);if(!s){const k=2;s=document.createElement('canvas');s.width=w*k;s.height=h*k;const p=s.getContext('2d');p.scale(k,k);p.translate(-x,-y);paint(p);sheets.set(key,s);}return s;}
export function standing(c,g,key,x,y,w,h,foot,paint){
 if(g.felled?.has(key))return 0;
 const p=g.actor,hid=p.x>x+6&&p.x<x+w-6&&p.y>y+20&&p.y<foot,was=veil.get(key)??1,now=was+((hid?.34:1)-was)*.12;veil.set(key,now);
 c.save();c.globalAlpha=now;c.drawImage(sheet(key,x,y,w,h,paint),x,y,w,h);c.restore();return now;
}
export function powerShadow(c,l,a){
 if(!seen(POWER,a,420))return;c.save();c.fillStyle='#163342';c.globalAlpha=l.sun*(.25-.08*l.soft);c.beginPath();
 for(const t of COOLING){const h=t.h*.8,dx=l.x*h,dy=l.y*h;for(let i=0;i<=7;i++){const v=i/7,q=v<.68?1-.39*Math.sin(v/.68*Math.PI/2):.61+.075*(1-Math.cos((v-.68)/.32*Math.PI/2));c.moveTo(t.x+dx*v+t.rx*q,t.y+dy*v);c.ellipse(t.x+dx*v,t.y+dy*v,t.rx*q,t.ry*q*1.5,0,0,TAU);}}
 const p=CHIMNEY,h=p.h*.8,n=Math.hypot(l.x,l.y)||1,ux=-l.y/n,uy=l.x/n;c.moveTo(p.x+ux*p.r,p.y+uy*p.r);c.lineTo(p.x-ux*p.r,p.y-uy*p.r);c.lineTo(p.x+l.x*h-ux*17,p.y+l.y*h-uy*17);c.lineTo(p.x+l.x*h+ux*17,p.y+l.y*h+uy*17);c.fill();c.restore();
}
export function drawPowerForeground(c,g,a,time){
 if(!seen({x:POWER.x-40,y:1180,w:POWER.w+120,h:POWER.h+300},a,40))return;
 const cap=winter?g.clock.light.wet:0,still=c.still,t=still?20:time;
 for(const s of POWER_FENCES.slice(0,1))fence(c,s,'high',a);
 const ch=CHIMNEY;standing(c,g,'chimney',ch.x-46,ch.y-ch.h-14,92,ch.h+40,ch.y-10,chimney);if(!g.felled)beacons(c,t);
 for(const [i,q] of COOLING.entries()){const k=standing(c,g,'tower'+i,q.x-q.rx-10,q.y-q.h-54,q.rx*2+20,q.h+q.ry+68,q.y,p=>coolingTower(p,q));if(cap>.05){const u=q.rx*.685+1,v=q.ry*.685+1;c.globalAlpha=cap*k;c.strokeStyle='#fafcfd';c.lineWidth=6;c.beginPath();c.ellipse(q.x,q.y-q.h-1,u,v,0,0,TAU);c.stroke();c.globalAlpha=1;}}
 c.save();if(!g.felled)for(const [i,q] of COOLING.entries())steam(c,q.x,q.y-q.h+4,172,t,{seed:i,alpha:.9,n:13,rise:290,drift:165});if(!g.felled)steam(c,CHIMNEY.x,CHIMNEY.y-CHIMNEY.h,46,t,{n:7,rise:130,drift:150,alpha:.42,rate:.09});c.restore();
 if(cap>.05)coalInSnow(c,cap);
 // Conveyor from the coal heap up into the boiler house.
 line(c,COAL.x+6,COAL.y-20,9334,2078,'#1f2a3138',20);for(const v of [.2,.55,.85]){const x=COAL.x+(9325-COAL.x)*v,y=COAL.y-26+(2050-COAL.y+26)*v;line(c,x-8,y,x-12,y+26,'#56616a',3);line(c,x+8,y,x+12,y+26,'#56616a',3);}
 line(c,COAL.x,COAL.y-30,9325,2050,'#4d5963',21);line(c,COAL.x,COAL.y-30,9325,2050,'#23272d',12);for(let k=0;k<7;k++){const u=((still?0:time*.11)+k/7)%1,x=COAL.x+(9325-COAL.x)*u,y=COAL.y-30+(2050-COAL.y+30)*u;oval(c,x,y,6,4,'#4a4f58');}
 for(const s of YARD_FENCES)fence(c,s,'mesh',a);
 sceneryLayer(c,g.scenery,EAST_SIGNS.danger,c=>signBoard(c,9892,2268,196,'DANGER OF DEATH','KEEP OUT',{face:'#f0c22f',ink:'#22262c',trim:'#2b3037',h:44,size:19}));
 for(const s of POWER_FENCES.slice(1))fence(c,s,'high',a);
 // Bent mesh peeled back at the gap.
 const p=POWER_GAP,rag=(x,y,s)=>{c.strokeStyle='#9eabb0';c.lineWidth=1.6;c.beginPath();for(let k=0;k<5;k++)for(const d of [-1,1]){c.moveTo(x+d*(15-k*2.4)*s,y-30*s+k*2);c.quadraticCurveTo(x+d*(17-k*2)*s,y-10*s,x+d*(23-k*4)*s,y+(6-k*1.5)*s);}c.stroke();};
 rag(p.x,p.y,1);
 // Two places along the side where somebody else had a go, and gave up.
 for(const q of NEARLY){const s=q.size,r=15*s;c.fillStyle='#10181cb0';c.beginPath();c.ellipse(q.x,q.y-r*1.1,4.5,r,0,0,TAU);c.fill();c.strokeStyle='#c3cdd1';c.lineWidth=1.5;c.beginPath();for(let k=0;k<5;k++){const v=q.y-r*2+k*r*.46;c.moveTo(q.x,v);c.quadraticCurveTo(q.x+9*s,v+(k-2)*2,q.x+15*s+k%2*3,v+(k-2)*4);}c.stroke();}
 const open=g.east?.gates.power||0;gate(c,open);if(open<.03&&g.story?.two?.powerShut)chain(c);
 // Main canopy, over the doorstep.
 const d=POWER_DOOR;box(c,d.x-84,d.y-94,168,34,'#28333c',3);box(c,d.x-82,d.y-92,164,29,'#e9e5d8',2);neneLogo(c,d.x-40,d.y-78,.74);
 const i=INTERCOM;box(c,i.x-3,i.y-34,6,36,'#626e76',1);box(c,i.x-10,i.y-52,20,27,'#3a454e',3);box(c,i.x-7,i.y-48,14,8,'#a9d1c5',1);for(const v of [0,4,8])line(c,i.x-5,i.y-37+v,i.x+5,i.y-37+v,'#87949b',1.4);dot(c,i.x,i.y-23+0,0.1,'#000');dot(c,i.x+5,i.y-28,2,'#ff5a3c');
 sceneryLayer(c,g.scenery,EAST_SIGNS.power,c=>signBoard(c,10170,1770,150,'NENE POWER','KEEPING THE LIGHTS ON',{face:'#1f5f86',h:58,size:20}));
 for(const q of POWER_FLOODS)sceneryLayer(c,g.scenery,q,k=>flood(k,q));
}
export function drawPowerActors(c,g,a,time){if(about(POWER_VAN,a,80))drawPowerVan(c,POWER_VAN,time,g.clock.light.dark>.35);}
export function powerLights(n,g,a,time){
 if(!seen(POWER,a,420))return;const ice='#cfe4ff',warm='#ffc783';
 for(const p of POWER_FLOODS)if(g.scenery.lit(p)){n.point(p.x,p.y-108,235,ice,.92);n.glow(p.x,p.y-115,34,ice,.5);}
 // Uplights make the towers loom.
 for(const t of COOLING){n.point(t.x,t.y+24,215,warm,.8);for(const s of [-1,1])n.glow(t.x+s*70,t.y-40,95,warm,.26,130);n.glow(t.x,t.y-150,110,'#ffdcae',.17,150);n.glow(t.x,t.y-t.h,86,'#ffd9a8',.2,40);}
 n.glow(CHIMNEY.x,CHIMNEY.y-60,40,warm,.3,110);if(Math.sin(time*2.4)>-.1)for(const v of [.55,.98])n.glow(CHIMNEY.x,CHIMNEY.y-CHIMNEY.h*v,46,'#ff3b28',.5);
 n.point(POWER_DOOR.x,POWER_DOOR.y+26,190,warm,.95);n.glow(POWER_DOOR.x,POWER_DOOR.y-78,96,'#fff3d2',.4,28);n.point(POWER.gate.x,POWER.gate.y,190,ice,.75);n.glow(INTERCOM.x,INTERCOM.y-44,13,'#a7ffe0',.6);
}
// Lying snow hides the ground, but a heap this size still stands up out of it.
function coalInSnow(c,cap){
 const q=COAL;c.save();c.globalAlpha=Math.min(1,cap*1.6);oval(c,q.x+5,q.y+9,q.rx+5,q.ry+5,'#5f728655');oval(c,q.x,q.y,q.rx,q.ry,'#24262b');
 for(let i=0;i<60;i++){const u=hash(i,51)%628/100,r=.9+(hash(i,52)%16)/100;box(c,q.x+Math.cos(u)*q.rx*r-3,q.y+Math.sin(u)*q.ry*r-2,5+i%4,4+i%3,i%4?'#1a1c20':'#4a4f59',1);}
 // Snow settles in patches, thickest up the sheltered side.
 c.globalAlpha=cap;for(const [x,y,u,v,k] of [[-48,-14,30,17,'#dfe8ef'],[-20,-34,36,15,'#eef4f8'],[26,-36,30,13,'#eef4f8'],[56,-12,22,16,'#dfe8ef'],[-24,-6,34,18,'#f6fafc'],[18,-14,26,15,'#f6fafc'],[-54,16,18,10,'#d3dee7'],[-14,22,24,10,'#d3dee7'],[34,20,26,11,'#d3dee7'],[4,42,18,6,'#c9d5df']])oval(c,q.x+x,q.y+y,u,v,k,x*.002);
 for(let i=0;i<46;i++){const u=hash(i,61)%628/100,r=.2+(hash(i,62)%72)/100;box(c,q.x+Math.cos(u)*q.rx*r,q.y-4+Math.sin(u)*q.ry*r,4+i%5,3+i%4,i%3?'#24262b':'#3d4149',1);}
 c.restore();
}
// Walls, cars and coal that lying snow must leave showing.
export const POWER_BARE=[...TRANSFORMERS.map(t=>({x:t.x-t.w/2,y:t.y,w:t.w,h:t.h})),];
export function powerSnow(c,a){for(const t of COOLING){c.beginPath();c.ellipse(t.x,t.y,t.rx+3,t.ry+4,0,0,TAU);c.fill();}c.beginPath();c.ellipse(COAL.x-6,COAL.y+8,COAL.rx*.86,COAL.ry*.8,0,0,TAU);c.fill();}
