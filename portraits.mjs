import {warmPortraitMarkup,cachedPortraitSource} from './portrait-cache.mjs?v=71';
import {winterCast,portraitOf,HER_CLOTHES} from './brother-look.mjs?v=131';
import {animalPortraitHTML,animalSpecies,animalFaceSVG,ANIMAL_PORTRAITS} from './animal-portraits.mjs?v=148';
// Important spoken dialogue always uses a face. New speakers get a stable,
// individually coloured portrait in this same illustrated style, never an initial.
export const PORTRAIT_CAST={
 Blind:{id:'blind',src:'assets/portraits/blind.svg',skin:'#e7c3a4',hair:'#624735',eyes:'#827b69',shirt:'#9d8eac'},
 'Old man':{id:'kylian-owner',src:'assets/portraits/kylian-owner.svg',skin:'#e7c3a4',hair:'#c7c6bd',eyes:'#7b8b88',shirt:'#79858c',old:true},
 Lewis:{id:'lewis',src:'assets/lewis-portrait.svg',skin:'#f0cba6',hair:'#e8ce7e',eyes:'#58a6d3',shirt:'#d9b56f',glasses:true},
 Charlie:{id:'charlie',src:'assets/portraits/charlie.svg',skin:'#e7b68e',hair:'#49352e',eyes:'#8b9054',shirt:'#70c6cc',teen:true},
 Isaac:{id:'isaac',src:'assets/portraits/isaac.svg',skin:'#f0caa5',hair:'#a68158',eyes:'#815739',shirt:'#93b898',young:true,glasses:true},
 Grandma:{id:'grandma',src:'assets/portraits/grandma.svg',skin:'#e6bc9b',hair:'#ded5b8',eyes:'#73a69e',shirt:'#b99ac0',old:true,long:true},
 Stranger:{id:'stranger',src:'assets/portraits/stranger.svg',skin:'#c6a382',hair:'#161c28',eyes:'#9eac99',shirt:'#171d28',mask:true},
 Officer:{id:'officer',src:'assets/portraits/officer.svg',skin:'#c58e68',hair:'#3b302d',eyes:'#735a42',shirt:'#3b5475',cap:true},
 Clerk:{id:'clerk',src:'assets/portraits/clerk.svg',skin:'#f0c3a0',hair:'#7d5444',eyes:'#6c8f9c',shirt:'#7193ac',cap:true,glasses:true},
 'Desk Sergeant':{id:'sergeant',src:'assets/portraits/sergeant.svg',skin:'#bb926d',hair:'#9d9b90',eyes:'#685c4d',shirt:'#344b69',cap:true,old:true},
 Ravi:{id:'ravi',src:'assets/portraits/ravi.svg',skin:'#a56d4c',hair:'#29282c',eyes:'#493b31',shirt:'#c6949d',beard:true},
 'Sub Boss':{id:'sub-boss',src:'assets/portraits/sub-boss.svg',skin:'#c38b63',hair:'#45342c',eyes:'#695137',shirt:'#60a7a0',cap:true,beard:true},
 Host:{id:'host',src:'assets/portraits/host.svg',skin:'#dbab84',hair:'#704430',eyes:'#81976d',shirt:'#99afa1',long:true},
 Shopkeeper:{id:'shopkeeper',src:'assets/portraits/shopkeeper.svg',skin:'#8d604b',hair:'#343032',eyes:'#594332',shirt:'#8e9fba',glasses:true},
 Attendant:{id:'attendant',src:'assets/portraits/attendant.svg',skin:'#e2b58d',hair:'#aaa297',eyes:'#78919b',shirt:'#e2a270',cap:true,old:true},
 Pilot:{id:'pilot',src:'assets/portraits/pilot.svg',skin:'#a98062',hair:'#2c3039',eyes:'#7b8d8c',shirt:'#344b69',cap:true,headset:true},
 Noah:{id:'noah',src:'assets/portraits/noah.svg',skin:'#b18a6c',hair:'#493b2e',eyes:'#766c53',shirt:'#ae9bc2',young:true},
 Dad:{id:'dad',src:'assets/portraits/dad.svg',skin:'#e7b68e',hair:'#554238',eyes:'#8c925e',shirt:'#708da5',beard:true},
 Brian:{id:'brian',src:'assets/portraits/brian.svg',skin:'#e7bd94',hair:'#af8f58',eyes:'#7fa8b7',shirt:'#819da8',teen:true}
};
const DRESSED=['Lewis','Charlie','Isaac','Grandma','Dad'];
if(winterCast)Object.assign(PORTRAIT_CAST,{Guard:{id:'guard',src:'assets/portraits/guard.svg',skin:'#d3a07c',hair:'#5b4636',eyes:'#59707b',shirt:'#e9ecec',cap:true},Intercom:{id:'intercom',src:'assets/portraits/intercom.svg',skin:'#a9d8c4',hair:'#46535c',eyes:'#27323a',shirt:'#5d6b75'},'Recorded voice':{id:'recorded-voice',src:'assets/portraits/recorded-voice.svg',skin:'#a9d8c4',hair:'#27405c',eyes:'#27405c',shirt:'#3f5f80'},'Main officer':{...PORTRAIT_CAST.Officer},Chef:{id:'chef',src:'assets/portraits/chef.svg',skin:'#dba07a',hair:'#3b2a20',eyes:'#4c3a2c',shirt:'#f1efe8',old:true},Owner:{id:'scrap-owner',src:'assets/portraits/scrap-owner.svg',skin:'#cf9470',hair:'#5d5148',eyes:'#5c5136',shirt:'#a5774a',cap:true,old:true},'Troubled Father':{id:'troubled-father',src:'assets/portraits/winter/troubled-father.svg',skin:'#dba985',hair:'#5d402f',eyes:'#5a7486',shirt:'#4a6274'},Foreman:{id:'foreman',src:'assets/portraits/foreman.svg',skin:'#d9a07c',hair:'#8d8a82',eyes:'#5d6f78',shirt:'#eb8b39',old:true},Worker:{id:'worker',src:'assets/portraits/worker.svg',skin:'#9a6a4e',hair:'#2f2723',eyes:'#4b3427',shirt:'#eb8b39'},Driver:{id:'driver',src:'assets/portraits/driver.svg',skin:'#c99570',hair:'#3f322b',eyes:'#6b5a43',shirt:'#5b7f9c',cap:true},Dave:{id:'dave',src:'assets/portraits/dave.svg',skin:'#e3ab8b',hair:'#b8683a',eyes:'#5a86a0',shirt:'#f08a24',beard:true},Steve:{id:'steve',src:'assets/portraits/steve.svg',skin:'#d8a884',hair:'#4a3a30',eyes:'#6f7d4a',shirt:'#f08a24'},Mechanic:{id:'mechanic',src:'assets/portraits/mechanic.svg',skin:'#c98f68',hair:'#7d7770',eyes:'#5b6a58',shirt:'#35516b',old:true},'The Podfather':{id:'podfather',src:'assets/portraits/podfather.svg',skin:'#d59b6c',hair:'#1f1b1d',eyes:'#27343c',shirt:'#f3f1ea'},Official:{id:'official',src:'assets/portraits/official.svg',skin:'#efc3a2',hair:'#a86b3c',eyes:'#66808f',shirt:'#d9782f',cap:true},'Ice cream man':{id:'ice-cream-man',src:'assets/portraits/ice-cream-man.svg',skin:'#eab793',hair:'#c9c2b6',eyes:'#6d8a94',shirt:'#f6f3ea',old:true}});
if(winterCast)for(const name of DRESSED)PORTRAIT_CAST[name].src=portraitOf(name.toLowerCase());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function faceSVG(name,d){
 const skin=d.skin,hair=d.hair,eyes=d.eyes,shirt=d.shirt;
 const head=d.young?'M26 35q0-21 22-21t22 21v16q-1 23-22 23T26 51z':d.teen?'M25 33q0-22 23-22t23 22v17q-3 24-23 25T25 50z':'M25 33q0-22 23-22t23 22v18q-2 25-23 25T25 51z';
 const eyeMarkup=`<g fill="#fff4e5"><ellipse cx="37" cy="47" rx="5" ry="4"/><ellipse cx="59" cy="47" rx="5" ry="4"/></g><g fill="${eyes}"><circle cx="37" cy="47" r="3.3"/><circle cx="59" cy="47" r="3.3"/></g><g fill="#303940"><circle cx="37" cy="47" r="1.6"/><circle cx="59" cy="47" r="1.6"/></g><g fill="#fff7eb"><circle cx="36" cy="46" r=".8"/><circle cx="58" cy="46" r=".8"/></g>`;
 let detail=d.mask?`<path d="M21 44q-1-35 27-35t27 35v34H21z" fill="#151c27" stroke="#35404c" stroke-width="2"/><path d="M28 41q20-7 40 0v13q-20 7-40 0z" fill="${skin}"/>${eyeMarkup}<path d="M27 55q21 9 42 0M48 58v18" fill="none" stroke="#35404c" stroke-width="1.5"/>`:`<ellipse cx="25" cy="47" rx="5" ry="8" fill="${skin}"/><ellipse cx="71" cy="47" rx="5" ry="8" fill="${skin}"/><path d="${head}" fill="${skin}" stroke="#916e5e" stroke-width="1.5"/><path d="M23 42V27q5-20 27-17 20 0 24 20l-5 13-5-15-9 6-2-10-12 11-3-7-10 16z" fill="${hair}" stroke="#53483e" stroke-opacity=".35" stroke-width="2"/>${d.long?`<path d="M24 31q-9 34-4 43l12-9V35M71 31q10 33 5 43L64 64V35" fill="${hair}"/>`:''}<path d="m31 41 12-1m11 0 11 1" stroke="${hair}" stroke-width="2.5" stroke-linecap="round"/>${eyeMarkup}<path d="m47 49-2 8 5 1m-10 6q8 5 16-1" fill="none" stroke="#9c6c58" stroke-width="1.8" stroke-linecap="round"/>${d.beard?`<path d="M28 57q3 20 20 20t20-20l-7 8-13 4-13-4z" fill="${hair}" opacity=".8"/>`:''}${d.old?'<g fill="none" stroke="#a68e7d" stroke-width="1.3"><path d="M32 31h30m-28 5h26M27 47l-4-2m4 6-4 2m47-6 4-2m-4 6 4 2M32 59l-3 7m35-7 3 7"/></g>':''}${d.glasses?'<g fill="none" stroke="#46515d" stroke-width="2.2"><rect x="28" y="41" width="18" height="14" rx="5"/><rect x="50" y="41" width="18" height="14" rx="5"/><path d="M46 46q2-2 4 0m-22-1-5-2m45 2 5-2"/></g>':''}`;
 if(d.cap&&!d.mask)detail+='<path d="M24 29q2-23 25-22t24 22z" fill="#35475d" stroke="#273547" stroke-width="2"/><path d="M22 28q25 9 53 0l-5 9q-22 5-44-1z" fill="#26374b"/><path d="m44 15 4-3 4 3-1 7h-6z" fill="#d5bc82"/>';
 if(d.headset)detail+='<path d="M22 46V30q25-25 51 0v20" fill="none" stroke="#27363c" stroke-width="4"/><path d="M72 48v13l-17 3" fill="none" stroke="#343b44" stroke-width="3"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${esc(name)} portrait"><defs><clipPath id="portrait-circle"><circle cx="48" cy="48" r="48"/></clipPath></defs><g clip-path="url(#portrait-circle)"><path fill="#afc7c5" d="M0 0h96v96H0z"/><path d="M15 100V86q0-20 33-20t33 20v14" fill="${shirt}" stroke="#465867" stroke-width="2"/><path d="M38 65v10q10 10 20 0V65" fill="${skin}"/>${detail}<path d="m30 81 12 7 6-5 7 5 12-7" fill="none" stroke="#f8e2c4" stroke-opacity=".35" stroke-width="2"/></g></svg>`;
}
function makePortraitHTML(name,role='',extra={}){
 const animal=animalPortraitHTML(name,extra);if(animal)return animal;
 if(extra?.kit==='larry')return `<img src="${cachedPortraitSource('assets/portraits/winter/larry.svg?v=119')}" alt="Lewis, in a hard hat that is too big for him">`;
 if(extra?.kit==='larry-real')return `<img src="${cachedPortraitSource('assets/portraits/winter/larry-real.svg?v=133')}" alt="${name==='Larry'?'Larry':'A worker'}, having a very bad week">`;
 if(extra?.kit==='crying')return `<img src="${cachedPortraitSource('assets/portraits/winter/isaac-crying.svg?v=121')}" alt="Isaac, crying his eyes out">`;
 const canonical=Object.keys(PORTRAIT_CAST).find(k=>k.toLowerCase()===name.toLowerCase())||name,alias=Object.hasOwn(PORTRAIT_CAST,canonical)&&['Guard','Main officer'].includes(canonical)?canonical:/stranger|criminal|guard|bad guy/i.test(name)?'Stranger':/helicopter|pilot/i.test(name)?'Pilot':canonical==='Officer'&&['A FAMILIAR CAR','BOROUGH POLICE'].includes(role)?'Clerk':canonical,design=Object.hasOwn(PORTRAIT_CAST,alias)?PORTRAIT_CAST[alias]:null;
 if(winterCast&&DRESSED.includes(alias))return `<img src="${cachedPortraitSource(portraitOf(alias.toLowerCase())+'?v=112')}" alt="${esc(name)} portrait">`;
 if(alias==='Lewis')return '<img src="assets/lewis-portrait.svg?v=71" alt="Lewis, with blonde hair, blue eyes and glasses">';
 if(design)return `<img src="${cachedPortraitSource(design.src+'?v=71')}" alt="${esc(name)} portrait">`;
 let hash=0;for(const letter of name)hash=(hash*31+letter.charCodeAt(0))>>>0;
 const skins=['#e8bc99','#c18d69','#986747','#d4a27e'],hairs=['#49352e','#897355','#30313a','#b4a99a'],shirts=['#929db8','#b394a9','#78a89b','#ad9f75'];
 return '<img alt="'+esc(name)+' portrait" src="data:image/svg+xml,'+encodeURIComponent(faceSVG(name,{skin:skins[hash%4],hair:hairs[(hash>>>2)%4],eyes:'#7c8173',shirt:shirts[(hash>>>4)%4],glasses:hash%3===0}))+'">';
}

