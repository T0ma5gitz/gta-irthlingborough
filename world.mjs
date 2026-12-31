import {tow} from './towing.mjs?v=139';
import {afterTalk} from './endgame-dialogue.mjs?v=133';
import {readPhoneMemory} from './phone-memory.mjs?v=149';
import {followOfficer,beginTackle} from './foot-pursuit.mjs?v=151';
import {startIncident,stepIncident,pendingIncident,restoreIncident} from './incident.mjs?v=151';
import {withinVehicle} from './walk-clearance.mjs?v=151';
import {VehicleAccess} from './vehicle-access.mjs?v=151';
import {evade} from './pedestrian-hop.mjs?v=151';
import {pathPose} from './pedestrians.mjs?v=148';
import {CollisionEffects} from './collision-effects.mjs?v=151';
import {Scenery} from './scenery.mjs?v=155';
import {restorePanels} from './vehicle-lights.mjs?v=95';
import {repairState,advanceRepair} from './repair.mjs?v=151';
import {resetGrip,steerVehicle,waterContact} from './tyre-dynamics.mjs?v=93';
import {wallContact,instaWreck,vehicleContact,sparks} from './contact-response.mjs?v=151';
import {WorldClock} from './world-clock.mjs?v=127';
import {StaticGrid} from './frame-space.mjs?v=90';
import {recordAcquisition,syncCompletionDiscoveries,recordCleanRaceVictory} from './completion-discoveries.mjs?v=151';
import {driftLabel,driftAction,driftObjective} from './thomas-drift.mjs?v=151';
import {lunchLabel,lunchAction,lunchObjective} from './sunday-lunch.mjs?v=151';
import {optionalContentLabel,optionalContentAction} from './optional-content.mjs?v=151';
import {policeSpawnPose} from './police-spawn.mjs?v=151';
import {drivePursuer} from './pursuit-driving.mjs?v=151';
import {driveTraffic} from './traffic-driver.mjs?v=153';
import {pursuitPerformance,pursuitProximity,canAdvanceEscape,activePursuit} from './pursuit-policy.mjs?v=151';
import {AldiMode} from './aldi-mode.mjs?v=129';
import {stingTreeBlocked} from './sting-plan.mjs?v=71';
import {staticImpact,slideHeading} from './static-impact.mjs?v=93';
import {GarageIntro} from './garage-intro.mjs?v=153';
import {beginPursuitFrame} from './pursuit-navigation.mjs?v=151';
import {impoundDialogue} from './impound-dialogue.mjs?v=151';
import {policeActors} from './audi-art.mjs?v=114';
import {trackExitPlan} from './track-exit.mjs?v=151';
import {KartBackfire,kartBackfireSmoke} from './kart-backfire.mjs?v=71';
import {inFarm,FARM_CLUTTER} from './farm-plan.mjs?v=71';
import {WORLD_WEST} from './world-bounds.mjs?v=71';
import {recoveryPose} from './recovery.mjs?v=151';
import {vehicleExitPose} from './vehicle-exit.mjs?v=151';
import {CustodyRelease} from './custody.mjs?v=71';
import {TrackAccess,trackKioskBlocked,inTrackParking} from './track-access.mjs?v=148';
import {AmbientSpeech,ambientActors} from './speech.mjs?v=149';
import {VehicleIncidents} from './vehicle-incidents.mjs?v=151';
import {MainStory,missions,missionNames,isGameSave,STORY_CONFIG} from './story.mjs?v=153';
export {missions,missionNames};
import {GloboEncounter} from './globo.mjs?v=151';
import {Hiroji} from './hiroji.mjs?v=151';
import {WildlifeCompendium} from './compendium.mjs?v=148';
import {inventoryItems,pickupLine} from './inventory.mjs?v=151';
import {stored} from './garage-store.mjs?v=151';
import {VEHICLE_NOTES,HomeGarage} from './home-garage.mjs?v=153';
import {healthScale,damageable} from './vehicle-health.mjs?v=151';
import {ThreeLapRace} from './three-lap-race.mjs?v=153';
import {TreasureQuest} from './treasure.mjs?v=151';
import {SKYLINE_SPAWN} from './treasure-plan.mjs?v=71';
import {speedMPH} from './speed-units.mjs?v=71';
import {Exploration} from './exploration.mjs?v=112';
import {LivingWorld,flourishBlocked} from './living-world.mjs?v=153';
import {WoodenSigns} from './wayfinding.mjs?v=148';
import {PandaBoost,PANDA_BOOST,SkylineBoost,SKYLINE_BOOST} from './panda-boost.mjs?v=71';
import {WORLD_LAYOUT,HOME,HOME_ROAD_GATE,GRANDMA_DOOR,SCHOOL_DOOR,CHURCH_DOOR,SUB_DOOR,MARKET_DOOR,CROSS,LEWIS,ISAAC,DISTRICTS,POLICE_YARD,REPAIR,REPAIR_BAY,NATURE,CAMPUS,CAR_SPAWNS,isLakes} from './borough-layout.mjs?v=148';
import {BIKE,MOTO,bikeStats,isTwoWheel,createBike,createMotocross,createBikeMotion,cycle} from './bicycle.mjs?v=153';
import {BUILDINGS} from './borough-plan.mjs?v=148';
import {houseParts} from './house-art.mjs?v=112';
import {INTERIORS,INTERIOR_LAYOUT,EXIT_REACH,roomSpot,interiorBlocked,doorNear,spotNear} from './interiors.mjs?v=151';
import {squeezed} from './nooks.mjs?v=142';
import {ACT} from './act.mjs?v=112';
import {Family} from './family.mjs?v=156';
import {outskirtsBlocked,OUTSKIRT_PLACES} from './outskirts-plan.mjs?v=142';
import {eastBlocked} from './east-plan.mjs?v=148';
import {EastLife} from './east-life.mjs?v=148';
import {Wildlife} from './wildlife.mjs?v=150';
import {VEHICLES,VEHICLE_IDS,createVehicle} from './vehicles.mjs?v=151';
import {BrakeLatch} from './controls.mjs?v=93';
import {Pookie,POOKIE_HOME,DANDELIONS} from './companions.mjs?v=153';
export {POOKIE_HOME,DANDELIONS};
import {stepPedestrian,pedestrianAllowed,pedestrianPaths,assignPedestrianPath} from './pedestrians.mjs?v=148';
import {Podmobile,POD} from './podmobile.mjs?v=153';
import {BeastMode} from './beast-mode.mjs?v=153';
import {deckBlocked} from './bridge-state.mjs?v=148';
import {W,H,ROAD,XS,YS,LAKES,roads,bigLake,waters,lake,lake2,inPoly,onRoad,surfaceAt,SURFACES,isWater,nodes,nearestNode,adjacent,connection,roadPoint,route,pointOnRoad} from './terrain.mjs?v=148';
import {ENGINE_VOICES,MPH_PER_UNIT,accelerationAt} from './engine.mjs?v=151';
import {DriveAssist,DRS_TOP_MPH,LAUNCH_TOP_MPH} from './performance.mjs?v=71';
import {ImpactPhysics,bodyShape,bodyContact,separateVehicleBodies,VEHICLE_CONTACT_MARGIN} from './impact-physics.mjs?v=151';
import {stepTraffic,lanePose,trafficRoad} from './traffic.mjs?v=148';
import {GHOST_SECONDS,launchSmoke,TerrainTrails} from './vehicle-effects.mjs?v=103';
import {CircuitSession,CIRCUIT_GATE,CIRCUIT_CAMPUS,circuitSurface,circuitBlocked} from './circuit.mjs?v=153';
import {Adventure,JOBS} from './adventure.mjs?v=153';
import {PURSUIT} from './pursuit.mjs?v=151';
import {Wheelie} from './bike-stunts.mjs?v=71';
export {W,H,ROAD,XS,YS,LAKES,roads,bigLake,waters,lake,lake2,inPoly,onRoad,surfaceAt,SURFACES,isWater,nodes,nearestNode,adjacent,roadPoint,route};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function random(seed=462){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export const buildings=BUILDINGS;
const buildingSolids=new StaticGrid(buildings.flatMap(houseParts),part=>part);

export const SHOP={door:SUB_DOOR,counter:roomSpot('subshop','sub'),exit:INTERIORS.subshop.exit};
export const GRANDMA=GRANDMA_DOOR;
export const POLICE=POLICE_YARD;
// The brothers exist in the home story scene, never as outdoor duplicates.
export const CAST=[];
export function blocked(x,y,r=10){
 if(stingTreeBlocked(x,y,r))return true;
 if(x<WORLD_WEST+r||y<25+r||x>W-25-r||y>H-25-r)return true;
 if(r>=19&&y>NATURE.top-24&&x<NATURE.fenceEnd)return true;
 if(eastBlocked(x,y,r))return true;
 if(x+r>CAMPUS.x&&x-r<CAMPUS.x+CAMPUS.w&&y+r>CAMPUS.y&&y-r<CAMPUS.y+CAMPUS.h)return true;
 if(x<NATURE.fenceEnd&&!squeezed(x,y,r)&&Math.abs(y-NATURE.top)<20+r&&Math.abs(x-NATURE.entrance.x)>20-r)return true;
 if(Math.hypot(x-CROSS.x,y-CROSS.y)<54+r)return true;
 const kiosk=POLICE_YARD.kiosk;if(x+r>kiosk.x&&x-r<kiosk.x+kiosk.w&&y+r>kiosk.y&&y-r<kiosk.y+kiosk.h)return true;
 if(trackKioskBlocked(x,y,r)||outskirtsBlocked(x,y,r)||flourishBlocked(x,y,r))return true;
 if(isWater(x,y)||isWater(x+r,y)||isWater(x-r,y)||isWater(x,y+r)||isWater(x,y-r))return true;
 return buildingSolids.intersects(x-r,y-r,x+r,y+r);
}
let footways=null;
export function lineClear(a,c){if(isLakes(a.x,a.y)!==isLakes(c.x,c.y))return false;const d=dist(a,c),n=Math.ceil(d/35);for(let i=1;i<n;i++)if(blocked(a.x+(c.x-a.x)*i/n,a.y+(c.y-a.y)*i/n,3))return false;return true;}
export const places=[...DISTRICTS,...OUTSKIRT_PLACES.filter(p=>p.type!=='park')];
export const conversations={
 grandmaAfterAudi:[['Grandma','GRANDMA’S HOUSE','Charlie, I heard about the mix-up at the police station. Are you okay?'],['Charlie','GRANDMA’S HOUSE','Yeah, it was just a misunderstanding. Don’t worry.'],['Grandma','GRANDMA’S HOUSE','Okay, well, try to stay out of trouble next time.']],
 grandmaHello:[['Grandma','GRANDMA’S HOUSE','Hello, Charlie. Coming round for lunch on Sunday? One o’clock. Tell Lewis and Isaac, and park Gertrude somewhere sensible.']],
 subCollected:[['Sub Boss','2sub2way','One toasted sub: red pesto, salami, onion, tomatoes and green chillies, with just a tiny bit of cracked black pepper. Enjoy, Charlie.'],['Charlie','A MAN OF EXCELLENT TASTE','Exactly right. That’s a proper sub.']],
 pookieHungry:[['Pookie','A VERY SMALL BUNNY','I’m hungry, Charlie.']],
 pookieThanks:[['Pookie','A NEW LITTLE FRIEND','Thank you, Charlie!']],
 pookieChat:[['Pookie','YOUR LITTLE COPILOT','Mrrp! Sniff-sniff. Squeak!']],
 impound:[['Desk Sergeant','BOROUGH POLICE · VEHICLE RELEASE','Your keys. Grandma sorted the paperwork. Your car is in the bay on the right. She said, and I quote, “Don’t tell Dad.”'],['Charlie','AN ENTIRELY ROUTINE VALET','If anyone asks, it’s been cleaned. Very thoroughly. By the government.']]
};
export class Game {
 static newStory(profile=null){const game=new Game(null,profile);game.story.begin(game);game.events=[];return game;}
 constructor(saved=null,profile=null){
  this.clock=new WorldClock(saved?.worldMinutes,saved?.weather);this.east=new EastLife();this.family=new Family(saved?.family);this.beast=new BeastMode(this);this.podcar=new Podmobile(this);
  this.custody=new CustodyRelease(saved?.custody);this.homeCoke=!!saved?.homeCoke;this.stage=0;this.npcFrame=(this.npcFrame||0)+1;this.playerMoving=false;this.cropMovers=[];this.player={...HOME,y:HOME.y+35,a:Math.PI/2,walk:0};
  for(const type of VEHICLE_IDS)this[type]=createVehicle(type);
  this.circuit=new CircuitSession();this.race=new ThreeLapRace();this.repair=null;this.destroyed=null;this.adventure=new Adventure(profile||saved?.extras?.profile,saved?.extras?.job);this.garage=new HomeGarage(this.adventure.data);this.garageIntro=new GarageIntro(saved?.garageIntro,this.adventure.data);this.track=new TrackAccess(this.adventure.data);this.speech=new AmbientSpeech();this.treasure=new TreasureQuest(this.adventure.data);
  this.bicycle=createBike();this.motocross=createMotocross();this.activeBike='bicycle';this.kartAtTrack=true;this.onBike=false;this.arrestedOnBike=false;this.activeVehicle='rs3';this.inCar=false;this.interior=null;this.wildlife=new Wildlife();this.insideShop=false;this.shopReturn=null;
  this.incident=null;this.tackle=null;this.footChase=null;this.policeTutorial=!!saved?.policeTutorial;
  this.phone={Compendium:!!saved?.phone?.Compendium,...(saved?.phone?.tour==='phone'||saved?.phone?.tour==='done'?{tour:saved.phone.tour}:{}),...readPhoneMemory(saved?.phone)};
  this.subsCollected=0;this.wanted=0;this.escape=0;this.seen=false;this.bust=0;this.pursuitAge=0;
  this.arrested=false;this.impounded=null;this.arrests=0;
  this.footstepDistance=0;this.footstepSide=0;this.braking=new BrakeLatch();this.assist=new DriveAssist();this.pandaBoost=new PandaBoost();this.skylineBoost=new SkylineBoost();this.aldi=new AldiMode();this.woodenSigns=new WoodenSigns(saved?.woodenSigns);this.terrainTrails=new TerrainTrails();this.kartBackfire=new KartBackfire();this.pookie=new Pookie();this.dandelionsPicked=false;this.hasDandelions=false;
  this.time=0;this.distance=0;this.crashes=0;this.recoveries=0;this.cops=[];this.events=[];
  this.hitCooldown=0;this.ghostTime=0;this.vehicleContacts=new WeakSet();this.hornCooldown=0;this.elapsedSave=0;this.free=false;this.done=false;
  this.particles=[];this.skids=[];this.rng=random();this.traffic=[];this.peds=[];this.policeClock=0;this.policeSerial=0;this.grace=0;
  this.collisionFX=new CollisionEffects();this.scenery=new Scenery();this.impacts=new ImpactPhysics();this.impacts.light=this.clock.light;this.staticContacts=new WeakMap();this.incidents=new VehicleIncidents();this.ambientContacts=new WeakMap();
  this.wheelie=new Wheelie();this.bikeMotion=createBikeMotion();this.motion={vehicle:null,angle:0,slip:0,sliding:false,fxClock:0,soundClock:0};
  this.access=new VehicleAccess(this);this.trafficInit();if(saved)this.restore(saved);this.living=new LivingWorld();this.hiroji=new Hiroji();this.compendium=new WildlifeCompendium(this.adventure.data);this.globo=new GloboEncounter();this.exploration=new Exploration(saved?.exploration||this.adventure.data.exploration);this.exploration.reveal(this.mapActor);this.story=new MainStory(saved?.story,{legacy:!!saved&&!saved.story});this.story.attach(this);this.access.onFootLoan=!!saved?.onFootLoan;this.access.populate();restoreIncident(this,saved?.incident);
  if(saved?.repair&&saved.repair.id===this.rideId&&this.canRepair())this.repair=repairState(this,saved.repair);
  if(saved?.globoEncounter)this.globo.returnHome(this);
  if(this.subsCollected){this.adventure.data.subCustomer=true;this.adventure.discover('subshop');}
  if(['f1','clio','panda','kart','skyline'].includes(this.activeVehicle))this.adventure.discover(this.activeVehicle);
  if(this.pookie.discovered||this.pookie.following)this.adventure.discover('pookie');
  if(this.dandelionsPicked)this.adventure.discover('flowers');if(this.treasure.unlocked)this.adventure.discover('skyline',this);
  syncCompletionDiscoveries(this);
 }
 get incidentLocked(){return !!(this.incident||this.tackle);}
 get wanted(){return this.heat||0;}
 set wanted(value){
  this.heat=value;
  if(!value&&this.footChase){
   const c=this.footChase.car;
   if(c?.vacant){delete c.fixed;delete c.vacant;}
   this.footChase=null;
  }
 }
 get inventory(){return inventoryItems(this,JOBS);}
 get bike(){return this.activeBike==='motocross'?this.motocross:this.bicycle;}
 get bikes(){return [this.bicycle,this.motocross].filter(b=>!stored(b));}
 get rideId(){return this.onBike?this.activeBike:this.activeVehicle;}
 get circuitVehicles(){return [...new Set([this.circuit.townVehicle,this.circuit.vehicle,...(this.kartAtTrack?['kart']:[])])].filter(id=>VEHICLE_IDS.includes(id)).map(id=>this[id]).concat(this.race.opponents);}
 get circuitBikes(){return [...new Set([this.circuit.townVehicle,this.circuit.vehicle])].filter(id=>['bicycle','motocross'].includes(id)).map(id=>this[id]);}
 get vehicles(){return this.circuit.active?this.circuitVehicles:VEHICLE_IDS.filter(id=>(id!=='rs3'||!this.story?.two?.stowed)&&(id!=='clio'||!this.story?.fourth||!this.story.audi.hideClio(this))&&(id!=='kart'||!this.kartAtTrack)&&(id!=='skyline'||this.treasure.unlocked)&&(id!==POD||this.podcar.owned)&&!this[id].crushed&&!stored(this[id])).map(id=>this[id]).concat(this.access.awake().filter(v=>!v.crushed));}
 get boost(){return this.activeVehicle==='skyline'?this.skylineBoost:this.pandaBoost;}
 get boostSpec(){return this.activeVehicle==='skyline'?SKYLINE_BOOST:PANDA_BOOST;}
 get boostVehicle(){return this.activeVehicle==='panda'||this.activeVehicle==='skyline';}
 get speedMPH(){return this.riding?speedMPH(this.actor.speed):0;}
 get car(){return this[this.activeVehicle]||this.rs3;}
 get performanceType(){return this.activeVehicle==='clio'&&this.aldi.active?'rs3':this.activeVehicle==='rs3'&&this.beast?.active?'beast':this.activeVehicle===POD&&this.podcar?.derby?'podderby':this.activeVehicle;}
 activateAldi(){if(!this.inCar||this.activeVehicle!=='clio'||this.garageIntro.active||this.story.controlLocked||this.arrested||this.destroyed||this.repair)return false;if(!this.aldi.activate())return false;this.emit('save');return true;}
 set car(value){this[VEHICLE_IDS.includes(this.activeVehicle)?this.activeVehicle:'rs3']=value;}
 get riding(){return this.inCar||this.onBike;}
 get pursuitActive(){return activePursuit(this);}
 isPursuitVehicle(body){return this.wanted>0&&!body.vacant&&this.cops.includes(body)||!!(this.story?.chasing&&this.story.pursuit.cars.includes(body));}
 get actor(){return this.onBike?this.bike:this.inCar?this.car:this.player;}
 get mapActor(){return this.interior?INTERIORS[this.interior].door:this.actor;}
 get objective(){if(this.story?.two?.grandma)return this.story.objective(this);if(this.story?.fifth&&this.story.sting.active)return this.story.objective(this);if(this.story?.fourth&&this.story.audi.active)return this.story.objective(this);if(this.story?.third&&this.story.trail.active)return this.story.objective(this);if(this.impounded)return {mission:1,kind:'impound',title:'Recover '+this[this.impounded].name+'. Quietly.',hint:'Speak to the attendant at the vehicle-release kiosk beside Borough Police. Collect the keys, then return to your vehicle.',...POLICE.desk};return this.story?.objective(this)||null;}
 get missionVehicles(){const fleet=this.story?.two?.quest?.fleet;if(fleet?.length)return fleet.filter(c=>c.visible!==false&&!c.crushed);if(this.story?.two?.vehicles.length)return this.story.two.vehicles.filter(c=>c.visible&&!c.crushed);if(this.story?.fifth&&this.story.sting.started)return this.story.sting.vehicles;return this.story?.present&&this.story.phase!=='complete'?this.story.cars:[];}
 get navigationObjective(){const main=this.objective;return main?.story&&!main.available&&this.story.phase!=='available'?main:driftObjective(this)||lunchObjective(this)||this.adventure.objective(this)||main;}
 surfaceAt(x,y){return this.circuit.active?circuitSurface(x,y):surfaceAt(x,y);}
 worldBlocked(x,y,r=10,ignore=null){return blocked(x,y,r)||deckBlocked(x,y,r)||!!this.track?.blocked(x,y,r)||!!this.story?.blocked(x,y,r,ignore);}
 isBlocked(x,y,r=10){if(this.interior)return interiorBlocked(this.interior,x,y,r,this.custody.open)||!!this.story?.two?.quest?.walls?.(x,y,r);return this.circuit.active?circuitBlocked(x,y,r):this.worldBlocked(x,y,r);}
 nearestBike(){if(this.story?.two?.finale?.afoot)return null;const door=!this.circuit.active&&doorNear(this.player);if(this.interior||this.riding||door&&dist(this.player,INTERIORS[door].door)<32)return null;return (this.circuit.active?this.circuitBikes:this.bikes).filter(b=>dist(this.player,b)<65).sort((a,b)=>dist(this.player,a)-dist(this.player,b))[0]||null;}
 nearBike(){return !!this.nearestBike();}
 nearImpoundDesk(){return !this.interior&&!this.riding&&this.player.y>POLICE_YARD.kiosk.y+POLICE_YARD.kiosk.h-8&&dist(this.player,POLICE.desk)<65;}
 farmPandaLocked(){return !this.interior&&!this.riding&&!this.story.trail.state.keys&&inFarm(this.panda)&&this.nearestVehicle()?.type==='panda';}
 nearestVehicle(){if(this.interior||this.onBike||this.story?.two?.finale?.afoot)return null;if(this.circuit.active)return this.circuitVehicles.filter(v=>dist(v,this.player)<105).sort((a,b)=>dist(a,this.player)-dist(b,this.player))[0]||null;return this.access.nearest(this.vehicles.filter(v=>v.type!=='traffic'&&!(v===this.rs3&&this.story?.audi.exitInteractionLocked)&&dist(v,this.player)<105).sort((a,b)=>dist(a,this.player)-dist(b,this.player))[0]||null);}
 emit(type,data={}){recordAcquisition(this,{type,...data});if(type==='raceFinished')recordCleanRaceVictory(this);if(type==='scene'||type==='save')syncCompletionDiscoveries(this);if(type==='vehicleUnlock')this.garageIntro?.queue(data);this.events.push({type,...data});}
 talk(key,item=null){if(key==='grandmaHello'&&this.story.two?.done)return this.emit('extraDialog',{lines:afterTalk('grandma',this.family.active,'GRANDMA’S HOUSE')});if(key==='grandmaHello'&&this.story.fourth&&this.story.audi.phase==='complete')key='grandmaAfterAudi';this.emit('dialog',{key,...(item?{item}:{})});}
 trackReturnPlan(chosen){const base=this.circuit.townVehicle||this.circuit.vehicle;return trackExitPlan(this,this[chosen],this.circuit.returnPose,[...VEHICLE_IDS.filter(id=>id!=='kart'||!this.kartAtTrack||id===base).map(id=>this[id]),...this.bikes,...this.traffic,...this.cops,...this.missionVehicles],base!==chosen?this[base]:null);}
 snapshotPose(id){
  if(id==='skyline'&&this.treasure.revealing)return {...this.treasure.releasePose};
  if(!this.circuit.active)return {};
  const chosen=this.riding?this.rideId:this.circuit.vehicle,moves=this.trackReturnPlan(chosen);
  if(id===chosen)return {...this.circuit.returnPose};
  return moves?.find(m=>m.body===this[id])?.pose||{};
 }
 snapshot(){this.adventure.data.exploration=this.exploration.snapshot();const base=this.circuit.townVehicle,foot=this.circuit.active&&!this.riding;return this.access.snapshot({version:4,...(ACT>1?{act:ACT,family:this.family.snapshot()}:{}),phone:{...this.phone,memories:[...this.phone.memories]},incident:pendingIncident(this),policeTutorial:this.policeTutorial,worldMinutes:this.clock.minutes,weather:this.clock.weather.snapshot(),repair:this.repair?{...this.repair}:null,custody:this.custody.snapshot(),homeCoke:this.homeCoke,story:this.story?.snapshot(),globoEncounter:!!this.globo?.active,destroyedId:this.destroyed?.id||null,exploration:this.exploration.snapshot(),woodenSigns:this.woodenSigns.snapshot(),pandaHome:'farm-v38',pandaBoost:this.pandaBoost.snapshot(),skylineBoost:this.skylineBoost.snapshot(),aldi:this.aldi.snapshot(),garageIntro:this.garageIntro.snapshot(),worldLayout:WORLD_LAYOUT,interiorLayout:INTERIOR_LAYOUT,interior:this.interior,bike:{...this.bicycle,...this.snapshotPose('bicycle'),speed:0,wheelieLift:0},motocross:{...this.motocross,...this.snapshotPose('motocross'),speed:0,wheelieLift:0},activeBike:foot&&['bicycle','motocross'].includes(base)?base:this.activeBike,kartAtTrack:this.kartAtTrack&&!(this.circuit.active&&this.inCar&&this.activeVehicle==='kart'),onBike:this.onBike,arrestedOnBike:this.arrestedOnBike,stage:this.stage,player:this.circuit.active?{...this.circuit.returnPose,walk:0}:{...this.player,...this.story?.two?.quest?.footing,...this.family.stunt?.footing},...Object.fromEntries(VEHICLE_IDS.map(id=>[id,{...this[id],...this.snapshotPose(id),...this[id].hoisted,hoisted:undefined,trailer:undefined,speed:0}])),activeVehicle:foot&&VEHICLE_IDS.includes(base)?base:this.activeVehicle,inCar:this.inCar,insideShop:this.insideShop,shopReturn:this.shopReturn,time:this.time,distance:this.distance,crashes:this.crashes,recoveries:this.recoveries,subsCollected:this.subsCollected,wanted:this.wanted,pursuitAge:this.pursuitAge,free:this.free,done:this.done,arrested:this.arrested,impounded:this.impounded,arrests:this.arrests,pookie:this.pookie.snapshot(),dandelionsPicked:this.dandelionsPicked,hasDandelions:this.hasDandelions,extras:this.adventure.snapshot(),...this.story?.two?.quest?.keeping?.()});}
 restore(s){
  if(!isGameSave(s))return;
  if(s.worldLayout!==WORLD_LAYOUT){s={...s,worldLayout:WORLD_LAYOUT,player:{...HOME,y:HOME.y+35,a:Math.PI/2,walk:0},inCar:false,insideShop:false,interior:null,wanted:0,...Object.fromEntries(VEHICLE_IDS.map(id=>[id,createVehicle(id)]))};}
  this.stage=s.stage;for(const k of ['time','distance','crashes','recoveries','subsCollected'])if(Number.isFinite(s[k])&&s[k]>=0)this[k]=s[k];
  if(!this.subsCollected&&s.subsBought>0)this.adventure.data.subCustomer=true;
  this.kartAtTrack=s.kartAtTrack!==false;
  for(const k of VEHICLE_IDS){const v=s[k];restorePanels(this[k],v);if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.a)&&(stored(v)||!(k==='kart'&&this.kartAtTrack?circuitBlocked(v.x,v.y,23):blocked(v.x,v.y,23))))Object.assign(this[k],{x:v.x,y:v.y,a:v.a,hp:clamp(Number.isFinite(v.hp)?v.hp:100,1,100),speed:0});}
  if(s.pandaHome!=='farm-v38'&&s.panda&&Math.hypot(s.panda.x-1510,s.panda.y-4415)<100&&!(s.inCar&&s.activeVehicle==='panda'))Object.assign(this.panda,CAR_SPAWNS.panda);
  this.activeVehicle=VEHICLE_IDS.includes(s.activeVehicle)?s.activeVehicle:'rs3';this.inCar=!!s.inCar;this.interior=!this.inCar&&INTERIORS[s.interior]?s.interior:s.insideShop?'subshop':null;this.insideShop=this.interior==='subshop';
  const p=s.player;if(this.interior){const room=INTERIORS[this.interior];Object.assign(this.player,room.entry,{a:-Math.PI/2,walk:0});this.shopReturn=room.door;if(s.interiorLayout===INTERIOR_LAYOUT&&p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&!interiorBlocked(this.interior,p.x,p.y,11,this.custody.open))Object.assign(this.player,p);}
  else if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.a)&&!blocked(p.x,p.y,11))Object.assign(this.player,p);
  this.activeBike=s.activeBike==='motocross'?'motocross':'bicycle';
  for(const [key,wire] of [['bicycle','bike'],['motocross','motocross']]){const v=s[wire];if(key==='motocross')restorePanels(this[key],v);if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.a)&&(stored(v)||!blocked(v.x,v.y,BIKE.radius)))Object.assign(this[key],{x:v.x,y:v.y,a:v.a,speed:0,...(key==='motocross'?{hp:clamp(Number.isFinite(v.hp)?v.hp:100,0,100)}:{})});}
  this.onBike=!!s.onBike&&!this.inCar&&!this.interior&&!this.circuit.active;this.arrestedOnBike=!!s.arrestedOnBike;
  if(this.riding){this.player.x=this.actor.x;this.player.y=this.actor.y;}
  this.pandaBoost=new PandaBoost(s.pandaBoost);this.skylineBoost=new SkylineBoost(s.skylineBoost);this.aldi=new AldiMode(s.aldi);if(this.activeVehicle==='skyline'&&!this.treasure.unlocked){this.activeVehicle='rs3';this.inCar=false;}this.free=!!s.free;this.done=!!s.done;if(s.wanted)this.addHeat(clamp(s.wanted,0,3));
  this.pursuitAge=Number.isFinite(s.pursuitAge)?Math.max(0,s.pursuitAge):s.wanted?30:0;
  this.arrests=Number.isInteger(s.arrests)&&s.arrests>=0?s.arrests:0;this.arrested=!!s.arrested;this.impounded=[...VEHICLE_IDS,'motocross'].includes(s.impounded)?s.impounded:null;
  if(this.interior){this.wanted=0;this.cops=[];}if(this.arrested){this.wanted=0;this.cops=[];}if(this.impounded){this.inCar=false;Object.assign(this[this.impounded],POLICE.bay);}
  this.pookie.restore(s.pookie,this.pookieContext());this.dandelionsPicked=!!s.dandelionsPicked||this.pookie.following;this.hasDandelions=!!s.hasDandelions&&this.dandelionsPicked&&!this.pookie.following;if(!s.incident&&s.destroyedId&&[...VEHICLE_IDS,'motocross'].includes(s.destroyedId))this.respawnVehicle(s.destroyedId);
 }
 pookieContext(){
  const actor=this.actor,people=this.pookie.following&&this.story&&this.living&&this.hiroji?ambientActors(this).filter(p=>!p.passenger).map(p=>this.interior==='police'&&p.name==='Officer'&&!p.id?policeActors(this)?.officer||p:p):[],bodies=this.interior?[]:[...this.vehicles,...this.bikes,...this.traffic,...this.cops,...this.missionVehicles];
  return {actor,inCar:this.riding,insideShop:this.interior||false,scripted:!!(this.story?.controlLocked||this.custody.active),blocked:(x,y,r=6)=>{
   if(this.isBlocked(x,y,r)||Math.hypot(x-actor.x,y-actor.y)<r+17||people.some(p=>Math.hypot(x-p.x,y-p.y)<r+13))return true;
   return bodies.some(b=>{const shape=bodyShape(b),a=b.a||0,dx=x-b.x,dy=y-b.y;return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<shape.length/2+r&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<shape.width/2+r;});
  }};
 }
 syncPookie(){if(this.pookie.following)this.pookie.relocate(this.pookieContext());}
 resetDrivingInputs(cancelAssists=false){this.braking.reset();if(cancelAssists){this.assist.reset();this.pandaBoost.stop();this.skylineBoost.stop();this.finishWheelie();}}
 finishWheelie(reason='release'){
  const result=this.wheelie.finish(reason);if(!result)return false;
  const key=this.activeBike,records=this.adventure.data.wheelieRecords;
  if(result.metres>.05&&result.metres>(records[key]||0)+.0001){records[key]=result.metres;this.emit('wheelieRecord',{bike:key,metres:result.metres});this.emit('save');}
  return true;
 }
 clearGhost(){this.motion.vehicle=null;this.motion.sliding=false;resetGrip(this.motion);this.bikeMotion=createBikeMotion();this.ghostTime=0;this.vehicleContacts=new WeakSet();for(const car of [...this.vehicles,...this.bikes])this.impacts.clear(car);}
 get topSpeed(){const top=this.boostVehicle&&this.boost.active?this.boostSpec.topMPH/MPH_PER_UNIT:this.activeVehicle==='f1'&&this.assist.drs==='active'?DRS_TOP_MPH/MPH_PER_UNIT:this.activeVehicle==='rs3'&&!this.beast.active&&this.assist.launch==='boost'?LAUNCH_TOP_MPH/MPH_PER_UNIT:ENGINE_VOICES[this.performanceType].topSpeed;return top*healthScale(this.car)*this.haul;}
 // Half of everything, for as long as there is a sleigh on the back.
 get haul(){return this.inCar&&this.car?.trailer?.model==='sleigh'?.5:1;}
 get speedLimit(){if(this.activeVehicle==='clio'&&this.aldi.active)return this.topSpeed;if(this.inCar&&this.activeVehicle==='rs3'&&this.story?.fifth&&this.story.sting.terrainExempt)return this.topSpeed;if(this.boostVehicle&&this.boost.active)return this.topSpeed;return VEHICLES[this.performanceType].allTerrain?this.topSpeed:Math.min(this.topSpeed,SURFACES[this.surfaceAt(this.car.x,this.car.y)].limitMPH/MPH_PER_UNIT*healthScale(this.car));}
 activateDRS(input={}){return this.inCar&&!this.arrested&&this.activeVehicle==='f1'&&this.assist.activateDRS(input);}
 canPickDandelions(){return !this.circuit.active&&!this.inCar&&!this.interior&&!this.dandelionsPicked&&dist(this.player,DANDELIONS)<72;}
 canTalkPookie(){const p=this.pookie;if(p.following)return true;if(p.run||this.inCar)return false;return (p.den?.room||null)===(this.interior||null)&&dist(this.player,p)<75;}
 pickDandelions(){if(!this.canPickDandelions())return false;this.dandelionsPicked=true;this.hasDandelions=true;this.adventure.discover('flowers',this);this.emit('extraDialog',{lines:[pickupLine('dandelions','A little bunch for someone small.')]});this.emit('pickup');this.emit('save');return true;}
 interactPookie(){
  if(this.arrested||!this.canTalkPookie())return false;
  if(this.globo.active)return false;this.compendium.discover('rabbit',this);this.adventure.discover('pookie',this);this.emit('pookieSound');
  if(!this.pookie.following&&this.hasDandelions){this.hasDandelions=false;this.pookie.following=true;this.pookie.discovered=true;this.syncPookie();this.talk('pookieThanks');this.emit('toast',{text:'Pookie is coming with you.'});}
  else if(!this.pookie.discovered){this.pookie.discovered=true;this.talk('pookieHungry');}
  else this.talk('pookieChat');
  this.emit('save');return true;
 }
 start(){this.story.start(this);}

 farmPropNear(){if(this.riding||this.interior||this.circuit.active)return null;const tractor=FARM_CLUTTER.find(p=>p.kind==='tractor'),p=this.player;if(Math.hypot(p.x-clamp(p.x,tractor.x,tractor.x+tractor.w),p.y-clamp(p.y,tractor.y,tractor.y+tractor.h))<65)return 'TRACTOR';const t=this.story?.transporter;if(t){const a=t.angle||0,dx=p.x-t.x,dy=p.y-t.y,u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a),half=t.loaded?110:77;if(Math.hypot(Math.max(0,Math.abs(u)-half),Math.max(0,Math.abs(v)-(t.loaded?36:27)))<65)return 'TRANSPORTER';}return null;}
 actionLabel(){
  if(this.incidentLocked||this.access.sequence)return '';
  if(this.story?.two?.grandma)return this.story.two.actionLabel(this);
  if((this.inCar||this.onBike&&this.story?.two?.quest?.quit)&&this.story?.arrivalExitLocked)return this.canRepair()?'REPAIR VEHICLE':this.story.two?.quest?.quit?.(this)||'';
  if(this.custody.active||this.story?.controlLocked||this.globo.active||this.destroyed||this.repair||this.race.driving)return '';if(this.treasure.revealing)return '';if(this.story?.fifth&&this.story.sting.active&&this.riding&&this.activeVehicle!=='rs3')return 'RETURN TO GERTRUDE';if(this.canRepair())return 'REPAIR VEHICLE';if(this.garage.near(this))return 'OPEN GARAGE';const treasure=this.treasure.actionLabel(this);if(treasure)return treasure;
  const storyLabel=!this.actor.temporary&&this.story?.actionLabel(this);if(storyLabel)return storyLabel;if(this.wildlife.east?.landed(this))return 'GREET RED KITE';const farmProp=this.farmPropNear();if(farmProp)return 'CHECK '+farmProp;
  const living=this.living.actionLabel(this);if(living)return living;const brother=this.family.actionLabel(this);if(brother)return brother;const east=this.east.actionLabel(this);if(east)return east;
  if(this.arrested)return '';if(this.farmPandaLocked())return 'LOCKED';
  const trackLabel=this.track.actionLabel(this);if(trackLabel)return trackLabel;
  if(this.canEnterCircuit())return 'ENTER CIRCUIT';
  if(this.onBike)return this.activeBike==='motocross'?'DISMOUNT MOTOCROSS':'DISMOUNT BICYCLE';if(this.nearBike())return this.nearestBike().type==='moto'?(this.impounded==='motocross'?'LOCKED':'RIDE MOTOCROSS'):'RIDE BICYCLE';
  const contentLabel=driftLabel(this)||lunchLabel(this)||optionalContentLabel(this);if(contentLabel)return contentLabel;
  if(this.interior){const room=INTERIORS[this.interior];if(dist(this.player,room.exit)<EXIT_REACH)return 'LEAVE '+room.name.toUpperCase();const optional=this.adventure.actionLabel(this);if(optional)return optional;const spot=spotNear(this.interior,this.player);if(spot){if(spot.id==='grandma'&&this.story?.sting.state.grandmaArrested)return '';return spot.label;}return this.canTalkPookie()?'TALK TO POOKIE':'';}
  if(this.impounded&&this.nearImpoundDesk())return 'RECOVER '+this[this.impounded].name.toUpperCase();
  const optionalLabel=this.adventure.actionLabel(this);if(optionalLabel)return optionalLabel;
  const secret=this.adventure.secretNear(this);if(secret)return secret.label;
  if(this.insideShop){if(dist(this.player,SHOP.counter)<95)return 'COLLECT TOASTED SUB';if(dist(this.player,SHOP.exit)<75)return 'LEAVE 2sub2way';return this.pookie.following?'TALK TO POOKIE':'';}
  const o=this.objective;
  if(!this.inCar&&!this.circuit.active){const door=doorNear(this.player);if(door&&!(door==='power-station'&&this.story?.two?.doorShut(door,this))&&!this.story?.audi.blocksInteriors&&!(this.story?.fifth&&this.story.sting.blocksInteriors))return door==='cave'?'OPEN SMALL DOOR':'ENTER '+INTERIORS[door].name.toUpperCase();const beast=this.wildlife.beside(this);if(beast)return 'GREET '+(beast.kind==='kite'?'RED KITE':beast.kind.toUpperCase());const animal=this.wildlife.nearest(this.player);if(animal&&(animal.kind==='horse'||isLakes(this.player.x,this.player.y))&&!(animal.flee>0))return animal.kind==='muntjac'?'SAY HELLO':'GREET '+animal.kind.toUpperCase();}
  if(this.inCar)return Math.abs(this.car.speed)>55?'SLOW DOWN TO GET OUT':'EXIT '+this.car.name.toUpperCase();
  if(this.interior==='grandma'&&dist(this.player,GRANDMA)<85&&(!this.nearestVehicle()||dist(this.player,GRANDMA)<dist(this.player,this.nearestVehicle())))return 'TALK TO GRANDMA';
  if(dist(this.player,SHOP.door)<75)return 'ENTER 2sub2way';
  if(!this.pookie.following&&this.canTalkPookie())return this.hasDandelions?'FEED POOKIE':'TALK TO POOKIE';
  if(this.canPickDandelions())return 'PICK DANDELIONS';
  const v=this.nearestVehicle();if(v?.type==='traffic')return 'DRIVE '+v.name.toUpperCase();return v?(v.type===this.impounded?'LOCKED':'ENTER '+(v.type==='panda'&&!this.adventure.data.discoveries.includes('panda')?'VEHICLE':v.name.toUpperCase())):this.pookie.following?'TALK TO POOKIE':'';
 }
 action(){
  if(this.incidentLocked||this.access.sequence)return false;
  if((this.inCar||this.onBike&&this.story?.two?.quest?.quit)&&this.story?.arrivalExitLocked)return this.canRepair()?this.startRepair():this.story.two?.quest?.quit?.(this)?this.story.two.quest.act(this):false;
  if(this.garageIntro.active)return false;
  if(this.custody.active||this.story?.controlLocked||this.globo.active||this.arrested||this.treasure.revealing||this.destroyed||this.repair||this.race.driving)return false;if(this.canRepair())return this.startRepair();if(this.garage.near(this)){this.emit('openGarage');return true;}
  if(!this.actor.temporary&&this.story?.act(this))return true;{const bird=this.wildlife.east?.landed(this);if(bird)return this.wildlife.east.act(this,bird);}if(this.farmPropNear()){this.emit('extraDialog',{lines:[['Charlie','','It’s locked.']]});return true;}if(this.farmPandaLocked()){this.emit('extraDialog',{lines:[['Charlie','LOCKED','Locked']]});return true;}
  if(this.track.interact(this))return true;
  if(this.treasure.act(this))return true;
  if(this.living.act(this))return true;if(this.family.act(this))return true;if(this.east.act(this))return true;
  if(this.canEnterCircuit())return this.enterCircuit();
  if(this.onBike)return this.dismountBike();if(this.nearBike())return this.mountBike();
  if(driftAction(this)||lunchAction(this)||optionalContentAction(this))return true;
  if(this.interior)return this.interiorAction();
  if(!this.inCar&&!this.circuit.active){const door=doorNear(this.player);if(door)return this.enterInterior(door);if(this.wildlife.act(this))return true;}
  if(this.impounded&&this.nearImpoundDesk())return this.claimImpounded();
  if(this.adventure.act(this))return true;
  if(this.adventure.secretAct(this))return true;
  if(this.insideShop){if(dist(this.player,SHOP.counter)<95)return this.collectSub();if(dist(this.player,SHOP.exit)<75){this.leaveShop();return true;}return this.pookie.following?this.interactPookie():false;}
  if(this.inCar){
   if(this.story?.fifth&&!this.story.sting.beforeExit(this))return false;
   if(Math.abs(this.car.speed)>55){this.emit('toast',{text:'Slow down before getting out.'});return false;}
   const homeExit=this.story?.fifth&&this.story.sting.phase==='run-home'&&this.activeVehicle==='rs3'?this.story.sting.planHomeExit(this):null;
   if(homeExit===false){this.emit('toast',{text:'The left side is blocked. Make a little room before getting out.'});return false;}
   return this.access.begin(this.car,false,homeExit);
  }
  const o=this.objective;
  if(this.interior==='grandma'&&dist(this.player,GRANDMA)<85&&(!this.nearestVehicle()||dist(this.player,GRANDMA)<dist(this.player,this.nearestVehicle()))){this.talk('grandmaHello');return true;}
  if(dist(this.player,SHOP.door)<75){this.enterShop();return true;}
  if(!this.pookie.following&&this.canTalkPookie())return this.interactPookie();
  if(this.canPickDandelions())return this.pickDandelions();
  const v=this.nearestVehicle();
  if(v){if(v.type===this.impounded){this.emit('extraDialog',{lines:[['Charlie','','Locked']]});return true;}return this.access.begin(v,true);}
  if(this.pookie.following)return this.interactPookie();
  return false;
 }
 seatVehicle(v){
  if(this.circuit.active){this.circuit.vehicle=v.type;this.circuit.resetRun();}this.activeVehicle=v.key||v.type;if(!v.temporary&&this.activeVehicle!=='rs3')this.adventure.discover(this.activeVehicle,this);this.inCar=true;this.player.x=v.x;this.player.y=v.y;this.resetDrivingInputs(true);this.clearGhost();this.syncPookie();this.footstepDistance=0;this.emit('door',{kind:'vehicle',entering:true});this.emit('vehicleEnter',{vehicle:this.activeVehicle,model:VEHICLES[this.activeVehicle].model});if(!v.temporary)this.story?.onVehicleEnter(this.activeVehicle,this);this.emit('save');
 }
 unseatVehicle(p,homeExit){
   Object.assign(this.player,p);this.car.speed=0;this.inCar=false;this.resetDrivingInputs(true);this.clearGhost();this.syncPookie();this.footstepDistance=0;this.emit('door',{kind:'vehicle',entering:false});if(this.story?.fifth)this.story.sting.onVehicleExit(this,homeExit);this.syncPookie();return true;
 }
 mountBike(){const next=this.nearestBike();if(!next)return false;if(next.type==='moto'&&this.impounded==='motocross'){this.emit('extraDialog',{lines:[['Charlie','','Locked']]});return true;}this.access.onFootLoan=false;this.activeBike=next.type==='moto'?'motocross':'bicycle';this.onBike=true;this.inCar=false;if(this.circuit.active){this.circuit.vehicle=this.activeBike;this.circuit.resetRun();}Object.assign(this.player,{x:this.bike.x,y:this.bike.y,a:this.bike.a});this.resetDrivingInputs(true);this.clearGhost();this.syncPookie();if(this.pookie.following)this.emit('pookieHop',{entering:true});if(this.activeBike==='motocross'){this.adventure.discover('motocross',this);this.emit('bikeEnter',{model:MOTO.name});}else{if(this.adventure.discover('bicycle',this))this.emit('vehicleUnlock',{id:'bicycle',first:false,line:VEHICLE_NOTES.bicycle.line});this.emit('bikeBell');}this.emit('save');return true;}
 dismountBike(){if(!this.onBike)return false;if(this.bike.speed>100){this.emit('toast',{text:'Brake before hopping off the bike.'});return false;}const b=this.bike,p=vehicleExitPose(b,(x,y,r)=>this.isBlocked(x,y,r),this.circuit.active?[...this.circuitVehicles,...this.circuitBikes]:[...this.vehicles,...this.bikes,...this.traffic,...this.cops],37);if(!p){this.emit('toast',{text:'Roll into a little more space before hopping off.'});return false;}this.finishWheelie();b.speed=0;this.onBike=false;Object.assign(this.player,p,{a:b.a});this.resetDrivingInputs(true);this.syncPookie();if(this.pookie.following)this.emit('pookieHop',{entering:false});this.footstepDistance=0;this.emit('save');return true;}
 rideBike(dt,input){
  const b=this.bike,prev={x:b.x,y:b.y,a:b.a},m=this.bikeMotion;
  if(this.wheelie.active&&!input.wheelie)this.finishWheelie();
  this.wheelie.sample(!!input.wheelie,b.speed);
  const controls=this.wheelie.active?{...input,up:false,left:false,right:false,axisX:0,brake:false}:input;
  if(b.type==='moto')this.scenery.strike(this,b,dt,m.angle??b.a);
  if(this.destroyed)return;
  const travelled=cycle(b,dt,controls,{surface:this.surfaceAt(b.x,b.y),move:(b,x,y,r)=>this.move(b,x,y,r),motion:m});this.distance+=travelled;this.wheelie.travel(travelled);
  if(m.hit){if(b.type==='moto')this.collisionFX.wall(this,b,this.staticContacts.get(b),b.speed/.55,b.a);this.finishWheelie('impact');if(b.type==='moto'&&travelled/dt>35&&this.hitCooldown===0)this.crash(Math.min(14,Math.max(5,b.speed*.08)));}else if(b.speed<=.001)this.finishWheelie('stop');
  if(b.type==='moto'&&controls.up&&!controls.down&&!controls.brake){m.exhaustClock+=dt;while(m.exhaustClock>=.12){m.exhaustClock-=.12;const life=.32+this.rng()*.12;this.particles.push({kind:'smoke',source:'motocross-exhaust',x:b.x-Math.cos(b.a)*26-Math.sin(b.a)*11,y:b.y-Math.sin(b.a)*26+Math.cos(b.a)*11,vx:-Math.cos(b.a)*19+(this.rng()-.5)*5,vy:-Math.sin(b.a)*19+(this.rng()-.5)*5,life,duration:life,size:3.2,growth:10,opacity:.42});}}else m.exhaustClock=0;
  this.impacts.stepFree(b,dt,(b,x,y)=>this.move(b,x,y,BIKE.radius));
  for(const other of this.vehicles)if(other.type!==this.impounded)this.vehicleImpact(other,other.racer?'racer':'parked');
  if(m.sliding){
   this.skids.push({x1:prev.x,y1:prev.y,a1:prev.a,x2:b.x,y2:b.y,a2:b.a,halfTrack:0,rearOffset:22,single:true});m.fxClock+=dt;m.soundClock+=dt;
   while(m.fxClock>=1/14){m.fxClock-=1/14;const life=.4+this.rng()*.2;this.particles.push({kind:'smoke',source:'bicycle',surface:this.surfaceAt(b.x-Math.cos(b.a)*22,b.y-Math.sin(b.a)*22),x:b.x-Math.cos(b.a)*22,y:b.y-Math.sin(b.a)*22,vx:Math.cos(m.angle)*b.speed*.04+(this.rng()-.5)*10,vy:Math.sin(m.angle)*b.speed*.04+(this.rng()-.5)*10,life,duration:life,size:2.5+this.rng()*1.5,growth:6,opacity:.35});}
   if(m.soundClock>=.2){m.soundClock%=.2;this.emit('skid',{bicycle:true});}
  }else{m.fxClock=0;m.soundClock=0;}
  Object.assign(this.player,{x:b.x,y:b.y,a:b.a});if(b.type==='moto'&&b.hp<=0)this.beginVehicleDeath();
 }
 enterInterior(id){if(id==='base'&&this.story?.two&&(!this.story.two.garageOpen||this.wanted)||this.story?.two?.doorShut(id,this))return false;if(this.story?.fifth&&this.story.sting.active&&(this.story.sting.blocksInteriors||id!=='home'))return false;if(this.story?.fourth&&(this.story.audi.blocksInteriors||id==='grandma'&&['grandma','locked-dialog','departure'].includes(this.story.audi.phase)))return false;if(!INTERIORS[id]||this.riding||this.circuit.active)return false;const room=INTERIORS[id];this.interior=id;this.insideShop=id==='subshop';this.inCar=false;this.wanted=0;this.bust=0;this.escape=0;this.cops=[];this.seen=false;this.shopReturn=room.door;Object.assign(this.player,{...room.entry,a:-Math.PI/2,walk:0});this.syncPookie();this.footstepDistance=0;this.emit('door',{kind:'shop'});this.emit('scene');if(id==='hiroji')this.adventure.discover('hiroji',this);if(id==='subshop')this.adventure.discover('subshop',this);if(id==='cave')this.adventure.discover('crossCave',this);this.story?.onEnterInterior(id,this);if(id==='farm-office')this.emit('ambient',{speaker:'Charlie',text:'Bingo'});this.emit('save');return true;}
 leaveInterior(){if(!this.interior)return false;const id=this.interior,room=INTERIORS[id];this.interior=null;this.insideShop=false;Object.assign(this.player,{x:room.door.x,y:room.door.y+30,a:Math.PI/2,walk:0});this.syncPookie();this.footstepDistance=0;this.emit('door',{kind:'shop'});this.emit('scene');this.story?.onLeaveInterior(id,this);this.emit('save');return true;}
 interiorAction(){if(this.story?.two?.grandma)return this.story.two.act(this);const room=INTERIORS[this.interior];if(dist(this.player,room.exit)<EXIT_REACH)return this.leaveInterior();if(!this.actor.temporary&&this.story?.act(this))return true;if(this.adventure.act(this))return true;const spot=spotNear(this.interior,this.player);if(spot){if(spot.id==='fridge'){if(!this.homeCoke){this.homeCoke=true;this.emit('missionItem',{id:'coke',name:'Coke'});this.emit('pickup');this.emit('save');}this.emit('ambient',{speaker:'Charlie',text:'Ah, Coke, my only weakness.'});return true;}if(spot.id==='home-tv'){this.emit('extraDialog',{lines:[['Charlie','','Vice City, baby!']]});return true;}if(spot.id==='hiroji'){this.emit('extraDialog',{lines:this.hiroji.chat()});return true;}if(spot.id==='sub')return this.collectSub();if(spot.id==='grandma'&&this.story?.sting.state.grandmaArrested)return false;if(spot.id==='grandma'){this.talk('grandmaHello');return true;}if(spot.id==='police'){this.emit('extraDialog',{lines:[['Officer','BOROUGH POLICE','Can I help you, son?']]});return true;}if(spot.id==='piano'){this.emit('piano');return true;}const lines={wildward:['Host','WILDWARD · PIZZA & PASTA','Welcome to Wildward. Fresh pizza, proper pasta, and a table with a view. You look like you’ve earned a sit-down.'],church:['Charlie','ST PETER’S','Quiet for a minute. Even Gertrude would approve.'],market:['Shopkeeper','Aldi','Milk, bread, tomatoes. All the essentials. No getaway drivers in aisle three, please.'],school:['Noticeboard','HUXLOW','Lost property: one football, two boots and Isaac’s entire organisational system.']};this.emit('extraDialog',{lines:[lines[spot.id]]});return true;}return this.canTalkPookie()?this.interactPookie():false;}
 enterShop(){return this.enterInterior('subshop');}
 leaveShop(){return this.leaveInterior();}
 collectSub(){this.subsCollected++;this.adventure.data.subCustomer=true;this.adventure.discover('subshop',this);this.talk('subCollected','subs');this.emit('save');return true;}
 canEnterCircuit(){return !this.actor.temporary&&!this.circuit.active&&this.riding&&inTrackParking(this.actor)&&Math.abs(this.actor.speed)<55&&this.adventure.data.circuitUnlocked&&this.track.raised&&!this.arrested&&!this.impounded;}
 enterCircuit(){
  if(!this.canEnterCircuit())return false;this.race.cancel();
  if(this.wanted){this.emit('toast',{text:'Lose the police before entering the club.'});return false;}
  this.resetDrivingInputs(true);this.circuit.enter(this.actor,this.rideId);this.player.x=this.actor.x;this.player.y=this.actor.y;this.clearGhost();this.particles=[];this.skids=[];this.syncPookie();this.adventure.pin=null;this.emit('scene');this.emit('toast',{text:'Whilton Mill'});this.emit('save');return true;
 }
 leaveCircuit(){if(!this.circuit.active)return false;this.race.cancel();const base=this.circuit.townVehicle||this.circuit.vehicle,home=this.circuit.returnPose;
  const chosen=this.riding?this.rideId:this.circuit.vehicle;const moves=this.trackReturnPlan(chosen);if(!moves){this.emit('toast',{text:'The exit is busy. Wait a moment for a clear space.'});return false;}this.resetDrivingInputs(true);for(const {body,pose} of moves){if(this.traffic.includes(body)){body.trackExitCruise=body.speed||75;body.trackExitParked=true;body.roadSpeed=0;}Object.assign(body,pose);this.impacts.clear(body);}this.impacts.clear(this[chosen]);
  this.circuit.leave(this[chosen]);if(chosen==='kart')this.kartAtTrack=false;this.onBike=['bicycle','motocross'].includes(chosen);this.inCar=!this.onBike;if(this.onBike)this.activeBike=chosen;else this.activeVehicle=chosen;Object.assign(this.player,{x:this.actor.x,y:this.actor.y,a:this.actor.a});this.clearGhost();this.particles=[];this.skids=[];this.syncPookie();this.emit('scene');this.emit('save');return true;}
 restartCircuit(){if(!this.circuit.active)return;this.race.cancel();this.resetDrivingInputs(true);const chosen=this.riding?this.rideId:this.circuit.vehicle;this.onBike=['bicycle','motocross'].includes(chosen);this.inCar=!this.onBike;if(this.onBike)this.activeBike=chosen;else this.activeVehicle=chosen;this.circuit.resetRun(this.actor);this.player.x=this.actor.x;this.player.y=this.actor.y;this.clearGhost();this.particles=[];this.skids=[];this.syncPookie();this.emit('scene');this.emit('toast',{text:'Back at the line. Your personal best is safe.'});}
 addHeat(level){if(this.incidentLocked||this.story?.getaway||this.story?.two?.quest)return;if(!this.wanted)this.pursuitAge=0;this.wanted=Math.max(this.wanted,level);this.escape=0;this.grace=2;this.policeClock=0;this.ensureCops();}
 ensureCops(){const count=this.wanted===3?4:this.wanted===2?3:this.wanted===1?2:0;while(this.cops.length<count){const p=this.mapActor,candidates=nodes.filter(n=>!isLakes(n.x,n.y)&&adjacent(n,true).length&&dist(n,p)>480&&dist(n,p)<1300),pose=policeSpawnPose(this,candidates,Math.floor(this.rng()*candidates.length));if(!pose)break;this.cops.push({id:'police-pursuer-'+ ++this.policeSerial,type:'police',police:true,...pose,speed:0,path:[],repath:0,stuck:0,last:{x:pose.x,y:pose.y}});}}
 recover(){
  if(this.incidentLocked||this.access.sequence)return false;
  if(this.garageIntro.active)return false;
  if(this.story?.two?.quest?.seatLocked){if(this.story.controlLocked)return false;this.story.two.quest.again(this);return true;}
  if(this.pursuitActive)return false;
  if(this.story?.fifth&&this.story.sting.active)return this.story.sting.locked||!this.story.sting.state.checkpoint?false:this.story.sting.fail(this,'Try again from the mission checkpoint.');
  if(this.story?.followup.waiting||this.story?.followup.alerting)return false;
  if(this.story?.fourth&&this.story.audi.phase==='exit-walk')return false;
  if(this.story?.fourth&&this.story.audi.policeActive)return this.story.audi.fail(this);
  if(this.custody.active)return false;if(this.story?.third&&this.story.trail.active)return this.story.trail.fail(this,'Return to the checkpoint to continue the mission.');
  if(this.globo.active||this.treasure.revealing||this.destroyed||this.repair)return false;
  if(this.arrested)return;
  if(this.circuit.active){this.restartCircuit();return;}
  if(this.impounded&&!this.onBike){this.emit('toast',{text:'The keys are at the police vehicle-release kiosk. Follow the pink marker.'});return;}
  if(this.interior){this.emit('toast',{text:'Leave the building before recovering your car.'});return;}
  const body=this.onBike?this.bike:this.car,afoot=!this.riding;if(afoot&&(body.visible===false||body===this.rs3&&this.story?.two?.stowed)){this.emit('toast',{text:'That one is out of action for now.'});return false;}const p=recoveryPose(this,body,this.actor);if(!p){this.emit('toast',{text:'No clear recovery spot is available. Try again when the road is clear.'});return false;}
  Object.assign(body,{x:p.x,y:p.y,a:p.a,speed:0});if(!afoot)Object.assign(this.player,{x:p.x,y:p.y});this.impacts.clear(body);this.resetDrivingInputs(true);this.clearGhost();this.syncPookie();this.recoveries++;this.emit('toast',{text:this.onBike?'Bike back on the road.':this.car.name+' recovered. Ward Autos can sort the dents.'});this.emit('save');return true;
 }
 busted(){if(this.story?.fourth&&this.story.audi.policeActive)return this.story.audi.arrest(this);if(this.story?.getaway){this.story.fail(this);return;}if(this.arrested||this.incident)return false;
  if(this.circuit.active)this.leaveCircuit();
  this.arrestedOnBike=this.onBike;this.arrested=true;this.arrests++;
  startIncident(this,'busted');return true;
 }
 impoundArrestVehicle({preserveExisting=false}={}){
  if(this.car.temporary||this.access.onFootLoan&&!this.riding&&!this.arrestedOnBike){
   if(this.car.temporary)this.access.remove(this.car);
   this.access.onFootLoan=false;this.inCar=false;return;
  }
  if(this.onBike||this.arrestedOnBike){if(this.activeBike==='motocross'){this.impounded='motocross';Object.assign(this.motocross,POLICE.bay,{speed:0});}else{if(!preserveExisting)this.impounded=null;Object.assign(this.bike,{x:POLICE.release.x-70,y:POLICE.release.y+15,speed:0});}}else if(this.inCar||this.arrested){this.impounded=this.activeVehicle;this.collisionFX.clear(this.car);Object.assign(this.car,POLICE.bay,{hp:100,speed:0});}this.onBike=false;this.inCar=false;}
 releaseFromCustody(){if(!this.arrested)return false;this.impoundArrestVehicle();this.onBike=false;this.arrestedOnBike=false;this.arrested=false;this.inCar=false;this.grace=8;this.resetDrivingInputs(true);this.clearGhost();this.recoveries++;this.custody.begin(this);this.syncPookie();return true;}
 claimImpounded(){if(!this.impounded)return false;const id=this.impounded,lines=impoundDialogue(id,this[id]);this.impounded=null;this.grace=8;this.emit('extraDialog',{lines});this.emit('save');return true;}

 canRepair(){return !this.incidentLocked&&!this.circuit.active&&!this.interior&&this.riding&&damageable(this.actor)&&this.actor.x>REPAIR_BAY.x+8&&this.actor.x<REPAIR_BAY.x+REPAIR_BAY.w-8&&this.actor.y>REPAIR_BAY.y+8&&this.actor.y<REPAIR_BAY.y+REPAIR_BAY.h-8&&Math.abs(this.actor.speed)<30&&!this.destroyed&&!this.repair;}
 startRepair(){if(!this.canRepair())return false;this.repair=repairState(this);this.impacts.clear(this.actor);this.clearGhost();this.actor.speed=0;this.resetDrivingInputs(true);this.emit('repairStart');this.emit('save');return true;}
 startRace(){return this.race.start(this);}
 beginVehicleDeath(){if(this.story?.fifth&&this.story.sting.active)return this.story.sting.fail(this,'Gertrude couldn’t make it. Try the checkpoint.');if(this.story?.fourth&&['heli-brake','heli-protest'].includes(this.story.audi.phase)){this.actor.speed=0;this.impacts.clear(this.actor);this.resetDrivingInputs(true);return true;}if(this.story?.fourth&&this.story.audi.policeActive)return this.story.audi.fail(this,'The vehicle couldn’t make it. Try the pursuit checkpoint.');if(this.story?.third&&this.story.trail.active)return this.story.trail.fail(this,'The vehicle couldn’t make it.');if(this.story?.getaway)return this.story.fail(this,'Gertrude couldn’t make it. Try again from the confrontation.');if(this.destroyed||!this.riding||!damageable(this.actor))return false;this.destroyed={id:this.rideId,age:0,pose:{x:this.actor.x,y:this.actor.y,a:this.actor.a}};this.actor.hp=0;this.repair=null;this.race.cancel();this.emit('vehicleExplosion');startIncident(this,'wasted');return true;}
 respawnVehicle(id){if(this.story?.two?.duty&&!this.story.two.duty.roaming)return this.story.two.duty.again(this);const loan=this[id]?.temporary;if(id!==null&&!loan&&![...VEHICLE_IDS,'motocross'].includes(id))return;const base=this.circuit.townVehicle;if(this.circuit.active&&base&&base!==id&&this[base])Object.assign(this[base],this.circuit.returnPose,{speed:0});this.circuit.active=false;this.circuit.resetRun();this.race.cancel();if(id!==null){this.impacts.clear(this[id]);this.collisionFX.clear(this[id]);if(loan){this.access.remove(this[id]);this.access.onFootLoan=false;}else if(id==='motocross')Object.assign(this.motocross,createMotocross());else Object.assign(this[id],createVehicle(id));if(id==='kart')this.kartAtTrack=true;}this.destroyed=null;this.repair=null;this.inCar=false;this.onBike=false;this.arrested=false;this.impounded=this.impounded===id?null:this.impounded;this.wanted=0;this.cops=[];this.bust=0;this.escape=0;this.interior='home';this.insideShop=false;Object.assign(this.player,INTERIORS.home.entry,{a:-Math.PI/2,walk:0});this.shopReturn=INTERIORS.home.door;this.resetDrivingInputs(true);this.clearGhost();this.syncPookie();this.emit('respawn');this.emit('scene');this.emit('save');}
 step(dt,input={},clock=dt){
  this.npcFrame=(this.npcFrame||0)+1;this.playerMoving=false;this.cropMovers=[];dt=clamp(dt,0,.05);let pursuitDriven=false;
  if(this.incidentLocked){stepIncident(this,clamp(clock,0,.25));return;}
  // Small race-physics steps prevent fast cars from tunnelling through narrow bodies.
  if(this.circuit.active&&dt>1/120+1e-8){const n=Math.ceil(dt*120);for(let i=0;i<n;i++)this.step(dt/n,input);return;}
  if(this.access.sequence||this.beast.boot||this.beast.fold>0||this.podcar.changing&&this.podcar.driving)input={};
  this.access.step(dt);
  this.aldi.tick(dt);this.beast.step(dt);this.podcar.step(dt);if(this.garageIntro.active){this.garageIntro.step(dt,this);this.pookie.update(dt,this.pookieContext());return;}this.kartBackfire.tick(dt);if(!this.inCar||this.activeVehicle!=='kart')this.kartBackfire.cancel();
  if(!this.speech.displayClock)this.speech.step(dt,this);this.track.step(dt);if(this.custody.active){this.custody.step(dt,this);this.pookie.update(dt,this.pookieContext());return;}
  if(this.story?.fifth&&this.story.sting.preparingLaunch){this.story.sting.prepareLaunch(dt,input,this);this.pookie.update(dt,this.pookieContext());return;}
  if(this.story?.controlLocked){this.story.step(dt,this);this.pookie.update(dt,this.pookieContext());return;}
  if(this.arrested)return;
  const cropBefore=!this.interior&&!this.circuit.active?new Map([...this.vehicles,...this.bikes,...this.traffic,...this.cops,...this.missionVehicles].map(b=>[b,{x:b.x,y:b.y}])):null;
  dt=clamp(dt,0,.05);this.time+=dt;this.collisionFX.step(dt);if(!this.interior&&!this.circuit.active)this.scenery.step(this,dt);if(this.globo.step(dt,this)){this.pookie.update(dt,this.pookieContext());return;}if(this.riding&&damageable(this.actor)&&(this.actor.hp??100)<=0){this.beginVehicleDeath();return;}if(this.repair){if(this.story?.fifth)this.story.sting.step(dt,this);if(!this.repair)return;this.actor.speed=0;if(advanceRepair(this,dt)){this.collisionFX.clear(this.actor);delete this.actor.windowSide;this.actor.hp=100;if(this.inCar&&this.boostVehicle)this.boost.refill();this.repair=null;if(this.story?.fifth)this.story.sting.onRepair(this);this.emit('repairComplete');this.emit('toast',{text:this.inCar&&this.boostVehicle?'Ward Autos · good as new. Boost topped up.':'Ward Autos · good as new.'});this.emit('save');}this.pookie.update(dt,this.pookieContext());return;}this.pandaBoost.tick(dt);this.skylineBoost.tick(dt);if(!this.inCar||this.activeVehicle!=='panda')this.pandaBoost.stop();if(!this.inCar||this.activeVehicle!=='skyline')this.skylineBoost.stop();if(this.treasure.revealing){this.treasure.step(dt,this);this.pookie.update(dt,this.pookieContext());this.exploration.reveal(this.mapActor);return;}this.hitCooldown=Math.max(0,this.hitCooldown-dt);this.ghostTime=Math.max(0,this.ghostTime-dt);if(this.ghostTime<1e-8)this.ghostTime=0;this.hornCooldown=Math.max(0,this.hornCooldown-dt);this.elapsedSave+=dt;
  if(this.circuit.active){for(const body of [...this.circuitVehicles,...this.circuitBikes])if(!body.racer&&(!this.riding||body!==this.actor))this.impacts.stepFree(body,dt,(body,x,y)=>this.move(body,x,y,isTwoWheel(body)?BIKE.radius:23));if(this.onBike)this.rideBike(dt,input);else if(this.inCar)this.drive(dt,this.race.driving?this.race.input(input):input);else this.walk(dt,input);if(this.destroyed)return;if(this.race.driving)this.race.tick(dt,this);else this.resolveSolidVehicles();if(this.destroyed)return;const lap=this.race.active?null:this.circuit.update(dt,this.riding?this.actor:this[this.circuit.vehicle],this.riding);if(lap&&lap.valid)this.adventure.recordLap(lap,this);else if(lap)this.emit('toast',{text:'Lap invalid. Cross every sector and stay on the circuit.'});}
  else if(this.interior){this.bust=0;this.walk(dt,input);}
  else {for(const b of this.bikes)if(!this.onBike||b!==this.bike)this.impacts.stepFree(b,dt,(body,x,y)=>this.move(body,x,y,BIKE.radius));for(const car of this.vehicles)if(!this.inCar||car!==this.car)this.impacts.stepFree(car,dt,(b,x,y)=>this.move(b,x,y,23));this.grace=Math.max(0,this.grace-dt);if(this.onBike){if(!this.story?.two?.quest?.cycle?.(dt,input,this))this.rideBike(dt,input);}else if(this.inCar){if(!this.story?.two?.quest?.drive(dt,input,this))this.drive(dt,input);}else this.walk(dt,input);if(this.arrested||this.destroyed)return;this.updateTraffic(dt);if(this.destroyed)return;if(this.story?.phase==='chase'){this.story.pursuit.grace=Math.max(0,this.story.pursuit.grace-dt);pursuitDriven=true;this.updatePolice(dt,this.story.pursuit);}else this.updatePolice(dt);if(this.incidentLocked||this.arrested||this.destroyed||this.story?.fourth&&this.story.audi.phase==='arrest-fade')return;this.updateAmbientCollisions();

  }
  if(!this.interior&&!this.circuit.active){const hits=this.woodenSigns.step(dt,[...this.vehicles,...this.bikes,...this.traffic,...this.cops].filter(b=>dist(b,this.actor)<1250));for(const hit of hits){hit.body.speed*=.94;if(hit.body===this.actor)this.finishWheelie('impact');this.emit('signImpact',{id:hit.id});this.emit('save');}if(hits.length)this.emit('signProgress',this.woodenSigns.progress);}
  this.story?.step(dt,this,{pursuitDriven});
  this.wheelie.animate(dt);this.bike.wheelieLift=this.onBike?this.wheelie.lift:0;
  this.living.update(dt,this);this.family.step(this,dt);this.east.step(this,dt);this.exploration.reveal(this.mapActor,this.circuit.active?'circuit':'town');this.adventure.update(dt,this);this.garage.react(dt,this);this.wildlife.update(dt,this,input);this.pookie.update(dt,this.pookieContext());this.hiroji.update(dt,this);
  if(!this.interior){for(const body of [...this.vehicles,...this.bikes,...this.traffic,...this.cops,...this.missionVehicles])if(dist(body,this.actor)<1250)this.particles.push(...this.terrainTrails.sample(body,dt,this.surfaceAt(body.x,body.y),this.rng));}
  this.stepParticles(dt);
  if(cropBefore&&!this.interior&&!this.circuit.active)this.cropMovers=[...cropBefore].filter(([b,p])=>dist(b,p)>.001).map(([b])=>b);
  if(this.skids.length>800)this.skids.splice(0,this.skids.length-800);if(this.elapsedSave>12){this.elapsedSave=0;this.emit('save');}
 }
 stepParticles(dt){
  for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.kind==='smoke'||p.kind==='dust'){p.size+=dt*(p.growth??13);p.vx*=Math.exp(-dt*1.5);p.vy*=Math.exp(-dt*1.5);}if(p.kind==='grass')p.angle+=p.spin*dt;}this.particles=this.particles.filter(p=>p.life>0).slice(-140);
 }
 move(ent,dx,dy,r){if(ent===this.access.sequence?.v)return true;let hitX=false,hitY=false;if(!this.isBlocked(ent.x+dx,ent.y,r))ent.x+=dx;else hitX=true;if(!this.isBlocked(ent.x,ent.y+dy,r))ent.y+=dy;else hitY=true;if(hitX||hitY)this.staticContacts.set(ent,{x:hitX?-Math.sign(dx):0,y:hitY?-Math.sign(dy):0});else this.staticContacts.delete(ent);return hitX||hitY;}
 walk(dt,input){
  this.pushing=false;this.walkVX=0;this.walkVY=0;this.playerMoving=false;if(this.story?.two?.quest?.crane?.(dt,input,this))return;if(this.family.enabled&&this.family.stunt.step(dt,input,this))return;const previous={x:this.player.x,y:this.player.y};
  let dx=(input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),dy=(input.down?1:0)-(input.up?1:0)+(Number.isFinite(input.axisY)?input.axisY:0);
  const magnitude=Math.hypot(dx,dy),wheels=this.family.wheels?this.family.heelys:null;this.pushing=magnitude>.2;if(!magnitude&&!wheels?.gliding)return void wheels?.stop();if(magnitude>1){dx/=magnitude;dy/=magnitude;}
  const how=wheels&&{sprint:!!input.sprint,indoor:!!this.interior,facing:this.player.a};let v=input.sprint?205:145;if(this.interior==='power-vents')v=input.sprint?126:98;v=this.story?.two?.quest?.pace?.(input,v)??v;
  if(wheels){const go=wheels.step(dt,dx,dy,how);dx=go.x;dy=go.y;v=1;if(!dx&&!dy)return;}
  // A trailer is far too big to stroll across: go round it, one axis at a time.
  const trailer=this.interior?null:this.access.cars.find(t=>(t.cab||t.model==='sleigh')&&dist(t,this.player)<130&&!withinVehicle(t,this.player.x,this.player.y,9));
  if(!trailer)this.move(this.player,dx*v*dt,dy*v*dt,11);
  else for(const [mx,my] of [[dx*v*dt,0],[0,dy*v*dt]]){const {x,y}=this.player;this.move(this.player,mx,my,11);if(withinVehicle(trailer,this.player.x,this.player.y,9)){this.player.x=x;this.player.y=y;}}
  this.walkVX=(this.player.x-previous.x)/(dt||1);this.walkVY=(this.player.y-previous.y)/(dt||1);
  this.player.a=Math.atan2(dy,dx);const travelled=dist(previous,this.player);this.playerMoving=travelled>.001;
  if(wheels){
   const was=wheels.gliding,hit=travelled<Math.hypot(dx,dy)*dt*.6,foot=wheels.moved(travelled,hit,how);if(!was)this.player.walk+=travelled/16;
   if(foot){this.footstepSide=1-this.footstepSide;this.emit('footstep',{surface:this.interior?'indoor':this.surfaceAt(this.player.x,this.player.y),side:this.footstepSide,sprint:!!input.sprint});}
   if(!was&&wheels.gliding)this.emit('heelys',{indoor:!!this.interior});
   return;
  }
  this.player.walk+=travelled/16;
  this.footstepDistance+=travelled;const stride=input.sprint?54:50;
  while(this.footstepDistance>=stride){this.footstepDistance-=stride;this.footstepSide=1-this.footstepSide;this.emit('footstep',{surface:this.interior?'indoor':this.surfaceAt(this.player.x,this.player.y),side:this.footstepSide,sprint:!!input.sprint});}
 }
 drive(dt,input){
  const c=this.car,scale=healthScale(c),haul=this.haul,prev={x:c.x,y:c.y,a:c.a},formula=c.type==='f1',spec=VEHICLES[this.performanceType],surface=this.surfaceAt(c.x,c.y),m=this.motion,prevSpeed=c.speed,launch=this.podcar.launch(dt,input,(input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0)),drift=!!input.brake&&!input.down||!!launch?.hand;if(launch?.hand)input={...input,brake:true};
  const wet=spec.allTerrain?0:clamp(this.clock.light.wet||0,0,1);
  const pace=Math.min(1,Math.abs(prevSpeed)/ENGINE_VOICES[this.performanceType].topSpeed);
  const brakingGrip=1-.17*wet*pace*pace-.28*waterContact(wet,prevSpeed);
  const boostStarted=this.boost.drive(dt,!!input.boost,this.inCar&&this.boostVehicle&&!input.down&&!input.brake&&c.speed>=0);
  if(boostStarted&&this.story.third&&!this.story.fourth)this.story.trail.onBoostStarted(this);
  const previousLaunch=this.assist.launch;this.assist.step(dt,{...input,type:this.activeVehicle,speed:c.speed,topSpeed:this.topSpeed});
  if(m.vehicle!==this.activeVehicle){m.wallContact=0;m.staticNormal=null;m.scrape=0;}
  if(m.vehicle!==this.activeVehicle||Math.abs(c.speed)<8){resetGrip(m);m.vehicle=this.activeVehicle;m.angle=c.a;m.slip=0;m.sliding=false;m.fxClock=0;m.soundClock=0;}
  const reverse=this.braking.sample(!!input.down,c.speed,input.reverseAllowed!==false);
  if(this.assist.staging){c.speed=0;this.braking.reverse=false;}
  else if(input.down){
   if(reverse)c.speed-=150*scale*dt;
   else c.speed=c.speed>=0?Math.max(0,c.speed-(spec.brake||320)*scale*dt*brakingGrip):Math.min(0,c.speed+(spec.brake||320)*scale*dt*brakingGrip);
  }else if(m.spin)c.speed*=Math.exp(-dt*.12);
  else if(!input.up&&(drift||m.initiated)&&Math.abs(c.speed)>55)c.speed*=Math.exp(-dt*(.055+.04*spec.driftDrag/30)*(1-.22*wet));
  else if(!input.up&&drift){const drag=spec.driftDrag*scale*dt;c.speed=c.speed>=0?Math.max(0,c.speed-drag):Math.min(0,c.speed+drag);}
  else if(this.boost.active)c.speed+=this.boostSpec.acceleration*scale*haul*dt;
  else if(input.up)c.speed+=accelerationAt(this.performanceType,c.speed/(scale*haul))*this.assist.multiplier*(launch?.pull??1)*scale*haul*dt;
  else{c.speed*=Math.pow((this.boostVehicle||this.activeVehicle==='clio')&&c.speed>ENGINE_VOICES[this.performanceType].topSpeed?.94:.60,dt);if(Math.abs(c.speed)<3)c.speed=0;}
  const top=this.topSpeed,limit=this.speedLimit;
  c.speed=Math.max(-spec.reverseSpeed*scale,c.speed);
  // Settle onto a rough surface progressively; held throttle cannot defeat its limit.
  if(c.speed>limit){const entry=prevSpeed;c.speed=Math.min(c.speed,entry>limit?Math.max(limit,entry-(this.boostVehicle&&!this.boost.active||this.activeVehicle==='clio'&&!this.aldi.active?35:limit<top?SURFACES[surface].settleRate:280)*dt):limit);}
  m.surface=surface;m.wallContact=Math.max(0,(m.wallContact||0)-dt);
  const steer=clamp((input.right?1:0)-(input.left?1:0)+(Number.isFinite(input.axisX)?input.axisX:0),-1,1),turning=spec.steer*scale*(drift?1.42:1+.42*(m.initiated?m.loss:0))*(1-Math.min(Math.abs(c.speed)/650,.46));
  const wallSteer=m.wallContact>0&&input.up&&Math.abs(c.speed)<65;
  const turn=steer*turning*(wallSteer?Math.max(.7,Math.min(Math.abs(c.speed)/65,1)):Math.min(Math.abs(c.speed)/65,1))*(Math.sign(c.speed)||(wallSteer?1:0));
  steerVehicle(c,m,spec,input,steer,turn,wet,pace,dt,prevSpeed);
  m.scrape=Math.max(0,(m.scrape||0)-dt);
  // Only constrain movement while actually beside the obstacle. A vehicle
  // that has cleared the end of a wall can steer freely again.
  if(m.wallContact>0&&m.staticNormal&&Math.abs(c.speed)>8){
   const n=m.staticNormal,dir=Math.sign(c.speed),heading=m.angle+(dir<0?Math.PI:0);
   const into=Math.cos(heading)*n.x+Math.sin(heading)*n.y;
   if(into>.05||!this.isBlocked(c.x-n.x*5,c.y-n.y*5,23))m.staticNormal=null;
   else{
    const tangent=slideHeading(heading,n);
    if(tangent!==null){
     m.angle=tangent-(dir<0?Math.PI:0);
     c.a+=clamp(angleDiff(m.angle,c.a),-1.4*dt,1.4*dt);
    }
    if(!m.scrape&&Math.abs(c.speed)>55&&into<.05){
     this.collisionFX.wall(this,c,n,c.speed,m.angle,true);m.scrape=.08;
    }
   }
  }
  m.slip=angleDiff(c.a,m.angle);
  this.scenery.strike(this,c,dt,m.angle);
  if(this.destroyed||c.hp<=0||this.story?.sting?.phase==='failed')return;
  const v=c.speed,next={x:c.x+Math.cos(m.angle)*v*dt,y:c.y+Math.sin(m.angle)*v*dt};if(!this.circuit.active)this.story.trail.impact(c,next,v,this);let hit=this.move(c,next.x-c.x,next.y-c.y,23);
  if(c.trailer){
   if(tow(this,c)){c.x=prev.x;c.y=prev.y;c.a=m.angle=prev.a;const s=Math.sign(v)||1;this.staticContacts.set(c,{x:-Math.cos(c.a)*s,y:-Math.sin(c.a)*s});hit=true;}
   else if(c.trailer.scrape)c.speed*=Math.exp(-dt*1.6);
   this.scenery.strike(this,c.trailer,dt,c.trailer.a);
  }
  if(hit){
   this.boost.stop();this.assist.cancelBoost();
   const normal=this.staticContacts.get(c),contact=wallContact(c,m.angle,normal);
   const continuing=m.wallContact>0&&normal&&m.staticNormal&&normal.x*m.staticNormal.x+normal.y*m.staticNormal.y>.9;
   const response=staticImpact(v,m.angle,normal,{continuing,wet});
   if(contact)this.collisionFX.wall(this,c,normal,v,m.angle,continuing);
   if(contact&&!continuing){
    const {closing,point}=contact;
    const wreck=instaWreck(this,closing);
    if(wreck||closing>60&&this.hitCooldown===0)this.crash(wreck?100:Math.min(14,closing*.055),{closing,point});

    if(c.hp<=0||this.destroyed)return;
   }
   resetGrip(m);c.speed=response.speed;m.wallContact=.75;m.staticNormal=response.normal;
   m.angle=c.speed?response.angle:c.a;m.slip=angleDiff(c.a,m.angle);
  }
  this.impacts.stepFree(c,dt,(b,x,y)=>this.move(b,x,y,23));this.beast.drive(dt,input);this.podcar.drive();
  if(!hit&&this.boost.active){if(boostStarted){this.emit('pandaBoost');}if(boostStarted)this.particles.push(...launchSmoke(prev,this.rng).map(p=>({...p,source:'panda-boost'})));this.boost.smokeClock+=dt;while(this.boost.smokeClock>=.14){this.boost.smokeClock-=.14;this.particles.push(...launchSmoke(c,this.rng).filter((_,i)=>i%5===0).map(p=>({...p,source:'panda-boost',size:4.5,opacity:.4})));}}
  if(!hit&&c.speed>0&&previousLaunch==='ready'&&this.assist.launch==='boost')this.particles.push(...launchSmoke(prev,this.rng));
  for(const other of [...this.vehicles,...(this.circuit.active?this.circuitBikes:this.bikes)])if(other!==c&&other.type!==this.impounded)this.vehicleImpact(other,other.racer?'racer':'parked');
  if(this.destroyed||c.hp<=0)return;
  m.manualDrift=!hit&&m.initiated&&!m.spin&&m.water<.58&&m.neutral>0&&Math.abs(c.speed)>65;
  m.sliding=!hit&&Math.abs(c.speed)>65&&(m.manualDrift||m.spin||Math.abs(m.slip)>.13);
  // The handbrake locks the rear tyres before the body breaks into a scored slide.
  if(m.sliding||(!hit&&(drift&&Math.abs(c.speed)>65||launch))){
   const {track:halfTrack,axle}=VEHICLES[this.activeVehicle];
   this.skids.push({x1:prev.x,y1:prev.y,a1:prev.a,x2:c.x,y2:c.y,a2:c.a,halfTrack,rearOffset:axle});
   m.fxClock+=dt;m.soundClock+=dt;
   while(m.fxClock>=1/24){
    m.fxClock-=1/24;
    for(const side of [-1,1]){
     const life=.85+this.rng()*.4;
     const tyre={x:c.x-Math.cos(c.a)*axle-Math.sin(c.a)*halfTrack*side,y:c.y-Math.sin(c.a)*axle+Math.cos(c.a)*halfTrack*side};
     this.particles.push({kind:'smoke',source:'drift',surface:this.surfaceAt(tyre.x,tyre.y),...tyre,
      vx:Math.cos(m.angle)*v*.10-Math.cos(c.a)*18+(this.rng()-.5)*20,vy:Math.sin(m.angle)*v*.10-Math.sin(c.a)*18+(this.rng()-.5)*20,
      life,duration:life,size:5+this.rng()*3});
    }
   }
   if(m.soundClock>=.14){m.soundClock%=.14;this.emit('skid');}
  }else{m.fxClock=0;m.soundClock=0;}
  if(this.kartBackfire.step({active:this.inCar&&this.activeVehicle==='kart',throttle:!!input.up,braking:!!input.down,drifting:!!input.brake,hit:hit||this.ghostTime>0,speed:c.speed,previousSpeed:prevSpeed})){this.particles.push(...kartBackfireSmoke(c,this.rng));this.emit('kartBackfire');}
  this.distance+=dist(prev,c);this.player.x=c.x;this.player.y=c.y;if(c.hp<=0)this.beginVehicleDeath();
 }
 crash(damage,{raceContact=false,vehicleContact=false,point=null,closing=220}={}){
  const body=this.onBike?this.bike:this.car;
  if(this.story?.fifth)damage=this.story.sting.protectDamage(body,damage,this);
  if(this.activeVehicle==='kart')this.kartBackfire.cancel();
  if(damageable(body))body.hp=clamp((body.hp??100)-damage,0,100);
  const severity=clamp(closing/315,.12,1);
  this.crashes++;this.hitCooldown=1.3;
  this.emit('crash',{bicycle:body.type==='bike',raceContact,vehicleContact,severity});
  if(!point&&body.type!=='bike')sparks(this,body,severity,Math.ceil(3+severity*13));
  if(damageable(body)&&body.hp<=0&&this.riding)this.beginVehicleDeath();
 }
 vehicleImpact(other,kind='traffic'){
  if(this.circuit.active)return false; // All circuit pairs share the solid solver below.
  const actor=this.onBike?this.bike:this.car;
  if(other===actor||other.crushed||this.incidentLocked||this.destroyed)return false;
  // Up on the plough, and nobody's problem until it comes down.
  if(this.inCar&&(other.loft||this.podcar.scoop(other)))return false;
  if(!bodyContact(actor,other,8)){this.vehicleContacts.delete(other);return false;}
  if(!this.riding||!bodyContact(actor,other))return false;
  // The cooldown protects health; the shared solver still keeps bodies solid.
  if(this.ghostTime>0){this.vehicleContacts.add(other);return false;}
  const impactSpeed=Math.max(Math.abs(actor.speed),Math.abs(other.roadSpeed??other.speed??0));
  if(this.vehicleContacts.has(other)||impactSpeed<8)return false;
  this.vehicleContacts.add(other);
  const angle=this.onBike?(this.bikeMotion.angle??actor.a):this.motion.vehicle===this.activeVehicle?this.motion.angle:actor.a,bAngle=other.roadPose?.a??other.a??0,bSpeed=kind==='parked'?0:other.roadSpeed??other.speed??0;
  const velocity=this.impacts.velocity(actor,actor.speed,angle);
  const hit=this.impacts.resolve(actor,other,{aSpeed:actor.speed,aAngle:angle,bSpeed,bAngle,move:(body,x,y)=>this.move(body,x,y,isTwoWheel(body)?BIKE.radius:23)});
  if(vehicleContact(this,actor,other,hit,velocity))this.ghostTime=GHOST_SECONDS;
  if(this.destroyed||actor.hp<=0)return true;
  actor.speed=this.impacts.absorbDrive(actor,actor.speed,angle,this.onBike?0:-150);
  if(kind==='traffic')other.roadSpeed=this.impacts.absorbDrive(other,bSpeed,bAngle,0);
  else if(kind==='police'){
   const pursuing=this.isPursuitVehicle(other);
   // Keep rebound velocity in the impact solver rather than selecting reverse
   // in an active pursuer's drivetrain. The total physical velocity is retained.
   other.speed=this.impacts.absorbDrive(other,bSpeed,bAngle,pursuing?0:-100);
  }
  if(kind==='traffic')other.pause=1.3;
  return !!hit;
 }
 resolveSolidVehicles(){
  if(this.interior)return;
  const bodies=[...new Set(this.circuit.active?[...this.circuitVehicles,...this.circuitBikes]:[...this.vehicles.filter(c=>c.type!==this.impounded),...this.bikes,...this.traffic,...this.cops,...this.missionVehicles])].filter(b=>!b.crushed&&!b.loft),move=(body,x,y)=>this.move(body,x,y,isTwoWheel(body)?BIKE.radius:22),speed=b=>b.roadSpeed??b.speed??0;
  this.incidents.release(bodies,this.time);
  if(this.race.driving)this.race.collisions.release(bodies,this.time);
  const driveAngle=body=>body===this.actor&&this.inCar&&this.motion.vehicle===this.activeVehicle?this.motion.angle:body.a;
  // Revisit contacts so an impulse can travel through a queue in either order.
  for(let pass=0;pass<6;pass++){let adjusted=false;
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
   const a=bodies[i],b=bodies[j];if(!bodyContact(a,b,VEHICLE_CONTACT_MARGIN))continue;
   const aAngle=driveAngle(a),bAngle=driveAngle(b),aSpeed=speed(a),bSpeed=speed(b);
   const motion={aVelocity:this.impacts.velocity(a,aSpeed,aAngle),bVelocity:this.impacts.velocity(b,bSpeed,bAngle),aDrive:{x:Math.cos(aAngle)*aSpeed,y:Math.sin(aAngle)*aSpeed},bDrive:{x:Math.cos(bAngle)*bSpeed,y:Math.sin(bAngle)*bSpeed}};
   const hit=this.impacts.resolve(a,b,{aSpeed,aAngle,bSpeed,bAngle,move,margin:VEHICLE_CONTACT_MARGIN});
   if(hit.closing>.1||hit.depth>.1)adjusted=true;
   const playerVelocity=a===this.actor?motion.aVelocity:b===this.actor?motion.bVelocity:null;
   if(vehicleContact(this,a,b,hit,playerVelocity))this.ghostTime=GHOST_SECONDS;
   if(this.destroyed&&this.incident?.age===0)return;
   if(this.race.driving)this.race.collisions.impact(a,b,hit,motion,this,this.race);
   for(const body of [a,b])if(body===this.actor&&this.riding||body.racer||body.police||body.criminal||body.roadPose){const next=this.impacts.absorbDrive(body,speed(body),driveAngle(body),this.circuit.active||this.isPursuitVehicle(body)?0:-100);if(body.roadPose)body.roadSpeed=next;else body.speed=next;}
   if(!this.incident&&this.circuit.active&&this.riding&&(a===this.actor||b===this.actor)&&hit.closing>45&&this.hitCooldown===0){this.crash(Math.min(12,hit.closing*.035),{raceContact:this.race.driving,vehicleContact:true,point:hit.point,closing:hit.closing});this.assist.cancelBoost();this.boost.stop();this.finishWheelie('impact');}
  }
  if(!adjusted)break;separateVehicleBodies(bodies,(body,x,y)=>this.impacts.translate(body,x,y,move),1);
  }
  separateVehicleBodies(bodies,(body,x,y)=>this.impacts.translate(body,x,y,move));
  if(this.riding){this.player.x=this.actor.x;this.player.y=this.actor.y;}
 }
 updateAmbientCollisions(){
  if(this.story?.two?.quest?.solo)return; // The forklift looks after itself.
  const parked=[...this.vehicles.filter(c=>(!this.inCar||c!==this.car)&&this.impounded!==c.type),...this.bikes.filter(b=>!this.onBike||b!==this.bike)],bodies=[...this.traffic,...this.cops,...this.missionVehicles,...parked];
  const speed=c=>parked.includes(c)?0:c.roadSpeed??c.speed??0,heading=c=>c.roadPose?.a??c.a??0;
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
   const a=bodies[i],b=bodies[j];let contacts=this.ambientContacts.get(a);if(!contacts){contacts=new WeakSet();this.ambientContacts.set(a,contacts);}
   if(!bodyContact(a,b,8)){contacts.delete(b);continue;}if(contacts.has(b)||!bodyContact(a,b))continue;
   const va=this.impacts.velocity(a,speed(a),heading(a)),vb=this.impacts.velocity(b,speed(b),heading(b));if(Math.hypot(va.x-vb.x,va.y-vb.y)<8)continue;
   const hit=this.impacts.resolve(a,b,{aSpeed:speed(a),aAngle:heading(a),bSpeed:speed(b),bAngle:heading(b),move:(body,x,y)=>this.move(body,x,y,isTwoWheel(body)?BIKE.radius:22)});contacts.add(b);this.collisionFX.contact(this,a,b,hit);this.incidents.contact(a,b,hit,this);if(this.story?.fifth)this.story.sting.onContact(a,b,hit,this);
   for(const c of [a,b]){if(parked.includes(c))continue;const v=this.impacts.absorbDrive(c,speed(c),heading(c),c.roadPose||this.isPursuitVehicle(c)?0:-100);if(c.roadPose)c.roadSpeed=v;else c.speed=v;c.pause=Math.max(c.pause||0,.6+hit.strength*.5);}
  }
  this.resolveSolidVehicles();this.access.follow();
 }
 trafficInit(){const rng=this.rng,paved=nodes.filter(n=>n.x<7950&&n.links.some(l=>l.road.surface==='road'&&!l.road.private&&!l.road.east));for(let i=0;i<17;i++){const region=i<13?'town':'home',pool=paved.filter(n=>region==='town'?n.y<3500:n.y>=3500),n=pool[Math.floor(rng()*pool.length)],options=adjacent(n,true),q=options[Math.floor(rng()*options.length)];this.traffic.push({from:n,to:q,t:rng()*.8,speed:65+rng()*48,color:['#c1b9a2','#758e8c','#994f42','#3b4c59','#c69b58','#b3bbb0'][i%6],a:0,pause:0,type:'traffic',region,x:0,y:0});}for(const t of this.traffic)Object.assign(t,lanePose(trafficRoad(t.from,t.to),t.t));if(!footways)footways=pedestrianPaths((x,y)=>!blocked(x,y,12));for(let i=0;i<34;i++){
   const p={x:0,y:0,a:0,speed:13+rng()*10,color:['#dcad66','#8eafa1','#b77c74','#7894ab'][i%4],phase:rng()*10,region:i<28?'town':'home'};
   if(assignPedestrianPath(p,footways,rng,i))this.peds.push(p);
  }}

 updateTraffic(dt){
  for(const t of this.traffic){if(dist(t,this.mapActor)>2300)continue;if(t.trackExitParked){if(dist(t,this.mapActor)<1400){t.roadSpeed=0;this.impacts.stepFree(t,dt,(body,x,y)=>this.move(body,x,y,22));this.vehicleImpact(t,'traffic');continue;}t.speed=t.trackExitCruise||75;delete t.trackExitParked;delete t.trackExitCruise;}if(this.story?.third&&this.story.trail.trafficWait(t))t.pause=Math.max(t.pause||0,.2);driveTraffic(this,t,dt);this.scenery.traffic(this,t,'roadSpeed');this.vehicleImpact(t,'traffic');}
  for(let i=this.peds.length-1;i>=0;i--){
   const p=this.peds[i],d=dist(p,this.mapActor);
   if(p.driver&&d>1450){this.peds.splice(i,1);continue;}
   if(d>=1800)continue;
   const safe=(x,y)=>p.driver?!this.worldBlocked(x,y,12):pedestrianAllowed(x,y,(x,y)=>!this.worldBlocked(x,y,12));
   if(evade(this,p,dt,safe,pathPose))continue;
   if(p.driver){
    p.age=(p.age||0)+dt;
    if(p.age>16){p.fade=Math.max(0,17-p.age);if(!p.fade){this.peds.splice(i,1);continue;}}
   }
   stepPedestrian(p,dt,{safe:(x,y)=>safe(x,y)&&!this.access.cars.some(v=>Math.abs(v.x-x)<110&&Math.abs(v.y-y)<110&&withinVehicle(v,x,y,11)),car:this.riding?this.actor:null,rng:this.rng});
  }
 }

 updatePolice(dt,mission=null){
  const state=mission||this,cars=mission?mission.cars:this.cops,level=mission?1:this.wanted;
  if(mission&&(this.interior||this.circuit.active)){state.seen=false;state.bust=Math.max(0,state.bust-dt*PURSUIT.captureDrain);state.escape+=dt;if(state.escape>=PURSUIT.escapeSeconds)this.story.complete(this);return;}
  if(!level){this.seen=false;this.bust=0;for(const c of this.cops)c.speed=Math.max(0,c.speed-80*dt);return;}
  if(!mission)this.ensureCops();const ageKey=mission?'age':'pursuitAge';state[ageKey]=(state[ageKey]||0)+dt;
  const p=this.actor,freePolice=!mission&&!this.story.active;
  const officer=freePolice&&followOfficer(this,dt);
  const sight=!!officer&&!isLakes(p.x,p.y)&&dist(officer,p)<350&&lineClear(officer,p);
  let seen=sight,close=false;
  if(sight&&!this.riding&&this.grace<=0&&dist(officer,p)<PURSUIT.footRadius&&beginTackle(this,officer))return;
  const occupied=freePolice&&this.footChase?.car.vacant?cars.filter(c=>!c.vacant):cars;
  beginPursuitFrame(this,occupied,p,dt);
  for(const c of occupied){
   if(c.visible===false||c.alpha===0)continue;
   const d=dist(c,p),canSee=!isLakes(p.x,p.y)&&d<(this.riding?530:350)&&lineClear(c,p);
   if(canSee)seen=true;if(canSee&&d<(this.riding?PURSUIT.captureRadius:PURSUIT.footRadius))close=true;
   const performance=pursuitPerformance(state[ageKey],d),surface=this.surfaceAt(c.x,c.y),terrain=surface==='road'||surface==='dirt'?Infinity:SURFACES[surface].limitMPH/MPH_PER_UNIT*(mission?STORY_CONFIG.pursuitSpeedRatio:1);
   drivePursuer(this,c,p,dt,{cruise:performance.speed,acceleration:performance.acceleration,terrain,proximity:pursuitProximity(d,this.inCar?this.activeVehicle:null),performanceDeceleration:terrain<performance.speed?SURFACES[surface].settleRate:35});this.impacts.stepFree(c,dt,(body,x,y)=>this.move(body,x,y,22));this.scenery.traffic(this,c,'speed');this.vehicleImpact(c,'police');if(this.incident)return;
  }
  if(mission&&!this.story.chasing)return;state.seen=seen;
  if(state.grace>0){state.bust=0;return;}
  if(close){state.bust+=dt;if(state.bust>=PURSUIT.captureSeconds-1e-8){if(mission)this.story.fail(this);else this.busted();return;}}
  else state.bust=Math.max(0,state.bust-dt*PURSUIT.captureDrain);
  // Losing a ray or a route is insufficient: every active pursuer must be
  // distant AND outside the actual rendered viewport for the entire interval.
  if(!(freePolice&&this.footChase?.exit)&&canAdvanceEscape(this,officer?[...occupied,officer]:occupied,p))state.escape+=dt;else state.escape=0;
  if(!mission&&this.story?.fourth&&this.story.audi.policeActive)state.escape=Math.min(state.escape,PURSUIT.escapeSeconds-1);
  if(state.escape>=PURSUIT.escapeSeconds){if(mission)this.story.complete(this);else{this.wanted=0;this.escape=0;this.bust=0;this.cops=[];this.emit('clear');
   if(freePolice){
    this.emit('workshopSound',{kind:'policeRelease'});
    this.emit('ambient',{speaker:'Charlie',text:['Phew.','That was close!','I think we lost them.'][Math.floor(Math.random()*3)]});
    this.emit('save');
   }}}
 }

}
