// Visiting time, seen from above like everything else. The room itself is the
// ordinary prison interior; this puts the conversation over the top of it, and
// a gentle glow round the two things worth noticing.
import {VISIT_CHAT,VISIT_FINDS,VISIT_END} from './act-two-script.mjs?v=118';
import {CLUES} from './prison-rooms.mjs?v=128';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export class VisitScene{
 constructor(layer){this.l=layer;this.t=0;this.looking=false;this.since=0;this.found=new Map();layer.talk(VISIT_CHAT,()=>this.look());}
 look(){this.looking=true;this.since=0;this.l.tip(this.l.touch()?'Have a look around. Tap anything useful.':'Have a look around. Click anything useful.');}
 step(dt){this.t+=dt;if(this.looking)this.since+=dt;for(const [id,age] of this.found)this.found.set(id,age+dt);}
 get left(){return CLUES.filter(o=>!this.found.has(o.id));}
 at(o){const v=this.l.view(),w=this.l.w,h=this.l.h;return {x:(o.x+o.w/2-v.x)*v.zoom+w/2,y:(o.y+o.h/2-v.y)*v.zoom+h/2,rx:o.w*v.zoom*.62+7,ry:o.h*v.zoom*.62+9};}
 tap(x,y,key=false){
  if(!this.looking||this.l.speech)return;
  const hit=this.left.map(o=>({o,p:this.at(o)})).filter(({p})=>key||Math.abs(x-p.x)<Math.max(48,p.rx+12)&&Math.abs(y-p.y)<Math.max(44,p.ry+14)).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y)-Math.hypot(b.p.x-x,b.p.y-y))[0];if(!hit)return;
  this.found.set(hit.o.id,0);this.l.sound.play('found');this.l.tip('');
  this.l.say(VISIT_FINDS[hit.o.id],{wait:true,then:()=>{if(this.left.length)this.look();else{this.looking=false;this.l.talk(VISIT_END,()=>this.l.finish());}}});
 }
 draw(c){
  const still=this.l.reduced();c.lineCap='round';
  for(const o of CLUES){
   const p=this.at(o),age=this.found.get(o.id);
   if(age!==undefined){const q=ease(age/.35);c.globalAlpha=.6+.4*Math.max(0,1-age/2);c.strokeStyle='#ffd257';c.lineWidth=3.4;c.beginPath();c.ellipse(p.x,p.y,p.rx,p.ry,-.05,-1.2,-1.2+TAU*1.03*q);c.stroke();continue;}
   if(!this.looking||this.l.speech)continue;
   const k=still?.6:.5-.5*Math.cos(this.since*2.5),show=ease(this.since/.6),g=c.createRadialGradient(p.x,p.y,4,p.x,p.y,p.rx*1.5);
   g.addColorStop(0,'rgba(255,226,140,.5)');g.addColorStop(1,'rgba(255,210,100,0)');c.globalAlpha=show*(.25+.6*k);c.fillStyle=g;c.fillRect(p.x-p.rx*1.6,p.y-p.rx*1.6,p.rx*3.2,p.rx*3.2);
   c.globalAlpha=show*(.3+.6*k);c.strokeStyle='#ffe39a';c.lineWidth=2.6;c.beginPath();c.ellipse(p.x,p.y,p.rx+k*5,p.ry+k*5,0,0,TAU);c.stroke();
  }
  c.globalAlpha=1;
 }
}
