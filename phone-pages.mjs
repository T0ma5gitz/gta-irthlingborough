// The pages that used to be spread over the journal, map, sound and pause
// screens. Everything here only reads the game; Handset handles the taps.
import {completionProgress} from './expansion-view.mjs?v=161';
import {actTwoGroups,actTwoProgress} from './act-two.mjs?v=161';
import {COMPLETION_INTERIORS,COMPLETION_ITEMS,pookieBefriended} from './completion-discoveries.mjs?v=161';
import {INTERIORS} from './interiors.mjs?v=161';
import {inventoryItem} from './inventory.mjs?v=161';
import {SPECIES} from './compendium.mjs?v=148';
import {teaBagProgress} from './tea-bags.mjs?v=148';
import {ODD_JOBS} from './odd-jobs.mjs?v=118';
import {DISCOVERIES} from './adventure.mjs?v=161';
import {chipsLost} from './chips-easter-egg.mjs?v=148';
import {missionNames} from './story.mjs?v=161';
import {RACE_IDS,LAP_TARGETS,clubRecord,raceTime,raceVehicleInfo} from './circuit.mjs?v=161';
import {routeMetres} from './map-places.mjs?v=161';
import {direction} from './vehicle-locator.mjs?v=161';
export const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const row=(action,title,sub='',extra='')=>'<button class="hs-row" data-go="'+safe(action)+'" '+extra+'><strong>'+safe(title)+'</strong><small>'+safe(sub)+'</small><b>›</b></button>';
export const para=t=>'<p>'+safe(t)+'</p>';
export const back=(to,label=to)=>'<button class="hs-back" data-go="'+safe(to)+'"><b>‹</b>'+safe(label)+'</button>';
const meter=(n,total)=>'<progress max="'+(total||1)+'" value="'+n+'"></progress>';
const note=(title,text,state='',tone='')=>'<div class="hs-note '+tone+'"'+(tone==='unknown'?'':' data-mark="'+safe(title+'|'+state)+'"')+'><div><strong>'+safe(title)+'</strong>'+(text?'<p>'+safe(text)+'</p>':'')+'</div>'+(state?'<small>'+safe(state)+'</small>':'')+'</div>';
const metres=(a,b)=>Math.round(Math.hypot(a.x-b.x,a.y-b.y)*.24);
export const whereabouts=(me,p)=>{const m=metres(me,p);return m<25?'You are here':m+' m '+direction(me,p);};

