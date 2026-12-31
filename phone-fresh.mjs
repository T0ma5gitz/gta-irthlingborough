// What is new in each phone app since Charlie last looked. The phone keeps a
// short list of what he has already seen; opening an app compares the two.
import {actTwoProgress} from './act-two.mjs?v=161';
import {progressGroups,secondGroups} from './phone-pages.mjs?v=162';
import {completionProgress} from './expansion-view.mjs?v=162';
import {RACE_IDS} from './circuit.mjs?v=161';
const unescape=s=>s.replace(/&(amp|lt|gt|quot|#39);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[k]));
const lists={
 Progression:g=>[...secondGroups(g),...progressGroups(g)].flatMap(x=>x.page().map(h=>/data-mark="([^"]*)"/.exec(h)?.[1]).filter(Boolean).map(k=>x.id+':'+unescape(k))),
 Compendium:g=>[...g.compendium.known],
 Bag:g=>g.inventory.map(i=>i.id),
 iCar:g=>[...g.garage.owned],
 Records:g=>{const d=g.adventure.data;return [...RACE_IDS.filter(id=>d.records[id]).map(id=>id+'|'+d.records[id].seconds),...Object.entries(d.wheelieRecords||{}).filter(([,n])=>n>0).map(([id,n])=>'wheelie-'+id+'|'+n)];}
};
const score=g=>({percent:completionProgress(g).percent,respect:g.adventure.data.respect||0,...(g.family?.enabled?{second:actTwoProgress(g).percent}:{})});
// A new game, or a save from before this existed, starts with a clean slate.
export function rememberPhone(g){
 const seen=g.phone.seen??={};g.phone.news??={};
 for(const app in lists)seen[app]??=lists[app](g);
 seen.score??=score(g);
}
// Everything new in one app, and from now on it counts as seen.
export function openFresh(g,app){
 if(!lists[app])return null;
 rememberPhone(g);
 const now=lists[app](g),old=new Set(g.phone.seen[app]),fresh={marks:new Set(now.filter(k=>!old.has(k))),percent:0,respect:0};
 g.phone.seen[app]=now;
 if(app==='Progression'){const s=score(g),was=g.phone.seen.score;fresh.percent=Math.max(0,s.percent-was.percent);fresh.respect=Math.max(0,s.respect-was.respect);fresh.second=Math.max(0,(s.second||0)-(was.second||0));g.phone.seen.score=s;}
 return fresh;
}
