import {glide} from './audio-glide.mjs?v=118';
import {MOTO} from './bicycle.mjs?v=122';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Low single-cylinder combustion pulses, a throaty exhaust body and short,
// inharmonic metal resonances. The upper buzz stays behind the exhaust note.
export function motocrossSamples(sampleRate=48000){
 const count=Math.round(sampleRate*.2),data=new Float32Array(count);let seed=119,low=0;
 for(let i=0;i<count;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;low+=.12*(noise-low);
  const phase=i/count*6%1,attack=Math.min(1,phase/.02),body=Math.sin(phase*Math.PI*2.8)*Math.exp(-phase*7),metal=(Math.sin(phase*Math.PI*9.4)*.16+Math.sin(phase*Math.PI*21.7)*.06)*Math.exp(-phase*15),exhaust=low*.12*Math.exp(-phase*9);
  data[i]=Math.tanh((body*.95+metal+exhaust)*1.65)*attack;
 }
 const edge=Math.max(4,Math.round(sampleRate*.0007));for(let i=0;i<edge;i++){const gain=i/edge;data[i]*=gain;data[count-1-i]*=gain;}data[0]=data[count-1]=0;return data;
}
export function motocrossSoundFrame({active=false,speed=0,throttle=false}={}){
 const top=MOTO.topSpeed,v=clamp(Math.abs(speed),0,top),bands=[top*112/340,top*226/340,top],gear=v<bands[0]?1:v<bands[1]?2:3,bottom=gear===1?0:bands[gear-2],ceiling=bands[gear-1];
 const rev=gear===1?v/ceiling:.34+.66*(v-bottom)/(ceiling-bottom),load=throttle?.16+rev*.84:rev*.68;
 return {rate:.85+load*2.15,level:active?(throttle?.105:.047)+rev*.022:0,hz:420+load*880,rev,gear,rpm:1700+rev*9300};
}
export function createMotocrossVoice(ctx,destination){
 const source=ctx.createBufferSource(),samples=motocrossSamples(ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);source.buffer=buffer;source.loop=true;
 const filter=ctx.createBiquadFilter(),gain=ctx.createGain();filter.type='lowpass';filter.frequency.value=420;filter.Q.value=.8;gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(destination);source.start();
 let previousGear=1,shiftUntil=0;
 return {source,filter,gain,update(state,time){const f=motocrossSoundFrame(state);if(state.active&&state.throttle&&f.gear>previousGear)shiftUntil=time+.075;previousGear=f.gear;const shifting=state.active&&time<shiftUntil;glide(source.playbackRate,f.rate,time,shifting?.025:.07);glide(filter.frequency,f.hz,time,.08);glide(gain.gain,f.level*(shifting?.55:1),time,.025);return {...f,shifting};}};
}
