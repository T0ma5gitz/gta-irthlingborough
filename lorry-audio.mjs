import {glide} from './audio-glide.mjs?v=118';
import {MPH_PER_UNIT} from './speed-units.mjs?v=71';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),TAU=Math.PI*2;
// Two turns of a big straight six at tick-over: twelve slow, heavy thumps, no
// two quite alike, each with the knock of a cold diesel on top of it.
export const IDLE_HZ=27,THUMPS=12;
export function lorrySamples(sampleRate=48000){
 const count=Math.round(sampleRate*THUMPS/IDLE_HZ),data=new Float32Array(count),size=[1,.82,.95,.74,.98,.86,.9,1,.78,.96,.84,.92];let seed=4127,low=0,mid=0;
 for(let i=0;i<count;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=.045*(noise-low);mid+=.3*(noise-mid);
  const at=i/count*THUMPS,n=Math.floor(at),p=at-n,t=p/IDLE_HZ,k=size[n%THUMPS],hit=Math.min(1,p/.03);
  const thump=Math.sin(t*(58+k*6)*TAU)*Math.exp(-p*3.1)+.55*Math.sin(t*117*TAU+.6)*Math.exp(-p*4.4);
  const knock=(Math.sin(t*930*TAU)*.17+Math.sin(t*1490*TAU)*.1+(noise-mid)*.2)*Math.exp(-p*17);
  data[i]=Math.tanh((thump*k+knock*(.7+.5*k)+low*1.5*(.5+.5*Math.exp(-p*3)))*1.25)*(.35+.65*hit);
 }
 const edge=Math.max(4,Math.round(sampleRate*.002));for(let i=0;i<edge;i++){const f=i/edge;data[i]*=f;data[count-1-i]*=f;}return data;
}
// Eight close gears, and never in a hurry: 550 rpm ticking over, 1900 flat out.
const TOPS=[.06,.12,.2,.3,.43,.59,.78,1.01],TOP=60/MPH_PER_UNIT;
export function lorrySoundFrame({active=false,speed=0,throttle=false}={}){
 const v=clamp(Math.abs(speed)/TOP,0,1),gear=TOPS.findIndex(t=>v<=t)+1||8,from=gear===1?0:TOPS[gear-2],to=TOPS[gear-1],along=(v-from)/(to-from);
 const rev=speed<0?clamp(.25+v*4,0,.7):gear===1?along*.92:.46+along*.5,load=throttle?Math.max(.22,rev):rev*.8;
 return {gear,rev,rpm:550+load*1350,rate:1+load*2.45,level:active?(throttle?.26:.17)+load*.04:0,hz:throttle?520+load*1500:330+load*520,whistle:active&&throttle?load*load*.02:0,pitch:1500+load*2300};
}
export function createLorryVoice(ctx,destination){
 const source=ctx.createBufferSource(),samples=lorrySamples(ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);source.buffer=buffer;source.loop=true;
 const filter=ctx.createBiquadFilter(),body=ctx.createBiquadFilter(),gain=ctx.createGain(),turbo=ctx.createOscillator(),turboGain=ctx.createGain();
 filter.type='lowpass';filter.frequency.value=400;filter.Q.value=.6;body.type='peaking';body.frequency.value=95;body.Q.value=.9;body.gain.value=6;gain.gain.value=turboGain.gain.value=0;turbo.type='sine';turbo.frequency.value=1500;
 source.connect(filter);filter.connect(body);body.connect(gain);gain.connect(destination);turbo.connect(turboGain);turboGain.connect(destination);source.start();turbo.start();
 let gear=1,shift=0,rolling=false,pressed=false;
 return {source,filter,gain,turboGain,update(state,time){
  const f=lorrySoundFrame(state);let air=null;
  // A gulp between gears, a sneeze when he lifts off, a sigh when it stops.
  if(state.active){if(f.gear>gear&&state.throttle)shift=time+.26;if(pressed&&!state.throttle&&f.rev>.5)air='airGasp';if(rolling&&Math.abs(state.speed)<5){rolling=false;air='airBrake';}if(Math.abs(state.speed)>45)rolling=true;}
  else rolling=false;gear=f.gear;pressed=!!state.throttle&&state.active;const shifting=state.active&&time<shift;
  glide(source.playbackRate,f.rate*(shifting?.8:1),time,shifting?.09:.2);glide(filter.frequency,shifting?380:f.hz,time,.13);glide(gain.gain,f.level*(shifting?.6:1),time,.05);glide(turbo.frequency,f.pitch,time,.4);glide(turboGain.gain,shifting?0:f.whistle,time,.22);
  return {...f,shifting,air};
 }};
}
