import {bodyShape} from './impact-physics.mjs?v=118';
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const facing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export function withinVehicle(body,x,y,radius=0){
 const dx=x-body.x,dy=y-body.y,c=Math.cos(body.a||0),s=Math.sin(body.a||0),shape=bodyShape(body);
 return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-shape.length/2),
  Math.max(0,Math.abs(dy*c-dx*s)-shape.width/2))<radius;
}
export function stepWalk(actor,points,dt,speed=112){
 let budget=dt*speed;
 while(points.length&&budget>0){
  const target=points[0],d=distance(actor,target);
  if(d<.001){points.shift();continue;}
  const travel=Math.min(d,budget),t=travel/d;
  actor.a=facing(actor,target);
  actor.x+=(target.x-actor.x)*t;actor.y+=(target.y-actor.y)*t;
  actor.walk=(actor.walk||0)+travel/16;
  budget-=travel;if(travel===d)points.shift();
 }
 return points.length===0;
}
