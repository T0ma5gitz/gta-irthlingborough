import {ENGINE_VOICES,MPH_PER_UNIT} from './engine.mjs?v=119';
import {bodyShape} from './impact-physics.mjs?v=119';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const PURSUIT_BALANCE={openingSeconds:30,escapeDistance:900,footEscapeDistance:650,maximumSpeedBoost:.12,maximumAccelerationBoost:.35,nearDistance:280,proximityFadeDistance:420};
export function pursuitProximity(distance,playerType=null){
 const near=1-smooth((distance-PURSUIT_BALANCE.nearDistance)/(PURSUIT_BALANCE.proximityFadeDistance-PURSUIT_BALANCE.nearDistance));
 return {near,playerType,maxSpeed:Math.max((ENGINE_VOICES[playerType]?.topSpeed||0)*.95,60/MPH_PER_UNIT)};
}
export function pursuitPerformance(age,distance){
 const opening=smooth(age/.8)*smooth((PURSUIT_BALANCE.openingSeconds-age)/2),behind=smooth((distance-280)/620),extra=opening*behind;
 return {speed:ENGINE_VOICES.rs3.topSpeed*(1+extra*PURSUIT_BALANCE.maximumSpeedBoost),acceleration:1+extra*PURSUIT_BALANCE.maximumAccelerationBoost,extra};
}
export function pursuerOnScreen(g,c){
 const v=g.pursuitViewport;if(!v||!(v.zoom>0))return false;
 const shape=bodyShape(c),radius=Math.hypot(shape.length,shape.width)/2+Math.abs(c.speed||0)*.05,x=(c.x-v.x)*v.zoom+v.width/2,y=(c.y-v.y)*v.zoom+v.height/2,r=radius*v.zoom;
 return x+r>=0&&x-r<=v.width&&y+r>=0&&y-r<=v.height;
}
export function canAdvanceEscape(g,cars,target){
 const range=g.riding?PURSUIT_BALANCE.escapeDistance:PURSUIT_BALANCE.footEscapeDistance;
 return cars.every(c=>c.visible===false||c.alpha===0||Math.hypot(c.x-target.x,c.y-target.y)>range&&!pursuerOnScreen(g,c));
}
export const activePursuit=g=>!!(g.wanted>0||g.story?.chasing||g.story?.fourth&&g.story.audi.policeActive||g.story?.fifth&&g.story.sting.phase==='takedown');
