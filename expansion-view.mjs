import {tone} from './season.mjs?v=112';
import {lawn,roadTexture} from './season-art.mjs?v=112';
import {COMPLETION_INTERIORS,COMPLETION_ITEMS,pookieBefriended} from './completion-discoveries.mjs?v=161';
import {GARAGE_IDS} from './home-garage.mjs?v=161';
import {chipsLost} from './chips-easter-egg.mjs?v=148';
import {ODD_JOBS,oddJobsJournal} from './odd-jobs.mjs?v=118';
import {polishPitBuildings} from './building-exteriors.mjs?v=1';
import {teaBagProgress,teaBagJournal,teaBagsReady} from './tea-bags.mjs?v=148';
import {drawAmbientSpeech} from './speech.mjs?v=161';
import {readableSize} from './text-legibility.mjs?v=161';
import {drawKartGround,drawKartCanopy} from './secret-rides.mjs?v=148';
import {VEHICLES,VEHICLE_IDS,PANDA_CANOPY} from './vehicles.mjs?v=151';
import {ACTIVITIES,JOBS,DISCOVERIES,DISCOVERY_POINTS,SECRETS} from './adventure.mjs?v=162';
import {CIRCUIT,CIRCUIT_GATE,CIRCUIT_CAMPUS,trackPoints,trackPoint,sectorGates,raceTime,replayPose,LAP_TARGETS,CIRCUIT_OVERVIEW,clubRecord,nearestTrack,TRACK_EDGE,SECTOR_HALF_WIDTH,TYRE_WALLS,TYRE_RADIUS,RACE_IDS,raceVehicleInfo} from './circuit.mjs?v=161';
import {mapView,applyMapView} from './map-view.mjs?v=71';
import {SPECIES,wildlifeJournal} from './compendium.mjs?v=148';
import {inventoryPicture} from './inventory.mjs?v=161';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const medal=r=>r?`<span class="medal ${r.medal}">${esc(r.medal==='none'?'finished':r.medal)}${r.count>1?' · '+r.count+' runs':''}</span>`:'<span class="medal fresh">FRESH PAGE</span>';
export function completionProgress(g){
 const d=g.adventure.data,tea=teaBagProgress(g),tasks=[...Object.keys(ODD_JOBS),...Object.keys(JOBS)],ready=teaBagsReady(),total=5+Object.keys(DISCOVERIES).length+tasks.length+Object.keys(SPECIES).length+g.woodenSigns.progress.total+tea.total+COMPLETION_INTERIORS.length+COMPLETION_ITEMS.length+2,
 done=(g.story?.phase==='complete'?1:0)+(g.story?.phase==='complete'&&g.story.followup.phase==='complete'?1:0)+(g.story?.trail.phase==='complete'?1:0)+(g.story?.audi.phase==='complete'?1:0)+(g.story?.sting.complete?1:0)+d.discoveries.filter(id=>id!=='pookie').length+Number(pookieBefriended(g))+tasks.filter(id=>d.completed[id]).length+g.compendium.seen.length+g.woodenSigns.progress.destroyed+tea.collected+COMPLETION_INTERIORS.filter(id=>d.interiorsDiscovered?.includes(id)).length+COMPLETION_ITEMS.filter(id=>d.itemsDiscovered?.includes(id)).length+Number(d.cleanRaceVictory===true)+Number(chipsLost(g));
 return {done,total,ready,percent:Math.min(ready?100:99,Math.floor(done/total*100))};
}
function discoveryTrackers(g){const d=g.adventure.data;return `<article class="journal-current"><span>BOROUGH DISCOVERIES</span><p>Vehicles Unlocked: ${g.garage.owned.filter(id=>GARAGE_IDS.includes(id)).length} / ${GARAGE_IDS.length}</p><p>Interiors Discovered: ${COMPLETION_INTERIORS.filter(id=>d.interiorsDiscovered.includes(id)).length} / ${COMPLETION_INTERIORS.length}</p><p>Items Discovered: ${COMPLETION_ITEMS.filter(id=>d.itemsDiscovered.includes(id)).length} / ${COMPLETION_ITEMS.length}</p><p>Boxes of Chips Lost: ${chipsLost(g)?1:0}/1</p><p>Clean Race Victories: ${d.cleanRaceVictory?1:0}/1</p><p>Bunny Companions: ${pookieBefriended(g)?1:0}/1</p></article>`;}

