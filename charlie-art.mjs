// What Charlie's mission needs drawing in the ordinary world.
import {box,dot,line,oval,words,shape,shutter} from './east-kit.mjs?v=124';
import {DOOR,POSTER,POD_DAY,GATES,DRIFT_LINE,PER_GATE,LANE_SHUT} from './charlie-plan.mjs?v=124';
import {drawBeast,drawSheet} from './pod-cars.mjs?v=124';
import {PAD,BOWL} from './pod-plan.mjs?v=124';
import {trafficModels} from './traffic-models.mjs?v=124';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mine=g=>{const q=g.story?.two?.quest;return q?.id==='charlie'?q:null;};
const seen=(a,x,y,w,h,e=40)=>x<a.right+e&&x+w>a.left-e&&y<a.bottom+e&&y+h>a.top-e;
export const beastBody=draw=>(c,p)=>draw(c,{type:'rs3',...p,speed:0,hp:100},true);
function wallPoster(c){const {x,y,w,h}=POSTER;box(c,x+1.5,y+2,w,h,'#0000003a',0);box(c,x,y,w,h,'#f3e8c8',0);box(c,x+1.4,y+1.4,w-2.8,6,'#1f3f8f',0);words(c,'SANTA POD',x+w/2,y+4.8,4,'#fff',w-4);words(c,'WINTER',x+w/2,y+12,5,'#c8322a',w-4);words(c,'SHOWDOWN',x+w/2,y+16.6,4,'#c8322a',w-4);box(c,x+3,y+19.4,w-6,6,'#ffce4a',0);words(c,'£10,000',x+w/2,y+22.8,4.6,'#191c22',w-7);words(c,'TONIGHT',x+w/2,y+28.6,4.4,'#191c22',w-6);}
function bay(c,q,drawCar,time){
 const {x,y,w,h}=DOOR,cx=x+w/2,bottom=y+h;if(!q.stowed)return;
 // Whatever is happening in there happens behind the wall line.
 box(c,x-3,y-3,w+6,h+3,'#2b333b',1);box(c,x,y,w,h,'#12161a',0);const glow=c.createLinearGradient(0,y,0,bottom);glow.addColorStop(0,'#1a2026');glow.addColorStop(1,q.beast?'#8a7f63':'#57606a');c.fillStyle=glow;c.globalAlpha=.8;c.fillRect(x,y,w,h);c.globalAlpha=1;
 for(let i=0;i<4;i++)line(c,x+12+i*25,y+4,x+18+i*25,y+4,'#fff3c9',2);
 const r=q.roll;if(r&&(q.shutter>.02||r.y>bottom+20)){c.save();c.beginPath();c.rect(x+1,y+h*(1-q.shutter),w-2,h+2);c.rect(x-300,bottom,w+600,400);c.clip();if(q.beast)drawBeast(c,r,beastBody(drawCar),{lamps:q.lamps});else drawCar(c,{type:'rs3',...r,speed:0,hp:100},true);c.restore();}
 if(q.shutter<.98){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();shutter(c,x,y-h*q.shutter,w,h,'#526279');box(c,x,y+h*(1-q.shutter)-4,w,4,'#e0b133',0);
  // Light under the door and through the slats.
  if(q.sparks>.05){c.globalCompositeOperation='lighter';c.globalAlpha=clamp(q.sparks)*.8;for(let k=0;k<7;k++)c.fillStyle='#ffdf8e',c.fillRect(x,y+5+k*5,w,1.3);c.globalAlpha=1;}c.restore();}
 if(q.sparks>.05){const k=clamp(q.sparks);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(cx,bottom,2,cx,bottom,96);g.addColorStop(0,`rgba(255,232,170,${.75*k})`);g.addColorStop(.4,`rgba(255,190,90,${.26*k})`);g.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g;c.beginPath();c.rect(cx-110,bottom-4,220,110);c.fill();
  if(!c.still)for(let i=0;i<16;i++){const n=Math.sin(i*91.7+Math.floor(time*24)*13.1)*43758.5%1,u=Math.abs(n),v=Math.abs(n*17%1),f=(time*2.6+u)%1;c.globalAlpha=(1-f)*k;line(c,x+8+u*(w-16)+(v-.5)*46*f,bottom+f*46*v,x+8+u*(w-16)+(v-.5)*56*f,bottom+f*46*v+4,i%3?'#ffcf72':'#fff6d8',1.6);}c.restore();}
}
// Painted straight onto the pad: where to go, and which gate is next.
function course(c,q,time){
 const d=q.drift,n=DRIFT_LINE.length,at=d?.gate??0;c.save();c.lineJoin=c.lineCap='round';
 c.beginPath();DRIFT_LINE.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.strokeStyle='#ffffff2e';c.lineWidth=70;c.stroke();c.setLineDash([22,18]);c.strokeStyle='#ffd257c0';c.lineWidth=5;c.stroke();c.setLineDash([]);
 // Chevrons on the next stretch, running ahead of him.
 for(let k=0;k<9;k++){const i=((at-1)*PER_GATE+k*3+Math.floor((time*9)%3)+n*2)%n,a=DRIFT_LINE[i],b=DRIFT_LINE[(i+1)%n],t=Math.atan2(b.y-a.y,b.x-a.x);c.save();c.translate(a.x,a.y);c.rotate(t);c.globalAlpha=.85-k*.07;c.strokeStyle='#fff4d2';c.lineWidth=6;c.beginPath();c.moveTo(-9,-17);c.lineTo(8,0);c.lineTo(-9,17);c.stroke();c.restore();}
 const s=GATES[0];c.save();c.translate(s.x,4200);for(let i=0;i<12;i++)for(let j=0;j<2;j++)box(c,-72+i*12,j*12-12,12,12,(i+j)%2?'#17191d':'#f3f1ec',0);c.restore();
 GATES.forEach((p,i)=>{const next=i===at&&!d?.done,k=next?1+Math.sin(time*5)*.05:1;c.globalAlpha=next?1:.3;const i0=i*PER_GATE,a=DRIFT_LINE[(i0+n-1)%n],b=DRIFT_LINE[(i0+1)%n],t=Math.atan2(b.y-a.y,b.x-a.x)+PI/2;for(const z of [-1,1]){const x=p.x+Math.cos(t)*z*58*k,y=p.y+Math.sin(t)*z*58*k;dot(c,x+2,y+3,9,'#00000040');dot(c,x,y,9,next?'#ff8fab':'#d9dde0');dot(c,x,y,5.4,next?'#fff':'#8b979f');}if(next){c.strokeStyle='#ff8fab';c.lineWidth=4;c.setLineDash([8,9]);c.beginPath();c.moveTo(p.x-Math.cos(t)*50,p.y-Math.sin(t)*50);c.lineTo(p.x+Math.cos(t)*50,p.y+Math.sin(t)*50);c.stroke();c.setLineDash([]);}});
 c.globalAlpha=1;const b=LANE_SHUT;for(let i=0;i<7;i++){const x=b.x-b.w/2+8+i*16.6;dot(c,x+2,b.y+4,10,'#00000036');dot(c,x,b.y,9.4,'#24282d');dot(c,x,b.y,4.8,i%2?'#e8e4d8':'#c93a2e');}c.restore();
}
export function drawCharlieGround(c,g,a,time){
 const two=g.story?.two;if(!two||g.interior)return;const q=mine(g),done=two.state.passed.includes(POD_DAY);
 if(two.switching||q)if(!done&&seen(a,POSTER.x,POSTER.y,40,40))wallPoster(c);
 if(q&&(q.phase==='drift'||q.phase==='driftcard'||q.phase==='driftdone')&&seen(a,PAD.x,PAD.y,PAD.w,PAD.h))course(c,q,time);
}
export function drawCharlieActors(c,g,person,drawCar,time=0){
 const q=mine(g);if(!q||g.interior)return;if(q.his&&!q.derby&&q.phase!=='driftcard'&&q.phase!=='drift')drawCar(c,q.his);
 bay(c,q,drawCar,time);
 for(const p of q.actors)if(p.visible!==false){const y=p.y;if(p.shrug){p.y-=p.shrug*2;}person(c,p,p.color,1.1,p.trim);if(p.shrug)for(const s of [-1,1])line(c,p.x+s*8,p.y-2,p.x+s*(12+p.shrug*4),p.y-4-p.shrug*7,'#e5b794',4);p.y=y;}
 for(const p of q.puffs){c.globalAlpha=Math.min(1,p.life*1.5)*.42;dot(c,p.x,p.y,p.r,'#e9edef');c.globalAlpha*=.6;dot(c,p.x+p.r*.3,p.y-p.r*.2,p.r*1.2,'#d3dadd');}c.globalAlpha=1;
}
// Over everything, once the light is done: how much is left of each of them.
export function drawCharlieOver(c,g){
 const q=mine(g),d=q?.derby;if(!d||q.phase!=='derby'||g.destroyed)return;
 for(const v of d.rivals){if(v.hp<=0||v.x===undefined)continue;const x=v.x,y=v.y-34,k=v.hp/100,w=v.podfather?46:34;box(c,x-w/2-2,y-2,w+4,8,'#14181cd9',3);box(c,x-w/2,y,Math.max(2,w*k),4,k>.55?'#7fe08a':k>.28?'#ffd257':'#ff6a55',2);if(v.podfather){words(c,'THE PODFATHER',x,y-8,8,'#fff',90);}}
}
export function charlieLights(n,g){const q=mine(g);if(!q||!n)return;if(q.lamps>.02&&q.roll){const r=q.roll;for(const d of [60,150,240])n.point(r.x+Math.cos(r.a)*d,r.y+Math.sin(r.a)*d,90+d*.5,'#fff3cf',q.lamps*.9);}if(q.sparks>.05)n.point(DOOR.x+DOOR.w/2,DOOR.y+DOOR.h+12,130,'#ffd27a',Math.min(1,q.sparks)*.8);if(q.stowed)n.point(DOOR.x+DOOR.w/2,DOOR.y+DOOR.h+40,170,'#ffe2ae',.6);}
export {drawSheet,BOWL,trafficModels,oval,shape};
