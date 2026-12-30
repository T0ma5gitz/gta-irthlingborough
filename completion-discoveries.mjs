import {INTERIORS} from './interiors.mjs?v=149';
import {ITEMS,collectibleNotices} from './inventory.mjs?v=149';
import {TEA_BAG_REQUIREMENTS} from './tea-bag-manifest.mjs?v=39';
// Only live, enterable rooms and genuine acquisitions. Retired job props are excluded.
// The rooms over the river belong to Act 2, which keeps its own count.
export const ACT_TWO_ROOMS=Object.freeze(['power-station','power-vents','truck-stop','farm-shop','prison'].filter(id=>INTERIORS[id]));
export const COMPLETION_INTERIORS=Object.freeze(Object.keys(INTERIORS).filter(id=>!ACT_TWO_ROOMS.includes(id)&&INTERIORS[id].door&&INTERIORS[id].entry&&INTERIORS[id].exit));
export const COMPLETION_ITEMS=Object.freeze(['coke','story-ball','laptop','panda-keys','silver-shovel','strange-key','dandelions','subs','kylian','lunch-bacon','lunch-eggs','lunch-ribeye'].filter(id=>ITEMS[id]));
export const cleanInteriorDiscoveries=ids=>[...new Set((Array.isArray(ids)?ids:[]).filter(id=>COMPLETION_INTERIORS.includes(id)))];
export const cleanItemDiscoveries=ids=>[...new Set((Array.isArray(ids)?ids:[]).filter(id=>COMPLETION_ITEMS.includes(id)))];
export function recordInterior(g,id){const d=g.adventure?.data;if(!d||!COMPLETION_INTERIORS.includes(id))return;d.interiorsDiscovered??=[];if(!d.interiorsDiscovered.includes(id))d.interiorsDiscovered.push(id);}
export function recordItem(g,id){const d=g.adventure?.data;if(!d||!COMPLETION_ITEMS.includes(id))return;d.itemsDiscovered??=[];if(!d.itemsDiscovered.includes(id))d.itemsDiscovered.push(id);}
export function recordAcquisition(g,event){for(const item of collectibleNotices(event))recordItem(g,item.id);}
export function syncCompletionDiscoveries(g){
 const d=g.adventure?.data;if(!d||!g.story||!g.treasure)return;
 if((g.pookie?.discovered||g.pookie?.following||d.discoveries.includes('pookie'))&&!d.wildlifeSeen.includes('rabbit'))d.wildlifeSeen.push('rabbit');
 recordInterior(g,g.interior);for(const item of g.inventory)recordItem(g,item.id);
 // Historical evidence remains reliable after handover, consumption or relocation.
 const story=g.story,trail=story.trail,follow=story.followup,sting=story.sting;
 if(story.phase==='complete'||story.hasBall)recordItem(g,'story-ball');
 if(trail.state.laptop||trail.state.keys||trail.phase==='complete'||story.audi.phase!=='available'||sting.started||sting.complete){recordItem(g,'laptop');recordItem(g,'panda-keys');recordInterior(g,'farm-office');}
 if(g.treasure.stage>=1)recordItem(g,'silver-shovel');if(g.treasure.stage>=3)recordItem(g,'strange-key');
 if(g.dandelionsPicked||d.discoveries.includes('flowers')||g.pookie?.following)recordItem(g,'dandelions');
 if(g.subsCollected>0)recordItem(g,'subs');if(g.homeCoke)recordItem(g,'coke');
 if(['carried','home'].includes(d.kylianState)||d.completed.kylian)recordItem(g,'kylian');
 const lunch=d.sundayLunch;if(lunch?.paid||['return','delivered-dialog','final-notify','final','complete'].includes(lunch?.phase)||d.completed['sunday-lunch'])for(const id of COMPLETION_ITEMS.filter(id=>id.startsWith('lunch-')))recordItem(g,id);
 for(const [discovery,id]of [['hiroji','hiroji'],['subshop','subshop'],['crossCave','cave']])if(d.discoveries.includes(discovery))recordInterior(g,id);
 if(story.phase!=='available')recordInterior(g,'home');
 if(['leave-grandma','police','police-dialog','leave-police','phone-wait','phone-alert','message','complete'].includes(follow.phase))recordInterior(g,'grandma');
 if(follow.state.transporterGone||story.audi.state.stationEntered||sting.started||sting.complete)recordInterior(g,'police');
 for(const p of TEA_BAG_REQUIREMENTS)if(p.scene!=='world'&&d.hiddenTeaBags.includes(p.id))recordInterior(g,p.scene);
}

// Observe the existing completed competitive session; never change race penalties or rewards.
export function recordCleanRaceVictory(g){
 const race=g.race,d=g.adventure?.data,p=race?.player;
 if(!d||d.cleanRaceVictory||race.phase!=='results'||!p?.finished||p.laps.length!==3||race.entrants.length<2||!race.entrants.every(e=>e.finished)||race.standings[0]!==p||p.penalty!==0||p.penalties.length||p.jumped||!Number.isFinite(p.raw)||p.raw<=0||p.total!==p.raw)return false;
 d.cleanRaceVictory=true;return true;
}

// On the road with Charlie in Act 1, or living in the front room in Act 2: she
// is one of the family either way, and never drops off the list again.
export const pookieBefriended=g=>!!(g.pookie?.following||g.pookie?.den);
