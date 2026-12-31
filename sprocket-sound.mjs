// Sprocket League: everything you can hear, made on the game's own mixer.
import {clamp,len} from './sprocket-physics.mjs?v=158';
export class Noise{
 constructor(source){
  this.source=source;const a=source?.();if(!a?.ctx||!a.sfx)return;this.ctx=a.ctx;this.out=this.ctx.createGain();this.out.gain.value=.75;this.out.connect(a.sfx);
  const n=this.ctx.sampleRate*2,b=this.hiss=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  this.engine=this.loop('sawtooth',70,520);this.whine=this.loop('triangle',140,1400);this.rocket=this.loop(null,0,900,'bandpass',.6);this.crowd=this.loop(null,0,620,'bandpass',.5);this.beat=0;this.swell=0;
 }
 get now(){return this.ctx.currentTime;}
 loop(type,f,cut,filter='lowpass',q=.8){const c=this.ctx,g=c.createGain(),k=c.createBiquadFilter();g.gain.value=0;k.type=filter;k.frequency.value=cut;k.Q.value=q;let s;if(type){s=c.createOscillator();s.type=type;s.frequency.value=f;}else{s=c.createBufferSource();s.buffer=this.hiss;s.loop=true;}s.connect(k);k.connect(g);g.connect(this.out);s.start();return {s,k,g};}
 // Every frame: the player's own motor, the rocket and the crowd.
 step(dt,car,on){
  if(!this.ctx)return;const t=this.now,muted=this.source().muted;this.out.gain.setTargetAtTime(muted?0:.75,t,.05);this.swell=Math.max(0,this.swell-dt*.3);
  const v=car&&on?len(car.v)/2300:0,live=on&&car&&!car.gone,rev=70+v*150+(car?.ground?0:18);
  this.engine.s.frequency.setTargetAtTime(rev,t,.05);this.whine.s.frequency.setTargetAtTime(rev*2.02,t,.05);this.engine.k.frequency.setTargetAtTime(380+v*900,t,.08);
  this.engine.g.gain.setTargetAtTime(live?.05+v*.035:0,t,.06);this.whine.g.gain.setTargetAtTime(live?.018+v*.03:0,t,.06);
  this.rocket.g.gain.setTargetAtTime(live&&car.lit?.3:0,t,car?.lit?.03:.07);this.rocket.k.frequency.setTargetAtTime(700+v*900,t,.05);
  this.crowd.g.gain.setTargetAtTime(.045+this.swell*.34,t,.12);this.crowd.k.frequency.setTargetAtTime(560+this.swell*420,t,.15);
 }
 tone(f,dur,vol,{type='sine',to=f,at=0,cut=0}={}){if(!this.ctx)return;const c=this.ctx,t=this.now+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let end=o;if(cut){const k=c.createBiquadFilter();k.type='lowpass';k.frequency.value=cut;o.connect(k);end=k;}end.connect(g);g.connect(this.out);o.start(t);o.stop(t+dur+.05);}
 puff(dur,vol,{f=900,to=f,type='lowpass',q=.7,at=0}={}){if(!this.ctx)return;const c=this.ctx,t=this.now+at,s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain();s.buffer=this.hiss;k.type=type;k.Q.value=q;k.frequency.setValueAtTime(f,t);k.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(k);k.connect(g);g.connect(this.out);s.start(t,Math.random());s.stop(t+dur+.05);}
 play(kind,x=1){
  if(!this.ctx)return;const k=clamp(x);
  if(kind==='hit'){this.tone(150+70*k,.2,.18+.5*k,{to:48});this.puff(.09,.1+.3*k,{f:2600,to:500});}
  if(kind==='bounce'){this.tone(118,.18,.04+.3*k,{to:52});this.puff(.05,.05+.08*k,{f:1100});}
  if(kind==='jump'){this.puff(.16,.2*k,{f:500,to:1900,type:'bandpass'});this.tone(170,.12,.12*k,{to:330,type:'triangle'});}
  if(kind==='flip')this.puff(.3,.3*k,{f:380,to:1700,type:'bandpass',q:1.2});
  if(kind==='land'){this.tone(90,.12,.25*k,{to:45});this.puff(.07,.12*k,{f:700});}
  if(kind==='bump'){this.puff(.12,.3*k,{f:1900,to:300});this.tone(210,.1,.16*k,{to:80,type:'square',cut:900});}
  if(kind==='orb'){this.tone(660,.09,.1,{to:990,type:'triangle'});}
  if(kind==='full'){[523,784,1047].forEach((f,i)=>this.tone(f,.2,.13,{type:'triangle',at:i*.055}));this.puff(.3,.12,{f:600,to:3600,type:'bandpass'});}
  if(kind==='award'){this.tone(784,.12,.1,{type:'triangle'});this.tone(1175,.2,.1,{type:'triangle',at:.08});}
  if(kind==='count')this.tone(440,.18,.22,{type:'square',cut:1500});
  if(kind==='go')for(const f of [660,880,1320])this.tone(f,.5,.13,{type:'square',cut:2200});
  if(kind==='tick')this.tone(990,.07,.12,{type:'square',cut:2400});
  if(kind==='demo'||kind==='goal'){const g=kind==='goal'?1:.55;this.tone(95,.9*g+.2,.8*g,{to:26});this.puff(1.3*g,.75*g,{f:2600,to:90});this.puff(.5,.35*g,{f:5200,to:700,type:'bandpass',at:.03});}
  if(kind==='goal'){this.swell=1;for(const f of [233,294,349])this.tone(f,1.25,.075,{type:'sawtooth',cut:1300,at:.22});}
  if(kind==='gasp')this.swell=Math.max(this.swell,.38);
  if(kind==='end')for(const f of [196,247,294,392])this.tone(f,1.7,.08,{type:'sawtooth',cut:1500});
 }
 // The title screen's groove: four bars, round and round, booked just ahead.
 groove(on){
  if(!this.ctx)return;if(!on||this.source().muted||this.ctx.state!=='running'){this.next=0;return;}
  const t=this.now,len=60/126/4;if(!this.next||this.next<t-.2){this.next=t+.06;this.beat=0;}
  while(this.next<t+.18){
   const s=this.beat%64,bar=s>>4,i=s%16,at=this.next-t,root=[55,43.65,65.41,49][bar],chord=[[220,261.6,329.6],[174.6,220,261.6],[196,261.6,329.6],[196,246.9,293.7]][bar];
   if(i%4===0){this.tone(130,.16,.34,{to:42,at});}
   if(i%8===4)this.puff(.13,.16,{f:1900,type:'bandpass',at});
   if(i%4===2)this.puff(.04,.07,{f:7200,type:'highpass',at});
   if([0,3,6,8,11,14].includes(i))this.tone(root*(i===14?2:1),.16,.2,{type:'sawtooth',cut:420,at});
   if([2,5,8,12].includes(i))for(const f of chord)this.tone(f*2,.13,.032,{type:'sawtooth',cut:2400,at});
   const riff={0:659.3,3:784,6:880,10:784,12:659.3,32:523.3,35:587.3,38:659.3,42:784,44:987.8,48:880}[s];if(riff)this.tone(riff,.24,.07,{type:'square',cut:3000,at});
   this.beat++;this.next+=len;
  }
 }
 destroy(){if(!this.ctx)return;const t=this.now,out=this.out;out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(0,t,.04);const all=[this.engine,this.whine,this.rocket,this.crowd];for(const l of all)l.s.stop(t+.35);setTimeout(()=>out.disconnect(),450);this.ctx=null;}
}