export function journalHTML(g,tab='activities'){
 const a=g.adventure,d=a.data,club=clubRecord(d.records),current=a.objective(g),active=a.busy?`<div class="journal-current"><span>ON YOUR ROUTE</span><h3>${esc(current.title)}</h3><p>${esc(current.hint)}</p><button data-extra="cancel" class="text-btn">END OPTIONAL ACTIVITY</button></div>`:'';
 if(tab==='wildlife')return wildlifeJournal(g);
 if(tab==='activities')return `<p class="journal-intro completion-progress">Borough completion · ${completionProgress(g).percent}% <span>Respect ${d.respect||0} · Story, activities, signs and discoveries.</span></p>`+`<article class="journal-current sign-hunt"><span>SIDE ACTIVITY / SIGN OF THE TIMES</span><h3>${g.woodenSigns.progress.destroyed} of ${g.woodenSigns.progress.total} signs destroyed${g.woodenSigns.progress.complete?' · complete!':''}</h3><p>Knock over the little wooden direction signs around the borough. Each one counts once. Progress is saved with this story.</p></article>`+teaBagJournal(g)+oddJobsJournal(g)+active+'<div class="journal-grid">'+ACTIVITIES.filter(v=>a.available(v.id)).map(v=>{
  const r=d.completed[v.id],busy=a.busy,track=v.id==='circuit',atGate=g.riding&&Math.hypot(g.actor.x-CIRCUIT_GATE.x,g.actor.y-CIRCUIT_GATE.y)<105;
  const command=track&&g.circuit.active?'leave-track':track&&d.circuitUnlocked&&atGate?'enter-track':'start:'+v.id;
  return `<article class="journal-card"><div class="card-eyebrow">${esc(v.type==='job'?'ODD JOB':v.type==='circuit'?'MOTOR CLUB':'DRIVING CHALLENGE')}</div><h3>${esc(v.title)}</h3><p>${esc(v.description)}</p>${JOBS[v.id]?`<p class="medal-targets">Medal pace: gold ${JOBS[v.id].gold}s · silver ${JOBS[v.id].silver}s · bronze ${JOBS[v.id].bronze}s.</p>`:''}<div class="card-bottom">${track?`<span class="medal ${d.circuitUnlocked?'silver':'fresh'}">${d.circuitUnlocked?'GATE OPEN':'MEMBERS ONLY'}</span>`:medal(r)}<button data-extra="${command}" ${busy&&!track?'disabled':''}>${track?(g.circuit.active?'RETURN TO TOWN':d.circuitUnlocked&&atGate?'ENTER CIRCUIT':'PIN CLUB GATE'):v.type==='job'?'TAKE THE JOB →':'START CHALLENGE →'}</button></div></article>`;
 }).join('')+'</div>';
 if(tab==='inventory')return '<p class="journal-intro">Your inventory.</p><div class="journal-grid">'+(g.inventory.map(item=>`<article class="journal-card inventory-card"><div class="inventory-icon">${inventoryPicture(item.id)}</div><h3>${esc(item.name)}</h3><p>${esc(item.text)}</p></article>`).join('')||'<div class="journal-empty">Your inventory is empty.</div>')+'</div>';
 if(tab==='discoveries')return discoveryTrackers(g)+`<p class="journal-intro">Your own notes. Places and surprises appear here after you discover them.</p><div class="journal-grid">${d.discoveries.map(id=>{const n=DISCOVERIES[id],point=DISCOVERY_POINTS[id];return `<article class="journal-card discovery-card"><div class="card-eyebrow">${id==='pookie'&&pookieBefriended(g)?'CREW MEMBER':'FOUND IN THE BOROUGH'}</div><h3>${esc(n.title)}</h3><p>${esc(id==='pookie'&&pookieBefriended(g)?'Fed, befriended and officially part of the crew. Always happy to chat.':n.text)}</p>${point?`<button data-extra="pin:${id}">PIN THIS PLACE ↗</button>`:''}</article>`;}).join('')||'<div class="journal-empty">A fresh notebook.<br>Take a walk. See what turns up.</div>'}</div>`;
 const previousRecords=RACE_IDS.filter(type=>!['rs3','bicycle'].includes(type)&&d.previousCircuitRecords?.[type]);
 if(tab==='records')return `<article class="journal-current club-record"><span>CLUB LAP RECORD</span><h3>${raceTime(club.seconds)} · ${esc(club.holder)}</h3><p><i class="record-car-dot" style="--car-color:${club.color}"></i>${esc(club.car)} · ${club.holder==='Grandma'?'She says she was looking for a parking space.':'Fastest in the borough.'}</p></article><div class="journal-grid">${['bicycle','motocross'].filter(id=>id==='bicycle'||d.discoveries.includes(id)).map(id=>`<article class="journal-card record-card"><div class="card-eyebrow">WHEELIE / PERSONAL BEST</div><h3>${esc(raceVehicleInfo(id).model)}</h3><strong class="record-time">${(d.wheelieRecords[id]||0).toFixed(1)} m</strong><p>Hold WHEELIE / F while moving. Lift to land. Keep it straight.</p></article>`).join('')}${RACE_IDS.filter(type=>!['rs3','bicycle'].includes(type)&&d.discoveries.includes(type)).map(type=>{const r=d.records[type],t=LAP_TARGETS[type];return `<article class="journal-card record-card"><div class="card-eyebrow">WHILTON MILL</div><h3>${type==='rs3'?'Gertrude':esc(raceVehicleInfo(type).model)}</h3><strong class="record-time">${raceTime(r?.seconds)}</strong>${medal(d.completed['circuit-'+type])}<p>Gold ${t.gold}s · silver ${t.silver}s · bronze ${t.bronze}s.<br>Six sectors. Tarmac only. One honest lap.</p></article>`;}).join('')}${[...Object.keys(JOBS)].filter(id=>a.available(id)).map(id=>{const r=d.completed[id];return `<article class="journal-card"><div class="card-eyebrow">${JOBS[id]?'OPTIONAL JOB':'DRIVING CHALLENGE'}</div><h3>${esc(ACTIVITIES.find(a=>a.id===id).title)}</h3><strong class="record-time">${r?(id==='drift'?r.value+' pts':raceTime(r.value)):'—'}</strong>${medal(r)}</article>`;}).join('')}</div>${previousRecords.length?`<article class="journal-current"><span>EARLIER RECORDS</span><p>Your earlier best laps.</p>${previousRecords.map(type=>`<p>${esc(raceVehicleInfo(type).model)} · ${raceTime(d.previousCircuitRecords[type].seconds)}</p>`).join('')}</article>`:''}<div class="journal-tools"><button data-extra="replay" aria-pressed="${d.replay}">BEST-LAP REPLAY · ${d.replay?'ON':'OFF'}</button>${g.circuit.active?'<button data-extra="restart-track">BACK TO THE START · R</button><button data-extra="leave-track">RETURN TO TOWN</button>':''}</div>`;
 return '';
}
function label(c,s,x,y,size=14,color='#f6e5e3',align='center'){c.fillStyle=color;c.font=`700 ${size}px "Courier New",monospace`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function path(c,points){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));}
function trackArrows(c,size=22){for(let i=0;i<10;i++){const p=trackPoint((i+.35)/10);c.save();c.translate(p.x,p.y);c.rotate(p.a);c.beginPath();c.moveTo(-size*.7,-size*.6);c.lineTo(size*.25,0);c.lineTo(-size*.7,size*.6);c.stroke();c.restore();}}
function drawTyreWalls(c,map=false){
 for(const wall of TYRE_WALLS){
  if(map){path(c,wall.tyres.filter(t=>t.row===0));c.strokeStyle='#30434e';c.lineWidth=17;c.lineCap='round';c.stroke();continue;}
  for(const t of wall.tyres){
   c.fillStyle='#28374845';c.beginPath();c.ellipse(t.x+4,t.y+5,TYRE_RADIUS+2,TYRE_RADIUS+1,0,0,Math.PI*2);c.fill();
   c.fillStyle='#303e4b';c.strokeStyle='#202c38';c.lineWidth=2;c.beginPath();c.arc(t.x,t.y,TYRE_RADIUS,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle=t.row?'#75818a':'#657583';c.lineWidth=2.5;c.beginPath();c.arc(t.x-1,t.y-1,TYRE_RADIUS-3,0,Math.PI*2);c.stroke();
   c.fillStyle='#182b36';c.beginPath();c.arc(t.x,t.y,4,0,Math.PI*2);c.fill();
  }
 }
}
export function circuitBackground(scale=1){
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(CIRCUIT.width*scale);canvas.height=Math.ceil(CIRCUIT.height*scale);const c=canvas.getContext('2d');c.scale(scale,scale);
 lawn(c,0,0,CIRCUIT.width,CIRCUIT.height);
 c.fillStyle='#f4ffb319';
 for(let y=0;y<CIRCUIT.height;y+=120)c.fillRect(0,y,CIRCUIT.width,60);
 c.strokeStyle='#526b7770';c.lineWidth=18;c.strokeRect(90,95,2420,1610);c.strokeStyle='#d3dfc3';c.lineWidth=3;c.strokeRect(100,105,2400,1590);
 path(c,trackPoints);c.strokeStyle='#5a5370';c.lineWidth=CIRCUIT.roadWidth+38;c.lineJoin='round';c.stroke();
 for(let i=1;i<trackPoints.length;i++){path(c,[trackPoints[i-1],trackPoints[i]]);c.strokeStyle=Math.floor(i/3)%2?'#e691a8':'#fae3d0';c.lineWidth=CIRCUIT.roadWidth+17;c.stroke();}
 path(c,trackPoints);c.strokeStyle='#5c6472';c.lineWidth=CIRCUIT.roadWidth;c.stroke();c.strokeStyle=roadTexture(c);c.stroke();
 c.setLineDash([17,23]);path(c,trackPoints);c.strokeStyle='#d2c5cc60';c.lineWidth=2;c.stroke();c.setLineDash([]);
 c.strokeStyle='#f6e4dcaa';c.lineWidth=5;trackArrows(c);
 drawTyreWalls(c);
 c.fillStyle='#d9c8b3';c.fillRect(720,1560,1360,110);c.fillStyle='#ba99b3';c.fillRect(750,1585,420,65);c.fillStyle='#749eaa';c.fillRect(1660,1585,390,65);
 for(let x=760;x<1160;x+=40){c.fillStyle='#e6d2d7';c.fillRect(x,1590,22,52);}polishPitBuildings(c);label(c,'WARDSTAR MOTORSPORT',1400,1635,23,'#374c62');
 for(const [x,y] of [[1060,1120],[1470,740],[510,850],[1960,1100],[1160,390]]){if(nearestTrack({x,y}).d<200)continue;c.fillStyle='#628d8c';for(let j=0;j<4;j++){c.beginPath();c.ellipse(x+j*34,y+Math.sin(j)*28,32,22,j*.7,0,Math.PI*2);c.fill();}c.fillStyle='#547976';c.fillRect(x+18,y-7,8,56);}
 label(c,'WHILTON',875,910,72,'#e5d4c142');label(c,'MILL',875,985,34,'#e5d4c142');
 const start=sectorGates[0];c.save();c.translate(start.x,start.y);c.rotate(start.a);for(let x=-8;x<8;x+=8)for(let y=-TRACK_EDGE;y<TRACK_EDGE;y+=12){c.fillStyle=((x/8+Math.floor(y/12))&1)?'#f7e8df':'#353649';c.fillRect(x,y,8,12);}c.restore();
 drawKartGround(c);if(scale<1)drawKartCanopy(c);label(c,'CLOCKWISE ↑',start.x+230,start.y+45,18,'#374c62');label(c,'PIT EXIT',CIRCUIT.exit.x,CIRCUIT.exit.y,14,'#374c62');return canvas;
}
export function drawCircuitMap(c,w,h,g,{full=true,pixelRatio=1,visibleWidth=1500}={}){
 const view=mapView(w,h,{actor:g.actor,bounds:CIRCUIT,full,visibleWidth,padding:14});
 c.clearRect(0,0,w,h);c.fillStyle='#26283f';c.fillRect(0,0,w,h);c.save();applyMapView(c,view);
 c.fillStyle=tone('#466b69');c.fillRect(0,0,CIRCUIT.width,CIRCUIT.height);path(c,trackPoints);c.strokeStyle='#e4b1c4';c.lineWidth=CIRCUIT.roadWidth+24;c.lineJoin='round';c.stroke();path(c,trackPoints);c.strokeStyle='#b2a5be';c.lineWidth=CIRCUIT.roadWidth;c.stroke();
 drawTyreWalls(c,true);
 c.strokeStyle='#fff1e7dd';c.lineWidth=(full?1.5:1.25)*pixelRatio/view.scale;trackArrows(c,(full?5:3)*pixelRatio/view.scale);
 for(let i=0;i<sectorGates.length;i++){const gate=sectorGates[i];c.save();c.translate(gate.x,gate.y);c.rotate(gate.a);c.strokeStyle=i===g.circuit.nextGate?'#8de7d8':'#e5d0ddaa';c.lineWidth=(i===g.circuit.nextGate?3:1)*pixelRatio/view.scale;c.beginPath();c.moveTo(0,-TRACK_EDGE);c.lineTo(0,TRACK_EDGE);c.stroke();c.restore();}
 c.restore();for(const car of g.race?.opponents||[]){const q=view.project(car);c.fillStyle=car.tint;c.beginPath();c.arc(q.x,q.y,3*pixelRatio,0,Math.PI*2);c.fill();}const p=view.project(g.actor),size=(full?9:7)*pixelRatio;c.save();c.translate(p.x,p.y);c.rotate(g.actor.a);c.fillStyle='#ffb8d5';c.strokeStyle='#24364b';c.lineWidth=1.5*pixelRatio;c.beginPath();c.moveTo(size,0);c.lineTo(-size*.7,-size*.7);c.lineTo(-size*.4,0);c.lineTo(-size*.7,size*.7);c.closePath();c.fill();c.stroke();c.restore();return view;
}
export function drawCircuitDetails(c,g,time){
 const s=g.circuit,gate=sectorGates[s.nextGate];
 for(let i=0;i<sectorGates.length;i++){const p=sectorGates[i];c.save();c.translate(p.x,p.y);c.rotate(p.a);c.strokeStyle=i===s.nextGate?'#8affda':'#c7dee455';c.lineWidth=i===s.nextGate?6:2;c.beginPath();c.moveTo(0,-TRACK_EDGE);c.lineTo(0,TRACK_EDGE);c.stroke();c.setLineDash([7,7]);c.globalAlpha=.6;c.beginPath();c.moveTo(0,-SECTOR_HALF_WIDTH);c.lineTo(0,-TRACK_EDGE);c.moveTo(0,TRACK_EDGE);c.lineTo(0,SECTOR_HALF_WIDTH);c.stroke();c.restore();if(i===s.nextGate)label(c,i===0?'START / FINISH':'SECTOR '+i,p.x-Math.sin(p.a)*(SECTOR_HALF_WIDTH+35),p.y+Math.cos(p.a)*(SECTOR_HALF_WIDTH+35),15,'#baffec');}
 const d=g.adventure.data;
 const replay=d.replay&&s.running&&!g.race.active?replayPose(d.records[g.circuit.vehicle],s.elapsed):null;return replay;
}
export function drawCircuitRecordBoard(c,g){
 const d=g.adventure.data,record=clubRecord(d.records),x=310,y=1575,w=445,h=130;c.fillStyle='#302b47ed';c.fillRect(x,y,w,h);c.strokeStyle='#ffb2d0';c.lineWidth=3;c.strokeRect(x,y,w,h);label(c,'CLUB LAP RECORD',x+w/2,y+21,17,'#ffafd0');label(c,raceTime(record.seconds)+' · '+record.holder.toUpperCase(),x+w/2,y+53,25,'#fff0e8');c.fillStyle=record.color;c.fillRect(x+66,y+76,28,13);c.fillStyle='#a4ccd5';c.fillRect(x+75,y+78,12,9);label(c,record.car.toUpperCase(),x+w/2+13,y+83,14,'#a0ebd9');label(c,'YOUR '+raceVehicleInfo(g.circuit.vehicle).model.toUpperCase()+': '+raceTime(d.records[g.circuit.vehicle]?.seconds),x+w/2,y+112,11,'#d5d2e2');
}

let overviewCanvas=null;
export function drawCircuitOverview(c){if(!overviewCanvas)overviewCanvas=circuitBackground(CIRCUIT_OVERVIEW.scale);c.drawImage(overviewCanvas,CIRCUIT_OVERVIEW.x,CIRCUIT_OVERVIEW.y);}
export function drawAdventureWorld(c,g,time){drawSecrets(c,g,time);}
export function drawSecrets(c,g,time){
 c.save();
 for(const s of SECRETS){
  c.save();c.translate(s.x,s.y);
  if(s.kind==='booth'){c.fillStyle='#b67ea5';c.fillRect(-13,-20,26,38);c.fillStyle='#72c8c1';c.fillRect(-8,-14,16,20);c.fillStyle='#f5cfca';c.fillRect(-17,-25,34,8);if(g.adventure.discoTime>0){c.globalAlpha=.12+.06*Math.sin(time*7);c.fillStyle='#ef9fc3';c.beginPath();c.arc(0,0,75,0,Math.PI*2);c.fill();c.globalAlpha=1;label(c,'♪',0,-43,21,'#6ae3da');}}
  else{c.fillStyle='#c2c8cb';c.beginPath();c.ellipse(0,4,11,15,0,0,Math.PI*2);c.fill();c.fillStyle='#ed8b4a';c.beginPath();c.arc(0,-12,9,0,Math.PI*2);c.fill();c.fillStyle='#364457';c.fillRect(-7,-15,14,5);c.fillStyle='#efc9aa';c.fillRect(-4,-6,8,5);}
  c.restore();
 }
 const o=g.adventure.job?g.adventure.objective(g):null;if(o?.item&&!o.indoor){c.fillStyle='#9df0d9';c.strokeStyle='#34495a';c.lineWidth=2;if(o.item==='football'){c.beginPath();c.arc(o.x,o.y,13,0,Math.PI*2);c.fill();c.stroke();label(c,'●',o.x,o.y,12,'#34495a');}else{c.fillRect(o.x-13,o.y-17,26,30);c.strokeRect(o.x-13,o.y-17,26,30);label(c,o.item==='boots'?'II':'W',o.x,o.y,16,'#35475b');}}
 c.restore();
}
export function drawBarks(c,g,camera,w,h,options={}){drawAmbientSpeech(c,g,camera,w,h,Array.isArray(options)?{}:options);}

export function drawWorldForeground(c,g){
 const r=PANDA_CANOPY,clear=g.inCar&&g.activeVehicle==='panda'&&Math.hypot(g.car.x-(r.x+r.w/2),g.car.y-(r.y+r.h))<100;
 c.save();c.globalAlpha=clear?.22:1;c.fillStyle='#24344255';c.fillRect(r.x+9,r.y+8,r.w+5,r.h+6);c.fillStyle='#647382';c.fillRect(r.x,r.y,r.w,r.h);c.strokeStyle='#9ba4a466';c.lineWidth=2;for(let x=r.x+7;x<r.x+r.w;x+=12){c.beginPath();c.moveTo(x,r.y+3);c.lineTo(x,r.y+r.h-3);c.stroke();}c.strokeStyle='#34475c';c.lineWidth=4;c.strokeRect(r.x,r.y,r.w,r.h);c.restore();
}
