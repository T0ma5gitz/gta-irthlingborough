// Everything out here that still moves: fire, wind, water, animals, and it.
import {box,dot,oval,ln,pl,blob,hull,vehicle,GOO} from './after-art.mjs?v=166';
import {SIZES,hash,rng,taint} from './after-plan.mjs?v=166';
import {isWater} from './terrain.mjs?v=148';
import {blocked} from './world.mjs?v=166';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const sprites=new Map();
// One soft round puff per colour, made once.
export function soft(rgb,hard=0){const k=rgb+hard;if(sprites.has(k))return sprites.get(k);const s=document.createElement('canvas');s.width=s.height=96;const c=s.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.3+hard*.3,'rgba('+rgb+','+(.55+hard*.3)+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(0,0,96,96);sprites.set(k,s);return s;}
export const puff=(c,rgb,x,y,r,a=1,h=r)=>{if(a<=.004)return;const was=c.globalAlpha;c.globalAlpha=was*Math.min(1,a);c.drawImage(soft(rgb),x-r,y-h,r*2,h*2);c.globalAlpha=was;};
const add=(c,fn)=>{const was=c.globalCompositeOperation;c.globalCompositeOperation='lighter';fn();c.globalCompositeOperation=was;};
// A failing tube: mostly on, sometimes not, now and then a stutter.
export const stutter=(t,n,bad=1)=>{const k=Math.sin(t*.37+n*40)+Math.sin(t*.91+n*17)*.6;if(!bad)return .92+.08*Math.sin(t*9+n*9);if(k>1.05)return 0;if(k>.55)return Math.sin(t*31+n*7)>.1?.9:.06;return Math.sin(t*23+n*3)>.985?.3:.95;};

export function smoke(c,x,y,size,t,wind,n,{thin=false,a=1,rgb='42,42,44'}={}){
 const k=thin?5:8,life=thin?3.4:4.6;for(let i=0;i<k;i++){const u=((t/life+i/k+n)%1),r=(thin?4:9)*size+u*(thin?15:38)*size;puff(c,thin?'190,194,192':rgb,x+wind*u*u*62*size+Math.sin(t*.8+i*2+n*9)*4*size,y-u*(thin?54:112)*size,r,(thin?.3:.5)*a*Math.sin(Math.min(1,u*5)*Math.PI/2)*(1-u));}
}
export function flames(c,x,y,size,t,n,wind=0){
 add(c,()=>{puff(c,'255,120,30',x,y-8*size,46*size,.34+.08*Math.sin(t*11+n));});
 const tongue=(w,h,col,p)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);for(let i=0;i<5;i++){const u=x-w+(i+.5)*w*.4,v=h*(.55+.45*Math.sin(i*2.1+p*3))*(.72+.28*Math.sin(t*(9+i*1.7)+i*3+n*7+p));c.quadraticCurveTo(u-w*.16,y-v*.5,u+wind*4+Math.sin(t*7+i+n)*2*size,y-v);c.quadraticCurveTo(u+w*.2,y-v*.42,u+w*.2,y-(i<4?h*.16:0));}c.quadraticCurveTo(x,y+w*.36,x-w,y);c.fill();};
 tongue(17*size,42*size,'#c9481bdd',0);tongue(12*size,31*size,'#f0872add',1);tongue(7*size,20*size,'#ffd768ee',2);tongue(3.6*size,10*size,'#fff6cf',3);
 add(c,()=>{for(let i=0;i<7;i++){const u=(t*.55+i/7+n)%1;dot(c,x+Math.sin(i*5+t*2)*13*size+wind*u*u*50,y-10*size-u*86*size,1.3*(1-u)+.3,'rgba(255,170,70,'+(1-u).toFixed(2)+')');}});
}
function crow(c,x,y,a,flap,s=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 if(flap==null){oval(c,1.5,3,7,3.4,'#0008');pl(c,[-11,-2,-4,-3,-4,3,-11,2],'#101316');oval(c,0,0,6.2,3.9,'#171b20');oval(c,-.6,-1,4.4,1.5,'#2c343c');dot(c,6,0,2.8,'#171b20');pl(c,[8.4,-.9,12,0,8.4,.9],'#3b3d3c');dot(c,6.8,-1.1,.6,'#8d9494');}
 else{const w=12+6*Math.abs(Math.sin(flap));for(const k of [-1,1])pl(c,[3,0,-2,k*w*.55,-9,k*w*1.15,-8,k*w*.6,-5,0],'#14181c');pl(c,[-12,-3,-4,-1.5,-4,1.5,-12,3],'#101316');oval(c,0,0,7,3,'#171b20');dot(c,7,0,2.5,'#171b20');pl(c,[9,-.8,12.5,0,9,.8],'#3b3d3c');}
 c.restore();
}
function deer(c,x,y,a,walk,run,stag){
 c.save();c.translate(x,y);oval(c,5,9,25,11,'#0d14174a',a);c.rotate(a);c.lineCap='round';const s=Math.sin(walk*(run?1.6:1))*(run?8:4);for(const [u,v,k] of [[11,-6,1],[11,6,-1],[-13,-6,-1],[-13,6,1]])ln(c,[u,v,u+s*k,v*1.35],'#54402d',2.6);
 oval(c,-1,0,20,8.6,'#7d5f42');oval(c,-3,-2.6,14,3.2,'#94724f');for(const [u,v] of [[-9,-3],[-3,1],[3,-3],[-6,4],[6,2]])dot(c,u,v,1.2,'#c2a683aa');oval(c,-20,0,4,3,'#d8cdb7');ln(c,[14,0,25,0],'#7d5f42',7);oval(c,29,0,6,3.9,'#886849');for(const k of [-1,1]){oval(c,25,k*5.4,4,1.9,'#6a5038',k*.7);if(stag){ln(c,[26,k*2,21,k*9,13,k*13],'#b8a888',1.5);ln(c,[22,k*8,26,k*13],'#b8a888',1.2);}}dot(c,34,0,1.5,'#22201e');c.restore();
}
function rat(c,x,y,a,w){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#8a6d63';c.lineWidth=1;c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(-10,Math.sin(w)*4,-15,Math.sin(w+1)*3);c.stroke();oval(c,0,0,5.6,2.8,'#3e3934');oval(c,5,0,2.6,1.9,'#4a443e');dot(c,4,-2,1,'#7a6359');dot(c,4,2,1,'#7a6359');c.restore();}
function pet(c,p,t){c.save();c.translate(p.px,p.py);oval(c,2,4,13,6,'#0d14174a',p.a);c.rotate(p.pa);const dog=p.pet==='dog',k=dog?1.15:.85,s=Math.sin(p.walk||0)*3;c.scale(k,k);const col=dog?'#8b7350':'#4a4b4f',hi=dog?'#a98d66':'#5f6166';for(const [u,v,q] of [[7,-4,1],[7,4,-1],[-7,-4,-1],[-7,4,1]])ln(c,[u,v,u+s*q,v*1.3],col,2.4);c.strokeStyle=col;c.lineWidth=dog?2.6:2;c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-15,Math.sin(t*(dog?7:1.6))*5,-20,Math.sin(t*(dog?7:1.6)+.6)*6);c.stroke();oval(c,-1,0,11,5,col);oval(c,-2,-1.4,8,2,hi);dot(c,11,0,4.6,col);for(const v of [-1,1])dog?oval(c,10,v*4.6,3,1.7,'#6e5a3d',v*.5):pl(c,[9,v*2,8,v*5.6,12,v*3.4],col);dot(c,15.400,0,1.1,'#1b1b1b');if(dog)box(c,5,-4.4,2,8.8,'#8a3a33');c.restore();}

