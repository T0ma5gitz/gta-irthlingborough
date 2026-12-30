// Ten family photos to recreate once Act 2 is over. The clue is the title, and
// every spot is generous: walking or driving through it is enough.
import {TABLE} from './pizza-plan.mjs?v=148';
import {JETTY} from './yards-plan.mjs?v=145';
import {COURT} from './outskirts-plan.mjs?v=142';
import {SOFA} from './heroji-sofa.mjs?v=149';
const outside=(x,y,r=110)=>g=>!g.interior&&!g.circuit.active&&Math.hypot(g.actor.x-x,g.actor.y-y)<r;
const within=(b,pad)=>g=>!g.interior&&!g.circuit.active&&g.actor.x>b.x-pad&&g.actor.x<b.x+b.w+pad&&g.actor.y>b.y-pad&&g.actor.y<b.y+b.h+pad;
const room=(id,l=0,t=0,r=9999,b=9999)=>g=>g.interior===id&&g.player.x>l&&g.player.x<r&&g.player.y>t&&g.player.y<b;
const table=outside(TABLE.x+TABLE.w/2,TABLE.y+TABLE.h/2),jetty=[JETTY.deck,JETTY.head].map(b=>within(b,34));
const list=[
 // [id, clue, where, seconds to wait there first, what to centre in the small picture]
 ['so-cheesy','So cheesy',g=>g.compendium.has('wasp')&&table(g)],
 ['sunset-group-hug','Sunset group hug',outside(11017,1690)],
 ['three-bikes','🚲🚲🚲',outside(1950,5890,150),.3,58],
 ['almost-had-you','Dude, I almost had you',g=>g.circuit.active&&!g.race.active&&Math.hypot(g.actor.x-1110,g.actor.y-1385)<150],
 ['view-from-the-trail','View from the trail',outside(4430,6890,150)],
 ['the-wardyssey','The Wardyssey',g=>jetty.some(on=>on(g))],
 ['best-bolognese','The best bolognese?',room('wildward'),1.3],
 ['bhuna','Bhuna',room('hiroji',0,SOFA.y-22,SOFA.x+SOFA.w+72,SOFA.y+SOFA.h+22)],
 ['no-look-3-pointer','No-look 3 pointer',within(COURT,0),.3,68],
 ['q-branch','Q Branch',room('grandma',270,0,600,236)]
];
export const MEMORIES=list.map(([id,clue,here,wait=.3,focus=0],i)=>({id,clue,here,wait,focus,src:'assets/memories/'+String(i+1).padStart(2,'0')+'-'+id+'.webp'}));
export const LOCKED='Come back after completing Act 2.';
export const photosOpen=g=>!!g.story.two?.done;
export const recreated=g=>MEMORIES.filter(m=>g.phone.memories.includes(m.id));
// The splash and the arrow come once, straight after the credits or on the next
// load of a save that finished before there was anything to unlock.
export const photosDue=g=>photosOpen(g)&&!g.phone.photoTour;
export const memoriesReady=g=>photosOpen(g)&&g.phone.photoTour==='done'&&!g.wanted&&!g.pursuitActive&&!g.arrested&&!g.incidentLocked&&!g.race.active&&(!g.story.two.quest||g.story.two.quest.id==='canoe');
export function memoryHere(g){return memoriesReady(g)?MEMORIES.find(m=>!g.phone.memories.includes(m.id)&&m.here(g))||null:null;}
export const LINGER=4;
// What the camera button is offering. Driving through is enough: it stays up a
// few seconds longer, as long as nobody has gone through a door since.
export class PhotoOffer{
 constructor(){this.clear();}
 clear(){this.offer=null;this.near=null;this.stood=0;this.left=0;this.place='';}
 step(dt,g,free=true){
  const place=(g.interior||'')+'|'+!!g.circuit.active;
  if(!memoriesReady(g)||place!==this.place){this.clear();this.place=place;}
  if(!free)return null;
  const m=memoryHere(g);this.stood=m&&m===this.near?this.stood+dt:0;this.near=m;
  if(m&&this.stood>=m.wait){this.offer=m;this.left=LINGER;}
  else if(this.offer&&(this.left-=dt)<=0)this.offer=null;
  return this.offer;
 }
 take(g){const m=this.offer;if(!m||g.phone.memories.includes(m.id))return null;g.phone.memories.push(m.id);this.clear();return m;}
}
