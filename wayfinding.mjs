import {BUILDINGS,parcelFor,roadConflicts,waterConflicts,overlap} from './borough-plan.mjs?v=118';
import {OUTSKIRT_BUILDINGS} from './outskirts-plan.mjs?v=112';
const draft=[
 {id:'farm',label:'FARM',x:2600,y:3450,w:77,angle:0,left:true,junction:{x:2570,y:3070},target:{x:1250,y:3500}},
 {id:'track',label:'RACETRACK',x:5520,y:1630,w:103,angle:-.42,junction:{x:5350,y:1900},target:{x:6970,y:955}},
 {id:'restaurant',label:'RESTAURANT',x:1100,y:5955,w:111,angle:-.87,left:true,junction:{x:1160,y:6070},target:{x:550,y:6800}},
 {id:'high-street',label:'HIGH STREET',x:3160,y:1650,w:74,h:44,lines:['High','Street'],angle:-.05,junction:{x:3350,y:1785},target:{x:4200,y:1740}}
];
export function signBounds(s){const h=s.h||23,dx=Math.abs(Math.cos(s.angle))*(s.w/2+9)+Math.abs(Math.sin(s.angle))*h/2+5,dy=Math.abs(Math.sin(s.angle))*(s.w/2+9)+Math.abs(Math.cos(s.angle))*h/2+5;return {x:s.x-dx,y:s.y-31-dy,w:dx*2,h:dy+41};}
// Resolve only the new props onto clear verges, never moving established roads.
export const WAYFINDING=draft.map(s=>{
 const clear=p=>{const r=signBounds(p);return !roadConflicts(r,3).length&&!waterConflicts(r)&&![...BUILDINGS.map(parcelFor),...OUTSKIRT_BUILDINGS].some(b=>overlap(r,b,12));};
 if(clear(s))return s;
 for(let r=30;r<=330;r+=30)for(let i=0;i<24;i++){const a=i*Math.PI/12,p={...s,x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r};if(clear(p))return p;}
 throw new Error('No clear verge for '+s.id);
});
function distanceSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
export class WoodenSigns {
 constructor(saved=[]){this.states=new Map(WAYFINDING.map(s=>[s.id,{fall:saved.includes(s.id)?1:0,hit:saved.includes(s.id)}]));this.poses=new WeakMap();}
 get progress(){const destroyed=this.snapshot().length,total=WAYFINDING.length;return {destroyed,total,complete:destroyed===total};}
 snapshot(){return [...this.states].filter(([,s])=>s.hit).map(([id])=>id);}
 step(dt,bodies){
  const hits=[];for(const s of this.states.values())if(s.hit)s.fall=Math.min(1,s.fall+dt/.34);
  for(const body of bodies){const prev=this.poses.get(body);this.poses.set(body,{x:body.x,y:body.y});if(!prev||Math.abs(body.speed||0)<24||Math.hypot(body.x-prev.x,body.y-prev.y)>Math.max(90,Math.abs(body.speed)*dt*2+10))continue;
   const radius=['bike','moto'].includes(body.type)?14:29;
   for(const sign of WAYFINDING){const s=this.states.get(sign.id);const points=[{x:sign.x,y:sign.y-12},...Array.from({length:6},(_,i)=>{const d=(i/5-.5)*sign.w;return {x:sign.x+Math.cos(sign.angle)*d,y:sign.y-31+Math.sin(sign.angle)*d};})];if(!s.hit&&points.some(p=>distanceSegment(p,prev,body)<radius+14)){s.hit=true;s.fall=.01;hits.push({id:sign.id,body});}}
  }return hits;
 }
}
export function drawWayfinding(c,simulation,foreground=true){
 for(const sign of WAYFINDING){const state=simulation.states.get(sign.id),flat=state.fall>=1;if(flat===foreground)continue;
  const f=state.fall;c.save();c.translate(sign.x,sign.y);c.rotate(f*.26);c.globalAlpha=flat?.85:1;
  c.fillStyle='#273f3838';c.fillRect(2,-4,6,12);c.fillStyle='#73533b';c.fillRect(-3,-25*(1-f),6,25*(1-f)+3);
  c.translate(0,-31*(1-f)+4*f);c.scale(1,1-f*.52);c.rotate(sign.angle);const w=sign.w,h=sign.h||23,tip=sign.left?-1:1;
  c.fillStyle='#b18a60';c.strokeStyle='#76563e';c.lineWidth=1.5;c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);c.lineTo(w/2+(tip>0?9:0),tip>0?0:h/2);c.lineTo(w/2,h/2);c.lineTo(-w/2,h/2);if(tip<0)c.lineTo(-w/2-9,0);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#805e3c44';c.lineWidth=.7;for(const y of [-h*.3,h*.3]){c.beginPath();c.moveTo(-w/2+3,y);c.bezierCurveTo(-10,y+2,8,y-2,w/2-3,y+1);c.stroke();}
  c.fillStyle='#76543e';c.beginPath();c.ellipse(-w*.32,h*.27,3.5,1.5,.2,0,Math.PI*2);c.fill();c.fillStyle='#fff4dc';c.font='27px "Village Hand", "Noteworthy", "Segoe Print", cursive';c.textAlign='center';c.textBaseline='middle';
  const lines=sign.lines||[sign.label[0]+sign.label.slice(1).toLowerCase()];lines.forEach((label,i)=>c.fillText(label,0,(i-(lines.length-1)/2)*19+2));c.restore();
 }
}
