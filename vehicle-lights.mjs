// Bits 0/1 are port/starboard at the nose, 2/3 at the tail.
// Keep failures even when an old dent drops out of the bounded panel history.
export function brokenLamps(x,y,dent){
 if(Math.abs(x)<.67)return 0;
 const centre=Math.abs(y)<.26;
 if(dent<(centre?.65:.44)+Math.max(0,.88-Math.abs(x)))return 0;
 return (centre?3:y<0?1:2)<<(x>0?0:2);
}
export function failures(v){
 // Older saves contain the dents alone.
 return v.brokenLights??v.panels?.reduce((bits,p)=>bits|brokenLamps(p.x,p.y,p.dent),0)??0;
}
export function lens(v,end,side,colour){
 const bit=(side<0?1:2)<<(end>0?0:2);
 return failures(v)&bit?'#343841':colour;
}

// Treat a single motorcycle lamp as one circuit at each end.
export function workingLights(v){
 const bits=failures(v);
 if(v.type==='moto')return {head:bits&3?0:3,tail:bits&12?0:3};
 return {head:3&~bits,tail:3&~(bits>>2)};
}
export function restorePanels(v,s){
 delete v.panels;delete v.brokenLights;
 if(Array.isArray(s?.panels)){
  const list=s.panels.slice(0,12).filter(p=>p&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&
   [p.x,p.y,p.dent,p.wear].every(Number.isFinite)&&p.dent>=0&&p.dent<=1&&p.wear>=0&&p.wear<=1);
  if(list.length)v.panels=list.map(({x,y,dent,wear})=>({x,y,dent,wear}));
 }
 if(Number.isInteger(s?.brokenLights))v.brokenLights=s.brokenLights&15;
}