// ---- Weather -------------------------------------------------------------------
export const SKIES={
 mist:{name:'Mist',cloud:.7,mist:1,rain:0,snow:0,sun:0,wind:.15},grey:{name:'Overcast',cloud:.8,mist:.34,rain:0,snow:0,sun:0,wind:.35},rain:{name:'Rain',cloud:1,mist:.4,rain:.75,snow:0,sun:0,wind:.6},
 storm:{name:'Thunderstorm',cloud:1,mist:.28,rain:1,snow:0,sun:0,wind:1,storm:1},snow:{name:'Light snow',cloud:.75,mist:.42,rain:0,snow:1,sun:0,wind:.3},sun:{name:'Sunshine',cloud:0,mist:.14,rain:0,snow:0,sun:1,wind:.12}
};
const TURNS=['grey','mist','grey','rain','mist','snow','grey','storm','mist','grey','sun','mist','rain','grey','snow','storm'];
export class Sky{
 constructor(){this.kind='mist';this.turn=1;this.left=70;this.now={...SKIES.mist,storm:0};this.flash=0;this.wait=5;this.locked=false;this.thunder=[];}
 pick(kind,now=false){this.kind=kind;this.locked=kind!=='auto';if(kind==='auto'){this.kind='grey';this.left=8;}if(now)for(const k in this.now)if(k!=='name')this.now[k]=SKIES[this.kind][k]||0;}
 step(dt,say){
  if(!this.locked&&(this.left-=dt)<=0){this.kind=TURNS[this.turn++%TURNS.length];this.left=this.kind==='sun'?38:55+Math.random()*55;}
  const to=SKIES[this.kind],k=1-Math.exp(-dt/7);for(const n of ['cloud','mist','rain','snow','sun','wind','storm'])this.now[n]+=((to[n]||0)-this.now[n])*k;
  this.flash=Math.max(0,this.flash-dt*3.4);if(this.second>0&&(this.second-=dt)<=0)this.flash=.8;
  if(this.now.storm>.6&&(this.wait-=dt)<=0){this.wait=5+Math.random()*13;this.flash=1;this.second=.16;const near=Math.random();say?.('thunder',{wait:.3+near*3.4,level:1-near*.55});}
 }
}
export function rainfall(c,a,sky,t,reduced){
 const {rain,snow,wind}=sky.now;c.save();c.lineCap='round';
 if(rain>.03){const w=170,h=150;c.strokeStyle='rgba(190,206,214,'+(.3*rain).toFixed(3)+')';c.lineWidth=1.1;c.beginPath();let n=0;
  for(let y=Math.floor(a.top/h)-1;y<=a.bottom/h+1;y++)for(let x=Math.floor(a.left/w)-1;x<=a.right/w+1;x++)for(let i=0;i<5;i++){if(i/5>rain||n>230)continue;const q=hash(x,y,i+80),u=(t*1.55+q*9)%1,X=x*w+hash(x,y,i+90)*w+u*wind*46,Y=y*h+hash(x,y,i+100)*h+u*190-95;c.moveTo(X,Y);c.lineTo(X+wind*9,Y+27);n++;}c.stroke();
  c.strokeStyle='rgba(196,210,216,'+(.4*rain).toFixed(3)+')';c.lineWidth=.8;c.beginPath();for(let y=Math.floor(a.top/120);y<=a.bottom/120;y++)for(let x=Math.floor(a.left/120);x<=a.right/120;x++)for(let i=0;i<2;i++){const u=(t*1.9+hash(x,y,i+110))%1,k=Math.floor(t*1.9+hash(x,y,i+110)),X=(x+hash(x+k,y,i+111))*120,Y=(y+hash(x,y+k,i+112))*120;c.moveTo(X+u*6,Y);c.ellipse(X,Y,u*6,u*3.4,0,0,TAU);}c.stroke();}
 if(snow>.03){const s=92;c.fillStyle='rgba(232,238,240,'+(.82*snow).toFixed(3)+')';c.beginPath();for(let y=Math.floor(a.top/s)-1;y<=a.bottom/s+1;y++)for(let x=Math.floor(a.left/s)-1;x<=a.right/s+1;x++)for(let i=0;i<2;i++){const u=(t*(.11+i*.05)+hash(x,y,i+120))%1,r=1+hash(x,y,i+121)*1.3,X=x*s+hash(x,y,i+122)*s+u*wind*120+Math.sin(t*.9+x+i*3)*9,Y=y*s+hash(x,y,i+123)*s+u*s*2-s;c.moveTo(X+r,Y);c.arc(X,Y,r,0,TAU);}c.fill();}
 c.restore();
}
export function fog(c,a,sky,t,lake){
 const level=sky.now.mist*.5+sky.now.rain*.06,w=430,h=250,d=t*(5+sky.now.wind*13);if(level<.03&&!lake)return;
 for(let y=Math.floor(a.top/h)-1;y<=a.bottom/h+1;y++)for(let x=Math.floor((a.left-d)/w)-1;x<=(a.right-d)/w+1;x++){const n=hash(x,y,130),X=x*w+d+n*170,Y=y*h+hash(x,y,131)*120,near=Y>5640&&X<5600||isWater(X,Y)?.3:0,sick=taint(X,Y);puff(c,sick>.4?'190,194,150':'182,191,192',X,Y,300+n*90,(level+near)*(.42+.58*Math.sin(t*.07+n*20)**2)*(.5+n*.5),120+n*46);}
}

