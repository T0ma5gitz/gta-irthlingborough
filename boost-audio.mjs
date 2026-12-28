import {glide} from './audio-glide.mjs?v=118';
// One reusable air-rush and rising turbine voice; no network audio or new
// oscillators per frame. Envelope follows actual boost, pause and mute state.
export function boostSoundFrame({active=false,speed=0}={}){
 const ratio=Math.max(0,Math.min(1,Math.abs(speed)/625));
 return {level:active?.22+ratio*.09:0,frequency:420+ratio*670,filter:900+ratio*2300};
}
export function createBoostVoice(ctx,destination){
 const noise=ctx.createBufferSource(),buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let seed=451;
 for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296*2-1)*.6;}
 noise.buffer=buffer;noise.loop=true;
 const filter=ctx.createBiquadFilter(),air=ctx.createGain(),whine=ctx.createOscillator(),tone=ctx.createGain(),gain=ctx.createGain();
 filter.type='bandpass';filter.Q.value=.6;air.gain.value=.8;whine.type='sine';tone.gain.value=.16;gain.gain.value=0;
 noise.connect(filter);filter.connect(air);air.connect(gain);whine.connect(tone);tone.connect(gain);gain.connect(destination);noise.start();whine.start();
 return {gain,noise,whine,update(input,time){const frame=boostSoundFrame(input);glide(gain.gain,frame.level,time,frame.level>0?.025:.045);glide(whine.frequency,frame.frequency,time,.09);glide(filter.frequency,frame.filter,time,.09);return frame;}};
}
