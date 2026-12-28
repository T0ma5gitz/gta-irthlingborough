export const MISSION_PASSED_SECONDS=6;
export const MISSION_JINGLE_NOTES=[64,67,69,67,72,74,76,72,69,67,64,62,64,67,72,76];
export function missionJingleSamples(rate=48000){
 const seconds=3.6,out=new Float32Array(Math.round(seconds*rate));let seed=503;
 const hz=n=>440*2**((n-69)/12);
 for(let i=0;i<out.length;i++){
  const t=i/rate,step=.2,index=Math.floor(t/step),local=t-index*step,n=MISSION_JINGLE_NOTES[index],beat=t%.4;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;
  const lead=n===undefined?0:(Math.sin(t*hz(n)*Math.PI*2)+.24*Math.sin(t*hz(n)*Math.PI*4)+.12*Math.sin(t*hz(n)*Math.PI*6))*Math.min(1,local/.008)*Math.exp(-local*9);
  const bassNote=[36,43,45,41][Math.min(3,Math.floor(t/.8))],bass=Math.sin(t*hz(bassNote)*Math.PI*2)*Math.exp(-beat*10)*.35;
  const kick=Math.sin(t*Math.PI*2*(48+50*Math.exp(-beat*35)))*Math.exp(-beat*32)*.16;
  const snare=Math.floor(t/.4)%2?noise*Math.exp(-beat*42)*.11:0;
  const finish=t>3.05?(.15*Math.sin(t*hz(60)*Math.PI*2)+.12*Math.sin(t*hz(64)*Math.PI*2)+.1*Math.sin(t*hz(67)*Math.PI*2))*Math.exp(-(t-3.05)*5):0;
  const fade=Math.min(1,t/.006,(seconds-t)/.22);
  out[i]=Math.tanh((lead*.5+bass+kick+snare+finish)*1.45)*.72*Math.max(0,fade);
 }return out;
}

export class MissionPassedFeedback {
 constructor(element){this.element=element;this.remaining=0;}
 show(event){this.remaining=MISSION_PASSED_SECONDS;this.element.querySelector('[data-mission-title]').textContent=event.title;this.element.querySelector('[data-respect-earned]').textContent=event.respect?String(event.respect):'';this.element.querySelector('[data-respect-total]').textContent=event.tally||'Total respect: '+event.totalRespect;this.element.querySelector('p').hidden=!!event.tally;}
 step(dt,visible){if(visible)this.remaining=Math.max(0,this.remaining-Math.max(0,dt));const shown=visible&&this.remaining>0;this.element.hidden=!shown;if(shown){const age=MISSION_PASSED_SECONDS-this.remaining;this.element.style.opacity=String(Math.min(1,age/.25,this.remaining/.85));}return shown;}
 reset(){this.remaining=0;this.element.hidden=true;}
}
