import {STING_PARK,STING_HOME_PARK,STING_TREES} from './sting-plan.mjs?v=71';
import {shrub} from './season-art.mjs?v=103';
import {tree} from './borough-view.mjs?v=103';
import {drawWhiteController} from './home-scene.mjs?v=71';
import {visibleVehicle as visibleCar} from './vehicle-visibility.mjs?v=71';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const box=(c,x,y,w,h,color,r=2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const scene=g=>g.story?.fifth?g.story.sting:null;

// Parking ink, car-shaped guides, trunks and shadows belong below every actor.
// Raised foliage alone is drawn in the foreground; a trunk's collision is the
// seven-unit circle exported by sting-plan, rather than its overhanging leaves.
export function drawStingGround(c,g,time=0){
 if(g.interior||g.circuit.active)return;const mission=scene(g);
 for(const t of STING_TREES){box(c,t.x-4,t.y-4,8,12,'#6a6753',2);}
 if(!mission)return;
 const s=mission.state,guide=s.guide||(s.phase==='convoy'?'industrial':['timed-home','park-home'].includes(s.phase)?'home':null);
 if(guide==='industrial')parkingGuide(c,STING_PARK,time,false);
 if(guide==='home')parkingGuide(c,STING_HOME_PARK,time,true);
}

export function parkingGuide(c,p,time=0,neat=false){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);const pulse=.58+.16*Math.sin(time*3);
 c.lineWidth=2;c.strokeStyle=neat?'#a5eee6':'#ff94bf';c.fillStyle=neat?'#94eee31a':'#ff92bc19';
 c.beginPath();c.roundRect(-53,-32,106,64,8);c.fill();c.setLineDash([7,7]);c.stroke();c.setLineDash([]);
 c.globalAlpha=pulse;c.fillStyle='#d9e8e4';c.strokeStyle='#effcf7';c.lineWidth=1.5;
 c.beginPath();c.roundRect(-41.5,-18.5,83,37,7);c.fill();c.stroke();
 box(c,-23,-15,40,30,'#668185');box(c,-13,-14,23,28,'#bdcad0');box(c,12,-11,10,22,'#8db7bd');
 box(c,-42,-13,4,8,'#e6a38c');box(c,-42,5,4,8,'#e6a38c');box(c,36,-14,5,8,'#fbffef');box(c,36,6,5,8,'#fbffef');
 c.globalAlpha=1;c.fillStyle=neat?'#9fece3':'#ffb0cf';c.beginPath();c.moveTo(63,0);c.lineTo(55,-5);c.lineTo(55,5);c.closePath();c.fill();
 c.restore();
}

function policeDetails(c,b,lit){
 // The unlit convoy retains recognisable police livery, with a dark lightbar.
 // The normal car renderer supplies the established light animation once lit.
 if(lit)return;c.save();c.translate(b.x,b.y);c.rotate(b.a||0);
 for(const y of [-17,11]){box(c,-27,y,13,6,'#498aa7',0);box(c,-13,y,13,6,'#c7d168',0);box(c,1,y,13,6,'#498aa7',0);box(c,15,y,13,6,'#c7d168',0);}
 box(c,-5,-12,9,24,'#263942',1);box(c,-3,-10,5,8,'#41596b',0);box(c,-3,2,5,8,'#694d56',0);c.restore();
}

function mask(c,p,{lift=0,alpha=1}={}){
 c.save();c.translate(p.x,p.y-lift);c.rotate(p.a||0);c.globalAlpha*=alpha;
 dot(c,4,0,7.6,'#0f121a');box(c,6,-4,3,8,'#5e656b',1);dot(c,7.7,-2,1.05,'#e2d4bc');dot(c,7.7,2,1.05,'#e2d4bc');
 c.restore();
}

function drawDad(c,p,time,person){
 if(p.piano||p.seated){box(c,p.x-15,p.y-9,30,24,'#34434a44',5);box(c,p.x-12,p.y-8,24,19,'#716d71',4);}
 person(c,p,p.color||'#728da8',1.1,p.trim||'#354657');
 if(p.piano){const keyPulse=Math.sin(time*Math.PI*4),a=p.a??-Math.PI/2;c.save();c.translate(p.x,p.y);c.rotate(a);c.lineCap='round';c.strokeStyle='#d5b28a';c.lineWidth=4;
  for(const [i,side] of [-1,1].entries()){const reach=22+(i?keyPulse:-keyPulse)*2;c.beginPath();c.moveTo(4,side*9);c.lineTo(reach,side*8);c.stroke();dot(c,reach,side*8,2.8,'#e3bc92');}c.restore();}
}

