import {GARAGE_DOOR,GARAGE_IDS} from './home-garage.mjs?v=102';
const phases=['pending','waiting','pan','splash','return','done'],smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export const GARAGE_INTRO={panSeconds:1.6,returnSeconds:1.3,focus:{x:GARAGE_DOOR.x,y:GARAGE_DOOR.y-55}};
export class GarageIntro {
 constructor(saved,profile){this.profile=profile;this.state=saved&&phases.includes(saved.phase)&&GARAGE_IDS.includes(saved.id)&&saved.id!=='rs3'?JSON.parse(JSON.stringify(saved)):null;
  if(this.state)this.state.elapsed=Math.max(0,Number.isFinite(this.state.elapsed)?this.state.elapsed:0);
  if(this.active&&(!this.state.from||!['x','y','zoom'].every(k=>Number.isFinite(this.state.from[k]))||this.state.from.zoom<=0))this.state.phase='waiting';
 }
 get phase(){return this.state?.phase;}
 get active(){return ['pan','splash','return'].includes(this.phase);}
 queue(event){if(event.id==='rs3'||!GARAGE_IDS.includes(event.id)||this.profile.garageIntroSeen||this.state&&this.phase!=='done')return false;this.state={phase:'pending',id:event.id,line:event.line,elapsed:0};return true;}
 start(camera,canShow=true){if(!['pending','waiting'].includes(this.phase))return false;if(!canShow){this.state.phase='waiting';return false;}this.state.from={x:camera.x,y:camera.y,zoom:camera.zoom};this.state.phase='pan';this.state.elapsed=0;return true;}
 dismiss(){if(this.phase!=='splash')return false;this.state.phase='return';this.state.elapsed=0;return true;}
 step(dt,g){if(!this.active||this.phase==='splash')return;this.state.elapsed+=Math.max(0,dt);
  if(this.phase==='pan'&&this.state.elapsed>=GARAGE_INTRO.panSeconds){this.state.phase='splash';this.state.elapsed=0;g.emit('save');}
  else if(this.phase==='return'&&this.state.elapsed>=GARAGE_INTRO.returnSeconds){this.state.phase='done';this.profile.garageIntroSeen=true;this.profile.garageTutorialSeen=true;g.emit('save');}
 }
 camera(width,height){if(!this.active)return null;const s=this.state,base=Math.max(.55,Math.min(1.15,width/980,height/690)),f=this.phase==='pan'?smooth(s.elapsed/GARAGE_INTRO.panSeconds):this.phase==='return'?1-smooth(s.elapsed/GARAGE_INTRO.returnSeconds):1;
  return {x:s.from.x+(GARAGE_INTRO.focus.x-s.from.x)*f,y:s.from.y+(GARAGE_INTRO.focus.y-s.from.y)*f,zoom:s.from.zoom+(base*.92-s.from.zoom)*f,lead:0};
 }
 snapshot(){return this.state?JSON.parse(JSON.stringify(this.state)):null;}
}
