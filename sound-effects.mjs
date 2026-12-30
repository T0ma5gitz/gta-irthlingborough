import {glide} from './audio-glide.mjs?v=118';
import {missionJingleSamples} from './mission-feedback.mjs?v=114';
import {MUSIC_CUES,musicSamples} from './music-cues.mjs?v=71';
// Deterministic PCM effects also make their level and duration testable.
const specs={snowball:{seconds:.2,level:.5},chipsImpact:{seconds:.46,level:.42},grandmaReveal:{seconds:1.15,level:.78},skylineDownshift:{seconds:.16,level:.7},kartBackfire:{seconds:.22,level:.88},phoneSend:{seconds:.28,level:.28},phoneTyping:{seconds:.045,level:.09},phoneText:{seconds:.8,level:.38},vehicleBump:{seconds:.22,level:.7},missionPassed:{seconds:3.6,level:.65},raceBump:{seconds:.22,level:.3},globble:{seconds:1.85,level:.7},revealJingle:{seconds:3.5,level:.75},goalJingle:{seconds:1.8,level:.6},basketJingle:{seconds:1.45,level:.6},crowdCheer:{seconds:1.4,level:.65},swish:{seconds:.4,level:.7},raceLight:{seconds:.16,level:.5},airhorn:{seconds:.7,level:.6},explosion:{seconds:.65,level:.9},skylineShift:{seconds:.32,level:.7},turboFlutter:{seconds:.48,level:.58},chains:{seconds:.65,level:.45},metalDrop:{seconds:.4,level:.5},dig:{seconds:.4,level:.4},ribbit:{seconds:.6,level:.45},boost:{seconds:.65,level:.55},woodHit:{seconds:.24,level:.65},whoosh:{seconds:.42,level:.72},pop:{seconds:.10,level:.6},door:{seconds:.23,level:.85},footstep:{seconds:.12,level:.19}};
specs.lockChirp={seconds:.115,level:.46};
specs.churchBell={seconds:4.6,level:.62};
specs.crumple={seconds:.46,level:.88};
specs.glassScatter={seconds:.78,level:.54};
specs.metalSlide={seconds:.155,level:.39};
for(const [name,seconds] of Object.entries({poleHit:.34,hollowTap:.32,poleStrain:.45,wireSnap:.29,woodSnap:.37,earthThud:.35,leafRush:.49,paperRush:.62}))specs[name]={seconds,level:.56};
specs.switchThud={seconds:.2,level:.65};
specs.switchInhale={seconds:.28,level:.38};
specs.switchExhale={seconds:.28,level:.38};
specs.heelysRoll={seconds:1.7,level:.3};
specs.cameraShutter={seconds:.15,level:.56};
specs.shutter={seconds:.44,level:.46};
specs.wheelGun={seconds:.30,level:.5};
specs.panelTap={seconds:.27,level:.44};
specs.snakeEat={seconds:.132,level:.32};
specs.snakeEnd={seconds:.43,level:.34};
specs.keyTap={seconds:.072,level:.31};
specs.incidentStart={seconds:1.55,level:.85};
specs.incidentHit={seconds:1.12,level:.86};
specs.policeRelease={seconds:.78,level:.49};
specs.carAlarm={seconds:.19,level:.48};
specs.pedestrianBlip={seconds:.145,level:.34};
export const EFFECT_SPECS=specs;
export function effectSamples(kind,sampleRate=48000,surface='road'){
 if(kind==='switchExhale')return effectSamples('switchInhale',sampleRate).reverse();
 if(kind==='missionPassed')return missionJingleSamples(sampleRate);
 if(MUSIC_CUES[kind])return musicSamples(kind,sampleRate);const spec=specs[kind];if(!spec)throw Error('Unknown effect: '+kind);
 const out=new Float32Array(Math.ceil(spec.seconds*sampleRate));let seed=731,low=0,previous=0,high=0,phase=0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
 for(let i=0;i<out.length;i++){
  const t=i/sampleRate,n=random();let v=0;
  if(kind==='switchThud'){
   phase+=2*Math.PI*(42+85*Math.exp(-24*t))/sampleRate;low+=.035*(n-low);
   v=(Math.sin(phase)*.85*Math.exp(-19*t)+low*.3*Math.exp(-38*t))*Math.min(1,t/.004)*Math.min(1,(spec.seconds-t)/.04);
  }else if(kind==='switchInhale'){
   const u=t/spec.seconds;low+=(.035+.32*u*u)*(n-low);phase+=2*Math.PI*(180+1150*u*u)/sampleRate;
   v=(low*.75+Math.sin(phase)*.24+Math.sin(phase*1.5)*.07)*Math.sin(Math.PI*u)**1.2*Math.min(1,t/.012)*Math.min(1,(spec.seconds-t)/.025);
  }else if(kind==='heelysRoll'){
   // One small hard wheel on tarmac: a low rumble with the grain of the road in it, fading as he slows.
   const u=t/spec.seconds;low+=(.16-.07*u)*(n-low);phase+=2*Math.PI*(150-62*u)/sampleRate;
   v=(low*1.5+Math.sin(phase)*.13+Math.sin(phase*3.02)*.05)*(.72+.28*Math.sin(t*(168-60*u)))*Math.min(1,t/.05)*(1-u)**1.25;
  }else if(kind==='carAlarm'){
   const a=6.283*(690*t+830*t*t);
   v=(Math.sin(a)+.24*Math.sin(3*a))*.52*Math.min(1,t*250,(.19-t)*100);
  }else if(kind==='lockChirp'){
   phase+=2*Math.PI*(1550+970*Math.sin(t*27))/sampleRate;
   v=(Math.sin(phase)+.32*Math.sin(phase*2))*Math.min(1,t*300)*Math.exp(-22*t)*Math.min(1,(.115-t)*100);
  }else if(kind==='churchBell'){
   // One warm tower bell: hum, prime, minor tierce, quint and nominal.
   v=n*.05*Math.exp(-t*160);
   for(const [f,a,d] of [[110,.3,.75],[220.6,.34,1.15],[262,.27,1.5],[331,.12,2.1],[441,.3,2],[663,.09,3.6],[884,.07,5]])v+=a*Math.sin(2*Math.PI*f*t)*Math.exp(-d*t);
   v*=Math.min(1,t*260)*Math.min(1,(4.6-t)*2.5);
  }else if(kind==='snakeEat'||kind==='snakeEnd'){
   const eat=kind==='snakeEat',beat=eat?.066:.1075,part=Math.floor(t/beat),u=t%beat;
   const note=(eat?[784,1175]:[587,440,330,196])[part]||196;
   phase+=2*Math.PI*note/sampleRate;
   v=(Math.sin(phase)+.28*Math.sin(3*phase)+.13*Math.sin(5*phase))*Math.min(1,u/.004,(beat-u)/.014);
  }else if(kind==='keyTap'){
   low+=.35*(n-low);v=(low+.13*Math.sin(3500*t))*Math.exp(-72*t)+.23*n*Math.exp(-140*Math.abs(t-.033));
  }else if(kind==='incidentStart'||kind==='incidentHit'){
   const slam=kind==='incidentHit';
   const f=slam?51+118*Math.exp(-34*t):37+95*Math.exp(-7*t);
   phase+=2*Math.PI*f/sampleRate;
   low+=(n-low)*(slam?.15:.07);
   const body=Math.sin(phase)+.52*Math.sin(2*phase)+.26*Math.sin(3*phase);
   v=(body*.62+low*.65)*Math.exp(-t*(slam?6:3.7))*Math.min(1,t/.007);
   v+=n*.42*Math.exp(-t*(slam?72:20));
   if(slam)for(const delay of [.059,.091,.131]){
    const j=i-Math.round(sampleRate*delay);if(j>=0)v+=out[j]*.21;
   }
  }else if(kind==='policeRelease'){
   low+=(n-low)*.16;high+=(low-high)*.048;
   phase+=2*Math.PI*(250+450*Math.exp(-t*6))/sampleRate;
   v=((low-high)*2+.16*Math.sin(phase))*Math.min(1,t/.035)*Math.exp(-t*4.7);
  }else if(kind==='pedestrianBlip'){
   const u=t/.145;
   phase+=2*Math.PI*(400+680*Math.sin(u*2.25))/sampleRate;
   v=(Math.sin(phase)+.18*Math.sin(2*phase))*Math.sin(Math.PI*u)**2;
  }else if(kind==='chipsImpact'){low+=.22*(n-low);const thud=Math.sin(t*2*Math.PI*125)*Math.exp(-t*48),rustle=(n-low)*Math.exp(-t*10)*(.35+.65*Math.sin(t*72)**2);v=(thud*.5+rustle*.65)*Math.min(1,t/.002)*Math.min(1,(spec.seconds-t)/.05);}else if(kind==='grandmaReveal'){const notes=[146.83,174.61,207.65,293.66,440],attack=Math.min(1,t/.006),end=Math.min(1,(spec.seconds-t)/.10);for(const [j,f] of notes.entries())v+=(Math.sin(t*2*Math.PI*f)+.22*Math.sin(t*4*Math.PI*f))*(j===4?.24:.4)*Math.exp(-t*(j===4?3.2:4.5));v=(v+.2*Math.sin(t*2*Math.PI*(72-18*t))*Math.exp(-t*10))*attack*end;}else if(kind==='phoneSend'){low+=.2*(n-low);phase+=2*Math.PI*(260+t*1900)/sampleRate;v=(Math.sin(phase)*.6+low*.3)*Math.sin(Math.PI*t/spec.seconds)**1.2;}else if(kind==='phoneTyping'){v=(Math.sin(t*2*Math.PI*950)*.35+n*.35)*Math.exp(-t*125)*Math.min(1,t/.002);}else if(kind==='phoneText'){const notes=[880,1174.66,1318.51],index=Math.floor(t/.19),local=t-index*.19;if(index<notes.length){const env=Math.min(1,local/.006)*Math.exp(-local*22);v=(Math.sin(t*2*Math.PI*notes[index])+.2*Math.sin(t*4*Math.PI*notes[index]))*env*Math.min(1,(spec.seconds-t)/.05);}}else if(kind==='globble'){const syllable=(t*6.2)%1,env=Math.sin(Math.PI*syllable)**.55,base=85+24*Math.sin(t*13)+16*Math.sin(t*29);phase+=2*Math.PI*base/sampleRate;low+=.08*(n-low);v=(Math.sin(phase+Math.sin(t*41)*1.8)*.55+Math.sin(phase*2)*.24+Math.sin(phase*4+Math.sin(t*19))*.14+low*.15)*env*Math.min(1,t/.02)*Math.min(1,(1.85-t)/.14);}else if(kind==='crowdCheer'){low+=.12*(n-low);v=(low+Math.sin(t*2*Math.PI*340)*.05)*Math.sin(Math.PI*t/1.4)**.5*(.7+.3*Math.sin(t*27));}else if(kind==='swish'){high=.8*(high+n-previous);previous=n;v=high*Math.sin(Math.PI*t/.4)**1.5*(.5+.5*Math.exp(-t*6));}else if(kind==='raceLight'){v=(Math.sin(t*2*Math.PI*660)*.7+Math.sin(t*2*Math.PI*990)*.2)*Math.sin(Math.PI*t/.16);}else if(kind==='airhorn'){v=(Math.sin(t*2*Math.PI*220)+Math.sin(t*2*Math.PI*277)*.7+Math.sin(t*2*Math.PI*440)*.25)*Math.min(1,t/.015)*Math.min(1,(.7-t)/.1);}else if(kind==='explosion'){low+=.09*(n-low);v=(low*.9+Math.sin(t*2*Math.PI*(55-t*25))*.4)*Math.exp(-t*6)*Math.min(1,t/.003);}else if(kind==='skylineDownshift'){low+=.13*(n-low);const thunk=Math.sin(t*2*Math.PI*105)*.38*Math.exp(-t*48),clack=(Math.sin(t*2*Math.PI*680)*.14+low*.1)*Math.exp(-t*45);v=Math.tanh((thunk+clack+n*.21*Math.exp(-t*150))*1.6)*Math.min(1,t/.002);}else if(kind==='skylineShift'){low+=.13*(n-low);high=.82*(high+n-previous);previous=n;phase+=2*Math.PI*(310+2100*Math.exp(-t*11))/sampleRate;const air=(high*.86+low*.2)*Math.exp(-t*11),valve=Math.sin(phase)*.19*Math.exp(-t*15),thunk=Math.sin(t*2*Math.PI*105)*.38*Math.exp(-t*48);v=Math.tanh((air+valve+thunk+n*.21*Math.exp(-t*150))*1.6)*Math.min(1,t/.002);}else if(kind==='turboFlutter'){high=.85*(high+n-previous);previous=n;const pulse=Math.max(0,Math.sin(t*2*Math.PI*(22-t*20)));v=(high*.8+Math.sin(t*2*Math.PI*480)*.14)*pulse**2*Math.exp(-t*5)*Math.min(1,t/.008);}else if(kind==='chains'){v=(Math.sin(t*2*Math.PI*1760)+Math.sin(t*2*Math.PI*2380)*.5+n*.25)*Math.exp(-t*5)*Math.max(0,Math.sin(t*2*Math.PI*23))**4;}else if(kind==='metalDrop'){phase+=2*Math.PI*(110+220*Math.exp(-t*45))/sampleRate;v=(Math.sin(phase)*.55+Math.sin(t*2*Math.PI*719)*.25+n*.3)*Math.exp(-t*10)*Math.min(1,t/.002);}else if(kind==='dig'){low+=.1*(n-low);v=(low*.9+n*.16)*Math.sin(Math.PI*t/.4)**.5;}else if(kind==='ribbit'){const local=t<.27?t:t-.29;if(local>=0&&local<.24){phase+=2*Math.PI*(210-180*local)/sampleRate;const env=Math.sin(Math.PI*local/.24)**.7;v=(Math.sin(phase)*.55+Math.sin(phase*2)*.28+Math.sin(phase*3)*.12)*(.68+.32*Math.sin(local*2*Math.PI*37))*env;}}else if(kind==='boost'){low+=.14*(n-low);phase+=2*Math.PI*(180+t*950)/sampleRate;v=(low*.8+Math.sin(phase)*.18)*Math.sin(Math.PI*t/.65)**.7;}else if(kind==='kartBackfire'){low+=.16*(n-low);phase+=2*Math.PI*(72+160*Math.exp(-t*42))/sampleRate;const body=Math.sin(phase)*.67*Math.exp(-t*25),crack=(n-low)*.8*Math.exp(-t*85),ring=Math.sin(t*2*Math.PI*730)*.11*Math.exp(-t*37);v=Math.tanh((body+crack+ring)*2)*Math.min(1,t/.0007);}else if(kind==='woodHit'){phase+=2*Math.PI*(160+110*Math.exp(-t*38))/sampleRate;v=(Math.sin(phase)*.6+n*.35)*Math.exp(-t*22)*Math.min(1,t/.002);}else if(kind==='whoosh'){
   // Broad, sustained air, followed by a small fluttering tail: an audible psssh.
   high=.91*(high+n-previous);previous=n;low+=.52*(high-low);
   const attack=Math.min(1,t/.007),sustain=t<.055?1:Math.exp(-(t-.055)*8),tail=t<.24?1:.77+.23*Math.sin(t*2*Math.PI*28);
   v=low*attack*sustain*tail;
  }else if(kind==='poleHit'||kind==='hollowTap'){
   const f=kind==='hollowTap'?176:368;
   v=n*Math.exp(-t*83)+(.63*Math.sin(t*f*6.28)+.28*Math.sin(t*f*11.1)+.18*Math.sin(t*f*23.7))*Math.exp(-t*14);
  }else if(kind==='poleStrain'){
   low+=(n-low)*.32;phase+=(528-300*t+42*Math.sin(t*52))*6.28/sampleRate;
   v=(Math.sin(phase)*.27+Math.sin(phase*1.72)*.16+low*.7)*Math.sin(Math.PI*t/spec.seconds);
  }else if(kind==='woodSnap'||kind==='wireSnap'){
   low+=(n-low)*.13;
   v=(kind==='woodSnap'?low*1.8+n*.21:n-low)*Math.exp(-t*6)*(.08+Math.max(0,Math.cos(t*118+3*Math.sin(t*23)))**6);
  }else if(kind==='earthThud'){
   low+=(n-low)*.06;v=(low*1.7+.6*Math.sin(t*(536-390*t)))*Math.exp(-t*14);
  }else if(kind==='leafRush'||kind==='paperRush'){
   low+=(n-low)*.27;high+=(low-high)*.08;
   const f=kind==='leafRush'?31:66;
   v=(low-high)*Math.sin(Math.PI*t/spec.seconds)*(.51+.27*Math.sin(f*t)+.21*Math.sin(f*2.35*t));
  }else if(kind==='cameraShutter'){
   v=(n*.7+Math.sin(t*5100)*.3)*(Math.exp(-t*150)+(t>.065?.65*Math.exp(-(t-.065)*180):0));
  }else if(kind==='shutter'){
   low+=(n-low)*.12;
   const click=Math.exp(-85*(t%.048));
   v=(low*.8+Math.sin(2*Math.PI*(85*t+76*t*t))*.23+click*n*.55)*Math.sin(Math.PI*t/.44)**.45;
  }else if(kind==='wheelGun'){
   const u=t/.30,pulse=Math.exp(-95*(t%.026));
   phase+=2*Math.PI*(350+900*Math.sin(u*Math.PI)**2)/sampleRate;
   v=(.18*Math.sin(phase)+n*.22+pulse*(n+.7*Math.sin(phase*.24)))*Math.sin(u*Math.PI)**.4;
  }else if(kind==='panelTap'){
   v=n*Math.exp(-280*t);
   for(const f of [735,1230,2137,3280])v+=Math.sin(2*Math.PI*f*t)*Math.exp(-(15+f*.004)*t)*.34;
  }else if(kind==='crumple'){
   // Low buckling metal, then a short series of folds and a loose rattle.
   low+=.12*(n-low);phase+=2*Math.PI*(115-80*Math.min(1,t*9))/sampleRate;
   const folds=Math.exp(-64*Math.abs(t-.038))+.84*Math.exp(-49*Math.abs(t-.094))+.47*Math.exp(-60*Math.abs(t-.17));
   v=(Math.sin(phase)*.56+low*1.2)*Math.exp(-t*12)+(low+.29*n+.19*Math.sin(2320*t))*folds;
   v+=n*.14*Math.max(0,Math.cos(159*t))**8*Math.exp(-t*6);
  }else if(kind==='glassScatter'){
   high=.84*(high+n-previous);previous=n;
   const beat=Math.floor(t*37),ring=2050+((beat*1453)%3967),age=t-beat/37;
   v=high*.6*Math.exp(-t*18)+(.42*Math.sin(2*Math.PI*age*ring)+high*.28)*Math.exp(-age*160-t*3.6)*Math.min(1,age*1900);
  }else if(kind==='metalSlide'){
   low+=.31*(n-low);phase+=2*Math.PI*(1060+Math.sin(t*63)*80)/sampleRate;
   v=(.68*low+.22*n+.14*Math.sin(phase)+.1*Math.sin(phase*2.45))*(.75+.25*Math.sin(380*t))*Math.sin(Math.PI*t/spec.seconds);
  }else if(kind==='raceBump'||kind==='vehicleBump'){
   // A short low body thud with a soft rubber/plastic rattle, not a blast.
   low+=.075*(n-low);phase+=2*Math.PI*(78+45*Math.exp(-t*35))/sampleRate;
   v=(Math.sin(phase)*.65*Math.exp(-t*24)+low*.5*Math.exp(-t*30)+n*.035*Math.exp(-t*70))*Math.min(1,t/.003)*Math.min(1,(spec.seconds-t)/.025);
  }else if(kind==='snowball'){
   low+=.2*(n-low);phase+=2*Math.PI*(120-60*Math.min(1,t*12))/sampleRate;
   v=(low*1.1*Math.exp(-t*26)+Math.sin(phase)*.28*Math.exp(-t*40)+n*.1*Math.exp(-t*18))*Math.min(1,t/.002)*Math.min(1,(spec.seconds-t)/.04);
  }else if(kind==='door'){
   phase+=2*Math.PI*(75+90*Math.exp(-t*24))/sampleRate;
   const latch=t>.045?(Math.sin((t-.045)*2*Math.PI*780)*.13+n*.35)*Math.exp(-(t-.045)*65):0;
   v=Math.sin(phase)*Math.exp(-t*28)*.8+n*Math.exp(-t*65)*.3+latch;
  }else if(kind==='pop'){
   phase+=2*Math.PI*(65+120*Math.exp(-t*35))/sampleRate;
   v=(Math.sin(phase)*.65+n*.45)*Math.exp(-t*48)*Math.min(1,t/.002);
  }else{
   if(surface==='snow'){
    // A soft two-part crunch: the crust gives, then the powder packs down.
    low+=.34*(n-low);const grain=Math.max(0,Math.sin(2*Math.PI*(170+240*t)*t))**2;
    out[i]=(low*.9+n*.12*grain)*(Math.exp(-t*30)*.75+.6*Math.exp(-(((t-.075)/.026)**2)))*Math.min(1,t/.006)*Math.min(1,(spec.seconds-t)/.03);continue;
   }
   const dirt=surface==='dirt'||surface==='grass';low+=(dirt?.22:.42)*(n-low);
   phase+=2*Math.PI*(105+85*Math.exp(-t*50))/sampleRate;
   v=(Math.sin(phase)*.55*Math.exp(-t*55)+low*(dirt?.85:.42)*Math.exp(-t*(dirt?28:42)))*Math.min(1,t/.003);
  }
  out[i]=v;
 }
 const peak=out.reduce((a,b)=>Math.max(a,Math.abs(b)),0),target=kind==='whoosh'?.9:kind==='door'?.8:kind==='pop'?.55:.7;
 for(let i=0;i<out.length;i++)out[i]=out[i]/(peak||1)*target;
 return out;
}

