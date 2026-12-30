// Everything heard from underneath a very large trainer.
const TAU=Math.PI*2;
export const giantNoises=({make,loopOf,env,ring,metal})=>({
 giantStep:()=>make(1.5,(t,s)=>{const n=s.noise();s.soft(.05);const d=s.softer(.3);let v=Math.sin((29*t+46*(1-Math.exp(-t*24))/24)*TAU)*1.45*env(t,.003,4.6)+d*4.4*env(t,.004,5.5)+n*.22*Math.exp(-t*70);for(let i=0;i<7;i++){const u=t-.14-i*.07-(i*i%5)*.02;if(u>0)v+=d*1.2*Math.exp(-u*30)+n*.05*Math.exp(-u*60);}return Math.tanh(v*1.15)*.95;}),
 giantLand:()=>make(2.6,(t,s)=>{const n=s.noise();s.soft(.04);const d=s.softer(.24);let v=Math.sin((24*t+70*(1-Math.exp(-t*17))/17)*TAU)*1.6*env(t,.002,2.7)+d*6.4*env(t,.003,2.5)+n*.6*Math.exp(-t*26);for(let i=0;i<12;i++){const u=t-.2-i*.11-(i*i%7)*.03;if(u>0)v+=d*2*Math.exp(-u*24)*(1-i*.06)+n*.07*Math.exp(-u*50);}return Math.tanh(v*1.2)*.97;}),
 giantCrouch:()=>make(.4,(t,s)=>{s.soft(.12);return s.softer(.4)*1.6*Math.sin(Math.min(1,t/.38)*Math.PI)+Math.sin((90-t*90)*t*TAU)*.34*env(t,.03,6);}),
 giantLeap:()=>make(.9,(t,s)=>{const n=s.noise(),l=s.soft(.05+.22*t);return ((n-l)*.1+l*1.15)*Math.sin(Math.min(1,t/.85)*Math.PI)**1.3+Math.sin((70*t+130*t*t)*TAU)*.24*env(t,.02,4);}),
 giantCrack:()=>make(1.1,(t,s)=>{const n=s.noise();s.soft(.12);const d=s.softer(.4);let v=0;for(let i=0;i<8;i++){const u=t-i*.055-(i*i%5)*.024;if(u>0)v+=n*Math.exp(-u*80)*.5*(1-i*.08)+Math.sin(u*(130+i*53%190)*TAU)*Math.exp(-u*30)*.5;}return Math.tanh(v+d*2.4*env(t,.01,5))*.88;}),
 giantHouse:()=>make(2,(t,s)=>{const n=s.noise();s.soft(.07);const d=s.softer(.3);let v=d*4.2*env(t,.02,2.6)+Math.sin((38*t+30*(1-Math.exp(-t*18))/18)*TAU)*1*env(t,.004,5);for(let i=0;i<18;i++){const u=t-.02-i*.058-(i*i%7)*.021;if(u>0){const f=150+i*71%360;v+=Math.sin(u*f*TAU)*Math.exp(-u*34)*.42*(1-i*.035)+n*Math.exp(-u*75)*.2*(1-i*.03);}}return Math.tanh(v)*.92;}),
 giantFall:()=>make(3.6,(t,s)=>{const n=s.noise();s.soft(.04);const d=s.softer(.2);let v=d*7*Math.sin(Math.min(1,t/2.6)*Math.PI)**.7*(t<2.6?1:0)+Math.sin((27*t+44*(1-Math.exp(-t*12))/12)*TAU)*1.3*env(t,.004,2.2);for(let i=0;i<26;i++){const u=t-.03-i*.083-(i*i%6)*.03;if(u>0){const f=80+i*47%260;v+=Math.sin(u*f*TAU)*Math.exp(-u*20)*.5+n*Math.exp(-u*56)*.17;}}return Math.tanh(v)*.95*Math.min(1,(3.6-t)/.6);}),
 giantGlass:()=>make(1.2,(t,s)=>{const n=s.noise();let v=(n-s.soft(.5))*.4*Math.exp(-t*26);for(let i=0;i<22;i++){const u=t-.01-i*.033-(i*i%7)*.012;if(u>0)v+=Math.sin(u*(2300+i*677%4200)*TAU)*Math.exp(-u*44)*.13;}return v;}),
 giantBoom:()=>make(1.9,(t,s)=>{const n=s.noise();s.soft(.075);const d=s.softer(.3);return Math.tanh((Math.sin((36*t+80*(1-Math.exp(-t*22))/22)*TAU)*1.2*env(t,.002,4.4)+d*5*env(t,.003,3.6)+n*.55*Math.exp(-t*30)+(Math.sin(t*2900)*Math.sin(t*61)>.62?n:0)*.13*Math.exp(-t*2.6))*1.1)*.94;}),
 giantSplash:()=>make(1.7,(t,s)=>{const n=s.noise(),l=s.soft(.1+.14*Math.min(1,t));let v=(n-l)*.26*env(t,.02,3)+l*1.5*env(t,.012,3.2)+Math.sin((44*t+40*(1-Math.exp(-t*18))/18)*TAU)*.6*env(t,.004,7);for(let i=0;i<14;i++){const u=t-.22-i*.075-(i*i%4)*.02;if(u>0)v+=Math.sin((520+i*97%520+u*1500)*u*TAU)*Math.exp(-u*34)*.11;}return v;}),
 giantTwig:()=>make(.6,(t,s)=>{const n=s.noise();let v=0;for(let i=0;i<5;i++){const u=t-i*.038;if(u>0)v+=n*Math.exp(-u*110)*.55+Math.sin(u*(420+i*120)*TAU)*Math.exp(-u*50)*.36;}return v+(n-s.soft(.3))*.1*env(t,.05,7);}),
 giantHonk:()=>make(.62,t=>{const g=(t<.17||t>.22&&t<.56?1:0),q=f=>Math.tanh(Math.sin(t*f*TAU)*2.4);return (q(392)+q(494))*.17*g*Math.min(1,t/.01);}),
 // It comes past, and very sensibly keeps going.
 giantSiren:()=>make(2.6,t=>{const w=.5+.5*Math.sin(t*2.6*TAU*.5-1.4),f=640+w*520,p=(640*t+520*(t*.5-Math.cos(t*2.6*TAU*.5-1.4)/(2.6*TAU)))*TAU;return (Math.sin(p)+.35*Math.sin(p*2)+.16*Math.sin(p*3))*.3*Math.sin(Math.min(1,t/2.6)*Math.PI)**1.2*(f>0?1:0);}),
 giantPing:()=>make(.34,t=>(Math.sin(t*1175*TAU)*.55+Math.sin(t*1760*TAU)*.32+Math.sin(t*2349*TAU)*.2)*Math.exp(-t*17)*Math.min(1,t/.002)),
 giantReady:()=>make(.7,t=>[523,659,784,1047].reduce((v,f,i)=>{const u=t-i*.055;return u<0?v:v+(Math.sin(u*f*TAU)+.35*Math.sin(u*f*2*TAU))*Math.exp(-u*8)*.26;},0)),
 giantGo:()=>make(1.1,t=>{const f=t<.09?196:294,q=k=>Math.tanh(Math.sin(t*f*k*TAU)*1.8);return (q(1)+.7*q(1.5)+.5*q(2))*.26*Math.exp(-Math.max(0,t-.32)*5)*Math.min(1,t/.01);}),
 hmm:()=>make(.5,t=>Math.tanh((Math.sin((112*t+62*t*t)*TAU)+.6*Math.sin((224*t+124*t*t)*TAU+.4)+.34*Math.sin((336*t+186*t*t)*TAU))*1.1)*.4*Math.sin(Math.min(1,t/.48)*Math.PI)**.7),
 // Up a harp and slightly off the end of it.
 dreamy:()=>make(3.1,t=>{let v=0;for(let i=0;i<19;i++){const u=t-i*.085;if(u>0){const f=262*2**([0,2,4,6,8,10,12][i%7]/12+Math.floor(i/7));v+=(Math.sin(u*f*TAU+Math.sin(u*5.5*TAU)*.5)+.3*Math.sin(u*f*2.01*TAU))*Math.exp(-u*3.1)*.13;}}return v*Math.min(1,(3.1-t)/.6);}),
 heliLoop:()=>loopOf(1.2,(t,s)=>{const k=t*12.5%1;s.soft(.09);const d=s.softer(.35);return Math.tanh((d*3.6+Math.sin(t*75*TAU)*.25)*(.3+Math.exp(-k*5))+(s.noise())*.04+Math.sin(t*212.5*TAU)*.05)*.6;})
});
export const GIANT_LEVEL={giantStep:1.35,giantLand:1.7,giantCrouch:.9,giantLeap:1.05,giantCrack:1.05,giantHouse:1.2,giantFall:1.4,giantGlass:.8,giantBoom:1.25,giantSplash:1.05,giantTwig:.7,giantHonk:.55,giantSiren:.55,giantPing:.5,giantReady:.8,giantGo:1,hmm:.9,dreamy:1.05,heliLoop:.8};
export const GIANT_NOISES=Object.keys(GIANT_LEVEL);
export const TRACKS={giant:{src:'assets/isaaczilla.mp3?v=137',level:1.35},arrival:{src:'assets/irthlingborough-arrival.mp3?v=145',level:1.5}};
