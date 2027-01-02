import {paintArrivalTitle} from './arrival.mjs?v=145';
import {tone,winter,cover} from './season.mjs?v=112';
import {rememberPhone} from './phone-fresh.mjs?v=169';
import {Handset,appIcon} from './handset.mjs?v=169';
import {MEMORIES,PhotoOffer,photosDue} from './memories.mjs?v=149';
import {RecoveryView} from './recovery-view.mjs?v=128';
import {drawPoliceCar} from './police-art.mjs?v=161';
import {drawOfficer} from './foot-pursuit.mjs?v=169';
import {createPoliceSirenVoice} from './police-audio.mjs?v=118';
import {drawTraffic,alarmGlow} from './traffic-art.mjs?v=161';
import {drawDented} from './panel-art.mjs?v=161';
import {drawFragment} from './collision-effects.mjs?v=151';
import {drawDebris} from './scenery-debris.mjs?v=128';
import {repairCamera,repairPose,drawRepairs,mechanicSpeech} from './repair.mjs?v=169';
import {drawRain,spray,umbrella} from './rain-art.mjs?v=151';
import {drawWetGround} from './wet-ground.mjs?v=161';
import {updateShower} from './rain-audio.mjs?v=118';
import {beginLighting,finishLighting} from './lighting.mjs?v=169';
import {SHOW,SHOWN} from './pod-plan.mjs?v=148';
import {stale} from './east-props.mjs?v=148';
import {forgetSnow,drawSnow,drawMillSnow,dustGround,drawFlurry,drawPowder,tread,runners,snowStats} from './snow.mjs?v=169';
import {beginChristmas,drawYards,drawOverhead,drawSnowmen,stepSnowmen,drawPaperChains,drawChristmasGlow} from './christmas.mjs?v=169';
import {ACT} from './act.mjs?v=112';
import {winterCast,LOOKS,clothes,carrying,dressRider,portraitOf,HER_CLOTHES} from './brother-look.mjs?v=131';
import {BROTHERS,BROTHER_IDS} from './family.mjs?v=169';
import {SwitchGesture,SwitchCamera,SwitchWind} from './brother-switch.mjs?v=169';
import {openSurvey} from './ground-survey.mjs?v=112';
import {HEELYS_PICTURE,switchDemo} from './brother-splash.mjs?v=131';
import {openDeveloperMenu,takeLaunch,launch,DEV_PLACES} from './developer-menu.mjs?v=169';
import {chapterSave} from './chapters.mjs?v=169';
import {BOARD as PLAN_BOARD,paintBoard} from './plan-board.mjs?v=131';
import {drawCanoeOver} from './canoe-art.mjs?v=161';
import {drawPizzaOver} from './pizza-art.mjs?v=166';
import {headsetOut} from './headset.mjs?v=164';
import {SoonScreen} from './soon-screen.mjs?v=165';
import {SEAT_SPLASH,OPEN_SPLASH,drawSeatMarker,actTwoSave,laterCard} from './armchair.mjs?v=169';
import {EAST_PLACES} from './act-two.mjs?v=169';
import {freeDoor} from './vehicle-access.mjs?v=169';
import {drawNooks} from './nook-art.mjs?v=142';
import {linesAsPlayed} from './speech.mjs?v=169';
import {wearOf,scarf,hat,breath,roofSnow,treeOnRoof,exhaust} from './winter-wear.mjs?v=169';
import {SnowballFights} from './snowball-fight.mjs?v=169';
import {seasonAir} from './season-art.mjs?v=112';
import {DynamicStick} from './dynamic-stick.mjs?v=93';
import {watchViewport} from './viewport.mjs?v=90';
import {visibleArea,inArea} from './frame-space.mjs?v=90';
import {stepDrift,driftDialogueDone,drawDriftMarkers,driftBeforeActors,playCheckpointNote} from './thomas-drift.mjs?v=169';
import {drawChipsGround} from './chips-easter-egg.mjs?v=148';
import {CompletionPhone,CompletionFireworks,queueCompletion,completionAlerting,completionNotification,celebrationTwo} from './completion-celebration.mjs?v=169';
import {LunchPhone,lunchNotification,drawLunchMarkers,lunchBeforeActors} from './sunday-lunch-ui.mjs?v=169';
import {lunchAlerting,lunchData,lunchDialogueDone,startLunch,tickLunch} from './sunday-lunch.mjs?v=169';
import {installStandaloneControls} from './standalone-controls.mjs?v=34';
import {playOddJobJingle} from './odd-jobs.mjs?v=118';
import {stepOptionalContent,paintOptionalAmbient,finishOptionalDialogue} from './optional-content.mjs?v=169';
import {drawOptionalWorld} from './optional-art.mjs?v=169';
import {BUILDINGS} from './borough-plan.mjs?v=148';
import {drawEnvironmentEggs,paintEnvironmentAmbient,environmentInteriorActors} from './environment-eggs.mjs?v=169';
import {TeaBagHunt} from './tea-bags.mjs?v=148';
import {installDeveloperMode} from './developer-mode.mjs?v=169';
import {installAfter} from './after-mode.mjs?v=172';
import {createAldiTransformVoice} from './aldi-transform-audio.mjs?v=72';
import {clioGeometry,drawClioKit,blendCarColour} from './clio-art.mjs?v=71';
import {createClioVoice} from './clio-audio.mjs?v=118';
import {drawAldiWarning,aldiWobble} from './aldi-mode.mjs?v=129';
import {SoundSettings} from './sound-settings.mjs?v=71';
import {registerPursuitTrees} from './pursuit-navigation.mjs?v=151';
import {drawLaunchGauge,launchReadyPose} from './launch-gauge.mjs?v=71';
import {revealMenu} from './menu-transition.mjs?v=71';
import {PianoNotes} from './piano-notes.mjs?v=71';
import {PianoThemePlayer} from './piano-theme.mjs?v=165';
import {drawStingBossBlip} from './sting-map.mjs?v=71';
import {dialoguePageCounter} from './dialogue-pages.mjs?v=71';
import {StingUI} from './sting-ui.mjs?v=71';
import {glide,tidy,VoiceDoor} from './audio-glide.mjs?v=118';
import {drawStingGround,drawStingActors,drawStingForeground} from './sting-art.mjs?v=169';
import {createIntroSequence} from './irthlingborough-intro.js?v=1';
import {actionVerb} from './action-verb.mjs?v=144';
import {drawGrandmaHair} from './character-hair.mjs?v=71';
import {animalSpecies} from './animal-portraits.mjs?v=148';
import {phoneAlertFrame} from './phone-alert.mjs?v=114';
import {drawCharacterName} from './character-names.mjs?v=130';
import {mountPortrait,preloadPortraits,prepareDialoguePortraits} from './portraits.mjs?v=148';
import {LaptopUI} from './laptop-ui.mjs?v=71';
import {drawAudiSkids,drawAudiBrothers,drawPoliceSpotlight,drawPoliceHelicopter} from './audi-art.mjs?v=114';
import {createHelicopterVoice} from './helicopter-audio.mjs?v=118';
import {WORLD_WEST,shadeWorldPerimeter} from './world-bounds.mjs?v=71';
import {tailingSpot} from './tailing-hud.mjs?v=71';
import {healthScale,vehicleHealthStyle} from './vehicle-health.mjs?v=151';
import {drawFarmGround,drawFarmCrops,drawFarmActors} from './farm-art.mjs?v=169';
import {PhoneMessage,canOpenPhone} from './phone-message.mjs?v=107';
import {ambientBlocked} from './speech.mjs?v=169';
import {drawTrackAccess} from './track-access.mjs?v=148';
import {isGameSave} from './story.mjs?v=169';
import {MissionPassedFeedback} from './mission-feedback.mjs?v=114';
import {idlePose} from './idle-life.mjs?v=101';
import {crowdPose,stepCrowd} from './crowd-hop.mjs?v=169';
import {DEV,installDevPanel} from './dev-panel.mjs?v=103';
import {Presentation,runningMission} from './presentation.mjs?v=124';
import {TownLife,drawMist,drawFireflies,parkedRides} from './town-life.mjs?v=169';
import {TrafficFlow} from './traffic-flow.mjs?v=153';
import {stepPlanks} from './bridge-planks.mjs?v=151';
import {Cyclists} from './cyclists.mjs?v=151';
import {ChurchBells} from './church-bells.mjs?v=148';
import {locate,summon,canSummon,stepPin,drawLocator} from './vehicle-locator.mjs?v=162';
import {drawStoryProps,drawStoryActors} from './story-art.mjs?v=169';
import {createKartVoice} from './kart-audio.mjs?v=151';
import {drawGloboEncounter,drawGloboGlimpse} from './globo.mjs?v=169';
import {animalPicture} from './compendium.mjs?v=148';
import {PatchUI} from './patch-ui.mjs?v=169';
import {inventoryPicture} from './inventory.mjs?v=169';
import {ALL_SPECIES,LEGENDS} from './compendium.mjs?v=148';
import {drawVehicleDamage,drawVehicleExplosion} from './vehicle-health.mjs?v=151';
import {drawRaceFixtures,drawFinishMarshal} from './race-art.mjs?v=161';
import {RaceFeedback} from './race-feedback.mjs?v=71';
import {drawSkyline} from './skyline-art.mjs?v=71';
import {drawTreasureWorld,drawRollingSkyline} from './treasure-art.mjs?v=71';
import {SkylineCues,createSkylineVoice} from './skyline-audio.mjs?v=151';
import {drawLivingActors} from './living-world-art.mjs?v=169';
import {drawExplorationFog} from './exploration.mjs?v=112';
import {drawWayfinding} from './wayfinding.mjs?v=148';
import {createBoostVoice} from './boost-audio.mjs?v=118';
import {readableSize,layoutMapLabels} from './text-legibility.mjs?v=161';
import {canPin,waypoint,mapPlace,placesSeen,pinFor,alreadyThere} from './map-places.mjs?v=169';
import {playHorseSound} from './horse-audio.mjs?v=71';
import {drawKart,drawKartCanopy} from './secret-rides.mjs?v=148';
import {drawFormulaWings} from './formula-aero.mjs?v=71';
import {createMotocrossVoice,motocrossSoundFrame} from './motocross-audio.mjs?v=161';
import {createLorryVoice} from './lorry-audio.mjs?v=120';
import {BIKE,MOTO,bikeStats,drawBicycle} from './bicycle.mjs?v=161';
import {createBicycleVoice,bicycleAudioSurface} from './bicycle-audio.mjs?v=161';
import {AudioRecovery} from './audio-recovery.mjs?v=118';
import {objectiveRing,drawObjectiveRing} from './objective-rings.mjs?v=135';
import {SCENERY_BUSHES,SCENERY_TREES,PADDOCK_TREES,BoroughPainter,drawBoroughMap,drawBoroughDetails,drawWildlife,drawInterior,drawTreeCanopies,drawBoroughForeground} from './borough-view.mjs?v=169';
import {HOME,districtName,isLakes} from './borough-layout.mjs?v=148';
import {INTERIORS} from './interiors.mjs?v=169';
import {VEHICLES,VEHICLE_IDS,VehicleCaption} from './vehicles.mjs?v=151';
import {TouchGuard,scrollContainer} from './touch-guard.mjs?v=161';
import {GameEffects,createOverrunVoice} from './sound-effects.mjs?v=150';
import {EngineTone,ExhaustCues,ENGINE_VOICES,MPH_PER_UNIT} from './engine.mjs?v=151';
import {PedalGesture,HeldButton} from './controls.mjs?v=93';
import {drawFarMist} from './east-art.mjs?v=169';
import {workwear} from './east-kit.mjs?v=161';
import {sceneActors} from './east-scenes.mjs?v=169';
import {Game,W,H,XS,YS,ROAD,buildings,lake,lake2,SHOP,GRANDMA,POLICE,POOKIE_HOME,DANDELIONS,CAST,conversations,dist,clamp,random,onRoad,roadPoint,route} from './world.mjs?v=169';
import {MAP_W,roads,waters,bigLake,LAKES,surfaceAt,SURFACES,terrainPose,isWater} from './terrain.mjs?v=148';
import {ghostOpacity,launchKickPose,boostKickPose,drawBoostFlame} from './vehicle-effects.mjs?v=103';
import {createVersionSlam} from './version-slam.mjs?v=1';
import {createGameMusic,LOOP as THEME_SECONDS} from './irthlingborough-theme.js?v=2';
import {CIRCUIT,CIRCUIT_GATE,sectorGates,raceTime,clubRecord} from './circuit.mjs?v=161';
import {DISCOVERY_POINTS,DISCOVERIES,LIVERIES,JOBS} from './adventure.mjs?v=169';
import {circuitBackground,drawCircuitMap,drawCircuitDetails,drawAdventureWorld,drawSecrets,drawBarks,drawWorldForeground,drawCircuitOverview,drawCircuitRecordBoard} from './expansion-view.mjs?v=169';
import {cameraTarget} from './camera-view.mjs?v=161';
import {drawGamingBrother} from './home-scene.mjs?v=145';
import {SceneLayer} from './scene-layer.mjs?v=169';
import {ActTwoSound,NIGHT,fade} from './act-two-sound.mjs?v=154';
import {drawWrecks,drawBeastFolk,drawBeastFlames,drawFinaleOver} from './finale-art.mjs?v=169';
import {FinaleUI} from './finale-ui.mjs?v=131';
import {DECK_AREA,BRIDGE_STATE} from './bridge-state.mjs?v=148';
import {drawCharlieFire,drawCharlieOver,charlieLights,beastBody} from './charlie-art.mjs?v=161';
import {drawIndoorMap,PLANNED_ROOMS} from './indoor-map.mjs?v=169';
import {cameras} from './phone-preferences.mjs?v=98';
import {drawBeast,drawPodmobile} from './pod-cars.mjs?v=151';
import {POD,loftOf} from './podmobile.mjs?v=153';
import {PodSound} from './pod-sound.mjs?v=148';
import {paintCash} from './cash-hud.mjs?v=125';
import {paintPodHud,VanChimes} from './pod-hud.mjs?v=163';
import {drawLarryOver,drawLarryTorches} from './larry-art.mjs?v=161';
import {drawJobOver} from './larry-job-art.mjs?v=161';
import {drawCraneOver} from './crane-art.mjs?v=166';
import {jobDots} from './odd-jobs-two.mjs?v=145';
import {drawActTwoGround,drawActTwoActors} from './act-two-art.mjs?v=169';
import {mapView,lookaheadWidth} from './map-view.mjs?v=71';
import {ObjectiveNotice,objectiveIdentity} from './objective-notice.mjs?v=162';
import {pursuitFrame,drawPursuit} from './pursuit.mjs?v=151';
registerPursuitTrees([...SCENERY_TREES,...PADDOCK_TREES]);
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d',{alpha:false}),mini=$('minimap'),mc=mini.getContext('2d');
const STORE='ward-borough-v4';let saved=null,hasStoredProgress=false;try{const raw=localStorage.getItem(STORE);hasStoredProgress=raw!==null;const candidate=JSON.parse(raw);if(isGameSave(candidate))saved=candidate;}catch{}
const PROFILE_STORE='ward-collection-v1';let collection=null;try{const raw=localStorage.getItem(PROFILE_STORE);hasStoredProgress=hasStoredProgress||raw!==null;collection=JSON.parse(raw);}catch{}
let g=new Game(null,collection||saved?.extras?.profile),started=false,overlay='intro',tutorialReturn='game',dialogQueue=[],dialog=null,dialogPage=0,toastUntil=0,bannerUntil=0,last=0,uiClock=0,viewW=innerWidth,viewH=innerHeight,dpr=1,camera={x:1040,y:880,zoom:1},shake=0,touch=(matchMedia('(pointer:coarse)').matches||innerWidth<750),input={},keyInputs=new Set(),soundReturn='game',titleTime=0,renderTime=0;
const stickZone=$('joystickZone');
const stick=new DynamicStick(stickZone,$('floatingJoystick'),$('joystickKnob')),pedals=new PedalGesture(),wheelieHold=new HeldButton(),boostHold=new HeldButton();
let switchGesture=null,touchGuard=null,pedalGeometry=[];
let circuitCanvas=null;
let pendingPhone=null,deferredDialogs=[],deferredNotices=[];
const phoneMessage=new PhoneMessage($('phoneScreen'),{game:()=>g,sound:kind=>audio.effects?.play(kind),save,dismiss:finishPhone});const lunchPhone=new LunchPhone(phoneMessage,save);const completionPhone=new CompletionPhone(phoneMessage,save);let lunchClock=performance.now();let phoneClock=performance.now(),speechClock=performance.now();
const laptopUI=new LaptopUI($('laptopScreen'),{game:()=>g,save,close:finishLaptop,process:()=>{if(overlay==='laptop'&&g.story.audi.phase==='plate-dialog')setOverlay('game');processEvents();}});let laptopClock=performance.now();
const vehicleCaption=new VehicleCaption();const raceFeedback=new RaceFeedback();const missionFeedback=new MissionPassedFeedback($('missionPassed'));let missionFeedbackClock=performance.now();const oddElement=$('missionPassed').cloneNode(true);oddElement.id='oddJobComplete';oddElement.querySelector('strong').textContent='ODD JOB COMPLETE';$('missionPassed').after(oddElement);const oddFeedback=new MissionPassedFeedback(oddElement);installStandaloneControls();
const objectiveNotice=new ObjectiveNotice();let objectiveClock=performance.now();
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');const presentation=new Presentation($('app'),$('hud'));const townLife=new TownLife();if(DEV)installDevPanel({game:()=>g,playing:()=>started,build:document.documentElement.dataset.build});let dadReaction=null,worldShake={x:0,y:0};
const recovery=new RecoveryView($('app'));
const patrolArt=$('patrolArt').getContext('2d');
patrolArt.scale(3,3);drawPoliceCar(patrolArt,{x:46,y:25,still:true});
function paintPursuit(){
 const frame=pursuitFrame(g,camera,viewW,viewH,{playing:started&&overlay==='game'&&!g.incidentLocked,actor:g.inCar?visualCar(g.car):g.onBike?visualBike(g.bike):g.player,shakeX:worldShake.x,shakeY:worldShake.y});
 document.body.classList.toggle('pursuit-active',frame.active);document.body.classList.toggle('criminal-pursuit',frame.active&&frame.criminal);const status=$('captureStatus');status.hidden=!frame.ring;status.setAttribute('aria-label',frame.criminal?'Pursuer capture':'Police capture');status.setAttribute('aria-valuenow',String(Math.round(frame.progress*100)));
 Object.assign(canvas.dataset,{criminalPursuit:String(frame.criminal),captureProgress:frame.progress.toFixed(4),captureX:frame.ring?.x.toFixed(1)||'',captureY:frame.ring?.y.toFixed(1)||'',captureRadius:frame.ring?.radius.toFixed(1)||'',policeLightEdges:frame.lights.map(p=>p.edge).join(',')});
 ctx.setTransform(dpr,0,0,dpr,0,0);drawPursuit(ctx,frame,viewW,viewH,renderTime,{reducedMotion:reducedMotion.matches});
}
function objectiveIsVisible(){if(g.story.fourth&&g.story.audi.state.heli)return false;if(['opening','opening-dialog','opening-rise'].includes(g.story.phase)||g.story.active&&!g.story.objective(g)&&!g.adventure.objective(g))return false;return started&&overlay==='game'&&missionFeedback.remaining<=0&&!phoneMessage.open&&!pendingPhone&&!g.circuit.active&&!document.hidden&&!g.living.sports.current&&!g.destroyed&&!g.story.controlLocked&&(!g.free||g.impounded||!!g.story.objective(g)||!!g.adventure.objective(g)||!!g.navigationObjective?.driftJob||!!g.navigationObjective?.lunch);}
function paintObjectiveContent(){
 const o=['opening','opening-dialog','opening-rise'].includes(g.story.phase)?null:g.navigationObjective;
 $('missionNumber').textContent=g.impounded&&!g.story.audi.active?'VEHICLE IMPOUND':o?.story?(o.oddJob?'ODD JOB':o.act?'ACT '+o.act:String(o.mission||1).padStart(2,'0'))+' / '+(o.missionTitle||'The Ball').toUpperCase():o?.extra?'SIDE ACTIVITY':'FREE ROAM / THE BOROUGH IS YOURS';
 $('missionStep').textContent=g.impounded&&!g.story.audi.active?'KEYS WAITING':o?.story&&o.totalSteps?`${o.step} / ${o.totalSteps}`:o?.story&&o.mission===1?'1 / 4':'';
 $('objectiveTitle').textContent=o?.title||(g.story.active?'':'Take the long way home.');
 $('objectiveHint').textContent=o?.hint??(g.story.active?'':'Explore the borough, take on side activities or follow the next story waypoint when you’re ready.');
 $('missionProgress').style.width=(o?.progress!==undefined?o.progress*100:g.story.phase==='complete'?100:Math.min(100,g.stage/7*100))+'%';
}
function paintObjectiveNotice(){
 if(objectiveIsVisible()){paintObjectiveContent();if(g.story.fifth&&g.story.sting.phase==='available'&&g.story.audi.state.exitObjectivePending){g.story.audi.state.exitObjectivePending=false;g.emit('save');}}
 const el=$('objectiveNotice'),expanded=objectiveNotice.expanded;el.hidden=!objectiveIsVisible();el.dataset.state=expanded?'expanded':'collapsed';el.dataset.remaining=objectiveNotice.remaining.toFixed(3);
 $('currentObjective').setAttribute('aria-expanded',String(expanded));$('objectiveCard').setAttribute('aria-hidden',String(!expanded));
}
function advanceObjectiveNotice(){const now=performance.now();objectiveNotice.step((now-objectiveClock)/1000,objectiveIsVisible());objectiveClock=now;paintObjectiveNotice();}
function syncObjectiveNotice(){if(!g.circuit.active&&objectiveNotice.sync(objectiveIdentity(g)))objectiveClock=performance.now();paintObjectiveNotice();}
$('currentObjective').onclick=()=>{if(!objectiveIsVisible())return;objectiveNotice.reveal();objectiveClock=performance.now();paintObjectiveNotice();};
document.addEventListener('visibilitychange',()=>{phoneClock=performance.now();laptopClock=performance.now();objectiveClock=performance.now();missionFeedbackClock=performance.now();});
let wildlifeNotices=[],wildlifeNoticeAfter=0;
preloadPortraits();
const pianoNotes=new PianoNotes();
const introSequence={started:false,step(){}};
function introStep(){}
// Version 2.0 boot cinematic (irthlingborough-intro.js, signed off, not edited here).
// Tap to begin -> cinematic on its own canvas -> menu fades in from black with the theme.
let cinematicActive=false;
const versionSlam=createVersionSlam({screen:$('titleScreen'),logo:document.querySelector('#titleScreen .game-logo'),audio:{get ctx(){return audio.ctx;},get sfx(){return audio.sfx;}},reducedMotion:()=>reducedMotion.matches});
{const warm=createIntroSequence({canvas:document.createElement('canvas')});warm.load().catch(()=>{}).finally(()=>warm.destroy());}
function finishCinematic(bus){
 const canvasEl=$('introCinematic');canvasEl.hidden=true;setTimeout(()=>{try{bus?.disconnect();}catch{}},1500);
 const fade=$('menuFade');fade.hidden=false;fade.style.opacity='1';setOverlay('title');cinematicActive=false;
 const duration=reducedMotion.matches?300:1200,done=()=>{if(fade.hidden)return;fade.hidden=true;fade.style.opacity='';setTimeout(()=>{if(overlay==='title')versionSlam.slam();},150);};
 if(fade.animate)fade.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out',fill:'forwards'}).finished.then(done,done);else done();
 setTimeout(done,duration+200);
}
const logoReady=Promise.all([...document.querySelectorAll('.intro-game-logo,.game-logo')].map(img=>img.decode?.().catch(()=>{})));
let introPreparing=false;
function beginIntro(){
 if(introPreparing||introSequence.started)return;if(arriving){introPreparing=true;resumeLaunch();return;}introPreparing=true;introSequence.started=true;cinematicActive=true;
 // iOS: the AudioContext is created and the cinematic started synchronously in this tap.
 if(!audio.ctx)audio.build(false);audio.init();
 const actx=audio.ctx;let bus=null;
 // Signed-off loudness: straight to the speakers, bypassing the quieter game master, but silent when muted.
 try{if(actx){bus=actx.createGain();bus.gain.value=audio.muted?0:1;bus.connect(actx.destination);}}catch{bus=null;}
 $('beginIntro').hidden=true;$('gameVersion').hidden=true;
 const canvasEl=$('introCinematic');canvasEl.hidden=false;
 let intro;
 try{intro=createIntroSequence({canvas:canvasEl,audioContext:actx||undefined,destination:bus||undefined});}catch(err){console.error(err);finishCinematic(bus);return;}
 const canSkip=()=>intro.time()>.5;
 const skipTap=()=>{if(actx&&actx.state!=='running')actx.resume().catch(()=>{});if(canSkip())intro.skip();};
 const skipKey=event=>{if(!['Enter',' ','Escape'].includes(event.key))return;event.preventDefault();event.stopPropagation();if(canSkip())intro.skip();};
 canvasEl.addEventListener('pointerdown',skipTap);window.addEventListener('keydown',skipKey,true);
 intro.play().then(()=>{canvasEl.removeEventListener('pointerdown',skipTap);window.removeEventListener('keydown',skipKey,true);try{intro.destroy();}catch{}finishCinematic(bus);});
}
$('beginIntro').onclick=beginIntro;
function syncAmbientPresentation(){
 g.speech.setBlocked(ambientBlocked({playing:started&&!document.hidden,overlay,missionPassed:missionFeedback.remaining>0||oddFeedback.remaining>0,banner:performance.now()<bannerUntil,cinematic:g.incidentLocked||g.garageIntro.active||g.custody.active||(g.story.controlLocked&&!g.story.ambientAllowed)||g.globo.active,reveal:g.treasure.revealing,destroyed:!!g.destroyed,celebration:!!g.living.sports.current?.celebration,countdown:g.race.phase==='countdown'}),g);
}
function completionSafe(){return !g.incidentLocked&&started&&!document.hidden&&overlay==='game'&&!pendingPhone&&!phoneMessage.open&&!dialog&&!dialogQueue.length&&!deferredDialogs.length&&!deferredNotices.length&&!lunchAlerting(g)&&!g.story.controlLocked&&!g.garageIntro.active&&!g.custody.active&&!g.globo.active&&!g.treasure.revealing&&!g.destroyed&&!g.arrested&&!g.pursuitActive&&!g.circuit.active&&!g.adventure.busy&&!g.living.sports.current&&!missionFeedback.remaining&&!oddFeedback.remaining&&performance.now()>=bannerUntil&&performance.now()>=toastUntil&&!g.speech.active&&!g.speech.queue.length;}
function paintPhoneAlert(){const el=$('incomingPhone'),spot=completionNotification(g,camera,viewW,viewH,completionSafe())||lunchNotification(g,camera,viewW,viewH,started&&!document.hidden&&overlay==='game'&&!phoneMessage.open&&!missionFeedback.remaining&&!oddFeedback.remaining&&performance.now()>=bannerUntil)||phoneAlertFrame(g,camera,viewW,viewH,{playing:started&&!document.hidden,overlay,blocked:missionFeedback.remaining>0||performance.now()<bannerUntil,shakeX:worldShake.x,shakeY:worldShake.y}),wasVisible=!el.hidden;el.hidden=!spot;document.body.classList.toggle('phone-alert-open',!!spot);if(spot){const name=g.story.two?.alerting?'Unknown number':completionAlerting(g)?'Dad':lunchAlerting(g)?'Grandma':g.story.fifth&&g.story.sting.alerting?'Dad':'Lewis';el.querySelector('small').textContent=name;el.setAttribute('aria-label',g.story.two?.alerting?'Answer the phone, unknown number':'Read '+name+'’s message');el.classList.toggle('ringing',!!g.story.two?.alerting);el.querySelector('b').textContent=g.story.two?.alerting?'Incoming call':'New iMessage';el.style.left=clamp(spot.x,94,viewW-94)+'px';el.style.top=clamp(spot.y,47,viewH-47)+'px';if(!wasVisible)el.focus({preventScroll:true});}}
$('incomingPhone').onclick=()=>{audio.init();if(g.story.two?.answer(g)){clearInputs();processEvents();paintPhoneAlert();return;}if(completionAlerting(g)&&completionSafe()&&completionPhone.open(g)){clearInputs();setOverlay('phone');paintPhoneAlert();return;}if(lunchAlerting(g)&&lunchPhone.open(g)){clearInputs();setOverlay('phone');paintPhoneAlert();return;}if((g.story.fifth&&g.story.sting.alerting?g.story.sting.openMessage(g):g.story.followup.openMessage(g))){clearInputs();processEvents();paintPhoneAlert();}};
function readySeat(){const seat=g.story.seat;if(seat)seat.clear=completionSafe()&&!patchUI.items.length&&!patchUI.item&&!completionAlerting(g);}
function paintLids(){const shut=started?g.story.seat?.lids||0:0,el=$('eyelids');if(el.hidden!==!shut)el.hidden=!shut;if(shut)el.style.setProperty('--shut',shut.toFixed(3));}
function paintAmbient(){paintArrivalTitle(started?g.story.two?.arriveT:null);document.body.classList.toggle('a2-cinematic',started&&!!(g.story.two?.cinematic||g.story.seat?.cinematic));paintLids();readySeat();if(started&&g.interior==='home'&&headsetOut(g))soonScreen.warm();document.body.classList.toggle('a2-grandma',started&&!!g.story.two?.grandma);g.speech.pursuit(g,camera,viewW,viewH);document.body.classList.toggle('sting-cinematic',!!g.story.two?.cinematic||started&&!!g.story.seat?.cinematic||g.story.fifth&&['officers-hide','stay-down','final-skid','surround','order','criminals-out','unmask-dialog','unmask-walk','unmask','reaction','reveal1-dialog','reveal2-dialog','escort','isaac-line','depart'].includes(g.story.sting.phase));if(!started||overlay!=='game')return;ctx.setTransform(dpr,0,0,dpr,0,0);if(g.repair){mechanicSpeech(ctx,g,camera,viewW,viewH);return;}drawBarks(ctx,g,camera,viewW,viewH,{shakeX:worldShake.x,shakeY:worldShake.y,playerActor:g.inCar?visualCar(g.car):g.onBike?visualBike(g.bike):g.player});paintEnvironmentAmbient(ctx,g,camera,viewW,viewH,save);paintOptionalAmbient(g);}
function addDialogue(lines){lines=linesAsPlayed(g,lines);prepareDialoguePortraits(lines);if((pendingPhone||phoneMessage.open||overlay==='laptop'&&g.story.audi.phase!=='plate-dialog')&&!g.globo.active)deferredDialogs.push(lines);else dialogQueue.push(lines);}
function pumpNarrative(){
 if(g.incidentLocked)return;
 if(started&&overlay==='game'&&!dialog&&g.story.two?.scene&&missionFeedback.remaining<=0){const kind=g.story.two.scene;setOverlay('scene');sceneLayer.begin(kind,g);return;}
 if(started&&overlay==='game'&&g.wanted&&!g.story.active&&!g.policeTutorial&&!g.access.sequence&&!dialog){
  setOverlay('police-tutorial');$('policeContinue').focus();return;
 }
 if(overlay!=='game'||dialog||missionFeedback.remaining>0)return;
 if(dialogQueue.length){nextDialog();return;}
 if(pendingPhone){if(!canOpenPhone({overlay,dialog:!!dialog,important:dialogQueue.length,cinematic:g.custody.active||g.story.controlLocked||g.globo.active||g.treasure.revealing||!!g.destroyed,banner:performance.now()<bannerUntil,waitingSpeech:!!pendingPhone.afterAmbient&&g.speech.hasTag(pendingPhone.afterAmbient)}))return;
  const event=pendingPhone;pendingPhone=null;if(performance.now()<toastUntil){deferredNotices.unshift({type:'toast',text:$('toast').textContent,kind:$('toast').dataset.kind});toastUntil=0;$('toast').classList.remove('show');}setOverlay('phone');phoneMessage.show(event,event.id==='sting-dad'?g.story.sting.state.message:g.story.followup.state.message);phoneClock=performance.now();return;
 }
 if(g.story.fifth&&g.story.sting.phase==='hurry'&&!stingUI.promptOpen){setOverlay('sting-prompt');g.story.sting.prompt(g,'hurry');return;}
 if(g.story.fourth&&g.story.audi.needsLaptop){setOverlay('laptop');laptopUI.show();laptopClock=performance.now();return;}
 if(deferredDialogs.length){dialogQueue.push(...deferredDialogs);deferredDialogs=[];nextDialog();return;}
 if(deferredNotices.length&&performance.now()>toastUntil&&performance.now()>bannerUntil){const e=deferredNotices.shift();if(e.type==='toast')toast(e.text,e.kind);else banner(e.small,e.bigText);return;}
 patchUI.pump();
 if(overlay==='game'&&g.story.third&&g.story.trail.phase==='panda-pan'&&g.story.trail.state.elapsed>=1.3){setOverlay('panda-instructions');$('dismissPandaInstructions').focus();save();}
 if(overlay==='game'&&g.story.third&&g.story.trail.phase==='gate-pan'&&g.story.trail.state.elapsed>=1.3){setOverlay('gate-instructions');$('dismissGateInstructions').focus();save();}
}
function dismissPandaInstructions(){if(overlay!=='panda-instructions'||!g.story.trail.dismissPanda(g))return;setOverlay('game');processEvents();updateHUD();save();canvas.focus();}
$('dismissPandaInstructions').onclick=dismissPandaInstructions;
function dismissGateInstructions(){if(overlay!=='gate-instructions'||!g.story.trail.dismissGate(g))return;setOverlay('game');processEvents();updateHUD();save();canvas.focus();}
$('dismissGateInstructions').onclick=dismissGateInstructions;
function finishLaptop(){setOverlay('game');processEvents();updateHUD();save();canvas.focus();}
function finishPhone(){if(completionPhone.dismiss(g)){setOverlay('completion-fireworks');completionFireworks.start();processEvents();updateHUD();save();return;}if(lunchPhone.dismiss(g)){setOverlay('game');processEvents();updateHUD();save();canvas.focus();return;}pendingPhone=null;if(g.story.fifth&&g.story.sting.phase==='message')g.story.sting.finishMessage(g);else g.story.followup.finishMessage(g);setOverlay('game');processEvents();updateHUD();save();canvas.focus();}
$('policeContinue').onclick=()=>{
 if(overlay!=='police-tutorial')return;
 g.policeTutorial=true;setOverlay('game');save();updateHUD();canvas.focus();
};
const C={grass:tone('#97bf6c'),grassDark:'#678d88',pave:'#e4ccb7',asphalt:'#66647a',line:'#f7dcc3',water:'#67b9c0',ink:'#3d465d',gold:'#ff8fab',teal:'#77ded8',roof:'#bc8f9f'};
// Reuse tinted soft sprites; grass blades use tiny code-native strokes.
function puffTexture(inner,mid,outer){const texture=document.createElement('canvas');texture.width=texture.height=64;const c=texture.getContext('2d'),gradient=c.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,inner);gradient.addColorStop(.4,mid);gradient.addColorStop(1,outer);c.fillStyle=gradient;c.fillRect(0,0,64,64);return texture;}
const smokeTexture=puffTexture('#fff2edeb','#eee6efd1','#e3e1ed00'),dustTexture=puffTexture('#93623cf0','#b17e4cbb','#b17e4c00'),blackSmokeTexture=puffTexture('#11151af0','#22252ad1','#22252a00'),driftDustTexture=puffTexture('#dfc3a5eb','#d2b395d1','#c9a78400');
let touchChosen=false;
// Shown when the plan is on the board and each of them has a job to do.
function announceBeast(){const c=document.createElement('canvas');c.width=720;c.height=300;const x=c.getContext('2d');x.scale(3.5,3.5);drawBeast(x,{x:80,y:43,a:0},beastBody(terrainCarSprite),{lamps:.42});patchUI.items.push({id:'gertrude-2',name:'GERTRUDE 2.0',typeLabel:'WARD AUTOS PRESENTS',added:'BIGGER · LOUDER · HARDER TO STOP',picture:'<img class="beast-picture" src="'+c.toDataURL()+'" alt="Gertrude with huge knobbly tyres, a roll cage around the outside and a row of floodlights">',text:'Knobbly tyres for the snow. Floodlights for the dark. A roll cage for everything else.',story:false});}
function announceBreakout(){const c=document.createElement('canvas');c.width=720;c.height=300;const x=c.getContext('2d');const d=PLAN_BOARD,k=Math.min(700/d.w,286/d.h);x.translate((720-d.w*k)/2,(300-d.h*k)/2);x.scale(k,k);paintBoard(x,{...g.story.two.board});patchUI.items.push({id:'breakout-ready',name:'READY WHEN YOU ARE',typeLabel:'THE PLAN IS COMPLETE',added:'COMMENCE BREAKOUT',picture:'<img class="beast-picture" src="'+c.toDataURL()+'" alt="The finished plan board, with all three jobs ticked">',text:'When you’re ready to attempt the prison break, have a look at the board in the garage and press COMMENCE BREAKOUT.',story:false});}
// Nothing left to do in either act, and Dad has admitted it. There is something in the garage.
function givePodmobile(){
 if(celebrationTwo(g).phase!=='complete'||g.podcar.owned||!completionSafe()||patchUI.items.length||patchUI.item)return;g.garage.gift(POD,g);
 const c=document.createElement('canvas');c.width=1120;c.height=300;const x=c.getContext('2d');x.scale(4.6,4.6);drawPodmobile(x,{x:58,y:31,a:0,speed:0},0);drawPodmobile(x,{x:180,y:31,a:0,speed:0},1);
 patchUI.items.push({id:'podmobile',name:'THE PODMOBILE',typeLabel:'NEW VEHICLE UNLOCKED',added:'A GIFT FROM THE PODFATHER',picture:'<img class="beast-picture pod-picture" src="'+c.toDataURL()+'" alt="The same car twice: a white supercar with a gold stripe, and a black one with flames and a plough">',text:'He says you’ve earned it. DRAG MODE is savage off the line: hold it straight until the tyres bite. Stop and press DERBY for flames, fat tyres and a plough that moves anything out of the way. It’s in your garage, and in iCar.',story:false});
}
function announceAfter(){const c=document.createElement('canvas');c.width=720;c.height=300;const x=c.getContext('2d');x.scale(3.5,3.5);drawBeast(x,{x:80,y:43,a:0},plainCar,{lamps:.42});patchUI.items.push({id:'beast-mode',name:'BEAST MODE UNLOCKED',typeLabel:'ACT 2 COMPLETE',added:'GERTRUDE 2.0 IS BACK',picture:'<img class="beast-picture" src="'+c.toDataURL()+'" alt="Gertrude 2.0">',text:'Stop Gertrude completely and press BEAST to bring back the big tyres. She takes some waking up. Press it again at a standstill to put her back to normal.',story:false});}
function announceCareful(){const c=document.createElement('canvas');c.width=720;c.height=300;const x=c.getContext('2d');x.scale(3.5,3.5);x.translate(103,43);x.scale(1.15,1.15);carBodySprite(x,{x:0,y:0,a:0,type:'rs3',tint:g.rs3.tint,bare:true,speed:0,hp:100},true);patchUI.items.push({id:'careful',name:'NOT A SCRATCH',typeLabel:'THE QUIET DRIVE HOME',added:'DROP GRANDMA OFF · PARK GERTRUDE',picture:'<img class="beast-picture" src="'+c.toDataURL()+'" alt="Gertrude, back to normal and spotless">',text:'Drop Grandma home, then park Gertrude safely back on the drive. Don’t damage her. Dad can’t know she’s been out! One bump and it’s back to Ward Autos to start the drive again.',story:false});}
function announceSwitching(){patchUI.items.push({id:'switching',name:'Character switching unlocked',typeLabel:'THREE BROTHERS',added:'CHARLIE · LEWIS · ISAAC',picture:switchDemo(touch),text:touch?'Hold your thumb on whoever you’re playing. When the others appear, slide to one and let go.':'Hold the mouse on whoever you’re playing, slide to a brother and let go. Or press C.',story:false});}
function setTouch(v){touch=v;if(!v){stick.reset();pedals.reset();g.resetDrivingInputs(true);paintStick();paintPedals();}document.body.classList.toggle('touch-mode',v);}
setTouch(touch);$('continueGame').disabled=!saved;
function save(){if(!started)return false;try{saved=g.snapshot();collection=JSON.parse(JSON.stringify(g.adventure.data));localStorage.setItem(STORE,JSON.stringify(saved));localStorage.setItem(PROFILE_STORE,JSON.stringify(collection));hasStoredProgress=true;$('continueGame').disabled=false;return true;}catch{return false;}}
function clearInputs(){switchGesture?.cancel(true);touchGuard?.reset();wheelieHold.reset();boostHold.reset();keyInputs.clear();pedals.reset();g.resetDrivingInputs(true);stick.reset();paintStick();paintPedals();input={};document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));}
function setOverlay(next){if(g.incidentLocked&&started&&next!=='game')return;advanceObjectiveNotice();overlay=next;if(next!=='game')$('tailingMeter').hidden=true;clearInputs();for(const [id,name] of [['introScreen','intro'],['policeTutorial','police-tutorial'],['titleScreen','title'],['tutorialScreen','tutorial'],['dialogScreen','dialog'],['pauseScreen','pause'],['missionFailedScreen','mission-failed'],['itemPickupScreen','item-pickup'],['garageScreen','garage'],['vehicleUnlockScreen','unlock'],['raceResultsScreen','race-results'],['phoneScreen','phone'],['laptopScreen','laptop'],['gateInstructions','gate-instructions'],['pandaInstructions','panda-instructions'],['sceneLayer','scene']]){const el=$(id);if(el)el.hidden=next!==name;}if(next==='dialog'&&g.story.fourth&&g.story.audi.phase==='plate-dialog'){laptopUI.paint();$('laptopScreen').hidden=false;}$('hud').hidden=!started||['switch','title','intro','police-tutorial','garage','unlock','race-results','mission-failed','item-pickup','sound','phone','laptop','panda-instructions','sting-prompt','sting-credits','completion-fireworks','scene','soon'].includes(next);canvas.inert=['soon','scene','sound','phone','laptop','gate-instructions','panda-instructions','sting-prompt','sting-credits'].includes(next);document.body.classList.toggle('gate-instructions-open',['gate-instructions','panda-instructions'].includes(next));document.body.classList.toggle('phone-open',next==='phone');document.body.classList.toggle('laptop-open',next==='laptop'||g.story.fourth&&g.story.audi.phase==='plate-dialog');audio.pause=!['game','switch'].includes(next);paintAssist();paintObjectiveNotice();syncAmbientPresentation();}
function toast(text,kind=''){if(pendingPhone||phoneMessage.open||overlay==='laptop'){deferredNotices.push({type:'toast',text,kind});return;}if(g.circuit.active){raceFeedback.notify(text,performance.now());toastUntil=0;$('toast').classList.remove('show');return;}$('toast').dataset.kind=kind;$('toast').textContent=text;$('toast').classList.add('show');toastUntil=performance.now()+3500;}
function banner(small,bigText){if(pendingPhone||phoneMessage.open||overlay==='laptop'){deferredNotices.push({type:'banner',small,bigText});return;}$('bannerSmall').textContent=small;$('bannerBig').textContent=bigText;$('banner').classList.add('show');bannerUntil=performance.now()+3500;audio.jingle();}
function startGame(resume=false){
 wildlifeNotices=[];wildlifeNoticeAfter=0;audio.init();vehicleCaption.clear();missionFeedback.reset();oddFeedback.reset();handset.leave();phoneMessage.reset();pendingPhone=null;deferredDialogs=[];deferredNotices=[];phoneClock=performance.now();speechClock=performance.now();patchUI.reset();objectiveNotice.reset();objectiveClock=performance.now();
 g=resume?new Game(saved,collection||saved?.extras?.profile):Game.newStory(collection||saved?.extras?.profile);rememberPhone(g);started=true;cyclists=new Cyclists();bells.hour=null;g.speech.displayClock=true;g.story.sting.externalTimer=true;g.aldi.externalClock=true;g.aldi.lastWall=Date.now();stingClock=performance.now();stingUI.reset();dialogQueue=[];dialog=null;camera.x=g.actor.x;camera.y=g.actor.y;
 dressRider(g.family.active);if(!resume)g.start();updateHUD();setOverlay('game');if(resume){if(g.inCar)vehicleCaption.enter(g.activeVehicle,g.activeVehicle==='rs3'&&g.beast?.on?'Gertrude 2.0':null);else if(g.onBike&&g.activeBike==='motocross')vehicleCaption.enter('motocross',MOTO.name);if(!g.incidentLocked&&!g.custody.active)g.story.resume(g);}processEvents();updateHUD();
}
const newGameDialog=$('newGameDialog'),newGameConfirm=$('newGameConfirm'),seatDialog=$('seatDialog');let newGameDeadline=0,newGameTimer=null;
function resetNewGamePrompt(){clearTimeout(newGameTimer);newGameTimer=null;newGameDeadline=0;newGameConfirm.disabled=true;newGameConfirm.textContent='Start new game (3)';}
function updateNewGameCountdown(){if(!newGameDialog.open)return;const remaining=Math.max(0,newGameDeadline-performance.now());newGameConfirm.disabled=remaining>0;newGameConfirm.textContent=remaining>0?`Start new game (${Math.ceil(remaining/1000)})`:'Start new game';if(remaining>0)newGameTimer=setTimeout(updateNewGameCountdown,Math.min(100,remaining));else newGameTimer=null;}
// Coming back from a reload that was only a change of act: no titles, just play.
const arriving=takeLaunch();if(arriving?.card)laterCard(document.body,()=>beginIntro(),{reduced:reducedMotion.matches});
function resumeLaunch(){
 const {how,place,who}=arriving;$('beginIntro').hidden=true;$('gameVersion').hidden=true;introSequence.started=true;if(!audio.ctx)audio.build(false);audio.init();
 if(how==='new'||!saved){startGame(false);save();return;}
 startGame(true);if(who&&g.family.enabled&&!g.family.refusal(g)){g.family.switchTo(g,who);dressRider(who);}
 const spot=DEV_PLACES.find(p=>p.id===place&&place),area=spot&&EAST_PLACES.find(p=>p.id===place),at=area?{x:area.gate?.x??area.x+area.w/2,y:area.gate?.y??area.y+area.h/2}:spot;
 if(at){const road=roadPoint(at);g.interior=null;g.insideShop=false;g.inCar=g.onBike=false;Object.assign(g.rs3,{x:road.x,y:road.y,a:road.a??0,speed:0});Object.assign(g.player,freeDoor(g,g.rs3)||g.family.clear(g,{...road,interior:null}));g.syncPookie();}
 camera.x=g.actor.x;camera.y=g.actor.y;g.exploration.reveal(g.mapActor);updateHUD();save();
}
function startFreshGame(){if(ACT>1){started=false;try{localStorage.removeItem(STORE);localStorage.removeItem(PROFILE_STORE);}catch{}launch({how:'new'});return;}saved=null;collection=null;hasStoredProgress=false;try{localStorage.removeItem(STORE);localStorage.removeItem(PROFILE_STORE);}catch{}$('continueGame').disabled=true;startGame(false);save();}
// Either act starts from nothing, so both replace whatever was saved.
function askWhichAct(){$('newGameAsk').hidden=true;$('newGameActs').hidden=false;newGameDialog.setAttribute('aria-labelledby','newGameActsTitle');newGameDialog.removeAttribute('aria-describedby');$('newGameActsTitle').focus({preventScroll:true});}
function startFromActTwo(){let fresh;try{fresh=chapterSave('a2start');}catch(error){console.error(error);return;}if(beginActTwo(fresh))return;toast('This browser would not save the new game.');}
function beginActTwo(next){
 const kept=[STORE,PROFILE_STORE].map(k=>{try{return localStorage.getItem(k);}catch{return null;}});started=false;
 try{localStorage.setItem(STORE,JSON.stringify(next));localStorage.setItem(PROFILE_STORE,JSON.stringify(next.extras?.profile||null));}
 catch{for(const [i,k] of [STORE,PROFILE_STORE].entries())try{if(kept[i]!=null)localStorage.setItem(k,kept[i]);}catch{}return false;}
 launch({how:'resume',card:true});return true;
}
function askSeat(){seatDialog.returnValue='';setOverlay('ask');seatDialog.showModal();$('seatYes').focus({preventScroll:true});}
$('seatYes').onclick=()=>seatDialog.close('yes');$('seatNo').onclick=()=>seatDialog.close('no');
seatDialog.addEventListener('close',()=>{const yes=seatDialog.returnValue==='yes';audio.init();setOverlay('game');g.story.seat?.answer(yes,g);clearInputs();updateHUD();canvas.focus();});
function fallAsleep(){save();if(beginActTwo(actTwoSave(g.snapshot())))return;started=true;g.story.seat.wake(g);toast('This browser would not save, so Act 2 can’t start yet.');}
$('newGame').onclick=()=>{if(newGameDialog.open)return;$('newGameAsk').hidden=false;$('newGameActs').hidden=true;newGameDialog.setAttribute('aria-labelledby','newGameTitle');newGameDialog.setAttribute('aria-describedby','newGameWarning');if(!(hasStoredProgress||saved||collection)){newGameDialog.showModal();askWhichAct();return;}resetNewGamePrompt();newGameDeadline=performance.now()+3000;newGameDialog.showModal();updateNewGameCountdown();};
$('continueGame').onclick=()=>{if(saved)startGame(true);};
$('newGameCancel').onclick=()=>newGameDialog.close();
newGameDialog.addEventListener('close',resetNewGamePrompt);
newGameConfirm.onclick=()=>{if(!newGameDialog.open||newGameConfirm.disabled||performance.now()<newGameDeadline)return;clearTimeout(newGameTimer);askWhichAct();};
$('newGameActOne').onclick=()=>{newGameDialog.close();startFreshGame();};$('newGameActTwo').onclick=()=>{newGameDialog.close();startFromActTwo();};$('newGameActsCancel').onclick=()=>newGameDialog.close();
$('titleHelp').onclick=()=>{tutorialReturn='title';setOverlay('tutorial');};
$('tutorialDone').onclick=()=>{audio.init();if(tutorialReturn==='new'){g.start();updateHUD();setOverlay('game');processEvents();}else setOverlay(tutorialReturn==='title'?'title':'game');};
function paintClock(){
 const time=g.clock.text;
 if($('worldTime').textContent!==time)$('worldTime').textContent=time;
}
function pause(){if(g.incidentLocked||g.destroyed||!started||!['game','pause'].includes(overlay))return;if(overlay==='pause'){setOverlay('game');return;}$('pauseObjective').textContent=g.objective?.title||'The town is yours. Take a lap.';setOverlay('pause');paintClock();save();}
$('resumeButton').onclick=()=>{audio.init();setOverlay('game');};$('recoverButton').onclick=()=>{bringBack();setOverlay('game');processEvents();};$('quitButton').onclick=()=>{save();setOverlay('title');};
// The minimap is a button for the map and nothing else: the phone comes up already
// on Maps, and closing the map puts it straight back in the pocket.
function showMap(){if(started&&overlay==='game'&&allowHandset())openHandset('Maps',true);}
$('mapDock').onclick=showMap;
function queueDialog(key,item=null){if(conversations[key])addDialogue(item?conversations[key].map((line,i)=>i===0?[...line,{item}]:line):conversations[key]);if(overlay==='game'&&!dialog)pumpNarrative();}
function nextDialog(){if(!dialogQueue.length){dialog=null;setOverlay('game');pumpNarrative();return;}dialog=dialogQueue.shift();dialogPage=0;const pending=dialog,batch=prepareDialoguePortraits(dialog);if(batch.ready){paintDialog();setOverlay('dialog');}else{setOverlay('portrait-loading');batch.promise.then(()=>{if(dialog!==pending)return;paintDialog();setOverlay('dialog');});}}
function paintDialog(){const [name,role,text,extra]=dialog[dialogPage];if(extra?.cue)g.story.two?.cue(extra.cue);$('dialogSpeaker').textContent=name;$('dialogRole').textContent=role;$('dialogText').textContent=text;$('dialogCounter').textContent=dialoguePageCounter(dialog,dialogPage);mountPortrait($('portrait'),name,role,extra);$('portrait').classList.add('face');$('portrait').classList.toggle('item',!!animalSpecies(name,extra));$('portrait').classList.toggle('creature',!!animalSpecies(name,extra));$('portrait').classList.toggle('rabbit',name==='Pookie'&&!extra?.item);$('dialogScreen').scrollTop=0;const panel=$('dialogScreen').querySelector?.('.dialog-panel');if(panel)panel.scrollTop=0;$('portrait').style.background=name==='Isaac'?'#77ded8':name==='Charlie'?'#8ec4dd':name==='Grandma'?'#cda6db':'#ffba9e';$('dialogNext').textContent=(extra?.pageTotal?(extra.pageOffset||0)+dialogPage+1>=extra.pageTotal:dialogPage===dialog.length-1)?'BACK TO IT →':'CONTINUE →';}
function dialogNext(){audio.init();audio.beep(380,.04,.07);if(!dialog)return;if(++dialogPage<dialog.length)paintDialog();else{const after=dialog.at(-1)[3]?.after;dialog=null;if(after==='globo'){g.globo.dismiss(g);processEvents();updateHUD();}if(after==='track:grant'){g.track.grant(g);nextDialog();processEvents();updateHUD();}else if(after?.startsWith('story:')){g.story.dialogueDone(after.slice(6),g);nextDialog();processEvents();updateHUD();}else if(after?.startsWith('drift:')){driftDialogueDone(g,after.slice(6));nextDialog();processEvents();updateHUD();}else if(after?.startsWith('lunch:')){lunchDialogueDone(g,after.slice(6));nextDialog();processEvents();updateHUD();}else if(after?.startsWith('optional:')){finishOptionalDialogue(g,after.slice(9));nextDialog();processEvents();updateHUD();}else nextDialog();}}
$('dialogNext').onclick=dialogNext;
$('retryMission').onclick=()=>{audio.init();if(!g.story.retry(g))return;missionFeedback.reset();oddFeedback.reset();setOverlay('game');processEvents();updateHUD();save();};
function action(){if(touring())return;if(!g.incidentLocked&&overlay==='game'&&!g.story.controlLocked){audio.init();const wasCar=g.inCar,wasBike=g.onBike,wasShop=g.insideShop;g.action();if(wasCar!==g.inCar||wasBike!==g.onBike||wasShop!==g.insideShop)clearInputs();processEvents();updateHUD();}}
$('touchAction').onclick=action;
function petPookie(){if(overlay!=='game'||g.story.controlLocked)return;audio.init();g.interactPookie();processEvents();updateHUD();}

