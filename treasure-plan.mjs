// Deliberately unmarked props. These positions never enter the navigation graph.
export const SHOVEL={x:920,y:3150};
export const FRESH_RUBBLE={x:606,y:174};
export const SKYLINE_CONTAINER={id:'skyline-vault',x:7006.5,y:5113.5,w:62,h:175,color:'#987c68'};
export const SKYLINE_SPAWN={x:7037.5,y:5350,a:Math.PI/2};
export const REVEAL_SECONDS=6;
export function revealPose(age,end=SKYLINE_SPAWN){const t=Math.max(0,Math.min(1,(age-1.9)/3.1)),ease=t*t*(3-2*t),b=SKYLINE_CONTAINER,y=b.y+b.h/2+(end.y-b.y-b.h/2)*ease,turnStart=b.y+b.h+47,turn=Math.max(0,Math.min(1,(y-turnStart)/Math.max(1,end.y-turnStart))),dx=end.x-(b.x+b.w/2);return {x:b.x+b.w/2+dx*turn,y,a:turn>0&&dx?Math.atan2(end.y-turnStart,dx):Math.PI/2,speed:t>0&&t<1?35:0};}
export const questInventory=stage=>[...(stage>=1?[{id:'silver-shovel',name:'Silver shovel',text:'A sturdy silver shovel.'}]:[]),...(stage>=3?[{id:'strange-key',name:'Strange key',text:'A heavy key with an unusual shape.'}]:[])];