export class GameEffects {
 constructor(ctx,destination){this.ctx=ctx;this.destination=destination;this.buffers=new Map();this.live=new Set();this.counts=Object.fromEntries(Object.keys(specs).map(k=>[k,0]));}
 play(kind,{surface='road',level=1,rate=1,maxDuration=Infinity}={}){
  const key=kind+':'+surface;let buffer=this.buffers.get(key);
  if(!buffer){const data=effectSamples(kind,this.ctx.sampleRate,surface);buffer=this.ctx.createBuffer(1,data.length,this.ctx.sampleRate);buffer.copyToChannel(data,0);this.buffers.set(key,buffer);}
  const src=this.ctx.createBufferSource(),gain=this.ctx.createGain();src.buffer=buffer;gain.gain.value=specs[kind].level*level;src.connect(gain);gain.connect(this.destination);const m={s:src,v:gain,c:this.ctx,kind};this.live.add(m);src.onended=()=>{this.live.delete(m);src.disconnect();gain.disconnect();};if(kind==='footstep')src.playbackRate.value=this.counts.footstep%2?.97:1.03;if(rate!==1)src.playbackRate.value=rate;src.start();if(Number.isFinite(maxDuration))src.stop(this.ctx.currentTime+maxDuration);this.counts[kind]++;
 }
}

