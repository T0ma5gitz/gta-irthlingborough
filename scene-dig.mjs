// Pitch black, and somebody digging. Every dig lets in a little more light, so
// it is a while before anybody can say who this is or where she is going.
import {DIG_LINES} from './act-two-script.mjs?v=129';
const TAU=Math.PI*2,A=-2.45,COS=Math.cos(A),SIN=Math.sin(A),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const box=(c,x,y,w,h,k,r=2)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
export const DIGS=9,STEP=34;
// How far the light reaches after each dig, and how strong it is.
const REACH=[0,16,30,54,82,116,156,212,290,470],GLOW=[0,.5,.62,.7,.78,.84,.9,.95,1,1];
const KIND=['','scrape','scrape','soil','scrape','clang','scrape','rumble','scrape','stones'];
export class DigScene{
 constructor(layer){
  this.l=layer;this.n=0;this.wait=1.6;this.swing=0;this.light=0;this.glow=0;this.move=0;this.crumbs=[];this.breath=.5;this.drip=2.4;this.nudge=0;this.end=0;this.rumbling=0;layer.sound.loadJingle();
  this.dark=document.createElement('canvas');
 }
 action(){
  if(this.wait>0||this.n>=DIGS)return;const n=++this.n,s=this.l.sound;this.swing=.0001;this.hit=false;this.wait=DIG_LINES[n]?2.1:.95;
  if(n===7){this.wait=2.4;}
 }
 canSkip(){return false;}
 strike(){
  const n=this.n,s=this.l.sound,kind=KIND[n];this.hit=true;this.nudge=kind==='clang'?7:3.5;
  s.play(kind==='rumble'?'scrape':kind,{rate:.94+rnd(n)*.14});if(kind!=='scrape'&&kind!=='rumble')s.play('scrape',{level:.5});
  if(kind==='rumble')setTimeout(()=>{if(this.l.scene===this){s.play('rumble');this.rumbling=3;}},420);
  if(kind==='clang')this.spark=.5;if(kind==='stones')this.end=.0001;
  for(let i=0;i<(kind==='soil'?30:kind==='stones'?46:16);i++){const a=A+Math.PI+(rnd(n*50+i)-.5)*2.5,v=30+rnd(n*31+i*3)*90;this.crumbs.push({x:COS*74+(rnd(i+n)-.5)*50,y:SIN*74+(rnd(i*7+n)-.5)*50,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:1.3+rnd(i*3)*3.6,t:.7+rnd(i*9)*.7,k:rnd(i*11)>.5?'#7a5c42':'#5b4230'});}
  if(DIG_LINES[n])setTimeout(()=>{if(this.l.scene===this)this.l.say(['Grandma',DIG_LINES[n]],{seconds:3,plain:true});},n===8?620:420);
 }
 step(dt){
  const s=this.l.sound;this.wait-=dt;this.nudge=Math.max(0,this.nudge-dt*22);this.spark=Math.max(0,(this.spark||0)-dt);this.rumbling=Math.max(0,this.rumbling-dt);
  if(this.swing){this.swing+=dt;if(this.swing>.24&&!this.hit)this.strike();if(this.swing>.62)this.swing=0;}
  const want=this.end?REACH[9]:REACH[this.n]*(this.hit===false?0:1)||(this.n?REACH[this.n-1]:0);this.light+=(want-this.light)*Math.min(1,dt*(this.end?.9:3.4));this.glow+=((GLOW[this.n]||0)-this.glow)*Math.min(1,dt*3);
  if(this.hit)this.move+=(this.n*STEP-this.move)*Math.min(1,dt*2.6);
  for(const p of this.crumbs){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*3;p.vy*=1-dt*3;p.t-=dt;}this.crumbs=this.crumbs.filter(p=>p.t>0);
  if((this.breath-=dt)<=0){this.out=!this.out;s.play(this.out?'breathOut':'breathIn',{level:.8+Math.min(.5,this.n*.06),rate:1+this.n*.012});this.breath=this.out?1.55:1.12;}
  if((this.drip-=dt)<=0){s.play('drip',{level:.5+Math.random()*.5,rate:.9+Math.random()*.25});this.drip=3.2+Math.random()*3.6;}
  this.l.act(this.n<DIGS&&this.l.t>1.5?'DIG':'',this.wait>0);
  if(this.end){this.end+=dt;this.l.fade(ease((this.end-3)/.9));if(this.end>4){this.l.finish();}}
 }
 earth(){
  if(this.tile)return this.tile;const t=this.tile=document.createElement('canvas');t.width=t.height=512;const c=t.getContext('2d');c.fillStyle='#4a3427';c.fillRect(0,0,512,512);
  const spot=(x,y,r,k,a)=>{c.globalAlpha=a;for(const u of [-512,0,512])for(const v of [-512,0,512])if(x+u>-r&&x+u<512+r&&y+v>-r&&y+v<512+r)dot(c,x+u,y+v,r,k);};
  for(let i=0;i<150;i++)spot(rnd(i)*512,rnd(i+.4)*512,16+rnd(i+.8)*40,['#3a281d','#5d4331','#553c2b'][i%3],.16);for(let i=0;i<520;i++)spot(rnd(i+9)*512,rnd(i+9.3)*512,1+rnd(i+9.7)*3.4,['#2f2018','#77583f','#8d7259','#63493a'][i%4],.6);
  for(let i=0;i<26;i++){const x=rnd(i+77)*512,y=rnd(i+77.4)*512,r=5+rnd(i+77.8)*9;spot(x+1.5,y+2.5,r,'#22160f',.5);spot(x,y,r,['#8b8078','#75695f','#9b9087'][i%3],1);spot(x-r*.3,y-r*.3,r*.4,'#c2b8ac',.4);}
  c.globalAlpha=1;return t;
 }
 draw(c,w,h){
  const k=clamp(Math.min(w/360,h/330),.95,2.1),cx=w*.55,cy=h*.56,t=this.l.t,jig=this.l.reduced()?0:this.nudge,sh=this.l.reduced()?0:this.rumbling>0?Math.sin(t*70)*1.3*Math.min(1,this.rumbling):0;
  c.save();c.translate(cx+COS*jig+sh,cy+SIN*jig+sh*.6);c.scale(k,k);
  const px=-COS*this.move,py=-SIN*this.move,tile=this.earth(),R=Math.hypot(w,h)/k;
  c.save();c.translate(px%512,py%512);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-R-512,-R-512,R*2+1024,R*2+1024);c.restore();
  // The tunnel she has come up, all the way back down to the south-east.
  c.save();c.rotate(A);c.lineCap='round';const wob=(x,y)=>Math.sin((x-this.move)*.031+y)*5;
  const wall=(half,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(62,-half*.72);for(let x=50;x>-R-80;x-=20)c.lineTo(x,-half-wob(x,0));for(let x=-R-80;x<=50;x+=20)c.lineTo(x,half+wob(x,2));c.lineTo(62,half*.72);c.quadraticCurveTo(78,0,62,-half*.72);c.fill();};
  wall(59,'#2a1b13');wall(52,'#7b5d45');wall(43,'#8b6c51');
  const track=((this.move%92)+92)%92;
  // Bed slats, holding up what they can.
  for(let x=-34-track;x>-R-60;x-=92){box(c,x+3,-58,11,118,'#0000003a',2);box(c,x,-60,11,120,'#a07b50',2);box(c,x+2,-58,3,116,'#c29a68',1);dot(c,x+5.5,-52,1.6,'#4d3a28');dot(c,x+5.5,52,1.6,'#4d3a28');}
  for(let i=0;i<40;i++){const x=-(((i*37.3+this.move)%(R+60)));dot(c,x+44,Math.sin(i*5.1)*38,1.6+rnd(i)*2.4,i%2?'#5e4431':'#a88b6c');}
  c.restore();
  for(const p of this.crumbs){c.globalAlpha=clamp(p.t*3);dot(c,p.x,p.y,p.s,p.k);}c.globalAlpha=1;
  this.her(c,t);
  if(this.end){const f=ease(this.end/1.5);c.save();c.rotate(A);c.fillStyle='#fff';c.globalCompositeOperation='lighter';const g=c.createLinearGradient(72,0,-300,0);g.addColorStop(0,`rgba(226,238,255,${.95*f})`);g.addColorStop(.35,`rgba(186,208,246,${.38*f})`);g.addColorStop(1,'rgba(150,180,230,0)');c.fillStyle=g;c.beginPath();c.moveTo(74,-7-f*13);c.lineTo(-330,-50-f*110);c.lineTo(-330,50+f*110);c.lineTo(74,7+f*13);c.fill();const q=c.createRadialGradient(72,0,1,72,0,30+f*70);q.addColorStop(0,`rgba(255,255,255,${f})`);q.addColorStop(1,'rgba(214,230,255,0)');c.fillStyle=q;c.fillRect(-60,-130,260,260);c.restore();}
  c.restore();
  this.shadow(c,w,h,cx,cy,k);
  // Before there is any light at all, just the edge of the blade.
  const gl=this.n?Math.max(this.n===1&&!this.hit?0:.24,1-Math.abs(this.swing-.25)*7):0;if(gl>0&&this.n&&this.n<5){c.save();c.translate(cx,cy);c.scale(k,k);c.rotate(A);const x=this.reach()+54;c.globalAlpha=clamp(gl)*(this.n===1?.95:.7);c.strokeStyle='#f3f8ff';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(x,-13);c.lineTo(x+1,9);c.stroke();dot(c,x,-10,1.9,'#fff');c.restore();}
  if(this.spark>0){c.save();c.translate(cx+COS*82*k,cy+SIN*82*k);c.strokeStyle='#ffd98a';c.lineWidth=2;c.globalAlpha=clamp(this.spark*3);for(let i=0;i<9;i++){const a=i*.7+.3,r=(.5-this.spark)*90;c.beginPath();c.moveTo(Math.cos(a)*(r+5),Math.sin(a)*(r+5));c.lineTo(Math.cos(a)*(r+15),Math.sin(a)*(r+15));c.stroke();}c.restore();}
 }
 reach(){const s=this.swing;return s?s<.16?-11*ease(s/.16):s<.27?-11+39*ease((s-.16)/.11):28*(1-ease((s-.27)/.35)):Math.sin(this.l.t*1.9)*1.1;}
 her(c,t){
  const r=this.reach();c.save();c.rotate(A);c.fillStyle='#00000044';c.beginPath();c.ellipse(-8,7,34,29,0,0,TAU);c.fill();
  const lean=r*.22;for(const [y,d] of [[-12,-r*.1],[12,r*.1]]){box(c,-46+d,y-6,34,12,'#ece9df',5);for(let i=0;i<4;i++)box(c,-43+d+i*8,y-6,3.6,12,'#25272d',0);box(c,-55+d,y-6,13,12,'#3a3430',5);}
  c.translate(lean,0);
  // A dinner tray tied to a chair leg. It does the job.
  c.save();c.translate(r,0);box(c,-6,-3,46,6,'#6d4425',3);box(c,-6,-2.4,46,2,'#94643a',1);for(let i=0;i<3;i++)box(c,-1+i*12,-3.8,3,7.6,'#7d522f',1);box(c,32,-19,24,38,'#6f7d85',5);box(c,34,-17,20,34,'#aebac0',4);box(c,37,-14,14,28,'#c9d2d6',3);box(c,53,-15,3,30,'#f1f5f7',1);box(c,29,-6,12,12,'#d8d2bf',2);for(let i=0;i<3;i++)box(c,30.5+i*3.4,-6.5,1.6,13,'#8f8772',.5);c.restore();
  c.lineCap='round';for(const [y,hx] of [[-19,r+4],[19,r+20]]){const sx=0,hy=y<0?-3:3;c.strokeStyle='#ece9df';c.lineWidth=12;c.beginPath();c.moveTo(sx,y);c.quadraticCurveTo(sx+14,y*1.1,hx-3,hy+Math.sign(y)*3);c.stroke();c.strokeStyle='#25272d';c.lineWidth=12;c.lineCap='butt';c.setLineDash([3.4,5.4]);c.stroke();c.setLineDash([]);c.lineCap='round';dot(c,hx,hy,5.6,'#e6bc9b');dot(c,hx+1.4,hy-1.2,2.2,'#f3d0b4');}
  c.save();c.beginPath();c.roundRect(-24,-26,40,52,17);c.fillStyle='#ece9df';c.fill();c.clip();c.fillStyle='#25272d';for(let y=-24;y<27;y+=10.4)c.fillRect(-26,y,46,5);c.fillStyle='#00000018';c.fillRect(-26,-28,13,58);c.restore();c.strokeStyle='#33353b';c.lineWidth=1.4;c.beginPath();c.roundRect(-24,-26,40,52,17);c.stroke();
  dot(c,8,0,17,'#e6bc9b');dot(c,5,0,17,'#ded5b8');for(const [x,y,q] of [[-6,-9,8],[-9,2,9],[-4,11,8],[4,-13,7],[7,12,6.5]])dot(c,x,y,q,'#e7dfc6');c.strokeStyle='#bdb292';c.lineWidth=1.1;for(const q of [6,10,14]){c.beginPath();c.arc(1,0,q,1.9,4.4);c.stroke();}dot(c,-15,0,7,'#e7dfc6');dot(c,-15,0,3.4,'#cfc5a5');
  c.restore();
 }
 shadow(c,w,h,cx,cy,k){
  const d=this.dark,s=.5;if(d.width!==Math.ceil(w*s)||d.height!==Math.ceil(h*s)){d.width=Math.ceil(w*s);d.height=Math.ceil(h*s);}const q=d.getContext('2d');q.setTransform(s,0,0,s,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,h);const open=this.end?ease((this.end-.3)/1.6):0;q.fillStyle=`rgba(0,0,0,${1-.12*open})`;q.fillRect(0,0,w,h);
  if(this.light>1){q.globalCompositeOperation='destination-out';const n=clamp(this.light/200),off=66*(1-n),x=cx+COS*off*k,y=cy+SIN*off*k,r=this.light*k*(1+Math.sin(this.l.t*3.1)*.014),g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(0,0,0,${this.glow})`);g.addColorStop(.45,`rgba(0,0,0,${this.glow*.8})`);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,w,h);}
  c.save();c.setTransform(this.l.k,0,0,this.l.k,0,0);c.drawImage(d,0,0,w,h);if(this.light>1&&!this.end){c.globalCompositeOperation='multiply';c.fillStyle='#ffe9cc';c.fillRect(0,0,w,h);}c.restore();
 }
}
