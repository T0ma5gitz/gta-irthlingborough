const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function clioFrame({active=false,note={},aldi=false,throttle=false}={}){
 const rev=clamp(note.rev||0,0,1.5);
 return {frequency:note.frequency||48,filter:620+rev*(aldi?2050:850),level:active&&aldi?(note.gain||0)*(throttle?1:.8):0,rasp:active&&aldi?(.1+.16*rev)*(throttle?1:.4):0};
}
export function clioDriveCurve(size=1024){return Float32Array.from({length:size},(_,i)=>{const x=i/(size-1)*2-1;return Math.tanh(x*2.6)/Math.tanh(2.6);});}
export function clioRaspSamples(rate=48000){let seed=1600,low=0;return Float32Array.from({length:rate},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/4294967296*2-1;low+=.14*(n-low);return (n-low)*.22+low*.42;});}
export function clioShiftSamples(rate=48000){let seed=5;return Float32Array.from({length:Math.ceil(rate*.075)},(_,i)=>{const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;return ((seed/4294967296*2-1)*.12+Math.sin(t*1900)*.08)*Math.sin(Math.PI*t/.075)*Math.exp(-t*48);});}
export function createClioVoice(ctx,destination){
 const body=ctx.createOscillator(),harmonic=ctx.createOscillator(),harmonicGain=ctx.createGain(),filter=ctx.createBiquadFilter(),drive=ctx.createWaveShaper(),gain=ctx.createGain(),rasp=ctx.createBufferSource(),raspFilter=ctx.createBiquadFilter(),raspGain=ctx.createGain();
 // A peaky four-cylinder hatchback voice, distinct from Gertrude's five-pot.
 body.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.22,.72,.18,.4,.12,.22,.07])));harmonic.type='triangle';harmonicGain.gain.value=.17;filter.type='lowpass';filter.Q.value=.8;gain.gain.value=0;drive.curve=clioDriveCurve();drive.oversample='2x';raspFilter.type='bandpass';raspFilter.Q.value=.7;raspGain.gain.value=0;
 const samples=clioRaspSamples(ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);rasp.buffer=buffer;rasp.loop=true;
 const shiftPCM=clioShiftSamples(ctx.sampleRate),shiftBuffer=ctx.createBuffer(1,shiftPCM.length,ctx.sampleRate);shiftBuffer.copyToChannel(shiftPCM,0);
 body.connect(filter);harmonic.connect(harmonicGain);harmonicGain.connect(filter);rasp.connect(raspFilter);raspFilter.connect(raspGain);raspGain.connect(filter);filter.connect(drive);drive.connect(gain);gain.connect(destination);body.start();harmonic.start();rasp.start();
 let held=false;return {shifts:0,lifts:0,update(state,time){const f=clioFrame(state),rev=clamp(state.note?.rev||0,0,1.5);body.frequency.setTargetAtTime(f.frequency,time,state.note?.shifting ? .025 : .055);harmonic.frequency.setTargetAtTime(f.frequency*2.002,time,.06);filter.frequency.setTargetAtTime(f.filter,time,.06);raspFilter.frequency.setTargetAtTime(450+rev*1200,time,.07);raspGain.gain.setTargetAtTime(f.rasp,time,.04);rasp.playbackRate.setTargetAtTime(.7+rev*.6,time,.07);gain.gain.setTargetAtTime(f.level,time,.025);
  const playing=state.active&&state.aldi,shift=playing&&state.note?.gearChanged&&Math.abs(state.speed||0)>24,lift=playing&&held&&!state.throttle&&!state.braking&&Math.abs(state.speed||0)>45;if(shift||lift){const source=ctx.createBufferSource(),v=ctx.createGain();source.buffer=shiftBuffer;source.playbackRate.value=shift?(state.note.upshift?1:.8):.62;v.gain.value=shift ? .09 : .045;source.connect(v);v.connect(destination);source.start(time);source.onended=()=>{source.disconnect();v.disconnect();};if(shift)this.shifts++;if(lift)this.lifts++;}held=playing&&state.throttle;return {...f,shifts:this.shifts,lifts:this.lifts};}};
}
