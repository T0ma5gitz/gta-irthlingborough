import {BIKE} from './bicycle.mjs?v=102';
// A quiet rolling bed, plus a tiny chain/freewheel texture. No engine voice.
import {NATURE} from './borough-layout.mjs?v=71';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const profiles={road:{level:.045,hz:680},dirt:{level:.075,hz:1650},grass:{level:.058,hz:520},wood:{level:.043,hz:780}};
export function bicycleAudioSurface(x,y,surface='road'){const b=NATURE.bridge;return Math.abs(x-b.x)<=b.w/2&&y>=b.y&&y<=b.y+b.h?'wood':surface;}
export function bridgePlankHits(before,after){
 if(!before||!after||Math.hypot(after.x-before.x,after.y-before.y)>80)return [];
 const br=NATURE.bridge,hits=[];
 for(const wheel of [-1,1]){
  const a={x:before.x+Math.cos(before.a)*22*wheel,y:before.y+Math.sin(before.a)*22*wheel},b={x:after.x+Math.cos(after.a)*22*wheel,y:after.y+Math.sin(after.a)*22*wheel},dy=b.y-a.y;
  if(Math.abs(dy)<.001)continue;
  for(let y=br.y;y<=br.y+br.h;y+=30){const phase=(y-a.y)/dy,x=a.x+(b.x-a.x)*phase;if(phase>0&&phase<=1&&Math.abs(x-br.x)<=br.w/2)hits.push({x,y,phase,wheel});}
 }return hits.sort((a,b)=>a.phase-b.phase);
}
export function woodPlankSamples(sampleRate=48000){
 const data=new Float32Array(Math.round(sampleRate*.11));let seed=617;
 for(let i=0;i<data.length;i++){const t=i/sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1,attack=Math.min(1,t/.002);data[i]=attack*Math.min(1,(data.length-1-i)/64)*(Math.sin(t*Math.PI*2*145)*Math.exp(-t*42)*.65+Math.sin(t*Math.PI*2*325)*Math.exp(-t*65)*.22+noise*Math.exp(-t*200)*.14);}
 data[0]=0;data[data.length-1]=0;return data;
}
export function bicycleSoundFrame({active=false,speed=0,surface='road',pedalling=false}={}){
 const p=profiles[surface]||profiles.grass,fraction=clamp((Math.abs(Number.isFinite(speed)?speed:0)-5)/(BIKE.topSpeed-5),0,1),moving=active&&fraction>0;
 return {surface:profiles[surface]?surface:'grass',rolling:moving?p.level*Math.sqrt(fraction):0,chain:moving?(pedalling?.0035:.006)*Math.sqrt(fraction):0,hz:p.hz*(.65+.35*fraction),rate:.5+fraction*1.4};
}
export function bicycleSamples(sampleRate=48000,chain=false){
 const out=new Float32Array(Math.round(sampleRate*2));let seed=4791,low=0;
 for(let i=0;i<out.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/4294967296*2-1;low+=.35*(n-low);
  const t=i/sampleRate,tick=t%.125,click=tick<.012?Math.exp(-tick*420)*Math.sin(tick*2*Math.PI*1700):0;
  const edge=Math.min(1,i/128,(out.length-1-i)/128);
  out[i]=(chain?click*.6:low*(.72+.12*Math.sin(t*2*Math.PI*7)))*edge;
 }
 return out;
}
export function createBicycleVoice(ctx,destination){
 const makeSource=chain=>{const source=ctx.createBufferSource(),samples=bicycleSamples(ctx.sampleRate,chain),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);source.buffer=buffer;source.loop=true;return source;};
 const roll=makeSource(false),chain=makeSource(true),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),chainGain=ctx.createGain();
 filter.type='lowpass';filter.frequency.value=680;gain.gain.value=0;chainGain.gain.value=0;
 roll.connect(filter);filter.connect(gain);gain.connect(destination);chain.connect(chainGain);chainGain.connect(destination);roll.start();chain.start();
 const samples=woodPlankSamples(ctx.sampleRate),plank=ctx.createBuffer(1,samples.length,ctx.sampleRate);plank.copyToChannel(samples,0);let previous=null,plankCount=0,lastTime=0;
 return {roll,chain,filter,gain,chainGain,update(state,time){
  const frame=bicycleSoundFrame(state);gain.gain.setTargetAtTime(frame.rolling,time,.1);chainGain.gain.setTargetAtTime(frame.chain,time,.1);filter.frequency.setTargetAtTime(frame.hz,time,.15);roll.playbackRate.setTargetAtTime(.8+frame.rate*.2,time,.15);chain.playbackRate.setTargetAtTime(frame.rate,time,.12);
  const valid=state.active&&Math.abs(state.speed)>5&&[state.x,state.y,state.a].every(Number.isFinite),hits=valid?bridgePlankHits(previous,state):[];
  for(const hit of hits){const source=ctx.createBufferSource(),v=ctx.createGain();source.buffer=plank;v.gain.value=.07+.07*clamp(Math.abs(state.speed)/340,0,1);source.connect(v);v.connect(destination);source.start(time+.003+hit.phase*Math.min(.05,Math.max(0,time-lastTime)));source.onended=()=>{source.disconnect();v.disconnect();};plankCount++;}
  previous=valid?{x:state.x,y:state.y,a:state.a}:null;lastTime=time;return {...frame,plankCount};
 }};
}
