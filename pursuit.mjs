import {VEHICLES} from './vehicles.mjs?v=112';

export const PURSUIT={captureSeconds:3.2,captureRadius:110,footRadius:46,captureDrain:1.8,escapeSeconds:12,lightRange:1600};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const captureProgress=time=>clamp(time/PURSUIT.captureSeconds,0,1);

// Project a bearing from the player's actual screen position onto the viewport
// edge. This remains accurate with the driving camera's look-ahead and shake.
export function policeEdge(origin,target,width,height){
 const dx=target.x-origin.x,dy=target.y-origin.y,distance=Math.hypot(dx,dy);if(distance<.001)return null;
 const nx=dx/distance,ny=dy/distance,x=clamp(origin.x,1,width-1),y=clamp(origin.y,1,height-1);
 const tx=nx>1e-8?(width-x)/nx:nx< -1e-8?-x/nx:Infinity,ty=ny>1e-8?(height-y)/ny:ny< -1e-8?-y/ny:Infinity,t=Math.min(tx,ty);
 return {x:clamp(x+nx*t,0,width),y:clamp(y+ny*t,0,height),edge:tx<ty?(nx<0?'left':'right'):(ny<0?'top':'bottom')};
}

export function pursuitFrame(g,camera,width,height,{playing=true,actor=g.actor,shakeX=0,shakeY=0}={}){
 const criminal=!!g.story?.chasing,active=playing&&(criminal||g.wanted>0)&&!g.arrested&&!g.circuit.active,project=p=>({x:(p.x-camera.x)*camera.zoom+width/2+shakeX,y:(p.y-camera.y)*camera.zoom+height/2+shakeY});
 const frame={active,criminal,lights:[],ring:null,progress:0};if(!active||(g.interior||g.insideShop)&&!g.story?.trail.pursued)return frame;
 const origin=project(g.actor),spread=clamp(Math.min(width,height)*.38,115,250);
 for(const cop of criminal?[]:g.cops){
  if(cop.vacant)continue;
  const distance=Math.hypot(cop.x-g.actor.x,cop.y-g.actor.y);if(distance>PURSUIT.lightRange)continue;
  const edge=policeEdge(origin,project(cop),width,height);if(!edge)continue;
  const strength=.20+.80*Math.pow(1-distance/PURSUIT.lightRange,1.15),near=frame.lights.find(p=>p.edge===edge.edge&&Math.hypot(p.x-edge.x,p.y-edge.y)<spread*.6);
  if(near){if(strength>near.strength)Object.assign(near,edge);near.strength=Math.min(1,Math.max(near.strength,strength)+Math.min(near.strength,strength)*.12);}
  else frame.lights.push({...edge,strength});
 }
 frame.progress=captureProgress(criminal?g.story.pursuit.bust:g.bust);
 if(frame.progress>0){const spec=VEHICLES[g.activeVehicle],radius=g.inCar?Math.max(31,Math.hypot(spec.length,spec.width)*camera.zoom/2+11):g.onBike?Math.max(29,31*camera.zoom+8):Math.max(23,17*camera.zoom+10);frame.ring={...project(actor),radius,progress:frame.progress};}
 return frame;
}

export function policePulse(time,reducedMotion=false){
 const blend=reducedMotion?.5:(1-Math.cos(time*Math.PI*2/1.4))/2;
 return {r:Math.round(75+180*blend),g:Math.round(160-88*blend),b:Math.round(255-165*blend),alpha:reducedMotion?.85:.72+.23*Math.sin(time*Math.PI/1.4)**2};
}

export function criminalPulse(time,reducedMotion=false){
 const blend=reducedMotion?.65:(1-Math.cos(time*Math.PI*2/.9))/2;
 return {r:Math.round(16+225*blend),g:Math.round(15+25*blend),b:Math.round(21+29*blend),alpha:.96};
}

export function drawPursuit(c,frame,width,height,time,{reducedMotion=false}={}){
 if(!frame.active)return;const light=(frame.criminal?criminalPulse:policePulse)(time,reducedMotion),rgb=`${light.r},${light.g},${light.b}`;
 c.save();c.setLineDash([]);const depth=clamp(Math.min(width,height)*.18,45,118),spread=clamp(Math.min(width,height)*.40,120,265);
 for(const [i,p] of frame.lights.entries()){
  c.save();c.translate(p.x+(p.edge==='left'?-depth*.22:p.edge==='right'?depth*.22:0),p.y+(p.edge==='top'?-depth*.22:p.edge==='bottom'?depth*.22:0));
  c.scale(p.edge==='left'||p.edge==='right'?depth:spread,p.edge==='left'||p.edge==='right'?spread:depth);
  const pulse=policePulse(time+i*.7,reducedMotion),rgb=`${pulse.r},${pulse.g},${pulse.b}`,gradient=c.createRadialGradient(0,0,0,0,0,1),alpha=p.strength*pulse.alpha*.48;gradient.addColorStop(0,`rgba(${rgb},${alpha})`);gradient.addColorStop(.45,`rgba(${rgb},${alpha*.55})`);gradient.addColorStop(1,`rgba(${rgb},0)`);
  c.fillStyle=gradient;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
  // A narrow source at the edge keeps the soft light legible on pastel roofs.
  c.save();c.strokeStyle=`rgba(${rgb},${p.strength*pulse.alpha*.82})`;c.lineWidth=3.5;c.lineCap='round';c.shadowColor=`rgba(${rgb},.7)`;c.shadowBlur=20;c.beginPath();
  const reach=clamp(Math.min(width,height)*.085,28,54);
  if(p.edge==='left'||p.edge==='right'){const x=p.edge==='left'?1:width-1;c.moveTo(x,p.y-reach);c.lineTo(x,p.y+reach);}else{const y=p.edge==='top'?1:height-1;c.moveTo(p.x-reach,y);c.lineTo(p.x+reach,y);}c.stroke();c.restore();
 }
 const ring=frame.ring;if(ring){
  const start=-Math.PI/2,end=start+Math.PI*2*ring.progress;c.translate(ring.x,ring.y);c.lineCap='round';
  c.beginPath();c.arc(0,0,ring.radius,0,Math.PI*2);c.strokeStyle='#28304766';c.lineWidth=7;c.stroke();
  c.beginPath();c.arc(0,0,ring.radius,start,end,false);c.strokeStyle='#18263caa';c.lineWidth=8;c.stroke();
  c.globalAlpha=light.alpha;c.strokeStyle=`rgb(${rgb})`;c.lineWidth=5;c.shadowColor=`rgba(${rgb},.65)`;c.shadowBlur=9;c.stroke();
  c.shadowBlur=0;c.fillStyle='#fff1ed';c.beginPath();c.arc(Math.cos(end)*ring.radius,Math.sin(end)*ring.radius,2.4,0,Math.PI*2);c.fill();
 }
 c.restore();
}
