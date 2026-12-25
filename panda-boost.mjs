// A finite, hold-to-use charge. Releasing preserves unused boost; only a fully
// depleted charge starts the cooldown. Pausing never consumes either timer.
export const PANDA_BOOST={topMPH:150,seconds:3,cooldown:30,acceleration:420};
export const SKYLINE_BOOST={...PANDA_BOOST,topMPH:170};
export class PandaBoost {
 constructor(saved=null){
  const finite=(n,fallback)=>Number.isFinite(n)?n:fallback;
  this.remaining=Math.max(0,Math.min(3,finite(saved?.remaining,3)));
  this.cooldown=Math.max(0,Math.min(PANDA_BOOST.cooldown,finite(saved?.cooldown,0)));
  if(this.cooldown>0)this.remaining=0;
  if(this.remaining===0&&this.cooldown===0)this.remaining=3;
  this.active=false;this.age=0;this.smokeClock=0;this.awaitRelease=false;
 }
 refill(){this.remaining=3;this.cooldown=0;this.awaitRelease=false;this.stop();}
 tick(dt){if(this.cooldown>0){this.cooldown=Math.max(0,this.cooldown-Math.max(0,dt));if(this.cooldown<1e-8){this.cooldown=0;this.remaining=3;}}}
 drive(dt,held,allowed=true){
  const was=this.active;if(!held)this.awaitRelease=false;
  this.active=!!held&&allowed&&!this.awaitRelease&&this.cooldown===0&&this.remaining>0;
  if(this.active){if(!was){this.age=0;this.smokeClock=0;}this.age+=Math.min(dt,this.remaining);this.remaining=Math.max(0,this.remaining-dt);if(this.remaining<1e-8){this.remaining=0;this.cooldown=PANDA_BOOST.cooldown;this.awaitRelease=true;}}
  return this.active&&!was;
 }
 stop(){this.active=false;this.age=0;this.smokeClock=0;}
 snapshot(){return {remaining:this.remaining,cooldown:this.cooldown};}
}

export class SkylineBoost extends PandaBoost {}
