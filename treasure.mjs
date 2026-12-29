import {SHOVEL,FRESH_RUBBLE,SKYLINE_CONTAINER,SKYLINE_SPAWN,REVEAL_SECONDS,questInventory,revealPose} from './treasure-plan.mjs?v=71';
import {bodyContact} from './impact-physics.mjs?v=127';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class TreasureQuest {
 constructor(profile){this.profile=profile;this.stage=Number.isInteger(profile.treasureStage)?Math.max(0,Math.min(4,profile.treasureStage)):0;this.revealAge=this.stage===4?REVEAL_SECONDS:0;this.chainSound=false;this.panelSound=false;const p=profile.skylineRelease;this.releasePose=p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x-SKYLINE_SPAWN.x)<=56&&p.y>=5350&&p.y<=5490?{x:p.x,y:p.y,a:Math.PI/2}:{...SKYLINE_SPAWN};}
 get stage(){return this.profile.treasureStage;}
 set stage(n){this.profile.treasureStage=n;}
 get revealing(){return this.stage===4&&this.revealAge<REVEAL_SECONDS;}
 get unlocked(){return this.stage===4&&!this.revealing;}
 get items(){return questInventory(this.stage);}
 target(g){if(g.arrested||g.riding||g.circuit.active||this.revealing)return null;const p=g.player;
  if(g.interior==='cave'&&distance(p,FRESH_RUBBLE)<64)return this.stage>=2?'chest':'rubble';
  if(g.interior)return null;
  if(this.stage===0&&distance(p,SHOVEL)<58)return 'shovel';
  const b=SKYLINE_CONTAINER;if(this.stage<4&&p.y>b.y+b.h-8&&distance(p,{x:b.x+b.w/2,y:b.y+b.h+25})<83)return 'container';return null;
 }
 actionLabel(g){const target=this.target(g);return target?{shovel:'COLLECT SHOVEL',rubble:'EXAMINE RUBBLE',chest:this.stage===2?'OPEN CHEST':'EXAMINE CHEST',container:'EXAMINE CONTAINER'}[target]:'';}
 act(g){const target=this.target(g);if(!target)return false;let text='',item=null;
  if(target==='shovel'){item='silver-shovel';this.stage=1;text='Hmm, this could come in handy.';g.emit('pickup');}
  else if(target==='rubble'){if(this.stage===0)text='If only I had a shovel.';else{this.stage=2;text='Oh, what’s this?';g.emit('dig');}}
  else if(target==='chest'){if(this.stage===2){item='strange-key';this.stage=3;text='A strange key.';g.emit('pickup');}else text='Empty.';}
  else if(this.stage===3){
   const parked=g.vehicles.filter(v=>v.type!=='skyline'),candidates=[0,-55,55].flatMap(dx=>(dx?[70,140]:[0,70,140]).map(dy=>({...SKYLINE_SPAWN,x:SKYLINE_SPAWN.x+dx,y:SKYLINE_SPAWN.y+dy})));
   const clear=p=>!g.isBlocked(p.x,p.y,35)&&Array.from({length:17},(_,i)=>({...revealPose(1.9+3.1*i/16,p),type:'skyline'})).every(pose=>parked.every(v=>!bodyContact(pose,v,6)));
   this.releasePose=candidates.find(clear);
   if(!this.releasePose){for(const car of parked.filter(v=>Array.from({length:17},(_,i)=>({...revealPose(1.9+3.1*i/16),type:'skyline'})).some(p=>bodyContact(p,v,8)))){const spots=[-160,160,-260,260].flatMap(dx=>[0,90].map(dy=>({x:SKYLINE_SPAWN.x+dx,y:SKYLINE_SPAWN.y+dy,a:Math.PI/2})));const spot=spots.find(p=>!g.isBlocked(p.x,p.y,35)&&parked.every(v=>v===car||!bodyContact({...car,...p},v,10)));if(spot)Object.assign(car,spot,{speed:0});}this.releasePose=candidates.find(clear)||{...SKYLINE_SPAWN};}
   this.profile.skylineRelease={...this.releasePose};
   this.stage=4;this.revealAge=0;this.chainSound=false;this.panelSound=false;this.standAside={x:SKYLINE_CONTAINER.x-40,y:SKYLINE_CONTAINER.y+SKYLINE_CONTAINER.h+65};text='The key opened the lock.';g.resetDrivingInputs(true);
  }
  else text='It looks to be locked.';
  g.emit('extraDialog',{lines:[['Charlie','',text,...(item?[{item}]:[])]]});g.emit('save');return true;
 }
 step(dt,g){if(!this.revealing)return;const before=this.revealAge;this.revealAge=Math.min(REVEAL_SECONDS,this.revealAge+Math.max(0,dt));
  if(this.standAside&&this.revealAge<1.35){const p=g.player,dx=this.standAside.x-p.x,dy=this.standAside.y-p.y,d=Math.hypot(dx,dy),step=Math.min(d,140*dt);if(d>2){g.move(p,dx/d*step,dy/d*step,11);p.a=Math.atan2(dy,dx);p.walk+=step/16;}}
  if(before<.7&&this.revealAge>=.7)g.emit('revealJingle');
  if(!this.chainSound&&this.revealAge>=.2){this.chainSound=true;g.emit('containerChains');}
  if(!this.panelSound&&this.revealAge>=1.65){this.panelSound=true;g.emit('containerPanel');}
  if(before<REVEAL_SECONDS&&this.revealAge===REVEAL_SECONDS){Object.assign(g.skyline,this.releasePose,{speed:0,hp:100});g.emit('extraDialog',{lines:[['Charlie','','Wooaahh!']]});g.adventure.discover('skyline',g);g.emit('save');}
 }
}