// ---- Progression ---------------------------------------------------------
export function progressGroups(g){
 const d=g.adventure.data,t=teaBagProgress(g),w=g.woodenSigns.progress,count=list=>list.filter(Boolean).length;
 const missions=[g.story.phase==='complete',g.story.followup.phase==='complete',g.story.trail.phase==='complete',g.story.audi.phase==='complete',g.story.sting.complete];
 const next=missions.indexOf(false),known=d.discoveries.filter(k=>DISCOVERIES[k]);
 const rooms=COMPLETION_INTERIORS.filter(k=>d.interiorsDiscovered?.includes(k)),items=COMPLETION_ITEMS.filter(k=>d.itemsDiscovered?.includes(k));
 const more=(n,total,one,many=one+'s')=>n<total?[note('???',(total-n)+' more '+(total-n===1?one:many)+' out there somewhere.','','unknown')]:[];
 return [
  {id:'story',icon:'🎯',title:'Story',n:count(missions),total:5,
   page:()=>missions.map((done,i)=>note((i+1)+'. '+(done||i===next?missionNames[i+1]:'???'),'',done?'Passed':i===next?'Next up':'Locked',done?'done':i===next?'':'unknown'))},
  {id:'jobs',icon:'📋',title:'Odd jobs',n:Object.keys(ODD_JOBS).filter(k=>d.completed[k]).length,total:Object.keys(ODD_JOBS).length,
   page:()=>[...Object.entries(ODD_JOBS).filter(([k])=>d.oddJobsAccepted.includes(k)||d.completed[k]).map(([k,j])=>note(j.title,j.description,d.completed[k]?'Completed':'Active',d.completed[k]?'done':'')+(k==='sunday-lunch'&&d.sundayLunch?.phase==='failed'&&!d.completed[k]?row('lunch-retry','Try again','Grandma is waiting'):'')),
    ...(Object.keys(ODD_JOBS).every(k=>d.completed[k])?[]:[para('Explore the borough to discover Odd Jobs.')])]},
  {id:'discoveries',icon:'🔎',title:'Discoveries',n:known.filter(k=>k!=='pookie').length+Number(pookieBefriended(g)),total:Object.keys(DISCOVERIES).length,
   page:()=>[...known.map(k=>{const crew=k==='pookie'&&pookieBefriended(g);return note(DISCOVERIES[k].title,crew?'Fed, befriended and officially part of the crew. Always happy to chat.':DISCOVERIES[k].text,k==='pookie'?(crew?'Crew':'Hungry'):'',crew||k!=='pookie'?'done':'');}),...more(known.length,Object.keys(DISCOVERIES).length,'surprise')]},
  {id:'wildlife',icon:'🐾',title:'Wildlife',n:g.compendium.seen.length,total:Object.keys(SPECIES).length,
   page:()=>[...g.compendium.seen.map(k=>note(SPECIES[k].name,SPECIES[k].text,'Met','done')),para('Get close on foot and say hello.'),row('Compendium','Open Compendium')]},
  {id:'signs',icon:'🪧',title:'Sign of the Times',n:w.destroyed,total:w.total,
   page:()=>[note(w.destroyed+' of '+w.total+' signs destroyed','Knock over the little wooden direction signs around the borough. Each one counts once.',w.complete?'All done!':'',w.complete?'done':'')]},
  {id:'tea',icon:'🫖',title:'Tea bags',n:t.collected,total:t.total,
   page:()=>[note(t.collected+' of '+t.total+' tea bags found','Dad’s missing teabags are scattered throughout the borough. Walk into a teabag to collect it.',t.complete?'All done!':'',t.complete?'done':'')]},
  {id:'interiors',icon:'🏠',title:'Interiors',n:rooms.length,total:COMPLETION_INTERIORS.length,
   page:()=>[...rooms.map(k=>note(INTERIORS[k].name,'','Visited','done')),...more(rooms.length,COMPLETION_INTERIORS.length,'door')]},
  {id:'items',icon:'🎒',title:'Unique items',n:items.length,total:COMPLETION_ITEMS.length,
   page:()=>[...items.map(k=>note(inventoryItem(k).name,inventoryItem(k).text,'Found','done')),...more(items.length,COMPLETION_ITEMS.length,'item')]},
  {id:'race',icon:'🏁',title:'Clean race victory',n:Number(d.cleanRaceVictory===true),total:1,
   page:()=>[note('Win one cleanly','Win a three-lap race at Whilton Mill without a single penalty.',d.cleanRaceVictory?'Done':'',d.cleanRaceVictory?'done':'')]},
  {id:'chips',icon:'🍟',title:'Boxes of Chips',n:Number(!!chipsLost(g)),total:1,
   page:()=>[note((chipsLost(g)?1:0)+' of 1 lost',chipsLost(g)?'A moment of silence for a perfectly good supper.':'Nobody has lost any chips. Yet.',chipsLost(g)?'Lost':'',chipsLost(g)?'done':'')]}
 ];
}
// Act 2 keeps its own list and its own percentage.
export function secondGroups(g){
 if(!g.family?.enabled)return [];
 return actTwoGroups(g).map(x=>({...x,page:()=>[...x.list.map(r=>note(...r)),...(x.rest&&x.n<x.total?[note('???',(x.total-x.n)+' more '+(x.total-x.n===1?x.rest:x.many||x.rest+'s')+' out there somewhere.','','unknown')]:[])]}));
}
// The first thing on the page says what the badge was about.
function latest(groups,fresh){
 const order=[...groups].sort((a,b)=>(b.id==='discoveries')-(a.id==='discoveries')),list=order.flatMap(x=>[...fresh.marks].filter(k=>k.startsWith(x.id+':')).map(k=>{const [title,state]=k.slice(x.id.length+1).split('|');return {x,title,state};}));
 if(!list.length)return '';
 return '<section class="hs-latest"><h3>New since you last looked</h3>'+list.slice(0,4).map(({x,title,state})=>'<button data-go="Progression/'+x.id+'"><i>'+x.icon+'</i><span><strong>'+safe(title)+'</strong><small>'+safe(x.title+(state?' · '+state:''))+'</small></span><b>›</b></button>').join('')+(list.length>4?'<p>and '+(list.length-4)+' more, marked below</p>':'')+'</section>';
}
const gain=(n,unit='')=>n?'<em class="hs-gain">+'+n+unit+'</em>':'';
export function progressionPage(g,detail,fresh=null){
 const first=progressGroups(g),second=secondGroups(g),groups=[...second,...first],group=groups.find(x=>x.id===detail);
 if(group)return back('Progression')+'<h2>'+group.icon+' '+safe(group.title)+'</h2><div class="hs-list">'+group.page().join('')+'</div>';
 const p=completionProgress(g);
 const entry=x=>{const n=fresh?[...fresh.marks].filter(k=>k.startsWith(x.id+':')).length:0;return '<button class="hs-row hs-category'+(n?' hs-fresh':'')+'" data-go="Progression/'+x.id+'"><i>'+x.icon+'</i><span><strong>'+safe(x.title)+(n?'<em class="hs-new">New</em>':'')+'</strong>'+meter(x.n,x.total)+'</span><small>'+(x.n>=x.total?'✓ ':'')+x.n+' / '+x.total+'</small><b>›</b></button>';};
 if(second.length){
  const q=actTwoProgress(g),score=(name,sub,s,up)=>'<div class="hs-act"><span>'+name+'</span><strong>'+s.percent+'%'+gain(up,'%')+'</strong>'+meter(s.done,s.total)+'<small>'+sub+'</small></div>';
  return '<h2>Progression</h2><div class="hs-acts">'+score('Act 2','Grand Theft Grandma',q,fresh?.second)+score('Act 1',p.percent>=100?'Complete':'Still to finish',p,fresh?.percent)+'</div><div class="hs-respect">Respect <b>'+(g.adventure.data.respect||0)+'</b>'+gain(fresh?.respect)+'</div>'+(fresh?latest(groups,fresh):'')+'<h3>Act 2</h3><div class="hs-list">'+second.map(entry).join('')+'</div><h3>Act 1</h3><div class="hs-list">'+first.map(entry).join('')+'</div>';
 }
 return '<h2>Progression</h2><div class="hs-score"><span>Borough completion</span><strong>'+p.percent+'%'+gain(fresh?.percent,'%')+'</strong>'+meter(p.done,p.total)+'<span>Respect <b>'+(g.adventure.data.respect||0)+'</b>'+gain(fresh?.respect)+'</span></div>'+(fresh?latest(groups,fresh):'')+'<div class="hs-list">'+
  first.map(entry).join('')+'</div>';
}

