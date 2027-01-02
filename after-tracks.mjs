// What his feet pick up, and where they put it down again. Stepping in something
// loads both soles; each step after that leaves a bit less of it, until there is
// none, or until he treads in some more. What the mark looks like depends on the
// ground that takes it, the same as an ordinary footprint does.
import {GOO,dot,oval} from './after-art.mjs?v=176';
import {surfaceAt} from './terrain.mjs?v=148';
import {snowAt} from './after-ground.mjs?v=176';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),LAST=75;
// Anything he can carry on his soles. `glow` is how well it shows in the dark.
export const COATS={goop:{deep:GOO.deep,body:GOO.body,light:GOO.light,halo:'201,204,40',glow:'#cfd838'},blood:{deep:'#3d0a0c',body:'#8d1518',light:'#c4302c',halo:'140,24,26',glow:null}};
// How deep he is standing in it, from 0 to 1, by what kind of mess it is.
const IN={
 goop:(t,x,y)=>{const d=Math.hypot(x-t.x,(y-t.y)/.9)/t.size;return d<.68?clamp(.35+t.size/42-d*.3):0;},
 heart:(t,x,y)=>Math.hypot(x-t.x,(y-t.y)/.9)<t.size*.99?1:0,
 slick:(t,x,y)=>Math.abs(x-t.x)<t.size&&Math.abs(y-t.y)<t.size*.42?.4:0,
 drag:(t,x,y)=>{const u=(x-t.x)*Math.cos(t.a)+(y-t.y)*Math.sin(t.a),v=(y-t.y)*Math.cos(t.a)-(x-t.x)*Math.sin(t.a);return u>-4&&u<t.len*.9&&Math.abs(v)<10?.2:0;}
};
export class Tracks{
 constructor(world){this.w=world;this.marks=[];this.spray=[];this.coat=null;this.side=1;this.at=null;this.t=0;}
 // Through a door: the marks belong to the other side of it, the shoes do not.
 move(){this.marks=[];this.spray=[];this.at=null;}
 mess(x,y,room){
  let deep=0,kind='goop';const see=(k,o)=>{const q=IN[k]?.(o,x,y)||0;if(q>deep){deep=q;kind=o.coat||'goop';}};
  if(room?.wet){deep=room.wet(x,y);}else if(room)for(const o of room.goo)see('goop',{...o,size:o.q});else for(const {item:o} of this.w.low.query(x-8,y-8,x+8,y+8))see(o.k,o);
  const more=this.fresh?.(x,y)||0;if(more>deep){deep=more;kind='goop';}
  return deep?{kind,deep}:null;
 }
 step(dt,p,{moving,room,sprint}){
  this.t+=dt;for(const q of this.spray)q.u+=dt*2.6;this.spray=this.spray.filter(q=>q.u<1);
  if(!this.at){this.at={x:p.x,y:p.y};return;}
  const d=Math.hypot(p.x-this.at.x,p.y-this.at.y);if(!moving||d<(sprint?19:14))return;
  const a=Math.atan2(p.y-this.at.y,p.x-this.at.x),s=this.side=-this.side,x=p.x-Math.sin(a)*4.2*s,y=p.y+Math.cos(a)*4.2*s;this.at={x:p.x,y:p.y};if(d>70)return;
  const wet=this.mess(x,y,room),snow=!room&&!wet&&snowAt(this.w,x,y),ground=wet?'mess':room?room.deep?'road':'floor':snow?'snow':['road','track'].includes(surfaceAt(x,y))?'road':'grass';let coat=null;
  if(wet){
   // Three pairs of prints from a splash, five from the thick of it.
   const sets=3+Math.round(wet.deep*2);this.coat={kind:wet.kind,sets,left:sets*2,load:.72+wet.deep*.28};
   for(let i=0;i<4+wet.deep*6;i++){const e=a+Math.PI+(Math.random()-.5)*3.4,v=7+Math.random()*(13+wet.deep*11)*(sprint?1.4:1);this.spray.push({x,y,dx:Math.cos(e)*v,dy:Math.sin(e)*v,h:5+Math.random()*8,q:.8+Math.random()*1.5,u:0,kind:wet.kind});}
  }else if(this.coat){const c=this.coat,k=c.left/(c.sets*2);coat={kind:c.kind,k:k**1.15*c.load,worn:1-k};if(--c.left<=0)this.coat=null;}
  this.marks.push({x,y,a,s,ground,coat,kind:wet?.kind,t:this.t,n:Math.floor(Math.random()*1e6),big:sprint?1.1:1});if(this.marks.length>150)this.marks.shift();
 }
 draw(c){
  c.save();
  for(const q of this.marks){const age=this.t-q.t,life=clamp((LAST-age)/18);if(life<=0)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a);c.scale(q.big,q.big*q.s);const sole=(g=0)=>{c.beginPath();c.ellipse(1.7,0,4.3+g,2.25+g,0,0,TAU);c.moveTo(-2.9+g,.1);c.ellipse(-4.9,.1,2+g,1.75+g,0,0,TAU);c.fill();};
   if(q.ground==='mess'){
    // It closes over again behind him.
    const k=clamp(1-age/3.2);if(k>0){const m=COATS[q.kind];c.globalAlpha=k*.75;c.fillStyle=m.deep;sole(.4);c.globalAlpha=k*.9;c.fillStyle=m.light;c.translate(.5,.8);c.beginPath();c.ellipse(1.7,0,4.8,2.7,0,.2,2.7);c.lineWidth=1;c.strokeStyle=m.light;c.stroke();}
    c.restore();continue;}
   // First the print he would have left anyway.
   if(q.ground==='snow'){c.globalAlpha=.85*life;c.fillStyle='#93a6b0';c.save();c.translate(0,-.7*q.s);sole(.9);c.restore();c.fillStyle='#59605a';c.globalAlpha=.78*life;sole(-.1);}
   else{c.globalAlpha=(q.ground==='grass'?.3:q.ground==='floor'?.1:.24)*life;c.fillStyle='#161a17';sole();}
   if(q.coat)this.stamp(c,q,sole,life);
   c.restore();}
  for(const q of this.spray){const k=q.u,m=COATS[q.kind],x=q.x+q.dx*k,y=q.y+q.dy*k,z=Math.sin(k*Math.PI)*q.h;c.globalAlpha=.3*(1-k);oval(c,x+1,y+1,q.q,q.q*.6,'#000');c.globalAlpha=k<.85?1:(1-k)/.15;dot(c,x,y-z,q.q+.5,m.deep);dot(c,x,y-z,q.q,m.body);}
  c.restore();
 }
 // The fuller the sole, the more solid the mark. Towards the end only the edges
 // of the tread are left, and snow soaks up a stain around whatever it is given.
 stamp(c,q,sole,life){
  const m=COATS[q.coat.kind],k=q.coat.k,snow=q.ground==='snow',grass=q.ground==='grass';
  if(snow){const g=c.createRadialGradient(0,0,2,0,0,11);g.addColorStop(0,'rgba('+m.halo+','+(.55*k*life).toFixed(3)+')');g.addColorStop(1,'rgba('+m.halo+',0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(-12,-11,24,22);}
  c.save();
  if(q.coat.worn>.12||grass){const full=grass?Math.min(.62,1-q.coat.worn):1-q.coat.worn,m=Math.round(5+full*15);let n=q.n;const r=()=>(n=Math.imul(n^(n>>>15),1103515245)+12345>>>0)/4294967296;c.beginPath();for(let i=0;i<m;i++){const x=i%4===3?-6.6+r()*3.4:-2.4+r()*8.2,y=-2.2+r()*4.4,w=.7+r()*(.8+full*1.5);c.moveTo(x+w,y);c.ellipse(x,y,w*1.25,w,0,0,TAU);}c.clip();}
  c.globalAlpha=Math.min(1,k*1.05)*life;c.fillStyle=m.deep;c.save();c.translate(.5,.6);sole(.35);c.restore();c.fillStyle=m.body;sole();
  if(k>.5){c.globalAlpha=(k-.5)*1.5*life;c.strokeStyle=m.light;c.lineWidth=.9;c.beginPath();c.ellipse(1.5,-.3,2.9,1.2,0,3.3,5.6);c.stroke();}
  c.restore();
  if(k>.45&&!grass){let n=q.n;c.globalAlpha=k*life;for(let i=0;i<Math.round(k*3);i++){n=Math.imul(n^(n>>>11),1664525)+1013904223>>>0;dot(c,-9+n%170/10,-5+(n>>>9)%100/10,.5+(n>>>17)%8/10,m.body);}}
 }
 light(n){for(const q of this.marks)if(q.coat?.k>.3&&COATS[q.coat.kind].glow){const life=clamp((LAST-this.t+q.t)/18);n.glow(q.x,q.y,11,COATS[q.coat.kind].glow,.07*q.coat.k*life);}}
}
