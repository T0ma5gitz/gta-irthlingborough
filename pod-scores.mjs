// Santa Pod's record books: one for each event, three letters a time. They live on
// the device rather than in the story, and nobody is in them until somebody earns it.
const KEY='ward-irth-pod-v1',KEEP=8;let held=null;
export const EVENTS=['drag','drift','derby'];
export const CARS=['bicycle','rs3','clio','panda','motocross','kart','f1','skyline','beast','podmobile'];
const letters=n=>String(n||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
// Points go up. Seconds go down.
const better=(event,a,b)=>event==='drift'?a>b:a<b;
const tidy=(event,v)=>event==='drift'?Math.floor(v):Math.round(v*1000)/1000;
const good=(event,v)=>Number.isFinite(v)&&v>0&&v<(event==='drift'?1e7:3600);
const row=(event,r)=>{const n=letters(r?.n),v=tidy(event,Number(r?.v));return n.length===3&&good(event,v)&&CARS.includes(r?.car)?{n,v,car:r.car}:null;};
function clean(raw){
 const out={last:letters(raw?.last).length===3?letters(raw.last):'AAA',told:!!raw?.told};
 for(const e of EVENTS){const b=raw?.[e],top=(Array.isArray(b?.top)?b.top:[]).map(r=>row(e,r)).filter(Boolean).sort((a,c)=>better(e,a.v,c.v)?-1:1).slice(0,KEEP),cars={};for(const id of CARS){const r=row(e,{...b?.cars?.[id],car:id});if(r)cars[id]=r;}out[e]={top,cars};}
 return out;
}
export function book(){if(held)return held;try{held=clean(JSON.parse(localStorage.getItem(KEY)));}catch{held=clean(null);}return held;}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(held));}catch{}};
export const topOf=event=>book()[event].top[0]||null;
export const bestIn=(event,car)=>book()[event].cars[car]||null;
export const isTop=(event,v)=>good(event,v)&&(!topOf(event)||better(event,tidy(event,v),topOf(event).v));
export const isBest=(event,v,car)=>good(event,v)&&(!bestIn(event,car)||better(event,tidy(event,v),bestIn(event,car).v));
// Worth writing down if it is one of the best eight, or the best anybody has managed in that.
export const makesIt=(event,v,car)=>{if(!good(event,v))return false;const t=book()[event].top;return t.length<KEEP||better(event,tidy(event,v),t.at(-1).v)||isBest(event,v,car);};
// Where it came, counting from nought. Minus one: only the best of its kind.
export function enter(event,n,v,car){
 const b=book(),r={n:letters(n).padEnd(3,'A'),v:tidy(event,v),car},t=b[event].top,i=t.findIndex(o=>better(event,r.v,o.v));let at=i<0?t.length:i;
 if(isBest(event,v,car))b[event].cars[car]=r;if(at<KEEP){t.splice(at,0,r);t.length=Math.min(KEEP,t.length);}else at=-1;b.last=r.n;keep();return at;
}
// The bicycle needs explaining. Once.
export const told=()=>{const b=book(),was=b.told;if(!was){b.told=true;keep();}return was;};
export const show=(event,v)=>event==='drift'?Math.floor(v).toLocaleString('en-GB'):event==='drag'?v.toFixed(3)+' s':(v>=60?Math.floor(v/60)+':'+(v%60).toFixed(1).padStart(4,'0'):v.toFixed(1)+' s');
export const PLACES=KEEP;
