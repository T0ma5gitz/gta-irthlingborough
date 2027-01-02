import {THEME_BPM,THEME_SECONDS,THEME_SCORE} from './theme.mjs?v=71';

// The complete original 32-bar composition, arranged for one acoustic piano.
// Keep pitch, beat, duration, articulation and sections tied to the real score.
export const PIANO_THEME_SECONDS=THEME_SECONDS;
export const PIANO_SAMPLE_RATE=22050;
export const PIANO_THEME_SCORE=Object.freeze(THEME_SCORE.filter(n=>n.midi>0).map(n=>Object.freeze({...n})));
const role={lead:{gain:.16,reference:.05,release:.76},pad:{gain:.07,reference:.018,release:1.15},bass:{gain:.13,reference:.075,release:.8},arp:{gain:.034,reference:.013,release:.29}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(n,m)=>(n%m+m)%m;
const pcmCache=new Map();

function pianoKey(midi,sampleRate){
 const fundamental=440*2**((midi-69)/12),seconds=clamp(5.1-fundamental/1000,2.1,5),length=Math.ceil(seconds*sampleRate),data=new Float32Array(length);
 // Stretched string partials and their progressively faster decay give a
 // struck piano string, rather than the soundtrack's sustained chip waveform.
 const partials=[],levels=[1,.47,.25,.135,.08,.046,.027];
 for(let n=1;n<=levels.length;n++){
  const frequency=fundamental*n*Math.sqrt(1+.00012*n*n);if(frequency>sampleRate*.44)break;
  const angle=2*Math.PI*frequency/sampleRate,decay=clamp(2.4-fundamental/1800,.8,2.35)/(1+(n-1)*.46);
  partials.push({sin:0,cos:1,sa:Math.sin(angle),ca:Math.cos(angle),amplitude:levels[n-1],fall:Math.exp(-1/(decay*sampleRate))});
 }
 // A second slightly detuned fundamental supplies the gentle beating of a
 // real piano's unison strings without oscillator-node/polyphony overhead.
 const angle=2*Math.PI*fundamental*1.0007/sampleRate;
 partials.push({sin:0,cos:1,sa:Math.sin(angle),ca:Math.cos(angle),amplitude:.16,fall:Math.exp(-1/(1.9*sampleRate))});
 let seed=(midi*1907+411)>>>0,noiseLow=0;
 for(let i=0;i<length;i++){
  const time=i/sampleRate,attack=1-Math.exp(-time/.0025);let value=0;
  for(const p of partials){value+=p.sin*p.amplitude;const s=p.sin*p.ca+p.cos*p.sa;p.cos=p.cos*p.ca-p.sin*p.sa;p.sin=s;p.amplitude*=p.fall;}
  // A soft broadband felt-hammer transient, not an extra percussion part.
  if(time<.032){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;noiseLow+=.2*(noise-noiseLow);value+=(noise-noiseLow)*.13*Math.exp(-time/.006);}
  data[i]=value*attack*.53;
 }
 return data;
}

// Pure PCM renderer, exported for score/waveform verification. Samples/tails
// wrap into the first bar so the final chord's resonance crosses the loop seam.
export function renderPianoTheme(sampleRate=PIANO_SAMPLE_RATE){
 sampleRate=clamp(Math.round(sampleRate)||PIANO_SAMPLE_RATE,8000,96000);
 const length=Math.round(THEME_SECONDS*sampleRate),left=new Float32Array(length),right=new Float32Array(length),keys=new Map();
 for(let index=0;index<PIANO_THEME_SCORE.length;index++){
  const note=PIANO_THEME_SCORE[index],voice=role[note.instrument],start=Math.round(note.beat*60/THEME_BPM*sampleRate),hold=note.duration*60/THEME_BPM;
  let key=keys.get(note.midi);if(!key){key=pianoKey(note.midi,sampleRate);keys.set(note.midi,key);}
  const gain=voice.gain*(note.level/voice.reference)*(.96+.08*((index*47%101)/100)),pan=clamp((note.midi-65)/95,-.32,.35),lg=Math.sqrt((1-pan)*.5),rg=Math.sqrt((1+pan)*.5),count=Math.min(key.length,Math.ceil((hold+voice.release*4.8)*sampleRate));
  for(let i=0;i<count;i++){
   const time=i/sampleRate,release=time<=hold?1:Math.exp(-(time-hold)/voice.release),sample=key[i]*gain*release,j=(start+i)%length;
   left[j]+=sample*lg;right[j]+=sample*rg;
  }
 }
 // Short, quiet cross-channel soundboard/room reflections. Circular indexing
 // supplies exactly the same room tail on either side of the loop boundary.
 const dryL=left.slice(),dryR=right.slice(),taps=[[.031,.075],[.059,.048],[.113,.031],[.187,.018]];
 for(const [delay,level]of taps){const offset=Math.round(delay*sampleRate);for(let i=0;i<length;i++){const j=mod(i-offset,length);left[i]+=dryR[j]*level;right[i]+=dryL[j]*level;}}
 let peak=0,energy=0;
 for(let i=0;i<length;i++){left[i]=.88*Math.tanh(left[i]*1.22);right[i]=.88*Math.tanh(right[i]*1.22);peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));energy+=left[i]*left[i]+right[i]*right[i];}
 return {channels:[left,right],sampleRate,duration:length/sampleRate,notes:PIANO_THEME_SCORE.length,peak,rms:Math.sqrt(energy/(length*2))};
}

