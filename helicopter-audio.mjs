import {glide} from './audio-glide.mjs?v=109';
// Original rotor wash: a slow blade pulse shapes filtered air noise, with a
// quiet mechanical harmonic underneath. One reusable voice feeds the master.
export function helicopterNoise(sampleRate=22050){let seed=7169;const data=new Float32Array(sampleRate);for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296*2-1)*.65;}return data;}
export function createHelicopterVoice(ctx,destination){
 const gain=ctx.createGain(),rotor=ctx.createOscillator(),harmonic=ctx.createGain(),filter=ctx.createBiquadFilter(),air=ctx.createBufferSource(),pulse=ctx.createOscillator(),pulseDepth=ctx.createGain(),wash=ctx.createGain();
 gain.gain.value=0;harmonic.gain.value=.18;filter.type='lowpass';filter.frequency.value=440;rotor.type='triangle';rotor.frequency.value=48;pulse.type='sine';pulse.frequency.value=18;pulseDepth.gain.value=.42;wash.gain.value=.55;
 const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);buffer.getChannelData(0).set(helicopterNoise(ctx.sampleRate));air.buffer=buffer;air.loop=true;air.connect(filter);filter.connect(wash);pulse.connect(pulseDepth);pulseDepth.connect(wash.gain);wash.connect(gain);rotor.connect(harmonic);harmonic.connect(gain);gain.connect(destination);air.start();rotor.start();pulse.start();
 return {update(h,actor,active){const d=h&&actor?Math.hypot(h.x-actor.x,h.y-actor.y):5000,level=active&&h?.id==='police-helicopter'?.32*Math.pow(Math.max(0,1-d/2800),1.2):0;glide(gain.gain,level,ctx.currentTime,.18);glide(rotor.frequency,48+Math.sin(ctx.currentTime*.8)*1.2,ctx.currentTime,.15);},gain,rotor,air};
}
