// Every automation call locks its AudioParam. If iPhone audio is rendering at that
// moment the param falls back to a default for a slice, and params on silent voices
// queue calls without limit. So only send a target that really changed.
const sent=new WeakMap();
// A finished sound has to be unplugged by hand, or its parts stay in the mix for good.
export function tidy(source,...parts){source.onended=()=>{source.disconnect();for(const p of parts)p.disconnect();};return source;}
// A voice that idles silently all game (every engine, the siren, the rotor) still has
// to be rendered while it is plugged in. Its door opens when it is wanted and shuts a
// couple of seconds after, once it has faded.
export class VoiceDoor{
 constructor(ctx,to){this.to=to;this.bus=ctx.createGain();this.open=false;this.since=0;}
 want(yes,time){
  if(yes){this.since=time;if(!this.open){this.open=true;this.bus.connect(this.to);}}
  else if(this.open&&time-this.since>2.5){this.open=false;this.bus.disconnect();}
 }
}
export function glide(param,value,time,constant){
 if(!param)return false;
 const old=sent.get(param);
 if(old!==undefined&&(old===value||value!==0&&old!==0&&Math.abs(value-old)<Math.abs(old)*.0015))return false;
 sent.set(param,value);param.setTargetAtTime(value,time,constant);return true;
}
