import {parkingGuide} from './sting-art.mjs?v=153';
import {drawGamingBrother} from './home-scene.mjs?v=145';
import {BALL} from './story.mjs?v=153';
const box=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const circle=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};

// All mission ground markers and the transporter shadow draw beneath actors.
// The solid deck/car use the existing parked-vehicle ordering, before people;
// their collision footprint prevents walking through their raised bodywork.
export function drawStoryProps(c,g,time){
 if(!g.story?.present||g.interior||g.circuit.active)return;
 const marker=g.story.missionMarker;if(marker){const radius=40+Math.sin(time*2)*3,offset=marker.number===3||marker.number===5?0:35;c.save();c.strokeStyle='#ff91bc';c.fillStyle='#ff8fb51c';c.lineWidth=3;c.beginPath();c.arc(marker.x,marker.y+offset,radius,0,Math.PI*2);c.fill();c.stroke();c.restore();}
 if(g.story.parkingMarker)parkingGuide(c,g.story.parkingMarker,time);
 const t=g.story.transporter;if(t)drawTransporter(c,t);
 if(g.story.industrialBall)drawFootball(c);
}
export function drawTransporter(c,t){c.save();c.translate(t.x,t.y);c.rotate(t.angle||0);c.scale(t.scale||1,t.scale||1);
 box(c,-107,-32,219,77,'#111c2c42');
 for(const x of [-77,-43,85])for(const y of [-36,29])box(c,x-11,y,22,8,'#141621');
 box(c,-109,-31,187,62,'#46525e');box(c,-103,-25,175,50,'#a0a9a4');
 for(let x=-99;x<70;x+=11){box(c,x,-24,5,48,'#77868d');}
 box(c,76,-30,32,60,'#d0d0bf');box(c,86,-22,19,44,'#344e5a');box(c,74,-5,9,10,'#e0c995');
 box(c,-105,-31,180,3,'#d8b95d');box(c,-105,28,180,3,'#d8b95d');
 if(t.loaded){c.translate(-15,0);
 for(const x of [-27,24])for(const y of [-24,17])box(c,x-9,y,18,7,'#111620');
 c.fillStyle='#f3ce24';c.strokeStyle='#8a6a25';c.lineWidth=1.8;c.beginPath();c.ellipse(0,0,47,23,0,0,Math.PI*2);c.fill();c.stroke();
 box(c,-24,-17,43,34,'#1a2e3e');box(c,-14,-16,23,32,'#ffd83c');
 c.fillStyle='#8cb8ba';c.beginPath();c.moveTo(9,-16);c.lineTo(24,-12);c.lineTo(24,12);c.lineTo(9,16);c.closePath();c.fill();
 c.strokeStyle='#bf982d';c.lineWidth=1;for(let x=-38;x<-23;x+=4){c.beginPath();c.moveTo(x,-12);c.lineTo(x,12);c.stroke();}
 circle(c,35,-13,4.5,'#fff5c2');circle(c,35,13,4.5,'#fff5c2');box(c,-45,-15,3,9,'#d4584b');box(c,-45,6,3,9,'#d4584b');
 c.strokeStyle='#374553';c.lineWidth=3;for(const x of [-32,28]){c.beginPath();c.moveTo(x,-30);c.lineTo(x-5,-20);c.moveTo(x,30);c.lineTo(x-5,20);c.stroke();}}c.restore();
}
function drawFootball(c){c.save();c.translate(BALL.x,BALL.y);circle(c,2,4,13,'#16253644');circle(c,0,0,12,'#fff0d5');c.fillStyle='#263b48';c.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5,x=Math.cos(a)*5,y=Math.sin(a)*5;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();c.strokeStyle='#263b48';c.lineWidth=1.5;for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;c.beginPath();c.moveTo(Math.cos(a)*5,Math.sin(a)*5);c.lineTo(Math.cos(a)*11,Math.sin(a)*11);c.stroke();}c.restore();
}

export function drawStoryActors(c,g,time,person,drawCar){
 if(!g.story?.present||g.interior||g.circuit.active)return;
 for(const car of g.story.fifth&&g.story.sting.started?[]:g.missionVehicles)drawCar(c,car,false,false);
 for(const p of g.story.third?[]:g.story.masked){if(!p.alpha)continue;c.save();c.globalAlpha=p.alpha;person(c,p,'#11131b',1.1,'#11131b');c.translate(p.x,p.y);c.rotate(p.a);circle(c,4,0,7.4,'#11131b');box(c,6,-4,2.5,8,'#8d939b');circle(c,7,-2,1,'#e6d8c4');circle(c,7,2,1,'#e6d8c4');c.restore();}
}

// Brothers draw with the room's actors, above the furniture/ground pass.
export function drawStoryInterior(c,g,time,person){
 if(!g.story?.present||g.interior!=='home'&&!(g.story.fourth&&g.interior==='police'))return;
 for(const p of g.story.brothers){if(p.passenger)continue;if(p.seated||p.lying||p.controller)drawGamingBrother(c,p,person);else person(c,p,p.color,p.name==='Isaac'?.92:1.04);}
}
