// Remove the into-wall component, retaining the free tangent. Friction applies
// once on a new contact, not exponentially on every frame beside the same wall.
export function staticImpact(speed,angle,normal,{continuing=false,wet=0}={}){
 const length=Math.hypot(normal?.x||0,normal?.y||0);if(!length)return {speed:0,angle,normal:null};
 const n={x:normal.x/length,y:normal.y/length},vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed,into=Math.min(0,vx*n.x+vy*n.y),x=vx-n.x*into,y=vy-n.y*into,pace=Math.hypot(x,y)*(continuing?1:.94+.032*wet);
 return {speed:pace<3?0:Math.sign(speed)*pace,angle:pace>0?Math.atan2(y,x)-(speed<0?Math.PI:0):angle,normal:n};
}
export function slideHeading(angle,normal){const x=Math.cos(angle),y=Math.sin(angle),into=x*normal.x+y*normal.y;if(into>=-.01)return null;const tx=x-normal.x*into,ty=y-normal.y*into;return Math.hypot(tx,ty)>.01?Math.atan2(ty,tx):null;}
