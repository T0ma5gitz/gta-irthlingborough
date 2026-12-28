// The noises the opening of Act 2 needs, each built the first time it is heard.
const RATE=24000,TAU=Math.PI*2;
const env=(t,a,d)=>Math.min(1,t/a)*Math.exp(-Math.max(0,t-a)*d);
function make(seconds,fn){const out=new Float32Array(Math.round(seconds*RATE));let seed=991,low=0,low2=0;const s={noise:()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;},soft:k=>{low+=(s.noise()-low)*k;return low;},softer:k=>{low2+=(low-low2)*k;return low2;}};for(let i=0;i<out.length;i++){const t=i/RATE;out[i]=fn(t,s)*Math.min(1,(seconds-t)/.02);}return out;}
const ring=(t,partials,d)=>partials.reduce((n,[f,a,k=1])=>n+Math.sin(t*f*TAU)*a*Math.exp(-t*d*k),0);
const metal=[[412,.5],[683,.42,1.2],[1129,.34,1.5],[1744,.26,2],[2617,.2,2.6],[3820,.12,4]];
const RECIPES={
 breathIn:()=>make(.95,(t,s)=>{const n=s.noise()-s.soft(.32);return n*.16*Math.sin(Math.min(1,t/.95)*Math.PI)**1.4;}),
 breathOut:()=>make(1.25,(t,s)=>{s.soft(.24);return s.softer(.6)*.62*2.2*Math.sin(Math.min(1,t/1.25)**.7*Math.PI)**1.3;}),
 scrape:()=>make(.5,(t,s)=>{const n=s.noise()-s.soft(.18),grit=.55+.45*Math.sin(t*150+Math.sin(t*63)*4);return n*.42*grit*env(t,.05,7)+Math.sin(t*88*TAU)*.35*env(t,.004,26);}),
 soil:()=>make(.7,(t,s)=>{s.soft(.09);return s.softer(.4)*1.6*env(t,.03,6)+Math.sin(t*64*TAU)*.4*env(t,.006,15);}),
 clang:()=>make(1.7,(t,s)=>ring(t,metal,3.1)*.5+s.noise()*.25*Math.exp(-t*90)),
 stones:()=>make(1.9,(t,s)=>{let v=0;for(let i=0;i<16;i++){const u=t-i*.075-(i*i%7)*.031;if(u>0)v+=Math.sin(u*(180+i*37%240)*TAU)*Math.exp(-u*48)*.3;}return v+(s.noise()-s.soft(.2))*.18*env(t,.05,2.4);}),
 rumble:()=>make(3.4,(t,s)=>{s.soft(.025);const w=Math.sin(Math.min(1,t/3.4)*Math.PI)**1.6;return (s.softer(.12)*5+Math.sin(t*(47+t*2)*TAU)*.2+Math.sin(t*71*TAU)*.09)*w;}),
 drip:()=>make(.9,t=>{const one=u=>u<0?0:Math.sin((900*u+1500*u*u*8)*TAU)*Math.exp(-u*38);return one(t)*.4+one(t-.17)*.15+one(t-.34)*.07;}),
 thud:()=>make(.8,(t,s)=>{s.soft(.05);return Math.sin((44*t+20*(1-Math.exp(-t*18))/18)*TAU)*.95*env(t,.006,8)+s.softer(.3)*1.1*env(t,.01,11);}),
 tray:()=>make(1.4,(t,s)=>{let v=0;for(const [at,l,k] of [[0,1,1],[.13,.6,1.12],[.24,.45,.93],[.33,.3,1.2],[.4,.22,1.05],[.45,.16,1.1],[.49,.1,1]]){const u=t-at;if(u>0)v+=ring(u*k,metal,9)*l*.36+s.noise()*Math.exp(-u*130)*l*.2;}return v;}),
 ladder:()=>make(1.2,(t,s)=>{let v=0;for(let i=0;i<3;i++){const u=t-i*.32;if(u>0)v+=Math.sin(u*(236-i*16)*TAU)*Math.exp(-u*34)*.5+s.noise()*Math.exp(-u*100)*.13;}return v;}),
 buzz:()=>make(1,t=>{const on=t<.38||t>.5&&t<.88?1:0,u=t<.45?t:t-.5;return on*Math.min(1,u/.02,(.38-u)/.03)*(Math.sin(t*168*TAU)*.55+Math.sin(t*336*TAU)*.25+Math.sin(t*504*TAU)*.13)*(.8+.2*Math.sin(t*41*TAU));}),
 hangup:()=>make(.42,(t,s)=>{let v=0;for(const [at,l] of [[0,.8],[.09,.5]]){const u=t-at;if(u>0)v+=s.noise()*Math.exp(-u*170)*l+Math.sin(u*980*TAU)*Math.exp(-u*110)*l*.35;}return v;}),
 doorShut:()=>make(.5,(t,s)=>{s.soft(.12);return Math.sin((82*t+3)*TAU)*.75*env(t,.004,17)+s.softer(.5)*1.2*env(t,.003,24)+(t>.07?s.noise()*Math.exp(-(t-.07)*120)*.22:0);}),
 click:()=>make(.16,(t,s)=>s.noise()*Math.exp(-t*240)*.7+Math.sin(t*1900*TAU)*Math.exp(-t*160)*.35+(t>.045?s.noise()*Math.exp(-(t-.045)*300)*.4:0)),
 bulb:()=>make(1.15,(t,s)=>{const f=Math.abs(Math.sin(t*61)*Math.sin(t*23))>.34?1:.12;return hum(t)*.42*f+(f<1?s.noise()*.05:0);}),
 bulbDie:()=>make(.5,t=>ring(t,[[2310,.5],[3970,.3,1.5],[5210,.15,2]],13)*.6+hum(t)*.4*Math.exp(-t*30)),
 bulb2:()=>make(3.2,(t,s)=>{const f=t<.09?1:t<.24?.06:t<.33?1:t<.52?.3:1;return hum(t)*.4*f*(t<.6?1:Math.max(.1,1-(t-.6)*.55))+(t<.55&&f<1?s.noise()*.07:0);}),
 castor:()=>make(3,(t,s)=>{s.soft(.2);const w=Math.sin(Math.min(1,t/2.95)*Math.PI)**.6,r=Math.sin(t*19*TAU+Math.sin(t*7)*3);return (s.softer(.5)*1.1*(.45+.55*r*r)+(Math.sin(t*1320*TAU+Math.sin(t*9*TAU)*5)*.05*(Math.sin(t*4.2)>.55?1:0)))*w;}),
 pen:()=>make(.17,t=>{const f=2300+Math.sin(t*46)*620+t*2600;return Math.sin(t*f*TAU+Math.sin(t*210*TAU)*1.1)*.24*Math.sin(Math.min(1,t/.165)*Math.PI);}),
 pin:()=>make(.22,(t,s)=>Math.sin(t*210*TAU)*Math.exp(-t*36)*.75+s.noise()*Math.exp(-t*210)*.45),
 gateClunk:()=>make(1.1,(t,s)=>{s.soft(.1);return Math.sin((62*t+2)*TAU)*.9*env(t,.003,9)+s.softer(.5)*1.3*env(t,.002,18)+ring(t,[[233,.4],[349,.3],[587,.2],[1174,.1,2]],6)*.45;}),
 gateHorn:()=>make(1.25,t=>{const one=u=>u<0||u>.46?0:Math.min(1,u/.015,(.46-u)/.03)*[1,2,3,4,5,7].reduce((n,k)=>n+Math.sin(u*233*k*TAU)/k,0)*.42;return one(t)+one(t-.62);}),
 gateMotor:()=>make(4.3,(t,s)=>{s.soft(.07);const w=Math.min(1,t/.35,(4.3-t)/.3),f=54+Math.min(1,t/.8)*16;let v=0;for(let n=1;n<6;n++)v+=Math.sin(t*f*n*TAU)/n;const tick=(t*9.2)%1;return (v*.3+s.softer(.35)*1.6+Math.exp(-tick*16)*(s.noise()*.16+Math.sin(tick*410)*.22)+Math.sin(t*(930+Math.sin(t*2.3)*140)*TAU)*.035*(Math.sin(t*3.7)>.5?1:0))*w;}),
 gateStop:()=>make(1.6,(t,s)=>{s.soft(.08);return Math.sin((48*t+3)*TAU)*1.05*env(t,.003,6)+s.softer(.45)*1.5*env(t,.002,12)+ring(t,metal,4.5)*.3;}),
 look:()=>make(.42,t=>(Math.sin(t*392*TAU)*Math.exp(-t*8)+(t>.13?Math.sin(t*370*TAU)*Math.exp(-(t-.13)*8):0))*.34*Math.min(1,t/.01)),
 caught:()=>make(.6,t=>(Math.sin(t*196*TAU)+.5*Math.sin(t*185*TAU)+.3*Math.sin(t*392*TAU))*.36*env(t,.01,5)),
 found:()=>make(.9,t=>[[659,0],[880,.1],[1175,.2]].reduce((n,[f,at])=>t>at?n+Math.sin((t-at)*f*TAU)*Math.exp(-(t-at)*7)*Math.min(1,(t-at)/.006)*.3:n,0)),
 cell:()=>make(2,(t,s)=>{s.soft(.09);return s.softer(.4)*1.7*env(t,.003,8)+Math.sin(t*58*TAU)*.8*env(t,.003,7)+ring(t,[[176,.4],[263,.34],[391,.26],[587,.2],[911,.12]],3.2)*.55;})
};
const hum=t=>Math.sin(t*100*TAU)*.5+Math.sin(t*200*TAU)*.36+Math.sin(t*300*TAU)*.2+Math.sin(t*500*TAU)*.12+Math.sin(t*1100*TAU)*.05;
const LEVEL={breathIn:1.7,breathOut:.45,scrape:1.7,soil:1.7,clang:1.1,stones:1.6,rumble:1,drip:.9,thud:1.35,tray:1.2,ladder:1.2,buzz:1.3,hangup:1.1,doorShut:1.4,click:1.2,bulb:.8,bulbDie:.8,bulb2:.8,castor:1.5,pen:.75,pin:1.1,gateClunk:1.2,gateHorn:.8,gateMotor:1.15,gateStop:1.35,look:1.2,caught:1.2,found:1,cell:1.1};
export const JINGLE='assets/act-2-jingle.mp3?v=114';
export class ActTwoSound{
 constructor(audio){this.audio=audio;this.data={};this.buffers=new WeakMap();this.counts={};this.jingle=null;}
 play(kind,{level=1,rate=1}={}){
  this.counts[kind]=(this.counts[kind]||0)+1;const a=this.audio,c=a.ctx;if(!c||!a.sfx||c.state==='closed'||!RECIPES[kind])return null;
  let mine=this.buffers.get(c);if(!mine)this.buffers.set(c,mine={});
  if(!mine[kind]){const d=this.data[kind]??=RECIPES[kind]();mine[kind]=c.createBuffer(1,d.length,RATE);mine[kind].getChannelData(0).set(d);}
  const s=c.createBufferSource(),v=c.createGain();s.buffer=mine[kind];s.playbackRate.value=rate;v.gain.value=(LEVEL[kind]||1)*level;s.connect(v);v.connect(a.sfx);s.start();s.onended=()=>{s.disconnect();v.disconnect();};return s;
 }
 // The title's music. Fetched during the dig, decoded once.
 loadJingle(){this.bytes??=fetch(JINGLE).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('jingle '+r.status))).catch(()=>{this.bytes=null;return null;});return this.bytes;}
 async readyJingle(){const c=this.audio.ctx;if(!c)return null;if(this.decoded?.ctx===c)return this.decoded.buffer;const bytes=await this.loadJingle();if(!bytes)return null;try{const buffer=await c.decodeAudioData(bytes.slice(0));this.decoded={ctx:c,buffer};return buffer;}catch{return null;}}
 startJingle(buffer){
  const a=this.audio,c=a.ctx;if(!c||!buffer||c.state==='closed')return null;const s=c.createBufferSource(),v=c.createGain();s.buffer=buffer;v.gain.value=JINGLE_LEVEL;s.connect(v);v.connect(a.music||a.sfx);const at=c.currentTime+.03;s.start(at);
  return this.jingle={get time(){return c.currentTime-at;},ctx:c,stop:()=>{v.gain.cancelScheduledValues(c.currentTime);v.gain.setTargetAtTime(0,c.currentTime,.12);try{s.stop(c.currentTime+.6);}catch{}s.onended=()=>{s.disconnect();v.disconnect();};}};
 }
}
export const JINGLE_LEVEL=1.6;
