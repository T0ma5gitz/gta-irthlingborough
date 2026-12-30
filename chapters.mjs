// Ready-made saves for the developer menu: any point in the story, built from
// the real game so nothing here can drift from it. Never used by normal play.
import {putAway} from './garage-store.mjs?v=151';
import {Game} from './world.mjs?v=153';
import {DISCOVERIES,JOBS} from './adventure.mjs?v=153';
import {ODD_JOBS} from './odd-jobs.mjs?v=118';
import {SPECIES} from './compendium.mjs?v=148';
import {COMPLETION_INTERIORS,COMPLETION_ITEMS} from './completion-discoveries.mjs?v=151';
import {TEA_BAG_REQUIREMENTS} from './tea-bag-manifest.mjs?v=39';
import {WAYFINDING} from './wayfinding.mjs?v=148';
import {CHIP_FAN} from './chips-easter-egg.mjs?v=148';
import {VEHICLE_IDS} from './vehicles.mjs?v=151';
import {TRACK_ACCESS_VERSION} from './track-access.mjs?v=148';
import {HOME} from './borough-layout.mjs?v=148';
import {SIDE_DOOR} from './base-room.mjs?v=125';
const POWER_ROAD={x:10262,y:1880,a:Math.PI*.7};
// On the road by Ward Autos, a few yards short of the marker.
const FORECOURT={x:4180,y:2790,a:Math.PI};
// Round the side of the garage, by the door.
const SIDE={x:SIDE_DOOR.x-16,y:SIDE_DOOR.y+4,a:0},ALL=['You Alright, Larry?','Do Not Pull','A Day at the Pod'];
import {MEMORIES} from './memories.mjs?v=149';
import {EAST_PLACES} from './act-two.mjs?v=151';
import {ACT_TWO_ROOMS} from './completion-discoveries.mjs?v=151';
import {ODD_JOBS_TWO} from './odd-jobs-two.mjs?v=145';
const WAYS_IN=['power','maze','scrap','works','lakes','transformers'];
export const CHAPTERS=[
 {id:'start',act:1,name:'Act 1 from the beginning'},
 {id:'m1',act:1,name:'Before mission 1 · The Ball'},
 {id:'m2',act:1,name:'Before mission 2 · A Familiar Car'},
 {id:'m3',act:1,name:'Before mission 3 · The Following Trail'},
 {id:'m4',act:1,name:'Before mission 4 · Grand Theft Audi'},
 {id:'m5',act:1,name:'Before mission 5 · The Sting'},
 {id:'done',act:1,name:'Act 1 finished, everything else still to do'},
 {id:'almost',act:1,name:'Act 1 just reaching 100% (Dad’s message, Act 2 unlocked)'},
 {id:'hundred',act:1,name:'Act 1 at 100%'},
 {id:'a2start',act:2,name:'Act 2 from the beginning',two:'dig'},
 {id:'a2cross',act:2,name:'Act 2 · Under the Cross',two:'cave'},
 {id:'a2title',act:2,name:'Act 2 · The title',two:'title'},
 {id:'a2call',act:2,name:'Act 2 · Sunday, one o’clock',two:'sunday'},
 {id:'a2garage',act:2,name:'Act 2 · Before the garage',two:'quiet'},
 {id:'a2visit',act:2,name:'Act 2 · Before Visiting Time',two:'drive'},
 {id:'a2board',act:2,name:'Act 2 · The plan goes up',two:'plan'},
 {id:'act2',act:2,name:'Act 2 · Free roam as all three brothers',two:'free'},
 {id:'larry',act:2,name:'Lewis · Before You Alright, Larry?',two:'free',as:'lewis'},
 {id:'larryyard',act:2,name:'Lewis · The fireworks',two:'free',as:'lewis',quest:{id:'larry',phase:'yard',loaded:0}},
 {id:'larryhaul',act:2,name:'Lewis · The transporter',two:'free',as:'lewis',quest:{id:'larry',phase:'haul',loaded:3}},
 {id:'larrydone',act:2,name:'Lewis · After You Alright, Larry?',two:'free',as:'lewis',done:['You Alright, Larry?']},
 {id:'jobcafe',act:2,name:'Odd job · Larry in the truck stop',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:500,y:560,a:-Math.PI/2},room:'truck-stop'},
 {id:'cranegate',act:2,name:'Odd job · The scrapyard owner',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI}},
 {id:'cranegold',act:2,name:'Odd job · The first lift',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI},quest:{id:'cranejob',phase:'gold'}},
 {id:'cranevan',act:2,name:'Odd job · The caravan',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI},quest:{id:'cranejob',phase:'caravan'}},
 {id:'cranejam',act:2,name:'Odd job · The red one',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI},quest:{id:'cranejob',phase:'boxvan'}},
 {id:'cranelast',act:2,name:'Odd job · The ice cream van',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI},quest:{id:'cranejob',phase:'icecream'}},
 {id:'cranecube',act:2,name:'Odd job · She still works',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9620,y:4852,a:Math.PI},quest:{id:'cranejob',phase:'collect'}},
 {id:'cranetoy',act:2,name:'Odd job · The crane, whenever you like',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:9300,y:5010,a:Math.PI},jobs:{crane:{found:true,done:true}}},
 {id:'giantjob',act:2,name:'Odd job · Isaaczilla',two:'free',as:'isaac',done:['Do Not Pull'],at:{x:640,y:850,a:-Math.PI/2},room:'power-station'},
 {id:'gianttoy',act:2,name:'Odd job · Isaaczilla, whenever you like',two:'free',as:'isaac',done:['Do Not Pull'],at:{x:640,y:850,a:-Math.PI/2},room:'power-station',jobs:{giant:{found:true,done:true}}},
 {id:'worthstart',act:2,name:'Odd job · The Troubled Father',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:2348,y:3250,a:-Math.PI/2}},
 {id:'worthshop',act:2,name:'Odd job · The farm shop',two:'free',as:'lewis',done:['A Day at the Pod'],at:{x:285,y:400,a:-Math.PI/2},room:'farm-shop',car:{x:10960,y:5932,a:Math.PI},jobs:{worth:{found:true,met:true}}},
 {id:'worthsleigh',act:2,name:'Odd job · The sleigh',two:'free',as:'isaac',done:['A Day at the Pod'],at:{x:10985,y:5985,a:-Math.PI/2},car:{x:10925,y:5932,a:Math.PI},jobs:{worth:{found:true,met:true,paid:true,sleigh:{x:11084,y:5930,a:Math.PI}}}},
 {id:'worthhome',act:2,name:'Odd job · Nearly there',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:1712,y:3250,a:0},car:{x:1760,y:3280,a:0},jobs:{worth:{found:true,met:true,paid:true,sleigh:{x:1635,y:3280,a:0}}}},
 {id:'worthlit',act:2,name:'Odd job · A day later',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:2348,y:3300,a:-Math.PI/2},jobs:{worth:{found:true,done:true,lit:true}}},
 {id:'giantwreck',act:2,name:'Odd job · Steve putting it back together',two:'free',as:'isaac',done:['Do Not Pull'],at:{x:640,y:850,a:-Math.PI/2},room:'power-station',jobs:{giant:{found:true,done:true,wreck:{left:700}}}},
 {id:'jobgate',act:2,name:'Odd job · Larry at the works gate',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:7051,y:3440,a:Math.PI/2},quest:{id:'larryjob',phase:'drive'}},
 {id:'jobfetch',act:2,name:'Odd job · Fetching the high-vis',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:6900,y:3930,a:Math.PI},quest:{id:'larryjob',phase:'fetch'}},
 {id:'jobtwo',act:2,name:'Odd job · Two Larrys',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:6700,y:3930,a:0},quest:{id:'larryjob',phase:'dressed'}},
 {id:'jobchase',act:2,name:'Odd job · The slowest chase',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:7050,y:3742,a:-Math.PI/2},quest:{id:'larryjob',phase:'dash'}},
 {id:'jobout',act:2,name:'Odd job · Walking out with Larry',two:'free',as:'lewis',done:['You Alright, Larry?'],at:{x:7056,y:4046,a:-Math.PI/2},quest:{id:'larryjob',phase:'out'}},
 {id:'isaac',act:2,name:'Isaac · Before Do Not Pull',two:'free',as:'isaac',at:POWER_ROAD},
 {id:'isaacyard',act:2,name:'Isaac · Dodging the workers',two:'free',as:'isaac',at:POWER_ROAD,quest:{id:'isaac',phase:'sneak'}},
 {id:'isaacvents',act:2,name:'Isaac · The vents',two:'free',as:'isaac',at:POWER_ROAD,quest:{id:'isaac',phase:'vents',check:0}},
 {id:'isaacroom',act:2,name:'Isaac · The control room',two:'free',as:'isaac',at:POWER_ROAD,quest:{id:'isaac',phase:'control',check:4}},
 {id:'isaacdone',act:2,name:'Lewis and Isaac both finished',two:'free',as:'isaac',done:['You Alright, Larry?','Do Not Pull']},
 {id:'charlie',act:2,name:'Charlie · Before A Day at the Pod',two:'free',as:'charlie',at:FORECOURT},
 {id:'charlierival',act:2,name:'Charlie · Meeting The Podfather',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'rival'}},
 {id:'charliedrag',act:2,name:'Charlie · The drag race',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'drag'}},
 {id:'charliedrift',act:2,name:'Charlie · The drift',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'drifthim'}},
 {id:'charliederby',act:2,name:'Charlie · The derby',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'derbytalk'}},
 {id:'charliecash',act:2,name:'Charlie · Leaving with the money',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'cash'}},
 {id:'charliereveal',act:2,name:'Charlie · Gertrude 2.0',two:'free',as:'charlie',at:FORECOURT,quest:{id:'charlie',phase:'reveal'}},
 {id:'charliedone',act:2,name:'All three brothers finished',two:'free',as:'charlie',done:ALL},
 {id:'breakout',act:2,name:'Finale · Ready to commence breakout',two:'free',as:'charlie',at:SIDE,done:ALL,said:{pieces:true}},
 {id:'fincall',act:2,name:'Finale · The coded call',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'call'}},
 {id:'fincover',act:2,name:'Finale · The cover comes off',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'sheetoff'}},
 {id:'finstart',act:2,name:'Finale · Starting her up',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'enter'}},
 {id:'findrive',act:2,name:'Finale · Driving to the power station',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'topower'}},
 {id:'finpower',act:2,name:'Finale · Isaac at the intercom',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'buzz'}},
 {id:'findark',act:2,name:'Finale · Lights out',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'dark'}},
 {id:'fincells',act:2,name:'Finale · The cells open',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'cells'}},
 {id:'finriot',act:2,name:'Finale · The riot',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'riot'}},
 {id:'finyard',act:2,name:'Finale · The searchlights',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'yard'}},
 {id:'fincart',act:2,name:'Finale · The laundry cart',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'cart'}},
 {id:'fingates',act:2,name:'Finale · At the gates',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'gotya'}},
 {id:'findash',act:2,name:'Finale · The dash to the bridge',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'dash'}},
 {id:'finjump',act:2,name:'Finale · Just before the jump',two:'free',as:'charlie',at:SIDE,done:ALL,quest:{id:'finale',phase:'dash',said:{near:true}}},
 {id:'finstrip',act:2,name:'Finale · Back to Ward Autos',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],quest:{id:'finale',phase:'strip'}},
 {id:'findrop',act:2,name:'Finale · Taking Grandma home',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],quest:{id:'finale',phase:'lost',back:'dropoff'}},
 {id:'finlunch',act:2,name:'Finale · Sunday lunch',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],quest:{id:'finale',phase:'lunch'}},
 {id:'fincredits',act:2,name:'Finale · Act 2 credits',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],quest:{id:'finale',phase:'credits'}},
 {id:'afterwards',act:2,name:'Act 2 finished, back at home',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],over:true},
 {id:'album',act:2,name:'Photos · All ten memories',two:'free',as:'charlie',at:SIDE,done:[...ALL,'Grand Theft Grandma'],over:true,album:true},
 {id:'pizza',act:2,name:'Wildlife · The pizzeria at Santa Pod',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:11376,y:3022,a:-Math.PI/2}},
 {id:'geese',act:2,name:'Wildlife · The geese',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:8640,y:3790,a:Math.PI}},
 {id:'cat',act:2,name:'Wildlife · The cat',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:11200,y:5980,a:-Math.PI/2}},
 {id:'canoe',act:2,name:'Easter egg · The canoe',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:8358,y:3985,a:-Math.PI/2}},
 {id:'podplay',act:2,name:'Santa Pod again · Before the finale',two:'free',as:'charlie',done:['A Day at the Pod'],at:{x:10855,y:5075,a:-Math.PI/2}},
 {id:'leap',act:2,name:'Tea bags · Lewis and the flattened cars',two:'free',as:'lewis',at:{x:11150,y:3484,a:0},done:[...ALL,'Grand Theft Grandma'],over:true,out:true},
 {id:'hole',act:2,name:'Tea bags · Isaac and the transformers',two:'free',as:'isaac',at:{x:9900,y:2508,a:-Math.PI/2},done:[...ALL,'Grand Theft Grandma'],over:true,out:true},
 {id:'podbeast',act:2,name:'Santa Pod again · With Gertrude 2.0',two:'free',as:'charlie',at:{x:11480,y:2850,a:-Math.PI/2},done:[...ALL,'Grand Theft Grandma'],over:true,out:true},
 {id:'twohundred',act:2,name:'Act 2 just reaching 100% (Dad’s message, the Podmobile)',two:'free',as:'charlie',at:{x:HOME.x,y:HOME.y+35,a:Math.PI/2},done:[...ALL,'Grand Theft Grandma'],over:true,out:true,album:true,all:true},
 {id:'podmobile',act:2,name:'The Podmobile, on the road outside home',two:'free',as:'charlie',at:{x:HOME.x,y:HOME.y+35,a:Math.PI/2},done:[...ALL,'Grand Theft Grandma'],over:true,out:true,album:true,all:true,gift:true},
 {id:'podpod',act:2,name:'Santa Pod again · With the Podmobile',two:'free',as:'charlie',at:{x:11480,y:2850,a:-Math.PI/2},done:[...ALL,'Grand Theft Grandma'],over:true,out:true,album:true,all:true,gift:true}
];
const RESPECT=[0,10,15,35,50,75];
function story(g,missions){
 const s=g.story;
 if(missions===0)s.state.phase='available';
 if(missions>=1)s.state.phase='complete';
 if(missions>=2)s.followup.state.phase='complete';
 if(missions>=3)Object.assign(s.trail.state,{phase:'complete',crateUnlocked:true,gatesBroken:true,keys:true,laptop:true});
 if(missions>=4){Object.assign(s.audi.state,{phase:'complete',laptopLocation:'police',brothersLocation:'police-outside',brothers:[{name:'Lewis',x:5625,y:2600},{name:'Isaac',x:5710,y:2610}]});Object.assign(g.rs3,{x:5700,y:2518,a:Math.PI/2});Object.assign(g.player,{x:5650,y:2560});}
 s.attach(g);
 if(missions>=5){Object.assign(s.sting.state,{phase:'complete',started:true});s.sting.settleHome(g);s.sting.sync(g);Object.assign(g.player,{x:HOME.x,y:HOME.y+35,a:Math.PI/2});g.interior=null;}
 g.adventure.data.respect=RESPECT[missions];g.adventure.data.garageIntroSeen=missions>0;
}
function everything(g){
 const d=g.adventure.data,cells=g.exploration;
 Object.assign(d,{respect:RESPECT[5]+Object.keys(ODD_JOBS).length*5,wildlifeSeen:Object.keys(SPECIES),treasureStage:4,discoveries:Object.keys(DISCOVERIES),circuitUnlocked:true,circuitAccess:TRACK_ACCESS_VERSION,subCustomer:true,kylianState:'home',oddJobsAccepted:Object.keys(ODD_JOBS),oddJobRewards:Object.keys(ODD_JOBS),completed:{...d.completed,...Object.fromEntries([...Object.keys(ODD_JOBS),...Object.keys(JOBS)].map(id=>[id,{medal:'none',value:0,count:1}]))},hiddenTeaBags:TEA_BAG_REQUIREMENTS.map(t=>t.id),interiorsDiscovered:[...COMPLETION_INTERIORS],itemsDiscovered:[...COMPLETION_ITEMS],cleanRaceVictory:true,garageVehicles:[...VEHICLE_IDS.filter(id=>id!=='podmobile'),'bicycle','motocross'],garageUnlocked:true,garageIntroSeen:true,garageTutorialSeen:true,fountainStep:4,environmentEggs:['chips','fishing','lakes-loner','kylian-owner'],
  chipsLost:{done:true,box:{x:CHIP_FAN.x+20,y:CHIP_FAN.y+22,a:.6},chips:Array.from({length:9},(_,i)=>({x:CHIP_FAN.x+12+i*4,y:CHIP_FAN.y+16+i*7%19,a:i}))}});
 d.sundayLunch={...d.sundayLunch,phase:'complete',paid:true,items:['lunch-bacon','lunch-eggs','lunch-ribeye']};d.thomasDrift={phase:'complete'};d.completionCelebration={...d.completionCelebration,phase:'complete'};
 for(const s of g.woodenSigns.states.values())s.hit=s.fall=1;
 g.homeCoke=false;g.subsCollected=1;g.dandelionsPicked=true;g.pookie.discovered=true;g.pookie.following=true;g.policeTutorial=true;
 for(const [id,l] of Object.entries(cells.layers))if(id!=='east')l.cells.fill(1);
}
export function chapterSave(id){
 const chapter=CHAPTERS.find(c=>c.id===id);if(!chapter)throw Error('No chapter '+id);
 let g;
 if(id==='start')g=Game.newStory();
 else{
  g=new Game(null);const n={m1:0,m2:1,m3:2,m4:3,m5:4}[id]??5;story(g,n);
  if(['hundred','almost'].includes(id)||chapter.act>1){everything(g);const s=JSON.parse(JSON.stringify(g.snapshot()));s.woodenSigns=WAYFINDING.map(w=>w.id);g=new Game(s,s.extras.profile);}
 }
 const save=JSON.parse(JSON.stringify(g.snapshot()));delete save.family;
 if(id==='almost')save.extras.profile.completionCelebration={phase:'idle'};
 // Six months later it is a bright morning at home.
 if(chapter.act>1)Object.assign(save,{act:2,worldMinutes:600,interior:null,inCar:false,onBike:false,player:{x:HOME.x,y:HOME.y+35,a:Math.PI/2,walk:0}});else delete save.act;
 if(chapter.act>1)putAway(save);
 if(chapter.two){
  const met=['plan','free'].includes(chapter.two);save.story.two={phase:chapter.two,passed:met?['Visiting Time',...(chapter.done||[])]:[],said:{...(chapter.said||(chapter.quest?.id==='finale'||chapter.over?{pieces:true}:{}))},...(chapter.over?{done:true}:{}),...(chapter.jobs?{jobs:chapter.jobs}:{}),...(chapter.quest?{quest:chapter.quest}:{})};
  // One brother's mission starts with that brother, just outside the gate.
  if(chapter.as){save.family={active:chapter.as,met:['charlie',chapter.as],heelysSeen:true,told:true};Object.assign(save,{player:{x:7040,y:3405,a:Math.PI*.4,...(chapter.at||{}),walk:0}});}
  if(chapter.over&&!chapter.out){const at={interior:'home',routine:false,away:0};save.family.records={lewis:{...at,x:241,y:326,a:Math.PI},isaac:{...at,x:158,y:355,a:Math.PI}};Object.assign(save,{interior:'home',player:{x:199,y:265,a:Math.PI/2,walk:0}});}
  if(chapter.as==='charlie'&&!chapter.done)Object.assign(save.vehicles?.rs3||save.rs3||{},{x:FORECOURT.x+40,y:FORECOURT.y,a:Math.PI,speed:0});
  if(chapter.id.startsWith('crane')){const v=save.vehicles?.clio||save.clio;if(v)Object.assign(v,{x:9790,y:4836,a:Math.PI,speed:0});}
  if(chapter.car){const v=save.vehicles?.clio||save.clio;if(v)Object.assign(v,{...chapter.car,speed:0});}
  if(chapter.room)save.interior=chapter.room;
  // Later chapters begin on the Sunday the call came.
  if(['quiet','drive','plan'].includes(chapter.two)){save.worldMinutes=790;save.weather={seed:141,day:2,fixed:3660};if(chapter.two==='quiet')Object.assign(save,{interior:'home',player:{x:262,y:300,a:Math.PI*.6,walk:0}});}
 if(chapter.album)save.phone={...save.phone,photoTour:'done',memories:MEMORIES.map(m=>m.id)};
 // Every last thing over the river as well. Dad has not noticed yet.
 if(chapter.all){
  const p=save.extras.profile;Object.assign(save.family,{met:['charlie','lewis','isaac'],seen:[...EAST_PLACES.map(x=>x.id),...ACT_TWO_ROOMS],nooks:WAYS_IN});
  Object.assign(p,{hiddenTeaBags:[...new Set([...p.hiddenTeaBags,21,22,23,24,25,26,27,28,29,30])],wildlifeSeen:[...new Set([...p.wildlifeSeen,'nennie','goose','cat','kite','wasp'])]});
  save.story.two.jobs=Object.fromEntries(ODD_JOBS_TWO.map(j=>[j.id,{found:true,done:true,...(j.id==='worth'?{met:true,paid:true,lit:true}:{})}]));save.phone={...save.phone,tour:'done'};
  if(chapter.gift){p.garageVehicles.push('podmobile');p.garagePageOrder=[...(p.garagePageOrder||[]),'podmobile'];p.completionCelebrationTwo={phase:'complete'};}
 }
 }
 return save;
}
