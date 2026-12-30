// The first time out of the front door in Act 2: the whole town, then him.
export const ARRIVAL=4.6;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},TOWN={x:3650,y:2450};
export function arrivalPose(player,target,w,h,elapsed){
 const wide={x:player.x+(TOWN.x-player.x)*.72,y:player.y+(TOWN.y-player.y)*.72,zoom:Math.min(Math.max(w/2900,h/1900),target.zoom*.7)},k=smooth((elapsed-.45)/(ARRIVAL-.45));
 return {x:wide.x+(target.x-wide.x)*k,y:wide.y+(target.y-wide.y)*k,zoom:wide.zoom*(target.zoom/wide.zoom)**k,lead:0};
}
export const titleOpacity=t=>t==null?0:smooth((t-.3)/.6)*(1-smooth((t-3.6)/.8));
let el=null;
export function paintArrivalTitle(t){
 const o=titleOpacity(t);if(!o){if(el&&!el.hidden)el.hidden=true;return;}
 if(!el){el=document.createElement('div');el.id='arrivalTitle';el.innerHTML='<span>Irthlingborough</span><strong>England</strong>';document.body.append(el);}
 el.hidden=false;el.style.opacity=o.toFixed(3);
}
