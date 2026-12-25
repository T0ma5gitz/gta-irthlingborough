// A one-second, non-looping mechanical sweep. Playback uses the same morph
// age as the renderer, including a resumed partial transformation.
export function aldiTransformWindow(mode){
 if(mode?.active&&mode.age<1)return {phase:'in',offset:Math.max(0,mode.age)};
 if(!mode?.active&&mode?.cooldown>29)return {phase:'out',offset:30-mode.cooldown};
 return null;
}
export function aldiTransformSamples(rate=48000,reverse=false){
 const out=new Float32Array(rate);let phase=0,seed=26,low=0;
 for(let i=0;i<out.length;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;low+=.17*(noise-low);phase+=2*Math.PI*(150+1250*t*t)/rate;const envelope=Math.min(1,t/.012)*Math.min(1,(1-t)/.08),ratchet=Math.max(0,Math.sin(t*2*Math.PI*(18+12*t)));out[i]=(Math.sin(phase)*.34+Math.sin(phase*1.502)*.18+low*.7+noise*.12*ratchet)*envelope*.55;}
 out[0]=out[out.length-1]=0;if(reverse)out.reverse();return out;
}
export function createAldiTransformVoice(ctx,destination){
 const buffers=new Map();let source=null,phase=null;
 const stop=()=>{if(source){try{source.stop();}catch{}source.disconnect();source=null;}};
 return {update(mode,audible=true){const window=audible?aldiTransformWindow(mode):null;if(!window){stop();phase=null;return {phase:null,remaining:0};}const remaining=1-window.offset;if(phase!==window.phase){stop();phase=window.phase;let buffer=buffers.get(phase);if(!buffer){const samples=aldiTransformSamples(ctx.sampleRate,phase==='out');buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);buffers.set(phase,buffer);}source=ctx.createBufferSource();source.buffer=buffer;source.loop=false;const gain=ctx.createGain();gain.gain.value=.3;source.connect(gain);gain.connect(destination);const current=source;source.onended=()=>{current.disconnect();gain.disconnect();if(source===current)source=null;};source.start(ctx.currentTime,window.offset,remaining);source.stop(ctx.currentTime+remaining);}return {phase,remaining};},destroy(){stop();phase=null;}};
}