// ---- Records -------------------------------------------------------------
export function recordsPage(g){
 const d=g.adventure.data,club=clubRecord(d.records),laps=RACE_IDS.filter(id=>!['rs3','bicycle'].includes(id)&&(d.discoveries.includes(id)||id==='podmobile'&&g.garage.owned.includes(id)));
 const old=RACE_IDS.filter(id=>!['rs3','bicycle'].includes(id)&&d.previousCircuitRecords?.[id]),bikes=['bicycle','motocross'].filter(id=>id==='bicycle'||d.discoveries.includes(id));
 const medal=id=>{const m=d.completed['circuit-'+id]?.medal;return ['gold','silver','bronze'].includes(m)?'<i class="hs-medal '+m+'" title="'+m+'"></i>':'';};
 return '<h2>Records</h2><div class="hs-club"><canvas width="320" height="158" data-ride="'+club.vehicle+'" aria-hidden="true"></canvas><span>Club lap record</span><strong>'+raceTime(club.seconds)+'</strong><p>'+safe(club.holder)+' · '+safe(club.car)+'</p><p>'+(club.holder==='Grandma'?'She says she was looking for a parking space.':'Fastest in the borough.')+'</p></div>'+
  (g.circuit.active?'<div class="hs-list">'+row('restart-track','Back to the start')+row('leave-track','Return to town')+'</div>':'')+
  '<h3>Whilton Mill</h3><div class="hs-list">'+(laps.map(id=>{const t=LAP_TARGETS[id];return '<div class="hs-entry" data-mark="'+id+'|'+d.records[id]?.seconds+'"><span><strong>'+safe(raceVehicleInfo(id).model)+medal(id)+'</strong><small>Gold '+t.gold+'s · silver '+t.silver+'s · bronze '+t.bronze+'s</small></span><b>'+raceTime(d.records[id]?.seconds)+'</b></div>';}).join('')||note('No lap times yet','Six sectors. Tarmac only. One honest lap.','','unknown'))+'</div>'+
  '<h3>Longest wheelies</h3><div class="hs-list">'+bikes.map(id=>'<div class="hs-entry" data-mark="wheelie-'+id+'|'+d.wheelieRecords[id]+'"><span><strong>'+safe(raceVehicleInfo(id).model)+'</strong><small>Keep it straight. Lift to land.</small></span><b>'+(d.wheelieRecords[id]||0).toFixed(1)+' m</b></div>').join('')+'</div>'+
  (old.length?'<h3>Earlier best laps</h3><div class="hs-list">'+old.map(id=>'<div class="hs-entry"><span><strong>'+safe(raceVehicleInfo(id).model)+'</strong></span><b>'+raceTime(d.previousCircuitRecords[id].seconds)+'</b></div>').join('')+'</div>':'')+
  '<div class="hs-list hs-last"><button class="hs-row hs-switch" data-go="replay" role="switch" aria-checked="'+!!d.replay+'"><span><strong>Best-lap replay</strong><small>A ghost of your best lap to chase</small></span><i></i></button></div>';
}