const keyMap={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'brake',ShiftLeft:'sprint',ShiftRight:'sprint',KeyF:'wheelie'};
document.addEventListener('keydown',e=>{if(g.incidentLocked&&started){e.preventDefault();return;}canvas.dataset.lastKey=e.code;if(overlay==='scene'){if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&sceneLayer.key(e,true))e.preventDefault();return;}if(overlay==='soon'){soonScreen.key(e);return;}if(overlay==='sting-prompt'){if(['Enter','Space','Escape'].includes(e.code)&&!e.repeat){e.preventDefault();stingUI.dismiss();}return;}if(['sting-credits','act-two-credits','completion-fireworks'].includes(overlay)){e.preventDefault();return;}if(e.code==='KeyF'&&!e.repeat&&overlay==='game'&&(g.beast?.unlocked&&g.inCar&&g.activeVehicle==='rs3'||g.podcar.driving&&g.podcar.forced==null)){e.preventDefault();toggleBeast();return;}if(overlay==='laptop'){if(e.code==='Tab'){e.preventDefault();const root=$('laptopScreen'),desktop=!g.story.audi.inspectOpen&&g.story.audi.state.laptopStage==='desktop',nodes=desktop?[root.querySelector('[data-maximise-records]')]:[...root.querySelectorAll('button:not(:disabled),.records-content')],available=nodes.filter(Boolean),index=available.indexOf(document.activeElement),next=available[(index+(e.shiftKey?-1:1)+available.length)%available.length];(next||root).focus();}if(['Escape','KeyE','Space','KeyP','KeyM','KeyJ'].includes(e.code))e.preventDefault();return;}if(e.metaKey||e.ctrlKey||e.altKey)return;if(['gate-instructions','panda-instructions'].includes(overlay)){e.preventDefault();const panda=overlay==='panda-instructions';if(['Escape','Enter','Space'].includes(e.code)&&!e.repeat)(panda?dismissPandaInstructions:dismissGateInstructions)();else if(e.code==='Tab')$(panda?'dismissPandaInstructions':'dismissGateInstructions').focus();return;}if(overlay==='phone'){
 if(phoneMessage.motion){e.preventDefault();return;}
 if(handset.active){
  if(handset.snake?.key(e))return;
  if(e.code==='Escape'||e.code==='KeyI'||e.code==='KeyM'&&handset.solo){e.preventDefault();if(!e.repeat)handset.close();}
  if(e.code==='Tab'){
   const options=Array.from(handset.layer.querySelectorAll('button:not(:disabled),input')).filter(n=>n.getClientRects().length);
   const i=options.indexOf(document.activeElement);
   if(options.length){e.preventDefault();options[i<0?0:(i+(e.shiftKey?-1:1)+options.length)%options.length].focus();}
  }
  return;
 }
 if(e.code==='Escape'){e.preventDefault();phoneMessage.dismiss();}if(e.code==='Tab'){e.preventDefault();const target=phoneMessage.state?.stage==='draft'?$('phoneSend'):phoneMessage.state?.stage==='sent'?$('phoneDismiss'):!$('phoneKeyboard').disabled?$('phoneKeyboard'):$('phoneScreen');target.focus();}return;}if(newGameDialog.open||seatDialog.open||e.metaKey||e.ctrlKey||e.altKey)return;if(switchKeys(e))return;if(e.code==='KeyI'&&!e.repeat&&overlay==='game'){e.preventDefault();openHandset();return;}if(keyMap[e.code]){e.preventDefault();if(overlay==='game'&&!movementLocked()&&!g.custody.active){if(!e.repeat&&keyMap[e.code]==='down'&&![...keyInputs].some(k=>keyMap[k]==='down')&&!pedals.pressed('down'))g.resetDrivingInputs();keyInputs.add(e.code);if(!e.repeat)tapInput();}}if(e.repeat)return;if(e.code==='KeyJ'&&overlay==='game'&&!$('photoPrompt').hidden){e.preventDefault();takePhoto();return;}if(e.code==='KeyE'){e.preventDefault();action();}if(e.code==='KeyR'&&overlay==='game'&&!g.story.controlLocked){g.recover();processEvents();}if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(overlay==='garage')patchUI.closeGarage();else if(overlay==='unlock')patchUI.nextUnlock();else if(overlay==='game')openHandset();else pause();}if(e.code==='KeyM'){e.preventDefault();showMap();}if((e.code==='Enter'||e.code==='Space')&&overlay==='dialog'){e.preventDefault();dialogNext();}if(e.code==='KeyH'&&overlay==='game'){if(g.onBike){if(g.activeBike==='motocross')audio.beep(330,.22,.08,'square');else{audio.beep(1700,.12,.07,'sine');audio.beep(2300,.22,.035,'sine');}}else{audio.horn();g.adventure.horn(g);}}if(e.code==='KeyB'&&overlay==='game')petPookie();if(e.code==='KeyF'&&!g.onBike){e.preventDefault();activateDRS();}if(e.code==='KeyJ'){e.preventDefault();if(overlay==='game'&&allowHandset())openHandset('Progression');}});
