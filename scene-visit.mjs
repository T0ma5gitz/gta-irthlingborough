// Visiting time. Grandma is behind the glass with a phone to her ear; Charlie
// talks, and meanwhile everybody has a very good look at the room.
import {VISIT_CHAT,VISIT_FINDS,VISIT_END} from './act-two-script.mjs?v=114';
import {portraitOf} from './brother-look.mjs?v=114';
import {box,line,dot,oval,shape,hatch,words} from './east-kit.mjs?v=114';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const W=3400,H=700,MID=1700,dark='#26313a',cream='#f3efe2';
export const FINDS=[{id:'map',x:360,y:236,w:300,h:220},{id:'power',x:790,y:300,w:270,h:330},{id:'gates',x:2800,y:250,w:480,h:300}];
export const VISIT={warn:1.35,watch:1.7,front:210,strikes:3};
let bust=null;
// Her own portrait, let out of its circle.
function grandma(){if(bust)return bust;bust={};fetch(portraitOf('grandma')+'?v=112').then(r=>r.text()).then(t=>{const im=new Image();im.onload=()=>{bust.im=im;};im.src='data:image/svg+xml,'+encodeURIComponent(t.replace('<g clip-path="url(#portrait-circle)">','<g>').replace(/<path fill="#afc7c5"[^>]*\/>/,'').replace('viewBox="0 0 96 96"','viewBox="0 0 96 96" width="768" height="768"'));}).catch(()=>{bust=null;});return bust;}
export class VisitScene{
 constructor(layer){this.l=layer;grandma();this.x=MID;this.v=0;this.t=0;this.found=new Set();this.strikes=0;this.mode='in';this.eye=0;this.watch=null;this.next=5.5;this.red=0;this.flash={};this.mouth=null;}
 canSkip(){return this.mode!=='look';}
 step(dt){
  this.t+=dt;const l=this.l,s=l.sound;this.red=Math.max(0,this.red-dt);for(const k in this.flash)this.flash[k]+=dt;
  if(this.mode==='in'){l.fade(1-ease(this.t/.8));if(this.t>1.2){this.mode='chat';l.talk(VISIT_CHAT,()=>this.look());}}
  else if(this.mode==='look'){
   const k=(l.keys.has('right')?1:0)-(l.keys.has('left')?1:0);if(k)this.v+=(k*1150-this.v)*Math.min(1,dt*9);
   if(!l.drag||k)this.x+=this.v*dt;this.v*=Math.exp(-dt*(l.drag?14:4.2));
   if(!l.speech)this.guard(dt);
   if(this.back)this.home(dt);
  }else if(this.mode==='over'){this.home(dt);this.wait-=dt;l.fade(ease(1-Math.abs(this.wait-.8)/.8));if(this.wait<.8&&!this.reset){this.reset=true;this.strikes=0;l.tip('Try again. Look back at Grandma when the guard checks.');}if(this.wait<=0){l.fade(0);this.mode='look';this.reset=false;this.next=5;this.watch=null;}}
  else this.home(dt);
  const half=this.half||760;this.x=clamp(this.x,half,W-half);
  if(this.mode==='out'){this.wait+=dt;l.fade(ease((this.wait-.3)/.8));if(this.wait>1.2)l.finish();}
 }
 home(dt){this.v=0;this.x+=(MID-this.x)*Math.min(1,dt*4.6);if(Math.abs(this.x-MID)<6)this.back=false;}
 look(){this.mode='look';this.next=5;this.l.tip(this.l.touch()?'Drag to look around. Tap anything useful.':'Drag or use ← → to look around. Click anything useful.');}
 // First the eye opens a little: that is the moment to look back at her.
 guard(dt){
  if(!this.watch){this.eye=Math.max(0,this.eye-dt*4);if((this.next-=dt)<=0){this.watch={t:0};this.l.sound.play('look');}return;}
  const w=this.watch;w.t+=dt;this.eye=w.t<VISIT.warn?.42*ease(w.t/.25):Math.min(1,this.eye+dt*6);
  if(w.t>VISIT.warn+.12&&Math.abs(this.x-MID)>VISIT.front){this.caught();return;}
  if(w.t>VISIT.warn+VISIT.watch){this.watch=null;this.next=4.6+Math.random()*3;}
 }
 caught(){this.watch=null;this.strikes++;this.red=.8;this.v=0;this.l.drag=null;this.l.sound.play('caught');if(this.strikes>=VISIT.strikes){this.mode='over';this.wait=2.6;this.l.tip('Visit over.');}else{this.back=true;this.next=4.5;this.l.tip('Caught looking. '+(VISIT.strikes-this.strikes===1?'One more and the visit is over.':'Two more and the visit is over.'));}}
 pan(dx){if(this.mode!=='look'||this.back||this.l.speech)return;const k=this.k||.6;this.x-=dx/k;this.v=clamp(this.v*.5-dx/k*30,-2600,2600);}
 press(){this.v=0;}
 tap(px,py){
  if(this.mode!=='look'||this.back)return;const at=this.point(px,py),key=px===this.l.w/2&&py===this.l.h/2;
  const f=FINDS.find(o=>!this.found.has(o.id)&&(key?Math.abs(at.x-o.x-o.w/2)<330:at.x>o.x-34&&at.x<o.x+o.w+34&&at.y>o.y-34&&at.y<o.y+o.h+34));if(!f)return;
  this.found.add(f.id);this.flash[f.id]=0;this.v=0;this.watch=null;this.eye=0;this.next=3.4;this.l.sound.play('found');this.l.tip(this.found.size<3?this.found.size+' of 3 spotted':'');
  this.l.say(VISIT_FINDS[f.id],{seconds:3.6,then:()=>{if(this.found.size>=3){this.mode='chat';this.l.speech={left:.9,silent:true,then:()=>this.l.talk(VISIT_END,()=>{this.mode='out';this.wait=0;})};}}});
 }
 action(){this.tap(this.l.w/2,this.l.h/2);}
 point(px,py){return {x:(px-this.l.w/2)/this.k+this.x,y:(py-this.oy)/this.k};}
 draw(c,w,h){
  const k=this.k=Math.min(h/H,w/680),t=this.t;this.half=w/2/k;const oy=this.oy=(h-H*k)*.42;c.fillStyle='#c5c7ba';c.fillRect(0,0,w,oy+60);c.fillStyle='#6f7d79';c.fillRect(0,oy+H*k-60,w,h);
  c.save();c.translate(w/2,oy);c.scale(k,k);c.translate(-this.x,0);this.room(c,t);this.booth(c,t);
  for(const f of FINDS)if(this.found.has(f.id)){const a=this.flash[f.id]??9,q=ease(a/.35);c.save();c.globalAlpha=.55+.45*Math.max(0,1-a/2);c.strokeStyle='#ffd257';c.lineWidth=7;c.lineCap='round';c.beginPath();c.ellipse(f.x+f.w/2,f.y+f.h/2,f.w*.62,f.h*.62,-.05,-1.2,-1.2+TAU*1.03*q);c.stroke();c.restore();}
  c.restore();
  // The three of them, from behind, a little nearer than the glass.
  c.save();c.translate(w/2,oy+H*k);c.scale(k,k);c.translate((MID-this.x)*1.12,0);for(const [x,s,coat,shade,hair,hair2] of [[-430,1,'#3b6fc0','#27477c','#e3cb7c','#c9ae5d'],[0,1.1,'#ea7429','#bd5411','#49352e','#33241f'],[430,.88,'#3f8f56','#2c6a3f','#a17e59','#866544']]){c.save();c.translate(x,20);c.scale(s,s);oval(c,0,86,176,112,shade,0);oval(c,0,92,168,108,coat,0);oval(c,0,-34,72,80,hair2,0);oval(c,-4,-40,69,76,hair,0);for(let i=0;i<5;i++)line(c,-40+i*20,-96+Math.abs(i-2)*9,-34+i*18,-40,hair2,3);c.restore();}c.restore();
  this.watcher(c,w,h);
  if(this.red>0){const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(200,30,40,0)');g.addColorStop(1,`rgba(200,30,40,${this.red*.8})`);c.fillStyle=g;c.fillRect(0,0,w,h);}
 }
 room(c,t){
  c.fillStyle='#c5c7ba';c.fillRect(-900,-600,W+1800,1040);c.fillStyle='#7f9a94';c.fillRect(-900,440,W+1800,420);c.fillStyle='#5f7973';c.fillRect(-900,432,W+1800,12);c.fillStyle='#6f7d79';c.fillRect(-900,656,W+1800,500);c.fillStyle='#59656e';c.fillRect(-900,648,W+1800,12);
  c.strokeStyle='#b3b5a7';c.lineWidth=2;c.beginPath();for(let y=52;y<432;y+=62)for(let x=((y/62|0)%2)*70-120;x<W+140;x+=140){c.rect(x,y,140,62);}c.stroke();
  for(const x of [240,1190,2210,3130]){const g=c.createRadialGradient(x,10,4,x,10,330);g.addColorStop(0,'rgba(255,250,224,.55)');g.addColorStop(1,'rgba(255,250,224,0)');c.fillStyle=g;c.fillRect(x-330,-200,660,540);box(c,x-90,-6,180,16,'#8b979e',4);box(c,x-82,4,164,8,'#fffbe4',3);}
  // A framed map: river, one bridge, one road.
  const f=FINDS[0];c.save();c.translate(f.x,f.y);box(c,6,9,f.w,f.h,'#0000002e',5);box(c,0,0,f.w,f.h,'#6b4527',5);box(c,7,7,f.w-14,f.h-14,'#8c5f38',3);box(c,17,17,f.w-34,f.h-34,'#e5e9cd',1);c.beginPath();c.rect(17,17,f.w-34,f.h-34);c.clip();for(const [x,y,r] of [[60,60,30],[250,140,34],[70,170,26],[230,50,20]])dot(c,x,y,r,'#c3d6a6');c.lineCap='round';c.lineWidth=26;c.strokeStyle='#7fb2d2';c.beginPath();c.moveTo(150,0);c.bezierCurveTo(110,70,170,120,128,230);c.stroke();c.lineWidth=7;c.strokeStyle='#d98f4a';c.beginPath();c.moveTo(20,66);c.lineTo(104,62);c.lineTo(166,56);c.lineTo(214,70);c.quadraticCurveTo(262,120,226,176);c.stroke();line(c,110,62,158,57,'#fff',11);line(c,110,62,158,57,'#c8452f',5);box(c,212,166,30,22,'#59656e',2);dot(c,227,177,4,'#c8322a');words(c,'YOU ARE HERE',212,200,11,'#7d2019',110);words(c,'RIVER NENE',86,120,10,'#3f7698',80);c.restore();
  line(c,f.x+90,f.y-4,f.x+f.w/2,f.y-26,'#59656e',2);line(c,f.x+f.w-90,f.y-4,f.x+f.w/2,f.y-26,'#59656e',2);
  // The humming box, with a cable as thick as an arm.
  const p=FINDS[1],hum=this.l.reduced()?0:Math.sin(t*62)*.9;c.save();c.translate(p.x+hum,p.y);c.lineCap='round';for(const [q,a] of [[34,'#15191e'],[24,'#2e363f'],[6,'#59656e']]){c.strokeStyle=a;c.lineWidth=q;c.beginPath();c.moveTo(136,6);c.bezierCurveTo(130,-90,190,-110,186,-190);c.lineTo(186,-520);c.stroke();}for(const y of [-170,-260])box(c,160,y,52,12,'#8b979e',3);box(c,6,9,p.w,p.h-40,'#00000030',8);box(c,0,0,p.w,p.h-40,'#4a555d',8);box(c,8,8,p.w-16,p.h-56,'#8b979e',6);box(c,20,20,p.w-40,p.h-80,'#a6b1b6',4);shape(c,[[134,44],[196,150],[72,150]],'#23282e');shape(c,[[134,56],[186,144],[82,144]],'#f2c230');shape(c,[[138,72],[118,112],[132,112],[124,138],[152,102],[137,102],[146,72]],'#23282e');box(c,54,170,p.w-108,34,'#c8322a',3);words(c,'MAINS SUPPLY',p.w/2,187,18,'#fff',140);for(let i=0;i<4;i++)dot(c,62+i*48,232,8,['#69e07f','#69e07f','#ffb347','#69e07f'][i]);const z=Math.sin(t*5)>-.2?1:.35;c.globalAlpha=z;dot(c,158,232,12,'#ffb34755');c.globalAlpha=1;for(const u of [16,p.w-16])for(const v of [16,p.h-56])dot(c,u,v,4,'#59656e');c.restore();
  if(!this.l.reduced()){c.strokeStyle='#ffffff90';c.lineWidth=3;for(let i=0;i<3;i++){const q=(t*.9+i/3)%1;c.globalAlpha=.5*(1-q);c.beginPath();c.arc(p.x+p.w/2,p.y+130,160+q*46,-.5,.5);c.stroke();c.beginPath();c.arc(p.x+p.w/2,p.y+130,160+q*46,Math.PI-.5,Math.PI+.5);c.stroke();}c.globalAlpha=1;}
  // A lad on another stool, having a much shorter visit.
  box(c,1118,470,8,190,'#59656e',2);
  // The window, and the front gates through it.
  const g=FINDS[2];box(c,g.x-16,g.y-16,g.w+32,g.h+32,'#59656e',5);c.save();c.beginPath();c.rect(g.x,g.y,g.w,g.h);c.clip();const sky=c.createLinearGradient(0,g.y,0,g.y+g.h);sky.addColorStop(0,'#aebfcd');sky.addColorStop(1,'#e8edf0');c.fillStyle=sky;c.fillRect(g.x,g.y,g.w,g.h);c.save();c.translate(g.x,g.y);c.fillStyle='#eef3f6';c.fillRect(0,206,g.w,100);shape(c,[[190,206],[290,206],[340,300],[140,300]],'#8f9296');for(const x of [-10,340])box(c,x,58,150,152,'#8d6a5c',2);for(const x of [-10,340])for(let y=0;y<8;y++)line(c,x,72+y*18,x+150,72+y*18,'#7a5a4e',2);for(const x of [118,326]){box(c,x,28,36,182,'#76564a',2);box(c,x-6,20,48,14,'#eef3f6',3);dot(c,x+18,14,9,'#ffd9a0');}
  box(c,154,58,172,152,'#4a5a73',2);for(const x of [158,242]){box(c,x,62,80,144,'#5f7191',2);for(let i=0;i<3;i++)box(c,x+7,70+i*46,66,38,'#6f82a3',2);hatch(c,x,190,80,14,'#e0b133',8,9);for(const y of [104,150])box(c,x,y,80,7,'#3b4860',0);}for(const [x,y] of [[165,68],[230,68],[249,68],[314,68]])for(let i=0;i<4;i++)dot(c,x,y+i*40,3.4,'#c9d2dc');for(let i=0;i<26;i++){c.strokeStyle='#59656e';c.lineWidth=2.4;c.beginPath();c.arc(-6+i*20,50,12,0,TAU);c.stroke();}
  if(!this.l.reduced())for(let i=0;i<34;i++){const x=(i*97+Math.sin(t+i)*9+t*7)%g.w,y=(i*61+t*(22+i%5*7))%g.h;dot(c,x,y,1.6+i%3*.7,'#fff');}c.restore();for(let i=1;i<6;i++)line(c,g.x+g.w*i/6,g.y,g.x+g.w*i/6,g.y+g.h,dark,11);for(let i=1;i<6;i++)line(c,g.x+g.w*i/6-3,g.y,g.x+g.w*i/6-3,g.y+g.h,'#59656e',3);c.restore();box(c,g.x-26,g.y+g.h+14,g.w+52,16,'#8f8872',3);
  words(c,'KEEP HANDS ON YOUR OWN SIDE',2480,214,19,'#6d7a72',300);
 }
 booth(c,t){
  const L=MID-560,R=MID+560,T=70,B=560;
  // Her side: another wall, another door, and somebody paid to stand by it.
  box(c,L-22,T-22,R-L+44,B-T+60,'#4f3f33',6);c.save();c.beginPath();c.rect(L,T,R-L,B-T);c.clip();c.fillStyle='#b4b7a8';c.fillRect(L,T,R-L,B-T);c.fillStyle='#6f8a84';c.fillRect(L,400,R-L,200);c.fillStyle='#55706a';c.fillRect(L,394,R-L,9);const lamp=c.createRadialGradient(MID,T-30,10,MID,T-30,520);lamp.addColorStop(0,'rgba(255,252,230,.5)');lamp.addColorStop(1,'rgba(255,252,230,0)');c.fillStyle=lamp;c.fillRect(L,T,R-L,B-T);
  box(c,L+70,150,190,430,'#46606f',4);box(c,L+80,160,170,430,'#5f7f95',3);box(c,L+120,196,90,56,'#1f282f',3);for(let i=1;i<5;i++)line(c,L+120+i*18,196,L+120+i*18,252,'#93a0a7',4);dot(c,L+232,380,8,'#d9b45c');
  this.warder(c,MID+392,t);
  const talk=this.l.speech&&!this.l.speech.silent&&this.l.line.querySelector('strong').textContent==='Grandma',b=grandma().im,bob=this.l.reduced()?0:Math.sin(t*1.7)*2.4+(talk?Math.sin(t*11)*2.6:0);
  oval(c,MID,590,230,60,'#00000030',0);if(b)c.drawImage(b,MID-232,B-448+bob,464,464);
  // The phone, and the hand that is holding it.
  c.save();c.translate(MID+122,B-228+bob);c.rotate(.16);c.lineCap='round';c.strokeStyle='#aab4b9';c.lineWidth=7;c.beginPath();c.moveTo(6,74);c.bezierCurveTo(60,140,180,110,226,190);c.stroke();c.strokeStyle='#e9e6dc';c.lineWidth=56;c.beginPath();c.moveTo(34,66);c.quadraticCurveTo(96,150,60,260);c.stroke();c.strokeStyle='#25272d';c.lineWidth=56;c.lineCap='butt';c.setLineDash([15,17]);c.beginPath();c.moveTo(44,82);c.quadraticCurveTo(96,150,60,260);c.stroke();c.setLineDash([]);box(c,-26,-74,40,150,'#1b222b',16);box(c,-38,-82,50,46,'#23282e',16);box(c,-38,44,50,44,'#23282e',16);box(c,-18,-60,8,118,'#3b444d',4);box(c,-22,-22,58,54,'#e6bc9b',20);for(let i=0;i<4;i++)box(c,-32,-24+i*14.5,38,13,'#eec8a9',6.5);c.restore();
  // The glass.
  c.globalAlpha=.16;shape(c,[[L+40,T],[L+190,T],[L-60,B],[L-210,B]],'#fff');shape(c,[[R-330,T],[R-280,T],[R-530,B],[R-580,B]],'#fff');c.globalAlpha=1;c.fillStyle='#bfe3ea14';c.fillRect(L,T,R-L,B-T);for(const y of [0,1,2])for(let i=0;i<7;i++)dot(c,MID-300+i*13-6*(y%2),B-54+y*12,3.4,'#4a5a63');c.restore();
  c.strokeStyle='#26313a';c.lineWidth=5;c.strokeRect(L,T,R-L,B-T);for(const x of [L-22,R+2])box(c,x,T-22,20,B-T+66,'#6d5a48',2);box(c,L-60,B,R-L+120,30,'#a77a4f',4);box(c,L-60,B+26,R-L+120,20,'#7a5a3c',3);box(c,L-50,B+46,R-L+100,76,'#5b4632',2);words(c,'3',R-54,T+34,30,'#5f7973');
  box(c,MID-360,B-12,120,13,'#59656e',3);
 }
 // Looks at his clipboard, and now and again he does not.
 warder(c,x,t){
  const up=ease(this.eye*1.6-.2),y=196;oval(c,x,600,110,30,'#0000002e',0);box(c,x-82,y+142,164,280,'#e9ecec',34);box(c,x-82,y+142,34,250,'#d3d9da',26);shape(c,[[x-22,y+146],[x+22,y+146],[x,y+190]],'#27405c');box(c,x-9,y+168,18,120,'#1d2937',5);for(const s of [-1,1])box(c,x+s*62-22,y+148,44,17,'#27405c',4);
  c.save();c.translate(x,y+84+(1-up)*16);box(c,-22,24,44,46,'#c48f6a',10);oval(c,0,0,56,66,'#d3a07c',0);const d=(1-up)*10;for(const s of [-1,1]){if(up>.5){oval(c,s*21,2,11,8,'#fff4e5',0);dot(c,s*21-3,2,4.6,'#303940');}else line(c,s*21-10,8+d*.3,s*21+10,8+d*.3,'#8d6248',3.6);line(c,s*21-13,-12+d*.5,s*21+13,-13+d*.5,'#5b4636',6);}line(c,-3,8,-8,24,'#a87455',4);shape(c,[[-27,38],[0,28],[27,38],[20,45],[0,40],[-20,45]],'#5b4636');shape(c,[[-62,-20],[-52,-66],[52,-66],[62,-20]],'#26364a');box(c,-62,-26,124,13,'#111a25',4);oval(c,0,-12,52,10+d*.5,'#1c2735',0);dot(c,0,-44,9,'#cfd6d8');c.restore();
  c.save();c.translate(x-16,y+262);c.rotate(-.1);box(c,-56,-36,96,122,'#6b4527',5);box(c,-49,-26,82,106,'#f6f1e3',2);for(let i=0;i<6;i++)line(c,-40,-12+i*15,20-i%2*16,-12+i*15,'#8b979e',3);box(c,-28,-44,40,14,'#8b979e',4);c.restore();for(const [u,v] of [[-72,300],[34,318]])oval(c,x+u,y+v-10,20,17,'#d3a07c',0);
 }
 // Up at the top: an eye, and how many chances are left.
 watcher(c,w,h){
  if(this.mode!=='look'&&this.mode!=='over')return;const y=Math.max(46,h*.13),x=w/2;c.save();c.translate(x,y);
  for(let i=0;i<3;i++){const u=(i-1)*18;dot(c,u,33+34*Math.min(1,this.eye),5.5,i<3-this.strikes?'#fff1e8':'#c8323f');c.strokeStyle='#1b1730';c.lineWidth=1.5;c.stroke();}
  const o=this.eye;if(o>.02){const s=Math.min(1,o*3)*(o>.9&&!this.l.reduced()?1+Math.sin(this.t*16)*.05:1),open=clamp((o-.25)/.75,.24,1),hot=o>.6;c.scale(s*1.25,s*1.25);box(c,-37,-24,74,48,hot?'#c8323fee':'#2c2944ee',24);c.save();c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(0,-26*open,26,0);c.quadraticCurveTo(0,26*open,-26,0);c.closePath();c.fillStyle='#fff';c.fill();c.clip();dot(c,0,0,9,'#59707b');dot(c,0,0,4.6,'#1b1730');dot(c,-3,-3,2,'#fff');c.restore();c.strokeStyle='#1b1730';c.lineWidth=2.4;c.stroke();}
  c.restore();
 }
}