function cachedPCM(){if(!pcmCache.has(PIANO_SAMPLE_RATE))pcmCache.set(PIANO_SAMPLE_RATE,renderPianoTheme());return pcmCache.get(PIANO_SAMPLE_RATE);}

/**
 * One continuous transport for credits and Dad's endgame home performance.
 * update(level, true) starts/resumes. Repeated calls do not recreate the source.
 * level=0 mutes while the playhead advances; update(level, false)/stop() pauses.
 * Keep playing=true and the same level across credits -> home for no audio cut.
 * position/beat are the actual AudioContext playhead for Dad's hand animation.
 */
export class PianoThemePlayer {
 constructor(ctx,destination){
  this.ctx=ctx;this.bus=ctx.createGain();this.bus.gain.value=0;this.bus.connect(destination);this.source=null;this.retiring=new Set();this.buffer=null;this.offset=0;this.startedAt=0;this.playing=false;this.destroyed=false;this.starts=0;this.scheduled=0;this.level=0;
 }
 get position(){return mod(this.offset+(this.playing?Math.max(0,this.ctx.currentTime-this.startedAt):0),PIANO_THEME_SECONDS);}
 get beat(){return this.position*THEME_BPM/60;}
 get duration(){return PIANO_THEME_SECONDS;}
 get activeVoices(){return this.source?1:0;}
 prepare(){
  if(this.buffer||this.destroyed)return this.buffer;
  const pcm=cachedPCM(),buffer=this.ctx.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);
  for(let channel=0;channel<2;channel++)buffer.getChannelData(channel).set(pcm.channels[channel]);this.buffer=buffer;this.scheduled=pcm.notes;return buffer;
 }
 start(offsetSeconds){
  if(this.destroyed||this.playing)return;
  // A very quick re-entry must not bring a fading-out old source back with it.
  for(const source of this.retiring){try{source.stop(this.ctx.currentTime);}catch{}source.disconnect();}this.retiring.clear();
  if(Number.isFinite(offsetSeconds))this.offset=mod(offsetSeconds,PIANO_THEME_SECONDS);
  const buffer=this.prepare();if(!buffer)return;const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration??PIANO_THEME_SECONDS;source.connect(this.bus);
  this.startedAt=this.ctx.currentTime;this.playing=true;this.source=source;this.starts++;source.onended=()=>{source.disconnect();if(this.source===source)this.source=null;};source.start(this.startedAt,this.offset);
 }
 update(level=0,playing=true,ease=.045){
  if(this.destroyed)return;level=clamp(Number.isFinite(level)?level:0,0,2);
  const wasPlaying=this.playing;
  if(playing)this.start();else this.stop();
  // Do not reschedule ramps on every render frame or at the credits boundary.
  if(level!==this.level||playing&&!wasPlaying){this.level=level;this.bus.gain.setTargetAtTime(playing?level:0,this.ctx.currentTime,ease);}
 }
 stop(){
  if(!this.playing)return;this.offset=this.position;this.playing=false;this.bus.gain.setTargetAtTime(0,this.ctx.currentTime,.018);
  const source=this.source;this.source=null;if(source){this.retiring.add(source);try{source.stop(this.ctx.currentTime+.08);}catch{}source.onended=()=>{source.disconnect();this.retiring.delete(source);};}
 }
 destroy(){if(this.destroyed)return;this.stop();for(const source of this.retiring){try{source.stop(this.ctx.currentTime);}catch{}source.disconnect();}this.retiring.clear();this.destroyed=true;this.buffer=null;this.bus.disconnect();}
}
