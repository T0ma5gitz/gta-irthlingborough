// The sound of a town with nobody in it. Short noises made once in code, each
// placed to the left or right and dulled by how far away it is.
import {rng} from './after-plan.mjs?v=177';
import {TOWER} from './church-bells.mjs?v=148';
import {VOICES,CARRY,LOOPED} from './after-voices.mjs?v=177';
const RATE=22050,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const make=(s,fn)=>{const n=Math.round(s*RATE),d=new Float32Array(n);fn(d,n);return d;};
// Filtered noise: lo and hi are rough cut-offs between 0 and 1.
const noise=(r,lo)=>{let a=0,b=0;return()=>{const v=r()*2-1;a+=(v-a)*lo;b+=(a-b)*lo;return b;};};
const level=(d,to)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=to/m;return d;};
// The ends are blended so that a loop has no seam.
const seamless=d=>{const n=Math.floor(RATE*.5),o=d.slice(0,d.length-n);for(let i=0;i<n;i++){const k=i/n;o[i]=d[i]*Math.sqrt(k)+d[d.length-n+i]*Math.sqrt(1-k);}return o;};
const MAKE={
 wind:()=>seamless(level(make(9,(d,n)=>{const r=rng(3),a=noise(r,.03),b=noise(r,.09);for(let i=0;i<n;i++){const t=i/RATE,g=.55+.28*Math.sin(t*.7)+.17*Math.sin(t*1.9+1);d[i]=a()*g*1.6+b()*g*g*.5;}}),.6)),
 rain:()=>seamless(level(make(4,(d,n)=>{const r=rng(5),a=noise(r,.5);let p=0;for(let i=0;i<n;i++){if(r()<.0022)p=r();p*=.985;d[i]=a()*.5+(r()*2-1)*p*.5;}}),.5)),
 fire:()=>seamless(level(make(4,(d,n)=>{const r=rng(7),a=noise(r,.06);let p=0;for(let i=0;i<n;i++){if(r()<.0009)p=.4+r();p*=.965;d[i]=a()*1.1+(r()*2-1)*p*.55;}}),.6)),
 hum:()=>seamless(level(make(2.5,(d,n)=>{const r=rng(9),a=noise(r,.3);for(let i=0;i<n;i++){const t=i/RATE,b=Math.sin(TAU*100*t),k=.7+.3*Math.sin(t*5.03);d[i]=(b*.5+Math.sin(TAU*200*t)*.3+Math.sin(TAU*300*t)*.14)*k+a()*.1*Math.abs(b);}}),.5)),
 static:()=>seamless(level(make(4,(d,n)=>{const r=rng(11),a=noise(r,.45);for(let i=0;i<n;i++){const t=i/RATE,g=.5+.5*Math.sin(t*1.57)*Math.sin(t*4.7);d[i]=a()*(.35+.5*g)+Math.sin(TAU*(880+120*Math.sin(t*3.14))*t)*.03*g;}}),.4)),
 goo:()=>seamless(level(make(4,(d,n)=>{const r=rng(13),a=noise(r,.02);for(let i=0;i<n;i++)d[i]=a()*1.4;for(let k=0;k<9;k++){const at=Math.floor(r()*(n-5000)),f=90+r()*150;for(let i=0;i<3600;i++){const u=i/3600;d[at+i]+=Math.sin(TAU*f*(1+u*1.5)*i/RATE)*Math.sin(u*Math.PI)*.22;}}}),.55)),
 crow:()=>level(make(1.25,(d,n)=>{const r=rng(15);for(const [at,l,f] of [[0,.27,520],[.38,.24,500],[.74,.33,470]]){let p=0;for(let i=0;i<l*RATE;i++){const u=i/(l*RATE);p+=TAU*f*(1+.14*Math.sin(u*3)-.2*u)/RATE;const v=Math.sign(Math.sin(p))*.25+Math.sin(p*2.02)*.5+Math.sin(p*3.03)*.4;d[Math.floor(at*RATE)+i]+=v*(.6+.6*r())*Math.sin(Math.min(1,u*7)*Math.PI/2)*(1-u)**.7;}}}),.7),
 flap:()=>level(make(1.6,(d,n)=>{const r=rng(17),a=noise(r,.3);for(let i=0;i<n;i++){const t=i/RATE;d[i]=a()*Math.max(0,Math.sin(t*TAU*(10-t*1.6)))**2*Math.exp(-t*1.6);}}),.8),
 creak:()=>level(make(1.5,(d,n)=>{let p=0;const r=rng(19);for(let i=0;i<n;i++){const u=i/n,f=190+150*Math.sin(u*2.6)+34*Math.sin(u*47);p+=TAU*f/RATE;d[i]=(Math.sin(p)+.6*Math.sin(p*2.76)+.4*Math.sin(p*5.4))*(.4+.6*Math.abs(Math.sin(u*64)))*Math.sin(u*Math.PI)**.6*(.8+.3*r());}}),.5),
 rattle:()=>level(make(1.4,(d,n)=>{const r=rng(21);for(let k=0;k<11;k++){const at=Math.floor((k*.1+r()*.06)*RATE),f=900+r()*1500;for(let i=0;i<2600&&at+i<n;i++)d[at+i]+=(Math.sin(TAU*f*i/RATE)+Math.sin(TAU*f*1.51*i/RATE)*.7)*Math.exp(-i/420)*(.3+r()*.1)*(1-k/14);}}),.5),
 crash:()=>level(make(2.6,(d,n)=>{const r=rng(23),a=noise(r,.12),b=noise(r,.5);for(let i=0;i<n;i++){const t=i/RATE;d[i]=a()*Math.exp(-t*3)*2+b()*Math.exp(-t*7)*.8;}for(let k=0;k<14;k++){const at=Math.floor(r()*1.5*RATE),f=300+r()*2100;for(let i=0;i<5000&&at+i<n;i++)d[at+i]+=Math.sin(TAU*f*i/RATE)*Math.exp(-i/900)*.16*(1-at/n);}}),.8),
 glass:()=>level(make(1.3,(d,n)=>{const r=rng(25),b=noise(r,.8);for(let i=0;i<n;i++)d[i]=b()*Math.exp(-i/RATE*16)*1.4;for(let k=0;k<30;k++){const at=Math.floor(r()**2*.9*RATE),f=2100+r()*4800;for(let i=0;i<2400&&at+i<n;i++)d[at+i]+=Math.sin(TAU*f*i/RATE)*Math.exp(-i/330)*.2;}}),.7),
 drip:()=>level(make(.35,(d,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/RATE;p+=TAU*(620+900*t*4)/RATE;d[i]=Math.sin(p)*Math.exp(-t*26);}}),.5),
 zap:()=>level(make(.6,(d,n)=>{const r=rng(27);let g=0;for(let i=0;i<n;i++){const t=i/RATE;if(r()<.006)g=r();g*=.994;d[i]=(r()*2-1)*g*Math.exp(-t*5)+Math.sign(Math.sin(TAU*100*t))*.18*Math.exp(-t*7);}}),.6),
 dog:()=>level(make(1.9,(d,n)=>{const r=rng(29);for(const [at,f] of [[0,310],[.42,330],[1.15,300]]){let p=0;const l=.2;for(let i=0;i<l*RATE;i++){const u=i/(l*RATE);p+=TAU*f*(1+.5*Math.sin(u*Math.PI)-.25*u)/RATE;d[Math.floor(at*RATE)+i]+=(Math.sin(p)+.7*Math.sin(p*2)+.5*Math.sin(p*3)+(r()*2-1)*.5)*Math.sin(Math.min(1,u*9)*Math.PI/2)*(1-u);}}}),.7),
 // Might be a person. Might have been.
 moan:()=>level(make(3.2,(d,n)=>{const r=rng(31),a=noise(r,.2);let p=0,x=0,y=0,u1=0,v1=0;for(let i=0;i<n;i++){const u=i/n,t=i/RATE,f=96+26*Math.sin(u*Math.PI)-22*u+3*Math.sin(t*31);p+=f/RATE;p%=1;const s=(p<.12?1-p/.12:0)-.06+a()*.25,w=TAU*(430+170*Math.sin(u*2.4))/RATE,q=.988,o=s+2*q*Math.cos(w)*x-q*q*y;y=x;x=o;const w2=TAU*960/RATE,o2=s+2*.985*Math.cos(w2)*u1-.985*.985*v1;v1=u1;u1=o2;d[i]=(o+o2*.35)*Math.sin(u*Math.PI)**.8*(.75+.25*Math.sin(t*19));}}),.6),
 whine:()=>level(make(.9,(d,n)=>{let p=0;for(let i=0;i<n;i++){const u=i/n;p+=TAU*(780+260*Math.sin(u*5))/RATE;d[i]=(Math.sin(p)+.3*Math.sin(p*2))*Math.sin(u*Math.PI)*.7;}}),.35),
 hiss:()=>level(make(.8,(d,n)=>{const r=rng(33);let l=0;for(let i=0;i<n;i++){const v=r()*2-1;d[i]=(v-l)*Math.sin(i/n*Math.PI)**.5;l=v;}}),.4),
 rats:()=>level(make(.9,(d,n)=>{const r=rng(35);for(let k=0;k<5;k++){const at=Math.floor((k*.13+r()*.06)*RATE),f=2600+r()*1500;let p=0;for(let i=0;i<1500;i++){p+=TAU*f*(1+.25*Math.sin(i/1500*Math.PI))/RATE;d[at+i]+=Math.sin(p)*Math.sin(i/1500*Math.PI)*.5;}}const b=noise(r,.6);for(let i=0;i<n;i++)d[i]+=b()*.14*Math.max(0,Math.sin(i/RATE*TAU*17));}),.35),
 hooves:()=>level(make(1.5,(d,n)=>{const r=rng(37),a=noise(r,.16);for(let k=0;k<8;k++){const at=Math.floor((k*.17+(k%2)*.05)*RATE);for(let i=0;i<2000&&at+i<n;i++)d[at+i]+=a()*Math.exp(-i/260)*2.4*(1-k*.09);}}),.6),
 // A torch switch: the press, and the smaller noise of it letting go.
 click:()=>level(make(.07,(d,n)=>{const r=rng(45),a=noise(r,.75);for(const [at,g,f] of [[0,1,2300],[.034,.45,3100]])for(let i=0;i<420&&at*RATE+i<n;i++)d[Math.floor(at*RATE)+i]+=(a()*.9+Math.sin(TAU*f*i/RATE)*.35+Math.sin(TAU*f*.31*i/RATE)*.5)*Math.exp(-i/52)*g;}),.5),
 step:()=>level(make(.22,(d,n)=>{const r=rng(39),a=noise(r,.22);for(let i=0;i<n;i++)d[i]=a()*(Math.exp(-i/420)+.6*Math.exp(-((i-1700)**2)/180000));}),.5),
 car:()=>level(make(.62,(d,n)=>{for(let i=0;i<n;i++){const t=i/RATE,f=t<.31?820:640,e=Math.min(1,(t%.31)*60)*Math.min(1,(.31-t%.31)*60);d[i]=(Math.sin(TAU*f*t)+.4*Math.sign(Math.sin(TAU*f*t))+.3*Math.sin(TAU*f*3*t))*e;}}),.5),
 horn:()=>level(make(1.9,(d,n)=>{for(let i=0;i<n;i++){const t=i/RATE,e=Math.min(1,t*40)*Math.min(1,(1.9-t)*16)*(t>1.2?.7+.3*Math.sin(t*61):1);let v=0;for(const f of [392,494])for(let h=1;h<6;h++)v+=Math.sin(TAU*f*h*t)/h;d[i]=v*e;}}),.5),
 bell:()=>level(make(6.5,(d,n)=>{for(const [f,a,k] of [[131,1,.5],[262,.7,.75],[314,.5,1],[393,.34,1.2],[524,.3,1.6],[787,.16,2.6]])for(let i=0;i<n;i++){const t=i/RATE;d[i]+=Math.sin(TAU*f*t+Math.sin(t*3)*.1)*a*Math.exp(-t*k)*Math.min(1,t*90);}}),.7),
 thunder:()=>level(make(5.5,(d,n)=>{const r=rng(43),a=noise(r,.022),b=noise(r,.2);for(let i=0;i<n;i++){const t=i/RATE,g=Math.exp(-t*.8)*(.55+.45*Math.sin(t*3.1+Math.sin(t*7)))+Math.exp(-((t-.16)**2)*50);d[i]=a()*g*2.4+b()*Math.exp(-t*6)*.5;}}),.95)
};
// How far each of them carries, and how loud it is standing next to it.
const REACH={fire:[330,.5],hum:[230,.24],static:[170,.3],goo:[560,.55],car:[1500,.5],horn:[1300,.6]};
export class AfterSound{
 constructor(audio){this.audio=audio;this.made={};this.loops={};this.next=6;this.quiet=0;this.todo=Object.keys(MAKE);this.later=[];this.hire();}
 // Voices take a while to make, so somebody else does it while he walks about.
 hire(){const fail=()=>{this.alone=true;this.todo.push(...Object.keys(VOICES).filter(k=>!this.made[k]));};try{const w=this.hand=new Worker(new URL('./after-voices.mjs?v=177',import.meta.url),{type:'module'});w.onmessage=e=>{if(e.data.k)this.made[e.data.k]={d:e.data.d};else w.terminate();};w.onerror=()=>{w.terminate();fail();};}catch{fail();}}
 get live(){const c=this.audio.ctx;return c&&this.audio.sfx&&c.state!=='closed'?c:null;}
 buffer(k){const c=this.live;if(!c)return null;const was=this.made[k];if(was?.ctx===c)return was.b;const d=was?.d||(MAKE[k]?MAKE[k]():this.alone?VOICES[k]():null);if(!d)return null;const b=c.createBuffer(1,d.length,RATE);b.getChannelData(0).set(d);this.made[k]={d,b,ctx:c};return b;}
 chain(pan,low,gain){const c=this.live,v=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner?.();f.type='lowpass';f.frequency.value=low;v.gain.value=gain;f.connect(v);if(p){p.pan.value=pan;v.connect(p);p.connect(this.out());}else v.connect(this.out());return {v,f,p,end:p||v};}
 out(){const c=this.live;if(this.bus?.context!==c){this.bus=c.createGain();this.bus.gain.value=this.room?.42:1;this.bus.connect(this.audio.sfx);}return this.bus;}
 // Where something is, as a place between the ears, a loudness and a dullness.
 place(x,y,reach){const d=Math.hypot(x-this.x,y-this.y),near=clamp(1-d/reach);return {pan:clamp((x-this.x)/Math.max(260,d*1.1),-.9,.9),gain:near*near,low:500+near*near*9000,d};}
 at(kind,x,y,{level=1,reach=900,rate=1}={}){if(!this.live)return;const q=this.place(x,y,reach);if(q.gain>.003)this.play(kind,{level:level*q.gain,pan:q.pan,low:q.low,rate});}
 play(kind,{level=1,pan=0,low=9000,rate=1,wait=0}={}){const c=this.live,b=this.buffer(kind);if(!b)return;const s=c.createBufferSource(),q=this.chain(pan,low,level);s.buffer=b;s.playbackRate.value=rate*(.95+Math.random()*.1);s.connect(q.f);s.start(c.currentTime+wait);s.onended=()=>{s.disconnect();q.f.disconnect();q.v.disconnect();q.end.disconnect();};}
 loop(id,kind,gain,pan=0,low=9000){
  const c=this.live;let m=this.loops[id];if(m&&m.c!==c){delete this.loops[id];m=null;}if(!c)return;
  if(!m){if(gain<.004)return;const b=this.buffer(kind);if(!b)return;const s=c.createBufferSource(),q=this.chain(pan,low,0);s.buffer=b;s.loop=true;s.connect(q.f);s.start(0,Math.random()*b.duration);m=this.loops[id]={...q,s,c};}
  const t=c.currentTime;m.v.gain.setTargetAtTime(gain,t,.25);m.f.frequency.setTargetAtTime(low,t,.25);m.p?.pan.setTargetAtTime(pan,t,.2);
  if(gain<.004){m.idle=(m.idle||0)+1;if(m.idle>14){try{m.s.stop(t+1);}catch{}delete this.loops[id];}}else m.idle=0;
 }
 // Called about ten times a second, which is plenty for things that stand still.
 step(dt,p,fx,sky,dark,room,near=[]){
  if(!this.live)return;this.x=p.x;this.y=p.y;if(this.room!==!!room){this.room=!!room;this.out().gain.setTargetAtTime(room?.42:1,this.live.currentTime,.15);}
  if(this.todo.length)this.buffer(this.todo.shift());
  const w=sky.now;const deep=!!room?.deep;this.loop('wind','wind',deep?.2:.13+w.wind*.34,Math.sin(performance.now()/9000)*.3,deep?170:room?500:900+w.wind*2600);this.loop('rain','rain',deep?0:w.rain*.34,0,room?900:6500);
  const best={};for(const f of fx||[]){const k=f.k==='heart'||f.k==='pulse'&&f.size>30?'goo':f.k==='floodlight'||f.k==='neon'||f.k==='lamp'?'hum':f.k==='alarm'||f.k==='horn'?null:f.k;if(k&&REACH[k]&&k!=='static'){const q=this.place(f.x,f.y,REACH[k][0]*(f.k==='heart'?1.9:1));if(!best[k]||q.gain>best[k].gain)best[k]=q;}
   if(f.k==='alarm'||f.k==='horn'){f.at??=4+Math.random()*30;f.at-=dt;if(f.at<0){const q=this.place(f.x,f.y,1500);if(f.k==='horn'){f.at=11+Math.random()*24;this.play('horn',{level:.55*q.gain,pan:q.pan,low:q.low*.7});}else{f.at=40+Math.random()*60;for(let i=0;i<13;i++)this.play('car',{level:.4*q.gain,pan:q.pan,low:q.low*.7,wait:i*.64});}}}
   if(f.k==='drip'&&Math.random()<dt*(room?.deep?.34:.2))this.at('drip',f.x,f.y,{level:room?.deep?.5:.22,reach:room?.deep?520:260,rate:.8+Math.random()*.5});}
  for(const k of ['fire','hum','goo']){const q=best[k];this.loop(k,k,q?q.gain*REACH[k][1]:0,q?.pan||0,q?.low||800);}
  this.loop('static','static',room?.radio||0,.3,3200);
  for(const k in LOOPED){const e=near.find(q=>q[0]===k)?.[1],q=e&&this.place(e.x,e.y,LOOPED[k][1]);this.loop(k,k,q?q.gain*LOOPED[k][0]*(room?1.7:1):0,q?.pan||0,q?.low||600);}
  for(let i=this.later.length-1;i>=0;i--)if((this.later[i].wait-=dt)<=0){const [q]=this.later.splice(i,1);this.play(q.kind,q);}
  // Mostly nothing. Then, a long way off, something.
  if((this.next-=dt)>0)return;this.next=room?16+Math.random()*26:7+Math.random()*19;
  const far=(kind,level,o={})=>this.play(kind,{level,pan:Math.random()*1.7-.85,low:700+Math.random()*900,...o}),n=Math.random();
  if(Math.random()<.24){this.next+=18;return;}
  // Under all that rock there is only the timber settling, and whatever else is down there.
  if(deep){if(n<.4)far('creak',.24,{rate:.45+Math.random()*.3,low:1100});else if(n<.62)far('crash',.16,{rate:.5,low:300});else if(n<.8)far('rats',.16,{low:2600});else far('moan',.2,{rate:.66+Math.random()*.25,low:480});return;}
  if(n<.19)far('creak',.17,{rate:.7+Math.random()*.5,low:1800});else if(n<.33)far('rattle',.13,{low:2400});else if(n<.5)dark<.6&&!room?far('crow',.2,{low:2400,rate:.9+Math.random()*.2}):far('dog',.12);else if(n<.6)far('dog',.13);else if(n<.69)far('crash',.2);else if(n<.77)far('glass',.13,{low:3000});else if(n<.88)far('moan',.14+dark*.08,{rate:.8+Math.random()*.35,low:650});
  else if(n<.94){const q=this.place(TOWER.x,TOWER.y,9000);this.play('bell',{level:.1+.3*q.gain,pan:q.pan*.8,low:600+q.gain*2500,rate:.98});}
  // Footsteps that stop just after yours do.
  else if(p.moving&&!room){const side=Math.random()<.5?-.6:.6,m=3+Math.floor(Math.random()*3);for(let i=0;i<m;i++)this.play('step',{level:.3-.03*i,pan:side,low:1500,wait:.2+i*.37});}
 }
 hear(kind,e){if(!this.live)return;if(kind==='voice'){const [level,reach]=CARRY[e.k]||[.5,500];this.at(e.k,e.x,e.y,{level:level*(e.level||1)*(this.room?1.7:1),reach,rate:e.rate||1});return;}if(kind==='gain'){this.play('gain',{level:.5});return;}if(kind==='meet'){this.play('meet',{level:.6});return;}if(kind==='down'){[0,.95,2.1].forEach((wait,i)=>this.play('heart',{level:(this.room?1.6:.8)*(1-i*.25),wait,low:900,rate:1-i*.1}));return;}if(kind==='click'){this.play('click',{level:.2,low:5200,rate:e.on?1:.86});return;}if(kind==='thunder'){this.later.push({kind,wait:e.wait,level:e.level*.95,low:900+e.level*3000});return;}if(kind==='crows'){this.at('flap',e.x,e.y,{level:.34,reach:700});if(Math.random()<.7)this.at('crow',e.x,e.y,{level:.26,reach:900});return;}const k={zap:'zap',hooves:'hooves',whine:'whine',hiss:'hiss',rats:'rats'}[kind];if(k)this.at(k,e.x,e.y,{level:k==='zap'?.34:.3,reach:620});}
 stop(){for(const m of Object.values(this.loops))try{m.v.gain.setTargetAtTime(0,m.c.currentTime,.08);m.s.stop(m.c.currentTime+.5);}catch{}this.loops={};}
}
