// What they sound like. Every voice is a throat made in code: something buzzing,
// some breath, and the shape of the mouth in front of it, pushed until it breaks.
const rng=seed=>{let s=(Math.imul(seed|0,2654435761)^0x5bd1e995)>>>0;return()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};};
const RATE=22050,TAU=Math.PI*2,sin=Math.sin,exp=Math.exp,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const make=(s,fn)=>{const n=Math.round(s*RATE),d=new Float32Array(n);fn(d,n);return d;};
const level=(d,to)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=to/m;return d;};
const seamless=d=>{const n=Math.floor(RATE*.4),o=d.slice(0,d.length-n);for(let i=0;i<n;i++){const k=i/n;o[i]=d[i]*Math.sqrt(k)+d[d.length-n+i]*Math.sqrt(1-k);}return o;};
const bump=(u,a,b)=>u<=a||u>=b?0:sin((u-a)/(b-a)*Math.PI);
const edge=(u,i,o)=>Math.min(1,u/i)*Math.min(1,(1-u)/o);
// f: pitch, env: loudness, form: [[frequency, loudness, width]], breath: how much of
// it is air, jit: how unsteady, flap: something loose in there, drive: how hard.
function throat(d,o,at=0){
 const {seed=1,len=1,f,env,form,breath=.4,jit=.03,flap=0,rate=24,drive=2,open=.45,gain=1,fall=0}=o,r=rng(seed),n=Math.min(Math.round(len*RATE),d.length-Math.round(at*RATE)),s=Math.round(at*RATE),F=form(0).map(()=>[0,0]);let p=r(),w=0,wob=0,lp=0,gate=1,gt=1,hp=0;
 for(let i=0;i<n;i++){
  const u=i/n,t=i/RATE;if(i%220===0){w=(r()*2-1)*jit;if(fall&&r()<fall)gt=r()<.5?.12:1;else if(r()<.3)gt=1;}wob+=(w-wob)*.02;gate+=(gt-gate)*.006;
  p+=f(u,t)*(1+wob*1.5)/RATE;if(p>=1)p-=Math.floor(p);const g=p<open?sin(p/open*Math.PI)**2*(1-p):0,v=r()*2-1;lp+=(v-lp)*.55;
  const loose=flap?1-flap*(.5+.5*sin(TAU*rate*t+3*sin(t*7.3+seed)))**2:1,x=((g-.17)*(1-breath)*2.2*gate+lp*breath*.62*(.35+.65*(1-g)))*loose;let y=0;
  if(i%16===0)o.q=form(u).map(([a,k,b])=>{const q=exp(-Math.PI*b/RATE);return [2*q*Math.cos(TAU*a/RATE),q*q,k*(1-q*q)*2.4];});
  for(let j=0;j<F.length;j++){const [a,b,k]=o.q[j],z=F[j],out=x*k+a*z[0]-b*z[1];z[1]=z[0];z[0]=out;y+=out;}
  // A phone has no bass to speak of, so the weight goes where it can be heard.
  hp+=(y-hp)*.055;y-=hp*.82;d[s+i]+=Math.tanh(y*drive*.62)*env(u)*gain;
 }
 return d;
}
const hiss=(d,r,at,len,lo,hi,gain,env)=>{const s=Math.round(at*RATE),n=Math.round(len*RATE);let a=0,b=0;for(let i=0;i<n&&s+i<d.length;i++){const u=i/n,v=r()*2-1;a+=(v-a)*hi;b+=(a-b)*lo;d[s+i]+=(a-b)*env(u)*gain;}};
const thud=(d,at,f0,f1,len,gain)=>{const s=Math.round(at*RATE),n=Math.round(len*RATE);let p=0;for(let i=0;i<n&&s+i<d.length;i++){const u=i/n;p+=TAU*(f1+(f0-f1)*exp(-u*7))/RATE;d[s+i]+=sin(p)*exp(-u*5)*gain*Math.min(1,i/40);}};
// Fibres giving way, one after another.
const rip=(d,r,at,len,gain,n,f0=500,f1=3600)=>{for(let k=0;k<n;k++){const s=Math.round((at+len*Math.pow(r(),.8))*RATE),f=f0+r()*(f1-f0),l=120+r()*420;for(let i=0;i<l&&s+i<d.length;i++)d[s+i]+=(sin(TAU*f*i/RATE)*.5+(r()*2-1)*.7)*exp(-i/(l*.3))*gain*(.3+r()*.7);}};
// Heavy drops coming down again.
const rain=(d,r,at,len,gain,n)=>{for(let k=0;k<n;k++){const u=r(),s=Math.round((at+len*u)*RATE),f=130+r()*330,l=500+r()*900;let p=0;for(let i=0;i<l&&s+i<d.length;i++){const q=i/l;p+=TAU*f*(1-.45*q)/RATE;d[s+i]+=(sin(p)*.7+(r()*2-1)*.35*exp(-q*9))*exp(-q*5)*gain*(1-u*.7)*(.3+r()*.7);}}};
const low=u=>[[430,1,110],[900,.5,160],[2200,.16,320]],wide=(a,b,c)=>u=>[[a,1,140],[b,.7,220],[c,.35,420]];
// Breathing with a throat full of it: dragged in, held, and let go with a rattle.
const breathing=(seed,deep)=>()=>level(make(2.9,d=>{
 throat(d,{seed,len:1.15,f:(u,t)=>deep*(.52+.1*sin(t*9)),env:u=>edge(u,.4,.22)*.55,form:u=>[[620+260*u,1,200],[1480+300*u,.55,340],[2700,.18,600]],breath:.86,jit:.1,flap:.55,rate:17,drive:2.4});
 throat(d,{seed:seed+5,len:1.5,f:(u,t)=>deep*(1-.24*u)+2*sin(t*21),env:u=>edge(u,.1,.55),form:u=>[[440-70*u,1,100],[930-120*u,.6,170],[2150,.16,360]],breath:.3,jit:.13,flap:.8,rate:23-seed%5,drive:3.2},1.36);}),.6);
