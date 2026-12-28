// A foreground gesture can replace a Safari audio graph without touching game
// state. Some interruptions leave a context "running" with a frozen clock.
export class AudioRecovery {
 constructor({getContext,rebuild,hidden=()=>false,now=()=>performance.now()/1000}){
  this.getContext=getContext;this.rebuild=rebuild;this.hidden=hidden;this.now=now;
  this.foreground=true;this.returnPending=false;this.needsRebuild=false;this.pending=null;this.watched=null;this.clock=null;this.rebuilds=0;this.pace=null;this.slow=0;this.healed=-Infinity;
 }
 watch(ctx){
  if(ctx===this.watched)return;
  this.watched?.removeEventListener?.('statechange',this.onState);
  this.watched=ctx;this.clock=null;
  this.onState=()=>{if(ctx!==this.getContext())return;if(ctx.state==='interrupted'||ctx.state==='closed')this.needsRebuild=true;if(this.foreground&&!this.hidden())this.resume();};
  ctx?.addEventListener?.('statechange',this.onState);
 }
 resume(){
  const ctx=this.getContext();if(!ctx||!this.foreground||this.hidden()||ctx.state==='running')return;
  if(ctx.state==='closed'){this.needsRebuild=true;return;}
  if(this.pending===ctx)return;this.pending=ctx;
  try{Promise.resolve(ctx.resume()).catch(()=>{if(ctx===this.getContext())this.needsRebuild=true;}).finally(()=>{if(this.pending===ctx)this.pending=null;});}
  catch{this.pending=null;this.needsRebuild=true;}
 }
 sleep(){
  if(!this.foreground)return;this.foreground=false;this.clock=null;
  const ctx=this.getContext();if(!ctx)return;this.returnPending=true;
  try{Promise.resolve(ctx.suspend()).catch(()=>{});}catch{}
 }
 wake(){if(this.hidden())return;this.foreground=true;this.clock=null;this.watch(this.getContext());this.resume();}
 gesture(){
  if(this.hidden())return;this.foreground=true;let ctx=this.getContext();if(!ctx)return;this.watch(ctx);
  if(this.returnPending||this.needsRebuild||ctx.state==='closed'||ctx.state==='interrupted'){
   // Do this synchronously inside the touch/key handler, while activation is
   // available. An old, never-resolving resume promise must not block it.
   this.returnPending=false;this.needsRebuild=false;this.pending=null;
   try{ctx=this.rebuild();if(ctx){this.rebuilds++;this.watch(ctx);}else this.needsRebuild=true;}catch{this.needsRebuild=true;}
  }
  this.resume();
 }
 tick(){
  const ctx=this.getContext();this.watch(ctx);
  if(!ctx||!this.foreground||this.hidden()){this.clock=null;return;}
  if(ctx.state==='interrupted'||ctx.state==='closed'){this.needsRebuild=true;this.clock=null;return;}
  if(ctx.state!=='running'){this.clock=null;return;}
  const now=this.now();if(!this.clock||ctx.currentTime>this.clock.time+.005)this.clock={time:ctx.currentTime,wall:now};
  else if(now-this.clock.wall>.75)this.needsRebuild=true;
  this.keepPace(ctx,now);
 }
 // Skipping audio plays slower than real time. Two late spells in a row ask for a
 // fresh graph at the next touch (what restarting the app did), at most every 40 s.
 keepPace(ctx,now){
  const p=this.pace;
  if(!p||p.ctx!==ctx||now-p.last>1){this.pace={ctx,wall:now,time:ctx.currentTime,last:now};this.slow=0;return;}
  p.last=now;const wall=now-p.wall;if(wall<2.5)return;
  const late=wall-(ctx.currentTime-p.time);this.slow=late>wall*.04?this.slow+1:0;
  this.pace={ctx,wall:now,time:ctx.currentTime,last:now};
  if(this.slow>1&&now-this.healed>40){this.healed=now;this.slow=0;this.needsRebuild=true;}
 }
 install(win,doc){
  win.addEventListener('blur',()=>this.sleep());win.addEventListener('pagehide',()=>this.sleep());
  win.addEventListener('focus',()=>this.wake());win.addEventListener('pageshow',()=>this.wake());
  doc.addEventListener('visibilitychange',()=>doc.hidden?this.sleep():this.wake());
  const unlock=e=>{if(e.isTrusted)this.gesture();};
  for(const type of ['touchstart','pointerdown','keydown'])doc.addEventListener(type,unlock,{capture:true,passive:true});
  return this;
 }
}
