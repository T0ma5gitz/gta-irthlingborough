// Decorative world-space notes: drawn above the piano/people, below all UI.
// Transient and deliberately capped; they do not change music or interaction.
export class PianoNotes {
 constructor(){this.notes=[];this.clock=0;this.interval=0;this.interaction=0;this.serial=0;}
 play(seconds=1.72){this.interaction=seconds;this.interval=0;}
 step(dt,{home=false,dad=false,paused=false}={}){
  if(!home){this.notes=[];this.interaction=0;this.interval=0;return;}
  if(paused)return;dt=Math.max(0,Math.min(dt,.1));this.clock+=dt;
  const playing=dad||this.interaction>0;this.interaction=Math.max(0,this.interaction-dt);
  for(const n of this.notes)n.age+=dt;this.notes=this.notes.filter(n=>n.age<2.6);
  this.interval-=dt;if(playing&&this.interval<=0){this.interval=.48;const i=this.serial++;this.notes.push({age:0,x:550+(i%3)*10,y:361,drift:i%2?-11:12,symbol:i%3?'♪':'♫'});}
 }
 draw(c,{reducedMotion=false}={}){
  c.save();c.textAlign='center';c.font='italic 15px Georgia,serif';
  for(const n of this.notes){const t=n.age/2.6;c.globalAlpha=Math.sin(Math.min(1,t*5)*Math.PI/2)*(1-t)*.7;c.fillStyle=n.symbol==='♫'?'#f7b6d2':'#99e4df';c.fillText(n.symbol,n.x+(reducedMotion?0:n.drift*t),n.y-(reducedMotion?8:t*54));}c.restore();
 }
}
