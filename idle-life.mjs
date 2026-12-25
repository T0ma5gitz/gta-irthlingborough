// A drawing-only idle for anybody standing or sitting still: slow glances and a
// small shift of weight. The actor's own position and heading are never changed.
const seen=new WeakMap();
export function idlePose(p,time){
 // Actors that can walk settle for a moment first. Fixed ones are always at rest.
 let rest=1;
 if('walk' in p||'phase' in p||'speed' in p){
  const s=seen.get(p);
  if(!s){seen.set(p,{x:p.x,y:p.y,a:p.a,since:time});return null;}
  if(Math.hypot(s.x-p.x,s.y-p.y)>.05||Math.abs((s.a||0)-(p.a||0))>.02||time<s.since){s.x=p.x;s.y=p.y;s.a=p.a;s.since=time;return null;}
  rest=Math.min(1,Math.max(0,(time-s.since-.8)/1.2));
  if(!rest)return null;
 }
 const seed=(Math.round(p.x)*12.9898+Math.round(p.y)*78.233)%6.283;
 const glance=Math.tanh(1.9*(Math.sin(time*.61+seed)+.7*Math.sin(time*1.07+seed*2.3)));
 return {a:rest*(.34*glance+.04*Math.sin(time*2.1+seed)),x:rest*.8*Math.sin(time*.9+seed*1.7)};
}
