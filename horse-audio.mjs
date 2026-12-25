// One cached, softly voiced neigh: a rising whinny, fluttering fall and snort.
export function horseSamples(sampleRate=48000){
 const data=new Float32Array(Math.round(sampleRate*1.12));let phase=0,seed=74;
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate,attack=Math.min(1,t/.06),fall=Math.max(0,1-t/1.02),pitch=t<.22?380+t*1600:730-(t-.22)*530,flutter=.62+.38*Math.sin(t*TAU*15)**2;
  phase+=Math.max(150,pitch+Math.sin(t*TAU*13)*34)*TAU/sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=(seed/4294967296*2-1),snort=t>.84?Math.exp(-(t-.84)*17)*noise*.13:0;
  data[i]=((Math.sin(phase)+.32*Math.sin(phase*2)+.12*Math.sin(phase*3))*.23*attack*fall*flutter+snort)*Math.min(1,(data.length-i-1)/80);
 }return data;
}
const TAU=Math.PI*2,cache=new WeakMap();
export function playHorseSound(ctx,destination){
 let buffer=cache.get(ctx);if(!buffer){const samples=horseSamples(ctx.sampleRate);buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);cache.set(ctx,buffer);}
 const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=2300;gain.gain.value=.31;source.connect(filter);filter.connect(gain);gain.connect(destination);source.start();source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};return source;
}
