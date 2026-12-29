// Isaaczilla's high scores. Three letters each, like it used to be. They live on
// the device rather than in the story, so starting again does not lose them.
const KEY='ward-irth-isaaczilla-v1',KEEP=8;let held=null;
const letters=n=>String(n||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
function clean(raw){
 const scores=(Array.isArray(raw?.scores)?raw.scores:[]).map(r=>({n:letters(r?.n),s:Math.floor(Number(r?.s))})).filter(r=>r.n.length===3&&r.s>0&&r.s<1e8).sort((a,b)=>b.s-a.s).slice(0,KEEP);
 return {scores,last:letters(raw?.last).length===3?letters(raw.last):'AAA'};
}
export function board(){if(held)return held;try{held=clean(JSON.parse(localStorage.getItem(KEY)));}catch{held=clean(null);}return held;}
export const topScore=()=>board().scores[0]||null;
export const makesIt=s=>s>0&&(board().scores.length<KEEP||s>board().scores.at(-1).s);
// Where it came, counting from nought.
export function enter(n,s){const b=board(),row={n:letters(n).padEnd(3,'A'),s:Math.floor(s)},i=b.scores.findIndex(r=>r.s<row.s),at=i<0?b.scores.length:i;b.scores.splice(at,0,row);b.scores.length=Math.min(KEEP,b.scores.length);b.last=row.n;try{localStorage.setItem(KEY,JSON.stringify(b));}catch{}return at;}
export const PLACES=KEEP;
// How long Steve needs, in minutes, and how he is getting on: 0 is a disaster, 1 is finished.
export const DAY=1440,mended=wreck=>wreck?Math.max(0,Math.min(1,1-wreck.left/DAY)):1;
