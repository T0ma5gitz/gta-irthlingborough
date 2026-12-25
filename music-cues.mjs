// Original short cues: a driving minor riff and two bright sporting answers.
export const MUSIC_CUES={
 revealJingle:{seconds:3.5,step:.19,notes:[40,47,52,55,54,52,59,57,52,64,62,59,64,67,66,64]},
 goalJingle:{seconds:1.8,step:.16,notes:[60,64,67,72,67,72,76,79]},
 basketJingle:{seconds:1.45,step:.14,notes:[62,69,74,78,76,81]}
};
export function musicSamples(kind,rate=48000){const cue=MUSIC_CUES[kind],out=new Float32Array(Math.ceil(cue.seconds*rate));let seed=917;for(let i=0;i<out.length;i++){const t=i/rate,index=Math.floor(t/cue.step),local=t-index*cue.step,midi=cue.notes[index],f=440*2**((midi-69)/12),env=Math.min(1,local/.008)*Math.exp(-local*10),bass=440*2**(((kind==='revealJingle'?40:48)-69)/12),pulse=(t%(cue.step*2));seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;out[i]=(midi===undefined?0:(Math.sin(t*f*Math.PI*2)+.25*Math.sin(t*f*Math.PI*4))*env*.32)+Math.sin(t*bass*Math.PI*2)*Math.exp(-pulse*12)*.23+(kind==='revealJingle'?noise*Math.exp(-(t%cue.step)*80)*.11:0);}const fade=Math.min(rate*.08,out.length);for(let i=0;i<fade;i++)out[out.length-1-i]*=i/fade;return out;}