document.addEventListener('keyup',e=>{handset.snake?.release?.(e);sceneLayer.key(e,false);keyInputs.delete(e.code);if(e.code==='KeyF'&&!boostHold.pressed)g.boost.stop();if(keyMap[e.code]==='down'&&![...keyInputs].some(k=>keyMap[k]==='down')&&!pedals.pressed('down'))g.resetDrivingInputs();});
function currentInput(){
 const out={axisX:stick.axisX,axisY:g.riding?0:stick.axisY};
 for(const key of keyInputs)out[keyMap[key]]=true;
 for(const mode of ['up','down','brake'])if(pedals.pressed(mode))out[mode]=true;
 if(g.onBike&&wheelieHold.pressed)out.wheelie=true;
 if(g.inCar&&g.boostVehicle&&(boostHold.pressed||keyInputs.has('KeyF')))out.boost=true;
 if(pedals.pressed('down'))out.reverseAllowed=pedals.reverseAllowed;
 return out;
}
function activateDRS(){if(overlay!=='game'||movementLocked())return;if(g.inCar&&g.activeVehicle==='clio'){activateAldi();return;}audio.init();if(g.activateDRS(currentInput())){audio.beep(980,.07,.055);paintAssist();updateHUD();}}
$('drsButton').onclick=activateDRS;
function beginWheelie(id){if(overlay!=='game'||g.story.controlLocked||!g.onBike||g.arrested||!wheelieHold.begin(id))return false;audio.init();tapInput();return true;}
function endWheelie(id){if(!wheelieHold.end(id))return;if(!currentInput().wheelie)g.finishWheelie();processEvents();paintAssist();}
const wheelieButton=$('wheelieButton');
wheelieButton.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button>0)return;if(beginWheelie(e.pointerId)){e.preventDefault();wheelieButton.setPointerCapture(e.pointerId);}});
for(const name of ['pointerup','pointercancel','lostpointercapture'])wheelieButton.addEventListener(name,e=>{if(e.pointerType!=='touch')endWheelie(e.pointerId);});
function beginBoost(id){if(overlay!=='game'||g.story.controlLocked||!g.inCar||!g.boostVehicle||g.arrested||!boostHold.begin(id))return false;audio.init();tapInput();return true;}
function endBoost(id){if(!boostHold.end(id))return;if(!keyInputs.has('KeyF'))g.boost.stop();paintAssist();}
function activateAldi(){if(overlay!=='game')return false;audio.init();const activated=g.activateAldi();if(activated){processEvents();paintAssist();updateHUD();}return activated;}
const boostButton=$('boostButton');
const beastButton=document.createElement('button');beastButton.id='beastButton';beastButton.type='button';beastButton.hidden=true;beastButton.innerHTML='<span>BEAST</span>';boostButton.after(beastButton);
function toggleBeast(){if(overlay!=='game')return;const pod=g.podcar.driving;if(!pod&&!g.beast?.unlocked)return;audio.init();if(pod?g.podcar.toggle():g.beast.toggle()){processEvents();paintAssist();updateHUD();}}
beastButton.onclick=toggleBeast;
boostButton.onclick=()=>{if(g.inCar&&g.activeVehicle==='clio')activateAldi();};
boostButton.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button>0)return;if(beginBoost(e.pointerId)){e.preventDefault();boostButton.setPointerCapture(e.pointerId);}});
for(const name of ['pointerup','pointercancel','lostpointercapture'])boostButton.addEventListener(name,e=>{if(e.pointerType!=='touch')endBoost(e.pointerId);});
function paintAssist(){
 $('recoverButton').disabled=g.pursuitActive;$('recoverButton').title=g.pursuitActive?'Unavailable during a pursuit':'';
 document.body.classList.toggle('garage-intro-active',g.garageIntro.active);
 const available=!g.repair&&!g.destroyed;
 const cue=available&&overlay==='game'&&g.inCar&&!g.arrested&&!(g.circuit.active&&g.circuit.limitNotice>0)?g.assist.cue:null,el=$('assistCue');
 el.hidden=!cue;document.body.classList.toggle('launch-staging',!!cue&&cue.kind==='launch');
 if(cue){el.dataset.kind=cue.kind;el.classList.toggle('green',cue.green);if($('assistTitle').textContent!==cue.title)$('assistTitle').textContent=cue.title;if($('assistCount').textContent!==cue.value)$('assistCount').textContent=cue.value;}
 const wheelie=$('wheelieButton'),stunting=available&&overlay==='game'&&g.onBike&&!g.arrested;
 wheelie.hidden=!stunting;wheelie.classList.toggle('pressed',wheelieHold.pressed||keyInputs.has('KeyF'));wheelie.setAttribute('aria-pressed',String(g.wheelie.active));
 $('wheelieCue').hidden=!stunting||!g.wheelie.active;$('wheelieMetres').textContent=g.wheelie.distance.toFixed(1)+' m';$('wheelieBest').textContent='BEST '+(g.adventure.data.wheelieRecords[g.activeBike]||0).toFixed(1)+' m';
 Object.assign(canvas.dataset,{wheelie:String(g.wheelie.active),wheelieMetres:g.wheelie.distance.toFixed(3),wheelieLift:g.wheelie.lift.toFixed(3),wheelieBest:String(g.adventure.data.wheelieRecords[g.activeBike]||0)});
 const beastly=!!g.beast?.unlocked&&g.inCar&&g.activeVehicle==='rs3'&&!g.circuit.active&&!g.arrested&&!g.story.controlLocked;const podly=g.podcar.driving&&g.podcar.forced==null&&!g.circuit.active&&!g.arrested&&!g.story.controlLocked;beastButton.classList.toggle('podly',podly);beastButton.hidden=!available||overlay!=='game'||(podly?g.podcar.changing:!beastly||!!g.beast.boot||g.beast.fold>0);{const says=podly?g.podcar.wants?'DRAG':'DERBY':'BEAST',word=beastButton.firstChild;if(word.textContent!==says)word.textContent=says;}if(podly){beastButton.setAttribute('aria-pressed',String(g.podcar.wants));beastButton.setAttribute('aria-label',g.podcar.wants?'Back to drag mode':'Change into derby mode');beastButton.disabled=!g.podcar.still;}else if(beastly){const on=g.beast.on;beastButton.setAttribute('aria-pressed',String(on));beastButton.setAttribute('aria-label',on?'Put Gertrude back to normal':'Turn Gertrude into Gertrude 2.0');beastButton.disabled=!g.beast.still;}
 const aldi=g.inCar&&g.activeVehicle==='clio',boost=aldi?g.aldi:g.boost,boostVisible=available&&['game','gate-instructions'].includes(overlay)&&g.inCar&&(g.boostVehicle||aldi)&&!g.arrested;
 boostButton.classList.toggle('mission-boost',!aldi&&g.story.third&&['gate-pan','gate-return','gates'].includes(g.story.trail.phase)&&!g.story.trail.state.boostShout);boostButton.hidden=!boostVisible;boostButton.classList.toggle('pressed',boost.active);boostButton.disabled=aldi&&(boost.active||boost.cooldown>0||g.story.controlLocked);boostButton.dataset.mode=aldi?'aldi':'boost';boostButton.setAttribute('aria-pressed',String(boost.active));boostButton.setAttribute('aria-disabled',String(boost.cooldown>0||g.story.controlLocked||aldi&&boost.active));boostButton.dataset.state=boost.cooldown>0?'cooldown':boost.active?'active':'ready';
 $('boostLabel').textContent=aldi?(boost.active?boost.remaining.toFixed(1)+'s':'Aldi'):'BOOST';
 $('boostCaption').textContent=boost.cooldown>0?Math.ceil(boost.cooldown)+'s':aldi?'':boost.active?boost.remaining.toFixed(1)+'s':boost.remaining<2.99?boost.remaining.toFixed(1)+'s':'';
 const duration=aldi?30:3,cooldown=aldi?30:g.boostSpec.cooldown;boostButton.style.setProperty('--charge',(boost.cooldown>0?(cooldown-boost.cooldown)/cooldown:boost.remaining/duration)*100+'%');boostButton.setAttribute('aria-label',aldi?(boost.active?'Aldi mode: '+boost.remaining.toFixed(1)+' seconds remaining':boost.cooldown>0?'Aldi mode recharging: '+Math.ceil(boost.cooldown)+' seconds':'Activate Aldi mode'):boost.cooldown>0?g.car.name+' boost recharging: '+Math.ceil(boost.cooldown)+' seconds':'Hold for '+g.car.name+' boost: '+boost.remaining.toFixed(1)+' seconds available');
 Object.assign(canvas.dataset,{pandaBoost:String(!aldi&&boost.active),aldiMode:String(g.aldi.active),aldiRemaining:g.aldi.remaining.toFixed(3),aldiCooldown:g.aldi.cooldown.toFixed(3),boostRemaining:boost.remaining.toFixed(3),boostCooldown:boost.cooldown.toFixed(3),terrainParticles:String(g.particles.filter(p=>p.source==='terrain').length)});
 const drs=$('drsButton');drs.hidden=!available||overlay!=='game'||!g.inCar||g.activeVehicle!=='f1'||g.arrested;
 drs.setAttribute('aria-pressed',String(g.assist.drs!=='off'));drs.dataset.state=g.assist.drs;
 $('drsCaption').textContent=g.assist.drs==='active'?'OPEN':g.assist.drs==='armed'?'ARMED':'';
 $('padState').textContent=g.assist.staging?(g.assist.launch==='ready'?'LAUNCH READY':'HOLD BOTH'):pedals.pressed('down')?'BRAKING':pedals.pressed('brake')?'HANDBRAKE':pedals.pressed('up')?'ACCELERATING':'SLIDE & HOLD';
}
function movementLocked(){return g.incidentLocked||!!g.access.sequence||g.garageIntro.active||g.story.controlLocked&&!(g.story.fifth&&g.story.sting.preparingLaunch);}
function tapInput(){if(overlay!=='game'||movementLocked()||g.custody.active||g.treasure.revealing||g.destroyed||g.repair||g.race.driving)return;const tap=currentInput();if(g.story.fifth&&g.story.sting.preparingLaunch)g.story.sting.prepareLaunch(1/60,tap,g);else if(g.onBike)g.rideBike(1/60,tap);else if(g.inCar)g.drive(1/60,tap);else g.walk(1/60,tap);processEvents();updateHUD();}
function pedalRects(){return [...document.querySelectorAll('[data-input]')].map(el=>{const r=el.getBoundingClientRect();return {mode:el.dataset.input,left:r.left,right:r.right,top:r.top,bottom:r.bottom};});}
function paintPedals(){
 document.querySelectorAll('[data-input]').forEach(el=>el.classList.toggle('pressed',pedals.pressed(el.dataset.input)));
 const zone=$('drivingPad');if(zone){zone.dataset.pedalMode=pedals.mode||'none';zone.dataset.reverseAllowed=String(pedals.reverseAllowed);zone.dataset.pointerActive=String(pedals.pointerId!==null);zone.classList.toggle('mode-down',pedals.mode==='down');zone.classList.toggle('mode-brake',pedals.pressed('brake'));$('padState').textContent=pedals.mode==='down'?'BRAKING':pedals.pressed('brake')?'HANDBRAKE':pedals.mode==='up'?'ACCELERATING':'SLIDE & HOLD';}
}
const pedalZone=$('drivingPad');
function beginPedal(id,x,y,mode=null){
 if(overlay!=='game'||movementLocked()||!g.riding)return false;
 const rects=pedalRects(),selected=mode||PedalGesture.resolve(x,y,rects,'up');
 if(!pedals.begin(id,selected,g.onBike?g.bike.speed:g.car.speed,!!mode&&g.inCar&&g.activeVehicle==='rs3'&&g.assist.canStage(g.car.speed),!!mode&&g.inCar))return false;
 pedalGeometry=rects;audio.init();if(![...keyInputs].some(k=>keyMap[k]==='down'))g.resetDrivingInputs();
 pedalZone.dataset.pedalTrail=pedals.mode;paintPedals();tapInput();return true;
}
function movePedal(id,x,y){
 if(id!==pedals.pointerId)return;const previous=pedals.mode;
 pedals.move(id,PedalGesture.resolve(x,y,pedalGeometry,pedals.mode));
 if(previous!==pedals.mode){pedalZone.dataset.pedalTrail=(pedalZone.dataset.pedalTrail+' > '+pedals.mode).split(' > ').slice(-12).join(' > ');paintPedals();tapInput();}
}
function endPedal(id,cancelled=false){if(!pedals.end(id))return;if(cancelled)g.assist.reset();if(![...keyInputs].some(k=>keyMap[k]==='down'))g.resetDrivingInputs();paintPedals();if(!cancelled)tapInput();updateHUD();}
pedalZone.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button>0)return;
 if(beginPedal(e.pointerId,e.clientX,e.clientY,e.target.closest('[data-input]')?.dataset.input)){e.preventDefault();pedalZone.setPointerCapture(e.pointerId);}
});
pedalZone.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.pointerId!==pedals.pointerId)return;e.preventDefault();movePedal(e.pointerId,e.clientX,e.clientY);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pedalZone.addEventListener(event,e=>{if(e.pointerType!=='touch')endPedal(e.pointerId,event!=='pointerup');});
function paintStick(){
 $('joystickZone').dataset.axisX=stick.axisX.toFixed(3);$('joystickZone').dataset.axisY=stick.axisY.toFixed(3);
}
stickZone.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||overlay!=='game'||movementLocked()||g.custody.active||!touch||e.button>0)return;
 if(stick.begin(e.pointerId,e.clientX,e.clientY,g.riding)){e.preventDefault();audio.init();stickZone.setPointerCapture(e.pointerId);paintStick();}
});
stickZone.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'&&stick.move(e.pointerId,e.clientX,e.clientY,g.riding)){e.preventDefault();stickZone.dataset.lastAxisX=stick.axisX.toFixed(3);stickZone.dataset.lastAxisY=stick.axisY.toFixed(3);stickZone.dataset.anchorX=stick.x;stickZone.dataset.anchorY=stick.y;paintStick();}
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])stickZone.addEventListener(event,e=>{if(e.pointerType!=='touch'&&stick.end(e.pointerId))paintStick();});
window.addEventListener('blur',()=>{finishSwitch();clearInputs();if(overlay==='game')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){finishSwitch();clearInputs();save();if(overlay==='game')pause();}});window.addEventListener('pagehide',()=>{clearInputs();save();});window.addEventListener('contextmenu',e=>{if(e.target.closest('#touchControls'))e.preventDefault();});
function bodyworkFeedback(e){
 const {level,glass,force,scrape}=e;
 if(force>.21)audio.effects?.play('crumple',{level:level*force});
 if(glass)audio.effects?.play('glassScatter',{level:level*Math.max(.35,force)});
 if(scrape)audio.effects?.play('metalSlide',{level:level*(.22+.78*scrape)});
}
function processEvents(){const events=g.events.splice(0);for(const e of events){if(e.type==='lockInput'){clearInputs();updateHUD();continue;}if(e.type==='workshopSound'){audio.effects?.play(e.kind,e.options);continue;}
 if(e.type==='bodywork'){bodyworkFeedback(e);continue;}
 patchUI.event(e);if(e.type==='derbyOut'){audio.effects?.play('explosion',{level:.55+.45*e.near});if(!reducedMotion.matches)shake=Math.max(shake,20*e.near);}if(e.type==='seatSplash')patchUI.items.push({...(e.open?OPEN_SPLASH:SEAT_SPLASH)});if(e.type==='seatAsk')askSeat();if(e.type==='headset'){setOverlay('soon');soonScreen.show();}if(e.type==='seatAsleep')fallAsleep();if(e.type==='a2Track')e.ready?a2Sound.track(e.name):a2Sound.startTrack(e.name);if(e.type==='a2Sound'){a2Sound.play(e.kind,{level:e.level??1,rate:e.rate??1});if(!reducedMotion.matches)shake=Math.max(shake,{kitchenPop:6,ventCrash:13,buckle:6,fallIn:4,powerDip:2,thud:5,gateClunk:4,gateStop:9,fireworks:16,landed:3,rampDown:4,bigClang:14,crunch:9,rampHit:12,leverPull:7,cellsSlide:4,starter:2,shutterDown:4,beastStart:4,floodlights:6}[e.kind]||0);}if(e.type==='quake'&&!reducedMotion.matches)shake=Math.max(shake,e.power);if(e.type==='switchingUnlocked')announceSwitching();if(e.type==='beastUnlocked')announceBeast();if(e.type==='breakoutReady')announceBreakout();if(e.type==='afterFinale'){announceAfter();if(photosDue(g))startPhotos();}if(e.type==='finaleCareful')announceCareful();if(e.type==='beastAwake')vehicleCaption.enter('rs3','Gertrude 2.0');if(e.type==='quake'&&!reducedMotion.matches)shake=Math.max(shake,e.power);if(e.type==='actTwoCredits'){clearInputs();setOverlay('act-two-credits');finaleUI.startCredits();a2Sound.startCredits();}if(e.type==='chipsImpact'){audio.effects?.play('chipsImpact');toast('Boxes of Chips Destroyed: 1/1');}if(e.type==='lunchFailed')addDialogue([['Charlie','','Time’s up! I can retry Grandma’s Sunday Lunch from my phone.']]);if(e.type==='oddJobComplete'){oddFeedback.show(e);playOddJobJingle(audio);}if(e.type==='encounterStart')clearInputs();if(['globble','revealJingle','raceLight'].includes(e.type))audio.effects?.play(e.type);if(e.type==='vehicleBump'&&!e.presented)audio.effects?.play('vehicleBump',{level:e.level*(.55+.45*e.severity)});if(e.type==='raceBump')audio.effects?.play('raceBump',{level:e.level*(.55+.45*e.severity)});if(e.type==='raceGo')audio.effects?.play('airhorn');if(e.type==='grandmaReveal'){shake=reducedMotion.matches?0:16;audio.effects?.play('grandmaReveal');}if(e.type==='vehicleExplosion'){clearInputs();shake=reducedMotion.matches?0:15;audio.effects?.play('explosion');}if(e.type==='repairStart'){clearInputs();audio.effects?.play('shutter');}if(e.type==='repairComplete')audio.pickup();if(e.type==='sportsScore'){audio.effects?.play(e.kind==='football'?'goalJingle':'basketJingle');if(e.kind==='football')audio.effects?.play('crowdCheer');if(e.clean)audio.effects?.play('swish');}if(e.type==='hoopRim')audio.beep(470,.07,.08);if(e.type==='containerChains')audio.effects?.play('chains');if(e.type==='containerPanel')audio.effects?.play('metalDrop');if(e.type==='dig')audio.effects?.play('dig');if(e.type==='frogSound'){audio.effects?.play('ribbit');canvas.dataset.frogSounds=String((Number(canvas.dataset.frogSounds)||0)+1);}if(e.type==='pandaBoost')audio.effects?.play('boost');if(e.type==='kartBackfire')audio.effects?.play('kartBackfire');if(e.type==='signProgress')toast(`${e.destroyed} of ${e.total} signs destroyed${e.complete?' · ALL DONE!':''}`);if(e.type==='wildlifeDiscovery'){addNews('Compendium');if(e.species.includes('nennie'))patchUI.items.push({id:'nennie',typeLabel:'NEW CREATURE DISCOVERED',name:LEGENDS.nennie.name,added:'ADDED TO YOUR COMPENDIUM',story:false,picture:animalPicture('nennie'),text:LEGENDS.nennie.text});else if(e.notify&&g.phone.tour)wildlifeNotices.push(...e.species);if(e.notify&&!g.phone.tour)startTour(ALL_SPECIES[e.species[0]].name);}if(e.type==='signImpact')audio.effects?.play('woodHit');if(e.type==='wheelieRecord'){toast('NEW WHEELIE RECORD · '+e.metres.toFixed(1)+' m · '+(e.bike==='motocross'?'MOTOCROSS':'BICYCLE'));audio.pickup();}if(e.type==='bikeEnter')vehicleCaption.enter('motocross',e.model);if(e.type==='cyclistBell'){audio.beep(1880,.1,.045,'sine');audio.beep(2510,.2,.028,'sine');}if(e.type==='bikeBell'){vehicleCaption.clear();audio.beep(1700,.12,.07,'sine');audio.beep(2300,.22,.035,'sine');}if(e.type==='horseSound'&&audio.ctx){playHorseSound(audio.ctx,audio.sfx);canvas.dataset.horseSounds=String((Number(canvas.dataset.horseSounds)||0)+1);}if(e.type==='piano'){audio.piano();pianoNotes.play();}if(e.type==='vehicleEnter')vehicleCaption.enter(e.vehicle,e.vehicle==='rs3'&&g.beast?.on?'Gertrude 2.0':null);if(e.type==='heelys')audio.effects?.play('heelysRoll',{level:e.indoor?.75:1});if(e.type==='nook'){g.speech.enqueue({speaker:'Charlie',text:e.line});}if(e.type==='extraDialog'){addDialogue(e.lines);}if(e.type==='discovery'){if(e.notify!==false&&!events.some(v=>v.type==='vehicleEnter')&&vehicleCaption.remaining<=0)toast('Noted on your phone · '+e.title);addNews('Progression');}if(e.type==='reward'){toast('Garage reward · '+e.name);$('journalButton').classList.add('has-news');}if(e.type==='lap'){toast((e.best?'New lap record · ':'Lap complete · ')+raceTime(e.seconds)+(e.medal!=='none'?' · '+e.medal.toUpperCase():''));audio.pickup();}if(e.type==='disco')audio.disco();if(e.type==='scene'){pianoNotes.step(0,{home:false});clearInputs();presentation.sceneChanged();const startView=g.circuit.active&&g.race.phase==='countdown'?cameraTarget(g,viewW,viewH):null;if(!e.preserveCamera){camera.x=startView?.x??g.actor.x;camera.y=startView?.y??g.actor.y;camera.zoom=startView?.zoom??1;}}if(e.type==='dialog')queueDialog(e.key,e.item);if(e.type==='ambient')g.speech.enqueue(e);if(e.type==='farmGateImpact'){shake=16;audio.effects?.play('woodHit');audio.effects?.play('metalDrop',{level:.7});}if(e.type==='controllerDrop')audio.effects?.play('metalDrop',{level:.13});if(e.type==='driftCheckpoint')playCheckpointNote(audio,e.count);if(e.type==='phoneAlert'){clearInputs();if(e.ring)audio.effects?.play('phoneText');}if(e.type==='phoneMessage'&&!phoneMessage.open&&!pendingPhone)pendingPhone=e;if(e.type==='missionPassed'){$('missionPassed').querySelector('strong').textContent='MISSION PASSED';missionFeedback.show(e);missionFeedbackClock=performance.now();audio.effects?.play('missionPassed');}if(e.type==='stingPrompt'){setOverlay('sting-prompt');stingUI.showPrompt(e);}
if(e.type==='stingReturnStarted')stingClock=performance.now();if(e.type==='stingCredits'){setOverlay('sting-credits');stingUI.startCredits({elapsed:e.elapsed});audio.syncPiano();}
if(e.type==='storyComplete'){$('missionPassed').querySelector('strong').textContent='STORY COMPLETE';missionFeedback.show({...e,title:'The Sting'});missionFeedbackClock=performance.now();audio.effects?.play('missionPassed');}
if(e.type==='missionFailed'){stingUI.hidePrompt();clearInputs();dialogQueue=[];dialog=null;$('missionFailureReason').textContent=e.reason;setOverlay('mission-failed');$('retryMission').focus();}if(e.type==='incidentStart'){
 clearInputs();dialogQueue=[];dialog=null;$('toast').classList.remove('show');$('banner').classList.remove('show');
 audio.effects?.play('incidentStart');
}if(e.type==='toast')toast(e.text);if(e.type==='banner')banner(e.small,e.big);if(e.type==='advance'){audio.pickup();updateHUD();}if(e.type==='pookieSound')audio.bunny();if(e.type==='pookieHop')audio.bunnyHop(e.entering);if(e.type==='pickup')audio.pickup();if(e.type==='door')audio.door(e);if(e.type==='footstep')audio.footstep(e);if(e.type==='crash'){const force=e.severity??.7;if(!reducedMotion.matches)shake=Math.max(shake,e.bicycle?4:2+force*10);if(!e.raceContact&&!e.vehicleContact)audio.crash(e.bicycle?.3:.45+.55*force);}if(e.type==='skid')audio.skid(e.bicycle?.45:1);if(e.type==='save')save();}pumpNarrative();}
// What the journal, sound and pause screens used to do, asked for by the phone.
// Kept with the phone in the save, so a badge survives closing the game.
function addNews(app){const news=g.phone.news??={};news[app]=(news[app]||0)+1;}
// A name on the map sets the way there; the same name again takes it off.
function pinPlace(id,say){
 const pin=g.adventure.pin,place=mapPlace(id);
 if(!canPin(g)){say('Finish your current objective first.');return;}
 if(pin&&(pin.place===id||id==='here')){g.adventure.pin=null;say('');return;}
 if(!place)return;
 if(alreadyThere(g,place)){say('You’re already there.');return;}
 g.adventure.pin=pinFor(place);say('');
}
// On foot the car comes to him; behind the wheel it goes back on the road.
const fob=()=>{const view=visibleArea(camera,viewW,viewH,-30);return {play:playEffect,onScreen:car=>inArea(view,car)};};
function bringBack(){return !g.riding&&canSummon(g,g.rideId)?summon(g,g.rideId,fob()):g.riding||g.story.active||g.circuit.active||g.interior||g.impounded?g.recover():g.emit('toast',{text:'That one is out of action for now.'});}
const phoneErrands={
 recover:()=>bringBack(),
 'restart-track':()=>g.restartCircuit(),
 'leave-track':()=>g.leaveCircuit(),
 'lunch-retry':()=>{if(!startLunch(g))g.emit('toast',{text:'Return to Grandma’s kitchen and press Text to retry.'});}
};
function phoneObjective(){
 const o=g.navigationObjective;if(g.circuit.active)return {tag:'Whilton Mill',title:'Six sectors. Tarmac only.'};
 return o?.title&&(!g.free||o.extra||o.story||g.impounded)?{tag:o.extra?'On your route':o.missionTitle||'Current objective',title:o.title}:{tag:'Free roam',title:'The town is yours. Take a lap.'};
}
$('restartLap').onclick=()=>{if(['game','pause'].includes(overlay)){g.restartCircuit();setOverlay('game');processEvents();updateHUD();}};
$('leaveTrack').onclick=()=>{if(['game','pause'].includes(overlay)){g.leaveCircuit();setOverlay('game');processEvents();updateHUD();}};
function paintExpansionHUD(){
 const racing=g.circuit.active,s=g.circuit,o=g.navigationObjective,penalty=g.race.penaltyDisplay;$('racePenaltyMessage').hidden=!racing||overlay!=='game'||!penalty.active;$('racePenaltyMessage').textContent=penalty.text;$('racePenaltyMessage').style.opacity=penalty.visible?'1':'0';document.body.classList.toggle('racing',racing);$('racePanel').hidden=!racing;$('raceTools').hidden=!racing||overlay!=='game';const feedback=raceFeedback.frame({now:performance.now(),trackLimit:s.limitNotice>0,playing:racing&&overlay==='game'});$('raceFeedback').hidden=!feedback;if(feedback){$('raceFeedback').textContent=feedback.text;$('raceFeedback').dataset.kind=feedback.kind;}
 if(racing){
  const best=g.adventure.data.records[g.circuit.vehicle];$('lapClock').textContent=s.running?raceTime(s.elapsed):'READY';$('lapBest').textContent=raceTime(best?.seconds);const club=clubRecord(g.adventure.data.records);$('clubBest').textContent='CLUB '+raceTime(club.seconds)+' · '+club.holder.toUpperCase();$('lapSector').textContent=s.running?'S'+(s.nextGate||6)+'/6':'';$('lapClock').style.color=s.valid?'#ffe6ec':'#ffa3ba';$('lapHint').textContent=!s.valid?s.message:s.running?'Follow the mint sector gates. R restarts.':'Drive clockwise across the chequered line.';patchUI.paintRace();
 }else if(o?.extra){$('missionNumber').textContent='OPTIONAL / '+o.tag.toUpperCase();$('missionStep').textContent=g.adventure.job?`${g.adventure.job.step+1} / ${JOBS[g.adventure.job.id].targets.length} · ${formatTime(g.adventure.job.elapsed)}`:g.adventure.challenge?.running?(g.adventure.challenge.id==='lakes'?g.adventure.challenge.elapsed.toFixed(1)+'s':Math.floor(g.adventure.challenge.score)+' pts'):'';$('objectiveTitle').textContent=o.title;$('objectiveHint').textContent=o.hint;$('missionProgress').style.width=Math.min(100,Math.max(0,o.progress*100))+'%';}
}
function paintVehicleNotices(dt){
 const visible=started&&overlay==='game'&&g.riding&&!g.arrested;const caption=vehicleCaption.step(dt,visible);document.body.classList.toggle('vehicle-notice',caption);$('vehicleReveal').hidden=!caption;if(caption){$('vehicleRevealName').textContent=vehicleCaption.model;$('vehicleReveal').style.opacity=Math.min(1,vehicleCaption.remaining/.35);}
 const limit=visible&&g.circuit.active&&g.circuit.limitNotice>0;$('trackLimitCue').hidden=true;Object.assign(canvas.dataset,{vehicleCaption:caption?vehicleCaption.model:'',trackLimitNotice:String(limit),lapInvalidReason:g.circuit.invalidReason||''});
}
function drawSkidTracks(area){
 for(const s of g.skids){
  if(area&&(Math.max(s.x1,s.x2)<area.left||Math.min(s.x1,s.x2)>area.right||
            Math.max(s.y1,s.y2)<area.top||Math.min(s.y1,s.y2)>area.bottom))continue;
  const rear=s.rearOffset??25;ctx.lineWidth=s.single?2:3.2;ctx.beginPath();for(const side of s.single?[0]:[-1,1]){ctx.moveTo(s.x1-Math.cos(s.a1)*rear-Math.sin(s.a1)*s.halfTrack*side,s.y1-Math.sin(s.a1)*rear+Math.cos(s.a1)*s.halfTrack*side);ctx.lineTo(s.x2-Math.cos(s.a2)*rear-Math.sin(s.a2)*s.halfTrack*side,s.y2-Math.sin(s.a2)*rear+Math.cos(s.a2)*s.halfTrack*side);}ctx.stroke();}ctx.lineWidth=1;
}
function drawParticles(area){
 for(const p of g.collisionFX.bits)if(inArea(area,p,95))drawFragment(ctx,p);
 for(const p of g.particles){
  if(area&&!inArea(area,p,(p.size||0)*1.5))continue;
  if(p.kind==='smoke'||p.kind==='dust'){const r=p.size*1.35;ctx.globalAlpha=(p.opacity??.48)*Math.pow(p.life/p.duration,.8);ctx.drawImage(p.source==='kart-backfire'||p.source==='beast-backfire'?blackSmokeTexture:p.kind==='dust'&&!(winter&&cover.depth>.4)?dustTexture:p.surface&&p.surface!=='road'?driftDustTexture:smokeTexture,p.x-r,p.y-r,r*2,r*2);}
  else if(p.kind==='grass'){ctx.save();ctx.translate(p.x,p.y-Math.sin((1-p.life/p.duration)*Math.PI)*7);ctx.rotate(p.angle);ctx.globalAlpha=p.opacity*p.life/p.duration;ctx.strokeStyle='#476f51';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-4,4);ctx.lineTo(0,-6);ctx.lineTo(3,3);ctx.stroke();ctx.strokeStyle='#a4c079';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(6,-5);ctx.stroke();ctx.restore();}
  else if(p.source==='contact'){
   ctx.globalAlpha=Math.min(1,p.life*6);ctx.strokeStyle=p.life>.26?'#fff4cf':'#ffb349';ctx.lineWidth=2.1;
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.041,p.y-p.vy*.041);ctx.stroke();
  }
  else{ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=p.kind==='spark'?'#ffd88d':C.gold;ctx.fillRect(p.x,p.y,4,4);}
 }ctx.globalAlpha=1;
}
function renderCircuit(dt){
 if(!circuitCanvas)circuitCanvas=circuitBackground();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=tone('#92bd68');ctx.fillRect(0,0,viewW,viewH);
 if(g.incident&&!g.incident.arrival)recovery.focus(g,camera,reducedMotion.matches);else {const target=cameraTarget(g,viewW,viewH);camera.zoom+=(target.zoom-camera.zoom)*Math.min(1,dt*3);
 camera.x+=(target.x-camera.x)*Math.min(1,dt*5);camera.y+=(target.y-camera.y)*Math.min(1,dt*5);camera.x=clamp(camera.x,0,CIRCUIT.width);camera.y=clamp(camera.y,0,CIRCUIT.height);}
 ctx.save();ctx.translate(viewW/2,viewH/2);ctx.scale(camera.zoom,camera.zoom);ctx.translate(-camera.x,-camera.y);ctx.drawImage(circuitCanvas,0,0);drawRaceFixtures(ctx,g.race);
 const area=visibleArea(camera,viewW,viewH,130);
 if(winter)drawSnow(ctx,g,camera,viewW,viewH,[...g.circuitVehicles,...g.circuitBikes,...(g.race.active?g.race.opponents:[])]);else drawWetGround(ctx,g,area,reducedMotion.matches);
 beginLighting(ctx,g,g.time,area,input.brake,reducedMotion.matches);
 ctx.strokeStyle='#242b405e';ctx.lineWidth=3.2;ctx.lineCap='round';drawSkidTracks(area);
 drawOptionalWorld(ctx,g,renderTime,person);drawLivingActors(ctx,g,renderTime,person);drawFinishMarshal(ctx,g.race,renderTime,person);const replay=drawCircuitDetails(ctx,g,renderTime);if(replay){ctx.save();ctx.globalAlpha=.29;if(['bicycle','motocross'].includes(g.circuit.vehicle))drawBicycle(ctx,{...replay,type:g.circuit.vehicle==='motocross'?'moto':'bike'},true);else carSprite(ctx,{...replay,type:g.circuit.vehicle,livery:'ghost',plate:'W90TJB'},g.circuit.vehicle==='rs3');ctx.restore();}
 if(winter)drawPowder(ctx,g,area,[...g.circuitVehicles,...g.circuitBikes,...(g.race.active?g.race.opponents:[])],reducedMotion.matches);else if(g.clock.light.wet)spray(ctx,g,area,[...g.circuitVehicles,...g.circuitBikes]);
 for(const car of g.circuitVehicles)terrainCarSprite(ctx,car,car.type==='rs3');for(const b of g.circuitBikes){ctx.save();const ridden=g.onBike&&b===g.bike;if(ridden)ctx.globalAlpha*=ghostOpacity(g.ghostTime);const pose=visualBike(b);if(g.repair&&ridden)repairPose(pose,g.repair,reducedMotion.matches);if(b.type==='moto')g.collisionFX.smoke(b,pose,ridden);drawBicycle(ctx,pose,ridden,g.pookie.following);ctx.night?.vehicle(ctx,pose,b);ctx.restore();}if(g.pookie.following&&!g.access.sequence){if(!g.riding)rabbitSprite(ctx,g.pookie);}drawGloboEncounter(ctx,g,renderTime);if(g.access.sequence)drawBoarding(ctx);else if(!g.riding)person(ctx,g.story.trail.phase==='vault'?{...g.player,y:g.player.y-Math.sin(Math.PI*Math.min(1,g.story.trail.state.elapsed/1.25))*28}:g.player,'#73d3d3',1.1);drawParticles(area);drawFarmCrops(ctx,g,renderTime,camera,viewW,viewH);drawVehicleExplosion(ctx,g.destroyed);(winter?drawFlurry:drawRain)(ctx,g,area,reducedMotion.matches);drawCircuitRecordBoard(ctx,g);drawKartCanopy(ctx,g.inCar&&g.activeVehicle==='kart'&&dist(g.car,{x:2345,y:282})<170);finishLighting(ctx,g);ctx.restore();
 drawMiniMap();
}

