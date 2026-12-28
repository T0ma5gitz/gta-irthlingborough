import {sayAmbient} from './speech.mjs?v=124';
import {districtName,CROSS,SCHOOL_DOOR,GRANDMA_DOOR} from './borough-layout.mjs?v=124';
import {HIROJI_DOOR} from './hiroji.mjs?v=124';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const AMBIENT_LINES={
 borough:['Only popped out for a paper.','Everyone knows your dad, Charlie.','Small town. Very long school run.','Irthlingborough keeps its receipts.','Local news travels faster than cars.','Same faces. Different parking spaces.'],
 street:['Aldi trip. Forgot the milk again.','Heroji later? Mild, allegedly.','Bakery queue’s moving faster today.','The Cross sees everything, you know.','Cross Cuts has heard every excuse.'],
 hiroji:['That naan’s bigger than my dinner.','Madras weather. Whatever the weather.','I said mild. The chef said good luck.','Heroji? Just following my nose.'],
 school:['Huxlow traffic’s a sport of its own.','Isaac’s kit’s on another field trip.','School bell. Starting pistol for dads.','Lost property needs its own postcode.'],
 rec:['Lost a ball? Ask Isaac.','Offside? Depends who’s winning.','The Rec: Wembley with more mud.','That’s my cardio. I watched a match.'],
 works:['Tea break. Load-bearing tea.','That cone’s the site manager.','Looks level from Irthlingborough.','We’ll finish it after this cuppa.'],
 farm:['The horses have right of way.','Allotment gossip grows quickest.','Scarecrow’s employee of the month.','Lovely cabbages. Terrible parking.'],
 home:['Grandma’s lunch is at one. Always.','Your dad still polishing Gertrude?','Sunday lunch has its own speed limit.','Someone’s put the bins out early.'],
 church:['St Peter’s bells keep better time.','A quiet minute? Luxury round here.','Even the church knows your dad.','The Cross is older than that excuse.'],
 police:['I saw nothing. Very efficiently.','Best walk casually, mate.','Blue lights aren’t a shortcut.','That’s a very urgent school run.'],
 damaged:['Ward Autos. Before that falls off.','That’ll need more than a polish.','Your bonnet’s having a bad day.'],
 rabbit:['The bunny’s clearly in charge.','Pookie’s navigating, then?','Your passenger’s got excellent ears.']
};
export function ambientContext(g){const p=g.actor,name=districtName(p);if(g.wanted)return 'police';if(g.riding&&(p.hp??100)<50)return 'damaged';if(g.pookie.following)return 'rabbit';if(dist(p,HIROJI_DOOR)<320)return 'hiroji';if(name==='NENE WORKS')return 'works';if(name==='CROSS WAY FARM'||p.x<1800&&p.y>2800&&p.y<4800)return 'farm';if(name==='HUXLOW'||dist(p,SCHOOL_DOOR)<500)return 'school';if(name==='THE REC')return 'rec';if(name==='HIGH STREET'||dist(p,CROSS)<650)return 'street';if(name==='ST PETER’S')return 'church';if(name==='HOME'||name==='THE NEIGHBOURHOOD'||dist(p,GRANDMA_DOOR)<700)return 'home';return 'borough';}
export function ambientPedestrians(dt,g,state){
 state.ambientClock=Math.max(0,state.ambientClock-dt);if(g.speech?.blocked||g.speech?.active||g.interior||g.circuit.active||g.arrested||g.destroyed||g.living.sports.current||state.ambientClock)return;
 const voices=[...g.peds,...state.npcs,...g.living.locals,...g.living.workers];if(voices.some(p=>p.barkTime>0||p.barkDelay>0)||g.riding&&Math.abs(g.actor.speed)>=25&&g.garage.reactionClock<4){state.ambientClock=5;return;}
 const nearby=voices.filter(p=>dist(p,g.actor)<200);if(!nearby.length){state.ambientClock=3;return;}
 const key=ambientContext(g),lines=AMBIENT_LINES[key],n=state.ambientIndices[key]||0,p=nearby[state.ambientSequence%nearby.length];sayAmbient(p,lines[n%lines.length]);g.garage.reactionClock=Math.max(g.garage.reactionClock,20);state.ambientIndices[key]=n+1;state.ambientSequence++;state.ambientClock=32+state.ambientSequence%4*5;
}
