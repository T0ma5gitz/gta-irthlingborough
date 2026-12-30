// The two pictures the big night is remembered for: every light in
// Irthlingborough going out, and one very large button.
import {roads} from './terrain.mjs?v=144';
import {BUILDINGS} from './borough-layout.mjs?v=144';
import {PLACES} from './east-places.mjs?v=142';
const TAU=Math.PI*2,W=12000,H=7200,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const inside=(x,y,b,p=60)=>x>b.x-p&&x<b.x+b.w+p&&y>b.y-p&&y<b.y+b.h+p;
// In the order Isaac loses them.
export const STAGES=[
 {id:'power',at:[9650,2040]},{id:'pod',at:[11220,3400]},{id:'north',at:[9900,700]},{id:'east',at:[6500,2100]},{id:'works',at:[6700,4600]},
 {id:'high',at:[4350,1900],loud:true},{id:'west',at:[2600,1500]},{id:'home',at:[3000,4300]},{id:'lakes',at:[3400,6300]},{id:'river',at:[9900,4500]},{id:'prison',at:[9540,6420],last:true}
];
function zone(x,y){
 for(const id of ['prison','power','pod'])if(inside(x,y,PLACES.find(p=>p.id===id).area||PLACES.find(p=>p.id===id)))return id;
 if(x>7850)return y<1500?'north':'river';if(y>5750)return 'lakes';if(x>5450)return y<3450?'east':'works';if(x>3650&&y<2950)return 'high';if(y<3000)return 'west';return 'home';
}
const FAIRY=['#ff5d5d','#ffd257','#63e08a','#6cb6ff','#ff8fd0','#ffb35a'];
let lamps=null;
function lights(){
 if(lamps)return lamps;lamps=Object.fromEntries(STAGES.map(s=>[s.id,[]]));let n=0;const add=(x,y,r,k,a=1)=>lamps[zone(x,y)].push({x,y,r,k,a,n:n++});
 for(const r of roads){let left=90;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],l=Math.hypot(b.x-a.x,b.y-a.y);while(left<l){const f=left/l;add(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,(r.width||130)<90?70:128,r.width<90?'#ffdf9e':'#ffbf6b',.72);left+=265;}left-=l;}}
 for(const [i,b] of BUILDINGS.entries()){if(!b.w)continue;const big=b.w*b.h>70000;for(let u=.2;u<1;u+=big?.2:.3)add(b.x+b.w*u,b.y+b.h*.86,big?120:86,rnd(i+u)>.3?'#ffc877':'#ffe2ac',.62);
  // Everybody's Christmas lights, along the gutter.
  const m=Math.max(4,Math.round(b.w/46));for(let k=0;k<=m;k++)add(b.x+b.w*k/m,b.y+b.h*.3+Math.sin(k/m*Math.PI*3)*12,44,FAIRY[(k+i)%6],1);}
 for(let k=0;k<96;k++){const x=3720+k*12.6,row=k%3;add(x,1540+row*190+Math.sin(k*.6)*22,40,FAIRY[k%6],.7);}
 const place=id=>{const p=PLACES.find(p=>p.id===id);return p.area||p;};
 for(const [id,rows,cols,k,r] of [['power',4,4,'#dcecff',110],['pod',9,3,'#dfeaff',150],['prison',3,4,'#e9f2ff',120],['stop',3,8,'#eaf4ff',130],['scrap',3,4,'#ffc98a',120],['boat',3,4,'#ffd392',105],['trees',4,5,'#ffcf7d',110]]){const p=place(id);if(!p)continue;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(['power','prison'].includes(id)&&!i&&!j){const n=id==='prison'?30:20;for(let q=0;q<n;q++){const f=q/n*2*(p.w+p.h),e=f<p.w?[f,0]:f<p.w+p.h?[p.w,f-p.w]:f<2*p.w+p.h?[2*p.w+p.h-f,p.h]:[0,2*(p.w+p.h)-f];add(p.x+40+e[0]*.94,p.y+40+e[1]*.92,q%5?70:190,k,1);}}const x=p.x+p.w*(i+.5)/cols+(rnd(i*7+j)-.5)*60,y=p.y+p.h*(j+.5)/rows+(rnd(i+j*9)-.5)*60;add(x,y,r,k,.85);if(id==='trees'||id==='stop')for(let q=0;q<4;q++)add(x-50+q*36,y+20,42,FAIRY[(i+q+j)%6]);}}
 for(let k=0;k<22;k++){const f=k/21;for(const s of [-1,1])add(8040+f*1040,995-f*96+s*78,60,'#ffd49a',.8);}
 return lamps;
}
export class DarkScene{
 constructor(layer){this.l=layer;this.t=0;this.map=new Image();this.map.src='assets/winter-overview.jpg?v=112';this.map.decoding='async';this.sheets=null;this.focus=null;
  let at=1.9;this.plan=STAGES.map((s,i)=>{const o={...s,out:at};at+=s.last?0:i<4?.62:i<8?.5:i<9?.45:1.75;return o;});this.end=this.plan.at(-1).out;this.gone=0;}
 // Painted once at the size of the screen, then only ever faded.
 build(w,h){
  const k=Math.min(2,this.l.k||1),q=.16*Math.max(1,Math.min(1.6,k)),make=()=>{const c=document.createElement('canvas');c.width=Math.round(W*q/2);c.height=Math.round(H*q/2);return c;},s=q/2;
  const base=make(),c=base.getContext('2d');c.drawImage(this.map,0,0,base.width,base.height);c.fillStyle='#dfe9f6';c.globalAlpha=.3;c.fillRect(0,0,base.width,base.height);c.globalAlpha=1;c.globalCompositeOperation='multiply';c.fillStyle='#4d629c';c.fillRect(0,0,base.width,base.height);c.globalCompositeOperation='source-over';
  const lit={};for(const st of this.plan){const m=make(),x=m.getContext('2d');x.globalCompositeOperation='lighter';for(const p of lights()[st.id]){const u=p.x*s,v=p.y*s,r=p.r*s*1.7,g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,p.k+'d0');g.addColorStop(.28,p.k+'5c');g.addColorStop(1,p.k+'00');x.globalAlpha=p.a;x.fillStyle=g;x.beginPath();x.arc(u,v,r,0,TAU);x.fill();x.globalAlpha=1;const tiny=p.r<50;x.fillStyle=tiny?p.k:'#fff6dc';x.beginPath();x.arc(u,v,Math.max(.75,(tiny?15:9)*s),0,TAU);x.fill();}lit[st.id]=m;}
  this.sheets={base,lit};
 }
 step(dt){
  if(!this.map.complete||!this.map.naturalWidth){this.wait=(this.wait||0)+dt;if(this.wait<4)return;this.l.finish();return;}
  if(!this.sheets)this.build(this.l.w,this.l.h);this.t+=dt;const t=this.t;
  while(this.gone<this.plan.length&&t>=this.plan[this.gone].out){const s=this.plan[this.gone++];this.l.sound.play('gridThud',{rate:s.last?.66:1.06-this.gone*.022,level:s.last?1.5:s.loud?1.15:.92});if(s.last)this.l.sound.play('powerDown',{level:.7});this.jolt=s.last?1:s.loud?.7:.45;}
  this.jolt=Math.max(0,(this.jolt||0)-dt*3.4);this.l.fade(t<.8?1-t/.8:t>this.end+1.35?clamp((t-this.end-1.35)/.9):0);if(t>this.end+2.5)this.l.finish();
 }
 // The whole borough where it fits; on a tall screen, follow the dark across it.
 view(w,h){
  const fit=Math.min(w/W,h/H),tall=w/h<1.15,k0=tall?Math.min(h*.86/H,w/4600):fit*1.02,push=1+.05*ease(this.t/this.end),k=k0*push;let x=W/2,y=H/2;
  if(tall){const n=clamp(this.gone,0,this.plan.length-1),to=this.plan[n].at,half=w/2/k;const want=clamp(to[0],half-300,W-half+300);this.focus=this.focus==null?want:this.focus+(want-this.focus)*.045;x=this.focus;}
  return {k,x,y};
 }
 draw(c,w,h){
  if(!this.sheets)return;const t=this.t,v=this.view(w,h),j=this.l.reduced()?0:(this.jolt||0)*4;c.fillStyle='#02040a';c.fillRect(0,0,w,h);c.save();c.translate(w/2+Math.sin(t*90)*j,h/2+Math.cos(t*77)*j);c.scale(v.k,v.k);c.translate(-v.x,-v.y);
  const all=this.gone/this.plan.length;c.globalAlpha=1-.6*ease(all);c.drawImage(this.sheets.base,0,0,W,H);c.globalCompositeOperation='lighter';
  for(const s of this.plan){const u=t-s.out;let a=u<-.16?.92+.08*Math.sin(t*2+s.at[0]):u<0?(Math.floor(u*38)%2?.25:1):u<.05?1.0:u<.34?(1-u/.34)**2*.5:0;if(a>.01){c.globalAlpha=Math.min(1,a);c.drawImage(this.sheets.lit[s.id],0,0,W,H);}
   if(u>=0&&u<.5){const f=u/.5,r=700+f*900,g=c.createRadialGradient(s.at[0],s.at[1],0,s.at[0],s.at[1],r);g.addColorStop(0,`rgba(190,214,255,${.3*(1-f)})`);g.addColorStop(1,'rgba(150,180,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(s.at[0]-r,s.at[1]-r,r*2,r*2);}}
  c.restore();{const l=w/2-v.x*v.k,r=l+W*v.k;for(const [a,b] of [[l,1],[r,-1]]){const e=c.createLinearGradient(a,0,a+b*70,0);e.addColorStop(0,'#02040a');e.addColorStop(1,'rgba(2,4,10,0)');c.fillStyle=e;c.fillRect(Math.min(a,a+b*70),0,70,h);}}const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.55,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(2,3,10,0)');g.addColorStop(1,'rgba(2,3,10,.6)');c.fillStyle=g;c.fillRect(0,0,w,h);
 }
}
// Everything has stopped. Nothing starts again until this is pressed.
export class DetonateScene{
 constructor(layer){this.l=layer;this.t=0;this.beat=.2;layer.act('DETONATE');}
 canSkip(){return false;}
 step(dt){this.t+=dt;this.beat-=dt;if(this.beat<=0){this.beat=1.02;this.l.sound.play('heartbeat',{level:.9});}if(this.away){this.away+=dt;if(this.away>.14)this.l.finish();}}
 action(){if(this.away||this.t<.3)return;this.away=.001;this.l.act('');this.l.sound.play('click',{level:1.3,rate:.7});}
 draw(c,w,h){const k=.5+.5*Math.cos(this.t*TAU/1.02),g=c.createRadialGradient(w/2,h*.46,Math.min(w,h)*.26,w/2,h*.46,Math.max(w,h)*.7);g.addColorStop(0,'rgba(20,4,10,0)');g.addColorStop(1,`rgba(${30+50*k},4,12,${.62+.12*k})`);c.fillStyle=g;c.fillRect(0,0,w,h);if(this.away){c.fillStyle=`rgba(255,255,255,${clamp(this.away/.14)})`;c.fillRect(0,0,w,h);}}
}
// DO NOT PULL. It takes a proper pull, all the way from the top to the bottom.
export class LeverScene{
 constructor(layer,kind,g){this.l=layer;this.g=g;this.t=0;this.f=0;this.want=0;this.held=false;this.notch=0;this.shake=0;this.done=0;this.bits=[];this.idle=0;this.point=null;layer.sound.play('panelUp');}
 canSkip(){return false;}
 // Where everything is on this screen, whichever way up it is being held.
 fit(){const {w,h}=this.l,k=Math.min(w/360,h/500,1.55),W=300*k,H=470*k,x=w/2,y=h/2-(h>w?h*.02:0),long=250*k;return {k,x,y,W,H,top:y-96*k,long};}
 knob(){const q=this.fit();return {x:q.x,y:q.top+q.long*this.f,r:52*q.k};}
 press(x,y){if(this.done)return;const n=this.knob();if(Math.hypot(x-n.x,y-n.y)<n.r*1.75){this.held=true;this.grip=y-n.y;this.point=y;this.want=this.f;this.l.sound.play('leverNotch',{level:.6,rate:1.2});}}
 pan(dx,dy){if(!this.held||this.done)return;const q=this.fit();this.point=this.l.drag?.y??this.point+dy;this.want=clamp((this.point-this.grip-q.top)/q.long);}
 release(){this.held=false;}
 tap(x,y,key){this.held=false;if(key&&!this.done)this.shake=.4;}
 key(e,down){if(['ArrowDown','KeyS','Space','Enter','KeyE'].includes(e.code)){this.push=down;return true;}return false;}
 step(dt){
  this.t+=dt;const l=this.l;this.idle=this.held||this.push?0:this.idle+dt;if(l.drag==null&&!this.push)this.held=false;
  for(const b of this.bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=900*dt;}this.bits=this.bits.filter(b=>b.t<b.life);this.shake=Math.max(0,this.shake-dt*2.6);
  if(this.done){this.done+=dt;if(this.done>.62)l.finish();return;}
  // Stiff to begin with, and heavy the whole way down. Let go and it goes back.
  const was=this.f;if(this.push){this.f=Math.min(1,this.f+dt*1.15);}else if(this.held){const gap=this.want-this.f;this.f+=gap*Math.min(1,dt*(this.f<.08&&gap>0?5:15));}else this.f=Math.max(0,this.f-dt*(1.1+this.f*1.6));
  const n=Math.floor(this.f*9);if(n!==this.notch){const down=n>this.notch;this.notch=n;l.sound.play('leverNotch',{rate:down?1.05-n*.045:1.25,level:down?.8+n*.05:.4});if(down)this.shake=Math.max(this.shake,.12+n*.02);}
  if(this.g?.east)this.g.east.lever=this.f;
  if(this.f>.955||this.push&&this.f>=.95){this.f=1;this.done=.001;this.held=false;this.shake=1.35;l.sound.play('leverClunk');l.sound.play('powerDown',{level:.9});navigator.vibrate?.(60);if(this.g?.east)this.g.east.lever=1;const q=this.fit();for(let i=0;i<34;i++){const a=Math.random()*TAU,v=140+Math.random()*460;this.bits.push({x:q.x+(Math.random()-.5)*60*q.k,y:q.top+q.long+20*q.k,vx:Math.cos(a)*v,vy:Math.sin(a)*v-180,t:0,life:.35+Math.random()*.4});}}
  void was;
 }
 draw(c,w,h){
  const q=this.fit(),{k}=q,rise=ease(this.t/.28),s=this.l.reduced()?0:this.shake;c.fillStyle=`rgba(6,7,16,${.66*rise})`;c.fillRect(0,0,w,h);
  c.save();c.translate(q.x+Math.sin(this.t*91)*7*s,q.y+Math.cos(this.t*77)*9*s+(1-rise)*h*.5);c.scale(k*(.9+.1*rise),k*(.9+.1*rise));
  const box=(x,y,a,b,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill();},dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
  // The plate: hazard stripes, four bolts, and a very clear instruction.
  box(-143,-225,300,472,'#00000080',16);box(-150,-235,300,470,'#8f6f12',14);box(-150,-235,300,464,'#e0b52f',14);c.save();c.beginPath();c.roundRect(-150,-235,300,464,14);c.clip();for(const y of [-235,203])for(let i=-1;i<12;i++){c.fillStyle='#1c2126';c.beginPath();c.moveTo(-160+i*32,y);c.lineTo(-144+i*32,y);c.lineTo(-170+i*32,y+26);c.lineTo(-186+i*32,y+26);c.fill();}c.restore();box(-150,-209,300,3,'#fff3b8');
  box(-122,-196,244,54,'#8c1510',7);box(-122,-196,244,50,'#c9261d',7);box(-116,-190,232,38,'#fff4e2',4);c.fillStyle='#b3190f';c.textAlign='center';c.textBaseline='middle';c.font='900 29px Impact,"Arial Black",sans-serif';c.fillText('DO NOT PULL',0,-170,216);
  for(const [x,y] of [[-133,-128],[133,-128],[-133,188],[133,188]]){dot(x,y+2,9,'#7d6010');dot(x,y,8.5,'#c5ccd0');c.strokeStyle='#59636a';c.lineWidth=2.6;c.beginPath();c.moveTo(x-5,y-3);c.lineTo(x+5,y+3);c.stroke();}
  // The slot, with ON at the top and OFF at the bottom.
  box(-60,-130,120,328,'#20282e',18);box(-54,-124,108,316,'#39444c',15);box(-54,-124,108,6,'#5f6d76',4);box(-19,-112,38,292,'#0b0e11',19);const glow=c.createLinearGradient(-19,0,19,0);glow.addColorStop(0,'#000');glow.addColorStop(.5,'#1a2025');glow.addColorStop(1,'#000');c.fillStyle=glow;c.beginPath();c.roundRect(-15,-108,30,284,15);c.fill();
  for(let i=0;i<=9;i++){const y=-96+i*27.8,on=i/9<=this.f+.01;box(34,y-2,12,4,on?'#ff6a45':'#6d7a82',2);box(-46,y-2,12,4,on?'#ff6a45':'#6d7a82',2);}
  c.font='900 19px Arial,sans-serif';c.fillStyle='#1c2126';c.fillText('ON',-100,-96);c.fillText('OFF',-101,154);c.fillText('ON',100,-96);c.fillText('OFF',101,154);
  const live=1-this.f;for(const x of [-100,100]){dot(x,-66,11,'#20282e');dot(x,-66,8,this.done?'#26402b':'#6df08a');dot(x,124,11,'#20282e');dot(x,124,8,this.done?'#ff5136':'#4a1f1a');if(!this.done){c.save();c.globalAlpha=.35*live;dot(x,-66,17,'#6df08a');c.restore();}}
  // Which way. As if there were any doubt.
  if(!this.done&&!this.held&&!this.push)for(let i=0;i<3;i++){const u=(this.t*1.1+i/3)%1,y=-10+u*150;c.save();c.globalAlpha=Math.sin(u*Math.PI)*.95;c.strokeStyle='#ffd9a8';c.lineWidth=9;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-15,y-9);c.lineTo(0,y+6);c.lineTo(15,y-9);c.stroke();c.restore();}
  // The lever itself, coming out of the wall at you: long at either end of its swing.
  const y=-96+250*this.f,mid=29,lean=(y-mid)/125,arm=y-mid;c.lineCap='round';dot(0,mid,25,'#11161a');dot(0,mid,20,'#56636c');dot(-4,mid-5,8,'#93a2ab');
  c.strokeStyle='#00000070';c.lineWidth=30;c.beginPath();c.moveTo(9,mid+12);c.lineTo(11,y+18);c.stroke();c.strokeStyle='#1b2125';c.lineWidth=27;c.beginPath();c.moveTo(0,mid);c.lineTo(0,y);c.stroke();c.strokeStyle='#b8c4ca';c.lineWidth=20;c.beginPath();c.moveTo(0,mid);c.lineTo(0,y);c.stroke();c.strokeStyle='#eff5f7';c.lineWidth=5;c.beginPath();c.moveTo(-5,mid);c.lineTo(-5,y);c.stroke();void arm;
  const r=46+3*(1-Math.abs(lean))+(this.held?-2:0);dot(8,y+13,r,'#00000066');dot(0,y,r,'#5d0d0b');dot(0,y-3,r-4,'#c81f1b');const shine=c.createRadialGradient(-14,y-20,3,0,y-3,r);shine.addColorStop(0,'#ff9a86');shine.addColorStop(.35,'#ef3a30');shine.addColorStop(1,'#b3120f');c.fillStyle=shine;c.beginPath();c.arc(0,y-3,r-5,0,TAU);c.fill();c.save();c.globalAlpha=.75;c.fillStyle='#ffd8cd';c.beginPath();c.ellipse(-15,y-23,11,6.5,-.6,0,TAU);c.fill();c.restore();
  c.restore();
  for(const b of this.bits){c.save();c.globalAlpha=1-b.t/b.life;c.strokeStyle=b.t<.12?'#fffbe0':'#ffc04d';c.lineWidth=3*k;c.lineCap='round';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.03,b.y-b.vy*.03);c.stroke();c.restore();}
  // The clunk, and then nothing at all.
  if(this.done){const d=this.done,flash=clamp(1-d/.09)*.8,dark=d<.12?0:d<.18?.75:d<.25?.3:ease((d-.25)/.22);if(flash>0){c.fillStyle=`rgba(255,250,225,${flash})`;c.fillRect(0,0,w,h);}c.fillStyle=`rgba(0,0,0,${dark})`;c.fillRect(0,0,w,h);}
 }
}