export function createOverrunVoice(ctx,destination){
 const body=ctx.createOscillator(),rasp=ctx.createOscillator(),filter=ctx.createBiquadFilter(),bodyGain=ctx.createGain(),raspGain=ctx.createGain(),gain=ctx.createGain(),pulse=ctx.createOscillator(),depth=ctx.createGain();
 const real=new Float32Array(13),imag=new Float32Array([0,1,.38,.24,.17,.42,.12,.09,.07,.05,.12,.03,.02]);body.setPeriodicWave(ctx.createPeriodicWave(real,imag));
 rasp.type='sawtooth';bodyGain.gain.value=.72;raspGain.gain.value=.24;filter.type='lowpass';filter.frequency.value=1450;
 body.connect(bodyGain);rasp.connect(raspGain);bodyGain.connect(filter);raspGain.connect(filter);filter.connect(gain);gain.connect(destination);
 gain.gain.value=0;pulse.type='sine';pulse.frequency.value=13;depth.gain.value=0;pulse.connect(depth);depth.connect(gain.gain);body.start();rasp.start();pulse.start();
 return {gain,body,rasp,pulse,depth,update(note,amount,time){
  const f=88+note.rev*76;
  glide(body.frequency,f,time,.055);glide(rasp.frequency,f*1.018,time,.055);
  glide(pulse.frequency,10+note.rev*17,time,.12);glide(gain.gain,amount*.20,time,.045);glide(depth.gain,amount*.07,time,.045);
  glide(filter.frequency,750+note.rev*950,time,.09);
 }};
}
