import {ACT} from './act.mjs?v=112';
import {GLOBO_SVG} from './globo-art.mjs?v=71';
export const SPECIES={duck:{name:'Duck',text:'Treats every puddle like a private driveway.'},swan:{name:'Swan',text:'Runs the lakes. Has never attended a parish meeting.'},muntjac:{name:'Muntjac',text:'A tiny deer with absolutely no time for your school run.'},horse:{name:'Horse',text:'Proper horsepower. Completely uninterested in petrol.'},rabbit:{name:'Bunny',text:'Pookie. Small passenger, strict dandelion policy.'},frog:{name:'Frog',text:'A lakeside vocalist with exactly one hit.'},globglogabgalab:{name:'Globglogabgalab',text:'A mysterious creature. Approach with caution.'}};
// Act 2's own. Never counted towards anything in Act 1.
export const LEGENDS=ACT<2?{}:{nennie:{name:'Nennie',text:'Lives in the Nene. Would rather you didn’t mention it.'}};
export const ALL_SPECIES={...SPECIES,...LEGENDS};
export const cleanSpecies=raw=>[...new Set((Array.isArray(raw)?raw:[]).filter(id=>Object.hasOwn(SPECIES,id)||id==='nennie'))];
export class WildlifeCompendium {
 constructor(profile){this.profile=profile;profile.wildlifeSeen=cleanSpecies(profile.wildlifeSeen);this.noticeClock=0;}
 get seen(){return Object.keys(SPECIES).filter(id=>this.profile.wildlifeSeen.includes(id));}
 has(id){return this.profile.wildlifeSeen.includes(id);}
 // Everything there is a picture of, wherever it counts.
 get known(){return Object.keys(ALL_SPECIES).filter(id=>this.has(id));}
 discover(id,g){
  if(!Object.hasOwn(ALL_SPECIES,id)||this.has(id))return false;
  this.profile.wildlifeSeen.push(id);g.emit('wildlifeDiscovery',{species:[id],notify:true});g.emit('save');return true;
 }
 // Ordinary wildlife is registered exclusively by a successful action, never proximity.
 observe(){return false;}

}
const art={
 nennie:'<path d="M8 98q30-9 62 0t62 0v16H8z" fill="#5f9db0"/><path d="M82 100q3-31 23-31t22 31z" fill="#2f625e"/><path d="M66 100q3-20 15-20t14 20z" fill="#3b756e"/><path d="M30 102c-2-26 22-34 14-62l17-4c10 34-8 42-6 66z" fill="#2f625e"/><path d="M37 101c0-22 18-32 13-56" stroke="#a9d3bd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><path d="m45 28-3-12m13 11 1-13" stroke="#1d4244" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="15" r="3.5" fill="#4f8f84"/><circle cx="56" cy="13" r="3.5" fill="#4f8f84"/><ellipse cx="45" cy="38" rx="24" ry="14" fill="#2f625e"/><ellipse cx="42" cy="33" rx="15" ry="5" fill="#4f8f84"/><circle cx="44" cy="34" r="5.6" fill="#f6efc6"/><circle cx="42" cy="35" r="2.7" fill="#16211f"/><path d="M23 43q9 6 20 2" stroke="#16302f" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="25" cy="37" r="1.7" fill="#16302f"/><path d="M10 103q14-6 28 0t28 0 28 0 28 0" stroke="#e4f5fa" stroke-width="3" fill="none" stroke-linecap="round"/>',
 globglogabgalab:GLOBO_SVG,
 duck:'<ellipse cx="66" cy="74" rx="33" ry="22" fill="#b0a08b"/><ellipse cx="60" cy="76" rx="19" ry="12" fill="#8c9588"/><circle cx="93" cy="56" r="17" fill="#547f71"/><path d="m103 57 23 5-22 6" fill="#dda769"/><circle cx="98" cy="51" r="2.7" fill="#293944"/>',
 swan:'<ellipse cx="61" cy="83" rx="36" ry="23" fill="#f0e5ce"/><path d="M81 82c29-4-4-32 11-48 10-12 24-1 18 10" stroke="#f0e5ce" stroke-width="15" fill="none" stroke-linecap="round"/><path d="m109 37 17 8-18 3" fill="#dca66a"/><circle cx="108" cy="34" r="2.5" fill="#34434e"/><path d="m37 83 25-13 15 13" stroke="#c9c8bd" stroke-width="3" fill="none"/>',
 muntjac:'<path d="m44 87-5 29m34-29 5 29" stroke="#706265" stroke-width="7"/><ellipse cx="60" cy="77" rx="34" ry="20" fill="#a67b61"/><path d="m80 73 8-31 18 8-8 36z" fill="#b89170"/><path d="m90 48-9-25 17 14m2 7 15-18-3 24" fill="#c5a17e"/><circle cx="101" cy="54" r="3" fill="#35414b"/><ellipse cx="106" cy="66" rx="10" ry="7" fill="#9b755e"/>',
 horse:'<path d="m36 90-3 27m43-27 7 27" stroke="#665553" stroke-width="9"/><ellipse cx="58" cy="76" rx="36" ry="24" fill="#a9856b"/><path d="m75 69 4-34 15-14 11 35-6 32z" fill="#b38e70"/><path d="m80 36 2-19 9 11m4 4 7-14 2 26" fill="#b8987d"/><path d="m79 35-10 30m-43 8L13 98" stroke="#5f5551" stroke-width="8"/><ellipse cx="107" cy="64" rx="12" ry="10" fill="#c5aa87"/><circle cx="99" cy="43" r="3" fill="#35404a"/>',
 rabbit:'<ellipse cx="66" cy="83" rx="31" ry="25" fill="#58616c"/><circle cx="93" cy="69" r="20" fill="#747f88"/><ellipse cx="83" cy="35" rx="9" ry="27" fill="#697580"/><ellipse cx="105" cy="36" rx="8" ry="27" fill="#4d5a68"/><path d="m83 18 1 31m21-28v28" stroke="#b89aa6" stroke-width="4"/><circle cx="100" cy="65" r="3" fill="#202f3d"/><circle cx="36" cy="87" r="10" fill="#939b9e"/><ellipse cx="93" cy="103" rx="16" ry="6" fill="#969c9e"/>',
 frog:'<path d="m42 84-18 14 15 12m49-26 18 14-13 12" stroke="#629572" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="65" cy="78" rx="34" ry="26" fill="#81ae7d"/><circle cx="46" cy="55" r="13" fill="#a8c88f"/><circle cx="84" cy="55" r="13" fill="#a8c88f"/><circle cx="46" cy="54" r="5" fill="#31483f"/><circle cx="84" cy="54" r="5" fill="#31483f"/><path d="M48 80q17 15 34 0" stroke="#527d63" stroke-width="3" fill="none"/>'
};
export function animalPicture(id){return Object.hasOwn(ALL_SPECIES,id)?`<svg viewBox="0 0 140 132" role="img" aria-label="${ALL_SPECIES[id].name}"><ellipse cx="69" cy="116" rx="49" ry="8" fill="#284e4b25"/>${art[id]}</svg>`:'';}
export function wildlifeJournal(g){const seen=g.compendium.known;return `<p class="journal-intro">The local wildlife. ${g.compendium.seen.length} of ${Object.keys(SPECIES).length} species discovered. Get close and use the action button to say hello.</p><div class="journal-grid wildlife-grid">${seen.map(id=>`<article class="journal-card wildlife-card"><div class="wildlife-picture">${animalPicture(id)}</div><h3>${ALL_SPECIES[id].name}</h3><p>${ALL_SPECIES[id].text}</p></article>`).join('')||'<div class="journal-empty">No field notes yet.<br>Approach wildlife on foot, then use the action button.</div>'}</div>`;}
