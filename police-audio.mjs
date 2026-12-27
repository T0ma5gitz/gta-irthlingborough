import {glide} from './audio-glide.mjs?v=109';
// UK wail and yelp on the existing effects bus.
export function policeSirenNote(time){
 const yelp=time%8>=6,rate=yelp?5.6:.72;
 return {frequency:790+310*Math.sin(time*Math.PI*2*rate),smoothing:yelp?.016:.045,filter:2400};
}
export function createPoliceSirenVoice(ctx,destination){
 const oscillator=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 oscillator.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,0,.14,0,.025])));
 filter.type='lowpass';filter.Q.value=.55;gain.gain.value=0;
 oscillator.connect(filter);filter.connect(gain);gain.connect(destination);oscillator.start();
 return {update(enabled,time){
  const note=policeSirenNote(time);
  if(enabled)glide(oscillator.frequency,note.frequency,time,note.smoothing);glide(filter.frequency,note.filter,time,.08);glide(gain.gain,enabled?.025:0,time,.08);
 }};
}
