// What Santa Pod sounds like from wherever you are standing: dragsters warming
// their tyres and going, drift cars going round and round, and the crowd.
import {BOWL,PAD,STRIP} from './pod-plan.mjs?v=148';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// How loud something is from there, and how muffled.
const near=(d,reach=1500)=>clamp(1-d/reach)**1.7;
// Everything there is to hear right now, worked out without touching the sound card.
export function podMix(g,quest,t=0){
 const mix={strip:0,stripRev:0,pad:0,padRev:0,squeal:0,squealRate:1,crowd:0,derby:0,derbyRev:0};
 const pod=g?.east?.pod,me=g?.actor;if(!pod||!me||g.interior||g.circuit?.active)return mix;
 const on=me.x>9300&&me.y>300&&me.y<6500;if(!on)return mix;
 const d=quest?.drag,phase=quest?.phase;
 // Two dragsters, or whoever has borrowed their lanes.
 if(!pod.held){for(const c of pod.cars){const k=near(dist(me,c),1700);let r=0;
   if(pod.phase==='roll')r=.2;else if(pod.phase==='burn')r=.72+.1*Math.sin(t*9);else if(pod.phase==='stage')r=.34+.1*Math.max(0,Math.sin(t*13))*Math.max(0,Math.sin(t*2.1));else if(pod.phase==='run')r=c.done?.25:clamp(.62+c.v/1300);else if(pod.phase==='back')r=.18;
   if(r*k>mix.strip){mix.strip=r*k;mix.stripRev=r;}if(pod.phase==='burn')mix.squeal=Math.max(mix.squeal,k*.8);if(pod.phase==='run'&&pod.t<1.1)mix.squeal=Math.max(mix.squeal,k*.7);}
  for(const c of pod.drift||[]){const k=near(dist(me,c),1150)*c.v;if(k<=0)continue;mix.pad=Math.max(mix.pad,k*.8);mix.padRev=Math.max(mix.padRev,.5+.22*Math.sin(c.u*2.7));const slide=k*.55*(.55+.45*Math.sin(c.u*3.1));if(slide>mix.squeal){mix.squeal=slide;mix.squealRate=.86+.12*Math.sin(c.u*2);}}}
 // Warming the tyres on the way to the line, and then leaving it.
 if(d){const legs=d.me.pedals,warm=!legs&&d.stage==='ready'&&d.t>.25&&d.t<1.35;if(warm)mix.squeal=.85;else if(d.stage==='run'){const c=d.me,h=d.him.car,spin=x=>!x.pedals&&!x.off&&x.gear===1&&x.v>4?clamp(1-x.v/95):0;mix.squeal=Math.max(spin(c)*.9,spin(h)*.5);if(!legs&&c.kick>0&&c.gear>1)mix.squeal=Math.max(mix.squeal,.3);}mix.squealRate=1.05;}
 if(phase==='drift'&&quest.drift&&!(quest.go>0)){const s=clamp((Math.abs((g.onBike?g.bikeMotion:g.motion)?.slip||0)-.1)/.35)*clamp(Math.abs(g.actor?.speed||0)/120);mix.squeal=Math.max(mix.squeal,s*.8);mix.squealRate=.84+clamp(Math.abs(g.actor?.speed||0)/400)*.3;}
 // The Podfather, showing off.
 if(phase==='drifthim'&&quest.show){const c=quest.show,k=near(dist(me,quest.his),1900);mix.pad=Math.max(mix.pad,k*(c.done?.25:1.15));mix.padRev=Math.max(mix.padRev,c.done?.12:.3+c.v/520+(c.hot?.18:0));if(!c.done){const s=clamp((Math.abs(c.slip)+Math.abs(c.spin)*.4-.1)/.4)*clamp(c.v/120);mix.squeal=Math.max(mix.squeal,s*.75*k);mix.squealRate=.84+clamp(c.v/400)*.3;}}
 // Six old engines being thrashed in a hole in the ground.
 if(quest?.derby&&(phase==='derby'||phase==='derbycard'||phase==='brief')){const live=quest.derby.rivals.filter(c=>c.hp>0),push=live.reduce((n,c)=>n+Math.abs(c.speed),0)/Math.max(1,live.length);mix.derby=live.length?.32+.07*live.length:0;mix.derbyRev=quest.derby.over?.1:.3+push/330;if(phase==='derbycard')mix.derby*=.45;if(phase==='brief')mix.derby*=.6*live.filter(c=>c.driver).length/Math.max(1,live.length);}
 const seats=Math.max(near(Math.max(0,me.x-STRIP.wallE)+Math.max(0,1700-me.y,me.y-4600),900),near(dist(me,BOWL)-400,700)*.8,near(Math.hypot(Math.max(0,PAD.x-me.x),Math.max(0,PAD.y-me.y,me.y-PAD.y-PAD.h)),700)*.7);
 mix.crowd=clamp(seats*.3+Math.max((pod.cheer||0)*seats,quest?.crowd?.noise||0)*.75,0,1);
 return mix;
}
export class PodSound{
 constructor(audio){this.audio=audio;this.n=null;this.t=0;this.last=null;}
 start(){
  const a=this.audio,c=a.ctx;if(!c||!a.sfx||c.state==='closed')return false;if(this.n?.ctx===c)return true;this.n=null;
  // Two seconds of noise, played round and round.
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const all=[],keep=n=>{all.push(n);return n;},out=keep(c.createGain());out.gain.value=1;out.connect(a.sfx);
  const voice=(kind,freq,type,hz,q=1)=>{const src=keep(kind==='noise'?c.createBufferSource():c.createOscillator()),f=keep(c.createBiquadFilter()),v=keep(c.createGain());if(kind==='noise'){src.buffer=b;src.loop=true;src.start(0,Math.random()*1.5);}else{src.type=kind;src.frequency.value=freq;src.start();}f.type=type;f.frequency.value=hz;f.Q.value=q;v.gain.value=0;src.connect(f);f.connect(v);v.connect(out);return {src,f,v};};
  this.n={ctx:c,all,strip:[voice('sawtooth',50,'lowpass',500,1.4),voice('square',25,'lowpass',240,1),voice('noise',0,'bandpass',700,.7)],pad:[voice('sawtooth',90,'lowpass',900,2)],derby:[voice('sawtooth',60,'lowpass',420,1),voice('square',47,'lowpass',330,1),voice('sawtooth',73,'lowpass',380,1)],squeal:[voice('sawtooth',860,'bandpass',1350,3),voice('noise',0,'bandpass',1880,20)],crowd:[voice('noise',0,'bandpass',620,.8),voice('noise',0,'bandpass',1150,1.6)]};
  return true;
 }
 stop(){const n=this.n;if(!n)return;this.n=null;try{for(const x of n.all){x.stop?.();x.disconnect();}}catch{}}
 step(dt,g,quest,on){
  this.t+=dt;const t=this.t,m=on?podMix(g,quest,t):null,any=m&&(m.strip+m.pad+m.squeal+m.crowd+m.derby>.004);this.last=m;
  if(!any){if(this.n&&(this.idle=(this.idle||0)+dt)>1)this.stop();else if(this.n)for(const k of ['strip','pad','squeal','crowd','derby'])for(const x of this.n[k])x.v.gain.setTargetAtTime(0,this.n.ctx.currentTime,.08);return;}
  this.idle=0;if(!this.start())return;const c=this.n.ctx,at=c.currentTime,set=(p,v,k=.06)=>p.setTargetAtTime(v,at,k),n=this.n;
  const lope=.8+.2*Math.sin(t*(14+m.stripRev*50));
  const [s1,s2,s3]=n.strip;set(s1.src.frequency,34+m.stripRev*92,.05);set(s2.src.frequency,(34+m.stripRev*92)/2,.05);set(s1.f.frequency,300+m.stripRev*1500);set(s1.v.gain,m.strip*.17*lope,.03);set(s2.v.gain,m.strip*.15);set(s3.f.frequency,380+m.stripRev*900);set(s3.v.gain,m.strip*m.stripRev*.2*lope,.03);
  const [p]=n.pad;set(p.src.frequency,62+m.padRev*120,.08);set(p.f.frequency,420+m.padRev*900);set(p.v.gain,m.pad*.06*(.8+.2*Math.sin(t*31)));
  n.derby.forEach((x,i)=>{set(x.src.frequency,(42+i*9)*(1+m.derbyRev*(.9+.25*Math.sin(t*(1.1+i*.7)+i*2))),.1);set(x.f.frequency,300+m.derbyRev*620);set(x.v.gain,m.derby*.045*(.75+.25*Math.sin(t*(2.3+i)+i)));});
  const [q1,q2]=n.squeal,w=1+Math.sin(t*23)*.035+Math.sin(t*7.7)*.05;set(q1.src.frequency,840*m.squealRate*w*(1+(Math.random()-.5)*.06),.012);set(q1.f.frequency,1320*m.squealRate*w,.03);set(q2.f.frequency,1790*m.squealRate*w*1.02,.03);set(q1.v.gain,m.squeal*.075*(.82+.18*Math.random()),.02);set(q2.v.gain,m.squeal*.32,.04);
  const [c1,c2]=n.crowd,k=m.crowd,sway=.82+.18*Math.sin(t*1.7)*Math.sin(t*.61);set(c1.f.frequency,480+k*420,.15);set(c2.f.frequency,980+k*560,.15);set(c1.v.gain,k*.13*sway,.12);set(c2.v.gain,k*k*.11*sway,.12);
 }
}