// Cars are painted first, then people, using the existing body and person art.
// The caller must exclude these same mission cars from its generic car pass.
export function drawStingActors(c,g,time,person,drawCar){
 const mission=scene(g);if(!mission||g.circuit.active)return;const s=mission.state;
 if(!g.interior){for(const b of s.cars||[]){if(!visibleCar(b))continue;const lit=!!(b.emergency??s.emergency);c.save();c.globalAlpha=b.alpha??1;drawCar(c,{...b,color:b.color||'#ddd9bb'},false,lit);policeDetails(c,b,lit);c.restore();}
  const boss=s.boss||mission.boss;if(visibleCar(boss)){drawCar(c,boss,false,false);if(boss.disabled||boss.hp<=0&&s.phase!=='available')drawDisabledSaloon(c,boss,time);}
  drawPassengers(c,g,mission);
 }
 const actors=mission.visibleActors?.(g)||[];
 for(const p of actors){if(p.kind==='prop'||p.passenger||p.alpha===0||p.room!==undefined&&p.room!==g.interior)continue;
  c.save();c.globalAlpha=p.alpha??1;
  if(p.name==='Dad'){drawDad(c,p,p.piano?(s.pianoPosition||0)*112/60:time,person);c.restore();continue;}
  const masked=p.kind==='masked'||p.masked===true;
  if(masked){const unveiling=p.leader&&s.phase==='unmask',f=unveiling?clamp(s.elapsed/1.05,0,1):0,unmasked=p.unmasked||p.leader&&s.unmasked;
   person(c,unmasked||unveiling?{...p,name:'Grandma'}:p,p.color||'#131722',1.1,p.trim||'#11151c');
   if(!unmasked||unveiling)mask(c,p,{lift:unveiling?f*28:0,alpha:unveiling?1-f:1});
  }else person(c,p,p.color||'#6b8c9c',p.name==='Grandma'?1:1.04,p.trim||'#354657');
  if(p.holdingMask){const a=p.a||0;dot(c,p.x+Math.cos(a)*17-Math.sin(a)*9,p.y+Math.sin(a)*17+Math.cos(a)*9,5,'#11151b');}
  c.restore();
 }
}

function drawPassengers(c,g,mission){
 const people=g.story.brothers||[];const car=g.rs3;if(g.interior||!car)return;
 const seated=people.filter(p=>p.passenger);if(!seated.length)return;
 c.save();c.translate(car.x,car.y);c.rotate(car.a||0);
 for(const p of seated){const rear=p.name==='Isaac',x=rear?-19:10,y=11;dot(c,x,y,4.2,'#cfae87');dot(c,x+.5,y-.6,3.3,rear?'#a17e59':'#dac389');if(p.name==='Lewis'){c.strokeStyle='#35485b';c.lineWidth=.8;c.strokeRect(x+1,y-3,2.3,2.5);c.strokeRect(x+1,y+.5,2.3,2.5);}}
 c.restore();
}

export function drawDisabledSaloon(c,b,time){
 // Small bonnet flames and rising smoke indicate a wreck without an explosion.
 if(c.night){const k=.84+.1*Math.sin(time*11)+.06*Math.sin(time*27),x=b.x+Math.cos(b.a||0)*24,y=b.y+Math.sin(b.a||0)*24;c.night.point(x,y,185*k,'#ff9440',.9*k);c.night.glow(x,y-6,30*k,'#ffb35c',.6);}
 c.save();c.translate(b.x,b.y);c.rotate(b.a||0);
 for(let i=0;i<5;i++){const wave=Math.sin(time*11+i*2.3),x=21+i%2*8,y=-12+i*5.5;c.fillStyle=i%2?'#ffd080':'#e97049';c.globalAlpha=.8;c.beginPath();c.moveTo(x-4,y+4);c.quadraticCurveTo(x-7+wave*3,y-3,x+wave*2,y-11-Math.abs(wave)*5);c.quadraticCurveTo(x+7,y-2,x+5,y+4);c.fill();}
 c.rotate(-(b.a||0));for(let i=0;i<10;i++){const f=(time*.4+i/10)%1;c.globalAlpha=(1-f)*.5;c.fillStyle=i%2?'#49505a':'#70737a';c.beginPath();c.ellipse(26+Math.sin(i*2.1+f*3)*f*22,-12-f*90,8+f*17,7+f*19,0,0,Math.PI*2);c.fill();}c.restore();
}

export function drawStingForeground(c,g,time=0){
 if(g.interior||g.circuit.active)return;
 // A low bough on the south side of the west tree covers the officer
 // below its crown. It shares the tree's existing trunk and collision.
 const west=STING_TREES[0];
 shrub(c,west.x+5,west.y+21,24,3);
 for(const t of STING_TREES)tree(c,t);
}

// Only the final scripted return seats Charlie; later free-roam visits retain
// the player's actual pose, and Lewis takes the same permanent armchair.
export function drawStingHomePlayer(c,g,time,person){
 const mission=scene(g);if(!mission||g.interior!=='home'||!(mission.homeSeated||mission.state.homeSeated||mission.phase==='final-seat'&&mission.state.elapsed>=.4)||mission.phase==='complete'||mission.state.phase==='complete')return false;
 const p=g.player;c.save();c.strokeStyle='#465568';c.lineWidth=6;c.lineCap='round';for(const dy of [-7,7]){c.beginPath();c.moveTo(p.x-5,p.y+dy);c.lineTo(p.x-18,p.y+dy);c.stroke();}
 person(c,p,'#73d3d3',1.1);dot(c,p.x-11,p.y-9,3,'#d5b28a');dot(c,p.x-11,p.y+9,3,'#d5b28a');drawWhiteController(c,{x:p.x-16,y:p.y,a:Math.PI/2});c.restore();return true;
}
