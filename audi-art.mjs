import {spotlightGeometry} from './helicopter-flight.mjs?v=71';
const box=(c,x,y,w,h,col,r=2)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
export function drawEvidenceLaptop(c,p,{glow=true}={}){
 c.save();c.translate(p.x,p.y);if(glow){const light=c.createLinearGradient(0,-7,0,-57);light.addColorStop(0,'#8bbdf04d');light.addColorStop(1,'#84b8ff00');c.fillStyle=light;c.beginPath();c.moveTo(-18,-6);c.lineTo(-38,-57);c.lineTo(38,-57);c.lineTo(18,-6);c.fill();}
 box(c,-22,7,47,17,'#26334938',3);box(c,-22,4,44,16,'#aab5bd',3);box(c,-19,6,38,10,'#bac6cb',2);box(c,-21,-10,42,25,'#737f93',3);box(c,-19,-9,38,21,'#9ba6ba',2);
 // Fictional Orchard fruit/star emblem on the back of the lid. No screen faces the camera.
 c.fillStyle='#e6e6df';c.beginPath();c.moveTo(-2,-1);c.bezierCurveTo(-13,-8,-12,9,-5,9);c.lineTo(0,8);c.lineTo(5,9);c.bezierCurveTo(12,6,12,-7,3,-2);c.closePath();c.fill();c.beginPath();c.ellipse(2,-5,4,1.8,-.6,0,Math.PI*2);c.fill();c.fillStyle='#9ba6ba';c.beginPath();c.moveTo(2,1);c.lineTo(3,3);c.lineTo(5,4);c.lineTo(3,5);c.lineTo(2,7);c.lineTo(1,5);c.lineTo(-1,4);c.lineTo(1,3);c.fill();c.restore();
}
// Police-only front view: the screen faces south, towards the camera and
// examining characters. Like the home laptop, it stays on the furniture pass.
export function drawPoliceLaptop(c,p){
 c.save();c.translate(p.x,p.y);c.scale(.78,.78);
 const light=c.createLinearGradient(0,9,0,77);light.addColorStop(0,'#8bbdf04d');light.addColorStop(1,'#84b8ff00');c.fillStyle=light;c.beginPath();c.moveTo(-19,8);c.lineTo(-49,77);c.lineTo(49,77);c.lineTo(19,8);c.fill();
 box(c,-24,-21,48,33,'#68778b',3);box(c,-21,-18,42,26,'#182b43',2);box(c,-19,-16,38,4,'#9ec7d1',1);box(c,-19,-10,38,17,'#dfebeb',1);
 for(let i=0;i<3;i++){box(c,-17,-8+i*4,13,2,'#8c9ca9',0);box(c,-1,-8+i*4,17,2,i===2?'#cf6573':'#8eafb8',0);}dot(c,0,-20,1,'#bdc9d0');
 c.fillStyle='#b9c3cc';c.beginPath();c.moveTo(-24,9);c.lineTo(24,9);c.lineTo(29,29);c.lineTo(-29,29);c.closePath();c.fill();box(c,-24,12,48,10,'#748496',2);
 for(let row=0;row<3;row++)for(let col=0;col<10;col++)box(c,-22+col*4.5,13+row*2.7,3.3,1.8,'#d8e2e7',.3);box(c,-7,24,14,4,'#9aa8b7',1);box(c,-29,29,58,2,'#68798e',1);c.restore();
}
export function drawAudiRoomProps(c,g){if(!g.story.fourth)return;const m=g.story.audi,laptop=m.laptop;if(laptop?.room===g.interior)(laptop.room==='police'?drawPoliceLaptop:drawEvidenceLaptop)(c,laptop);}
export function policeActors(g){if(!g?.story?.fourth||!g.story.audi.atInterrogation)return null;return {officer:g.story.audi.officer,examining:g.story.audi.phase==='examine',elapsed:g.story.audi.state.elapsed};}
export function drawAudiPlayer(c,g,person){if(!g.story.fourth||!g.story.audi.atInterrogation||g.story.audi.examinationStanding)return false;const p=g.player;box(c,p.x-13,p.y-8,26,23,'#52627a',4);c.strokeStyle='#3b4d61';c.lineWidth=5;c.lineCap='round';for(const dx of [-6,6]){c.beginPath();c.moveTo(p.x+dx,p.y-2);c.lineTo(p.x+dx,p.y-13);c.stroke();}person(c,p,'#73d3d3',1.1);return true;}
export function drawAudiSkids(c,g){const p=g.story.fourth&&g.story.audi.state.exitPlan?.skid;if(!p)return;const rear={x:p.x-Math.cos(p.a)*p.rear,y:p.y-Math.sin(p.a)*p.rear};c.save();c.strokeStyle='#24293480';c.lineWidth=p.single?2.2:3;c.lineCap='round';for(const side of p.single?[0]:[-1,1]){const ox=-Math.sin(p.a)*20*side,oy=Math.cos(p.a)*20*side;c.beginPath();c.moveTo(rear.x-160+ox,rear.y+130+oy);c.bezierCurveTo(rear.x+60+ox,rear.y+160+oy,rear.x-110+ox,rear.y-55+oy,rear.x+ox,rear.y+oy);c.stroke();}c.restore();}
export function drawAudiBrothers(c,g,person){if(!g.story.fourth||g.interior||g.circuit.active)return;for(const p of g.story.brothers){if(p.passenger)continue;c.save();if(Number.isFinite(p.clipY)){c.beginPath();c.rect(p.x-100,p.clipY,200,1000);c.clip();}person(c,p,p.color,p.name==='Isaac'?.92:1.04);c.restore();}}
// Final two WORLD layers: spotlight, then helicopter. Speech/HUD remain UI.
export function drawPoliceSpotlight(c,g,time){const h=g.story.two?.heli||g.story.fourth&&g.story.audi.state.heli;if(!h||g.interior||g.circuit.active)return;const p=g.actor,{rx,ry,edges}=spotlightGeometry(h,p),strength=1-(h.approach||0)*.65;
 c.save();c.globalAlpha=strength;const beam=c.createLinearGradient(h.x,h.y,p.x,p.y);beam.addColorStop(0,'#fff5d008');beam.addColorStop(1,'#fff1b52e');c.fillStyle=beam;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(edges[0].x,edges[0].y);c.lineTo(edges[1].x,edges[1].y);c.closePath();c.fill();
 c.save();c.translate(p.x,p.y);c.scale(1,ry/rx);const pool=c.createRadialGradient(0,0,5,0,0,rx);pool.addColorStop(0,'#fff3c54d');pool.addColorStop(.82,'#fff3c52b');pool.addColorStop(1,'#fff3c500');c.fillStyle=pool;c.beginPath();c.arc(0,0,rx,0,Math.PI*2);c.fill();c.restore();
 if(!h.approach){for(let i=0;i<12;i++){const a=time*1.1+i*Math.PI/6,r=40+(time*30+i*11)%100;c.globalAlpha=.12*(1-(r-40)/100);c.fillStyle='#e7d4a8';c.beginPath();c.ellipse(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.6,9+i%4*3,5+i%3*2,a,0,Math.PI*2);c.fill();}}c.restore();
}
export function drawPoliceHelicopter(c,g,time){const h=g.story.two?.heli||g.story.fourth&&g.story.audi.state.heli;if(!h||g.interior||g.circuit.active)return;
 c.save();
 c.translate(h.x,h.y);c.rotate(h.a);c.fillStyle='#17243338';c.beginPath();c.ellipse(8,38,54,25,0,0,Math.PI*2);c.fill();box(c,-88,-6,73,12,'#394b63',3);box(c,-91,-23,10,46,'#c9d2d5',2);box(c,-34,-26,83,52,'#d8dbd8',18);box(c,17,-22,28,44,'#5d8c9e',12);box(c,-21,-23,32,46,'#3a526b',4);box(c,-29,-30,55,4,'#19293b',2);box(c,-29,26,55,4,'#19293b',2);dot(c,-11,-25,6,Math.sin(time*13)>0?'#fc5975':'#415072');dot(c,-11,25,6,Math.sin(time*13)>0?'#40506e':'#6dbdff');dot(c,35,0,5,'#fff3b3');
 c.save();c.rotate(time*40);c.fillStyle='#242d3b99';for(let i=0;i<4;i++){c.rotate(Math.PI/2);box(c,5,-4,94,8,'#27364799',2);}dot(c,0,0,8,'#8b98a3');c.restore();c.restore();
}
