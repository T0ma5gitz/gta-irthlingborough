// The noises the opening of Act 2 needs, each built the first time it is heard.
import {giantNoises,GIANT_LEVEL,TRACKS} from './giant-sound.mjs?v=145';
const RATE=24000,PI=Math.PI,TAU=PI*2;
const env=(t,a,d)=>Math.min(1,t/a)*Math.exp(-Math.max(0,t-a)*d);
let later=null;
function make(seconds,fn){const out=new Float32Array(Math.round(seconds*RATE));let seed=991,low=0,low2=0,i=0;const s={noise:()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;},soft:k=>{low+=(s.noise()-low)*k;return low;},softer:k=>{low2+=(low-low2)*k;return low2;}},run=n=>{const end=Math.min(out.length,i+n);for(;i<end;i++){const t=i/RATE;out[i]=fn(t,s)*Math.min(1,(seconds-t)/.02);}return i>=out.length;};if(later)later.run=run;else run(Infinity);return out;}
const ring=(t,partials,d)=>partials.reduce((n,[f,a,k=1])=>n+Math.sin(t*f*TAU)*a*Math.exp(-t*d*k),0);
const metal=[[412,.5],[683,.42,1.2],[1129,.34,1.5],[1744,.26,2],[2617,.2,2.6],[3820,.12,4]];
// A steady noise with its tail folded into its beginning, so it never clicks.
const loopOf=(seconds,fn)=>{const a=make(seconds+.3,fn),n=Math.round(seconds*RATE),x=a.length-n;for(let i=0;i<x;i++){const f=i/x;a[i]=a[i]*f+a[n+i]*(1-f);}return a.slice(0,n);};
const RECIPES={
 // Timber, tin, a portaloo, and a dumper truck in some sand.
 woodCrash:()=>make(1.1,(t,s)=>{let v=0;const n=s.noise();s.soft(.2);const d=s.softer(.4);for(let i=0;i<9;i++){const u=t-i*.045-(i*i%5)*.022;if(u>0){const f=210+i*67%330;v+=(Math.sin(u*f*TAU)*.42+Math.sin(u*f*2.7*TAU)*.18)*Math.exp(-u*34)*(1-i*.07)+n*Math.exp(-u*95)*.2;}}return Math.tanh(v+d*1.5*Math.exp(-t*15))*.85;}),
 metalCrash:()=>make(1.5,(t,s)=>{let v=0;const n=s.noise();s.soft(.1);const d=s.softer(.3);for(const [at,l,k] of [[0,1,1],[.07,.7,1.3],[.17,.6,.82],[.29,.45,1.5],[.42,.35,1.1],[.6,.24,1.7],[.74,.16,1.36]]){const u=t-at;if(u>0)v+=ring(u*k,metal,7.5)*l*.42+n*Math.exp(-u*110)*l*.22;}return Math.tanh(v+d*1.6*Math.exp(-t*17))*.85;}),
 slosh:()=>make(1.5,(t,s)=>{const n=s.noise(),l=s.soft(.12+.1*Math.sin(Math.min(1,t/.4)*Math.PI));let v=(n-l)*.2*env(t,.03,4.2)+l*.9*env(t,.02,3.4)*(.7+.3*Math.sin(t*37));for(let i=0;i<11;i++){const u=t-.18-i*.085-(i*i%4)*.02;if(u>0)v+=Math.sin((420+i*83%420+u*1700)*u*TAU)*Math.exp(-u*30)*.15;}return v;}),
 sandThump:()=>make(1,(t,s)=>{const n=s.noise();s.soft(.06);const d=s.softer(.35);return Math.tanh(Math.sin((40*t+18*(1-Math.exp(-t*20))/20)*TAU)*.9*env(t,.005,9)+d*2.1*env(t,.006,9)+(n-0)*.1*env(t,.06,5));}),
 // Everything out there that runs on red diesel, all at once. Goes round and round.
 plant:()=>make(2,(t,s)=>{const k=t*11%1,j=t*8.5%1,n=s.noise();s.soft(.08);const d=s.softer(.4);return (Math.sin(t*44*TAU)*.42+Math.sin(t*88*TAU)*.24+Math.sin(t*132*TAU)*.12)*(.55+.45*Math.exp(-k*6))+d*1.5*Math.exp(-k*7)+n*.05*Math.exp(-j*9)+Math.sin(t*34*TAU)*.3*Math.exp(-j*5);}),
 breathIn:()=>make(.95,(t,s)=>{const n=s.noise()-s.soft(.32);return n*.16*Math.sin(Math.min(1,t/.95)*Math.PI)**1.4;}),
 breathOut:()=>make(1.25,(t,s)=>{s.soft(.24);return s.softer(.6)*.62*2.2*Math.sin(Math.min(1,t/1.25)**.7*Math.PI)**1.3;}),
 scrape:()=>make(.5,(t,s)=>{const n=s.noise()-s.soft(.18),grit=.55+.45*Math.sin(t*150+Math.sin(t*63)*4);return n*.42*grit*env(t,.05,7)+Math.sin(t*88*TAU)*.35*env(t,.004,26);}),
 soil:()=>make(.7,(t,s)=>{s.soft(.09);return s.softer(.4)*1.6*env(t,.03,6)+Math.sin(t*64*TAU)*.4*env(t,.006,15);}),
 clang:()=>make(1.7,(t,s)=>ring(t,metal,3.1)*.5+s.noise()*.25*Math.exp(-t*90)),
 stones:()=>make(1.9,(t,s)=>{let v=0;for(let i=0;i<16;i++){const u=t-i*.075-(i*i%7)*.031;if(u>0)v+=Math.sin(u*(180+i*37%240)*TAU)*Math.exp(-u*48)*.3;}return v+(s.noise()-s.soft(.2))*.18*env(t,.05,2.4);}),
 rumble:()=>make(3.4,(t,s)=>{s.soft(.025);const w=Math.sin(Math.min(1,t/3.4)*Math.PI)**1.6;return (s.softer(.12)*5+Math.sin(t*(47+t*2)*TAU)*.2+Math.sin(t*71*TAU)*.09)*w;}),
 drip:()=>make(.9,t=>{const one=u=>u<0?0:Math.sin((900*u+1500*u*u*8)*TAU)*Math.exp(-u*38);return one(t)*.4+one(t-.17)*.15+one(t-.34)*.07;}),
 // Jingle, jingle. Only ever by accident.
 bells:()=>make(1.15,(t,s)=>{let v=0;for(let i=0;i<9;i++){const u=t-i*.052-(i*i%5)*.017;if(u>0){const f=2350+i*417%1500;v+=(Math.sin(u*f*TAU)*.34+Math.sin(u*f*1.52*TAU)*.2+Math.sin(u*f*2.31*TAU)*.1)*Math.exp(-u*(15+i%3*4))*(1-i*.07)*Math.min(1,u/.0015);}}return Math.tanh(v*.8)*Math.min(1,(1.15-t)/.2);}),
 hitch:()=>make(.75,(t,s)=>{const n=s.noise(),u=t-.085;return Math.sin((70*t+1.2)*TAU)*.7*env(t,.003,16)+n*.3*Math.exp(-t*110)+(u>0?ring(u,[[268,.42],[431,.32,1.2],[790,.2,1.7],[1430,.12,2.4]],10)*.75+n*.22*Math.exp(-u*140):0);}),
 // On the water. A blade going in, a hull meeting something, and the rest of it.
 paddleDip:()=>make(.62,(t,s)=>{const n=s.noise(),l=s.soft(.26);let v=l*.75*env(t,.035,9)+(n-l)*.07*env(t,.02,13);for(let i=0;i<5;i++){const u=t-.16-i*.067-(i*i%3)*.02;if(u>0)v+=Math.sin((520+i*163%370+u*900)*u*TAU)*Math.exp(-u*46)*.15;}return v;}),
 canoeBump:()=>make(.5,(t,s)=>{s.soft(.12);return Math.sin((96*t+22*(1-Math.exp(-t*30))/30)*TAU)*.8*env(t,.003,17)+Math.sin(t*243*TAU)*.28*env(t,.002,32)+s.softer(.4)*.55*env(t,.004,22);}),
 bubbles:()=>make(4.4,(t,s)=>{let v=0;for(let i=0;i<46;i++){const u=t-.02-Math.pow(i/46,.72)*4-(i*i%7)*.021;if(u>0&&u<.3){const f=150+i*71%260;v+=Math.sin((f*u+1500*u*u)*TAU)*Math.exp(-u*24)*(.16+.1*(i%3));}}s.soft(.03);return v+s.softer(.1)*1.4*Math.sin(Math.min(1,t/4.4)*Math.PI);}),
 deepMoan:()=>make(3.4,(t,s)=>{const w=Math.sin(Math.min(1,t/3.4)*Math.PI)**1.3,f=58-9*t/3.4+3*Math.sin(t*3.1);s.soft(.02);return (Math.sin(f*t*TAU)*.5+Math.sin(f*2.01*t*TAU)*.24+Math.sin(f*3.02*t*TAU)*.13*(1+Math.sin(t*9))+s.softer(.1)*3)*w;}),
 riverRise:()=>make(3,(t,s)=>{const n=s.noise(),l=s.soft(.2);s.softer(.05);const w=env(t,.35,1.15);let v=((n-l)*.24+l*1.05)*w+Math.sin((52*t-6*t*t/2)*TAU)*.42*env(t,.2,1.8);for(let i=0;i<22;i++){const u=t-.7-i*.09-(i*i%5)*.03;if(u>0)v+=Math.sin((640+i*97%520+u*700)*u*TAU)*Math.exp(-u*40)*.12;}return Math.tanh(v*1.15);}),
 // Low, long, and really rather sad about something.
 nennieCall:()=>make(2.6,(t,s)=>{const w=Math.min(1,t/.22)*Math.min(1,(2.6-t)/.7),p=74*t+17*Math.sin(Math.min(1,t/1.9)*Math.PI)*t*.42,r=.72+.28*Math.sin(t*23*TAU);s.soft(.07);let v=0;for(let k=1;k<9;k++)v+=Math.sin(p*k*TAU+k*.6)*[0,.5,.46,.34,.2,.17,.11,.08,.05][k];return Math.tanh((v*r*.85+s.softer(.35)*.75)*w*1.2)*.9;}),
 tailSlap:()=>make(2,(t,s)=>{const n=s.noise(),l=s.soft(.3);return Math.tanh((n*.55*Math.exp(-t*24)+l*1.5*env(t,.01,4.4)+(n-l)*.2*env(t,.09,2.6)+Math.sin((48*t+34*(1-Math.exp(-t*18))/18)*TAU)*1.05*env(t,.003,8))*1.2);}),
 // A wheel, a board, and not very many screws.
 plankDub:()=>make(.26,(t,s)=>{const n=s.noise();s.soft(.09);return Math.tanh((Math.sin((74*t+30*(1-Math.exp(-t*42))/42)*TAU)*.95*env(t,.0025,21)+Math.sin(t*176*TAU)*.34*env(t,.002,44)+Math.sin(t*331*TAU)*.12*env(t,.0015,75)+s.softer(.4)*.85*env(t,.002,38)+n*.07*Math.exp(-t*260))*1.25)*.8;}),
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
 // The laundry cart, for exactly as long as it is moving. No beginning and no end.
 cartRoll:()=>{const a=make(2.4,(t,s)=>{s.soft(.2);const r=Math.sin(t*17*TAU+Math.sin(t*6)*3);return s.softer(.5)*1.15*(.5+.5*r*r)+Math.sin(t*1240*TAU+Math.sin(t*8*TAU)*5)*.045*Math.max(0,Math.sin(t*2.5*TAU)-.35);}),n=2*RATE,x=a.length-n;for(let i=0;i<x;i++){const f=i/x;a[i]=a[i]*f+a[n+i]*(1-f);}return a.slice(0,n);},
 pen:()=>make(.17,t=>{const f=2300+Math.sin(t*46)*620+t*2600;return Math.sin(t*f*TAU+Math.sin(t*210*TAU)*1.1)*.24*Math.sin(Math.min(1,t/.165)*Math.PI);}),
 pin:()=>make(.22,(t,s)=>Math.sin(t*210*TAU)*Math.exp(-t*36)*.75+s.noise()*Math.exp(-t*210)*.45),
 gateClunk:()=>make(1.1,(t,s)=>{s.soft(.1);return Math.sin((62*t+2)*TAU)*.9*env(t,.003,9)+s.softer(.5)*1.3*env(t,.002,18)+ring(t,[[233,.4],[349,.3],[587,.2],[1174,.1,2]],6)*.45;}),
 gateHorn:()=>make(1.25,t=>{const one=u=>u<0||u>.46?0:Math.min(1,u/.015,(.46-u)/.03)*[1,2,3,4,5,7].reduce((n,k)=>n+Math.sin(u*233*k*TAU)/k,0)*.42;return one(t)+one(t-.62);}),
 gateMotor:()=>make(4.3,(t,s)=>{s.soft(.07);const w=Math.min(1,t/.35,(4.3-t)/.3),f=54+Math.min(1,t/.8)*16;let v=0;for(let n=1;n<6;n++)v+=Math.sin(t*f*n*TAU)/n;const tick=(t*9.2)%1;return (v*.3+s.softer(.35)*1.6+Math.exp(-tick*16)*(s.noise()*.16+Math.sin(tick*410)*.22)+Math.sin(t*(930+Math.sin(t*2.3)*140)*TAU)*.035*(Math.sin(t*3.7)>.5?1:0))*w;}),
 gateStop:()=>make(1.6,(t,s)=>{s.soft(.08);return Math.sin((48*t+3)*TAU)*1.05*env(t,.003,6)+s.softer(.45)*1.5*env(t,.002,12)+ring(t,metal,4.5)*.3;}),
 look:()=>make(.42,t=>(Math.sin(t*392*TAU)*Math.exp(-t*8)+(t>.13?Math.sin(t*370*TAU)*Math.exp(-(t-.13)*8):0))*.34*Math.min(1,t/.01)),
 caught:()=>make(.6,t=>(Math.sin(t*196*TAU)+.5*Math.sin(t*185*TAU)+.3*Math.sin(t*392*TAU))*.36*env(t,.01,5)),
 found:()=>make(.9,t=>[[659,0],[880,.1],[1175,.2]].reduce((n,[f,at])=>t>at?n+Math.sin((t-at)*f*TAU)*Math.exp(-(t-at)*7)*Math.min(1,(t-at)/.006)*.3:n,0)),
 zip:()=>make(.42,(t,s)=>(s.noise()-s.soft(.2))*.4*env(t,.05,5)*(.5+.5*Math.sin(t*(260+t*900)*3))),
 alert:()=>make(.75,t=>[[740,0],[1109,0],[1480,.05]].reduce((n,[f,at])=>t>at?n+(Math.sin((t-at)*f*TAU)+.4*Math.sin((t-at)*f*2*TAU))*Math.exp(-(t-at)*6.5)*Math.min(1,(t-at)/.004)*.26:n,0)),
 // A very large magnet: on, off, stuck on, and what hangs from it.
 clunkOn:()=>make(.55,(t,s)=>{s.soft(.1);const n=s.noise();return Math.sin((58*t+34*(1-Math.exp(-t*30))/30)*TAU)*.8*env(t,.003,13)+ring(t,[[262,.42],[455,.32,1.3],[803,.2,1.9],[1490,.1,2.6]],14)+n*.3*Math.exp(-t*140)+Math.sin(t*100*TAU)*.16*Math.min(1,t/.05)*Math.max(0,1-t/.5);}),
 clunkOff:()=>make(.5,(t,s)=>{const n=s.noise();const u=t-.045;return ring(t,[[338,.3],[612,.2,1.5]],20)+(u>0?ring(u,[[214,.42],[371,.3,1.4],[690,.16,2]],15)+Math.sin(u*62*TAU)*.5*Math.exp(-u*17):0)+n*.2*Math.exp(-t*120);}),
 winch:()=>make(.85,(t,s)=>{s.soft(.16);const w=Math.min(1,t/.05)*Math.max(0,1-(t/.85)**5),tick=Math.max(0,Math.sin(t*31*TAU))**8;return (Math.sin(t*(172-t*34)*TAU)*.15+Math.sin(t*(344-t*68)*TAU+Math.sin(t*37)*.6)*.09+s.softer(.45)*.55+tick*(s.noise()*.12+Math.sin(t*1900*TAU)*.1))*w;}),
 chainRattle:()=>make(.75,(t,s)=>{let v=0;const n=s.noise();for(let i=0;i<13;i++){const u=t-i*.046-(i*i%7)*.006;if(u>0)v+=(ring(u*(1+i%4*.16),[[1240,.3],[1985,.22,1.3],[3120,.12,1.8]],34)+n*Math.exp(-u*150)*.24)*(1-i/17);}return Math.tanh(v*1.1)*.7;}),
 magnetJam:()=>make(1.9,(t,s)=>{const n=s.noise(),f=96+150*(1-Math.exp(-t*1.7)),z=Math.sin(t*(50+t*20)*TAU)>.1?1:.35,w=Math.min(1,t/.04)*Math.max(0,1-(t/1.9)**4);let v=(Math.sin(t*f*TAU)*.34+Math.sin(t*f*2.01*TAU)*.22+Math.sin(t*f*3.02*TAU+Math.sin(t*21))*.13)*w;for(const at of [0,.13,.29,.5,.58]){const u=t-at;if(u>0)v+=n*Math.exp(-u*42)*.42;}return Math.tanh(v*z*1.25+n*.03*w)*.85;}),
 press:()=>make(2.1,(t,s)=>{s.soft(.07);const w=Math.min(1,t/.16)*Math.min(1,(2.1-t)/.24),f=54+t*17;return (Math.sin(t*f*TAU)*.42+Math.sin(t*f*2*TAU+Math.sin(t*9)*.5)*.2+Math.sin(t*f*5.02*TAU)*.06+s.softer(.35)*.95+Math.sin(t*(410+t*120)*TAU+Math.sin(t*61)*1.4)*.045*Math.max(0,Math.sin(t*5.3)))*w;}),
 engineCatch:()=>make(1.9,(t,s)=>{s.soft(.12);const crank=t<.72,f=crank?11+t*2:25+20*Math.exp(-(t-.72)*3.4),p=crank?t*f:t*25+20*(1-Math.exp(-(t-.72)*3.4))/3.4,beat=Math.sin(p*TAU),w=Math.min(1,t/.03)*Math.min(1,(1.9-t)/.5);return (crank?(beat*.22+Math.sin(p*TAU*7)*.12+s.softer(.4)*.8*Math.max(0,beat)):(Math.sin(p*TAU*2)*.42+Math.sin(p*TAU*4+.6)*.24+Math.sin(p*TAU*7)*.1+s.softer(.4)*1.1*(.5+.5*beat)))*w;}),
 plates:()=>make(1.05,(t,s)=>{const n=s.noise();let v=0;for(let i=0;i<9;i++){const u=t-i*.071-(i*i%5)*.021;if(u>0)v+=(ring(u*(1+(i*3%5)*.13),[[1510,.3],[2670,.22,1.2],[4230,.13,1.5],[5650,.07,2]],17)+n*Math.exp(-u*95)*.3)*(i===0||i===4?1:.5);}return Math.tanh(v)*.6;}),
 boing:()=>make(.8,(t,s)=>{s.soft(.08);return Math.sin((104*t+Math.sin(t*15*TAU)*.42*Math.exp(-t*4.5))*TAU)*.5*env(t,.004,6)+Math.sin((311*t+Math.sin(t*15*TAU)*.9*Math.exp(-t*4))*TAU)*.13*env(t,.004,7)+s.softer(.4)*1.2*env(t,.004,20);}),
 // Three things that go on for as long as he is up there.
 craneIdle:()=>loopOf(1.6,(t,s)=>{const b=Math.sin(t*25*TAU);s.soft(.1);return Math.sin(t*50*TAU)*.42+Math.sin(t*100*TAU+.6)*.2+Math.sin(t*175*TAU)*.08+s.softer(.4)*1*(.55+.45*b);}),
 craneRun:()=>loopOf(1.6,(t,s)=>{s.soft(.15);return Math.sin(t*130*TAU+Math.sin(t*10*TAU)*.5)*.17+Math.sin(t*260*TAU+Math.sin(t*10*TAU)*.8)*.12+Math.sin(t*520*TAU)*.035+s.softer(.45)*.75+Math.max(0,Math.sin(t*20*TAU))**6*s.noise()*.09;}),
 magnetHum:()=>loopOf(1.6,(t,s)=>{s.soft(.2);return (Math.sin(t*100*TAU)*.4+Math.sin(t*200*TAU)*.3+Math.sin(t*300*TAU+.4)*.13+Math.sin(t*600*TAU)*.05)*(.88+.12*Math.sin(t*5*TAU))+s.softer(.4)*.12;}),
 clank:()=>make(.6,(t,s)=>ring(t,[[310,.5],[517,.4,1.3],[902,.25,1.8]],11)*.6+s.noise()*.25*Math.exp(-t*120)),
 reversing:()=>make(.34,t=>t<.26?Math.sin(t*1180*TAU)*.24*Math.min(1,t/.008,(.26-t)/.02):0),
 hoist:()=>make(.75,(t,s)=>{s.soft(.1);const w=Math.sin(Math.min(1,t/.72)*Math.PI)**.5;return (Math.sin(t*(118+t*70)*TAU)*.2+Math.sin(t*(236+t*140)*TAU)*.1+s.softer(.4)*.7)*w+(t<.1?s.noise()*Math.exp(-t*90)*.35:0);}),
 landed:()=>make(.6,(t,s)=>{s.soft(.09);return Math.sin((58*t+2)*TAU)*.9*env(t,.004,11)+s.softer(.45)*1.4*env(t,.003,18);}),
 fireworks:()=>make(3.4,(t,s)=>{let v=0;const n=s.noise();s.soft(.06);const deep=s.softer(.3);for(let i=0;i<13;i++){const at=i*i*.013+i*.05,u=t-at;if(u<0)continue;v+=Math.sin((70+i*7%40)*u*TAU)*Math.exp(-u*15)*.6+deep*Math.exp(-u*8)*1.1+n*Math.exp(-u*42)*.22;}const c=t-.7;if(c>0)v+=(Math.sin(t*3100)*Math.sin(t*41)>.62?n:0)*.3*Math.exp(-c*1.7);for(const [at,f] of [[.25,1500],[.8,1900],[1.3,1250]]){const u=t-at;if(u>0&&u<.55)v+=Math.sin(u*(f+u*1600)*TAU)*.09*Math.sin(u/.55*Math.PI);}return v*.8;}),
 whizz:()=>make(1.7,(t,s)=>{const n=s.noise(),soft=s.soft(.2);let v=0;if(t<.72)v+=Math.sin(t*(900+t*2100)*TAU)*.15*Math.sin(Math.min(1,t/.72)*Math.PI)+(n-soft)*.13*Math.sin(t/.72*Math.PI);const u=t-.7;if(u>0)v+=Math.sin(u*84*TAU)*Math.exp(-u*13)*.8+n*Math.exp(-u*30)*.3+(Math.sin(t*2700)*Math.sin(t*37)>.6?n:0)*.22*Math.exp(-u*4);return v;}),
 shutterUp:()=>make(2.6,(t,s)=>{s.soft(.12);const w=Math.min(1,t/.08,(2.6-t)/.2),r=(t*17)%1;return (Math.exp(-r*9)*(s.noise()*.34+Math.sin(r*300)*.2)+s.softer(.5)*.7+Math.sin(t*92*TAU)*.16)*w+(t>2.35?ring(t-2.35,metal,12)*.35:0);}),
 diesel:()=>make(4.6,(t,s)=>{s.soft(.05);const w=Math.min(1,t/.7,(4.6-t)/1.1),f=31+9*Math.sin(Math.min(1,t/4)*Math.PI);let v=0;for(let n=1;n<7;n++)v+=Math.sin(t*f*n*TAU+n)/n;return (v*.3*(.75+.25*Math.sin(t*f*.5*TAU))+s.softer(.3)*1.2)*w;}),
 airGasp:()=>make(.42,(t,s)=>{const n=s.noise()-s.soft(.35);return n*.34*env(t,.012,11)+Math.sin(t*(2100-t*2600)*TAU)*.035*env(t,.02,9);}),
 airBrake:()=>make(1,(t,s)=>{const n=s.noise()-s.soft(.3);return n*.42*env(t,.01,5.5)+(t>.5?n*.24*Math.exp(-(t-.5)*14):0);}),
 rampDown:()=>make(1.7,(t,s)=>{s.soft(.08);const u=t-1.15;return (t<1.15?(Math.sin(t*(150-t*20)*TAU)*.17+s.softer(.4)*.8)*Math.min(1,t/.1):0)+(u>0?Math.sin(u*52*TAU)*Math.exp(-u*9)*.95+ring(u,metal,7)*.4+s.noise()*Math.exp(-u*50)*.35:0);}),
 teaHorn:()=>make(2.1,t=>{const w=Math.min(1,t/.06,(2.1-t)/.16);return [1,2,3,4,5,6,8].reduce((n,k)=>n+Math.sin(t*196*k*TAU)/k+Math.sin(t*247*k*TAU)/k*.8,0)*.2*w;}),
 keys:()=>make(.6,(t,s)=>{let v=0;for(let i=0;i<7;i++){const u=t-i*.07;if(u>0)v+=Math.sin(u*(3100+i*613%1900)*TAU)*Math.exp(-u*42)*.19;}return v+s.noise()*.03*Math.exp(-t*8);}),
 caughtKeys:()=>make(.4,(t,s)=>ring(t,[[2900,.3],[4300,.22],[5100,.14]],19)*.8+Math.sin(t*170*TAU)*Math.exp(-t*40)*.5),
 cone:()=>make(.3,(t,s)=>{s.soft(.2);return Math.sin((190-t*160)*t*TAU)*Math.exp(-t*24)*.7+s.softer(.6)*.7*Math.exp(-t*30);}),
 sign:()=>make(.7,(t,s)=>ring(t,[[402,.4],[655,.3],[1210,.2]],9)*.6+(t>.13?ring(t-.13,[[380,.4],[610,.3]],13)*.5:0)+s.noise()*Math.exp(-t*110)*.2),
 rattle:()=>make(1.15,(t,s)=>{let v=0;for(const [at,l] of [[0,1],[.13,.7],[.24,.9],[.42,.5],[.58,.75],[.68,.35]]){const u=t-at;if(u>0)v+=ring(u,[[1480,.26],[2210,.22],[3170,.16],[640,.2,.8]],24)*l+s.noise()*Math.exp(-u*95)*.2*l+Math.sin(u*96*TAU)*Math.exp(-u*30)*.4*l;}return v;}),
 mesh:()=>make(.55,(t,s)=>{let v=0;for(let i=0;i<9;i++){const u=t-i*.042-(i%3)*.009;if(u>0)v+=ring(u,[[1900+i*137%700,.12],[2900+i*211%900,.09]],30);}return v+(s.noise()-s.soft(.3))*.12*Math.sin(Math.min(1,t/.5)*Math.PI);}),
 ventOpen:()=>make(.95,(t,s)=>{const u=t-.42;return (s.noise()-s.soft(.25))*.2*env(t,.05,6)+Math.sin(t*(420+t*240)*TAU+Math.sin(t*63)*3)*.1*env(t,.05,5)+(u>0?ring(u,metal,8)*.4+Math.sin(u*120*TAU)*Math.exp(-u*18)*.5:0);}),
 tin:()=>make(.3,(t,s)=>Math.sin((148-t*60)*t*TAU)*Math.exp(-t*21)*.6+ring(t,[[386,.2],[731,.12]],24)+s.noise()*Math.exp(-t*160)*.08),
 creak:()=>make(.95,(t,s)=>{const w=Math.sin(Math.min(1,t/.93)*Math.PI)**.7,f=172+Math.sin(t*5.1)*38+t*60,g=(t*(26+Math.sin(t*7)*9))%1;return (Math.sin(t*f*TAU+Math.sin(t*f*1.5*TAU)*1.4)*.26*(.35+.65*Math.exp(-g*4))+Math.sin(t*f*2.76*TAU)*.08)*w;}),
 buckle:()=>make(.6,(t,s)=>{let v=0;for(const at of [0,.09,.2,.27,.36]){const u=t-at;if(u>0)v+=ring(u,metal,17)*.34+s.noise()*Math.exp(-u*70)*.3+Math.sin(u*82*TAU)*Math.exp(-u*18)*.4;}return v;}),
 ventCrash:()=>make(2.7,(t,s)=>{const n=s.noise();s.soft(.07);const low=s.softer(.35);let v=low*2.1*env(t,.004,5)+Math.sin(t*46*TAU)*env(t,.004,6)+n*.35*Math.exp(-t*22);for(const [at,l,k] of [[0,1,.7],[.11,.8,1.1],[.27,.6,.86],[.46,.45,1.3],[.7,.3,1.05],[1.05,.22,1.5],[1.24,.12,1.7],[1.36,.08,1.7]]){const u=t-at;if(u>0)v+=ring(u*k,metal,5+k*2)*l*.5+n*Math.exp(-u*85)*l*.2;}return v;}),
 dustOff:()=>make(.5,(t,s)=>{let v=0;const n=s.noise()-s.soft(.4);for(const at of [0,.17,.31]){const u=t-at;if(u>0)v+=n*Math.exp(-u*26)*.3;}return v;}),
 sizzle:()=>make(1.3,(t,s)=>{const n=s.noise(),d=n-s.soft(.5);return d*.36*env(t,.006,3.1)*(.6+.4*Math.sin(t*210)*Math.sin(t*57))+n*.4*Math.exp(-t*40);}),
 fallIn:()=>make(1.5,(t,s)=>{const u=t-.95,n=s.noise();s.soft(.06);const low=s.softer(.4);return ring(t,metal,9)*.4+n*Math.exp(-t*60)*.25+(t<.92?Math.sin((900*t-330*t*t)*TAU)*.13*Math.min(1,t/.05,(.92-t)/.1):0)+(u>0?low*1.9*Math.exp(-u*10)+Math.sin(u*52*TAU)*Math.exp(-u*10)*.8+ring(u,metal,9)*.3:0);}),
 powerDip:()=>make(1.5,(t,s)=>{const f=1-.62*Math.min(1,t/.42)+.62*Math.max(0,Math.min(1,(t-.62)/.5)),q=t*100;let v=0;for(const [k,a] of [[1,.5],[2,.36],[3,.2],[5,.12]])v+=Math.sin(q*k*f*TAU*.5+k)*a;return v*.5*Math.min(1,t/.02,(1.5-t)/.4)+(t<.1?s.noise()*Math.exp(-t*70)*.3:0)+(t>.66&&t<1.1?s.noise()*(Math.sin(t*71)*Math.sin(t*23)>.5?.12:0):0);}),
 beep:()=>make(.13,t=>(Math.sin(t*1046*TAU)*.22+Math.sin(t*2092*TAU)*.05)*Math.min(1,t/.004,(.12-t)/.02)*(t<.12?1:0)),
 wrong:()=>make(.62,t=>{const on=t<.24||t>.31&&t<.6?1:0;return on*[1,3,5,7].reduce((n,k)=>n+Math.sin(t*155*k*TAU)/k,0)*.24*Math.min(1,(t<.24?t:t-.31)/.006,(t<.24?.24-t:.6-t)/.02);}),
 right:()=>make(.75,(t,s)=>{const u=t-.36;return [[1318,0],[1760,.13]].reduce((n,[f,at])=>t>at&&t<at+.24?n+Math.sin((t-at)*f*TAU)*.2*Math.min(1,(t-at)/.005,(at+.24-t)/.06):n,0)+(u>0?s.noise()*Math.exp(-u*110)*.4+Math.sin(u*170*TAU)*Math.exp(-u*32)*.6:0);}),
 panelUp:()=>make(.34,(t,s)=>(s.noise()-s.soft(.3))*.13*Math.sin(Math.min(1,t/.33)*Math.PI)+(t>.25?Math.sin((t-.25)*240*TAU)*Math.exp(-(t-.25)*55)*.35:0)),
 doorSlide:()=>make(.8,(t,s)=>{const u=t-.4;s.soft(.15);return ((s.noise()-s.soft(.3))*.24+Math.sin(t*(300+t*240)*TAU)*.05)*Math.min(1,t/.03,Math.max(0,(.42-t)/.05))+(u>0?Math.sin(u*78*TAU)*Math.exp(-u*18)*.75+ring(u,metal,14)*.2:0);}),
 wail:()=>make(3.3,(t,s)=>{// All vowel. A held cry with a wobble in it, and a breath in the middle.
  const say=(u,long,top)=>{if(u<0||u>long)return 0;const k=u/long,f=(top*(.72+.36*Math.sin(Math.min(1,k*1.25)*Math.PI*.62)-.2*Math.max(0,k-.6)))*(1+Math.sin(u*6.6*TAU)*.03*Math.min(1,u*3)),p=u*f*TAU;let v=0;for(let n=1;n<13;n++){const h=f*n,form=Math.exp(-(((h-920)/330)**2))+.75*Math.exp(-(((h-1500)/380)**2))+.32*Math.exp(-(((h-3100)/600)**2))+.12;v+=Math.sin(p*n+Math.sin(u*41)*.2)*form/Math.sqrt(n);}return v*.27*Math.min(1,u/.07,(long-u)/.16);};
  return say(t,1.75,430)+say(t-2.02,1.2,390)*.85+(t>1.78&&t<2?(s.noise()-s.soft(.3))*.12*Math.sin((t-1.78)/.22*Math.PI):0);}),
 // ---- Santa Pod and Ward Autos ----
 posterSlap:()=>make(.3,(t,s)=>(s.noise()-s.soft(.35))*.4*Math.exp(-t*34)+Math.sin(t*120*TAU)*.5*Math.exp(-t*40)),
 posterRip:()=>make(.62,(t,s)=>{const n=s.noise(),d=n-s.soft(.45),w=Math.sin(Math.min(1,t/.5)*Math.PI)**.6;return d*.5*w*(.35+.65*Math.abs(Math.sin(t*(190+t*340))))+(t>.44?n*Math.exp(-(t-.44)*46)*.3:0);}),
 banked:()=>make(.8,t=>[[523,0],[784,.07],[1047,.14]].reduce((n,[f,at])=>t>at?n+(Math.sin((t-at)*f*TAU)*.2+Math.sin((t-at)*f*2*TAU)*.07)*env(t-at,.004,6):n,0)),
 cashIn:()=>make(1.5,(t,s)=>{const u=t-.12;return (s.noise()*Math.exp(-t*60)*.35+Math.sin(t*240*TAU)*Math.exp(-t*40)*.4)+(u>0?ring(u,[[2093,.24],[2637,.2],[3136,.16],[4186,.08]],4.6):0)+[[523,.1],[659,.1],[784,.1]].reduce((n,[f,at])=>t>at?n+Math.sin((t-at)*f*TAU)*.12*env(t-at,.01,3):n,0);}),
 cashLand:()=>make(.45,(t,s)=>ring(t,[[1568,.24],[2349,.16],[3136,.08]],12)+s.noise()*Math.exp(-t*140)*.2),
 cashTick:()=>make(.07,(t,s)=>Math.sin(t*1750*TAU)*Math.exp(-t*95)*.32+s.noise()*Math.exp(-t*260)*.18),
 cardGo:()=>make(.34,(t,s)=>ring(t,[[196,.5],[392,.3,1.4],[588,.18,2]],13)*.8+s.noise()*.2*Math.exp(-t*90)),
 countIn:()=>make(.3,t=>(Math.sin(t*440*TAU)*.34+Math.sin(t*880*TAU)*.1)*env(t,.004,13)),
 countGo:()=>make(.7,t=>(Math.sin(t*880*TAU)*.34+Math.sin(t*1760*TAU)*.12+Math.sin(t*1320*TAU)*.1)*env(t,.004,5)),
 shift:()=>make(.26,(t,s)=>{s.soft(.2);return s.softer(.5)*1.7*env(t,.002,24)+Math.sin(t*88*TAU)*.6*env(t,.002,26)+ring(t,[[520,.2],[1210,.12]],40);}),
 multUp:()=>make(.36,t=>[[784,0],[1175,.07]].reduce((n,[f,at])=>t>at?n+(Math.sin((t-at)*f*TAU)*.2+Math.sin((t-at)*f*2*TAU)*.05)*env(t-at,.004,11):n,0)),
 multLost:()=>make(.5,t=>{const f=330-t*250;return (Math.sin(t*f*TAU)*.3+Math.sin(t*f*2.01*TAU)*.12)*env(t,.008,6.5);}),
 gatePing:()=>make(.3,t=>(Math.sin(t*1318*TAU)*.17+Math.sin(t*2636*TAU)*.05)*env(t,.003,15)),
 lapDone:()=>make(.9,t=>[[659,0],[880,.1],[1318,.2]].reduce((n,[f,at])=>t>at?n+(Math.sin((t-at)*f*TAU)*.2+Math.sin((t-at)*f*2*TAU)*.05)*env(t-at,.004,5.5):n,0)),
 eventWon:()=>make(1.7,t=>[[523,0,.16],[659,.13,.16],[784,.26,.16],[1047,.42,1.2],[784,.42,1.2],[659,.42,1.2]].reduce((n,[f,at,long])=>t>at&&t<at+long?n+[1,2,3].reduce((m,k)=>m+Math.sin((t-at)*f*k*TAU)/(k*k),0)*.15*Math.min(1,(t-at)/.008,(at+long-t)/.07)*Math.exp(-(t-at)*1.6):n,0)),
 // One note of the van's chimes, through a horn that has been left out in the rain.
 chime:()=>make(.95,t=>(ring(t,[[784,.4],[1568,.2,1.6],[2352,.12,2.2],[3150,.07,3.5]],4.6)+Math.sin(t*784*TAU+Math.sin(t*37)*.35)*.12*Math.exp(-t*6))*Math.min(1,t/.003,(.95-t)/.1)),
 vanChime:()=>make(2.6,t=>[[784,0],[784,.24],[880,.36],[880,.6],[988,.72],[1175,.84],[988,.96],[784,1.08],[587,1.32],[784,1.5]].reduce((n,[f,at])=>t>at?n+ring(t-at,[[f,.24],[f*2,.11,1.6],[f*3,.06,2.4]],5.5):n,0)*Math.min(1,(2.6-t)/.2)),
 derbyHit:()=>make(.62,(t,s)=>{const n=s.noise();s.soft(.09);const low=s.softer(.4);return low*2*env(t,.002,11)+Math.sin(t*62*TAU)*.7*env(t,.002,14)+n*.3*Math.exp(-t*36)+ring(t,[[233,.3],[371,.26,1.2],[655,.16,1.8],[1180,.08,2.4]],12)*.6;}),
 tyreWall:()=>make(.4,(t,s)=>{s.soft(.07);return s.softer(.3)*2.2*env(t,.004,14)+Math.sin(t*74*TAU)*.6*env(t,.004,17);}),
 engineOut:()=>make(1.7,(t,s)=>{const n=s.noise()-s.soft(.3),f=74-t*30,p=(t*f)%1;return Math.exp(-p*6)*(.34+n*.2)*Math.max(0,1-t/1.05)*(Math.sin(t*23)>-.4?1:.3)+n*.26*Math.min(1,t/.3)*Math.exp(-Math.max(0,t-.5)*2.4)+(t>.98?Math.sin((t-.98)*64*TAU)*Math.exp(-(t-.98)*16)*.8:0);}),
 shutterDown:()=>make(1.45,(t,s)=>{s.soft(.12);const w=Math.min(1,t/.05,Math.max(0,(1.05-t)/.05)),r=(t*(15+t*9))%1;return (Math.exp(-r*9)*(s.noise()*.34+Math.sin(r*300)*.2)+s.softer(.5)*.7)*w+(t>1.02?ring(t-1.02,metal,10)*.55+Math.sin((t-1.02)*66*TAU)*Math.exp(-(t-1.02)*16)*.9:0);}),
 drill:()=>make(1.05,(t,s)=>{const on=Math.min(1,t/.05)*(t<.82?1:Math.max(0,1-(t-.82)/.18)),p=t*(150+Math.min(1,t*7)*54-(t>.4&&t<.62?46:0))*TAU;return ((Math.sin(p)>0?.16:-.16)+Math.sin(p*7.03)*.12+(s.noise()-s.soft(.4))*.17)*on;}),
 sparks:()=>make(1.15,(t,s)=>{const n=s.noise(),d=n-s.soft(.62);return d*.42*(.35+.65*Math.max(0,Math.sin(t*61)*Math.sin(t*17.3)+.4))*Math.min(1,t/.02,(1.15-t)/.25)+Math.sin(t*100*TAU)*Math.sin(t*61)*.12*Math.min(1,(1.15-t)/.25);}),
 bigClang:()=>make(1.9,(t,s)=>ring(t,[[148,.6],[231,.5,1.1],[402,.4,1.3],[667,.28,1.7],[1031,.2,2.1],[1893,.12,3]],3.1)*.62+s.noise()*.4*Math.exp(-t*70)+Math.sin(t*50*TAU)*.8*Math.exp(-t*13)),
 beastStart:()=>make(3,(t,s)=>{const n=s.noise(),low=n-(n-s.soft(.16));if(t<.62){const r=(t*8.6)%1;return (Math.sin(t*158*TAU)*.13+(n-low)*.09)*(.45+.55*Math.sin(r*Math.PI));}
  const u=t-.62,f=u<.75?52+u*118:u<1.15?140-(u-.75)*215:54,p=u*f,k=(u<.75?1:u<1.15?.8:.62)*Math.min(1,u/.04,(2.38-u)/.5);let v=0;for(const [h,a] of [[.5,.5],[1,.55],[1.5,.3],[2,.26],[3,.15],[4,.09]])v+=Math.sin(p*h*TAU+h)*a;return (Math.tanh(v*1.7)*.5+low*.5)*k*(1+Math.sin(u*27*TAU)*.13);}),
 floodlights:()=>make(1.3,(t,s)=>{const n=s.noise(),low=s.soft(.12);let v=low*1.4*Math.exp(-t*24)+Math.sin(t*70*TAU)*.9*Math.exp(-t*20)+n*.3*Math.exp(-t*130);for(let i=0;i<6;i++){const u=t-.05-i*.035;if(u>0)v+=n*.13*Math.exp(-u*170);}return v+[1,2,3].reduce((m,k)=>m+Math.sin(t*100*k*TAU)/k,0)*.13*Math.min(1,t/.03,(1.3-t)/.8);}),
 vanStop:()=>make(.9,(t,s)=>{const u=t-.62;return Math.sin(t*(2300-t*500)*TAU+Math.sin(t*190)*1.2)*.055*Math.sin(Math.min(1,t/.6)*Math.PI)*(t<.6?1:0)+(u>0?Math.sin(u*90*TAU)*Math.exp(-u*24)*.4+(s.noise()-s.soft(.3))*.14*Math.exp(-u*16):0);}),
 vanBeep:()=>make(.62,t=>{const one=u=>u<0||u>.17?0:[1,2,3,5].reduce((n,k)=>n+Math.sin(u*392*k*TAU)/k+Math.sin(u*494*k*TAU)/k,0)*.16*Math.min(1,u/.008,(.17-u)/.02);return one(t)+one(t-.27);}),
 // A truncheon, along nineteen bars, on purpose.
 batonBars:()=>make(2.1,(t,s)=>{const n=s.noise();let v=0;for(let i=0;i<19;i++){const at=.03+i*.094+(i*i%3)*.006,u=t-at;if(u>0&&u<.6){const f=1+(i%4)*.035;v+=(ring(u*f,[[612,.42],[1130,.34,1.3],[1874,.24,1.7],[2990,.13,2.3]],15)+Math.sin(u*150*TAU)*Math.exp(-u*60)*.5+n*Math.exp(-u*260)*.35)*(.62+.38*((i*7)%5)/4);}}return Math.tanh(v*.8)*.8;}),
 // One of them, on its own.
 cellSlide:()=>make(1.55,(t,s)=>{const n=s.noise();s.soft(.08);const d=s.softer(.4),roll=t>.12&&t<.98?Math.min(1,(t-.12)/.1,(.98-t)/.04):0,r=(t*17)%1,u=t-1;let v=ring(t,[[402,.3],[655,.24]],16)*.6+roll*(d*1.1+Math.exp(-r*10)*(n*.18+Math.sin(r*260)*.2)+Math.sin(t*(330+Math.sin(t*21)*18)*TAU)*.05);if(u>0)v+=ring(u,[[163,.5],[247,.4,1.2],[409,.3,1.5],[688,.18,2]],5)*.8+Math.sin(u*56*TAU)*Math.exp(-u*12)*.8+n*.3*Math.exp(-u*80);return Math.tanh(v)*.85;}),
 // One cough, all of it soot.
 backfire:()=>make(.85,(t,s)=>{const n=s.noise();s.soft(.1);const d=s.softer(.35);let v=0;for(const [at,l] of [[0,1],[.085,.5],[.21,.34]]){const u=t-at;if(u>0)v+=(Math.sin((66*u+52*(1-Math.exp(-u*34))/34)*TAU)*Math.exp(-u*17)*.95+d*2.3*Math.exp(-u*15)+n*.45*Math.exp(-u*70))*l;}return Math.tanh(v*1.25)*.85*Math.min(1,(.85-t)/.1);}),
 // ---- The big night -----------------------------------------------------------------
 // Animals, and the pizza that one of them came for.
 gooseHonk:()=>make(.95,(t,s)=>{let v=0;for(const [at,f,l] of [[0,410,.9],[.42,455,1]]){const u=t-at;if(u<0||u>.36)continue;const p=f*u+34*Math.sin(Math.min(1,u/.12)*PI/2)*u*2,w=Math.min(1,u/.018)*Math.min(1,(.36-u)/.09);let q=0;for(let k=1;k<9;k++)q+=Math.sin(p*k*TAU)*[0,.34,.6,.62,.42,.3,.2,.12,.08][k];v+=Math.tanh(q*1.1+s.noise()*.14)*w*l;}return v*.62;}),
 catMeow:()=>make(.95,(t,s)=>{const u=t/.95,f=520+330*Math.sin(Math.min(1,u*1.25)*PI*.62)-210*Math.max(0,u-.5),w=Math.min(1,t/.06)*Math.min(1,(.95-t)/.32);s.ph=(s.ph||0)+f/RATE;const open=Math.sin(Math.min(1,u*1.5)*PI);let v=0;for(let k=1;k<8;k++)v+=Math.sin(s.ph*k*TAU+Math.sin(t*34)*.05)*[0,.62,.3+.35*open,.16+.3*open,.1+.1*open,.07,.05,.03][k];return v*w*.44+s.noise()*.012*w;}),
 kiteCall:()=>make(2.6,(t,s)=>{let v=0;const cry=(at,len,f0,f1,l,wob=0)=>{const u=(t-at)/len;if(u<0||u>1)return;const f=f0+(f1-f0)*Math.sin(u*PI/2),q=(f0*u+(f1-f0)*(1-Math.cos(u*PI/2))*2/PI)*len;v+=(Math.sin((q+wob*Math.sin(u*len*9.5*TAU)/60)*TAU)*.78+Math.sin((q*2+wob*Math.sin(u*len*9.5*TAU)/30)*TAU)*.16)*Math.min(1,u/.1)*Math.min(1,(1-u)/.25)*l*(f>0?1:0);};cry(0,.95,1750,2520,1);cry(1.02,.34,2450,1900,.85,8);cry(1.4,.34,2380,1840,.7,8);cry(1.78,.6,2450,1620,.6,10);return v*.5+s.noise()*.006*Math.abs(v);}),
 waspZip:()=>make(1.25,(t,s)=>{const u=t/1.25,f=212+58*Math.sin(u*PI)+14*Math.sin(t*31);s.ph=(s.ph||0)+f/RATE;const saw=((s.ph%1)*2-1),w=Math.min(1,t/.08)*Math.min(1,(1.25-t)/.3);return Math.tanh(saw*.8+Math.sin(s.ph*TAU*2)*.4+Math.sin(s.ph*TAU*3)*.25)*w*(.62+.38*Math.sin(t*47))*.5;}),
 waspBuzz:()=>loopOf(1.6,(t,s)=>{const q=t*220+Math.sin(t*5*TAU)*.55+Math.sin(t*2.5*TAU)*1.1,saw=((q%1)+1)%1*2-1;return Math.tanh(saw*.7+Math.sin(q*TAU*2)*.42+Math.sin(q*TAU*3)*.22)*(.72+.28*Math.sin(t*40*TAU/4))*.42;}),
 kitchenRow:()=>make(2.5,(t,s)=>{let v=0;const n=s.noise();s.soft(.14);for(const [at,l,k] of [[.02,.7,1.5],[.31,.5,2.1],[.52,.8,1.15],[.86,.6,1.8],[1.12,.9,.95],[1.36,.5,2.3],[1.62,.75,1.35],[1.96,.6,1.7],[2.14,.8,1.05]]){const u=t-at;if(u>0)v+=ring(u*k,metal,13)*l*.3+n*Math.exp(-u*140)*l*.2;}return Math.tanh(v+s.softer(.3)*.9*(.4+.6*Math.abs(Math.sin(t*19))))*Math.min(1,(2.5-t)/.3)*.62;}),
 flameUp:()=>make(1.5,(t,s)=>{s.soft(.12);return s.softer(.42)*3.1*Math.min(1,t/.09)*Math.exp(-t*1.7)*(.75+.25*Math.sin(t*41)+.2*Math.sin(t*23));}),
 kitchenPop:()=>make(.85,(t,s)=>{s.soft(.16);return Math.tanh(Math.sin((78*t+30*(1-Math.exp(-t*26))/26)*TAU)*1.1*env(t,.002,10)+s.softer(.45)*2.6*env(t,.003,7)+s.noise()*.3*env(t,.001,60))*.8;}),
 orderBell:()=>make(1.3,t=>(Math.sin(t*2093*TAU)*.5+Math.sin(t*4210*TAU)*.22*Math.exp(-t*4)+Math.sin(t*5630*TAU)*.12*Math.exp(-t*9))*env(t,.002,4.2)),
 boxLid:()=>make(.42,(t,s)=>{const n=s.noise(),l=s.soft(.3);return (n-l)*.24*Math.sin(Math.min(1,t/.4)*PI)*(.6+.4*Math.sin(t*160))+s.softer(.35)*.7*env(t,.01,9);}),
 boxDown:()=>make(.3,(t,s)=>{s.soft(.16);return Math.sin(t*118*TAU)*.5*env(t,.002,26)+s.softer(.5)*1.4*env(t,.002,20);}),
 munch:()=>make(.62,(t,s)=>{let v=0;s.soft(.22);const l=s.softer(.5);for(const at of [0,.17,.31,.46]){const u=t-at;if(u>0&&u<.13)v+=(l*2.5+(s.noise()-l)*.12)*Math.sin(u/.13*PI)*(at?.7:1.1);}return Math.tanh(v)*.7;}),
 panSizzle:()=>make(2.6,(t,s)=>{const n=s.noise();return (n-s.soft(.5))*.3*(.5+.5*Math.max(0,Math.sin(t*83)*Math.sin(t*37)))*Math.min(1,t/.2)*Math.min(1,(2.6-t)/1.2);}),
 squelch:()=>make(.42,(t,s)=>{s.soft(.2);const l=s.softer(.45);return Math.tanh(l*3.2*Math.sin(Math.min(1,t/.4)*PI)*(.5+.5*Math.sin(t*(140-t*190)*TAU*.6))+Math.sin((150+230*t)*t*TAU)*.22*env(t,.02,9))*.75;}),
 cheeseStretch:()=>make(1.7,(t,s)=>{const u=t/1.7,f=170+260*u*u+22*Math.sin(t*13);s.ph=(s.ph||0)+f/RATE;const stick=Math.max(0,Math.sin(t*(26+38*u)*TAU*.5))**4,w=Math.min(1,t/.12)*Math.min(1,(1.7-t)/.25);s.soft(.24);return Math.tanh((Math.sin(s.ph*TAU)*.5+Math.sin(s.ph*TAU*2.02)*.3+Math.sin(s.ph*TAU*3.05)*.14)*(.25+.9*stick)+s.softer(.4)*1.1*(.3+stick))*w*.6;}),
 oilDrip:()=>make(.16,t=>Math.sin((620+1900*t)*t*TAU)*env(t,.002,34)*.7),
 whoosh:()=>make(.32,(t,s)=>(s.noise()-s.soft(.12))*.34*Math.sin(Math.min(1,t/.3)*Math.PI)**1.5),
 shutterLong:()=>make(2.3,(t,s)=>{s.soft(.1);const w=Math.min(1,t/.12,(2.3-t)/.3),r=(t*11)%1;return (Math.exp(-r*11)*(s.noise()*.24+Math.sin(r*230)*.18)+s.softer(.5)*.75+Math.sin(t*(410+Math.sin(t*9)*60)*TAU)*.035*(Math.sin(t*6.3)>.4?1:0))*w;}),
 // Rrr-rrr-rrr, clank, and a very doubtful wheeze.
 starter:()=>make(1.35,(t,s)=>{const n=s.noise(),low=s.soft(.14),on=t<1.02?Math.min(1,t/.03):Math.max(0,1-(t-1.02)/.09),slow=8.4-t*2.3,r=(t*slow)%1,load=.3+.7*Math.sin(r*Math.PI)**.7;let v=(Math.sin(t*(196+load*-34)*TAU+Math.sin(t*47)*.7)*.2+Math.sin(t*(392+load*-68)*TAU)*.13+(n-low)*.12*load+low*1.7*load*load+Math.sin(t*46*TAU)*.42*load)*on;for(const [at,l] of [[.02,.8],[.47,.5],[1.05,1]]){const u=t-at;if(u>0)v+=ring(u,[[287,.4],[463,.32,1.2],[811,.2,1.6],[1390,.12,2]],15)*l+n*Math.exp(-u*90)*.28*l;}return v;}),
 exhaustBang:()=>make(1.4,(t,s)=>{const n=s.noise();s.soft(.07);const d=s.softer(.35);let v=0;for(const [at,l] of [[0,1],[.17,.5],[.39,.72],[.62,.28]]){const u=t-at;if(u>0)v+=(Math.sin((58*u+42*(1-Math.exp(-u*30))/30)*TAU)*Math.exp(-u*12)*.95+d*2.4*Math.exp(-u*10)+n*.5*Math.exp(-u*55))*l;}return Math.tanh(v*1.3)*.9;}),
 alarm:()=>make(.5,t=>{const f=t<.25?1040:790,w=Math.min(1,t/.006,(.5-t)/.02);return [1,2,3,5].reduce((n,k)=>n+Math.sin(t*f*k*TAU)/k,0)*.19*w;}),
 leverPull:()=>make(1.7,(t,s)=>{const n=s.noise();s.soft(.08);const d=s.softer(.4);let v=Math.sin(t*(118+t*280)*TAU+Math.sin(t*60))*.16*(t<.3?Math.sin(t/.3*Math.PI):0);const u=t-.3;if(u>0)v+=ring(u,[[118,.7],[187,.55,1.2],[331,.4,1.5],[602,.26,2],[1210,.14,3]],3.4)*.7+Math.sin(u*41*TAU)*Math.exp(-u*7)*1.1+d*2*Math.exp(-u*13)+n*.4*Math.exp(-u*60)+(u<.5?n*.3*(Math.sin(u*913)*Math.sin(u*77)>.5?1:0)*Math.exp(-u*7):0);return v;}),
 // One tooth of a very stiff ratchet, and then the end of the travel.
 leverNotch:()=>make(.26,(t,s)=>{const n=s.noise();s.soft(.2);return ring(t,[[318,.5],[533,.36,1.3],[947,.22,1.8],[1660,.12,2.4]],34)*.8+Math.sin(t*92*TAU)*Math.exp(-t*42)*.7+n*Math.exp(-t*190)*.4+s.softer(.5)*.6*Math.exp(-t*24);}),
 leverClunk:()=>make(1.9,(t,s)=>{const n=s.noise();s.soft(.08);const d=s.softer(.4),hit=(u,a)=>u<0?0:(ring(u,[[74,.8],[118,.75],[187,.55,1.2],[331,.4,1.5],[602,.26,2],[1210,.16,3]],3)*.7+Math.sin((38*u+34*(1-Math.exp(-u*22))/22)*TAU)*Math.exp(-u*6.5)*1.5+n*Math.exp(-u*75)*.6)*a;return Math.tanh((hit(t,1.15)+hit(t-.075,.5)+d*2.4*Math.exp(-t*11)+(t<.7?n*.3*(Math.sin(t*913)*Math.sin(t*77)>.5?1:0)*Math.exp(-t*6):0))*1.1)*.96*Math.min(1,(1.9-t)/.3);}),
 // Everything that hums, no longer humming.
 powerDown:()=>make(3.2,(t,s)=>{const n=Math.max(0,1-t/2.9),f=100*n**1.5+13,p=(100*2.9/2.5*(1-n**2.5)+13*t)*TAU;s.soft(.05);return ([1,2,3,4,6].reduce((v,k)=>v+Math.sin(p*k)/k,0)*.3+s.softer(.3)*1.1*Math.exp(-t*3)+Math.sin(t*37*TAU)*Math.exp(-t*3.2)*.9)*Math.min(1,t/.008,(3.2-t)/.5);}),
 gridThud:()=>make(1.7,(t,s)=>{s.soft(.045);const d=s.softer(.3);return Math.tanh((Math.sin((37*t+34*(1-Math.exp(-t*15))/15)*TAU)*1.25*env(t,.005,4.4)+d*2.8*env(t,.004,8)+ring(t,[[92,.4],[139,.3,1.2],[211,.16,1.7]],4)*.6+s.noise()*.16*Math.exp(-t*80))*1.1)*.95;}),
 redLamp:()=>make(.85,(t,s)=>{const on=t<.06||t>.13&&t<.19||t>.28;return hum(t)*.3*(on?1:0)*Math.min(1,(.85-t)/.4)+(t<.3?s.noise()*(on?.02:.14):0)+Math.sin(t*2100*TAU)*Math.exp(-t*70)*.3;}),
 // Eight barred doors on one long bar.
 cellsSlide:()=>make(3.6,(t,s)=>{const n=s.noise();s.soft(.06);const d=s.softer(.35),b=u=>u<0?0:ring(u,[[163,.55],[247,.42,1.2],[409,.32,1.5],[688,.2,2],[1330,.12,3]],3.6)*.8+Math.sin(u*48*TAU)*Math.exp(-u*9)*1+n*.35*Math.exp(-u*70);const roll=t>.24&&t<1.95?Math.min(1,(t-.24)/.2,(1.95-t)/.05):0,r=(t*(13+t*3))%1;let v=b(t)*.7+b(t-1.95)*1.05;for(let i=1;i<6;i++)v+=b(t-1.95-i*.041-(i%2)*.012)*.2;return v*.62+(d*1.4+Math.exp(-r*12)*(n*.22+Math.sin(r*520)*.15)+Math.sin(t*(720+Math.sin(t*11)*120)*TAU)*.03)*roll;}),
 splat:()=>make(.42,(t,s)=>{const n=s.noise(),l=s.soft(.24);return Math.sin((150*t-120*t*t)*TAU)*Math.exp(-t*26)*.6+l*1.5*Math.exp(-t*19)*(1+.7*Math.sin(t*260))+(n-l)*.25*Math.exp(-t*60)+(t>.09?l*.8*Math.exp(-(t-.09)*20)*Math.abs(Math.sin(t*95)):0);}),
 riotRoar:()=>make(3,(t,s)=>crowd(t,s,1)*Math.sin(Math.min(1,t/2.98)**.55*Math.PI)**.8*1.15),
 riotMurmur:()=>make(2.6,(t,s)=>crowd(t,s,.55)*Math.sin(Math.min(1,t/2.58)*Math.PI)*.75),
 // ---- Beast Mode, one part at a time ----
 // Air, a ram, and thirty stone of rubber arriving in an arch.
 tyrePop:()=>make(.62,(t,s)=>{const n=s.noise();s.soft(.12);const d=s.softer(.45),h=t<.15?Math.sin(t/.15*Math.PI)**.7:0,u=t-.13;let v=(n-d)*.3*h+Math.sin(t*(210+t*1500)*TAU)*.13*h;if(u>0)v+=Math.sin((58*u+46*(1-Math.exp(-u*26))/26)*TAU)*Math.exp(-u*15)*1.15+d*2.1*Math.exp(-u*20)+ring(u,[[236,.4],[391,.28,1.3],[742,.18,1.8]],15)*.7+n*.32*Math.exp(-u*85)+(u>.1?ring(u-.1,[[236,.2],[391,.12]],20)*.6:0);return Math.tanh(v*1.15)*.92;}),
 // Tube after tube, over the roof, and a very final clank.
 cageUnwrap:()=>make(1.15,(t,s)=>{const n=s.noise(),l=s.soft(.2);let v=0;const run=t<.8?Math.min(1,t/.05,(.8-t)/.04):0,r=(t*(19+t*12))%1;v+=run*(Math.exp(-r*8)*(n*.2+Math.sin(r*150)*.3)+Math.sin(t*(150+t*520)*TAU+Math.sin(t*40)*.8)*.12+(l*.7));for(const [at,k,a] of [[.06,.9,.35],[.2,1.12,.4],[.33,1,.42],[.47,1.24,.42],[.6,1.1,.46],[.8,.62,1.15]]){const u=t-at;if(u>0)v+=ring(u*k,metal,at>.7?7:17)*a*.75+n*Math.exp(-u*120)*a*.35+(at>.7?Math.sin(u*62*TAU)*Math.exp(-u*16)*.9:0);}return Math.tanh(v*1.1)*.9*Math.min(1,(1.15-t)/.1);}),
 // A little motor, and six lamps clicking up in a row.
 // The Podmobile, changing its mind.
 podHiss:()=>make(.6,(t,s)=>{const n=s.noise()-s.soft(.35);return n*.34*Math.min(1,t/.02)*Math.exp(-t*5.5)+Math.sin((70-t*40)*t*TAU)*.5*env(t,.01,9);}),
 podSkin:()=>make(1.5,(t,s)=>{const n=s.noise();let v=0;for(let i=0;i<30;i++){const u=t-i*.045;if(u>0&&u<.12)v+=(n*.3+Math.sin(u*(1250+i*61%900)*TAU)*.32+Math.sin(u*(2900-i*40)*TAU)*.14)*Math.exp(-u*75)*(.6+.4*Math.sin(i*2.4));}return v+Math.sin(t*(180+t*150)*TAU+Math.sin(t*31))*.09*Math.sin(Math.min(1,t/1.4)*PI);}),
 podLungs:()=>make(.75,(t,s)=>{const u=t-.3,n=s.noise();s.soft(.2);let v=Math.sin(t*(130+t*420)*TAU)*.24*Math.sin(Math.min(1,t/.34)*PI);if(u>0)v+=ring(u,metal,12)*.6+Math.sin(u*74*TAU)*Math.exp(-u*17)*.9+n*.3*Math.exp(-u*90);return v;}),
 podWing:()=>make(.72,(t,s)=>{const m=Math.sin(Math.min(1,t/.56)*PI)**.5*(t<.56?1:0),f=430+t*260,u=t-.55;return (Math.sin(t*f*TAU+Math.sin(t*f*.5*TAU)*.8)*.16+Math.sin(t*f*2.02*TAU)*.07+(s.noise()-s.soft(.4))*.05)*m+(u>0?ring(u,[[402,.42],[688,.3,1.3]],18)+s.noise()*.2*Math.exp(-u*110):0);}),
 podPlough:()=>make(1.05,(t,s)=>{const n=s.noise();s.soft(.12);const d=s.softer(.4),r=(t*17)%1,run=t<.68?1:0;let v=run*(Math.exp(-r*8)*(n*.26+Math.sin(r*120)*.34)+Math.sin(t*(86+t*46)*TAU+Math.sin(t*60)*.6)*.24+d*.5);const u=t-.68;if(u>0)v+=ring(u*.62,metal,6)*.85+Math.sin(u*49*TAU)*Math.exp(-u*12)*1.1+n*.5*Math.exp(-u*70);return Math.tanh(v*1.15)*.92*Math.min(1,(1.05-t)/.1);}),
 podScoop:()=>make(1.05,(t,s)=>{const n=s.noise();s.soft(.1);const d=s.softer(.4),g=(t*31)%1;let v=Math.sin((58*t+34*(1-Math.exp(-t*22))/22)*TAU)*1.1*env(t,.003,10)+ring(t*.74,metal,6.5)*.62+n*.45*Math.exp(-t*60)+d*1.6*env(t,.004,9);if(t<.42)v+=(n*.22+Math.sin(g*170)*.16)*Math.exp(-g*5)*(1-t/.42);return Math.tanh(v*1.1)*.9;}),
 lampBar:()=>make(.72,(t,s)=>{const n=s.noise(),m=t<.2?Math.sin(t/.2*Math.PI):0;let v=(Math.sin(t*(520+t*900)*TAU)*.16+Math.sin(t*(260+t*450)*TAU)*.14+(n-s.soft(.3))*.07)*m;for(let i=0;i<6;i++){const u=t-.17-i*.05;if(u>0)v+=n*Math.exp(-u*190)*.42+Math.sin(u*(1500+i*120)*TAU)*Math.exp(-u*95)*.3+ring(u,[[610+i*35,.2]],34);}return v*.95;}),
 spotted:()=>make(.8,t=>[[466,0],[622,0],[932,.07]].reduce((n,[f,at])=>t>at?n+(Math.sin((t-at)*f*TAU)+.5*Math.sin((t-at)*f*2*TAU))*Math.exp(-(t-at)*6)*Math.min(1,(t-at)/.004)*.22:n,0)),
 busted:()=>make(3.6,(t,s)=>{s.soft(.03);const g=(f,a,d)=>[1,2,3,4,5].reduce((v,k)=>v+Math.sin(t*f*k*TAU+Math.sin(t*4)*.2)/k,0)*a*Math.exp(-t*d);return Math.tanh(Math.sin((40*t+30*(1-Math.exp(-t*12))/12)*TAU)*1.3*env(t,.004,2.6)+s.softer(.2)*4*env(t,.01,3.4)+g(55,.3,.9)+g(65.4,.22,.9)+g(82.4,.17,1)+ring(t,[[220,.12],[311,.1]],1.6))*Math.min(1,(3.6-t)/.7)*.92;}),
 gateSmash:()=>make(4,(t,s)=>{const n=s.noise();s.soft(.06);const d=s.softer(.35);let v=Math.sin((34*t+46*(1-Math.exp(-t*17))/17)*TAU)*1.3*env(t,.002,3.6)+d*4*env(t,.002,4.6)+n*.6*Math.exp(-t*17);for(const [at,l,k] of [[0,1,.42],[.05,.9,.6],[.19,.7,.8],[.36,.6,1.1],[.62,.5,.7],[.9,.36,1.25],[1.25,.4,.9],[1.7,.24,1.4],[2.02,.16,1.1],[2.2,.1,1.5]]){const u=t-at;if(u>0)v+=ring(u*k,metal,3.4)*l*.62+n*Math.exp(-u*70)*l*.24;}return Math.tanh(v*1.15)*.95;}),
 skidLong:()=>make(1.9,(t,s)=>{const n=s.noise(),h=n-s.soft(.3),w=Math.min(1,t/.05)*Math.max(0,1-(t/1.9)**2.4),f=640-t*130+Math.sin(t*31)*22;return (h*.22+Math.sin(t*f*TAU+Math.sin(t*137)*1.3)*.14+Math.sin(t*f*1.51*TAU+Math.sin(t*93)*1.7)*.09)*w;}),
 crunch:()=>make(1.35,(t,s)=>{const n=s.noise();s.soft(.09);const d=s.softer(.4);let v=Math.sin((52*t+30*(1-Math.exp(-t*24))/24)*TAU)*1.05*env(t,.003,9)+d*2.6*env(t,.003,10);for(const [at,l] of [[0,1],[.045,.8],[.1,.9],[.17,.6],[.23,.7],[.33,.4],[.41,.35]]){const u=t-at;if(u>0)v+=(n-d)*Math.exp(-u*46)*l*.5+ring(u*1.15,metal,15)*l*.24;}for(let i=0;i<12;i++){const u=t-.12-i*.053-(i*i%5)*.017;if(u>0)v+=Math.sin(u*(3300+i*517%2600)*TAU)*Math.exp(-u*52)*.09;}return Math.tanh(v*1.2)*.92;}),
 rampHit:()=>make(1.5,(t,s)=>{const n=s.noise();s.soft(.08);const d=s.softer(.4),r=(t*24)%1;let v=ring(t,[[104,.7],[163,.5,1.2],[262,.35,1.5],[508,.2,2]],3.6)*.8+Math.sin(t*47*TAU)*1.1*env(t,.003,9)+d*2.2*env(t,.003,12);if(t<.5)v+=Math.exp(-r*9)*(n*.3+Math.sin(r*300)*.28);return Math.tanh(v)*.95;}),
 // Time, running down.
 slowmo:()=>make(3,(t,s)=>{const k=Math.exp(-t*1.25),p=(300*(1-k)/1.25+24*t)*TAU,n=s.noise(),l=s.soft(.02+.24*k);return ((Math.sin(p)+.5*Math.sin(p*1.5)+.35*Math.sin(p*2.01))*.32*Math.min(1,t/.04)+l*(.7+2.2*(1-k)))*Math.min(1,(3-t)/.6);}),
 heartbeat:()=>make(.85,t=>{const b=(u,l)=>u<0?0:Math.sin((44*u+16*(1-Math.exp(-u*26))/26)*TAU)*Math.exp(-u*13)*Math.min(1,u/.008)*l;return b(t,1.1)+b(t-.25,.75);}),
 detonate:()=>make(1.1,(t,s)=>{const c=u=>u<0?0:s.noise()*Math.exp(-u*230)*.5+Math.sin(u*1450*TAU)*Math.exp(-u*110)*.35;return c(t)+c(t-.07)*.6+(t>.12?Math.sin(t*1760*TAU)*.12*(Math.sin(t*37*TAU)>0?1:0)*Math.min(1,(1.1-t)/.6):0);}),
 bridgeBoom:()=>make(2.6,(t,s)=>{const n=s.noise();s.soft(.055);const d=s.softer(.25);let v=Math.sin((31*t+58*(1-Math.exp(-t*20))/20)*TAU)*1.35*env(t,.002,3.4)+d*5.2*env(t,.003,3)+n*.7*Math.exp(-t*24);for(let i=0;i<9;i++){const u=t-.3-i*.13-(i*i%7)*.03;if(u>0)v+=d*2.2*Math.exp(-u*22)*(1-i*.09)+n*.07*Math.exp(-u*50);}return Math.tanh(v*1.1)*.96;}),
 bridgeFall:()=>make(5,(t,s)=>{const n=s.noise();s.soft(.03);const d=s.softer(.16);let v=d*7*Math.sin(Math.min(1,t/3.2)*Math.PI)**.8*(t<3.2?1:0);for(let i=0;i<19;i++){const at=.1+i*.15+(i*i%5)*.05,u=t-at;if(u>0)v+=Math.sin(u*(48+i*17%60)*TAU)*Math.exp(-u*11)*.5+n*Math.exp(-u*40)*.13;}for(const [at,l] of [[1.5,.8],[2.1,1],[2.75,.7]]){const u=t-at;if(u>0)v+=(n*.32+d*2)*Math.min(1,u/.04)*Math.exp(-u*1.9)*l;}return Math.tanh(v)*.92*Math.min(1,(5-t)/.7);}),
 firework:()=>make(2,(t,s)=>{const n=s.noise();s.soft(.09);const d=s.softer(.4);const u=t-.16;let v=t<.16?Math.sin(t*(1300+t*3600)*TAU)*.1:0;if(u>0)v+=Math.sin((62*u+40*(1-Math.exp(-u*26))/26)*TAU)*Math.exp(-u*9)*1+d*2.1*Math.exp(-u*7)+n*.3*Math.exp(-u*38)+(u>.18?(Math.sin(t*3300)*Math.sin(t*47)>.6?n:0)*.24*Math.exp(-(u-.18)*3):0);return v*.95;}),
 bigLand:()=>make(2.6,(t,s)=>{const n=s.noise();s.soft(.06);const d=s.softer(.35);let v=0;for(const [at,l] of [[0,1.25],[.42,.6],[.79,.3]]){const u=t-at;if(u>0)v+=(Math.sin((36*u+44*(1-Math.exp(-u*18))/18)*TAU)*1.2*Math.exp(-u*6)+d*3.2*Math.exp(-u*9)+ring(u*.8,metal,8)*.4+n*.35*Math.exp(-u*45)+Math.sin(u*(230+Math.sin(u*30)*40)*TAU)*.13*Math.exp(-u*9))*l;}return Math.tanh(v*1.1)*.96;}),
 cell:()=>make(2,(t,s)=>{s.soft(.09);return s.softer(.4)*1.7*env(t,.003,8)+Math.sin(t*58*TAU)*.8*env(t,.003,7)+ring(t,[[176,.4],[263,.34],[391,.26],[587,.2],[911,.12]],3.2)*.55;})
};
// Two dozen people, all of them sure it was somebody else.
function crowd(t,s,wild){let v=0;for(let i=0;i<13;i++){const f=108+i*23%150,syl=Math.max(0,Math.sin(t*(4.3+i*.73)+i*2.1)),up=1+.16*Math.sin(t*(2.1+i*.31)+i)*wild,q=t*f*up*TAU;v+=(Math.sin(q)+.7*Math.sin(q*2+i)+.55*Math.sin(q*3)+.5*wild*Math.sin(q*5+i)+.3*wild*Math.sin(q*7))*syl*.062;}const n=s.noise(),l=s.soft(.17);return v+(n-l)*.045*wild+l*.32;}
const hum=t=>Math.sin(t*100*TAU)*.5+Math.sin(t*200*TAU)*.36+Math.sin(t*300*TAU)*.2+Math.sin(t*500*TAU)*.12+Math.sin(t*1100*TAU)*.05;
const LEVEL={gooseHonk:.8,catMeow:.75,kiteCall:.6,waspZip:.7,waspBuzz:.5,kitchenRow:.95,flameUp:1.05,kitchenPop:1.15,orderBell:.5,boxLid:.9,boxDown:.9,munch:.95,panSizzle:1.2,squelch:1,cheeseStretch:.85,oilDrip:.5,plankDub:.62,paddleDip:.6,canoeBump:.8,bubbles:.8,deepMoan:1.05,riverRise:1.05,nennieCall:1.2,tailSlap:1.3,bells:.75,hitch:1.15,clunkOn:1.25,clunkOff:1.15,winch:.9,chainRattle:1.05,magnetJam:1.25,press:1.15,engineCatch:1.1,plates:.95,boing:1.05,backfire:.95,batonBars:.95,cellSlide:1,whoosh:.8,shutterLong:.95,starter:1.25,exhaustBang:1.3,alarm:.85,leverPull:1.35,leverNotch:.95,leverClunk:1.7,powerDown:1.3,gridThud:1.45,redLamp:1,cellsSlide:1.35,splat:1,riotRoar:1.2,riotMurmur:1,tyrePop:1.35,podHiss:1,podSkin:1.05,podLungs:1.05,podWing:.95,podPlough:1.25,podScoop:1.15,cageUnwrap:1.25,lampBar:1.05,spotted:1.1,busted:1.5,gateSmash:1.6,skidLong:1,crunch:1.3,rampHit:1.4,slowmo:1.3,heartbeat:1.5,detonate:1.1,bridgeBoom:1.4,bridgeFall:1.35,firework:1.15,bigLand:1.6,posterRip:1.25,banked:.95,cashIn:1,cashLand:.8,cashTick:.8,posterSlap:1.1,cardGo:.9,countIn:.75,countGo:.85,shift:1.2,multUp:.8,multLost:.9,gatePing:.6,lapDone:.8,eventWon:.95,chime:.62,vanChime:.75,derbyHit:1.15,tyreWall:1.1,engineOut:1.1,shutterDown:1.05,drill:.75,sparks:.95,bigClang:1.25,beastStart:1.25,floodlights:1.3,rattle:1.1,mesh:1,ventOpen:1.1,tin:.62,creak:1.1,buckle:1.1,ventCrash:1.35,dustOff:1,sizzle:1.2,fallIn:1.15,powerDip:1.15,beep:1,wrong:.95,right:1.05,panelUp:1.1,doorSlide:1.1,wail:.8,vanStop:1,vanBeep:.9,breathIn:1.7,breathOut:.45,scrape:1.7,soil:1.7,clang:1.1,stones:1.6,rumble:1,drip:.9,thud:1.35,tray:1.2,ladder:1.2,buzz:1.3,hangup:1.1,doorShut:1.4,click:1.2,bulb:.8,bulbDie:.8,bulb2:.8,castor:1.5,pen:.75,pin:1.1,gateClunk:1.2,gateHorn:.8,gateMotor:1.15,gateStop:1.35,zip:1.1,alert:1.25,clank:.9,reversing:.7,hoist:1,landed:1.2,fireworks:1.15,whizz:1.1,shutterUp:1.05,diesel:.95,airBrake:.9,rampDown:1.15,teaHorn:.62,keys:1.1,caughtKeys:1.1,cone:1.2,sign:1,look:1.2,caught:1.2,found:1,cell:1.1};
Object.assign(RECIPES,giantNoises({make,loopOf,env,ring,metal}));Object.assign(LEVEL,GIANT_LEVEL);
export const NIGHT=['starter','exhaustBang','beastStart','shutterLong','crunch','alarm','leverNotch','leverClunk','powerDown','gridThud','redLamp','cellsSlide','riotMurmur','splat','riotRoar','spotted','busted','gateSmash','skidLong','rampHit','slowmo','heartbeat','detonate','bridgeBoom','bridgeFall','firework','bigLand'];
export const CREDITS='assets/act-2-credits.mp3?v=127';
export const JINGLE='assets/act-2-jingle.mp3?v=114';
export function fade(live,seconds){for(const {s,v,c} of live||[])try{const t=c.currentTime;v.gain.cancelScheduledValues(t);v.gain.setTargetAtTime(0,t,seconds/3);s.stop(t+seconds*1.5);}catch{}}
export class ActTwoSound{
 constructor(audio){this.audio=audio;this.data={};this.buffers=new WeakMap();this.counts={};this.jingle=null;}
 play(kind,{level=1,rate=1}={}){
  this.counts[kind]=(this.counts[kind]||0)+1;const a=this.audio,c=a.ctx;if(!c||!a.sfx||c.state==='closed'||!RECIPES[kind])return null;
  let mine=this.buffers.get(c);if(!mine)this.buffers.set(c,mine={});
  if(!mine[kind]){const d=this.data[kind]??=RECIPES[kind]();mine[kind]=c.createBuffer(1,d.length,RATE);mine[kind].getChannelData(0).set(d);}
  const s=c.createBufferSource(),v=c.createGain();s.buffer=mine[kind];s.playbackRate.value=rate;v.gain.value=(LEVEL[kind]||1)*level;s.connect(v);v.connect(a.sfx);s.start();const live=this.live??=new Set(),m={s,v,c};live.add(m);s.onended=()=>{live.delete(m);s.disconnect();v.disconnect();};this.last=v;return s;
 }
 // Somebody has just gone a long way off: whatever is still sounding stays behind.
 hush(seconds=.3){fade(this.live,seconds);this.loops={};}
 // A noise that lasts as long as whatever is making it, and stops when that does.
 loop(kind,on,{level=1,rate=1}={}){
  const c=this.audio.ctx,L=this.loops??={},m=L[kind];if(on&&m?.c===c)return;const now=c?.currentTime;
  if(m&&(!on||m.c!==c)){delete L[kind];try{m.v.gain.cancelScheduledValues(m.c.currentTime);m.v.gain.setTargetAtTime(0,m.c.currentTime,.04);m.s.stop(m.c.currentTime+.3);}catch{}}
  if(!on||!c||!this.audio.sfx||c.state==='closed')return;const s=this.play(kind,{rate,level:0});if(!s)return;s.loop=true;const v=this.last;v.gain.setValueAtTime(0,now);v.gain.setTargetAtTime((LEVEL[kind]||1)*level,now,.05);L[kind]={s,v,c};
 }
 // The same one, nearer or further off.
 tune(kind,level,rate=1){const m=this.loops?.[kind],c=this.audio.ctx;if(!m||m.c!==c)return;m.v.gain.setTargetAtTime((LEVEL[kind]||1)*level,c.currentTime,.07);m.s.playbackRate.setTargetAtTime(rate,c.currentTime,.07);}
 // The larger noises take a while to build, so on the night they are made a
 // sliver at a time, well before anybody needs them.
 warm(kinds,n=700){
  const j=this.job;if(j){if(j.run(n)){this.data[j.kind]??=j.out;this.job=null;}return;}
  const kind=kinds.find(k=>!this.data[k]&&RECIPES[k]);if(!kind)return;later={};const out=RECIPES[kind]();this.job={kind,out,run:later.run};later=null;
 }
 // The title's music. Fetched during the dig, decoded once.
 loadJingle(){this.bytes??=fetch(JINGLE).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('jingle '+r.status))).catch(()=>{this.bytes=null;return null;});return this.bytes;}
 async readyJingle(){const c=this.audio.ctx;if(!c)return null;if(this.decoded?.ctx===c)return this.decoded.buffer;const bytes=await this.loadJingle();if(!bytes)return null;try{const buffer=await c.decodeAudioData(bytes.slice(0));this.decoded={ctx:c,buffer};return buffer;}catch{return null;}}
 // Credits: bass, clicks, and then the whole band for as long as the names last.
 async startCredits(){
  const a=this.audio;a.init?.();const c=a.ctx;this.stopCredits();if(!c||c.state==='closed')return;const mark=this.rolling={};
  try{this.reel??=fetch(CREDITS).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('credits '+r.status)));const buffer=await c.decodeAudioData((await this.reel).slice(0));if(this.rolling!==mark)return;const s=c.createBufferSource(),v=c.createGain();s.buffer=buffer;v.gain.value=JINGLE_LEVEL;s.connect(v);v.connect(a.music||a.sfx);s.start(c.currentTime+.05);this.credits={s,v,c};s.onended=()=>{s.disconnect();v.disconnect();if(this.credits?.s===s)this.credits=null;};}catch{this.reel=null;}
 }
 // Music that goes with one scene. Asked for early, started when it is wanted.
 track(name){const c=this.audio.ctx,t=(this.tracks??={})[name]??={};t.bytes??=fetch(TRACKS[name].src).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(name+' '+r.status))).catch(()=>{t.bytes=null;return null;});if(!c||t.ctx===c)return;t.ctx=c;t.buffer=null;t.ready=t.bytes.then(b=>b&&c.decodeAudioData(b.slice(0))).then(b=>{t.buffer=b||null;if(!b)t.ctx=null;else if(t.wanted!==undefined)this.startTrack(name,t.wanted+(c.currentTime-t.asked));}).catch(()=>{t.ctx=null;});}
 startTrack(name,from=0){
  this.track(name);this.endTrack(name,.05);const a=this.audio,c=a.ctx,t=this.tracks[name];if(!c||c.state==='closed')return;if(!t.buffer){t.wanted=from;t.asked=c.currentTime;return;}t.wanted=undefined;if(from>=t.buffer.duration)return;
  const s=c.createBufferSource(),v=c.createGain();s.buffer=t.buffer;v.gain.value=TRACKS[name].level;s.connect(v);v.connect(a.music||a.sfx);s.start(c.currentTime+.02,Math.max(0,from));t.on={s,v,c,at:c.currentTime+.02-from};s.onended=()=>{s.disconnect();v.disconnect();if(t.on?.s===s)t.on=null;};
 }
 seek(name,to){const t=this.tracks?.[name];if(t?.on&&Math.abs(t.on.c.currentTime-t.on.at-to)>.12||t?.wanted!==undefined)this.startTrack(name,to);}
 endTrack(name,seconds=.6){const t=this.tracks?.[name];if(!t)return;t.wanted=undefined;const m=t.on;t.on=null;if(!m)return;m.v.gain.cancelScheduledValues(m.c.currentTime);m.v.gain.setTargetAtTime(0,m.c.currentTime,seconds/3);try{m.s.stop(m.c.currentTime+seconds*1.4);}catch{}}
 stopCredits(){this.rolling=null;const m=this.credits;this.credits=null;if(!m)return;m.v.gain.cancelScheduledValues(m.c.currentTime);m.v.gain.setTargetAtTime(0,m.c.currentTime,.25);try{m.s.stop(m.c.currentTime+1.2);}catch{}}
 startJingle(buffer){
  const a=this.audio,c=a.ctx;if(!c||!buffer||c.state==='closed')return null;const s=c.createBufferSource(),v=c.createGain();s.buffer=buffer;v.gain.value=JINGLE_LEVEL;s.connect(v);v.connect(a.music||a.sfx);const at=c.currentTime+.03;s.start(at);
  return this.jingle={get time(){return c.currentTime-at;},ctx:c,stop:()=>{v.gain.cancelScheduledValues(c.currentTime);v.gain.setTargetAtTime(0,c.currentTime,.12);try{s.stop(c.currentTime+.6);}catch{}s.onended=()=>{s.disconnect();v.disconnect();};}};
 }
}
export const JINGLE_LEVEL=1.6;
