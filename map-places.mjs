// Everywhere the Maps app can name, and the spot its route runs to. `at` is where
// the name sits once that part of the map has been seen; until then it waits at the gate.
import {DISTRICTS,SUB_DOOR,ISAAC} from './borough-layout.mjs?v=148';
import {OUTSKIRT_PLACES} from './outskirts-plan.mjs?v=142';
import {INTERIORS} from './interiors.mjs?v=161';
import {roadPoint,route} from './terrain.mjs?v=148';
import {eastOpen} from './act.mjs?v=112';
const say={HOME:'Go home.','GRANDMA’S HOUSE':'Visit Grandma’s house.',HUXLOW:'Visit Huxlow.','ST PETER’S':'Visit St Peter’s.','THE CROSS':'Visit the Cross.','HIGH STREET':'Visit the High Street.','THE REC':'Visit the Rec.','THE LAKES':'Visit the lakes.','BOROUGH POLICE':'Visit Borough Police.','WARD AUTOS':'Visit Ward Autos.',Aldi:'Visit Aldi.','WHILTON MILL':'Visit Whilton Mill.',WILDWARD:'Visit WildWard.','CROSS WAY FARM':'Visit Cross Way Farm.','NENE WORKS':'Visit Nene Works.'};
const town=[...DISTRICTS,...OUTSKIRT_PLACES.filter(p=>p.type!=='park')].map(p=>({name:p.name,title:say[p.name]||'Visit '+p.name+'.',at:{x:p.x,y:p.y-45},go:p.name==='THE LAKES'?ISAAC:{x:p.x,y:p.y}}));
const food=[['HEROJI','Visit Heroji.',INTERIORS.hiroji.door],['2SUB2WAY','Visit 2sub2way.',SUB_DOOR]].map(([name,title,p])=>({name,title,at:{x:p.x,y:p.y-45},go:{x:p.x,y:p.y}}));
const east=[
 ['TRUCK STOP','Visit the truck stop.',[10860,400],[10420,450]],
 ['NENE POWER','Visit Nene Power.',[9760,2040],[10200,1950]],
 ['SANTA POD RACEWAY','Visit Santa Pod.',[11150,5000],[10820,5350]],
 ['BOATYARD','Visit the boatyard.',[8970,4170],[9120,3930]],
 ['SCRAPYARD','Visit the scrapyard.',[9280,4950],[9680,4830]],
 ['TREE FARM','Visit the tree farm.',[11240,6190],[10880,5900]],
 ['HMP NENE VIEW','Visit HMP Nene View.',[9540,6330],[9590,5836]]
].map(([name,title,at,go])=>({name,title,at:{x:at[0],y:at[1]},go:{x:go[0],y:go[1]}}));
export const MAP_PLACES=[...town,...food,...(eastOpen?east:[])].map(p=>({...p,id:p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}));
export const mapPlace=id=>MAP_PLACES.find(p=>p.id===id);
// Only what has been driven or walked past gets a name.
export const placesSeen=g=>MAP_PLACES.flatMap(p=>g.exploration.has(p.at)?[p]:g.exploration.has(p.go)?[{...p,at:p.go}]:[]);
// A mission or a job owns the route while it lasts; the rest of the time it is the player's.
export const canPin=g=>!g.circuit.active&&!g.story.active&&!g.adventure.busy&&!g.navigationObjective?.extra;
export const waypoint=g=>canPin(g)?g.adventure.pin:null;
const metres=n=>Math.round(n*.24/10)*10;
export function routeMetres(from,to){
 const list=[from,roadPoint(from),...route(roadPoint(from),roadPoint(to)),roadPoint(to),to];
 return metres(list.reduce((n,p,i)=>i?n+Math.hypot(p.x-list[i-1].x,p.y-list[i-1].y):0,0));
}
// Some doors stand well back from the road: driving up outside counts as there.
const reach=p=>{const r=roadPoint(p);return Math.max(140,Math.hypot(r.x-p.x,r.y-p.y)+30);};
export const pinFor=p=>({...p.go,place:p.id,near:reach(p.go),title:p.title});
export const alreadyThere=(g,p)=>Math.hypot(p.go.x-g.mapActor.x,p.go.y-g.mapActor.y)<reach(p.go);