function formatTime(v){return Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');}
function district(p){return districtName(p);}
// A long name on a narrow phone is set smaller, then over two lines. Never cut short.
function paintDistrict(name){
 const el=$('districtName'),key=name+innerWidth;if(el.dataset.fit===key||!el.offsetWidth){if(el.textContent!==name)el.textContent=name;return;}
 el.textContent=name;el.style.cssText='';const need=el.scrollWidth/el.clientWidth;
 if(need>1.02){const size=parseFloat(getComputedStyle(el).fontSize)/need;el.style.fontSize=Math.max(12.5,Math.floor(size*10)/10-.3)+'px';el.style.letterSpacing='0';if(el.scrollWidth>el.clientWidth)el.style.cssText+='white-space:normal;line-height:1.1';}
 el.dataset.fit=key;
}
function updateHUD(){
 paintPodHud($('hud'),g,started&&overlay==='game');
 const phoneButton=$('handsetButton');
 
 const news=Object.values(g.phone.news||{}).reduce((a,b)=>a+b,0);$('phoneNews').hidden=!news;$('phoneNews').textContent=news||'';

 paintClock();
 const trail=g.story.trail,tail=overlay==='game'&&g.story.third&&trail.phase==='tail'&&trail.state.elapsed>=3,meter=$('tailingMeter');meter.hidden=!tail;
 if(tail){const visibleRect=id=>{const el=$(id);if(!el||el.hidden)return null;const r=el.getBoundingClientRect(),style=getComputedStyle(el);return r.width&&r.height&&style.visibility!=='hidden'&&style.display!=='none'&&Number(style.opacity)>.01?r:null;},map=visibleRect('mapDock'),obstacles=['mapDock','objectiveCard','currentObjective','carInfo','drivingPad','touchAction','boostButton','drsButton','wheelieButton','floatingJoystick','toast','banner','vehicleReveal'].map(visibleRect).filter(Boolean).concat(document.querySelector('.topbar').getBoundingClientRect());const spot=map&&tailingSpot(viewW,viewH,map,obstacles);meter.hidden=!spot;if(spot){Object.assign(meter.style,{left:spot.left+'px',top:spot.top+'px',width:spot.width+'px',height:spot.height+'px'});meter.querySelector('i').style.width=trail.state.suspicion*100+'%';meter.querySelector('strong').textContent=trail.state.lost>0?'LOSING IT · '+Math.ceil(8-trail.state.lost)+'s':trail.state.suspicion>.65?'TOO CLOSE':'SUSPICION';meter.setAttribute('aria-label','Suspicion '+Math.round(trail.state.suspicion*100)+' percent');}}

 const opening=['opening','opening-dialog','opening-rise'].includes(g.story.phase),o=g.navigationObjective||(opening?{story:true,mission:1,title:'The Ball',hint:''}:null),p=g.mapActor,name=g.circuit.active?'WHILTON MILL':g.interior?INTERIORS[g.interior].name.toUpperCase():district(p);
 Object.assign(canvas.dataset,{mission5Phase:g.story.sting.phase,radioStage:g.story.sting.state.radioStage,storyComplete:String(g.story.sting.complete),stingRemaining:String(g.story.sting.state.remaining),stingBossHP:String(g.story.sting.boss.hp),stingRepaired:String(g.story.sting.state.repaired),mission4Phase:g.story.audi.phase,laptopLocation:g.story.audi.state.laptopLocation,brothersLocation:g.story.audi.state.brothersLocation,helicopter:String(!!g.story.audi.state.heli),mission4Pursuit:String(g.story.audi.state.pursuitElapsed),racePhase:g.race.phase,raceMarshal:String(g.race.marshalVisible),racePlayerTime:String(g.race.playerTime),raceCameraBlend:String(g.race.startCameraBlend),mission3Phase:trail.phase,guardCount:String(trail.chasers.length),playerMoving:String(g.playerMoving),crateUnlocked:String(trail.state.crateUnlocked),gatesBroken:String(trail.state.gatesBroken),suspicion:String(trail.state.suspicion),custodyPhase:g.custody.phase,custodyDoor:String(g.custody.open),homeCoke:String(g.homeCoke),capture:String(trail.state.bust),captureGrace:String(trail.state.grace),trackLift:g.track.lift.toFixed(3),trackRaised:String(g.track.raised),ambientSpeechCount:String(g.speech.voices(g).length),storyPhase:g.story.phase,mission2Phase:g.story.followup.phase,controllerDropped:String(g.story.state.controllerDropped),transporterLocation:g.story.transporter?(g.story.transporter.loaded?'industrial':'repair'):'',phoneRings:String(audio.effects?.counts.phoneText||0),phoneSends:String(audio.effects?.counts.phoneSend||0),phoneStage:phoneMessage.state?.stage||'',phoneOpen:String(phoneMessage.open),ambientText:g.speech.active?.text||'',ambientRemaining:String(g.speech.active?.remaining||0),storyElapsed:g.story.state.elapsed.toFixed(3),respect:String(g.adventure.data.respect||0),hasBall:String(g.story.hasBall),interior:g.interior||'',worldWidth:String(W),worldHeight:String(H),cachedTiles:String(boroughPainter.tiles.size),wildlife:g.wildlife.animals.length,pianoPlays:String(audio.pianoCount||0),circuit:String(g.circuit.active),lapSeconds:g.circuit.elapsed.toFixed(3),lapValid:String(g.circuit.valid),sector:String(g.circuit.nextGate),journalEntries:String(g.adventure.data.discoveries.length),optionalJob:g.adventure.job?.id||'',challenge:g.adventure.challenge?.id||'',stage:String(g.stage),x:g.actor.x.toFixed(1),y:g.actor.y.toFixed(1),angle:g.actor.a.toFixed(3),speed:g.car.speed.toFixed(1),inCar:String(g.inCar),onBike:String(g.onBike),bikeX:g.bike.x.toFixed(1),bikeY:g.bike.y.toFixed(1),bikeSpeed:g.bike.speed.toFixed(1),carX:g.car.x.toFixed(1),carY:g.car.y.toFixed(1),overlay,vehicle:g.activeVehicle,insideShop:String(g.insideShop),subs:String(g.subsCollected),arrested:String(g.arrested),impounded:g.impounded||'',arrests:String(g.arrests),hasDandelions:String(g.hasDandelions),flowersPicked:String(g.dandelionsPicked),pookieFollowing:String(g.pookie.following),pookieX:g.pookie.x.toFixed(1),pookieY:g.pookie.y.toFixed(1),pookieInCar:String(g.pookie.inVehicle),pookieInside:String(g.pookie.insideShop),reverseActive:String(g.braking.reverse),brakeHeld:String(g.braking.held),ghostSeconds:g.ghostTime.toFixed(3),ghostAlpha:ghostOpacity(g.ghostTime).toFixed(3),launchSmoke:String(g.particles.filter(p=>p.source==='launch').length),launch:g.assist.launch,launchSeconds:g.assist.elapsed.toFixed(2),launchMultiplier:String(g.assist.multiplier),drs:g.assist.drs,topMPH:String(Math.round(g.topSpeed*MPH_PER_UNIT))});
 paintDistrict(name);
 $('wanted').hidden=!g.wanted&&!g.story.getaway;
 $('wanted').textContent=g.story.getaway?'PURSUIT':'★'.repeat(g.wanted)+'☆'.repeat(3-g.wanted);$('wanted').classList.toggle('criminal',g.story.getaway);$('wanted').setAttribute('aria-label',g.story.getaway?'Criminal pursuit':'Wanted level');$('wanted').style.color=g.story.getaway?'#ff819d':g.seen?'#ff94ae':'#d6e6f4';
 paintObjectiveContent();
 $('speed').textContent=g.riding?Math.round(g.speedMPH):'';$('speedUnit').textContent=g.riding?'MPH':'ON FOOT';
 $('vehicleName').textContent=g.onBike?g.bike.name.toUpperCase():g.inCar?(g.activeVehicle==='rs3'?g.beast?.on?'GERTRUDE 2.0':'GERTRUDE · AUDI RS3':(VEHICLES[g.activeVehicle].displayName||VEHICLES[g.activeVehicle].model).toUpperCase()):g.family.name.toUpperCase()+' WARD';
 const hp=g.onBike?(g.bike.hp??100):g.car.hp,health=vehicleHealthStyle(hp);$('conditionBar').style.width=hp+'%';$('conditionBar').style.background=health.color;$('conditionBar').classList.toggle('condition-critical',health.state==='critical');$('conditionBar').dataset.health=health.state;$('conditionBar').parentElement.setAttribute('aria-valuenow',String(hp));
 $('conditionLabel').textContent='';$('conditionLabel').hidden=true;document.body.classList.toggle('cycling',g.onBike);document.body.classList.toggle('motorcycling',g.onBike&&g.activeBike==='motocross');
 const label=g.actionLabel();$('touchAction').hidden=!label;$('actionPrompt').hidden=!label||touch||g.onBike;$('actionText').textContent=label;
 const verb=actionVerb(label,{onBike:g.onBike,inCar:g.inCar,nearVehicle:!!g.nearestVehicle()});$('touchAction').innerHTML=(verb.length>6?`<span class="long-verb">${verb}</span>`:verb)+'<br><small>ACTION</small>';
 g.touching=matchMedia('(pointer:coarse)').matches;$('drivingPad').hidden=!g.riding||!!g.repair||!!g.destroyed;$('touchHandbrake').style.visibility=g.inCar&&g.car?.model==='forklift'?'hidden':'';document.body.classList.toggle('driving',g.riding);if($('touchGas').dataset.bicycle!==(g.onBike?g.activeBike:'car')){$('touchGas').dataset.bicycle=g.onBike?g.activeBike:'car';$('touchGas').innerHTML=(g.onBike&&g.activeBike==='bicycle'?'PEDAL':'GAS');$('touchHandbrake').innerHTML='DRIFT';}
 paintAssist();paintExpansionHUD();patchUI.tick();
 const way=waypoint(g);$('distance').style.color=way?'#8de7d8':'';$('distance').textContent=way&&!g.interior?Math.round(dist(p,way)*.24)+' m':g.circuit.active||o?.bare?'':o&&!o.hideWaypoint&&(!g.free||g.impounded||o?.extra||o?.story)&&!g.interior?Math.round(dist(p,o)*.24)+' m':'';
 $('brakeCaption').textContent=g.onBike?'STOP':g.assist.staging?'HOLD FOR GO':g.braking.held&&!g.braking.reverse&&Math.abs(g.car.speed)<=.1?'LIFT · PRESS':'REVERSE';
 $('stickLabel').textContent=g.riding?'STEER':'MOVE';$('floatingJoystick').classList.toggle('steering',g.riding);syncObjectiveNotice();
}
// Audio is synthesised locally: there are no music downloads or autoplay requests.
const soundSettings=new SoundSettings();
// The first animal anybody finds, in either act: a splash, an arrow to the
// phone, and the one app to open. Then never again.
const phoneGuide=()=>patchUI.items.length?'':g.phone.tour==='phone'?'Compendium':g.phone.photoTour==='phone'?'Photos':'';
function touring(){return !!phoneGuide()&&!g.wanted&&!g.pursuitActive&&!g.riding&&allowHandset();}
function startTour(name){g.phone.tour='phone';patchUI.items.push({id:'wildlife-tour',typeLabel:'COMPENDIUM',name:'Wildlife discovered!',added:name.toUpperCase()+' · ADDED TO YOUR COMPENDIUM',story:false,picture:'<div class="tour-icon">'+appIcon('Compendium')+'</div>',text:'Your discovery has been added to the Compendium app on your phone. Explore the world and discover more wildlife to complete your collection.'});}
// Photos opens the same way once Act 2 is over: its own splash, then the arrow.
function startPhotos(){g.phone.photoTour='phone';patchUI.items.push({id:'photos-tour',typeLabel:'MEMORIES',name:'Photos app unlocked',added:'0/'+MEMORIES.length+' MEMORIES RECREATED',story:false,picture:'<div class="tour-icon">'+appIcon('Photos')+'</div>',text:'Relive your adventures, one photo at a time. Every blank space has a clue. Find the spot and take the photo.'});}
const photoOffer=new PhotoOffer();
function stepPhotos(dt){
 if(started&&photosDue(g)&&!g.story.two.quest&&!g.riding&&!g.wanted&&!g.pursuitActive&&allowHandset())startPhotos();
 const was=photoOffer.offer,free=allowHandset()&&!touring()&&!patchUI.items.length,now=photoOffer.step(dt,g,free),el=$('photoPrompt');
 if(now&&now!==was){new Image().src=now.src;audio.effects?.play('phoneSend');}
 if(el.hidden!==!now)el.hidden=!now;
}
function takePhoto(){
 if($('photoPrompt').hidden||overlay!=='game')return;audio.init();const m=photoOffer.take(g);$('photoPrompt').hidden=true;if(!m)return;
 audio.effects?.play('cameraShutter');$('photoFlash').animate([{opacity:reducedMotion.matches?.35:.94},{opacity:0}],{duration:210});
 addNews('Photos');save();updateHUD();canvas.focus({preventScroll:true});
 const added=$('memoryAdded');added.hidden=false;added.getAnimations().forEach(a=>a.cancel());added.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:2600,delay:160,fill:'backwards'}).onfinish=()=>{added.hidden=true;};
}
$('photoPrompt').onclick=takePhoto;
function paintTour(){
 const on=touring(),button=$('handsetButton'),arrow=$('tourArrow');if(button.hasAttribute('data-guide')!==on)button.toggleAttribute('data-guide',on);if(arrow.hasAttribute('hidden')===on)arrow.toggleAttribute('hidden',!on);document.body.toggleAttribute('data-tour',on);if(!on)return;
 const b=button.getBoundingClientRect(),r=arrow.getBoundingClientRect(),x=r.width/2,y=r.height/2,dx=b.left+b.width/2-r.left-x,dy=b.top+b.height/2-r.top-y,length=Math.max(55,Math.hypot(dx,dy)-Math.hypot(b.width,b.height)/2-10);
 const group=arrow.lastElementChild,[shaft,glint]=group.firstElementChild.children,size=Math.min(1,length/110),L=length/size,h=L-34,bend=Math.min(20,L*.083);
 group.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+') scale('+size+')');
 shaft.setAttribute('d',`M2 -3 Q${h*.45} ${bend-3} ${h} -8 L${h-5} -18 Q${h-6} -23 ${h} -21 Q${L-9} -15 ${L} -5 Q${L+4} -2 ${L} 2 L${h+3} 23 Q${h-2} 26 ${h-1} 20 L${h+1} 8 Q${h*.43} ${bend+11} 1 4 Q-4 1 2 -3Z`);
 glint.setAttribute('d',`M${h*.22} ${bend*.37+1} Q${h*.65} ${bend*.62+1} ${h+4} -5 L${h} -16 Q${L-12} -11 ${L-6} -5`);
}
function allowHandset(){
 return started&&overlay==='game'&&!pendingPhone&&!phoneMessage.open&&!dialog&&!dialogQueue.length&&!g.access.sequence&&
  !g.incidentLocked&&!g.garageIntro.active&&!g.custody.active&&!g.globo.active&&!g.treasure.revealing&&!g.repair&&
  !g.story.controlLocked&&!g.story.two?.grandma&&!g.story.followup.waiting&&!g.story.followup.alerting&&!g.story.sting.alerting&&
  !lunchAlerting(g)&&!['pending','phone'].includes(g.adventure.data.completionCelebration?.phase)&&!g.race.driving&&!g.living.sports.current&&!missionFeedback.remaining&&!oddFeedback.remaining;
}
const handset=new Handset($('phoneScreen').querySelector('.message-phone'),{
 game:()=>g,settings:soundSettings,picture:(canvas,id)=>garagePicture(canvas,id,null,null,-.17),map:drawPhoneMap,pin:pinPlace,now:phoneObjective,
 news:()=>g.phone.news||{},seen(app){if(g.phone.news?.[app]){delete g.phone.news[app];save();}},touching:()=>touch,touch(on){touchChosen=true;setTouch(on);},save,guide:phoneGuide,
 guided(app){if(app==='Photos'){if(g.phone.photoTour!=='done'){g.phone.photoTour='done';save();}return;}if(g.phone[app]&&!(app==='Compendium'&&g.phone.tour==='phone'))return;g.phone[app]=true;if(app==='Compendium'&&g.phone.tour==='phone')g.phone.tour='done';save();},
 sound:kind=>audio.effects?.play(kind),busy:()=>!!phoneMessage.motion,
 football(){audio.init();const all=['charlie','lewis','isaac'],me=all.includes(g.family?.active)?g.family.active:'charlie';return {sound:kind=>audio.effects?.play(kind),touch:()=>touch,mixer:()=>audio,names:[me,...all.filter(n=>n!==me)].map(n=>n[0].toUpperCase()+n.slice(1))};},
 animate:(closing,finish)=>phoneMessage.transition(closing,finish),
 close(destination){
  if(destination==='title'){setOverlay('title');return;}
  setOverlay('game');canvas.focus({preventScroll:true});
  phoneErrands[destination]?.();
  if(destination.startsWith('locate/'))locate(g,destination.slice(7),fob());if(destination.startsWith('summon/'))summon(g,destination.slice(7),fob());
  processEvents();updateHUD();
 }
});
// One button for everything. When the phone has to stay in Charlie's pocket (a
// race, a cutscene), it pauses the game instead.
function openHandset(app,solo=false){
 if(!allowHandset()){if(overlay==='game')pause();return;}
 audio.init();save();setOverlay('phone');phoneClock=performance.now();$('phoneScreen').focus({preventScroll:true});handset.open(typeof app==='string'?app:'Home',solo===true);
}
$('handsetButton').onclick=openHandset;
const audio={theme:null,ctx:null,master:null,muted:false,pause:true,beat:0,engine:null,engineGain:null,engineFilter:null,siren:null,tone:new EngineTone(),cues:new ExhaustCues(),effects:null,overrun:null,skylineCues:new SkylineCues(),
 init(){if(!this.ctx)this.build(true);audioRecovery.gesture();},
 build(sting=true){
  const pianoPosition=this.pianoTheme?.position??g.story.sting.state.pianoPosition;this.pianoTheme?.destroy();this.theme?.destroy();this.theme=null;this.themeVolume=-1;this.aldiTransform?.destroy();const old=this.ctx;this.shower=null;this.ctx=null;this.master?.disconnect();
  if(old&&old.state!=='closed')try{Promise.resolve(old.close()).catch(()=>{});}catch{}
  try{
   this.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.24;this.master.connect(this.ctx.destination);
   const buses=soundSettings.connect(this.ctx,this.master);this.music=buses.music;this.sfx=buses.sfx;
   const counts=this.effects?.counts;this.themeGate=this.ctx.createGain();this.themeGate.connect(this.music);this.theme=createGameMusic({audioContext:this.ctx,destination:this.themeGate,volume:0});this.themeVolume=-1;this.pianoTheme=new PianoThemePlayer(this.ctx,this.music);this.pianoTheme.offset=pianoPosition||0;const prepared=this.pianoTheme;setTimeout(()=>{if(this.pianoTheme===prepared)prepared.prepare();},40);this.effects=new GameEffects(this.ctx,this.sfx);this.doors={};const door=k=>(this.doors[k]=new VoiceDoor(this.ctx,this.sfx)).bus;if(counts)Object.assign(this.effects.counts,counts);this.overrun=createOverrunVoice(this.ctx,door('overrun'));this.boostVoice=createBoostVoice(this.ctx,door('boostVoice'));this.skyline=createSkylineVoice(this.ctx,door('skyline'));this.bicycle=createBicycleVoice(this.ctx,door('bicycle'));this.motocross=createMotocrossVoice(this.ctx,door('motocross'));this.lorry=createLorryVoice(this.ctx,door('lorry'));this.kart=createKartVoice(this.ctx,door('kart'));this.clio=createClioVoice(this.ctx,door('clio'));this.aldiTransform=createAldiTransformVoice(this.ctx,this.sfx);this.helicopter=createHelicopterVoice(this.ctx,door('helicopter'));
   this.engine=this.ctx.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=g.activeVehicle==='f1'?85:35;this.engineGain=this.ctx.createGain();this.engineGain.gain.value=0;
   const filter=this.engineFilter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;this.engine.connect(filter);filter.connect(this.engineGain);this.engineGain.connect(door('engine'));this.engine.start();
   this.siren=createPoliceSirenVoice(this.ctx,door('siren'));
   const water=this.ctx.createBufferSource(),waterBuffer=this.ctx.createBuffer(1,this.ctx.sampleRate*2,this.ctx.sampleRate),samples=waterBuffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.18;water.buffer=waterBuffer;water.loop=true;const waterFilter=this.ctx.createBiquadFilter();waterFilter.type='lowpass';waterFilter.frequency.value=420;this.waterGain=this.ctx.createGain();this.waterGain.gain.value=0;water.connect(waterFilter);waterFilter.connect(this.waterGain);this.waterGain.connect(door('water'));water.start();
   return this.ctx;
  }catch{this.ctx=null;return null;}
 },
 beep(freq=440,len=.1,vol=.12,type='sine'){if(!this.ctx)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),v=this.ctx.createGain();o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v);v.connect(this.sfx);o.start(t);o.stop(t+len+.02);tidy(o,v);},
 piano(){if(!this.ctx)return;this.pianoCount=(this.pianoCount||0)+1;const now=this.ctx.currentTime;for(const [i,f] of [261.63,329.63,392,440,392,329.63,293.66,261.63].entries()){const at=now+i*.16,o=this.ctx.createOscillator(),v=this.ctx.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.001,at);v.gain.linearRampToValueAtTime(.17,at+.008);v.gain.exponentialRampToValueAtTime(.001,at+.55);o.connect(v);v.connect(this.music);o.start(at);o.stop(at+.6);o.onended=()=>{o.disconnect();v.disconnect();};}},
 // A little spring up on to the seat, or down on to the ground.
 bunnyHop(up){if(!this.ctx)return;const notes=up?[620,930]:[930,620];this.beep(notes[0],.06,.075,'sine');setTimeout(()=>this.beep(notes[1],.075,.085,'sine'),75);setTimeout(()=>this.noise(.06,.06,up?700:480),up?150:190);},
 bunny(){this.beep(850,.06,.07,'sine');if(this.ctx){setTimeout(()=>this.beep(1100,.045,.05),90);setTimeout(()=>this.noise(.07,.025,850),160);}},
 pickup(){this.beep(523,.12,.15);if(this.ctx)setTimeout(()=>this.beep(784,.15,.12),90);},jingle(){this.beep(392,.18,.12);if(this.ctx){setTimeout(()=>this.beep(523,.18,.12),130);setTimeout(()=>this.beep(659,.3,.12),260);}},
 noise(len=.12,volume=.1,low=1000){if(!this.ctx)return;const buf=this.ctx.createBuffer(1,this.ctx.sampleRate*len,this.ctx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);const src=this.ctx.createBufferSource(),v=this.ctx.createGain(),f=this.ctx.createBiquadFilter();src.buffer=buf;v.gain.value=volume;f.type='lowpass';f.frequency.value=low;src.connect(f);f.connect(v);v.connect(this.sfx);src.start();tidy(src,f,v);},crash(level=1){this.noise(.24,.8*level,1800);this.beep(75,.2,.3*level,'triangle');},skid(level=1){this.noise(.07,.08*level,2200);},horn(){this.beep(220,.35,.2,'square');},
 flutter(){this.effects?.play('whoosh');},
 exhaustPop(){this.effects?.play('pop');},
 door(e){this.effects?.play('door',{level:e.kind==='shop'?.6:e.entering?.85:1});},
 footstep(e){this.effects?.play('footstep',{surface:winter&&e.surface!=='indoor'&&cover.depth>.3?'snow':e.surface,level:e.sprint?1.08:1});},
 // Dynamic theme (irthlingborough-theme.js): one song, three moods on one clock.
 // Intense: police wanted level, gang chases (story.chasing covers the mission 1 car chase
 // and the mission 3 farm pursuers), the Audi police phases and the final boss takedown.
 // Subdued: lakes, indoors, dialogue, pause. Standard: everything else.
 disco(){if(this.ctx)this.discoUntil=this.ctx.currentTime+12;},
 updateTheme({dt,quiet,piano,menu,talking,calm}){
  const th=this.theme;if(!th)return;const t=this.ctx.currentTime,disco=t<(this.discoUntil||0),inPlay=['game','dialog'].includes(overlay);
  const boss=started&&g.story.fifth&&g.story.sting.phase==='takedown';
  const chase=started&&inPlay&&!g.destroyed&&(g.wanted>0||!!g.story.chasing||!!g.story.audi?.policeActive||!!g.story.two?.quest?.chase||boss);
  this.intenseHold=chase?3:Math.max(0,(this.intenseHold||0)-dt);
  const intense=inPlay&&this.intenseHold>0;
  const mood=intense?'intense':!disco&&(talking||overlay==='pause'||overlay==='game'&&(g.interior||calm))?'subdued':'normal';
  // Matched by ear-weighted loudness to Steinfurt Stories at its own default
  // (2.4 = menu): on foot, driving, indoors and in a pursuit are each as loud
  // here as they are there. The music slider scales all of it.
  let level=quiet||piano?0:intense?(talking?.9:1.42):g.treasure.revealing?.035:menu?2.4:talking||g.interior&&overlay==='game'||calm||overlay!=='game'?.85:g.inCar?.63:1.15;
  if(disco&&!quiet&&!piano&&!talking)level=Math.max(level,1.7);
  if(piano){if(th.playing)th.stop({fadeOut:1.5});this.themeVolume=-1;return;}
  if(!th.playing){if(cinematicActive||document.hidden)return;th.start({mood,fadeIn:2});this.themeVolume=-1;}
  th.setMood(mood);
  const volume=.35*level/2.4;
  if(Math.abs(volume-this.themeVolume)>.0005){th.setVolume(volume,{fade:this.themeVolume<0?.05:this.handover?1.35:.5});this.themeVolume=volume;}
 },
 // Into the headset and back out of it: one tune fades into the other at the same bar.
 get handover(){return overlay==='soon'||!!this.ctx&&this.ctx.currentTime<(this.handback||0);},
 themePlace(){return !this.ctx||this.muted?null:this.pianoTheme?.playing?this.pianoTheme.position:this.theme?.playing?this.theme.position:null;},
 themeFrom(place){if(!this.ctx)return;this.handback=this.ctx.currentTime+2;if(place!=null&&this.pianoTheme?.playing){this.pianoTheme.stop();this.pianoTheme.start(place);}},
 syncPiano(){
  if(!this.ctx||!this.pianoTheme)return false;
  const m=g.story.sting,wanted=started&&g.story.fifth&&(m.phase==='credits'||m.complete&&g.interior==='home'&&(!g.story.two||g.story.two.piano));
  // The same wanted=true state and level straddle the credits->home boundary.
  // Mute hides output while keeping its playhead; backgrounding pauses it.
  if(wanted&&!document.hidden&&!this.pianoTheme.playing)this.pianoTheme.start(m.state.pianoPosition||0);
  const wasPlaying=this.pianoTheme.playing;this.pianoTheme.update(wanted&&!this.muted&&overlay!=='soon'?Math.round((g.story.seat?.piano??1)*20)/20:0,wanted&&!document.hidden,this.handover?.45:.045);
  if(wanted||wasPlaying)m.state.pianoPosition=this.pianoTheme.position;
  if(this.themeGate.shut!==wanted){this.themeGate.shut=wanted;this.themeGate.gain.setValueAtTime(wanted?0:1,this.ctx.currentTime);}
  Object.assign(canvas.dataset,{pianoPosition:this.pianoTheme.position.toFixed(3),pianoStarts:String(this.pianoTheme.starts),pianoActive:String(wanted&&this.pianoTheme.playing),pianoVoices:String(this.pianoTheme.activeVoices),pianoNotes:String(this.pianoTheme.scheduled),themeSuppressed:String(wanted)});
  return wanted;
 },
 update(dt){
  audioRecovery.tick();Object.assign(canvas.dataset,{audioState:this.ctx?.state||'off',audioRebuilds:String(audioRecovery.rebuilds),audioReturnPending:String(audioRecovery.returnPending)});
  const active=started&&overlay==='game'&&!g.incidentLocked&&!g.destroyed&&!g.repair,note=this.tone.step(active?dt:0,{type:g.beast?.driving?'beast':g.podcar.voice||g.activeVehicle,flare:g.podcar.driving?g.podcar.flare:null,aldi:g.activeVehicle==='clio'&&g.aldi.active,speed:g.car.speed,engaged:started&&g.inCar&&!g.arrested&&!g.destroyed&&!g.repair&&!(g.beast?.driving&&g.beast.dead),throttle:g.boost.active||g.assist.staging||!!input.up&&!input.down&&!input.brake,launchRev:g.assist.launchRev,launchBoost:g.assist.launch==='boost',topSpeed:g.topSpeed,baseTopSpeed:ENGINE_VOICES[g.beast?.driving?'beast':g.podcar.voice||g.activeVehicle].topSpeed*healthScale(g.car)});
  const fx=this.cues.step(active?dt:0,{type:g.activeVehicle,active:active&&g.inCar,throttle:!!input.up&&!input.down&&!input.brake,braking:!!input.down,drifting:!!input.brake,speed:g.car.speed,upshift:note.upshift});if(fx.pop&&g.activeVehicle==='rs3')g.beast?.pop();
  Object.assign(canvas.dataset,{whooshes:String(this.effects?.counts.whoosh||0),footsteps:String(this.effects?.counts.footstep||0),doors:String(this.effects?.counts.door||0),surface:g.surfaceAt(g.car.x,g.car.y),terrainLimit:String(Math.round(g.speedLimit*MPH_PER_UNIT)),flutterCount:String(this.cues.flutterCount),popCount:String(this.cues.popCount),burble:String(fx.burble>0),gear:note.reverse?'R':String(note.gear),rpm:String(Math.round(note.rpm)),engineHz:note.frequency.toFixed(1),upshifts:String(note.upshifts),shifting:String(note.shifting),driftSlip:(g.onBike?g.bikeMotion.slip:g.motion.slip).toFixed(3),sliding:String(g.onBike?g.bikeMotion.sliding:g.motion.sliding),smoke:String(g.particles.filter(p=>p.kind==='smoke').length)});
  if(!this.ctx||this.ctx.state==='closed'||!this.engineGain)return;
  const t=this.ctx.currentTime,doors=this.doors;
  for(const [k,yes] of [['engine',g.inCar&&g.activeVehicle!=='street-lorry'],['overrun',g.inCar&&g.activeVehicle!=='street-lorry'],['lorry',g.inCar&&g.activeVehicle==='street-lorry'],['boostVoice',g.boost.active],['skyline',g.inCar&&g.activeVehicle==='skyline'||g.treasure.revealing],['kart',g.inCar&&g.activeVehicle==='kart'],['clio',g.inCar&&g.activeVehicle==='clio'],['bicycle',g.onBike&&g.activeBike==='bicycle'],['motocross',g.onBike&&g.activeBike==='motocross']])doors[k].want(yes,t);
  if(this.shower||g.clock.light.rain||g.clock.light.wet)updateShower(this,g,active&&!document.hidden&&!this.muted,t);
  const boostSound=this.boostVoice.update({active:active&&!document.hidden&&!this.muted&&g.inCar&&g.boostVehicle&&g.boost.active,speed:g.car.speed},t);canvas.dataset.boostSoundLevel=boostSound.level.toFixed(4);
  const cycleSound=this.bicycle.update({active:active&&!document.hidden&&!this.muted&&g.onBike&&g.activeBike==='bicycle',speed:g.bike.speed,x:g.bike.x,y:g.bike.y,a:g.bike.a,surface:bicycleAudioSurface(g.bike.x,g.bike.y,surfaceAt(g.bike.x,g.bike.y)),pedalling:!!input.up&&!input.down&&!input.brake},t);Object.assign(canvas.dataset,{bikeRollingSurface:cycleSound.surface,bikeRollingGain:cycleSound.rolling.toFixed(4),bikeChainGain:cycleSound.chain.toFixed(4),bikePlanks:String(cycleSound.plankCount)});
  const motor=this.motocross.update({active:active&&!document.hidden&&!this.muted&&g.onBike&&g.activeBike==='motocross',speed:g.motocross.speed,throttle:!!input.up&&!input.down&&!input.brake&&!g.wheelie.active},t);Object.assign(canvas.dataset,{motorGain:motor.level.toFixed(4),motorRate:motor.rate.toFixed(3),motorGear:String(motor.gear),motorRpm:String(Math.round(motor.rpm)),motorShifting:String(motor.shifting),activeBike:g.activeBike,motoSmoke:String(g.particles.filter(p=>p.source==='motocross-exhaust').length)});
  const heavy=this.lorry.update({active:active&&!document.hidden&&!this.muted&&g.inCar&&g.activeVehicle==='street-lorry',speed:g.car.speed,throttle:!!input.up&&!input.down&&!input.brake},t);canvas.dataset.lorryGain=heavy.level.toFixed(4);if(heavy.air)a2Sound.play(heavy.air);
  const skylineActive=active&&!document.hidden&&!this.muted&&g.inCar&&g.activeVehicle==='skyline',skylineFX=this.skylineCues.step({active:skylineActive,throttle:g.boost.active||!!input.up&&!input.down&&!input.brake,speed:g.car.speed,gearChanged:note.gearChanged,upshift:note.upshift});if(skylineFX.shift)this.effects.play(skylineFX.blowoff?'skylineShift':'skylineDownshift');if(skylineFX.flutter)this.effects.play('turboFlutter');const skylineVoice=this.skyline.update({active:skylineActive||active&&!document.hidden&&!this.muted&&g.treasure.revealing,speed:g.treasure.revealing?35:g.car.speed,rev:g.treasure.revealing?.18:note.rev,throttle:!!input.up||g.boost.active},t);Object.assign(canvas.dataset,{skylineGain:skylineVoice.level.toFixed(4),skylineShifts:String(this.skylineCues.shifts),skylineFlutters:String(this.skylineCues.flutters)});
  const kartFrame=this.kart.update({active:active&&!document.hidden&&!this.muted&&g.inCar&&g.activeVehicle==='kart',speed:g.car.speed,rev:note.rev,throttle:!!input.up&&!input.down&&!input.brake},t);Object.assign(canvas.dataset,{kartEngineGain:kartFrame.level.toFixed(4),kartEngineRate:kartFrame.rate.toFixed(3),vehicleBumps:String(this.effects?.counts.vehicleBump||0),raceBumps:String(this.effects?.counts.raceBump||0)});
  this.aldiTransform.update(g.aldi,active&&!document.hidden&&!this.muted);
  const clioFrame=this.clio.update({active:active&&!document.hidden&&!this.muted&&g.inCar&&g.activeVehicle==='clio',aldi:g.aldi.active,note,speed:g.car.speed,throttle:!!input.up&&!input.down&&!input.brake,braking:!!input.down||!!input.brake},t);Object.assign(canvas.dataset,{clioGear:String(note.gear),clioShifts:String(clioFrame.shifts),clioLifts:String(clioFrame.lifts),clioRasp:clioFrame.rasp.toFixed(3)});
  const piano=this.syncPiano();
  if(fx.flutter)this.flutter();if(fx.pop)this.exhaustPop();
  this.overrun.update(note,active?fx.burble:0,t);
  glide(this.engineGain.gain,active&&!['skyline','kart'].includes(g.activeVehicle)&&!(g.activeVehicle==='clio'&&g.aldi.active)?note.gain*(fx.burble>0?.6:1)*(note.texture?1.5*(1-note.texture+note.texture*Math.sin(t*17)):1):0,t,.022);
  if(this.engine.type!==note.waveform)this.engine.type=note.waveform;glide(this.engineFilter.frequency,note.filterHz,t,.07);glide(this.engine.detune,note.texture?Math.sin(t*14)*12:0,t,.03);
  glide(this.engine.frequency,note.frequency,t,note.shifting?.025:.06);
  const chopper=g.story.two?.heli||(g.story.fourth?g.story.audi.state.heli:null);doors.helicopter.want(!!chopper,t);this.helicopter?.update(chopper,g.actor,active&&!document.hidden&&!this.muted);const wail=active&&!document.hidden&&!this.muted&&!g.incidentLocked&&(g.story.two?.siren||g.wanted&&!isLakes(g.player.x,g.player.y)||g.story.fifth&&g.story.sting.state.emergency&&g.story.sting.cars.some(c=>c.visible&&dist(c,g.actor)<1600));doors.siren.want(wail,t);this.siren.update(wail,t);const quiet=document.hidden||!!handset.snake?.noise||this.muted||cinematicActive||overlay==='act-two-credits'||overlay==='soon'||started&&!menuOverlay()&&!!(g.story.two?.silent||g.story.two?.hush),menu=['intro','title','tutorial'].includes(overlay),talking=overlay==='dialog'||g.speech.voices(g).length>0;const calm=active&&!g.interior&&isLakes(g.player.x,g.player.y);this.updateTheme({dt,quiet,piano,menu,talking,calm});if(calm&&!quiet){this.ambient=(this.ambient||10)-dt;if(this.ambient<=0){this.ambient=14+Math.random()*13;this.beep(1450,.10,.025);setTimeout(()=>this.beep(1900,.09,.018),120);}}doors.water.want(calm&&!quiet,t);glide(this.waterGain?.gain,calm&&!quiet?.045:0,t,.7);canvas.dataset.musicMode=piano?'piano':calm?'lakes':g.interior?'interior':'town';Object.assign(canvas.dataset,{themeSeconds:String(THEME_SECONDS),musicMood:this.theme?.playing?this.theme.mood:'off',musicPosition:(this.theme?.position||0).toFixed(2),audioState:this.ctx.state});
 }
};
const menuOverlay=()=>['intro','title','tutorial'].includes(overlay);
const a2Sound=new ActTwoSound(audio),vanChimes=new VanChimes(a2Sound),podSound=new PodSound(audio);
const sceneLayer=new SceneLayer({parent:$('app'),sound:a2Sound,audio,reduced:()=>reducedMotion.matches,touch:()=>touch,view:()=>camera,done:kind=>{g.story.two?.sceneDone(kind,g);setOverlay('game');processEvents();updateHUD();save();canvas.focus();}});
const soonScreen=new SoonScreen({mixer:()=>audio,from:()=>audio.themePlace(),reduced:()=>reducedMotion.matches,onClose:place=>{audio.themeFrom(place);setOverlay('game');updateHUD();canvas.focus();}});
const finaleUI=new FinaleUI({parent:$('app'),canvas,reduced:()=>reducedMotion.matches,onCreditsDone:()=>{a2Sound.stopCredits();setOverlay('game');g.story.two?.finale?.creditsDone(g);processEvents();updateHUD();save();canvas.focus();}});
const stingUI=new StingUI({parent:$('app'),picture:garagePicture,onDismiss:kind=>{if(!g.story.sting.dismissPrompt(kind,g))return false;setOverlay('game');processEvents();updateHUD();save();canvas.focus();},onCreditsDone:()=>{g.story.sting.finishCredits(g);setOverlay('game');processEvents();updateHUD();save();}});let stingClock=performance.now();
const patchUI=new PatchUI({game:()=>g,camera:()=>({...camera}),overlay:()=>overlay,setOverlay,process:processEvents,update:updateHUD,save,audio,picture:garagePicture});
const completionFireworks=new CompletionFireworks(audio);
const audioRecovery=new AudioRecovery({getContext:()=>audio.ctx,rebuild:()=>audio.build(false),hidden:()=>document.hidden}).install(window,document);
function poly(c,p,fill,stroke){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function circle(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function text(c,t,x,y,size=12,color=C.ink,align='center',font='Arial'){c.fillStyle=color;c.font=`700 ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);}
function shadowRect(c,x,y,w,h){poly(c,[{x:x+10,y:y+15},{x:x+w+38,y:y+22},{x:x+w+38,y:y+h+40},{x:x+22,y:y+h+35}], '#233c3135');}
const snowballs=new SnowballFights();
const boroughPainter=new BoroughPainter();if(winter)boroughPainter.finish=dustGround;if(ACT>1)boroughPainter.survey=openSurvey('assets/winter-overview.jpg?v=112',boroughPainter);
function visualCar(car){if(car===g.rs3&&g.beast?.on&&!car.bare){const p=gentle(car),q=g.beast.pose,k=g.beast.crank;return {...p,x:p.x+q.dx+k*.9,y:p.y+q.dy,a:p.a+q.angle+k*.022,beastPose:q};}if(car.type===POD&&car===g.podmobile){const p=gentle(car),q=g.podcar.pose;return {...p,x:p.x+q.dx,y:p.y+q.dy,a:p.a+q.angle,podScale:q.scale};}return gentle(car);}
function gentle(car){const bang=car===g.kart?g.kartBackfire.pose:{dy:0,angle:0},wobble=car===g.clio?aldiWobble(g.aldi,car.speed,ENGINE_VOICES.rs3.topSpeed*healthScale(car),renderTime,reducedMotion.matches):{dx:0,dy:0,angle:0},p=car===g.clio&&g.aldi.active?{dx:0,dy:0,lift:0,angle:0}:terrainPose(car,g.time,g.circuit.active?g.surfaceAt(car.x,car.y):null),hit=g.impacts.pose(car),kick=car===g.car&&g.assist.launch==='ready'?launchReadyPose(car,g.assist,renderTime,reducedMotion.matches):!reducedMotion.matches&&g.inCar&&car===g.car&&g.boost.active?boostKickPose(car,g.boost.age):launchKickPose(car,!reducedMotion.matches&&car===g.car&&g.assist.launch==='boost'?g.assist.boostAge:null);return {...car,aldiMorph:car===g.clio?g.aldi.morph:0,hp:car===g.rs3&&g.story.fifth&&g.story.sting.active?Math.min(car.hp,100-g.story.sting.state.cosmetic*.76,g.story.sting.boss.disabled&&!g.story.sting.state.repaired?24:100):car.hp,boostActive:g.inCar&&car===g.car&&g.boostVehicle&&g.boost.active,drsActive:g.inCar&&car===g.car&&car.type==='f1'&&g.assist.drs==='active',rider:g.inCar&&car===g.car,livery:g.adventure.data.equipped.livery,plate:g.adventure.data.equipped.plate,x:car.x+p.dx+hit.dx+kick.dx-Math.sin(car.a)*wobble.dy,y:car.y+p.dy+hit.dy+kick.dy-p.lift-hit.lift-kick.lift+bang.dy+Math.cos(car.a)*wobble.dy,a:car.a+p.angle+hit.angle+kick.angle+bang.angle+wobble.angle};}
function visualBike(b){const p=g.impacts.pose(b);return {...b,wheelieLift:g.onBike&&b===g.bike?g.wheelie.lift:0,x:b.x+p.dx,y:b.y+p.dy-p.lift,a:b.a+p.angle};}
function terrainCarSprite(c,car,isRS3=false,isPolice=false){c.save();
 if(car.blink&&!reducedMotion.matches)c.globalAlpha*=.25;
 if(g.inCar&&car===g.car)c.globalAlpha*=ghostOpacity(g.ghostTime);const pose=visualCar(car);
 if(g.repair&&car===g.actor)repairPose(pose,g.repair,reducedMotion.matches);
 g.collisionFX.smoke(car,pose,car===g.actor);
 const up=car.loft&&loftOf(car);if(up){c.save();c.globalAlpha*=.3;c.translate(pose.x+up.h*.25,pose.y+up.h*.3);c.rotate(pose.a);rr(c,-38,-17,76,34,9,'#14271d');c.restore();c.translate(pose.x,pose.y-up.h);c.rotate(up.tilt);c.scale(1+up.h/170,1+up.h/170);c.translate(-pose.x,-pose.y);}
 carSprite(c,pose,isRS3,isPolice);
 if(winter&&!isPolice&&!car.criminal&&!g.circuit.active){
  const n=g.traffic.indexOf(car),plain=n>=0||['rs3','clio','panda','skyline','traffic'].includes(car.type);
  if(plain&&!car.alarmAge&&!car.disabled)roofSnow(c,car,pose,g.time);
  if(n>=0){if(!car.criminal)treeOnRoof(c,car,pose,n);}
  if((n>=0||car===g.actor)&&!reducedMotion.matches&&!car.disabled)exhaust(c,car,pose,g.time,n+2);
 }
 if(car.alarmLit)alarmGlow(c,pose,reducedMotion.matches);
 c.night?.vehicle(c,pose,car,isPolice);c.restore();}
watchViewport(window,$('app'),({width,height,dpr:ratio},geometry)=>{
 if(geometry)clearInputs();
 viewW=width;viewH=height;dpr=ratio;
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!touchChosen&&!touch&&width<750)setTouch(true);
});
function garagePicture(canvas,id,tint=null,hp=null,turn=0){const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate(canvas.width/2,canvas.height/2);const scale=Math.min(canvas.width/130,canvas.height/75);c.scale(scale,scale);c.rotate(turn);const body={...g[id],type:id==='bicycle'?'bike':id==='motocross'?'moto':id,x:0,y:0,a:0,speed:0,hp:hp??g[id]?.hp??100,tint,livery:id==='f1'?'orange':null};if(['bicycle','motocross'].includes(id))drawBicycle(c,body,false);else carSprite(c,body,id==='rs3');c.restore();}
function carSprite(c,car,isRS3=false,isPolice=false){if(car.boostActive)drawBoostFlame(c,car,reducedMotion.matches?0:renderTime);
 // Gertrude 2.0, and the moment she goes back to being an ordinary one.
 if(isRS3&&car.type==='rs3'&&!car.bare&&!isPolice){const q=g.story.two?.finale,peel=g.beast?g.beast.peel:1;if(peel<1){const s=car.beastPose||g.beast.pose,lit=q?q.lamps:g.beast.lamps;c.save();c.translate(car.x,car.y);c.rotate(car.a);c.scale(s.scale*s.squashX,s.scale*s.squashY);drawBeast(c,{x:0,y:0,a:0},(x,p)=>gertrude(x,{...car,...p}),{lamps:lit,...g.beast.wheels,fit:g.beast.fit,steer:g.inCar&&g.activeVehicle==='rs3'&&overlay==='game'&&!g.story.controlLocked?clamp((input.axisX||0)+(input.right?1:0)-(input.left?1:0),-1,1)*.42:0});c.restore();return;}}
 // Its trembling belongs to the whole car, dents and all.
 if(car.podScale){const s=car.podScale;c.save();c.translate(car.x,car.y);c.scale(s,s);carSprite(c,{...car,x:0,y:0,podScale:0},isRS3,isPolice);c.restore();return;}
 if(car.panels?.length&&drawDented(c,{...car,police:isPolice,pookie:g.pookie.following,omitHalo:reducedMotion.matches},g.time,(ctx,v)=>carBodySprite(ctx,v,isRS3,isPolice)))return;
 carBodySprite(c,car,isRS3,isPolice);drawVehicleDamage(c,car);}
function carBodySprite(c,car,isRS3=false,isPolice=false){
 if(isPolice&&!car.criminal){drawPoliceCar(c,{...car,still:reducedMotion.matches},g.time);return;}
 if(car.type==='traffic'&&car.model){drawTraffic(c,car);return;}
 if(car.type===POD){drawPodmobile(c,{...car,night:undefined},car.morph||0);return;}
 if(car.type==='skyline'){drawSkyline(c,car);return;}if(car.type==='kart'){drawKart(c,car,!!car.rider,!!car.rider&&g.pookie.following);return;}if(car.type==='clio'||car.type==='panda'){hatchbackSprite(c,car);return;}if(car.type==='f1'){formulaSprite(c,car);return;}c.save();c.translate(car.x,car.y);c.rotate(car.a);const w=isRS3?83:76,h=isRS3?37:36;rr(c,-w/2+5,-h/2+8,w+5,h+3,12,'#14271d50');c.fillStyle='#202725';for(const x of [-24,24])for(const y of [-h/2-2,h/2-4])rr(c,x-7,y,16,7,2,'#1b2423');rr(c,-w/2,-h/2,w,h,8,isPolice?'#ddd9bb':isRS3?(car.tint||'#969da7'):car.color||'#b8b6a1','#273a35');c.fillStyle=car.criminal?'#30323a':isRS3?'#d1b9c8':'#c9ceba';c.fillRect(-25,-h/2+2,45,2);rr(c,-23,-h/2+4,40,h-8,7,'#3f585b');rr(c,-13,-h/2+5,23,h-10,4,isRS3?'#8c8c9e':isPolice?'#c8cfbc':car.color||'#a4a692');poly(c,[{x:9,y:-h/2+4},{x:21,y:-h/2+7},{x:21,y:h/2-7},{x:9,y:h/2-4}],car.criminal?'#111923':'#294f56');poly(c,[{x:-22,y:-h/2+6},{x:-13,y:-h/2+4},{x:-13,y:h/2-4},{x:-22,y:h/2-6}],car.criminal?'#10171f':'#25444c');rr(c,21,-h/2+5,16,h-10,3,isRS3?'#b5a3b2':isPolice?'#d3d9c4':car.color||'#b8b6a1');c.fillStyle='#172d2d';c.fillRect(w/2-4,-12,4,24);c.fillStyle='#f6ecc1';c.fillRect(w/2-6,-h/2+3,5,9);c.fillRect(w/2-6,h/2-12,5,9);c.fillStyle='#eb6b59';c.fillRect(-w/2,-h/2+4,4,9);c.fillRect(-w/2,h/2-13,4,9);c.fillStyle='#f2d786';c.fillRect(-w/2-1,-5,2,10);if(isRS3&&car.plate&&car.plate!=='W90TJB')text(c,car.plate,-2,0,5,'#ffe4d3');if(isRS3){c.fillStyle='#394240';c.fillRect(-w/2+6,-h/2+1,5,h-2);c.fillStyle='#b9bfad';for(let i=0;i<4;i++)circle(c,w/2-1,-5+i*3.5,1.8,null,'#aebdaf');}if(isPolice){c.fillStyle='#498aa7';c.fillRect(-30,-h/2+1,14,6);c.fillRect(23,h/2-7,13,6);c.fillStyle='#c7d168';c.fillRect(-15,-h/2+1,14,6);c.fillRect(8,h/2-7,14,6);const flash=reducedMotion.matches||Math.sin(g.time*12)>0;rr(c,-5,-13,9,26,1,'#2c4445');c.fillStyle=flash?'#5fb9e9':'#f07565';c.fillRect(-4,-12,7,10);c.fillStyle=flash?'#f07565':'#5fb9e9';c.fillRect(-4,2,7,10);if(flash&&!car.omitHalo&&!c.night&&!reducedMotion.matches){c.globalAlpha=.12;circle(c,0,0,65,'#80cfff');c.globalAlpha=1;}}c.restore();}
function hatchbackSprite(c,car){
 const v=VEHICLES[car.type],panda=car.type==='panda',kit=clioGeometry(car.aldiMorph||0),l=panda?v.length:kit.length,w=panda?v.width:kit.width,colour=car.livery==='ghost'?'#b1e9ef':car.tint||v.color,body=panda?colour:blendCarColour(colour,'#dc3d46',kit.m);c.save();c.translate(car.x,car.y);c.rotate(car.a);if(!panda)drawClioKit(c,kit);
 rr(c,-l/2+4,-w/2+7,l+3,w+4,panda?5:10,'#14273755');for(const x of [-v.axle,v.axle])for(const y of [-w/2-2,w/2-3])rr(c,x-6,y,13,6,2,'#182629');
 rr(c,-l/2,-w/2,l,w,panda?4:kit.radius,body,'#20313a');rr(c,-l/2+7,-w/2+4,l*.6,w-8,panda?2:6,'#263f4c');rr(c,-12,-w/2+5,panda?20:kit.roof,w-10,panda?2:4,panda?'#3b4149':blendCarColour('#eb6565','#f0646c',kit.m));
 poly(c,[{x:10,y:-w/2+4},{x:l/2-13,y:-w/2+7},{x:l/2-13,y:w/2-7},{x:10,y:w/2-4}],'#72a9b1');rr(c,-l/2+7,-w/2+5,11,w-10,2,'#61919d');
 rr(c,l/2-12,-w/2+4,10,w-8,panda?2:5,panda?'#353a42':'#df5659');c.fillStyle='#172934';c.fillRect(-l/2,-w/2+4,3,w-8);c.fillRect(l/2-2,-10,2,20);
 for(const y of [-w/2+4,w/2-11]){rr(c,l/2-6,y,5,7,1,'#f6e9bb');rr(c,-l/2,y,4,7,1,'#f77b78');}c.fillStyle='#f1cb75';c.fillRect(-l/2-1,-4,2,8);
 if(!panda)drawClioKit(c,kit,true);if(panda){c.fillStyle='#b45264';c.fillRect(l/2-3,-2,2,4);}else{poly(c,[{x:l/2-3,y:-3},{x:l/2,y:0},{x:l/2-3,y:3},{x:l/2-5,y:0}],'#d9e3dc');}c.restore();
}
// A table tennis bat, held properly.
function bat(c,p){c.save();c.translate(11,p.bat.side*8);c.rotate(-p.bat.side*(p.bat.swing||0)*.9);c.fillStyle='#b9854f';c.fillRect(-1,-1.5,6,3);circle(c,8.5,0,5,p.bat.color);c.restore();}
function person(c,p,color='#87a7ae',scale=1,trim='#34483f'){
 // In Act 2 whoever is being played wears his own things; so do the family.
 const mine=p===g.player||color==='#73d3d3',who=winterCast&&!p.kit?mine?g.family.guise||g.family.active:LOOKS[p.name?.toLowerCase()]?p.name.toLowerCase():null:null,dress=who==='grandma'&&!mine&&HER_CLOTHES.home?'grandmaHome':who,look=who?LOOKS[dress]:null,busy=mine?g.family.arriving:p;if(mine&&g.family.hidden)return;
 if(p.kit==='larry'){color='#eb8b39';scale*=.98;}if(look){color=look.color;if(trim==='#34483f')trim=look.trim;if(mine)scale*=(BROTHERS[who]?.scale||1.12)/1.1;if(p===g.player&&g.interior&&g.interior!=='truck-stop'&&c===ctx){const l=g.story.two?.quest?.larry;if(l&&l.interior===g.interior&&!l.passenger)person(c,l,l.color,1.1,l.trim);}if(p===g.player&&g.interior&&c===ctx)for(const b of g.family.others(g))if(!b.passenger)(b.lying||b.controller?drawGamingBrother(c,b,person):person(c,b,b.color,b.scale));}
 const rolling=mine?g.family.wheels&&g.family.heelys.gliding&&!g.story.controlLocked||!!look?.heelys&&!!busy?.rolling:!!look?.heelys&&!!p.rolling;c.night?.person(p,p===g.player);
 const loose=started&&p!==g.player&&!p.seated&&!p.lying&&!p.controller&&(trim==='#34483f'||p.trackside||g.interior==='police'||!runningMission(g))&&!g.story.controlLocked&&!g.custody.active&&!g.incidentLocked,crowd=loose?crowdPose(g,p):null;
 const cold=winter&&!g.interior&&started,wear=cold&&!p.kit?look?{hat:null,scarf:null,key:who.length*31}:wearOf(p,p===g.player):null;if(cold&&c===ctx)tread(p,p.x+(crowd?.x||0),p.y+(crowd?.y||0),1,rolling);
 c.save();c.translate(p.x+(crowd?.x||0),p.y+(crowd?.y||0));c.scale(scale,scale);circle(c,4,6,12,'#23362945');if(!reducedMotion.matches)c.translate(0,-(p.hop?.lift||crowd?.lift||p.lift||0));
 const idle=loose&&!crowd?.moving&&!p.number&&p.role!=='worker'&&!p.lift&&!p.hop&&!reducedMotion.matches?idlePose(p,g.time):null;if(idle)c.translate(idle.x,0);
 const a=(p.a||0)+(reducedMotion.matches?0:p.lean||0)+(idle?.a||0),walk=rolling?0:Math.sin(p.walk??p.phase??0)*3;c.save();c.rotate(a);rr(c,-7,-8-walk,12,6,3,trim);rr(c,-7,3+walk,12,6,3,trim);rr(c,-8,-10,15,20,6,color,'#3a5141');if(look)clothes(c,dress);if(wear&&!p.number&&trim==='#34483f')scarf(c,wear,p.walk??p.phase??0);circle(c,4,0,7,'#d5b28a');if(p.name==='Grandma'||who==='grandma')drawGrandmaHair(c);else{circle(c,5,-1,5.4,look?.hair||'#775941');if(wear&&!p.name&&p.role!=='worker'&&trim==='#34483f')hat(c,wear);if(p.kit)workwear(c,p.kit);if(p.bat)bat(c,p);}c.restore();c.restore();if(wear&&!reducedMotion.matches)breath(c,crowd?{...p,x:p.x+crowd.x,y:p.y+crowd.y}:p,wear,g.time);if(look&&busy)carrying(c,{...busy,x:p.x,y:p.y,a:p.a},g.time);drawCharacterName(c,p);}
function formulaSprite(c,car){
 const palette=car.tint?{body:car.tint,light:'#f2e1cb'}:LIVERIES[car.livery]||LIVERIES.orange;
 c.save();c.translate(car.x,car.y);c.rotate(car.a);
 rr(c,-49,-27,100,61,10,'#1a2d2745');
 for(const x of [-27,24])for(const y of [-29,14]){rr(c,x-10,y,21,15,3,'#202b2a','#070f10');c.strokeStyle='#d7b9a433';c.lineWidth=1;c.strokeRect(x-7,y+3,15,9);}
 drawFormulaWings(c,palette,car.drsActive===true);
 poly(c,[{x:-34,y:-12},{x:-4,y:-14},{x:36,y:-5},{x:36,y:5},{x:-4,y:14},{x:-34,y:12}],palette.body,palette.light);
 rr(c,-29,-14,33,28,8,palette.body);rr(c,-8,-9,20,18,8,'#152f33','#566764');circle(c,2,0,5,'#dcd7bd');
 c.strokeStyle='#233b3c';c.lineWidth=3;c.beginPath();c.moveTo(-6,-9);c.lineTo(13,-7);c.lineTo(17,0);c.lineTo(13,7);c.lineTo(-6,9);c.stroke();
 c.fillStyle='#267b86';c.fillRect(-27,-13,6,26);c.fillStyle='#243c3d';c.fillRect(-46,-30,3,60);c.fillRect(46,-30,3,60);
 text(c,'81',-21,0,8,'#f8eccc');c.restore();
}
function drawBoarding(c){
 const {actor,pet}=g.access.sequence;
 c.save();c.globalAlpha*=actor.opacity??1;
 person(c,actor,'#73d3d3',1.1);c.restore();
 if(pet){c.save();c.globalAlpha*=pet.opacity??1;rabbitSprite(c,pet);c.restore();}
}
function rabbitSprite(c,r){
 if(r.inVehicle)return;
 c.save();c.translate(r.x,r.y);c.fillStyle='#22223135';c.beginPath();c.ellipse(2,5,11,6,0,0,Math.PI*2);c.fill();
 c.translate(0,-r.z);c.rotate(r.a);c.fillStyle='#827e7c';c.beginPath();c.ellipse(-3,0,10,7,0,0,Math.PI*2);c.fill();
 c.fillStyle='#615d5e';c.beginPath();c.ellipse(-7,2,5,6,-.3,0,Math.PI*2);c.fill();circle(c,-12,0,3,'#f0e9dd');
 c.fillStyle='#403d40';c.beginPath();c.ellipse(4,-5,2.5,7,-.35,0,Math.PI*2);c.ellipse(8,-4,2.1,6,.1,0,Math.PI*2);c.fill();
 c.strokeStyle='#b98f90';c.lineWidth=1.3;c.beginPath();c.moveTo(4,-5);c.lineTo(2,-10);c.moveTo(8,-4);c.lineTo(8,-9);c.stroke();
 circle(c,3,4,4,'#eee7da');circle(c,1,6,2,'#f3ecdf');circle(c,7,6,2,'#f3ecdf');circle(c,5,0,5.5,'#f0e8d9');circle(c,5,-1,4,'#898280');
 circle(c,8,-1.5,2.7,'#39363a');circle(c,8.5,-2,1,'#fff8ed');circle(c,10,2.5,2,'#f2ebdf');circle(c,10.5,1.5,1.1,'#e2a1ac');c.restore();
}
function dandelionPatch(c){
 if(g.dandelionsPicked)return;
 c.save();c.translate(DANDELIONS.x,DANDELIONS.y);
 for(const [x,y] of [[-16,-10],[0,-18],[18,-7],[-20,10],[3,3],[17,16],[-4,22]]){
  c.strokeStyle='#4a8874';c.lineWidth=2;c.beginPath();c.moveTo(x,y+11);c.lineTo(x,y);c.moveTo(x,y+8);c.lineTo(x-6,y+4);c.moveTo(x,y+10);c.lineTo(x+6,y+6);c.stroke();
  for(let i=0;i<7;i++)circle(c,x+Math.cos(i*Math.PI*2/7)*3.2,y+Math.sin(i*Math.PI*2/7)*3.2,2.3,'#ffe16a');
  circle(c,x,y,2.5,'#edbd3f');
 }
 c.restore();
}
// The camera setting counts indoors as well, except when a scene is being framed.
const roomZoom=view=>cameras.foot==='far'&&(!view||view.follow)?.78:1;
const roomShot={room:null,shot:'',ease:0};
function interiorRender(dt){
 const room=INTERIORS[g.interior];ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=g.interior==='base'?'#0f0d16':'#25243c';ctx.fillRect(0,0,viewW,viewH);
 const sceneView=g.story.two?.roomView(g,viewW,viewH)||(g.story.fifth&&g.story.sting.active&&g.story.sting.familyAtHome?g.story.sting.cameraTarget(g,viewW,viewH):null),before={x:camera.x,y:camera.y};const zoom=(sceneView?.zoom??clamp(Math.min((viewW-36)/room.width,(viewH-120)/room.height),.75,1.4))*roomZoom(sceneView);camera.zoom+=(zoom-camera.zoom)*Math.min(1,dt*7);
 camera.x=clamp(g.player.x,Math.min(room.width/2,viewW/2/camera.zoom),Math.max(room.width/2,room.width-viewW/2/camera.zoom));camera.y=clamp(g.player.y,Math.min(room.height/2,viewH/2/camera.zoom),Math.max(room.height/2,room.height-viewH/2/camera.zoom));
 if(sceneView){camera.x=sceneView.x;camera.y=sceneView.y;}if(g.story.two){const shot=g.interior+(sceneView?.follow?'·follow':sceneView?'·set':'');if(roomShot.room===g.interior&&roomShot.shot!==shot)roomShot.ease=.9;Object.assign(roomShot,{room:g.interior,shot,ease:Math.max(0,roomShot.ease-dt)});if(roomShot.ease>0){const k=Math.min(1,dt*(5+(1-roomShot.ease/.9)*14));camera.x=before.x+(camera.x-before.x)*k;camera.y=before.y+(camera.y-before.y)*k;}}if(g.story.seat?.drift){const k=g.story.seat.drift;camera.zoom=zoom*(1+.7*k);camera.x+=(245-camera.x)*k;camera.y+=(327-camera.y)*k;}if(switching()&&switchCamera.short)Object.assign(camera,switchCamera.near({x:camera.x,y:camera.y,zoom}));if(g.story.sting.phase==='dad-what'||g.family.guise||g.story.two?.finale?.phase==='lunch'){worldShake={x:shake?(Math.random()-.5)*shake:0,y:shake?(Math.random()-.5)*shake:0};shake=Math.max(0,shake-dt*30);}ctx.save();ctx.translate(viewW/2+worldShake.x,viewH/2+worldShake.y);ctx.scale(camera.zoom,camera.zoom);ctx.translate(-camera.x,-camera.y);beginLighting(ctx,g,g.time);ctx.night?.interior(room);drawInterior(ctx,g,renderTime,teaBags.beforeActors(driftBeforeActors(lunchBeforeActors(townLife.beforePlayer(environmentInteriorActors(person,g,camera,viewW,viewH,room),g),g,renderTime),g,renderTime),g,renderTime),rabbitSprite,plainCar);if(!room.secret)drawPaperChains(ctx,g.interior,room);finishLighting(ctx,g);if(winter)drawChristmasGlow(ctx,g.clock.light.dark);pianoNotes.step(dt,{home:g.interior==='home',dad:g.story.sting.complete&&(!g.story.two||g.story.two.piano),paused:document.hidden||!['game','dialog'].includes(overlay)});pianoNotes.draw(ctx,{reducedMotion:reducedMotion.matches});canvas.dataset.pianoParticles=String(pianoNotes.notes.length);drawObjectiveRing(ctx,objectiveRing(g),renderTime,{reducedMotion:reducedMotion.matches});drawSeatMarker(ctx,g,renderTime,reducedMotion.matches);ctx.restore();drawMiniMap();
}
// ---- Changing brother ----------------------------------------------------
// Hold on whoever is being played, slide to a face and let go (or press C).
const picker=document.createElement('div');picker.id='characterPicker';picker.hidden=true;$('app').append(picker);
const faces=[0,1].map(i=>{const b=document.createElement('button');b.type='button';b.className='brother-face';b.innerHTML='<img alt=""><span></span>';b.onclick=()=>{const id=b.dataset.id;switchGesture.cancel(true);beginSwitch(id);};picker.append(b);return b;});
let switchCamera=null,switchLayer=null,indoorsFromAbove=false;
function switching(){return !!switchCamera?.running;}
function switchAnchor(){const r=$('app').getBoundingClientRect(),body=g.actor;return {x:r.left+viewW/2+(body.x-camera.x)*camera.zoom,y:r.top+viewH/2+(body.y-camera.y)*camera.zoom,radius:Math.max(34,Math.min(78,(g.riding?60:30)*camera.zoom))};}
function switchAllowed(){return started&&g.family.enabled&&(!g.story.two||g.story.two.switching)&&overlay==='game'&&!switching()&&!movementLocked()&&!dialog&&!dialogQueue.length;}
function onBrother(x,y){if(!switchAllowed())return false;const p=switchAnchor();return Math.hypot(x-p.x,y-p.y)<=p.radius;}
switchGesture=new SwitchGesture({allowed:switchAllowed,refusal:()=>g.family.refusal(g),refuse:why=>toast(why),
 show(x,y){
  audio.effects?.play('switchInhale');const area=$('app').getBoundingClientRect(),middle=Math.max(112,Math.min(area.width-112,x-area.left)),others=BROTHER_IDS.filter(id=>id!==g.family.active);
  picker.hidden=false;document.body.classList.add('character-choosing');
  return faces.map((b,i)=>{
   const id=others[i];b.dataset.id=id;b.classList.remove('selected','materialising');b.style.setProperty('--picker-x',middle+(i?56:-56)+'px');b.style.setProperty('--picker-y',(y-area.top+(y-area.top<160?104:-104))+'px');
   const img=b.querySelector('img'),src=portraitOf(id)+'?v=112';if(img.getAttribute('src')!==src)img.src=src;b.querySelector('span').textContent=BROTHERS[id].name;b.setAttribute('aria-label','Switch to '+BROTHERS[id].name);
   const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;b.style.setProperty('--arrival-x',x-cx+'px');b.style.setProperty('--arrival-y',y-cy+'px');b.classList.add('materialising');return {id,x:cx,y:cy,radius:50};
  });
 },
 paint:hit=>faces.forEach((b,i)=>b.classList.toggle('selected',i===hit)),
 hide(exhale){if(exhale)audio.effects?.play('switchExhale');picker.hidden=true;document.body.classList.remove('character-choosing');},
 confirm:id=>beginSwitch(id),haptic:()=>navigator.vibrate?.(12)});
for(const id of BROTHER_IDS)if(g.family.enabled)new Image().src=portraitOf(id)+'?v=112';
function beginBrotherHold(s,x,y){audio.init();s.x0=x;s.y0=y;return switchGesture.begin(s.id,x,y);}
// A thumb that was only ever going to steer is handed straight to the stick.
function moveBrotherHold(s,x,y){
 switchGesture.move(s.id,x,y);if(switchGesture.pointerId===s.id)return;
 if(overlay==='game'&&touch&&stick.accepts(s.x0,s.y0)&&stick.begin(s.id,s.x0,s.y0,g.riding)){s.kind='stick';paintStick();}
}
$('app').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||e.target.closest('button,input,select,textarea')||!onBrother(e.clientX,e.clientY))return;if(switchGesture.begin(e.pointerId,e.clientX,e.clientY)){e.preventDefault();e.stopPropagation();audio.init();canvas.setPointerCapture(e.pointerId);}},true);
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')switchGesture.move(e.pointerId,e.clientX,e.clientY);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(e.pointerType!=='touch')switchGesture.end(e.pointerId,name!=='pointerup',e.clientX,e.clientY);});
function switchKeys(e){
 if(e.repeat)return switchGesture.pointerId==='keyboard'&&e.code==='KeyC';
 if(switchGesture.pointerId==='keyboard'){
  if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(e.code))switchGesture.pick(['ArrowLeft','KeyA'].includes(e.code)?0:1);
  else if(['Enter','Space','KeyC','KeyE'].includes(e.code))switchGesture.accept();
  else if(e.code==='Escape')switchGesture.cancel();else return false;
  e.preventDefault();return true;
 }
 if(e.code!=='KeyC'||!switchAllowed())return false;
 const p=switchAnchor();audio.init();if(switchGesture.begin('keyboard',p.x,p.y,0)&&switchGesture.active)switchGesture.pick(0);e.preventDefault();return true;
}
function finishSwitch(){switchGesture.cancel(true);if(switching())switchCamera.finish();}
// Everything still ringing where he was, apart from the switch's own noises.
function leaveSounds(){a2Sound.hush();fade([...audio.effects?.live||[]].filter(m=>!m.kind.startsWith('switch')),.3);}
function beginSwitch(id){
 if(!switchAllowed()||g.family.refusal(g))return;
 if(g.interior&&!switchCamera?.running)keepRoom(camera);audio.init();
 switchCamera=new SwitchCamera({camera,size:()=>({width:viewW,height:viewH}),aim:cameraTarget,
  take(target,alive){if(!switchCamera.short)leaveSounds();g.family.switchTo(g,target,alive);dressRider(target);for(let i=0;i<9;i++){trafficFlow.clock=0;trafficFlow.step(g,.05,visibleArea(camera,viewW,viewH,0));}processEvents();updateHUD();
   if(g.interior&&!switchCamera.short){const old={...camera},view=visibleArea(camera,viewW,viewH,130);for(let i=0;i<2;i++){g.living.update(.02,g);g.east.step(g,.02);townLife.step(g,.02,view);stepCrowd(g,.02);}interiorRender(10);switchCamera.inside={x:camera.x,y:camera.y,zoom:camera.zoom};keepRoom(camera);Object.assign(camera,old);}},
  settle:()=>{g.family.landed();},
  onBeat(phase){audio.effects?.play('switchThud',{level:phase==='pan'?.65:1});if(phase==='short')audio.effects?.play('whoosh');},
  onWind(speed,u){if(!audio.ctx)return;if(u<1&&audio.switchWind?.ctx!==audio.ctx)audio.switchWind=new SwitchWind(audio.ctx,audio.sfx);audio.switchWind?.update(speed,u);},
  onFinish(){document.body.classList.remove('character-transition');setOverlay('game');processEvents();updateHUD();save();afterSwitch(id);canvas.focus();}});
 document.body.classList.add('character-transition');setOverlay('switch');switchCamera.begin(g,id,performance.now());
}
// A still of the room, to fade between indoors and the town above it.
function keepRoom(view){switchLayer??=document.createElement('canvas');switchLayer.width=canvas.width;switchLayer.height=canvas.height;switchLayer.getContext('2d').drawImage(canvas,0,0);switchLayer.view={x:view.x,y:view.y,zoom:view.zoom,door:INTERIORS[g.interior].door,at:{x:g.player.x,y:g.player.y}};}
function stepSwitch(dt){
 g.time+=dt;
 if(switchCamera.phase==='out'&&g.riding&&Math.abs(g.actor.speed||0)>4){const stop={down:true,reverseAllowed:false};if(g.inCar)g.drive(dt,stop);else g.rideBike(dt,stop);}
 if(g.destroyed||g.wanted||g.arrested){switchCamera.running=false;switchCamera.onWind(0,1);document.body.classList.remove('character-transition');setOverlay('game');processEvents();return;}
 if(!g.interior)g.updateTraffic(dt);g.living.update(dt,g);g.family.step(g,dt);g.family.arrive(g,dt);g.wildlife.update(dt,g,{});g.stepParticles(dt);
 stepCrowd(g,dt);townLife.step(g,dt,visibleArea(camera,viewW,viewH,130));stepStreets(dt);processEvents();
}
function renderSwitch(dt){
 switchCamera.update(performance.now());if(!switching()||switchCamera.short){worldRender(dt);return;}
 const room=g.interior,{x,y}=g.player;
 if(room){const door=INTERIORS[room].door;g.interior=null;indoorsFromAbove=true;g.player.x=door.x;g.player.y=door.y;}
 boroughPainter.hurry=true;
 try{worldRender(dt);}finally{boroughPainter.hurry=false;if(room){g.interior=room;indoorsFromAbove=false;g.player.x=x;g.player.y=y;}}
 if(room&&switchCamera.roomAlpha>0&&switchLayer?.view){
  const v=switchLayer.view,k=camera.zoom/v.zoom,cx=v.door.x+v.x-v.at.x,cy=v.door.y+v.y-v.at.y;
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=switchCamera.roomAlpha;ctx.translate(viewW/2+(cx-camera.x)*camera.zoom,viewH/2+(cy-camera.y)*camera.zoom);ctx.scale(k,k);ctx.drawImage(switchLayer,-viewW/2,-viewH/2,viewW,viewH);ctx.restore();
 }
}
function afterSwitch(id){if(id==='lewis'&&!g.family.heelysSeen){g.family.heelysSeen=true;patchUI.items.push({id:'heelys',name:'Lewis’s Heelys',typeLabel:'LEWIS’S SHOES',added:'LEWIS’S PREFERRED MODE OF TRANSPORT',picture:HEELYS_PICTURE,text:'Three steps, then a long fast glide that slowly fades. Quicker than Charlie overall, but harder to stop.',story:false});save();}}
let snowlit=false;
let podShown='truetrue',deckShown='whole';
// Whatever has happened to her has still happened, whichever way she is dressed.
const gertrude=(c,p)=>{const v={...g.rs3,...p,bare:true,beastPose:null,police:false,pookie:g.pookie.following};if(v.panels?.length&&drawDented(c,v,g.time,(x,q)=>carBodySprite(x,q,true)))return;carBodySprite(c,v,true);drawVehicleDamage(c,v);};
const plainCar=beastBody((c,p)=>carBodySprite(c,p,true)),finaleArea=()=>visibleArea(camera,viewW,viewH,150);
function worldRender(dt){while(stale.length){const a=stale.pop();boroughPainter.forget(a);forgetSnow(a);}{const now=''+SHOW.wrecks+SHOW.van+SHOW.pizza;if(now!==podShown){podShown=now;boroughPainter.forget(SHOWN);forgetSnow(SHOWN);}if(BRIDGE_STATE.phase!==deckShown){deckShown=BRIDGE_STATE.phase;boroughPainter.forget(DECK_AREA);forgetSnow(DECK_AREA);}}cover.depth=g.clock.light.wet;cover.fall=g.clock.light.rain;{const white=winter&&!g.interior&&cover.depth>.3;if(white!==snowlit)document.body.classList.toggle('snowlit',snowlit=white);}beginChristmas(renderTime,reducedMotion.matches);worldShake={x:0,y:0};if(started&&g.circuit.active){renderCircuit(dt);return;}if(started&&g.interior){interiorRender(dt);return;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=C.grass;ctx.fillRect(0,0,viewW,viewH);const p=started?g.actor:{x:HOME.x+Math.sin(titleTime*.055)*150,y:HOME.y+Math.cos(titleTime*.04)*70};const target=repairCamera(g,viewW,viewH,cameraTarget(g,viewW,viewH)),targetZoom=overlay==='title'?.83:target.zoom,scriptedView=started&&(g.garageIntro.active||!!g.story.two?.vehicles.length||g.story.two?.arriveT!=null||g.story.third&&['arrival','panda-pan','panda-return','gate-pan','gate-return'].includes(g.story.trail.phase));if(g.incident&&!g.incident.arrival)recovery.focus(g,camera,reducedMotion.matches);else if(scriptedView||g.incident?.arrival){camera.x=target.x;camera.y=target.y;camera.zoom=targetZoom;}else{camera.zoom+=(targetZoom-camera.zoom)*Math.min(1,dt*3);camera.x+=((started?target.x:p.x)-camera.x)*Math.min(1,dt*5);camera.y+=((started?target.y:p.y)-camera.y)*Math.min(1,dt*5);}camera.x=clamp(camera.x,WORLD_WEST,W);camera.y=clamp(camera.y,0,H);const jx=shake?(Math.random()-.5)*shake:0,jy=shake?(Math.random()-.5)*shake:0;worldShake={x:jx,y:jy};shake=Math.max(0,shake-dt*30);if(switching())Object.assign(camera,switchCamera.short?switchCamera.near(target):switchCamera.pose);ctx.save();ctx.translate(viewW/2+jx,viewH/2+jy);ctx.scale(camera.zoom,camera.zoom);ctx.translate(-camera.x,-camera.y);boroughPainter.paint(ctx,camera,viewW,viewH);
 // Route lines stay on the minimap; local rings identify the actual target.
 const o=objectiveRing(g);
 ctx.strokeStyle='#272b4054';ctx.lineWidth=3.2;ctx.lineCap='round';
 // Cull art only. Every off-screen actor keeps its AI, route and collision body.
 const area=visibleArea(camera,viewW,viewH,130);
 if(winter)drawSnow(ctx,g,camera,viewW,viewH,[...g.traffic,...g.cops,...g.vehicles,...g.bikes,...g.missionVehicles,...cyclists.riders.filter(r=>r.out)]);else drawWetGround(ctx,g,area,reducedMotion.matches);
 beginLighting(ctx,g,g.time,area,input.brake,reducedMotion.matches);
 drawSkidTracks(area);drawAudiSkids(ctx,g);
 if(ctx.night&&o&&Number.isFinite(o.x)&&Number.isFinite(o.y))
  ctx.night.point(o.x,o.y,145,'#fff4ef',.48);
 ctx.still=reducedMotion.matches;drawDebris(ctx,g,area,false);
 drawBoroughDetails(ctx,g,reducedMotion.matches?0:g.time,area,winter?drawMillSnow:null);if(winter){drawYards(ctx,g,area);snowballs.drawForts(ctx,area);drawSnowmen(ctx,area);}drawChipsGround(ctx,g);drawFarmGround(ctx,g,renderTime,camera,viewW,viewH);drawTrackAccess(ctx,g,person);drawStoryProps(ctx,g,renderTime);drawStingGround(ctx,g,renderTime);drawWayfinding(ctx,g.woodenSigns,false);drawSecrets(ctx,g,renderTime);drawTreasureWorld(ctx,g);drawActTwoGround(ctx,area,g,renderTime);drawObjectiveRing(ctx,o,renderTime,{reducedMotion:reducedMotion.matches});drawLunchMarkers(ctx,g,renderTime);drawDriftMarkers(ctx,g,renderTime);drawWildlife(ctx,g,renderTime);if(started)teaBags.draw(ctx,g,renderTime);if(started)drawEnvironmentEggs(ctx,g,person,camera,viewW,viewH,SCENERY_TREES,SCENERY_BUSHES,BUILDINGS);drawOptionalWorld(ctx,g,renderTime,person);drawLivingActors(ctx,g,renderTime,person);
 if(started){townLife.drawBenches(ctx,g,area,person);snowballs.draw(ctx,area,person);}
 // Existing side-activity contacts retain their established locations.
 for(const npc of CAST)if(inArea(area,npc)){person(ctx,npc,npc.color,npc.name==='GRANDMA'?1.1:1.25);if(npc.name==='GRANDMA'){circle(ctx,npc.x+3,npc.y-5,6,'#d8d8ca');circle(ctx,npc.x+4,npc.y-10,4,'#c9cabf');}text(ctx,npc.name,npc.x,npc.y-32,11,'#354e61');}
 sceneActors(ctx,g,area,renderTime,person);for(const npc of townLife.about(g))if(inArea(area,npc)&&dist(npc,g.actor)<1800)person(ctx,npc,npc.color,.95);for(const ped of g.peds)if(!ped.hop?.lift&&inArea(area,ped)){
  ctx.save();ctx.globalAlpha*=ped.fade??1;person(ctx,ped,ped.color,.85);
  if(g.clock.light.canopy)umbrella(ctx,ped,g.clock.light.canopy);ctx.restore();
 }for(const npc of g.adventure.npcs)if(inArea(area,npc)){person(ctx,npc,npc.color,1);if(g.clock.light.canopy)umbrella(ctx,npc,g.clock.light.canopy);}
 if(winter)drawPowder(ctx,g,area,[...g.traffic,...g.cops,...g.vehicles,...g.bikes,...g.missionVehicles,...cyclists.riders.filter(r=>r.out)],reducedMotion.matches);else if(g.clock.light.wet)spray(ctx,g,area,[...g.traffic,...g.cops,...g.vehicles,...g.bikes,...g.missionVehicles]);
 for(const p of g.family.others(g))if(!p.passenger&&inArea(area,p)){ctx.save();ctx.globalAlpha*=p.opacity??1;person(ctx,p,p.color,p.scale);ctx.restore();}if(g.beast)drawWrecks(ctx,g,terrainCarSprite,finaleArea());drawActTwoActors(ctx,g,person,terrainCarSprite,plainCar,area);drawAudiBrothers(ctx,g,person);drawStoryActors(ctx,g,renderTime,person,terrainCarSprite);drawStingActors(ctx,g,renderTime,person,terrainCarSprite);drawFarmActors(ctx,g,renderTime,person);
 // Moving headlight beams can enter the viewport before the vehicle.
 const carArea=ctx.night?visibleArea(camera,viewW,viewH,265):area;
 for(const car of g.traffic)if(inArea(carArea,car))terrainCarSprite(ctx,car);for(const car of g.cops)if(inArea(carArea,car))terrainCarSprite(ctx,car,false,true);
 dandelionPatch(ctx);if(!g.access.sequence?.pet&&!indoorsFromAbove&&!g.family.guise&&!g.pookie.den)rabbitSprite(ctx,g.pookie);
 if(g.beast){g.beast.view=visibleArea(camera,viewW,viewH,0);drawBeastFlames(ctx,g);}for(const car of g.vehicles)if(inArea(area,car)&&!car.crushed&&!car.hoisted&&!(car===g.rs3&&g.story.two?.finale?.airborne))terrainCarSprite(ctx,car,car.type==='rs3');if(g.beast)drawBeastFolk(ctx,g,person,finaleArea());drawRollingSkyline(ctx,g);
 for(const b of g.bikes)if(inArea(area,b)){ctx.save();const ridden=g.onBike&&b===g.bike;if(ridden)ctx.globalAlpha*=ghostOpacity(g.ghostTime);const pose=visualBike(b);if(g.repair&&ridden)repairPose(pose,g.repair,reducedMotion.matches);if(b.type==='moto')g.collisionFX.smoke(b,pose,ridden);drawBicycle(ctx,pose,ridden,g.pookie.following);ctx.night?.vehicle(ctx,pose,b);ctx.restore();}
 drawGloboEncounter(ctx,g,renderTime);if(g.access.sequence)drawBoarding(ctx);else if(!g.riding&&!indoorsFromAbove)person(ctx,g.story.trail.phase==='vault'?{...g.player,y:g.player.y-Math.sin(Math.PI*Math.min(1,g.story.trail.state.elapsed/1.25))*28}:g.player,'#73d3d3',1.1);
 for(const ped of g.peds)if(ped.hop?.lift&&inArea(area,ped))person(ctx,ped,ped.color,.85);
 if(started)cyclists.draw(ctx,area,inArea);drawLocator(ctx,g);
 const officer=g.tackle?.officer||g.incident?.officer||g.footChase?.officer;
 if(officer&&inArea(area,officer))drawOfficer(ctx,officer,person,reducedMotion.matches);
 drawParticles(area);snowballs.drawBalls(ctx);drawFarmCrops(ctx,g,renderTime,camera,viewW,viewH);drawVehicleExplosion(ctx,g.destroyed);drawCharlieFire(ctx,g,renderTime);
 drawRepairs(ctx,g,person,reducedMotion.matches);
 drawStingForeground(ctx,g,renderTime);drawTreeCanopies(ctx,g,camera,viewW,viewH);drawGloboGlimpse(ctx,g,renderTime);drawBoroughForeground(ctx,g,camera,viewW,viewH);if(g.family.enabled)drawNooks(ctx,area,renderTime,g.family);drawWayfinding(ctx,g.woodenSigns,true);drawWorldForeground(ctx,g);drawOverhead(ctx,g,area);if(started)drawLarryOver(ctx,g,renderTime);if(started){drawCanoeOver(ctx,g,area,g.time);drawPizzaOver(ctx,g);drawJobOver(ctx,g);drawCraneOver(ctx,g,person,terrainCarSprite,g.time);}drawWildlife(ctx,g,renderTime,true);seasonAir(ctx,area,g.time,reducedMotion.matches||g.clock.light.sun<.15,1-g.clock.light.cloud);
 drawDebris(ctx,g,area,true);(winter?drawFlurry:drawRain)(ctx,g,area,reducedMotion.matches);drawMist(ctx,g,area,g.time,reducedMotion.matches);drawFarMist(ctx,area,g.time,reducedMotion.matches);shadeWorldPerimeter(ctx,camera,viewW,viewH,W,H);finishLighting(ctx,g);if(started){drawLarryTorches(ctx,g,area);drawCharlieOver(ctx,g);drawFinaleOver(ctx,g,person,gertrude,g.time);}if(winter)drawChristmasGlow(ctx,g.clock.light.dark);else drawFireflies(ctx,g,area,g.time,reducedMotion.matches);drawPoliceSpotlight(ctx,g,renderTime);drawPoliceHelicopter(ctx,g,renderTime);
 ctx.restore();if(g.story.fourth)g.story.audi.setViewport(camera,viewW,viewH);if(g.story.fifth)g.story.sting.setViewport(camera,viewW,viewH);drawMiniMap();
}
let miniBase;
function mapBackground(){
 if(!miniBase){
  miniBase=document.createElement('canvas');miniBase.width=Math.round(MAP_W/5);miniBase.height=1440;
  drawBoroughMap(miniBase.getContext('2d'),miniBase.width,miniBase.height);
 }
 return miniBase;
}
function drawRoute(c,{project},o,full,pixelRatio){
 const size=n=>n*pixelRatio;
 const rt=o.bare?[]:[roadPoint(g.mapActor),...route(roadPoint(g.mapActor),roadPoint(o)),roadPoint(o),o];c.lineWidth=size(full?3.4:2);c.beginPath();rt.forEach((p,i)=>{const q=project(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});if(full){c.save();c.lineJoin=c.lineCap='round';c.lineWidth=size(6.4);c.strokeStyle='#1d2440';c.stroke();c.restore();}c.strokeStyle=o.extra||o===g.adventure.pin?'#8de7d8':'#ff9ebf';c.stroke();const p=project(o);circle(c,p.x,p.y,size(full?8:5),o===g.adventure.pin?'#8de7d8':'#ff96b7','#243a2d');
}
function mapDots(c,view,full=false,pixelRatio=1){
 const project=view.project,o=g.navigationObjective,way=waypoint(g),size=n=>n*pixelRatio;
 const indoorTarget=g.interior&&(o?.room===g.interior||o?.indoor===g.interior);
 if(!indoorTarget&&o&&!o.hideWaypoint&&(!g.free||g.impounded||o?.extra||o?.story)&&o.kind!=='escape'){
  drawRoute(c,view,way?{...o,bare:true}:o,full,pixelRatio);
 }
 if(way)drawRoute(c,view,way,full,pixelRatio);
 const home=g.story.missionMarker;if(home){const p=project(home);circle(c,p.x,p.y,size(full?9:6),'#ff8fbd','#273045');}
 if(g.story.getaway)for(const car of g.missionVehicles){const p=project(car);circle(c,p.x,p.y,size(full?5:4),'#14151d','#f05c77');}
 for(const cop of [...g.cops,g.footChase?.officer]){if(!cop||cop.vacant)continue;const p=project(cop);circle(c,p.x,p.y,size(full?4:3),'#f49eb6');}
 for(const ride of parkedRides(g)){const p=project(ride);circle(c,p.x,p.y,size(full?5:3.2),'#8fb8ff','#26304f');}
 if(g.family.enabled)for(const id of BROTHER_IDS)if(id!==g.family.active){const p=project(g.family.place(g,id));circle(c,p.x,p.y,size(full?6:3.8),LOOKS[id].color,'#fff4e2');}
 for(const job of jobDots(g)){const p=project(job);circle(c,p.x,p.y,size(full?7:4.6),'#ad57ff','#2c1540');}
 const car=project(g.rs3);if(!g.story.two?.stowed)circle(c,car.x,car.y,size(full?6:4),'#fff0e5','#263f34');
}
function mapPlayer(c,view,full=false,pixelRatio=1){const p=view.project(g.mapActor),r=(full?10:7)*pixelRatio;c.save();c.translate(p.x,p.y);c.rotate(g.actor.a);c.lineWidth=1.5*pixelRatio;poly(c,[{x:r,y:0},{x:-r*.7,y:-r*.7},{x:-r*.4,y:0},{x:-r*.7,y:r*.7}],'#8cebe0','#284b3d');c.restore();}

function drawTownMap(c,w,h,full=false,pixelRatio=1){
 const view=mapView(w,h,{actor:g.mapActor,bounds:{width:MAP_W,height:H},full,visibleWidth:lookaheadWidth(viewW,viewH,camera.zoom,w/h),padding:12});
 c.clearRect(0,0,w,h);c.fillStyle='#26283f';c.fillRect(0,0,w,h);c.drawImage(mapBackground(),view.x,view.y,MAP_W*view.scale,H*view.scale);if(!full){mapDots(c,view,false,pixelRatio);drawExplorationFog(c,view,g.exploration);drawStingBossBlip(c,g,view,pixelRatio);mapPlayer(c,view,false,pixelRatio);}return view;
}
function drawMiniMap(){
 const w=Math.round((mini.clientWidth||190)*dpr),h=Math.round((mini.clientHeight||132)*dpr);if(mini.width!==w||mini.height!==h){mini.width=w;mini.height=h;}
 const planned=g.interior&&g.story.two&&PLANNED_ROOMS.has(g.interior);if(planned){const view=drawIndoorMap(mc,w,h,g,dpr),p=view.project(g.player);Object.assign(mini.dataset,{mode:'follow',environment:'indoors',worldX:g.player.x.toFixed(2),worldY:g.player.y.toFixed(2),worldWidth:view.width.toFixed(2),worldHeight:view.height.toFixed(2),markerX:p.x.toFixed(2),markerY:p.y.toFixed(2)});return;}
 const view=g.circuit.active?drawCircuitMap(mc,w,h,g,{full:true,pixelRatio:dpr}):drawTownMap(mc,w,h,false,dpr),actor=g.circuit.active?g.actor:g.mapActor,p=view.project(actor);
 Object.assign(mini.dataset,{mode:g.circuit.active?'overview':'follow',environment:g.circuit.active?'circuit':'town',worldX:actor.x.toFixed(2),worldY:actor.y.toFixed(2),worldWidth:view.width.toFixed(2),worldHeight:view.height.toFixed(2),playableWorldWidth:(viewW/camera.zoom).toFixed(2),playableWorldHeight:(viewH/camera.zoom).toFixed(2),markerX:p.x.toFixed(2),markerY:p.y.toFixed(2)});
}
// The town map, sized for the phone: big enough to push around, with a name on every
// place that has been found. Returns where the player is and where the names go.
function drawPhoneMap(canvas,width,height){
 const racing=g.circuit.active,c=canvas.getContext('2d'),aspect=racing?CIRCUIT.width/CIRCUIT.height:MAP_W/H,ratio=racing?2:1.6;
 const w=Math.round(racing?Math.min(width,height*aspect):Math.max(width*1.45,height*1.55*aspect,900*MAP_W/8000)),h=Math.round(w/aspect);
 canvas.width=w*ratio;canvas.height=h*ratio;canvas.style.width=w+'px';canvas.style.height=h+'px';
 const view=racing?drawCircuitMap(c,canvas.width,canvas.height,g,{full:true}):drawTownMap(c,canvas.width,canvas.height,true),p=view.project(racing?g.actor:g.mapActor),spot={x:p.x/canvas.width,y:p.y/canvas.height};
 if(racing)return spot;
 mapDots(c,view,true,ratio);drawExplorationFog(c,view,g.exploration);drawStingBossBlip(c,g,view,ratio,true);
 const pin=g.adventure.pin;
 // The way to a place that has been picked is drawn in full, fog or no fog.
 if(waypoint(g))drawRoute(c,view,pin,true,ratio);
 const list=placesSeen(g),on=pin&&(mapPlace(pin.place)?.id||'here');
 // A car that is being looked for, or anywhere else with a route, gets a name as well.
 if(on==='here')list.push({id:'here',name:pin.title.replace(/^(Visit|Find) |\.$/g,'').toUpperCase(),at:{x:pin.x,y:pin.y-45}});
 c.save();c.font='700 11.5px system-ui,sans-serif';const places=new Map(list.map(p=>[p.name,p]));
 const names=layoutMapLabels(list.map(p=>{const q=view.project(p.at);return {x:q.x/ratio,y:q.y/ratio-6,text:p.name};}),w,h,15,s=>c.measureText(s).width+8);
 c.scale(ratio,ratio);for(const n of names){const x=n.x+n.w/2,y=n.y+n.h/2;if(Math.hypot(x-n.anchorX,y-n.anchorY)>11){c.strokeStyle='#fce4dcaa';c.lineWidth=1.2;c.beginPath();c.moveTo(n.anchorX,n.anchorY+6);c.lineTo(x,y);c.stroke();}}c.restore();
 mapPlayer(c,view,true,ratio);
 return {...spot,names:names.map(n=>({...n,id:places.get(n.text).id,on:places.get(n.text).id===on}))};
}
// Tea bags use the existing profile save, toast and SFX paths; no gameplay rules.
const teaBags=new TeaBagHunt({note:()=>audio.beep(880,.28,.075,'sine'),save:()=>save(),notify:text=>{toast(text,'tea-bag');toastUntil=performance.now()+2000;},canNotify:()=>!$('toast').classList.contains('show'),hideNotice:()=>{if($('toast').dataset.kind==='tea-bag')$('toast').classList.remove('show');}});
teaBags.ready=teaBags.load().catch(error=>{console.warn('Hidden Tea Bags: '+error.message);return false;});
function stepTeaBags(){const playing=started&&overlay==='game'&&!document.hidden,notifications=playing&&!g.story.controlLocked&&!g.garageIntro.active&&!pendingPhone&&!phoneMessage.open&&!dialog&&!dialogQueue.length&&!deferredDialogs.length&&missionFeedback.remaining<=0&&performance.now()>=bannerUntil&&!g.speech.blocked;teaBags.step(g,{active:playing&&teaBags.image?.complete&&teaBags.image.naturalWidth>0,notifications});}
// The hidden utility owns its own data, camera and inputs. While it is open,
// the existing started guard disables every normal save/visibility callback.
let developerPreviousStarted=false;
const developerMode=installDeveloperMode({logo:document.querySelector('.title-top .wardstar-mark'),menu:$('titleScreen'),canvas,context:ctx,painter:boroughPainter,drawPerson:person,readView:()=>({width:viewW,height:viewH,dpr}),available:()=>overlay==='title'&&!newGameDialog.open&&!document.getElementById('developerMenu'),choose(godMode){started=false;openDeveloperMenu({app:$('app'),godMode,locked:()=>afterMode.ask(),leave(){},build:document.documentElement.dataset.build});},onEnter(){developerPreviousStarted=started;started=false;},onExit(){started=developerPreviousStarted;$('newGame').focus({preventScroll:true});}});
const afterMode=installAfter({canvas,context:ctx,audio,settings:soundSettings,sound:a2Sound,menu:$('titleScreen'),reduced:()=>reducedMotion.matches,readView:()=>({width:viewW,height:viewH,dpr}),free(){boroughPainter.tiles?.clear?.();},halt(){started=false;audio.theme?.stop({fadeOut:1.2});audio.themeVolume=-1;if(audio.pianoTheme?.playing)audio.pianoTheme.stop();}});
// The living town: who is on the road, who is on a bike, and what time it is.
const trafficFlow=new TrafficFlow(),bells=new ChurchBells();let cyclists=new Cyclists();
const playEffect=(kind,options)=>audio.effects?.play(kind,options);
const CART_TRACK={},SLEIGH_TRACK={};
function stepStreets(dt){const view=visibleArea(camera,viewW,viewH,0);trafficFlow.step(g,dt,view);cyclists.step(g,dt,view);stepPlanks(g,cyclists.riders,(kind,options)=>a2Sound.play(kind,options));bells.step(g,dt,playEffect);stepPin(g);}
function loop(t){if(cinematicActive){last=t;requestAnimationFrame(loop);return;}if(afterMode.active){last=t;afterMode.frame(t);requestAnimationFrame(loop);return;}if(developerMode.active){last=t;developerMode.frame(t);requestAnimationFrame(loop);return;}g.aldi.sync();const stingNow=performance.now(),stingDt=(stingNow-stingClock)/1000;stingClock=stingNow;if(started&&!document.hidden&&overlay==='game'){g.story.sting.tickReturn(stingDt,g);if(g.story.fifth)g.story.sting.ageGroup(stingDt,g);processEvents();}if(started&&overlay==='act-two-credits'&&!document.hidden)finaleUI.stepCredits(stingDt);finaleUI.paint(started&&overlay!=='title'&&overlay!=='intro'?g.story.two?.finale?.look:null);finaleUI.caption(started&&overlay==='game'?g.story.two?.finale?.caption:null);if(started&&overlay==='sting-credits'&&!document.hidden){g.story.sting.state.elapsed+=stingDt;stingUI.stepCredits(stingDt,true);}advanceObjectiveNotice();const lunchNow=performance.now();tickLunch(g,(lunchNow-lunchClock)/1000,{playing:started&&!document.hidden,overlay});lunchClock=lunchNow;const dt=Math.min((t-last)/1000||.016,.05);const elapsed=Math.max(0,Math.min(.25,(t-last)/1000||0));if(started&&!document.hidden&&!g.incidentLocked)g.clock.update(elapsed,['game','switch'].includes(overlay));
 last=t;renderTime=t/1000;titleTime+=dt;syncAmbientPresentation();if(started&&overlay==='game'&&!document.hidden){
 input=g.incidentLocked||touring()?{}:currentInput();g.step(dt,input,elapsed);stepPhotos(dt);
 if(!g.incidentLocked){stepOptionalContent(g);stepDrift(g);}
 if(g.story.two?.finale)a2Sound.warm(NIGHT);
 stepCrowd(g,dt);townLife.step(g,dt,visibleArea(camera,viewW,viewH,130));stepSnowmen(g,dt,visibleArea(camera,viewW,viewH,60));snowballs.step(g,dt,visibleArea(camera,viewW,viewH,130));stepStreets(dt);
 processEvents();
 if(g.incident&&!g.incident.arrival)renderTime=(g.incident.originTime??=renderTime)+g.incident.elapsed;
}HER_CLOTHES.home=!!(g.story.two?.done||['lunch','credits'].includes(g.story.two?.finale?.phase));{const k=started&&g.story.two?.finale?.cartTrack;if(k)runners(CART_TRACK,k.x,k.y+3);const s=started&&!g.interior&&g.story.two?.worth.track;if(s)runners(SLEIGH_TRACK,s.x,s.y,20,s.a);}{const q=g.story.two?.quest,on=started&&overlay==='game'&&!document.hidden&&q?.id==='larryjob',cab=started&&overlay==='game'&&!document.hidden&&q?.cab?q:null;a2Sound.loop('craneIdle',!!cab,{level:.2});a2Sound.loop('craneRun',!!cab&&q.yard.rig.work>.16&&!q.yard.stuck?.some(s=>s.t<s.d),{level:.34});a2Sound.loop('magnetHum',!!cab&&(q.yard.jam>.2||!!q.yard.rig.held),{level:q?.yard?.jam>.2?.42:.2});a2Sound.loop('plant',on&&(['chase','trap'].includes(q.phase)||q.phase==='dash'&&g.story.two.site?.machines.some(m=>!m.empty)),{level:.3});}{const q=g.story.two?.quest,hum=q?.pizza?q.hum:g.wildlife.east?.wasped(g)&&!q&&g.wildlife.east.wasp.level>.01?{level:g.wildlife.east.wasp.level,rate:1}:null,on=started&&['game','dialog'].includes(overlay)&&!document.hidden&&!!hum;a2Sound.loop('waspBuzz',on,{level:hum?.level||0});if(on)a2Sound.tune('waspBuzz',hum.level,hum.rate||1);}paintTour();a2Sound.loop('cartRoll',started&&overlay==='game'&&!document.hidden&&!!g.story.two?.finale?.wheeling,{level:.34});if(started&&overlay==='switch'&&!document.hidden)stepSwitch(dt);uiClock+=dt;if(uiClock>.10){uiClock=0;if(started)updateHUD();}if(overlay==='game'&&wildlifeNotices.length&&t>wildlifeNoticeAfter){toast('New creature discovered · '+ALL_SPECIES[wildlifeNotices.shift()].name,'wildlife');wildlifeNoticeAfter=t+3800;}if(t>toastUntil)$('toast').classList.remove('show');if(t>bannerUntil)$('banner').classList.remove('show');paintAssist();const laptopNow=performance.now();laptopUI.step((laptopNow-laptopClock)/1000,started&&overlay==='laptop'&&!document.hidden);laptopClock=laptopNow;const phoneNow=performance.now();phoneMessage.step((phoneNow-phoneClock)/1000,started&&overlay==='phone'&&!document.hidden);phoneClock=phoneNow;if(overlay==='phone'&&!document.hidden){
 phoneMessage.motion?.clock?.(g.clock.text);
 if(handset.active){handset.clock();if(!phoneMessage.motion)handset.snake?.step(dt);}
 else if(!phoneMessage.motion){lunchPhone.step(g);completionPhone.step(g);}
}paintVehicleNotices(dt);if(g.circuit.active)paintExpansionHUD();const feedbackNow=performance.now();oddFeedback.step((feedbackNow-missionFeedbackClock)/1000,started&&overlay==='game'&&!document.hidden);missionFeedback.step((feedbackNow-missionFeedbackClock)/1000,started&&overlay==='game'&&!document.hidden);missionFeedbackClock=feedbackNow;presentation.step(dt,{g,playing:started&&overlay==='game'&&!document.hidden,clear:!g.incidentLocked&&!g.story.controlLocked&&!g.garageIntro.active&&!g.custody.active&&missionFeedback.remaining<=0&&oddFeedback.remaining<=0&&!dialog&&!dialogQueue.length,toast:$('toast').classList.contains('show'),reduced:reducedMotion.matches,audio,cutscene:!started||document.hidden?null:(overlay==='game'||overlay==='dialog'||overlay==='scene'&&sceneLayer.clear)?(g.story.controlLocked&&!g.story.two?.quest?.quick||g.garageIntro.active)&&!g.incidentLocked&&!g.custody.active:null});if(!started||overlay==='title'||overlay==='intro')presentation.hide();audio.update(dt);{const live=started&&!document.hidden;podSound.step(dt,g,g.story.two?.quest,live&&!audio.muted&&['game','dialog','scene'].includes(overlay));paintCash($('hud'),$('app'),g,live&&!menuOverlay(),reducedMotion.matches);}vanChimes.step(dt,g.story.two?.quest,started&&!document.hidden&&!audio.muted&&['game','dialog','scene'].includes(overlay));introStep(dt);syncAmbientPresentation();const speechNow=performance.now();if(started&&overlay==='game'&&!document.hidden)g.speech.step((speechNow-speechClock)/1000,g);speechClock=speechNow;pumpNarrative();const reaction=g.speech.active;if(started&&!document.hidden&&reaction?.speaker==='Dad'&&reaction.text==='What?!'&&g.story.sting.phase==='dad-what'&&!g.speech.blocked&&overlay==='game'&&reaction!==dadReaction){dadReaction=reaction;shake=reducedMotion.matches?0:16;audio.effects?.play('grandmaReveal');}if(queueCompletion(g,completionSafe()))processEvents();if(started)givePodmobile();if(!g.incidentLocked)stepTeaBags();if(completionFireworks.step()){setOverlay('game');save();canvas.focus();}if(started&&overlay==='scene'&&!document.hidden){if(sceneLayer.clear)townLife.step(g,dt,visibleArea(camera,viewW,viewH,130));sceneLayer.step(dt);}if(started&&overlay==='dialog'&&!document.hidden)g.story.two?.idle(dt,g);if(started&&!document.hidden&&!handset.snake?.view&&(overlay!=='scene'||sceneLayer.clear))(switching()?renderSwitch:worldRender)(g.incident&&!g.incident.arrival?dt*.17:dt);g.pursuitViewport={...camera,width:viewW,height:viewH};if(started&&overlay==='game'&&!g.incidentLocked&&g.inCar&&!g.repair&&!g.destroyed)drawLaunchGauge(ctx,{assist:g.assist,vehicle:g.car,camera,width:viewW,height:viewH,time:renderTime,reducedMotion:reducedMotion.matches});if(started&&overlay==='game'&&!g.incidentLocked&&g.inCar&&g.activeVehicle==='clio')drawAldiWarning(ctx,g.aldi,{vehicle:g.car,camera,width:viewW,height:viewH,reducedMotion:reducedMotion.matches});if(started&&overlay==='game'&&!g.incidentLocked&&g.beast?.boot)drawAldiWarning(ctx,{active:true,age:g.beast.boot.t},{vehicle:g.car,camera,width:viewW,height:viewH,reducedMotion:reducedMotion.matches,text:'Beast mode activated!',colour:'#ffb52e',grow:1.55});paintAmbient();paintPursuit();paintPhoneAlert();stingUI.render(g,{visible:started&&['game','sting-prompt'].includes(overlay),boss:g.story.fifth&&g.story.sting.phase==='takedown'?g.story.sting.boss:null,remaining:g.story.fifth&&g.story.sting.timed?g.story.sting.state.remaining:null,camera,width:viewW,height:viewH,shake:worldShake});lunchPhone.renderTimer(stingUI,g,{visible:started&&['game','dialog'].includes(overlay),camera,width:viewW,height:viewH});const fade=g.story.two?g.story.two.fade:g.story.fifth?g.story.sting.fade:g.story.fourth?g.story.audi.fade:0;$('missionFade').hidden=!started||fade<=0||['scene','title','intro','tutorial'].includes(overlay);$('missionFade').style.opacity=String(fade);ctx.setTransform(dpr,0,0,dpr,0,0);completionFireworks.draw(ctx,viewW,viewH);recovery.paint(g,started&&overlay==='game',reducedMotion.matches);requestAnimationFrame(loop);}
touchGuard=new TouchGuard($('app'),{
 acceptOutside(e){
  return touch&&overlay==='game'&&Array.from(e.changedTouches||[]).some(t=>stick.accepts(t.clientX,t.clientY));
 },
 pick(target,x,y){
  const el=target?.nodeType===1?target:target?.parentElement;
  if(overlay==='game'&&!el?.closest('button,input,select,textarea,#drivingPad')&&onBrother(x,y))return {kind:'hold',assist:'brother'};
  if(overlay==='game'&&g.onBike&&el?.closest('#wheelieButton'))return {kind:'hold',assist:'wheelie'};
  if(overlay==='game'&&g.inCar&&g.boostVehicle&&el?.closest('#boostButton'))return {kind:'hold',assist:'boost'};
  if(overlay==='game'&&touch&&!el?.closest('button,input,select,textarea,#drivingPad')&&stick.accepts(x,y))return {kind:'stick'};
  if(overlay==='game'&&g.riding&&el?.closest('#drivingPad'))return {kind:'pedal',mode:el.closest('[data-input]')?.dataset.input||null};
  return {kind:'ui',button:el?.closest('button,#phoneComposer')||null,scroller:scrollContainer(el,$('app'))};
 },
 begin(s,x,y){
  if(movementLocked()||g.custody.active)return false;
  if(s.kind==='hold')return s.assist==='brother'?beginBrotherHold(s,x,y):s.assist==='boost'?beginBoost(s.id):beginWheelie(s.id);
  if(s.kind==='pedal')return beginPedal(s.id,x,y,s.mode);
  if(stick.begin(s.id,x,y,g.riding)){audio.init();paintStick();return true;}return false;
 },
 move(s,x,y){
  if(s.assist==='brother'){moveBrotherHold(s,x,y);if(s.kind==='hold')return;}
  if(s.kind==='hold')return;
  if(s.kind==='pedal'){movePedal(s.id,x,y);return;}
  if(stick.move(s.id,x,y,g.riding)){stickZone.dataset.lastAxisX=stick.axisX.toFixed(3);stickZone.dataset.lastAxisY=stick.axisY.toFixed(3);paintStick();}
 },
 end(s,cancelled){if(s.kind==='hold'){if(s.assist==='brother')switchGesture.end(s.id,cancelled,s.x,s.y);else if(s.assist==='boost')endBoost(s.id);else endWheelie(s.id);}else if(s.kind==='pedal')endPedal(s.id,cancelled);else if(stick.end(s.id))paintStick();},
 canActivate(button,x,y){const r=button.getBoundingClientRect();return !button.disabled&&button.getClientRects().length>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;},
 activate(button){button.click();}
}).install();
document.fonts?.load('27px "Village Hand"').catch(()=>{});
setOverlay('intro');
const consumeLaunch=()=>{const el=$('introScreen'),intent=el.dataset.launchIntent;delete el.dataset.launchIntent;if(intent==='begin')beginIntro();};
$('introScreen').addEventListener('launch-intent',consumeLaunch);consumeLaunch();
window.addEventListener('pageshow',()=>introSequence.step());document.addEventListener('visibilitychange',()=>{if(!document.hidden)introSequence.step();});
requestAnimationFrame(loop);