// ---- Things in their places ---------------------------------------------------------
const LIT={fire:1,beam:1};
export class Life{
 constructor(world,emit){this.w=world;this.emit=emit;this.t=0;this.litter=[];this.prints=[];this.walk=0;}
 near(a,pad=0){return this.seen=this.w.live.query(a.left-pad,a.top-pad,a.right+pad,a.bottom+pad).map(e=>e.item);}
 step(dt,p,sky,dark,a){
  this.t+=dt;const t=this.t,wind=sky.now.wind;this.wind=wind*(.75+.25*Math.sin(t*.4)+.18*Math.sin(t*1.3));
  for(const f of this.near(a,340)){const d=Math.hypot(f.x-p.x,f.y-p.y);
   if(f.k==='crows'){
    f.list??=Array.from({length:f.n2},(_,i)=>({x:f.x+(hash(f.x,i,1)-.5)*46,y:f.y+(hash(f.y,i,2)-.5)*26,a:hash(f.x,i,3)*TAU,s:.85+hash(f.y,i,4)*.3,z:0}));
    if(!f.up&&d<125){f.up=t;this.emit('crows',{x:f.x,y:f.y,n:f.n2});for(const b of f.list){const e=Math.atan2(b.y-p.y,b.x-p.x)+(Math.random()-.5)*1.1;b.a=e;b.v=150+Math.random()*90;b.wait=Math.random()*.35;}}
    if(f.up){for(const b of f.list)if((b.wait-=dt)<0){b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt-30*dt;b.v=Math.min(330,b.v+120*dt);b.a+=Math.sin(t+b.s*9)*.5*dt;b.z=Math.min(1,b.z+dt*1.4);}if(d>850){f.up=0;f.list=null;}}
    else for(const b of f.list)if(Math.random()<dt*.25)b.a+=(Math.random()-.5)*1.6;
   }else if(f.k==='deer'||f.k==='pet'){
    f.px??=f.x;f.py??=f.y;f.pa??=f.n*TAU;f.walk??=0;const e=Math.hypot(f.px-p.x,f.py-p.y),fear=f.k==='deer'?(f.calm?112:165):62;
    if(!f.run&&e<fear){f.run=1;f.to=Math.atan2(f.py-p.y,f.px-p.x);this.emit(f.k==='deer'?'hooves':f.pet==='dog'?'whine':'hiss',{x:f.px,y:f.py});}
    if(f.run){const v=f.k==='deer'?265:120;let go=f.to;for(const turn of [0,.5,-.5,1,-1,1.6,-1.6]){go=f.to+turn;if(!blocked(f.px+Math.cos(go)*34,f.py+Math.sin(go)*34,12))break;}f.pa+=Math.atan2(Math.sin(go-f.pa),Math.cos(go-f.pa))*Math.min(1,dt*9);f.px+=Math.cos(f.pa)*v*dt;f.py+=Math.sin(f.pa)*v*dt;f.walk+=dt*(f.k==='deer'?11:13);if(f.k==='pet'&&e>260)f.run=0;if(d>1150&&e>700){f.run=0;f.px=f.x;f.py=f.y;}}
    else if(f.k==='deer'){const q=Math.sin(t*.23+f.n*30);if(q>.55){f.walk+=dt*3;f.px+=Math.cos(f.pa)*14*dt;f.py+=Math.sin(f.pa)*14*dt;if(blocked(f.px,f.py,14)||Math.hypot(f.px-f.x,f.py-f.y)>90)f.pa=Math.atan2(f.y-f.py,f.x-f.px);}if(e<fear+120)f.pa+=Math.atan2(Math.sin(Math.atan2(p.y-f.py,p.x-f.px)-f.pa),Math.cos(Math.atan2(p.y-f.py,p.x-f.px)-f.pa))*dt*1.4;}
    else if(e<330)f.pa+=Math.atan2(Math.sin(Math.atan2(p.y-f.py,p.x-f.px)-f.pa),Math.cos(Math.atan2(p.y-f.py,p.x-f.px)-f.pa))*dt*3;
   }else if(f.k==='rats'){
    if(!f.up&&d<105){f.up=t;f.list=Array.from({length:f.n2},(_,i)=>({x:f.x,y:f.y,a:Math.atan2(f.y-p.y,f.x-p.x)+(i-1)*.7+(Math.random()-.5)*.5,w:i,wait:i*.14}));this.emit('rats',{x:f.x,y:f.y});}
    if(f.up){for(const b of f.list)if((b.wait-=dt)<0){b.a+=Math.sin(t*9+b.w*4)*3.4*dt;b.x+=Math.cos(b.a)*175*dt;b.y+=Math.sin(b.a)*175*dt;b.w+=dt*22;}if(d>600)f.up=0;}
   }else if(f.k==='spark'){if(!(f.next>t)){f.next=t+2.2+Math.random()*7;f.hit=t;this.emit('zap',{x:f.x,y:f.y});}}
   else if(f.k==='curtain')f.sway=Math.sin(t*(1.4+f.n)+f.n*9)*(.4+wind);
  }
  // Paper and leaves that come past on the wind.
  const want=Math.round(3+wind*9);while(this.litter.length<want)this.litter.push(this.scrap(a,true));
  for(let i=this.litter.length-1;i>=0;i--){const q=this.litter[i],gust=this.wind*(.6+.5*Math.sin(t*.7+q.n*9)),lift=Math.max(0,Math.sin(t*1.3+q.n*20));q.x+=(18+gust*150)*q.v*dt;q.y+=(Math.sin(t*1.1+q.n*13)*26+6)*dt*(.4+gust);q.a+=dt*(1+gust*5)*q.v;q.z=lift*13*gust;if(q.x>a.right+70||q.y<a.top-80||q.y>a.bottom+80||q.x<a.left-90){if(this.litter.length>want)this.litter.splice(i,1);else this.litter[i]=this.scrap(a);}}
  // Somebody has walked through the wet.
  if(p.step!==this.walk){this.walk=p.step;if(!p.indoors){const s=p.step%2?1:-1;this.prints.push({x:p.x-Math.sin(p.a)*4.5*s,y:p.y+Math.cos(p.a)*4.5*s,a:p.a,t,goo:taint(p.x,p.y)>.55});if(this.prints.length>70)this.prints.shift();}}
 }
 scrap(a,any=false){const n=Math.random();return {x:any?a.left+Math.random()*(a.right-a.left):a.left-50,y:a.top+Math.random()*(a.bottom-a.top),a:n*6,n,v:.6+Math.random()*.8,z:0,leaf:n>.45};}
 under(c,a,sky,dark){
  const t=this.t,wind=this.wind||0;
  for(const q of this.prints){const k=1-(t-q.t)/60;if(k<=0)continue;c.globalAlpha=k*(q.goo?.7:.34);c.save();c.translate(q.x,q.y);c.rotate(q.a);oval(c,1,0,4.4,2.3,q.goo?GOO.body:'#1b1f1e');c.restore();}c.globalAlpha=1;
  for(const f of this.seen||[]){const n=f.n;
   if(f.k==='heart')this.heart(c,f,t);
   else if(f.k==='pulse'){const k=.5+.5*Math.sin(t*1.5+n*9),s=f.size;puff(c,'238,236,70',f.x,f.y,s*(.5+k*.22),.34+k*.2,s*(.4+k*.16));for(let i=0;i<2;i++){const u=(t*.34+i*.5+n)%1,q=u*4.5,X=f.x+Math.cos(i*3+Math.floor(t*.34+i*.5+n)*2.4)*s*.32,Y=f.y+Math.sin(i*5+Math.floor(t*.34+i*.5+n))*s*.22;if(u<.93){c.fillStyle='#f6f4a070';c.strokeStyle='#8b8f10';c.lineWidth=1;c.beginPath();c.arc(X,Y,q,0,TAU);c.fill();c.stroke();}}}
   else if(f.k==='ripple'){const u=(t*.16+n)%1;if(u<.42){c.strokeStyle='rgba(190,205,200,'+(.34*(1-u/.42)).toFixed(3)+')';c.lineWidth=1.1;for(const k of [1,.58]){c.beginPath();c.ellipse(f.x,f.y,u*74*k,u*36*k,0,0,TAU);c.stroke();}}}
   else if(f.k==='float')this.float(c,f,t);
   else if(f.k==='curtain'){const s=f.sway||0,w=f.w*.34;c.fillStyle='#a19c8adD';c.beginPath();c.moveTo(f.x-w,f.y-13);c.quadraticCurveTo(f.x-w+s*7,f.y-2,f.x-w+4+s*13,f.y+13);c.lineTo(f.x-w+15+s*15,f.y+10);c.quadraticCurveTo(f.x-w+11+s*7,f.y-3,f.x-w+9,f.y-13);c.fill();}
   else if(f.k==='tape'){const [x2,y2]=f.to,end=f.torn?.56:1;c.strokeStyle='#c9ccc4';c.lineWidth=3.4;const path=()=>{c.beginPath();for(let i=0;i<=10;i++){const u=i/10*end,s=Math.sin(u*Math.PI)*10+Math.sin(t*3.4+u*8+n*5)*(1.5+wind*5)*(f.torn?u*2.4:Math.sin(u*Math.PI));const X=f.x+(x2-f.x)*u+(f.torn?wind*u*22:0),Y=f.y+(y2-f.y)*u+s;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.stroke();};path();c.setLineDash([9,9]);c.strokeStyle='#35618a';path();c.setLineDash([]);}
   else if(f.k==='washing'){const w=f.w,y=f.y-14;ln(c,[f.x-w/2,y,f.x,y+4,f.x+w/2,y],'#aeb2a8',.9);const m=Math.floor(w/19);for(let i=0;i<m;i++){const u=f.x-w/2+12+i*(w-16)/m,s=(Math.sin(t*2+i*.7+n)*2+wind*9)*(.6+wind),col=['#8a8f93','#7b4f4a','#a9a692','#4f6478','#6f7458'][(i+Math.floor(n*9))%5],l=17+(i*7%9);pl(c,[u-6,y+2,u+7,y+2,u+7+s,y+l,u+s-5,y+l+1],col);ln(c,[u+1,y+3,u+1+s*.8,y+l],'#00000026',1);}}
   else if(f.k==='deer'&&f.px!==undefined)deer(c,f.px,f.py,f.pa,f.walk,f.run,n>.55);
   else if(f.k==='pet'&&f.px!==undefined)pet(c,f,t);
   else if(f.k==='rats'&&f.up)for(const b of f.list)if(b.wait<0&&t-f.up<2.2)rat(c,b.x,b.y,b.a,b.w);
   else if(f.k==='lights'){const on=(t*.07+n)%1<.16&&Math.sin(t*19+n*40)>-.55;for(let i=0;i<Math.floor(f.w/10);i++){const x=f.x-f.w/2+i*10+5,y=f.y+Math.sin(i*1.1)*2.4;dot(c,x,y,1.7,on?['#ff5b46','#6fd06a','#ffc45a','#5aa8ff'][i%4]:'#3b3f3c');if(on)add(c,()=>puff(c,['255,90,70','110,210,106','255,196,90','90,168,255'][i%4],x,y,8,.5));}}
   else if(f.k==='amber'){if((t*.9+n)%1<.5)dot(c,f.x,f.y-2,3.4,'#ffb52e');}
   else if(f.k==='lamp'){f.on=stutter(t,n,f.bad);}
  }
 }
 heart(c,f,t){
  const s=f.size,k=.5+.5*Math.sin(t*1.15),x=f.x,y=f.y;
  c.save();c.translate(x,y+6);for(let i=0;i<4;i++){const u=(t*.14+i/4)%1;c.strokeStyle='rgba(250,248,150,'+(.34*(1-u)).toFixed(3)+')';c.lineWidth=7*(1-u)+1;c.beginPath();c.ellipse(0,0,70+u*(s-70),(70+u*(s-70))*.9,0,0,TAU);c.stroke();}
  for(let i=0;i<9;i++){const a=i*.7+1,d=86+(i%4)*27,u=(t*.27+i*.19)%1,X=Math.cos(a)*d,Y=Math.sin(a)*d*.88,q=3+u*9;if(u<.95){c.fillStyle='#f6f4a066';c.strokeStyle='#7f830d';c.lineWidth=1.3;c.beginPath();c.arc(X,Y,q,0,TAU);c.fill();c.stroke();dot(c,X-q*.3,Y-q*.4,q*.24,'#fdfde2');}else for(let j=0;j<5;j++)dot(c,X+Math.cos(j*1.3)*15,Y+Math.sin(j*1.3)*12,1.6,GOO.light);}c.restore();
  puff(c,'240,238,90',x,y+6,s*(.95+k*.1),.16+.12*k,s*(.84+k*.08));
 }
 float(c,f,t){
  const b=Math.sin(t*.9+f.n*20),x=f.x+Math.sin(t*.13+f.n*9)*9,y=f.y+Math.cos(t*.11+f.n*7)*6+b*1.3,a=(f.a||0)+Math.sin(t*.21+f.n*5)*.07;c.save();c.translate(x,y);c.strokeStyle='#a9bab533';c.lineWidth=1.2;const r=f.what==='narrowboat'?96:f.what==='car'?46:f.what==='dinghy'?44:13;c.save();c.rotate(a);c.beginPath();c.ellipse(0,3,r+b*2,r*(r>90?.3:.55)+b,0,0,TAU);c.stroke();c.restore();
  if(f.what==='plank'){c.rotate(a);box(c,-17,-4,34,7,'#54442f');box(c,-17,-4,34,2.4,'#7a6547');}
  else if(f.what==='barrel'){c.rotate(a);box(c,-11,-7,22,14,'#4b6068',5);for(const u of [-5,4])box(c,u,-7,1.6,14,'#2f3d42');box(c,-9,-5,18,2,'#8299a055');}
  else if(f.what==='bottle'){c.rotate(a);box(c,-6,-2,9,4,'#6f9486',2);box(c,3,-1,4,2,'#6f9486');}
  else if(f.what==='dinghy'){c.rotate(a);hull(c,f);}
  else if(f.what==='car'){c.globalAlpha*=.92;vehicle(c,{...SIZES.saloon,model:'saloon',color:'#56636a',a,n:7,glass:1,open:0});c.globalAlpha*=.62;c.rotate(a);blob(c,47,24,5,16,.2);c.fillStyle='#31403c';c.beginPath();c.ellipse(-17,0,34,24,0,0,TAU);c.fill();}
  else if(f.what==='narrowboat'){c.rotate(a);if(f.low)c.rotate(.05);pl(c,[-92,-17,70,-17,96,0,70,17,-92,17],'#1f2f2c');pl(c,[-90,-14,68,-14,90,0,68,14,-90,14],'#45564d');box(c,-72,-11,122,22,f.low?'#5b3b35':'#3c5363',2);box(c,-70,-9,118,4,'#ffffff12');for(let i=0;i<5;i++)box(c,-60+i*23,6,12,4,'#11191b');box(c,-88,-8,12,16,'#6b573d');dot(c,-20,0,3.6,'#20282a');for(let i=0;i<4;i++)oval(c,-60+i*33,-4+i%2*6,8,3.6,'#4d5a34aa',i);if(f.low){c.fillStyle='#31403caa';c.beginPath();c.ellipse(-62,2,46,22,0,0,TAU);c.fill();}}
  c.restore();
 }
 over(c,a,sky,dark,p){
  const t=this.t,wind=this.wind||0;
  for(const f of this.seen||[]){const n=f.n;
   if(f.k==='fire'){if(f.smoke)smoke(c,f.x,f.y-26*f.size,f.size*1.15*f.smoke,t,wind,n,{a:.9});flames(c,f.x,f.y,f.size,t,n,wind);}
   else if(f.k==='smoke')smoke(c,f.x,f.y,f.size,t,wind,n,{thin:f.thin});
   else if(f.k==='steam')smoke(c,f.x,f.y,.55,t*.8,wind,n,{thin:true,a:.8});
   else if(f.k==='motes'||f.k==='heart')this.motes(c,f,t,f.k==='heart'?34:6,f.k==='heart'?330:72);
   else if(f.k==='pulse'&&f.size>34)this.motes(c,f,t,4,f.size*1.3);
   else if(f.k==='crows'&&f.list)for(const b of f.list){if(b.z>0){c.globalAlpha=.25*(1-b.z*.6);oval(c,b.x+10+b.z*26,b.y+12+b.z*44,8,4,'#000');c.globalAlpha=1;}crow(c,b.x,b.y-b.z*16,b.a,f.up&&b.wait<0?t*19+b.s*20:null,b.s*(1+b.z*.3));}
   else if(f.k==='spark'){const k=1-(t-(f.hit??-9))/.5;if(k>0)add(c,()=>{for(let i=0;i<9;i++){const e=i*2.4+(f.hit||0),d=(1-k)*44*(.4+hash(i,f.x)*.9),X=f.x+Math.cos(e)*d,Y=f.y+Math.sin(e)*d*.6+(1-k)*(1-k)*52;ln(c,[X,Y,X-Math.cos(e)*6,Y-5],'rgba(190,225,255,'+k.toFixed(2)+')',1.5);}puff(c,'170,215,255',f.x,f.y,34*k,k);});}
   else if(f.k==='rotor'){c.save();c.translate(f.x+Math.cos(f.a)*12,f.y+Math.sin(f.a)*12-10);const q=t*.55+Math.sin(t*.8)*.16;for(let i=0;i<4;i++){c.save();c.rotate(q+i*Math.PI/2);const l=i===1?42:i===3?76:112;box(c,4,2.5,l,7,'#0d141733');box(c,0,-4,l,7,'#2b302c',2);box(c,0,-4,l,2,'#4a514a');if(i===1)pl(c,[l,-4,l+9,0,l,3],'#6a7168');c.restore();}dot(c,0,0,8,'#1c211f');dot(c,-1,-1,4,'#4a514a');c.restore();}
   else if(f.k==='sign'){const on=(t*.35+n)%1;if(on>.08){const [u,v]=f.text,k=stutter(t,n,1);c.save();c.globalAlpha=Math.max(.2,k);c.font='800 15px "Courier New",monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffb52e';c.fillText(u,f.x,f.y-8);c.fillText(v,f.x,f.y+8);c.restore();}}
   else if(f.k==='drip'){const u=(t*.55+n)%1;if(u<.3){dot(c,f.x,f.y-12+u*40,1.4,'#bcd0d6cc');}else if(u<.5){c.strokeStyle='rgba(190,208,214,'+(.6-(u-.3)*3).toFixed(2)+')';c.lineWidth=.8;c.beginPath();c.ellipse(f.x,f.y,(u-.3)*26,(u-.3)*13,0,0,TAU);c.stroke();}const v=(t*.021+n*3)%1;if(v<.014){const k=v/.014;for(let i=0;i<8;i++)dot(c,f.x-26+i*7,f.y-38+k*k*40+hash(i,f.x)*8,3.4*(1-k*.4),'#d3d7d2');}}
  }
  for(const q of this.litter){c.save();c.translate(q.x+q.z*.6,q.y+q.z*.9);c.rotate(q.a);c.globalAlpha=.26;if(q.leaf)oval(c,0,0,3.4,1.7,'#000');else box(c,-6,-4,12,8,'#000');c.restore();c.save();c.translate(q.x,q.y-q.z);c.rotate(q.a);c.scale(1,.55+.45*Math.sin(this.t*3+q.n*30));if(q.leaf){oval(c,0,0,3.6,1.9,['#6b5233','#57432c','#7a6a40'][Math.floor(q.n*30)%3]);}else{box(c,-7,-5,14,10,'#aba895');ln(c,[-5,-2,5,-2],'#6a685b',.9);ln(c,[-5,1,3,1],'#6a685b',.9);}c.restore();}
 }
 motes(c,f,t,n,r){add(c,()=>{for(let i=0;i<n;i++){const u=(t*(.05+hash(i,f.x,2)*.05)+hash(i,f.y,3))%1,a=hash(i,f.x,4)*TAU+t*.1,d=r*(.15+hash(i,f.y,5)*.85),x=f.x+Math.cos(a)*d+Math.sin(t*.7+i)*8,y=f.y+Math.sin(a)*d*.75-u*70,k=Math.sin(u*Math.PI);puff(c,'226,228,60',x,y,5+hash(i,f.x,6)*4,.5*k);dot(c,x,y,1,'rgba(252,250,170,'+(.8*k).toFixed(2)+')');}});}
 // What still gives out light, and what it lands on.
 lights(n,a,sky,dark){
  const t=this.t;n.powered(()=>{for(const f of this.seen||[]){const q=f.n;
   if(f.k==='fire'){const k=.82+.12*Math.sin(t*9+q*9)+.08*Math.sin(t*17+q*30);n.point(f.x,f.y-8,210*Math.sqrt(f.size)*(f.camp?1.25:1),'#ff9a45',k);n.glow(f.x,f.y-14*f.size,64*f.size,'#ff8a35',.3*k);}
   else if(f.k==='beam'){const c=f.car,k=(f.weak?.55:.9)*(f.weak?stutter(t,q,1):1);if(k>.03){n.point(f.x,f.y,270,'#fff1cd',k,f.a,c,c?.n%3===0?1:3);n.glow(f.x,f.y,20,'#fff1cd',.5*k);}}
   else if(f.k==='hazard'){if((t*1.2+q)%1<.5){const c=f.car;for(const [u,v] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const X=f.x+Math.cos(f.a)*u*c.length*.46-Math.sin(f.a)*v*c.width*.38,Y=f.y+Math.sin(f.a)*u*c.length*.46+Math.cos(f.a)*v*c.width*.38;n.glow(X,Y,17,'#ffab2e',.6);}n.point(f.x,f.y,92,'#ffab2e',.42,null,f.car);}}
   else if(f.k==='blues'){const s=Math.sin(t*(7+q)+q*9)>0?1:-1,X=f.x-Math.sin(f.a)*s*18,Y=f.y+Math.cos(f.a)*s*18;n.point(X,Y,175,'#2f7dff',.8,null,f.car);n.glow(X,Y,38,'#5aa0ff',.55);}
   else if(f.k==='floodlight'){const k=f.sick?stutter(t,q,1):.95;if(k>.03){const X=f.x+Math.cos(f.a)*20,Y=f.y-44+Math.sin(f.a)*20;n.point(X,Y+30,330,'#dbe8ec',.86*k,f.a,f,3);n.glow(f.x,f.y-51,30,'#f2f7f4',.7*k);n.point(f.x,f.y,80,'#dbe8ec',.4*k);}}
   else if(f.k==='lamp'){const k=f.on??stutter(t,q,f.bad);if(k>.03){n.point(f.x,f.y+14,190,'#ffc27c',.95*k);n.glow(f.x,f.y,12,'#fff1cd',.9*k);n.glow(f.x,f.y,40,'#ffc27c',.3*k);}}
   else if(f.k==='lantern'||f.k==='candles'){const k=.85+.1*Math.sin(t*6+q*20);n.point(f.x,f.y,f.k==='candles'?170:128,'#ffb765',.8*k);n.glow(f.x,f.y-4,16,'#ffdf9c',.7*k);}
   else if(f.k==='window'){const k=f.steady?1:stutter(t,q,1);if(k>.03){n.glow(f.x+f.w/2,f.y+f.h/2,f.w*.9,f.steady?'#ffcf7c':'#cfe6ee',.62*k,f.h*.95);n.point(f.x+f.w/2,f.y+f.h+16,92,f.steady?'#ffcf7c':'#cfe6ee',.44*k);}}
   else if(f.k==='neon'){const k=stutter(t*1.4,q,1)*(Math.sin(t*.21+q*30)>.25?1:0);if(k>.03){n.glow(f.x,f.y,f.w*.5,'#ff5f86',.3*k,18);n.point(f.x,f.y+62,150,'#ff7f9c',.42*k);}}
   else if(f.k==='amber'){if((t*.9+q)%1<.5){n.point(f.x,f.y+30,128,'#ffae2e',.62);n.glow(f.x,f.y-2,20,'#ffb52e',.75);}}
   else if(f.k==='spark'){const k=1-(t-(f.hit??-9))/.4;if(k>0)n.point(f.x,f.y,240,'#bfe0ff',k);}
   else if(f.k==='sign')n.glow(f.x,f.y,44,'#ffb52e',.22,22);
   else if(f.k==='tv'){const k=.5+.3*Math.sin(t*13)+.2*Math.sin(t*31);n.point(f.x,f.y+20,90,'#9fc4e8',.34*k);}
   // Hardly there at all, until your eyes get used to it.
   else if(f.k==='heart'){const k=.5+.5*Math.sin(t*1.15);n.point(f.x,f.y,430,'#d6de34',.5+.14*k);n.glow(f.x,f.y,230,'#d9e03a',.17+.06*k,200);}
   else if(f.k==='pulse'){const k=.5+.5*Math.sin(t*1.5+q*9);n.point(f.x,f.y,f.size*2.6,'#d2da3a',.24+.1*k);n.glow(f.x,f.y,f.size*.9,'#d9e03a',.13,f.size*.7);}
   else if(f.k==='motes')n.glow(f.x,f.y,30,'#d9e03a',.09);
  }
  for(const {item:g} of this.w.low.query(a.left,a.top,a.right,a.bottom))if(g.k==='goop'&&g.size>=10)n.glow(g.x,g.y,g.size*1.15,'#cfd838',.1,g.size*.9);});
  for(const {item:s} of this.w.walls.query(a.left-60,a.top-60,a.right+60,a.bottom+60))if(s.q)n.caster(s.x,s.y,Math.min(s.q,16),34);else n.block(s.x,s.y,s.hl*2,s.hw*2,s.a,s.tall||24,s.t);
 }
}
