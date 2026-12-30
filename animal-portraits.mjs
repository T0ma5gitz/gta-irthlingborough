import {KYLIAN_FACE} from './kylian-portrait.mjs?v=33';
import {GLOBO_SVG} from './globo-art.mjs?v=71';
// Future animal dialogue supplies {species: 'horse'} (or a registered alias).
// It must never fall through to the illustrated human-speaker fallback.
export const ANIMAL_PORTRAITS={
 dog:{src:'assets/portraits/animals/dog.svg',aliases:['kylian','dog']},
 duck:{src:'assets/portraits/animals/duck.svg',aliases:['duck','mallard']},
 swan:{src:'assets/portraits/animals/swan.svg',aliases:['swan']},
 muntjac:{src:'assets/portraits/animals/muntjac.svg',aliases:['muntjac','deer','muntjac deer']},
 horse:{src:'assets/portraits/animals/horse.svg',aliases:['horse','pony']},
 rabbit:{src:'assets/portraits/animals/pookie.webp',aliases:['pookie','rabbit','bunny']},
 frog:{src:'assets/portraits/animals/frog.svg',aliases:['frog','toad']},
 globglogabgalab:{src:'assets/portraits/animals/globglogabgalab.svg',aliases:['globglogabgalab']}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eye=(x,y,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#25343c"/><circle cx="${x-1}" cy="${y-1}" r="1.2" fill="#fff7e8"/>`;
export function animalFaceSVG(species){
 let face;
 if(species==='dog')face=KYLIAN_FACE;
 else if(species==='duck')face=`<path d="M19 96q0-21 29-21t29 21" fill="#8a9587"/><ellipse cx="48" cy="45" rx="29" ry="31" fill="#507c69" stroke="#3b5e56" stroke-width="2"/><path d="M27 29q11-14 27-11" fill="none" stroke="#77a482" stroke-width="5" stroke-linecap="round"/>${eye(35,43)}${eye(61,43)}<ellipse cx="48" cy="62" rx="27" ry="11" fill="#e0ae65" stroke="#aa7d4c" stroke-width="2"/><path d="M24 63q24 9 48 0" fill="none" stroke="#82664c" stroke-width="1.8"/><path d="M37 77h22" stroke="#eee0c5" stroke-width="5"/>`;
 else if(species==='swan')face=`<path d="M28 100q1-30 4-44h32q4 21 5 44" fill="#ece7d5"/><path d="M24 46q-2-35 24-35t24 35q0 25-24 28T24 46" fill="#f5efdf" stroke="#bec3bd" stroke-width="2"/><path d="M28 44q9-6 14 7l-4 10-12-6m42-11q-9-6-14 7l4 10 12-6" fill="#303e43"/>${eye(34,43,3)}${eye(62,43,3)}<path d="m48 51 15 10-15 20-15-20z" fill="#df9a59" stroke="#a9704c" stroke-width="1.5"/><ellipse cx="48" cy="53" rx="8" ry="6" fill="#29383d"/><path d="M48 63v12" stroke="#aa774f" stroke-width="1.5"/>`;
 else if(species==='muntjac')face=`<path d="M28 34 6 13q-6 32 26 32m36-11 22-21q6 32-26 32" fill="#b78c6c" stroke="#735d51" stroke-width="2"/><path d="M23 32 12 21q1 17 16 18m45-7 11-11q-1 17-16 18" fill="#d7b298"/><path d="M26 30q22-20 44 0l-4 35q-3 21-18 21T30 65z" fill="#a77f60" stroke="#755e50" stroke-width="2"/><path d="m36 25 5 18m19-18-5 18" stroke="#574f42" stroke-width="5" stroke-linecap="round"/>${eye(35,48)}${eye(61,48)}<ellipse cx="48" cy="72" rx="18" ry="14" fill="#ceb18d"/><ellipse cx="48" cy="67" rx="9" ry="6" fill="#34423f"/><path d="M48 73v5m-7 0q7 6 14 0" fill="none" stroke="#746453" stroke-width="1.5"/>`;
 else if(species==='horse')face=`<path d="M25 31 24 2q20 3 19 28m11 0Q53 5 71 2l-1 32" fill="#aa8064" stroke="#6d5b52" stroke-width="2"/><path d="m30 12 7 17m26-17-4 17" stroke="#c9aa91" stroke-width="4"/><path d="M25 27q23-18 46 0l-6 44q-3 19-17 19T31 71z" fill="#ae8566" stroke="#705c50" stroke-width="2"/><path d="M22 30q1-21 27-21 19-1 24 16L57 20 43 39l-8-14z" fill="#534c43"/><path d="m48 33-4 22 9 1-3-23" fill="#e3d5b9"/>${eye(35,48,3.8)}${eye(61,48,3.8)}<ellipse cx="48" cy="75" rx="22" ry="15" fill="#cfac87" stroke="#9b7e65" stroke-width="1.5"/><ellipse cx="37" cy="71" rx="4" ry="3" fill="#74604f"/><ellipse cx="59" cy="71" rx="4" ry="3" fill="#74604f"/><path d="M36 81q12 5 24 0" stroke="#8c7059" stroke-width="1.7" fill="none"/>`;
 else if(species==='rabbit')face=`<path d="M24 48Q7-5 25 0q17 2 16 43m12 0Q53 0 71 0q19-2 1 48" fill="#4d5660" stroke="#303e4c" stroke-width="2"/><path d="M29 37q-8-25-5-28m41 28q9-26 6-28" fill="none" stroke="#b397a6" stroke-width="6" stroke-linecap="round"/><ellipse cx="48" cy="62" rx="32" ry="29" fill="#66717c" stroke="#3e4b56" stroke-width="2"/><path d="M20 55q4-18 22-20l2 29-20 9" fill="#414b57"/>${eye(33,56,4.8)}${eye(63,56,4.8)}<ellipse cx="38" cy="74" rx="13" ry="9" fill="#8b969e"/><ellipse cx="58" cy="74" rx="13" ry="9" fill="#8b969e"/><path d="m42 67 6 5 6-5q-6-5-12 0" fill="#c49aab"/><path d="M48 72v6m-5 1 5-2 5 2M26 71 8 68m18 9L7 80m63-9 18-3m-18 9 19 3" fill="none" stroke="#c4c7c5" stroke-width="1.3"/>`;
 else if(species==='frog')face=`<ellipse cx="48" cy="60" rx="39" ry="27" fill="#7da97e" stroke="#53795f" stroke-width="2"/><circle cx="26" cy="33" r="17" fill="#94ba87" stroke="#5c8265" stroke-width="2"/><circle cx="70" cy="33" r="17" fill="#94ba87" stroke="#5c8265" stroke-width="2"/><circle cx="26" cy="32" r="11" fill="#e5d9a6"/><circle cx="70" cy="32" r="11" fill="#e5d9a6"/>${eye(26,32,6)}${eye(70,32,6)}<path d="M21 61q27 24 54 0" stroke="#426b55" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="40" cy="51" r="1.5" fill="#537c60"/><circle cx="56" cy="51" r="1.5" fill="#537c60"/><ellipse cx="21" cy="58" rx="7" ry="3" fill="#a0bd8a"/><ellipse cx="75" cy="58" rx="7" ry="3" fill="#a0bd8a"/>`;
 else if(species==='globglogabgalab')face=`<g transform="translate(-67 -80) scale(1.65)">${GLOBO_SVG}</g>`;
 else face=`<path d="m23 39-7-28 25 17m14 0 25-17-7 28" fill="#b2977c" stroke="#756956" stroke-width="2"/><ellipse cx="48" cy="57" rx="30" ry="31" fill="#bfa58a" stroke="#756956" stroke-width="2"/>${eye(34,50)}${eye(62,50)}<ellipse cx="48" cy="70" rx="20" ry="13" fill="#e1cdb1"/><path d="m42 64 6 6 6-6z" fill="#414b48"/><path d="M48 70v7" stroke="#756956" stroke-width="2"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${esc(species==='rabbit'?'bunny':species)} face portrait"><defs><clipPath id="animal-circle"><circle cx="48" cy="48" r="48"/></clipPath></defs><g clip-path="url(#animal-circle)"><path fill="#afc7c5" d="M0 0h96v96H0z"/>${face}</g></svg>`;
}
export function animalSpecies(name,extra={}){
 const explicit=extra?.species||extra?.creature;if(typeof explicit==='string'&&explicit)return explicit.toLowerCase();
 const normalized=String(name).trim().toLowerCase();return Object.keys(ANIMAL_PORTRAITS).find(id=>ANIMAL_PORTRAITS[id].aliases.includes(normalized))||null;
}
export function animalPortraitHTML(name,extra={}){
 const id=animalSpecies(name,extra);if(!id)return '';
 const src=ANIMAL_PORTRAITS[id]?.src;return src?`<img src="${src}?v=71" alt="${esc(name)} — ${esc(id==='rabbit'?'bunny':id)} face portrait">`:`<img src="data:image/svg+xml,${encodeURIComponent(animalFaceSVG(id))}" alt="${esc(name)} — ${esc(id==='rabbit'?'bunny':id)} animal portrait">`;
}
