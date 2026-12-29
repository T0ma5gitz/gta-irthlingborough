// The family with no lights up, and the sleigh that sorts it out.
import {line,dot,box} from './east-kit.mjs?v=139';
import {spark} from './christmas.mjs?v=139';
import {drawJobRing} from './odd-jobs-two.mjs?v=139';
import {EDGE,glowOf,lamp} from './sleigh-art.mjs?v=139';
import {TROUBLED,HAPPY} from './worth-script.mjs?v=139';
const TAU=Math.PI*2,MIX=['#ff3b3f','#ffc23c','#45d468','#4a8dff','#ff7ec2'];
const about=(p,a,m=70)=>p.x>a.left-m&&p.x<a.right+m&&p.y>a.top-m&&p.y<a.bottom+m;
export function drawWorthGround(c,g,area,time){
 const w=g.story?.two?.worth;if(!w||g.interior)return;if(w.ring(g)&&about(w.dad,area))drawJobRing(c,w.dad,time);
 const s=w.body;if(!s)return;if(!about(s,area,190))return;
 // What fell off the back and is still plugged in.
 if(!w.job.lit)for(const [i,r] of (w.ropes||[]).entries()){c.strokeStyle='#22332b';c.lineWidth=1.1;c.beginPath();r.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();r.forEach((p,k)=>{if(!k)return;const on=glowOf(k*3+i*5,w.t),col=MIX[(k+i*2)%5];lamp(c,p.x,p.y,col,on);spark(p.x,p.y,col,on,9);});}
 const cs=Math.cos(s.a),sn=Math.sin(s.a);for(const e of EDGE)spark(s.x+cs*e.u-sn*e.v,s.y+sn*e.u+cs*e.v,e.c,glowOf(e.k,w.t),9);
}
function label(c,p,text){c.save();c.font='700 10px Arial, sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=3;c.strokeStyle='#eef2f4cc';c.lineJoin='round';const y=p.y-24-(p.lift||0);c.strokeText(text,p.x,y);c.fillStyle='#3d465d';c.fillText(text,p.x,y);c.restore();}
export function drawWorthActors(c,g,area,person){
 const w=g.story?.two?.worth;if(!w||g.interior||!w.dad.visible&&!w.girls.some(p=>p.visible))return;if(!about(w.dad,area,340))return;
 const all=[w.dad,...w.girls].filter(p=>p.visible).sort((a,b)=>(a.y+(a.lift>9?20:0))-(b.y+(b.lift>9?20:0)));
 for(const p of all){
  person(c,p,p.color,p.small?.8:1.1);
  // An arm, when there is something in it.
  if(p.small&&p.arm>0){const a=p.a-1.1+p.arm*1.3;line(c,p.x,p.y-(p.lift||0),p.x+Math.cos(a)*12,p.y+Math.sin(a)*12-3,p.color,3.6);dot(c,p.x+Math.cos(a)*12.5,p.y+Math.sin(a)*12.5-3,2,'#f3f0e6');}
 }
 if(w.hug>.3){const d=w.dad;c.globalAlpha=Math.min(1,w.hug);for(const p of w.girls)line(c,d.x,d.y-(d.lift||0)-1,p.x+(d.x-p.x)*.24,p.y-(p.lift||0)+(d.y-p.y)*.24,d.color,5);c.globalAlpha=1;}
 for(const b of w.balls){c.globalAlpha=.2;c.fillStyle='#20303c';c.beginPath();c.ellipse(b.x,b.y+4,3.4,1.9,0,0,TAU);c.fill();c.globalAlpha=1;dot(c,b.x,b.y-b.z,3.2,'#fff');dot(c,b.x+.8,b.y-b.z+.9,2,'#dbe7ef');}
 for(const q of w.puffs){const k=q.age/.6;c.globalAlpha=(1-k)*.9;for(let i=0;i<(q.big?9:6);i++){const a=i*2.4+.5,r=k*(q.big?17:12)*(.6+i%3*.25);dot(c,q.x+Math.cos(a)*r,q.y-4+Math.sin(a)*r*.7+k*k*9,2.5*(1-k*.5),'#f8fcff');}c.globalAlpha=1;}
 const talking=w.line?.actor===w.dad||w.mine?.line?.actor===w.dad;if(!talking&&!w.mine?.queued&&!w.hug)label(c,w.dad,w.happy?HAPPY:TROUBLED);
}
