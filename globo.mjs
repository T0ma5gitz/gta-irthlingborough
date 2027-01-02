import {ESTABLISHED_TREES} from './established-scenery.mjs?v=71';
import {flowerClearOfRoutes} from './flower-placement.mjs?v=148';
import {INTERIORS} from './interiors.mjs?v=169';
import {drawGlobglogabgalab} from './globo-art.mjs?v=71';
// Reuse the small, established copse circled east of home; do not add a second canopy.
const copse=ESTABLISHED_TREES.filter(t=>t.plot==='lakes-copse');
const centre=copse[2];
export const GLOBO_NEST={x:centre.x,y:centre.y-14};
export const GLOBO_CAPTURE_RADIUS=260;
export const GLOBO_TREES=copse.map((t,i)=>({...t,r:[24,33,38,22,29][i]}));
export const GLOBO_IDLE_PEEK={x:GLOBO_NEST.x-4,y:GLOBO_NEST.y+33,w:9,h:7};
// Only clear route intersections around the two affected sites; keep other scenery intact.
export const globoSceneryClear=t=>t.plot!=='lakes-copse'&&((Math.hypot(t.x-2770,t.y-4540)>300&&Math.hypot(t.x-GLOBO_NEST.x,t.y-GLOBO_NEST.y)>240)||flowerClearOfRoutes(t.x,t.y-8,t.r+12));
export const GLOBO_LINE='GLOBOGLOBBLEWOBBLEGLAB!';
const lerp=(a,b,t)=>a+(b-a)*t,clamp=v=>Math.max(0,Math.min(1,v));
export class GloboEncounter {
 constructor(){this.phase='hidden';this.age=0;this.body={...GLOBO_NEST,a:Math.PI/2};this.start=null;}
 get active(){return this.phase!=='hidden';}
 canTrigger(g){return !this.active&&!g.riding&&!g.interior&&!g.circuit.active&&!g.arrested&&!g.destroyed&&!g.repair&&!g.treasure.revealing&&!g.compendium.seen.includes('globglogabgalab')&&Math.hypot(g.player.x-GLOBO_NEST.x,g.player.y-GLOBO_NEST.y)<GLOBO_CAPTURE_RADIUS;}
 begin(g){if(!this.canTrigger(g))return false;this.phase='rush';this.age=0;this.start={x:g.player.x,y:g.player.y};const a=Math.atan2(this.start.y-GLOBO_NEST.y,this.start.x-GLOBO_NEST.x);this.grabPoint={x:this.start.x-Math.cos(a)*32,y:this.start.y-Math.sin(a)*32};this.body={...GLOBO_NEST,a};g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.resetDrivingInputs(true);g.emit('globble');g.emit('encounterStart');g.emit('save');return true;}
 step(dt,g){
  if(!this.active&&!this.begin(g))return false;if(this.phase==='dialog')return true;
  this.age+=dt;const t=this.age;
  if(t<.5){this.phase='rush';const f=1-(1-clamp(t/.5))**2;this.body.x=lerp(GLOBO_NEST.x,this.grabPoint.x,f);this.body.y=lerp(GLOBO_NEST.y,this.grabPoint.y,f);}
  else if(t<.72){this.phase='grab';this.body.grab=true;g.player.a=this.body.a+Math.PI;}
  else {this.phase='drag';this.body.grab=true;const f=clamp((t-.72)/.9);this.body.x=lerp(this.grabPoint.x,GLOBO_NEST.x,f);this.body.y=lerp(this.grabPoint.y,GLOBO_NEST.y,f);g.player.x=lerp(this.start.x,GLOBO_NEST.x,f);g.player.y=lerp(this.start.y,GLOBO_NEST.y+15,f);g.player.a=this.body.a+Math.PI;g.player.walk+=dt*18;
   if(f>=1){this.phase='dialog';g.emit('extraDialog',{lines:[['Globglogabgalab','',GLOBO_LINE,{creature:'globglogabgalab',after:'globo'}]]});g.emit('save');}
  }return true;
 }
 returnHome(g){g.onBike=false;g.inCar=false;g.interior='home';g.insideShop=false;Object.assign(g.player,INTERIORS.home.entry,{a:-Math.PI/2,walk:0});g.shopReturn=INTERIORS.home.door;g.wanted=0;g.cops=[];g.bust=0;g.escape=0;g.grace=8;g.resetDrivingInputs(true);g.clearGhost();g.syncPookie();this.phase='hidden';g.emit('scene');}
 dismiss(g){if(this.phase!=='dialog')return false;this.returnHome(g);g.compendium.discover('globglogabgalab',g);g.emit('save');return true;}
}
export function drawGloboEncounter(c,g,time){if(!g.interior&&!g.circuit.active&&g.globo.active&&g.globo.phase!=='dialog')drawGlobglogabgalab(c,g.globo.body,time);}

// A tiny part of the waiting creature shows through a leaf gap, without a marker or prompt.
export function drawGloboGlimpse(c,g,time){
 if(g.interior||g.circuit.active||g.globo.active||g.compendium.seen.includes('globglogabgalab'))return;
 const p=GLOBO_IDLE_PEEK;c.save();c.beginPath();c.rect(p.x,p.y,p.w,p.h);c.clip();drawGlobglogabgalab(c,{...GLOBO_NEST,a:Math.PI/2},time*.035);c.restore();
}