const markupCache=new Map(),entries=new Map();
const portraitKey=(name,role,extra)=>JSON.stringify([name,role,animalSpecies(name,extra),extra?.kit||'',HER_CLOTHES.home&&name==='Grandma']);
export function portraitHTML(name,role='',extra={}){
 const key=portraitKey(name,role,extra);if(!markupCache.has(key))markupCache.set(key,makePortraitHTML(name,role,extra));return markupCache.get(key);
}
function portraitEntry(name,role='',extra={}){
 const key=portraitKey(name,role,extra);if(entries.has(key))return entries.get(key);
 const species=animalSpecies(name,extra),design=PORTRAIT_CAST[name]||(/stranger|criminal|guard/i.test(name)?PORTRAIT_CAST.Stranger:PORTRAIT_CAST.Officer);
 const fallback='data:image/svg+xml,'+encodeURIComponent(species?animalFaceSVG(species):faceSVG(name,design));
 const entry=warmPortraitMarkup(portraitHTML(name,role,extra),fallback);entries.set(key,entry);return entry;
}
export function prepareDialoguePortraits(lines){const batch=lines.map(([name,role,,extra])=>portraitEntry(name,role,extra));return {ready:batch.every(e=>e.ready),promise:Promise.all(batch.map(e=>e.promise))};}
export function mountPortrait(container,name,role='',extra={}){
 const entry=portraitEntry(name,role,extra);if(!entry.ready)return false;
 if(entry.image){entry.image.alt=name+(animalSpecies(name,extra)?' — '+animalSpecies(name,extra)+' face':'')+' portrait';if(container.firstElementChild!==entry.image)container.replaceChildren(entry.image);}
 return true;
}
export function preloadPortraits(){return prepareDialoguePortraits([...Object.keys(PORTRAIT_CAST).map(name=>[name,'','']),...Object.keys(ANIMAL_PORTRAITS).map(species=>[species,'','',{species}])]).promise;}
