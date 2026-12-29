import {bodyShape} from './impact-physics.mjs?v=135';
import {VEHICLES} from './vehicles.mjs?v=135';

import {BUILDINGS} from './borough-plan.mjs?v=135';
import {REPAIR_BAY} from './borough-layout.mjs?v=135';
import {box,dot,line} from './effect-draw.mjs?v=95';
import {drawAmbientSpeech} from './speech.mjs?v=135';
const building=BUILDINGS.find(b=>b.id==='garage');
const garage={building,y:building.y+building.h+12};
const lines=['Did you hit a deer?','Look what the law chased in','Back so soon?','That’ll buff out','Jeez…'];
export function ease(t){
 t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);
}
export const work=t=>ease((t-1)/3);

// The transporter occupies the east of the bay. Use the west and centre shutters.
const doors=()=>[[13,98,38],[137,98,38]];
export function repairState(g,saved){
 const car=g.actor,id=g.rideId;
 const line=lines.includes(saved?.line)?saved.line:lines[Math.floor(Math.random()*lines.length)];
 const duration=5,elapsed=Number.isFinite(saved?.elapsed)?Math.min(5,Math.max(0,saved.elapsed*(saved.duration===1.8?5/1.8:1))):0;
 const startHP=Math.max(0,Math.min(100,Number.isFinite(saved?.startHP)?saved.startHP:car.hp??100));
 const damaged=g.story?.fifth&&car===g.rs3&&g.story.sting.boss.disabled&&!g.story.sting.state.repaired;
 return {id,line,duration,elapsed,startHP,visualHP:damaged?Math.min(startHP,24):startHP};
}
// Route the far pair around the ends of the parked vehicle. The same paths
// run in reverse on departure, so the crew always returns to its own doors.
export function mechanics(garage,car,t){
 const {length,width}=bodyShape(car),axle=VEHICLES[car.type]?.axle??length*.3;
 const ca=Math.cos(car.a),sa=Math.sin(car.a),side=width/2+16;
 const crew=[];
 for(const end of [-1,1])for(const sign of [-1,1]){
  const dx=end*axle*ca-sign*side*sa,dy=end*axle*sa+sign*side*ca;
  crew.push({x:car.x+dx,y:car.y+dy,a:car.a-sign*Math.PI/2,skin:sign>0?'#d6a47e':'#edc295'});
 }
 crew.sort((a,b)=>a.x-b.x||a.y-b.y);
 const targets=crew.map(p=>p.y);
 // The pair on the left is sorted by x. Keep the northern worker speaking throughout the run.
 crew[targets[0]<=targets[1]?0:1].speaker=true;
 const bays=doors(garage),tween=Math.min(t,5-t),working=t>=1&&t<4;
 const north=car.y-(Math.abs(sa)*length+Math.abs(ca)*width)/2-16;
 const edge=(Math.abs(ca)*length+Math.abs(sa)*width)/2+16;
 for(let i=0;i<4;i++){
  const p=crew[i],left=i<2,far=p.y>targets[i^1];
  const dir=left?-1:1,[x,w]=bays[left?0:1],start=garage.building.x+x+w/2+dir*(far?17:-17);
  const u=Math.max(0,Math.min(1,(tween-.21)/.79)),outer=car.x+dir*(edge+13);
  const inner=car.x+dir*Math.max(14,Math.min(edge-18,dir*(p.x-car.x)));
  const route=[{x:start,y:garage.y-25},{x:start,y:garage.y+3},
   {x:far?outer:inner,y:north},{x:far?outer:p.x,y:far?p.y:north+(p.y-north)*.6},p];
  const times=[0,.17,.51,.8,1],j=u<.17?0:u<.51?1:u<.8?2:3;
  const a=route[j],b=route[j+1],f=(u-times[j])/(times[j+1]-times[j]);
  const phase=(t-1)*21+i*2.3,shift=working?Math.sin((t-1)*Math.PI/3)*Math.sin(phase)*1.7:0;
  if(u<1&&(a.x!==b.x||a.y!==b.y))p.a=Math.atan2(b.y-a.y,b.x-a.x)+(t>4?Math.PI:0);
  p.x=a.x+(b.x-a.x)*f+Math.cos(p.a)*shift;
  p.y=a.y+(b.y-a.y)*f+Math.sin(p.a)*shift;
  if(p.y>REPAIR_BAY.y-3)p.x=Math.min(p.x,REPAIR_BAY.x+REPAIR_BAY.w-70);
  p.walk=u<1?u*25:0;p.working=working?'mechanic':null;p.workPhase=phase;
 }
 return crew;
}
const cues=[[1,'wheelGun'],[1.38,'panelTap'],[1.66,'wheelGun'],[2.08,'panelTap'],[2.39,'wheelGun'],[2.82,'panelTap'],[3.13,'wheelGun'],[3.55,'panelTap'],[4.48,'shutter']];
export function advanceRepair(g,dt){
 const r=g.repair,prev=r.elapsed;
 r.elapsed=Math.min(5,prev+dt);if(Math.abs(r.elapsed-1)<1e-7)r.elapsed=1;
 const car=g[r.id],t=r.elapsed;
 car.hp=r.startHP+(100-r.startHP)*work(t);
 for(const [i,[at,kind]] of cues.entries()){
  if(prev>=at||t<at)continue;
  // A delayed frame must not carry a tool sound into the next cue or phase.
  const until=Math.min(cues[i+1]?.[0]??5,at<4?4:5);
  if(t<until)g.emit('workshopSound',{kind,options:{maxDuration:until-t}});
 }
 return t>=5-1e-7;
}


