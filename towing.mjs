// A trailer follows its hitch: the pin goes wherever the tractor unit takes it
// and the rear axle can only roll along behind. It may scrape round a corner,
// but it never passes through one.
const BACK=25,WHEELBASE=138,CENTRE=85,FOLD=1.22,RADIUS=20,POINTS=[24,58,92,126,158];
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const pin=(cab,a=cab.a)=>({x:cab.x-Math.cos(a)*BACK,y:cab.y-Math.sin(a)*BACK});
const clear=(g,h,a)=>!POINTS.some(d=>g.isBlocked(h.x-Math.cos(a)*d,h.y-Math.sin(a)*d,RADIUS));
function place(t,h,a){t.a=turn(a);t.hx=h.x;t.hy=h.y;t.x=h.x-Math.cos(a)*CENTRE;t.y=h.y-Math.sin(a)*CENTRE;}
export function makeTrailer(cab,{color,text,ink}){
 const t={type:'traffic',model:'trailer',key:'street-trailer',trailer:null,fixed:true,cab,color,text,ink,speed:0,a:cab.a};place(t,pin(cab),cab.a);cab.trailer=t;return t;
}
// Returns true when the trailer has nowhere to go and the lorry must stop.
export function tow(g,cab,force=false){
 const t=cab.trailer,h=pin(cab),dx=h.x-t.hx,dy=h.y-t.hy;if(!dx&&!dy&&Math.abs(turn(t.a-cab.a))<=FOLD)return false;
 const rx=t.hx-Math.cos(t.a)*WHEELBASE,ry=t.hy-Math.sin(t.a)*WHEELBASE;
 // Going backwards the trailer wants to fold up. Let it, but kindly.
 const back=dx*Math.cos(t.a)+dy*Math.sin(t.a)<0,swing=turn(Math.atan2(h.y-ry,h.x-rx)-t.a);
 const ideal=cab.a+clamp(turn(t.a+swing*(back?.55:1)-cab.a),-FOLD,FOLD);
 if(clear(g,h,ideal)||!clear(g,{x:t.hx,y:t.hy},t.a)){place(t,h,ideal);t.scrape=false;return false;}
 for(let k=1;k<=9;k++)for(const s of [1,-1]){const a=ideal+s*k*.0125;if(Math.abs(turn(a-cab.a))<=FOLD+.02&&clear(g,h,a)){place(t,h,a);t.scrape=true;return false;}}
 if(force)place(t,h,ideal);return true;
}
