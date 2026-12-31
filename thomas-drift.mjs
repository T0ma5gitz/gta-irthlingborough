import {INTERIORS} from './interiors.mjs?v=161';
import {bodyContact,bodyShape} from './impact-physics.mjs?v=151';
import {clearEnvironmentLine} from './environment-eggs.mjs?v=161';
import {drawObjectiveRing} from './objective-rings.mjs?v=135';
export const DRIFT_ID='thomas-drift',BLIND={x:167,y:365,a:-.6,color:'#9d8eac',walk:0};
export const DRIFT_CHECKPOINTS=[
 {id:1,x:3053.1439505187373,y:2677.3996483801907,z:0},
 {id:2,x:2620.567867378649,y:3106.116693422193,z:0},
 {id:3,x:2824.7741657494985,y:3620.6651567585936,z:0},
 {id:4,x:2528.584057858451,y:4108.239213602767,z:0}
];
export const DRIFT_INTRO=[['Blind','','Pssst, hey bro…'],['Charlie','','Huh, me?'],['Blind','','Yea you. Did you notice that road outside?'],['Charlie','','The twisty one?'],['Blind','','Yea, the twisty one bro. It’s a perfect S shape.'],['Charlie','','Ok, and?'],['Blind','','It’s perfect for drifting! I bet you can’t link one long continuous drift from top to bottom.'],['Charlie','','Hold my coke.',{after:'drift:accepted'}]];
export const DRIFT_OUTRO=[['Charlie','','Did you see that?! I just Tokyo Drifted that whole road!'],['Blind','','No, I didn’t see it… I’m blind. I did hear it though. Nice job.',{after:'drift:complete'}]];
const sessions=new WeakMap(),near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
const session=g=>{let s=sessions.get(g);if(!s){s={collected:new Set(),last:null};sessions.set(g,s);}return s;};
export const cleanThomas=raw=>({phase:['idle','preparing','exit','driving','return','complete'].includes(raw?.phase)?raw.phase:'idle'});
const state=g=>g.adventure.data.thomasDrift;
export function driftLabel(g){return !g.riding&&!g.arrested&&!g.destroyed&&!g.repair&&!g.circuit.active&&!g.story.controlLocked&&!g.story.active&&!g.custody.active&&g.interior==='mot-shop'&&['idle','return'].includes(state(g).phase)&&!g.adventure.data.completed[DRIFT_ID]&&near(g.player,BLIND,51)?'TALK':'';}
export function driftAction(g){if(!driftLabel(g))return false;clearEnvironmentLine(g);g.emit('extraDialog',{lines:(state(g).phase==='return'?DRIFT_OUTRO:DRIFT_INTRO).map(l=>[...l])});return true;}
export function driftDialogueDone(g,after){const s=state(g);if(after==='accepted'&&s.phase==='idle'){g.adventure.acceptOddJob(DRIFT_ID,g);s.phase='preparing';}if(after==='complete'&&s.phase==='return'){s.phase='complete';g.adventure.completeOddJob(DRIFT_ID,g);}g.emit('save');}
// Local scripted placement uses the same full-body scenery/contact checks as Sunday Lunch.
// Plan every relocation before moving any existing vehicle; no fallback forces an overlap.
export function prepareDriftGertrude(g){const car=g.rs3,door=INTERIORS['mot-shop'].door,others=[...new Set([...g.vehicles,...g.bikes,...g.traffic,...g.cops,...g.missionVehicles])].filter(b=>b!==car),plans=[];
 const ground=(body,p)=>{const q=bodyShape(body);for(const x of [-q.length/2,0,q.length/2])for(const y of [-q.width/2,0,q.width/2])if(g.worldBlocked(p.x+Math.cos(p.a)*x-Math.sin(p.a)*y,p.y+Math.sin(p.a)*x+Math.cos(p.a)*y,5))return false;return true;};
 const candidates=Array.from({length:18},(_,i)=>({x:door.x+(i%3-1)*75,y:door.y+70+Math.floor(i/3)*62,a:Math.PI})),pose=candidates.find(p=>ground(car,p));if(!pose)return false;
 const clear=(body,p)=>ground(body,p)&&!bodyContact({...body,...p},{...car,...pose},15)&&!others.filter(v=>v!==body&&!plans.some(q=>q.body===v)).concat(plans.map(q=>({...q.body,...q.pose}))).some(v=>bodyContact({...body,...p},v,12));
 for(const body of others.filter(v=>bodyContact({...car,...pose},v,18))){let found=null;for(let i=0;i<96&&!found;i++){const p={x:door.x+150+(i%8)*72,y:door.y+70+Math.floor(i/8)*65,a:body.a||0};if(clear(body,p))found=p;}if(!found)return false;plans.push({body,pose:found});}
 for(const p of [...plans,{body:car,pose}]){Object.assign(p.body,p.pose,{speed:0,vx:0,vy:0});g.impacts.clear(p.body);}if(g.impounded==='rs3')g.impounded=null;return true;
}
export function stepDrift(g){const s=state(g),a=session(g);if(g.adventure.data.completed[DRIFT_ID]||g.story.controlLocked||g.story.active){a.collected.clear();a.last=null;return;}
 if(s.phase==='preparing'){if(prepareDriftGertrude(g)){s.phase='exit';g.emit('save');}return;}
 if(s.phase==='exit'&&!g.interior){s.phase='driving';g.emit('save');}
 if(s.phase!=='driving')return;
 // A short countersteer transition keeps the chain alive. Spinouts do not count.
 const drifting=g.inCar&&!g.interior&&!g.circuit.active&&g.motion.vehicle===g.activeVehicle&&g.motion.manualDrift;
 if(!drifting){a.collected.clear();a.last=null;return;}
 const p=g.car,previous=a.last||p;
 for(const cp of DRIFT_CHECKPOINTS){if(a.collected.has(cp.id))continue;const dx=p.x-previous.x,dy=p.y-previous.y,n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,((cp.x-previous.x)*dx+(cp.y-previous.y)*dy)/n)):0;if(!near({x:previous.x+dx*t,y:previous.y+dy*t},cp,88))continue;a.collected.add(cp.id);g.emit('driftCheckpoint',{count:a.collected.size});}
 a.last={x:p.x,y:p.y};if(a.collected.size===4){s.phase='return';a.last=null;g.emit('save');}
}
export function driftMarkers(g){const s=state(g);if(g.circuit.active||g.story.active||g.adventure.data.completed[DRIFT_ID])return [];
 if(g.interior==='mot-shop')return ['idle','return'].includes(s.phase)?[{...BLIND,radius:37}]:s.phase==='exit'?[{...INTERIORS['mot-shop'].exit,radius:29}]:[];
 if(g.interior)return [];if(s.phase==='driving')return DRIFT_CHECKPOINTS.filter(p=>!session(g).collected.has(p.id)).map(p=>({...p,radius:88,label:String(p.id)}));if(s.phase==='return')return [{...INTERIORS['mot-shop'].door,radius:37}];return [];
}
export function driftObjective(g){const s=state(g);if(g.story.active||!['exit','driving','return'].includes(s.phase)||g.adventure.data.completed[DRIFT_ID])return null;const count=session(g).collected.size,p=s.phase==='driving'?DRIFT_CHECKPOINTS[0]:s.phase==='exit'?INTERIORS['mot-shop'].exit:g.interior==='mot-shop'?BLIND:INTERIORS['mot-shop'].door;return {...p,extra:true,driftJob:true,hideWaypoint:s.phase==='driving',room:g.interior==='mot-shop'?'mot-shop':null,mission:0,tag:'THOMAS FLAWN DRIFT',kind:'checkpoint',title:s.phase==='driving'?`Link all four checkpoints in one drift. ${count}/4`:s.phase==='exit'?'Leave MOT and find a car.':'Return to Blind at MOT.',hint:s.phase==='driving'?'Any order. An interrupted drift resets all four.':'Talk to Blind when you get back.',progress:count/4};}
export function drawDriftMarkers(c,g,time){for(const p of driftMarkers(g))drawObjectiveRing(c,{...p,extra:true,color:'#8de7d8'},time);}
export function driftBeforeActors(person,g,time){let drawn=false;return (...args)=>{if(!drawn){drawn=true;drawDriftMarkers(args[0],g,time);}return person(...args);};}
export function playCheckpointNote(audio,count){if(!audio.ctx)return;const notes=count===4?[880,1108.73,1318.51]:[440*2**((count-1)*3/12)];notes.forEach((f,i)=>{const t=audio.ctx.currentTime+i*.105,o=audio.ctx.createOscillator(),v=audio.ctx.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.12,t+.008);v.gain.exponentialRampToValueAtTime(.001,t+.23);o.connect(v);v.connect(audio.sfx);o.start(t);o.stop(t+.25);o.onended=()=>{o.disconnect();v.disconnect();};});}
