// Every automation call locks its AudioParam. If iPhone audio is rendering at that
// moment the param falls back to a default for a slice, and params on silent voices
// queue calls without limit. So only send a target that really changed.
const sent=new WeakMap();
export function glide(param,value,time,constant){
 if(!param)return false;
 const old=sent.get(param);
 if(old!==undefined&&(old===value||value!==0&&old!==0&&Math.abs(value-old)<Math.abs(old)*.0015))return false;
 sent.set(param,value);param.setTargetAtTime(value,time,constant);return true;
}