const shout=(seed,f0,f1,f2,len=1.05)=>()=>level(make(len+.1,d=>{const f=(u,t)=>(u<.3?mix(f0,f1,u/.3):mix(f1,f2,(u-.3)/.7))*(1+.03*sin(t*53)),e=u=>edge(u,.05,.4),form=u=>[[820+260*sin(u*Math.PI),1,170],[1750-200*u,.9,260],[3050,.5,420]];
 throat(d,{seed,len,f,env:e,form,breath:.5,jit:.16,flap:.42,rate:41,drive:5,fall:.34});throat(d,{seed:seed+3,len,f:(u,t)=>f(u,t)*.505,env:e,form,breath:.5,jit:.2,flap:.6,rate:33,drive:4,gain:.45});}),.72);
const crowd=(seed,len,base,drive,env)=>d=>{[[1,0,[380,820]],[1.43,.06,[520,1050]],[2.21,.13,[640,1320]],[3.47,.02,[760,1680]],[1.71,.19,[460,1240]]].forEach(([k,at,[a,b]],i)=>throat(d,{seed:seed+i*7,len:len-at-.02,f:(u,t)=>base*k*(1+.16*sin(u*(4+i)+i)-.14*u+.02*sin(t*(19+i*5))),env:u=>env(u)*(.6+.4*sin(u*(7+i*2)+i*2)**2),form:u=>[[a*(1+.25*sin(u*5+i)),1,120],[b*(1+.18*sin(u*4+i*2)),.55,200],[2300+i*160,.16,380]],breath:.2+i*.04,jit:.1,flap:.5,rate:15+i*6,drive,gain:i>2?.45:.8},at));};
export const VOICES={
 // ---- Shamblers
 breathA:breathing(3,62),breathB:breathing(8,74),breathC:breathing(14,54),
 groan:()=>level(make(1.9,d=>throat(d,{seed:21,len:1.85,f:(u,t)=>78+54*sin(u*2.5)-22*u+3*sin(t*33),env:u=>edge(u,.12,.4),form:u=>[[400+260*sin(u*2.7),1,110],[980+240*sin(u*2.2),.6,180],[2300,.2,380]],breath:.16,jit:.09,flap:.6,rate:21,drive:3.6})),.68),
 bite:()=>level(make(.8,d=>{const r=rng(23);throat(d,{seed:24,len:.5,f:u=>96+70*sin(u*3),env:u=>edge(u,.1,.3),form:wide(700,1500,2600),breath:.45,jit:.15,flap:.8,rate:38,drive:5});for(const [at,g] of [[.2,1],[.27,.7],[.41,.8]]){rip(d,r,at,.05,g*.9,9,300,1900);thud(d,at,150,60,.12,g*.7);}}),.8),
 scuff:()=>level(make(.42,d=>{const r=rng(25);hiss(d,r,0,.4,.05,.34,1,u=>bump(u,0,1)**2*(.7+.3*sin(u*40)));}),.5),
 // ---- Runners
 pant:()=>level(make(.74,d=>{throat(d,{seed:31,len:.33,f:u=>190+150*u,env:u=>edge(u,.3,.25)*.7,form:wide(1000,2100,3300),breath:.9,jit:.2,flap:.5,rate:39,drive:3});throat(d,{seed:33,len:.36,f:u=>270-90*u,env:u=>edge(u,.1,.5),form:wide(780,1650,2900),breath:.66,jit:.2,flap:.5,rate:45,drive:4,fall:.3},.36);}),.6),
 shriekA:shout(35,300,590,340),shriekB:shout(41,360,520,430,.86),shriekC:shout(47,250,660,300,1.25),
 claw:()=>level(make(.34,d=>{const r=rng(53);hiss(d,r,0,.16,.1,.5,.8,u=>bump(u,0,1)**2);rip(d,r,.07,.2,.9,26,700,4200);thud(d,.07,170,80,.12,.5);}),.7),
 maul:()=>level(make(1.1,d=>{for(const [at,f,s] of [[0,210,55],[.31,290,58],[.6,180,61]])throat(d,{seed:s,len:.45,f:u=>f*(1+.6*sin(u*3)),env:u=>edge(u,.08,.4),form:wide(860,1700,2900),breath:.5,jit:.2,flap:.75,rate:47,drive:5.5,fall:.2},at);}),.7),
 // ---- Screamers
 click:()=>level(make(1.35,d=>{const r=rng(63);let t=.02;for(let k=0;k<17;k++){const u=k/16,s=Math.round(t*RATE),f=mix(330,255,u)*(1+r()*.05),g=.45+.55*bump(u,-.25,1.2);for(let i=0;i<2000&&s+i<d.length;i++){const q=i/RATE;d[s+i]+=(sin(TAU*f*q)*exp(-q*78)+sin(TAU*f*2.72*q)*.6*exp(-q*130)+sin(TAU*88*q)*.8*exp(-q*40)+(r()*2-1)*.7*exp(-q*900))*g;}t+=mix(.088,.05,sin(Math.min(1,u*1.4)*Math.PI))+u*u*.07;}}),.62),
 gasp:()=>level(make(1.45,d=>throat(d,{seed:65,len:1.42,f:(u,t)=>130+190*u*u+9*sin(t*29),env:u=>Math.min(1,u*2.2)*Math.min(1,(1-u)*16)*(.4+.6*u),form:u=>[[520+900*u*u,1,210],[1500+1200*u,.8,300],[3200,.4,600]],breath:.88,jit:.12,flap:.6*.9,rate:19,drive:3})),.6),
 scream:()=>level(make(3.25,d=>{const e=u=>Math.min(1,u*26)*(u<.62?1:1-(u-.62)/.38)**.8*(.86+.14*sin(u*71)),form=u=>[[1180+300*sin(u*6),1,210],[2550+260*sin(u*9+1),1,300],[3900,.6,480]];
  for(const [k,g,s,b] of [[1,1,67,.34],[1.067,.8,71,.42],[.502,.55,73,.3],[1.51,.35,79,.6]])throat(d,{seed:s,len:3.2,f:(u,t)=>k*(760+420*Math.min(1,u*9)-150*u+38*sin(t*41)+60*sin(u*13)),env:e,form,breath:b,jit:.1,flap:.34,rate:57,drive:5,gain:g,fall:u=>u},.01);}),.8),
 // ---- Bloaters
 wheeze:()=>seamless(level(make(4.6,d=>{throat(d,{seed:81,len:2,f:(u,t)=>66+6*sin(t*11),env:u=>edge(u,.3,.3)*.75,form:u=>[[300+90*u,1,90],[760+200*u,.5,160],[1900+500*u,.3,120]],breath:.84,jit:.1,flap:.5,rate:11,drive:2.6});throat(d,{seed:83,len:2.35,f:(u,t)=>54-9*u+3*sin(t*17),env:u=>edge(u,.12,.5),form:u=>[[250-40*u,1,70],[620-120*u,.5,120],[1500,.14,300]],breath:.4,jit:.14,flap:.85,rate:13,drive:3.4},2.1);}),.6)),
 heavy:()=>level(make(.4,d=>{const r=rng(85);thud(d,0,92,40,.38,1);hiss(d,r,0,.13,.02,.2,.8,u=>exp(-u*6));}),.7),
 flop:()=>level(make(1.3,d=>{const r=rng(87);thud(d,0,120,34,.8,1);hiss(d,r,0,.34,.015,.25,1.5,u=>exp(-u*6));for(let k=0;k<5;k++)thud(d,.12+k*.105,74-k*4,48,.14,.5-.08*k);throat(d,{seed:89,len:.85,f:u=>120-62*u,env:u=>edge(u,.04,.7),form:low,breath:.55,jit:.14,flap:.5,rate:15,drive:3.4,gain:.7},.06);}),.8),
 roll:()=>seamless(level(make(1.9,d=>{const r=rng(91);let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/RATE,k=Math.max(0,sin(TAU*3.333*t))**3;a+=(r()*2-1-a)*.03;b+=(a-b)*.2;d[i]+=b*(2.2+3.4*k)+sin(TAU*46*t+sin(t*9))*.11*(.4+k);}}),.7)),
 swell:()=>level(make(1.05,d=>{const r=rng(93);let p=0,hold=0;for(let i=0;i<d.length;i++){const u=i/d.length;hold+=((.5+.5*sin(u*u*190))-hold)*.03;p+=TAU*(70+300*u*u+50*hold)/RATE;d[i]+=(Math.tanh(sin(p)*2.4+.6*sin(p*2.02))*.4*(.35+.65*hold))*Math.min(1,u*6)*(.4+.6*u);}for(let k=0;k<22;k++)thud(d,Math.sqrt(r())*.96,140+r()*240,260+r()*260,.06,.28);hiss(d,r,0,1.04,.25,.75,.7,u=>u*u*u);}),.75),
 burst:()=>level(make(3,d=>{const r=rng(95);thud(d,0,120,27,1.5,1.5);hiss(d,r,0,.9,.01,.13,5,u=>exp(-u*7));hiss(d,r,0,.3,.12,.75,1.5,u=>exp(-u*8));rip(d,r,0,.25,.5,40,240,1700);rain(d,r,.22,2.2,.4,70);}),.95),
 // ---- The big one
 many:()=>level(make(2.3,crowd(101,2.28,66,2.2,u=>edge(u,.14,.35))),.72),manyB:()=>level(make(1.7,crowd(131,1.68,78,2.4,u=>edge(u,.08,.45))),.72),
 mutter:()=>seamless(level(make(5,d=>{for(const [s,at,k] of [[141,0,1],[143,.9,1.5],[147,1.9,2.1],[149,2.8,1.2]])throat(d,{seed:s,len:2.1,f:(u,t)=>47*k*(1+.1*sin(t*3+s)),env:u=>sin(u*Math.PI)**.7,form:u=>[[330*k**.4*(1+.2*sin(u*7)),1,90],[830*k**.3,.5,170],[2000,.14,380]],breath:.34,jit:.12,flap:.75,rate:11+k*5,drive:3,gain:.8},at);}),.6)),
 roar:()=>level(make(1.6,crowd(161,1.58,74,6.5,u=>Math.min(1,u*5)*(u<.6?1:(1-u)/.4)**.8)),.85),
 stomp:()=>level(make(.55,d=>{const r=rng(171);thud(d,0,104,31,.5,1.2);thud(d,.11,80,36,.3,.6);hiss(d,r,0,.2,.012,.16,1.9,u=>exp(-u*6));}),.8),
 tear:()=>level(make(.95,d=>{const r=rng(173);rip(d,r,0,.8,.7,110,260,2400);hiss(d,r,.05,.8,.03,.3,.9,u=>bump(u,0,1)*(.6+.4*sin(u*60)));throat(d,{seed:175,len:.7,f:u=>84+50*u,env:u=>edge(u,.3,.3),form:low,breath:.4,jit:.15,flap:.8,rate:19,drive:4,gain:.5},.1);}),.75),
 whoosh:()=>level(make(.5,d=>{const r=rng(177);hiss(d,r,0,.48,.04,.28,1,u=>bump(u,0,1)**2);}),.5),
 splat:()=>level(make(1.5,d=>{const r=rng(179);thud(d,0,150,42,.4,1);hiss(d,r,0,.24,.03,.45,1.7,u=>exp(-u*6));rip(d,r,0,.14,.4,20,200,1300);rain(d,r,.1,1.2,.36,34);}),.85),
 slam:()=>level(make(1.1,d=>{const r=rng(181);thud(d,0,98,28,.9,1.4);hiss(d,r,0,.5,.012,.3,2.4,u=>exp(-u*7));for(let k=0;k<7;k++)hiss(d,r,.1+r()*.7,.05,.1,.6,.35,u=>exp(-u*7));}),.9),
 // ---- Anybody caught off guard, and him
 flinch:()=>level(make(.62,d=>throat(d,{seed:191,len:.6,f:u=>150+190*sin(u*2.2),env:u=>edge(u,.05,.6),form:u=>[[700+500*u,1,180],[1900,.8,300],[3300,.4,500]],breath:.82,jit:.2,flap:.6,rate:43,drive:3.6})),.55),
 hurt:()=>level(make(.3,d=>{const r=rng(193);thud(d,0,170,58,.22,1);hiss(d,r,0,.08,.05,.5,.8,u=>exp(-u*6));}),.7),
 heart:()=>level(make(.84,d=>{thud(d,0,74,42,.2,1);thud(d,.23,62,38,.2,.7);}),.8),
 // ---- Wood, rubber and a stone
 draw:()=>level(make(.56,d=>{const r=rng(201);let p=0,q=0,h=0;for(let i=0;i<d.length;i++){const u=i/d.length,f=mix(95,310,u*u);p+=f/RATE;if(p>=1){p-=1+ (r()-.5)*.3;h=.5+r()*.5;}h*=.992;q+=TAU*mix(620,1150,u)/RATE;d[i]=(sin(q)*.5+sin(q*1.52)*.3+(r()*2-1)*.3)*h*edge(u,.08,.12)*(.4+.6*u);}}),.3),
 ready:()=>level(make(.09,d=>{for(let i=0;i<d.length;i++){const t=i/RATE;d[i]=(sin(TAU*1650*t)+.5*sin(TAU*2710*t))*exp(-t*90);}}),.35),
 loose:()=>level(make(.5,d=>{const r=rng(203);let p=0;for(let i=0;i<d.length;i++){const t=i/RATE,f=168+210*exp(-t*26)+14*sin(TAU*31*t);p+=f/RATE;const s=p%1;d[i]+=(s*2-1)*.55*exp(-t*15)+sin(TAU*p*2)*.45*exp(-t*11);}hiss(d,r,0,.03,.2,.9,1.6,u=>1-u);hiss(d,r,.02,.34,.08,.4,.9,u=>bump(u,0,1)**2);}),.62),
 thock:()=>level(make(.34,d=>{const r=rng(205);thud(d,0,320,120,.16,1);thud(d,.004,760,420,.05,.6);hiss(d,r,0,.03,.2,.9,1.1,u=>1-u);rip(d,r,.01,.1,.4,12,240,1500);}),.8),
 thup:()=>level(make(.4,d=>{const r=rng(207);thud(d,0,150,58,.26,1);hiss(d,r,.01,.16,.02,.16,1.5,u=>exp(-u*5));}),.6),
 clack:()=>level(make(.75,d=>{const r=rng(209);let t=0,g=1;for(let k=0;k<6;k++){const f=1150+r()*900,s=Math.round(t*RATE);for(let i=0;i<900&&s+i<d.length;i++){const q=i/RATE;d[s+i]+=(sin(TAU*f*q)+.6*sin(TAU*f*1.73*q))*exp(-q*170)*g+(r()*2-1)*exp(-q*900)*g*.8;}t+=.17*.66**k+.02;g*=.58;}}),.5),
 plop:()=>level(make(.5,d=>{const r=rng(211);let p=0;for(let i=0;i<d.length;i++){const t=i/RATE,f=230+900*Math.min(1,t*9)**2;p+=TAU*f/RATE;d[i]+=sin(p)*exp(-t*17)*Math.min(1,t*200);}hiss(d,r,0,.2,.1,.5,.5,u=>exp(-u*6));}),.5),
 drop:()=>level(make(.7,d=>{const r=rng(213);thud(d,.16,130,46,.3,1);hiss(d,r,.16,.18,.02,.28,1.4,u=>exp(-u*6));thud(d,.31,170,80,.16,.5);hiss(d,r,0,.3,.04,.3,.35,u=>bump(u,0,1));}),.7),
 reload:()=>level(make(.22,d=>{const r=rng(215);hiss(d,r,0,.16,.06,.45,.7,u=>bump(u,0,1)**2);thud(d,.1,900,600,.05,.4);}),.3),
 stow:()=>level(make(.3,d=>{const r=rng(217);hiss(d,r,0,.26,.05,.35,1,u=>bump(u,0,1)**2*(.7+.3*sin(u*30)));thud(d,.17,420,210,.08,.5);}),.4),
 // Wood creaks, rubber goes tight, and for once something good has happened.
 gain:()=>level(make(2.3,d=>{const r=rng(231);let p=0;for(let i=0;i<RATE*.34;i++){const u=i/(RATE*.34);p+=mix(90,260,u*u)/RATE;if(p>=1)p-=1;d[i]+=(p<.25?1:-.2)*.16*edge(u,.1,.1);}thud(d,.36,170,60,.4,.9);[[146.83,.36],[220,.44],[293.66,.52],[349.23,.62],[440,.74]].forEach(([f,s],k)=>{const o=Math.round(s*RATE);for(let i=o;i<d.length;i++){const t=(i-o)/RATE;d[i]+=(sin(TAU*f*t)+.45*sin(TAU*f*2.003*t)*exp(-t*4)+.25*sin(TAU*f*3.01*t)*exp(-t*9))*Math.min(1,t*160)*exp(-t*2.1)*(.34-k*.03);}});hiss(d,r,.34,.3,.1,.5,.5,u=>exp(-u*6));}),.5),
 // The moment you see what it is.
 meet:()=>level(make(3.2,d=>{thud(d,0,72,24,1.8,1.5);for(const [f,g] of [[55,.5],[58.3,.45],[110,.22],[116.5,.2],[164.8,.14],[233,.1],[246.9,.09]]){let p=0;for(let i=0;i<d.length;i++){const t=i/RATE;p+=TAU*f*(1-.012*t)/RATE;d[i]+=(sin(p)+.4*sin(p*2)+.25*sin(p*3))*g*Math.min(1,t*12)*exp(-t*1.35);}}}),.85)
};
// Standing right next to it, how loud; and how far away it has gone.
export const CARRY={breathA:[.4,420],breathB:[.4,420],breathC:[.4,420],groan:[.5,760],bite:[.75,500],scuff:[.13,260],pant:[.34,480],shriekA:[.6,1100],shriekB:[.6,1100],shriekC:[.6,1200],claw:[.5,420],maul:[.55,620],click:[.6,620],gasp:[.75,700],scream:[.95,2600],heavy:[.34,420],flop:[.7,800],swell:[.75,700],burst:[1,2200],many:[.65,1000],manyB:[.65,1000],roar:[.95,1500],stomp:[.45,760],tear:[.7,700],whoosh:[.5,700],splat:[.85,1000],slam:[1,1300],flinch:[.42,460],hurt:[.5,400],heart:[.5,400],draw:[.3,300],ready:[.22,300],loose:[.55,500],thock:[.75,760],thup:[.6,700],clack:[.4,620],plop:[.35,460],drop:[.5,520],reload:[.2,300],stow:[.3,300]};
export const LOOPED={wheeze:[.42,380],roll:[.8,760],mutter:[.55,640]};
// Started as a worker, it makes the lot and hands them back one at a time.
if(typeof WorkerGlobalScope!=='undefined'&&globalThis instanceof WorkerGlobalScope){for(const k in VOICES){const d=VOICES[k]();postMessage({k,d},[d.buffer]);}postMessage({done:true});close();}