// ---- Maps ----------------------------------------------------------------
export const canPin=g=>!g.circuit.active&&!g.story.active&&!g.adventure.busy&&(!g.navigationObjective?.extra||!!g.adventure.pin);
// The line under the title: what the map does, or what it is doing now.
export function mapHint(g){
 if(g.circuit.active)return 'You’re on track. The full map is back when you leave.';
 if(!canPin(g))return 'Your current objective has the route for now.';
 const pin=g.adventure.pin;if(!pin)return 'Tap a place to set a waypoint and get a route.';
 const name=pin.title.replace(/^(Visit|Find|Go) |\.$/g,'');
 return name[0].toUpperCase()+name.slice(1)+' · '+routeMetres(g.mapActor,pin).toLocaleString('en-GB')+' m. Tap again to clear.';
}
export function mapsPage(g){
 const key=g.circuit.active?[['#ffb8d5','Your vehicle'],['#8de7d8','Next sector']]:[['#ff96b7','Objective'],['#8cebe0',g.family?.name||'Charlie'],...(g.family?.enabled?[['#ea7429','Charlie'],['#3b6fc0','Lewis'],['#3f8f56','Isaac']].filter(([,n])=>n!==g.family.name):[]),['#fff0e5','Gertrude'],['#8fb8ff','Rides']];
 return '<h2>Maps</h2><p class="hs-map-hint" role="status">'+safe(mapHint(g))+'</p><div class="hs-map'+(g.circuit.active?' racing':'')+'" data-pan><div><canvas aria-label="'+(g.circuit.active?'Circuit map':'Town map')+'"></canvas><div class="hs-map-names"></div></div></div><div class="hs-key">'+key.map(([c,t])=>'<span><i style="background:'+c+'"></i>'+t+'</span>').join('')+'</div>';
}

// ---- Settings: controls and tips -----------------------------------------
export function controlsPage(){
 return back('Settings')+'<h2>Controls & tips</h2><div class="hs-list">'+[
  ['On foot','Move with your left thumb, or WASD / the arrow keys. ACTION / E lets you talk, collect, enter and leave.'],
  ['At the wheel','Steer with your left thumb and use GAS, BRAKE and DRIFT. To reverse, stop, release BRAKE, then press it again. Keyboard: arrows to drive, Space to drift, H for the horn.'],
  ['On two wheels','Hold WHEELIE / F while moving, and lift off to land.'],
  ['Finding your way','The minimap shows your route. Tap it, or press M, to open the whole map, then tap a place to set a waypoint.'],
  ['In a tight spot','Recover vehicle in iCar, or R, puts your ride back on the nearest road. Ward Autos repairs it.'],
  ['Your phone','Everything else lives here. Press I to open it and Escape to put it away.']
 ].map(([a,b])=>note(a,b)).join('')+'</div>';
}