export function repairCamera(g,w,h,normal){
 if(!g.repair)return normal;
 const t=g.repair.elapsed,k=ease(Math.min(t,5-t)/.75);
 const zoom=Math.min(1.85,w/400,h/370);
 return {x:normal.x+(g.actor.x-normal.x)*k,y:normal.y+(g.actor.y-40-normal.y)*k,zoom:normal.zoom+(zoom-normal.zoom)*k,lead:0};
}
export function repairPose(body,r,still=false){
 if(!r)return body;
 const t=r.elapsed;
 body.repairHP=r.visualHP;body.repairFade=work(t);
 if(body.repairFade>.68){body.brokenLights=0;delete body.windowSide;}
 if(!still&&t>1&&t<4){
  const strength=Math.min(1,(t-1)*6,(4-t)*6);
  body.y+=strength*(1.25*Math.sin(31*t)+.72*Math.sin(53*t));
  body.a+=strength*.017*Math.sin(23*t);
 }
 return body;
}
export function drawRepairs(c,g,person,still=false){
 if(!g.repair)return;
 const enqueue=(_,paint)=>paint();
 const r=g.repair,t=r.elapsed,phase=Math.min(t,5-t);
 const lift=ease(phase/.48),base=garage.y-12;
 enqueue(base+.1,()=>{
  c.save();c.globalAlpha=ease(phase/.12);
  for(const [x,w,h] of doors(garage)){
   const left=garage.building.x+x,top=base-h,bottom=base-lift*h;
   box(c,left,top,w,h,'#252831');
   box(c,left,top+3,w,3,'#ffe4a0');
   box(c,left+3,top+12,w-6,h-12,'#3c3c42');
   for(const dx of [6,w-23]){
    box(c,left+dx,base-15,17,15,'#97483c');
    for(let i=1;i<=3;i++)box(c,left+dx+3,base-i*4,10,1,'#d89875');
   }
   c.save();c.beginPath();c.rect(left,top,w,h);c.clip();
   box(c,left,bottom-h,w,h,'#526279');
   for(let y=bottom-7;y>top;y-=7)box(c,left+2,y,w-4,1.5,'#b2c0c5');
   box(c,left,bottom-3,w,3,'#414951');c.restore();
  }
  c.restore();
 });
 if(phase<=.21)return;
 for(const [i,p] of mechanics(garage,g[r.id],t).entries())enqueue(Math.max(base+.2,p.y),()=>{
  c.save();c.globalAlpha=ease((phase-.21)/.08);
  dot(c,p.x+3,p.y+5,11,'#242b3344');
  person(c,p,'#3f7074');
  c.translate(p.x,p.y);c.rotate(p.a);
  box(c,-5,-8,2,16,'#f6bb56',1);
  dot(c,4,-1,5.6,'#2b384c');box(c,7,-5,5,9,'#435873',2);
  if(p.working&&!still){
   const age=((t-1)*3.35+i*.29)%1;
   if(age<.52){
    c.globalAlpha*=1-age/.52;
    for(let j=0;j<6;j++){
     const a=j*1.14+t*2,d=age*(23+6*j);
     line(c,[{x:16+d*Math.cos(a),y:d*Math.sin(a)},{x:16+(d+5)*Math.cos(a),y:(d+5)*Math.sin(a)}],j%2?'#ffc041':'#fff3be',1.7);
    }
   }
  }
  c.restore();
 },2);
}

export function mechanicSpeech(c,g,camera,w,h){
 const r=g.repair;
 if(!r||r.elapsed<(r.verdict?3.35:1)||r.elapsed>=(r.verdict?4.95:4))return;
 const actor=mechanics(garage,g[r.id],r.elapsed).find(p=>p.speaker);
 drawAmbientSpeech(c,{speech:{voices:()=>[{actor,text:r.line}]}},camera,w,h);
}
