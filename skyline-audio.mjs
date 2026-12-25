import {SKYLINE_BOOST} from './panda-boost.mjs?v=71';
import {ENGINE_VOICES,MPH_PER_UNIT} from './engine.mjs?v=96';
const MAX_REV=SKYLINE_BOOST.topMPH/(ENGINE_VOICES.skyline.topSpeed*MPH_PER_UNIT);
// A reusable six-cylinder voice with a lower exhaust body and turbine layer.
export class SkylineCues {
 constructor(){this.held=false;this.armed=false;this.shifts=0;this.flutters=0;}
 step({active=false,throttle=false,speed=0,gearChanged=false,upshift=false}={}){if(!active){this.held=false;this.armed=false;return {shift:false,flutter:false};}const moving=Math.abs(speed)>24,shift=!!gearChanged&&moving;if(shift)this.shifts++;if(throttle&&moving)this.armed=true;const flutter=this.held&&!throttle&&this.armed&&moving;if(flutter){this.flutters++;this.armed=false;}this.held=throttle;return {shift,blowoff:shift&&upshift,flutter};}
}
export function skylineFrame({active=false,speed=0,rev=0,throttle=false}={}){return {frequency:31+Math.max(0,Math.min(MAX_REV,rev))*105,whine:280+Math.max(0,Math.min(MAX_REV,rev))*920,level:active?.065+Math.min(Math.abs(speed)/450,1)*.12*(throttle?1:.65):0};}
// Strong six-cylinder harmonics pass through a mild exhaust saturation stage.
// Filtered mechanical rasp is separate from the existing turbo-flutter effect.
export function skylineDriveCurve(size=1024){return Float32Array.from({length:size},(_,i)=>{const x=i/(size-1)*2-1;return Math.tanh(x*3.4)/Math.tanh(3.4);});}
export function skylineRaspSamples(rate=48000){let seed=9341,low=0,body=0;const data=new Float32Array(rate);for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/4294967296*2-1;low+=.018*(n-low);body+=.21*(n-body);data[i]=(body*.78+low*2.4+(n-body)*.11)*.72;}return data;}
export function createSkylineVoice(ctx,destination){
 const body=ctx.createOscillator(),growl=ctx.createOscillator(),turbine=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),growlGain=ctx.createGain(),whineGain=ctx.createGain(),drive=ctx.createWaveShaper(),rasp=ctx.createBufferSource(),raspFilter=ctx.createBiquadFilter(),raspGain=ctx.createGain();
 const imag=new Float32Array([0,1,.68,.91,.39,.67,.73,.32,.46,.28,.37,.22,.24,.13,.19,.1,.14,.08,.1,.05,.08,.04,.06]);body.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(imag.length),imag));growl.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0,0,0,0,0]),new Float32Array([0,1,.2,.38,.12])));turbine.type='sine';filter.type='lowpass';filter.frequency.value=1800;filter.Q.value=.6;growlGain.gain.value=.57;whineGain.gain.value=.009;gain.gain.value=0;drive.curve=skylineDriveCurve();drive.oversample='2x';
 const samples=skylineRaspSamples(ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);rasp.buffer=buffer;rasp.loop=true;raspFilter.type='bandpass';raspFilter.frequency.value=520;raspFilter.Q.value=.8;raspGain.gain.value=0;
 body.connect(filter);growl.connect(growlGain);growlGain.connect(filter);turbine.connect(whineGain);whineGain.connect(filter);rasp.connect(raspFilter);raspFilter.connect(raspGain);raspGain.connect(filter);filter.connect(drive);drive.connect(gain);gain.connect(destination);for(const node of [body,growl,turbine,rasp])node.start();
 return {gain,body,growl,turbine,drive,rasp,raspGain,filter,update(state,time){const f=skylineFrame(state),rev=Math.max(0,Math.min(MAX_REV,state.rev||0));body.frequency.setTargetAtTime(f.frequency,time,.045);growl.frequency.setTargetAtTime(f.frequency*.502,time,.07);turbine.frequency.setTargetAtTime(f.whine,time,.065);filter.frequency.setTargetAtTime(780+rev*1600*(state.throttle?1:.72),time,.055);raspFilter.frequency.setTargetAtTime(240+rev*720,time,.065);raspGain.gain.setTargetAtTime(state.active?(.18+rev*.21)*(state.throttle?1:.55):0,time,.04);rasp.playbackRate.setTargetAtTime(.65+rev*.8,time,.06);gain.gain.setTargetAtTime(f.level,time,.035);return f;}};
}
