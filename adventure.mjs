import {cleanInteriorDiscoveries,cleanItemDiscoveries} from './completion-discoveries.mjs?v=151';
import {cleanChips} from './chips-easter-egg.mjs?v=148';
import {cleanThomas} from './thomas-drift.mjs?v=151';
import {cleanCelebration} from './completion-state.mjs?v=151';
import {cleanLunch} from './sunday-lunch.mjs?v=151';
import {ODD_JOBS} from './odd-jobs.mjs?v=118';
import {cleanTeaBagIds} from './tea-bags.mjs?v=148';
import {sayAmbient,ageAmbient} from './speech.mjs?v=149';
import {TRACK_ACCESS_VERSION,TRACK_RESPECT} from './track-access.mjs?v=148';
import {HOME,GRANDMA_DOOR,SCHOOL_DOOR,SUB_DOOR,MARKET_DOOR,LEWIS,ISAAC,REPAIR,CROSS} from './borough-layout.mjs?v=148';
import {INTERIORS,INTERACT_REACH,roomSpot} from './interiors.mjs?v=151';
import {VEHICLE_IDS} from './vehicles.mjs?v=151';
import {CIRCUIT_GATE,LAP_TARGETS,TRACK_LAYOUT,CIRCUIT,CIRCUIT_START_ID,retimeLapRecord,RACE_IDS} from './circuit.mjs?v=151';
import {roads,pointOnRoad} from './terrain.mjs?v=148';
import {ambientPedestrians} from './ambient-dialogue.mjs?v=151';
import {cleanSpecies} from './compendium.mjs?v=148';
import {inventoryItem,pickupLine} from './inventory.mjs?v=151';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),copy=v=>JSON.parse(JSON.stringify(v));
export const MEDALS=['none','bronze','silver','gold'];
export const LIVERIES={orange:{name:'Papaya original',body:'#ef8e32',light:'#f9b361'},mint:{name:'Nene mint',body:'#65cbb9',light:'#c1ffe4'},sunset:{name:'Sunset runner',body:'#dd78a9',light:'#ffd0ad'},ghost:{name:'Best lap replay',body:'#b1e9ef',light:'#e5ffff'}};
export const COSMETICS=[{id:'orange',type:'livery',name:'Papaya original',need:'Always yours.'},{id:'mint',type:'livery',name:'Nene mint',need:'Earn silver in the Huxlow kit hunt.'},{id:'sunset',type:'livery',name:'Sunset runner',need:'Earn gold on either circuit record.'},{id:'W90TJB',type:'plate',name:'W90 TJB',need:'Gertrude’s original plate.'},{id:'SUBBOOST',type:'plate',name:'SUBBOOST',need:'Earn silver on a delivery run.'},{id:'SUNDAY1',type:'plate',name:'SUNDAY1',need:'Earn gold on Grandma’s errands.'},{id:'SIDEWAYS',type:'plate',name:'SIDEWAYS',need:'Earn gold in Sunset Slide.'}];
export const SECRETS=[];
export const DISCOVERIES={
 bicycle:{title:'Mountain Bike',text:'A familiar mountain bike. Dad may have fixed the puncture.'},
 hiroji:{title:'Heroji',text:'Indian food, familiar faces and Ravi behind the bar. Charlie’s definition of mild is on file.'},
 home:{title:'Home',text:'Home. Gertrude’s parking space. The beginning of every questionable plan.'},huxlow:{title:'Huxlow',text:'Lewis’s unofficial office. Isaac’s lost-property black hole.'},lakes:{title:'The lakes',text:'Woodland trails, quiet water and a good reason to leave the car behind.'},grandma:{title:'Grandma’s house',text:'Sunday lunch. One o’clock. A non-negotiable appointment.'},garage:{title:'Ward Autos',text:'Keeping the borough’s most questionable vehicles together.'},club:{title:'Whilton Mill',text:'A gated motor club northeast of the Cross. Earn 15 Respect and speak to the attendant for permanent access. Lap records belong to the driver who earns them.'},
 skyline:{title:'The silver Skyline',text:'Nissan Skyline GT-R R34. Silver paint, blue stripes and two very busy turbos.'},
 kart:{title:'The little single-seater',text:'Wardstar Kart. One seat, one gear and absolutely no roof. Found at the motor club.'},motocross:{title:'The woodland two-stroke',text:'A little motocross bike tucked away at the end of a trail. Mud is strongly encouraged.'},
 clio:{title:'Grandma’s red Clio',text:'Renault Clio. Sunday-lunch transport. Apparently 28.67 seconds is considered taking it easy.'},panda:{title:'Bambi · Fiat Panda',text:'Bambi. Perfect for the twisty roads of Como… or Irthlingborough. Hold BOOST / F for a burst of speed, then give it a moment to recharge. It loves the rough stuff.'},
 subshop:{title:'2sub2way',text:'Toasted subs, a very specific recipe and a surprisingly busy delivery round.'},f1:{title:'The orange single-seater',text:'Charlie has found something gloriously unsuitable for the school run.'},pookie:{title:'Pookie',text:'A tiny bunny with very clear priorities.'},flowers:{title:'Yellow dandelions',text:'A handful of flowers. Charlie has excellent taste in weeds.'},
 muntjac:{title:'A quiet hello',text:'Charlie greeted the muntjac. A little patience goes a long way.'},crossCave:{title:'Beneath the Cross',text:'A tiny door. A surprisingly large secret. Remember the ladder.'},
 ...Object.fromEntries(SECRETS.map(s=>[s.id,{title:s.title,text:s.text}]))
};
export const AMBIENT_NPCS=[{id:'mick',x:4730,y:2100,a:0,color:'#c0a4bb',line:'That exhaust is definitely not standard.'},{id:'terry',x:4760,y:2140,a:Math.PI,color:'#87b9b0',line:'Neither is his explanation to his dad.'},{id:'sid',x:3720,y:1130,a:0,color:'#c5ad83',line:'Isaac: please collect your lost property. All of it.'}];
const stops=[['home',HOME],['huxlow',SCHOOL_DOOR],['lakes',ISAAC],['grandma',GRANDMA_DOOR],['garage',REPAIR],['club',CIRCUIT_GATE]];
export const DISCOVERY_POINTS=Object.fromEntries([...stops,['hiroji',INTERIORS.hiroji.door],['subshop',SUB_DOOR],...SECRETS.map(s=>[s.id,{x:s.x,y:s.y}])]);
const G=roomSpot('grandma','grandma'),M=roomSpot('market','market'),S=roomSpot('subshop','sub');
const target=(x,y,title,hint,item=null,indoor=false)=>({x,y,title,hint,item,indoor:indoor===true?'subshop':indoor,extra:true,mission:0,kind:'extra'});
export const JOBS={}; // Retired registrations; the reusable job framework remains below.
export const RALLY_START={x:2430,y:4220};
export const RALLY_GATES=[{x:3620,y:4280},{x:4200,y:4720},{x:3550,y:5250},{x:3330,y:5350},{x:1970,y:5260},{x:1990,y:4400},RALLY_START];
export const DRIFT_START=pointOnRoad(roads.find(r=>r.id==='riverside-sweeps'),.3);
export const ACTIVITIES=[];
function cleanRecords(raw){
 const records={};for(const type of RACE_IDS){const r=raw?.[type];if(!r||!Number.isFinite(r.seconds)||r.seconds<=5||r.seconds>600)continue;const samples=(Array.isArray(r.samples)?r.samples:[]).slice(0,5001).filter(v=>Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<=r.seconds+.1&&v[1]>0&&v[1]<CIRCUIT.width&&v[2]>0&&v[2]<CIRCUIT.height);if(samples.length>=2&&samples.every((v,i)=>!i||v[0]>=samples[i-1][0]))records[type]={seconds:r.seconds,samples,replayReady:r.replayReady!==false,sectors:(Array.isArray(r.sectors)?r.sectors:[]).filter(Number.isFinite).slice(0,5)};}return records;
}
function cleanProfile(raw={}){
 const data={version:2,garageIntroSeen:false,respect:0,missionAwards:{},wildlifeSeen:[],treasureStage:0,circuitLayout:TRACK_LAYOUT,circuitStart:CIRCUIT_START_ID,discoveries:[],completed:{},records:{},previousCircuitRecords:{},unlocks:['orange','W90TJB'],equipped:{livery:'orange',plate:'W90TJB'},circuitUnlocked:false,circuitAccess:null,subCustomer:false,replay:true,wheelieRecords:{bicycle:0,motocross:0}};
 data.kylianState=['missing','carried','home'].includes(raw?.kylianState)?raw.kylianState:'missing';
 data.fountainStep=Number.isInteger(raw?.fountainStep)?Math.max(0,Math.min(4,raw.fountainStep)):0;
 data.oddJobsAccepted=[...new Set((Array.isArray(raw?.oddJobsAccepted)?raw.oddJobsAccepted:[]).filter(id=>ODD_JOBS[id]))];
 data.oddJobRewards=[...new Set((Array.isArray(raw?.oddJobRewards)?raw.oddJobRewards:[]).filter(id=>ODD_JOBS[id]))];
 if(data.kylianState==='home'){if(!data.oddJobsAccepted.includes('kylian'))data.oddJobsAccepted.push('kylian');if(!data.oddJobRewards.includes('kylian'))data.oddJobRewards.push('kylian');data.completed.kylian={medal:'none',value:0,count:1};}
 data.sundayLunch=cleanLunch(raw?.sundayLunch);
 data.thomasDrift=cleanThomas(raw?.thomasDrift);
 data.completionCelebration=cleanCelebration(raw?.completionCelebration);data.completionCelebrationTwo=cleanCelebration(raw?.completionCelebrationTwo,4,24);data.podmobile={derby:raw?.podmobile?.derby===true};
 data.hiddenTeaBags=cleanTeaBagIds(raw?.hiddenTeaBags);
 data.interiorsDiscovered=cleanInteriorDiscoveries(raw?.interiorsDiscovered);
 data.itemsDiscovered=cleanItemDiscoveries(raw?.itemsDiscovered);
 data.chipsLost=cleanChips(raw?.chipsLost);
 data.cleanRaceVictory=raw?.cleanRaceVictory===true;
 data.garagePageOrder=[...new Set((Array.isArray(raw?.garagePageOrder)?raw.garagePageOrder:[]).filter(id=>[...VEHICLE_IDS,'bicycle','motocross'].includes(id)))];
 data.environmentEggs=[...new Set((Array.isArray(raw?.environmentEggs)?raw.environmentEggs:[]).filter(id=>['chips','fishing','lakes-loner','kylian-owner'].includes(id)))];
 if(!raw||typeof raw!=='object')return data;
 data.respect=Number.isFinite(raw.respect)?Math.max(0,Math.min(1000000000,Math.floor(raw.respect))):0;data.missionAwards=Object.fromEntries(Object.entries(raw.missionAwards||{}).filter(([id,n])=>/^[a-z0-9-]{1,80}$/.test(id)&&Number.isFinite(n)&&n>=0&&n<=1000000));
 data.discoveries=[...new Set((Array.isArray(raw.discoveries)?raw.discoveries:[]).filter(id=>Object.hasOwn(DISCOVERIES,id)))];
 data.wildlifeSeen=cleanSpecies([...(Array.isArray(raw.wildlifeSeen)?raw.wildlifeSeen:[]),...(data.discoveries.includes('muntjac')?['muntjac']:[]),...(data.discoveries.includes('pookie')?['rabbit']:[])]);
 const currentLayout=raw.circuitLayout===TRACK_LAYOUT;
 for(const id of [...Object.keys(ODD_JOBS),...RACE_IDS.map(id=>'circuit-'+id)]){if(id.startsWith('circuit-')&&!currentLayout)continue;const r=raw.completed?.[id];if(r&&MEDALS.includes(r.medal)&&Number.isFinite(r.value)&&r.value>=0)data.completed[id]={medal:r.medal,value:r.value,count:Math.max(1,Math.min(99999,Math.floor(r.count)||1))};}
 data.records=currentLayout?cleanRecords(raw.records):{};
 if(currentLayout&&raw.circuitStart!==CIRCUIT_START_ID)for(const type of RACE_IDS)if(data.records[type])data.records[type]=retimeLapRecord(data.records[type],type);
 data.previousCircuitRecords={...cleanRecords(raw.previousCircuitRecords),...(!currentLayout?cleanRecords(raw.records):{})};
 data.unlocks=[...new Set([...data.unlocks,...(Array.isArray(raw.unlocks)?raw.unlocks:[]).filter(id=>COSMETICS.some(c=>c.id===id))])];
 for(const key of ['livery','plate'])if(data.unlocks.includes(raw.equipped?.[key])&&COSMETICS.some(c=>c.id===raw.equipped[key]&&c.type===(key==='livery'?'livery':'plate')))data.equipped[key]=raw.equipped[key];
 for(const id of ['bicycle','motocross']){const n=raw.wheelieRecords?.[id];if(Number.isFinite(n)&&n>=0&&n<=1000000)data.wheelieRecords[id]=n;}
 data.garageVehicles=(Array.isArray(raw.garageVehicles)?raw.garageVehicles:[]).filter(id=>[...VEHICLE_IDS,'bicycle','motocross'].includes(id));data.garageUnlocked=raw.garageUnlocked===true;data.garageTutorialSeen=raw.garageTutorialSeen===true;data.garageIntroSeen=raw.garageIntroSeen===true||raw.garageIntroSeen===undefined&&(raw.garageTutorialSeen===true||data.discoveries.some(id=>[...VEHICLE_IDS,'bicycle','motocross'].includes(id)&&id!=='rs3'));data.treasureStage=Number.isInteger(raw.treasureStage)?Math.max(0,Math.min(4,raw.treasureStage)):0;data.skylineRelease=raw.skylineRelease;data.exploration=raw.exploration;data.circuitAccess=raw.circuitAccess===TRACK_ACCESS_VERSION?TRACK_ACCESS_VERSION:null;data.circuitUnlocked=raw.circuitUnlocked===true&&data.circuitAccess===TRACK_ACCESS_VERSION;data.subCustomer=raw.subCustomer===true;data.replay=raw.replay!==false;return data;
}
export class Adventure {
 constructor(profile=null,job=null){this.data=cleanProfile(profile);this.job=null;this.challenge=null;this.pin=null;this.encounterClock=0;this.discoTime=0;this.npcs=AMBIENT_NPCS.map(p=>({...p,barkTime:0,barkDelay:0}));this.ambientClock=15;this.ambientIndices={};this.ambientSequence=0;if(job&&JOBS[job.id]&&Number.isInteger(job.step)&&job.step>=0&&job.step<JOBS[job.id].targets.length)this.job={id:job.id,step:job.step,elapsed:Number.isFinite(job.elapsed)?Math.max(0,job.elapsed):0};}
 acceptOddJob(id,g){if(!ODD_JOBS[id]||this.data.oddJobsAccepted.includes(id))return false;this.data.oddJobsAccepted.push(id);g.emit('save');return true;}
 completeOddJob(id,g){if(!ODD_JOBS[id]||this.data.oddJobRewards.includes(id))return false;this.acceptOddJob(id,g);this.data.completed[id]={medal:'none',value:0,count:1};this.data.oddJobRewards.push(id);this.data.respect+=5;g.emit('oddJobComplete',{title:ODD_JOBS[id].title,respect:5,totalRespect:this.data.respect});g.emit('save');return true;}
 snapshot(){return {profile:copy(this.data),job:this.job?{...this.job}:null};}
 get busy(){return !!(this.job||this.challenge);}
 discover(id,g){if(!Object.hasOwn(DISCOVERIES,id)||this.data.discoveries.includes(id))return false;this.data.discoveries.push(id);g?.garage?.unlock(id,g);g?.emit('discovery',{id,title:DISCOVERIES[id].title,notify:id!=='club'});g?.emit('save');return true;}
 available(id){return id!=='subs'||this.data.subCustomer;}
 jobTarget(g){const t=JOBS[this.job.id].targets[this.job.step];return t.indoor==='grandma'&&g.story?.sting.state.grandmaArrested?{...t,x:575,y:247,indoor:'police',hint:'Speak to Grandma by the holding cell at Borough Police.'}:t;}
 objective(g){
  if(this.job){const j=JOBS[this.job.id],t=this.jobTarget(g),door=t.indoor&&g.interior!==t.indoor?INTERIORS[t.indoor].door:null;return {...t,...(door?{...door,title:'Enter '+INTERIORS[t.indoor].name+'.'}:{}),tag:j.name,progress:this.job.step/j.targets.length};}
  if(this.challenge){const c=this.challenge;if(c.id==='lakes'){const p=c.running?RALLY_GATES[c.gate]:RALLY_START;return {...p,extra:true,mission:0,kind:'checkpoint',title:c.running?`Borough Loop · gate ${c.gate+1} / ${RALLY_GATES.length}`:'Borough Loop · reach the start.',hint:c.running?'Follow the mint markers on the minimap around the neighbourhood.':'Get in a car and reach the mint start marker on the minimap.',tag:'BOROUGH LOOP',progress:c.gate/RALLY_GATES.length};}return {...DRIFT_START,extra:true,mission:0,kind:c.running?'drift':'drive',title:c.running?`Sunset Slide · ${Math.ceil(Math.max(0,30-c.elapsed))} seconds`:'Sunset Slide · reach the start.',hint:c.running?`${Math.floor(c.score)} points · link slides on the winding road’s tarmac.`:'Bring a car to the winding road. DRIFT plus steering starts a slide.',tag:'SUNSET SLIDE',progress:c.elapsed/30};}
  return this.pin?{...this.pin,extra:true,mission:0,kind:'drive',tag:'YOUR PIN',progress:0}:null;
 }
 start(id,g){
  if(['lakes','drift','circuit'].includes(id))return false;
  if(this.busy){g.emit('toast',{text:'Finish or end your current optional activity first.'});return false;}
  if(g.arrested||g.impounded||g.circuit.active)return false;
  if(!this.available(id))return false;
  if(id==='circuit'){this.pin={...CIRCUIT_GATE,title:'Visit Whilton Mill.',hint:'Speak to the attendant at the club entrance. Access requires 15 Respect.'};}
  else if(JOBS[id]){this.job={id,step:0,elapsed:0};this.pin=null;}
  else if(['lakes','drift'].includes(id)){if(g.wanted){g.emit('toast',{text:'Lose the police before starting a driving challenge.'});return false;}this.challenge={id,running:false,elapsed:0,gate:0,score:0,combo:0};this.pin=null;}
  else return false;
  g.emit('toast',{text:id==='circuit'?'Club gate pinned.':`${ACTIVITIES.find(a=>a.id===id).title} · optional route selected.`});g.emit('save');return true;
 }
 cancel(g){this.job=null;this.challenge=null;this.pin=null;g.emit('toast',{text:'Optional activity ended. The main story is ready when you are.'});g.emit('save');}
 canAct(g){if(!this.job||g.circuit.active||g.inCar)return false;const t=this.jobTarget(g);return (!t.indoor?!g.interior:g.interior===t.indoor)&&distance(g.player,t)<(t.indoor?INTERACT_REACH:85);}
 actionLabel(g){if(!this.canAct(g))return '';return this.job.step===0?'COLLECT JOB':this.job.step===JOBS[this.job.id].targets.length-1?'FINISH JOB':'COLLECT / DELIVER';}
 act(g){
  if(!this.canAct(g))return false;const job=this.job,j=JOBS[job.id],picked=j.targets[job.step].item;
  if(job.step===0)g.emit('extraDialog',{lines:[[j.giver,'OPTIONAL / '+j.name.toUpperCase(),j.intro||j.description,...(picked?[{item:picked}]:[])]]});
  else{g.emit('pickup');if(picked)g.emit('extraDialog',{lines:[pickupLine(picked,'Collected: '+inventoryItem(picked).name+'. Best keep this safe.')]});}
  job.step++;
  if(job.step>=j.targets.length){const medal=job.elapsed<=j.gold?'gold':job.elapsed<=j.silver?'silver':job.elapsed<=j.bronze?'bronze':'none';this.award(job.id,medal,job.elapsed,g);g.emit('extraDialog',{lines:[[j.giver,'JOB COMPLETE',j.outro||'Thanks for your help.']]});g.emit('banner',{small:`OPTIONAL JOB · ${medal.toUpperCase()}`,big:j.name});this.job=null;}
  g.emit('save');return true;
 }
 award(id,medal,value,g){
  const old=this.data.completed[id],better=!old||(id==='drift'?value>old.value:value<old.value),rank=Math.max(MEDALS.indexOf(old?.medal||'none'),MEDALS.indexOf(medal));
  this.data.completed[id]={medal:MEDALS[rank],value:better?value:old.value,count:(old?.count||0)+1};
  const earned=[];if(id==='drift'&&rank>=3)earned.push('SIDEWAYS');if(id.startsWith('circuit-')&&rank>=3)earned.push('sunset');
  for(const item of earned)if(!this.data.unlocks.includes(item)){this.data.unlocks.push(item);g.emit('reward',{name:COSMETICS.find(c=>c.id===item).name});}
  g.emit('save');
 }
 recordLap(result,g){if(!result.valid)return false;this.discover(result.vehicle,g);const old=this.data.records[result.vehicle],best=!old||result.seconds<old.seconds;
  if(best)this.data.records[result.vehicle]={seconds:result.seconds,samples:result.samples,sectors:result.sectors};
  const t=LAP_TARGETS[result.vehicle],medal=result.seconds<=t.gold?'gold':result.seconds<=t.silver?'silver':result.seconds<=t.bronze?'bronze':'none';this.award('circuit-'+result.vehicle,medal,result.seconds,g);
  g.emit('lap',{seconds:result.seconds,best,vehicle:result.vehicle,medal});return best;
 }
 equip(id,g){const item=COSMETICS.find(c=>c.id===id);if(!item||!this.data.unlocks.includes(id))return false;this.data.equipped[item.type==='livery'?'livery':'plate']=id;g.emit('save');return true;}
 secretNear(g){return !g.inCar&&!g.interior&&!g.circuit.active?SECRETS.find(s=>distance(s,g.player)<65):null;}
 secretAct(g){const s=this.secretNear(g);if(!s)return false;this.discover(s.id,g);if(s.id==='disco'){this.discoTime=12;g.emit('disco');}g.emit('extraDialog',{lines:[['Charlie',s.title.toUpperCase(),s.line]]});return true;}
 horn(g){if(g.speech?.blocked||this.encounterClock>0||g.circuit.active)return;const p=g.peds.find(p=>distance(p,g.actor)<180);if(p){sayAmbient(p,'We heard you the first time, mate.');this.encounterClock=10;}}
 update(dt,g){
  this.encounterClock=Math.max(0,this.encounterClock-dt);this.discoTime=Math.max(0,this.discoTime-dt);for(const p of [...g.peds,...this.npcs,...g.living.locals,...g.living.workers]){ageAmbient(p,dt,g);}
  if(g.circuit.active)return;
  ambientPedestrians(dt,g,this);
  if(!g.interior){for(const [id,p] of stops)if(distance(p,g.mapActor)<140)this.discover(id,g);

  }
  if(this.job)this.job.elapsed+=dt;
  const c=this.challenge;if(!c)return;
  if(!c.running){const start=c.id==='lakes'?RALLY_START:DRIFT_START;if(g.inCar&&distance(g.car,start)<95){c.running=true;c.elapsed=0;g.emit('toast',{text:c.id==='lakes'?'Borough Loop started. Seven gates.':'Sunset Slide started. Thirty seconds.'});}return;}
  c.elapsed+=dt;
  if(c.id==='lakes'){
   if(g.inCar&&distance(g.car,RALLY_GATES[c.gate])<85){c.gate++;g.emit('pickup');if(c.gate===RALLY_GATES.length){const medal=c.elapsed<=70?'gold':c.elapsed<=95?'silver':c.elapsed<=130?'bronze':'none';this.award('lakes',medal,c.elapsed,g);g.emit('banner',{small:`BOROUGH LOOP · ${medal.toUpperCase()} · ${c.elapsed.toFixed(2)}s`,big:'DIRT WELL DONE'});this.challenge=null;}}
  }else{
   const valid=g.inCar&&g.car.x>2200&&g.car.x<3300&&g.car.y>3000&&g.car.y<4250&&g.surfaceAt(g.car.x,g.car.y)==='road'&&g.motion.manualDrift&&Math.abs(g.motion.slip)>.16&&Math.abs(g.car.speed)>85;
   if(valid){c.combo=Math.min(2,c.combo+dt*.25);c.score+=dt*Math.abs(g.motion.slip)*Math.abs(g.car.speed)*1.15*(1+c.combo*.4);}else c.combo=Math.max(0,c.combo-dt*2);
   if(c.elapsed>=30){const medal=c.score>=1800?'gold':c.score>=1100?'silver':'bronze';if(c.score>=500){this.award('drift',medal,Math.floor(c.score),g);g.emit('banner',{small:`SUNSET SLIDE · ${medal.toUpperCase()} · ${Math.floor(c.score)} POINTS`,big:'SIDEWAYS THINKING'});}else g.emit('toast',{text:`${Math.floor(c.score)} points. Bronze starts at 500. Try linking longer slides.`});this.challenge=null;}
  }
 }
}
