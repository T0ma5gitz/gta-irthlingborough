import {glide} from './audio-glide.mjs?v=109';
import {ENGINE_VOICES} from './engine.mjs?v=116';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

// Six individual single-cylinder exhaust firings, with small variations in
// combustion and a dry mechanical rattle. No siren, pitch wobble or vibrato.
export function kartExhaustSamples(sampleRate=48000){
 const samples=new Float32Array(Math.round(sampleRate*.2)),strengths=[1,.94,1.03,.97,1.01,.95];let seed=4819,low=0;
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;low+=.13*(noise-low);
  const cycle=i/samples.length*6,firing=Math.floor(cycle),phase=cycle-firing,attack=Math.min(1,phase/.018),body=Math.sin(phase*Math.PI*3.6)*Math.exp(-phase*9),rasp=(Math.sin(phase*Math.PI*13.2)*.22+(noise-low)*.16)*Math.exp(-phase*20);
  samples[i]=Math.tanh((body*.9+rasp)*strengths[firing]*1.7)*attack+low*.025;
 }
 // Fade the loop seam over a fraction of a firing to avoid digital clicks.
 const edge=Math.max(4,Math.round(sampleRate*.0007));for(let i=0;i<edge;i++){const gain=i/edge;samples[i]*=gain;samples[samples.length-1-i]*=gain;}
 return samples;
}

export function kartSoundFrame({active=false,speed=0,rev=null,throttle=false}={}){
 const voice=ENGINE_VOICES.kart,r=clamp(Number.isFinite(rev)?rev:Math.abs(speed)/voice.topSpeed,0,1),rpm=voice.idleRPM+(voice.redlineRPM-voice.idleRPM)*r;
 return {rev:r,rpm,rate:rpm/voice.idleRPM,level:active?(.06+r*.10)*(throttle?1:.68):0,hz:(1100+r*2100)*(throttle?1:.78)};
}

export function createKartVoice(ctx,destination){
 const source=ctx.createBufferSource(),samples=kartExhaustSamples(ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);source.buffer=buffer;source.loop=true;
 const filter=ctx.createBiquadFilter(),gain=ctx.createGain();filter.type='lowpass';filter.frequency.value=1100;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(destination);source.start();
 return {source,filter,gain,update(state,time){const frame=kartSoundFrame(state);glide(source.playbackRate,frame.rate,time,.065);glide(filter.frequency,frame.hz,time,.045);glide(gain.gain,frame.level,time,.025);return frame;}};
}
