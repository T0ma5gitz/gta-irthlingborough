// Act 2's own tally, kept apart from Act 1's. Act 1's 100% is never touched.
import {ACT} from './act.mjs?v=112';
import {LEGENDS} from './compendium.mjs?v=148';
import {EAST_TEA} from './tea-bags-east.mjs?v=148';
import {NOOKS} from './nooks.mjs?v=142';
import {PLACES} from './east-places.mjs?v=148';
import {jobGroup} from './odd-jobs-two.mjs?v=145';
import {INTERIORS} from './interiors.mjs?v=149';
import {ACT_TWO_ROOMS} from './completion-discoveries.mjs?v=149';
import {MEMORIES,recreated} from './memories.mjs?v=149';
const TITLES={power:'Nene Power',prison:'HMP Nene View'};
export const EAST_PLACES=PLACES.filter(p=>p.name).map(p=>({...p.area,id:p.id,name:TITLES[p.id]||p.name.toLowerCase().replace(/(^|[ -])[a-z]/g,s=>s.toUpperCase())}));
export const ACT_TWO_MISSIONS=['Visiting Time','You Alright, Larry?','Do Not Pull','A Day at the Pod','Grand Theft Grandma'];
export const ACT_TWO_NAMES={charlie:'Charlie',lewis:'Lewis',isaac:'Isaac'};
export const cleanSeen=ids=>new Set((Array.isArray(ids)?ids:[]).filter(id=>EAST_PLACES.some(p=>p.id===id)||ACT_TWO_ROOMS.includes(id)));
// Standing in a place is finding it. Returns anything found just now.
export function lookAround(family,g){
 if(ACT<2||g.circuit.active)return null;
 if(g.interior){if(ACT_TWO_ROOMS.includes(g.interior)&&!family.seen.has(g.interior)){family.seen.add(g.interior);return {id:g.interior,room:true,name:INTERIORS[g.interior].name};}return null;}
 const p=g.actor;if(p.x<7900)return null;
 for(const place of EAST_PLACES)if(!family.seen.has(place.id)&&p.x>place.x-20&&p.x<place.x+place.w+20&&p.y>place.y-20&&p.y<place.y+place.h+20){family.seen.add(place.id);return {id:place.id,name:place.name};}
 return null;
}
export function actTwoGroups(g){
 const beasts=Object.keys(LEGENDS).filter(id=>g.compendium.has(id)),f=g.family,passed=g.story?.two?.state.passed||[],places=EAST_PLACES.filter(p=>f.seen.has(p.id)),rooms=ACT_TWO_ROOMS.filter(id=>f.seen.has(id)),met=Object.keys(ACT_TWO_NAMES).filter(id=>f.met.has(id)),ways=NOOKS.filter(n=>f.nooks.has(n.id)),tea=EAST_TEA.filter(p=>(g.adventure.data.hiddenTeaBags||[]).includes(p.id));
 return [
  {id:'act2-story',icon:'🎯',title:'Story',n:passed.length,total:ACT_TWO_MISSIONS.length,list:ACT_TWO_MISSIONS.map(m=>passed.includes(m)?[m,'','Passed','done']:['???','','Still to come','unknown'])},
  jobGroup(g),
  {id:'act2-brothers',icon:'👟',title:'Brothers played',n:met.length,total:3,list:Object.entries(ACT_TWO_NAMES).map(([id,name])=>[name,'',f.met.has(id)?'Played':'Not yet',f.met.has(id)?'done':''])},
  {id:'act2-places',icon:'🌉',title:'Over the river',n:places.length,total:EAST_PLACES.length,list:places.map(p=>[p.name,'','Found','done']),rest:'place'},
  {id:'act2-rooms',icon:'🚪',title:'New interiors',n:rooms.length,total:ACT_TWO_ROOMS.length,list:rooms.map(id=>[INTERIORS[id].name,'','Visited','done']),rest:'door'},
  {id:'act2-ways',icon:'🕳️',title:'Isaac’s ways in',n:ways.length,total:NOOKS.length,list:ways.map(n=>[n.name,'','Found','done']),rest:'way in',many:'ways in'},
  {id:'act2-tea',icon:'🫖',title:'Hidden tea bags',n:tea.length,total:EAST_TEA.length,list:tea.map(p=>[p.name,'','Found','done']),rest:'tea bag'},
  {id:'act2-wildlife',icon:'🐾',title:'Wildlife',n:beasts.length,total:Object.keys(LEGENDS).length,list:beasts.map(id=>[LEGENDS[id].name,LEGENDS[id].text,'Met','done']),rest:'creature'},
  {id:'act2-memories',icon:'📷',title:'Memories recreated',n:recreated(g).length,total:MEMORIES.length,list:recreated(g).map(m=>[m.clue,'','Recreated','done']),rest:'memory',many:'memories'}
 ];
}
export function actTwoProgress(g){const groups=actTwoGroups(g),done=groups.reduce((n,x)=>n+x.n,0),total=groups.reduce((n,x)=>n+x.total,0);return {done,total,percent:Math.floor(done/total*100)};}
