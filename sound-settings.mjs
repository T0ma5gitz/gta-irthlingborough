// Independent output buses preserve every source's playback position, including
// the continuous credits-to-home piano. Settings live outside game progress.
export const SOUND_STORE='ward-sound-v1';
const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:1));
export class SoundSettings {
 constructor(storage){
  if(!storage)try{storage=globalThis.localStorage;}catch{}
  this.storage=storage;this.values={music:1,sfx:1};
  try{const saved=JSON.parse(storage?.getItem(SOUND_STORE));for(const key of ['music','sfx'])if(Number.isFinite(saved?.[key]))this.values[key]=clamp(saved[key]);}catch{}
 }
 connect(ctx,master){
  this.ctx=ctx;this.buses={music:ctx.createGain(),sfx:ctx.createGain()};
  for(const key of ['music','sfx']){this.buses[key].gain.value=this.values[key];this.buses[key].connect(master);}
  return this.buses;
 }
 set(key,value){
  if(!Object.hasOwn(this.values,key))return;
  this.values[key]=clamp(value);const gain=this.buses?.[key]?.gain;
  if(gain){gain.cancelScheduledValues(this.ctx.currentTime);gain.setTargetAtTime(this.values[key],this.ctx.currentTime,.015);}
  try{this.storage?.setItem(SOUND_STORE,JSON.stringify(this.values));}catch{}
 }
}
