// A trailer follows its hitch: the pin goes wherever the tractor unit takes it
// and the rear axle can only roll along behind. It may scrape round a corner,
// but it never passes through one.
const LORRY={back:25,wheelbase:138,centre:85,fold:1.22,radius:20,points:[24,58,92,126,158]};
// Shorter, lighter, and never meant to be pulled by a hatchback.
export const SLEIGH_BAR={wheelbase:98,centre:88,fold:1.02,radius:20,points:[48,74,100,128]};
const geo=t=>t?.geo||LORRY;
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const pin=(cab,a=cab.a)=>{const t=cab.trailer,b=geo(t).back;return {x:cab.x-Math.cos(a)*b+(t?.slack?.x||0),y:cab.y-Math.sin(a)*b+(t?.slack?.y||0)};};
const clear=(g,t,h,a,more=0)=>!geo(t).points.some(d=>g.isBlocked(h.x-Math.cos(a)*d,h.y-Math.sin(a)*d,geo(t).radius-(t.squeeze||0)+more));
// Wedged between a wall and his own car, a sleigh breathes in until it is free.
const ease=(g,t)=>{if(t.squeeze&&clear(g,t,{x:t.hx,y:t.hy},t.a,.8))t.squeeze=Math.max(0,t.squeeze-.8);return false;};
function place(t,h,a){const k=geo(t).centre;t.a=turn(a);t.hx=h.x;t.hy=h.y;t.x=h.x-Math.cos(a)*k;t.y=h.y-Math.sin(a)*k;}
export function makeTrailer(cab,{color,text,ink}){
 const t={type:'traffic',model:'trailer',key:'street-trailer',trailer:null,fixed:true,cab,color,text,ink,speed:0,a:cab.a};place(t,pin(cab),cab.a);cab.trailer=t;return t;
}
// Returns true when the trailer has nowhere to go and the lorry must stop.
export function tow(g,cab,force=false){
 const t=cab.trailer,{wheelbase:W,fold:F}=geo(t),h=pin(cab),dx=h.x-t.hx,dy=h.y-t.hy;if(!dx&&!dy&&Math.abs(turn(t.a-cab.a))<=F)return false;
 // The car has been whisked off somewhere. A sleigh stays where it was.
 if(t.geo&&Math.hypot(dx,dy)>90){t.lost=true;return false;}
 const rx=t.hx-Math.cos(t.a)*W,ry=t.hy-Math.sin(t.a)*W;
 // Going backwards the trailer wants to fold up. Let it, but kindly.
 const back=dx*Math.cos(t.a)+dy*Math.sin(t.a)<0,swing=turn(Math.atan2(h.y-ry,h.x-rx)-t.a);
 const ideal=cab.a+clamp(turn(t.a+swing*(back?.55:1)-cab.a),-F,F);
 if(clear(g,t,h,ideal)||!clear(g,t,{x:t.hx,y:t.hy},t.a)){place(t,h,ideal);t.scrape=false;return ease(g,t);}
 for(let k=1;k<=9;k++)for(const s of [1,-1]){const a=ideal+s*k*.0125;if(Math.abs(turn(a-cab.a))<=F+.02&&clear(g,t,h,a)){place(t,h,a);t.scrape=true;return ease(g,t);}}
 if(t.geo)t.squeeze=Math.min(17,(t.squeeze||0)+.3);if(force)place(t,h,ideal);return true;
}
