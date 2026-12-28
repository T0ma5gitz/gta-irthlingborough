// St Peter's strikes the hour, as everyone in town keeps saying it does. Twelve
// strokes a minute apart would be torture, so it is two, or four at midday.
// It is loud in the churchyard, faint across town and silent overnight.
import {CHURCH_DOOR} from './borough-layout.mjs?v=118';
export const TOWER={x:CHURCH_DOOR.x,y:CHURCH_DOOR.y-150};
export const bellLevel=(p,indoors=false)=>{const d=Math.hypot(p.x-TOWER.x,p.y-TOWER.y);return d>4200?0:(indoors?.4:1)/(1+(d/430)**1.55);};
export class ChurchBells{
 constructor(){this.hour=null;this.left=0;this.wait=0;}
 step(g,dt,play){
  const hour=Math.floor(g.clock.display/60);
  if(this.hour===null||g.circuit.active){this.hour=hour;this.left=0;return;}
  if(hour!==this.hour){
   const passed=(hour-this.hour+24)%24===1;this.hour=hour;
   if(passed&&g.clock.mode==='dynamic'&&hour>=7&&hour<=21&&!g.story.controlLocked&&!g.pursuitActive){this.left=hour===12?4:2;this.wait=0;}
  }
  if(!this.left||(this.wait-=dt)>0)return;
  this.left--;this.wait=2.3;
  const level=bellLevel(g.mapActor,!!g.interior);if(level>.02)play('churchBell',{level});
 }
}
