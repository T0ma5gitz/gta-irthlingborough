import {garageInfo} from './home-garage.mjs?v=144';
import {EVENT} from './pod-replay-script.mjs?v=141';
import {bestIn,topOf,show} from './pod-scores.mjs?v=141';
import {raceTime} from './circuit.mjs?v=144';
import {inventoryPicture,inventoryItem,collectibleNotices} from './inventory.mjs?v=144';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export class PatchUI {
 constructor(api){this.api=api;this.unlocks=[];this.unlock=null;this.item=null;this.items=[];this.tutorial=false;this.garageIndex=0;this.garageTarget=null;this.garageScrollTimer=null;
  $('itemPickupNext').onclick=()=>this.nextItem();
  $('unlockNext').onclick=()=>this.nextUnlock();$('closeGarage').onclick=()=>this.closeGarage();
  $('garagePrevious').onclick=()=>this.scrollGarage(-1);$('garageNext').onclick=()=>this.scrollGarage(1);
  $('garageCarousel').onclick=e=>{const b=e.target.closest('[data-drive]');if(!b)return;const g=api.game();if(this.pod){if(g.story.two.pod.choose(this.pod,b.dataset.drive,g)){this.pod=null;api.audio.init();api.setOverlay('game');api.process();api.update();}return;}if(g.garage.summon(b.dataset.drive,g)){api.setOverlay('game');api.process();api.update();}};
  const carousel=$('garageCarousel');
  carousel.addEventListener('scroll',()=>{if(this.garageTarget===null)this.syncGaragePage();clearTimeout(this.garageScrollTimer);this.garageScrollTimer=setTimeout(()=>this.settleGaragePage(),140);},{passive:true});
  carousel.addEventListener('scrollend',()=>this.settleGaragePage());
  for(const type of ['pointerdown','touchstart','wheel'])carousel.addEventListener(type,()=>{this.garageTarget=null;clearTimeout(this.garageScrollTimer);},{passive:true});
  $('startRace').onclick=()=>{api.audio.init();if(api.game().startRace()){api.process();api.update();}};
  $('raceAgain').onclick=()=>{if(api.game().startRace()){api.setOverlay('game');api.process();api.update();}};
  $('racePits').onclick=()=>{api.game().restartCircuit();api.setOverlay('game');api.process();api.update();};
  $('raceTown').onclick=()=>{api.game().leaveCircuit();api.setOverlay('game');api.process();api.update();};
 }
 reset(){this.unlocks=[];this.unlock=null;this.items=[];this.item=null;this.tutorial=false;}
 event(e){this.items.push(...collectibleNotices(e));if(e.type==='vehicleUnlock')this.unlocks.push(e);if(e.type==='openGarage')this.openGarage();if(e.type==='podGarage')this.openGarage(e.event);if(e.type==='raceFinished')this.results(e.results);}
 pump(){const g=this.api.game(),intro=g.garageIntro;if(this.api.overlay()!=='game'||g.treasure.revealing||g.destroyed)return;
  if(intro.phase==='waiting'&&!g.circuit.active&&!g.interior&&!g.story.controlLocked){intro.start(this.api.camera());this.api.save();return;}
  if(intro.active){if(intro.phase==='splash'){this.unlock={...intro.state};this.tutorial=true;this.paintUnlock();this.api.setOverlay('unlock');}return;}
  if(this.items.length){this.item=this.items.shift();const info=inventoryItem(this.item.id);$('itemPickupType').textContent=this.item.typeLabel||'NEW ITEM';$('itemPickupName').textContent=this.item.name;$('itemPickupPicture').innerHTML=this.item.picture||inventoryPicture(this.item.id);$('itemPickupPicture').nextElementSibling.textContent=this.item.added||'ADDED TO INVENTORY';$('itemPickupDescription').textContent=this.item.text||info.text;this.api.setOverlay('item-pickup');$('itemPickupNext').focus();return;}
  if(intro.phase==='pending'&&!this.unlocks.some(e=>e.id===intro.state.id))this.unlocks.unshift({...intro.state});if(!this.unlocks.length)return;this.unlock=this.unlocks.shift();this.tutorial=false;this.paintUnlock();this.api.setOverlay('unlock');}
 nextItem(){if(!this.item)return;this.api.audio.init();const {id,story}=this.item;this.item=null;if(story!==false)this.api.game().story.pickupDone(this.api.game(),id);this.api.setOverlay('game');this.api.process();this.api.update();this.api.save();}
 paintUnlock(){const e=this.unlock,g=this.api.game();$('unlockGraphic').hidden=this.tutorial;$('garageTutorial').hidden=!this.tutorial;$('unlockNext').textContent='NEXT →';
  if(!this.tutorial){const info=garageInfo(e.id);$('unlockName').textContent=info.name+' UNLOCKED';$('unlockQuote').textContent='Charlie: “'+e.line+'”';this.api.picture($('unlockPicture'),e.id);}
 }
 nextUnlock(){const g=this.api.game();this.api.audio.init();
  if(this.tutorial&&g.garageIntro.phase==='splash'){g.garageIntro.dismiss();this.unlock=null;this.tutorial=false;this.api.setOverlay('game');this.api.save();return;}
  if(!this.tutorial&&g.garageIntro.phase==='pending'&&this.unlock?.id===g.garageIntro.state.id){g.garageIntro.start(this.api.camera(),!g.circuit.active&&!g.interior&&!g.story.controlLocked);this.unlock=null;this.api.setOverlay('game');this.api.save();return;}
  const open=this.unlock?.openAfter;this.unlock=null;this.tutorial=false;this.api.setOverlay('game');if(open)this.openGarage();else this.pump();
 }
 closeGarage(){const pod=this.pod,api=this.api;this.pod=null;api.setOverlay('game');if(pod){api.game().story.two?.pod.cancel(api.game());api.process();api.update();}}
 podBest(event,id){const b=bestIn(event,id),t=topOf(event);return (b?'BEST IN THIS '+show(event,b.v):'NOT TRIED YET')+(t?'<br>TO BEAT '+show(event,t.v)+' · '+t.n:'');}
 podButton(event,id,no){return no?'<button class="primary" disabled>'+no+'</button>':`<button data-drive="${id}" class="primary">${EVENT[event].enter} →</button>`;}
 // The same collection, wherever he happens to be. At Santa Pod it is what he has brought.
 openGarage(event=null){const g=this.api.game();if(!event&&!g.garage.available)return;const pod=event?g.story.two?.pod:null;this.pod=event;
  {const [k,h]=$('garageScreen').querySelectorAll('.eyebrow,h2');k.textContent=pod?'SANTA POD / '+EVENT[event].name.toUpperCase():'HOME / YOUR COLLECTION';h.textContent=pod?'Pick your ride.':'Charlie’s garage.';}
  const ids=this.pages=pod?g.garage.pages.filter(Boolean):g.garage.pages;this.garageIndex=0;this.garageTarget=null;clearTimeout(this.garageScrollTimer);$('garageCarousel').innerHTML=ids.map(id=>{if(!id)return `<article class="garage-card"><div class="garage-picture"><canvas data-mystery="true" width="420" height="300" aria-label="Undiscovered vehicle silhouette"></canvas></div><div class="garage-spec"><h3>???</h3><p>Vehicle: ???</p><div class="garage-stat-grid"><div><b>???</b><small>MPH</small></div><div><b>???</b><small>GEARS</small></div><div><b>???</b><small>ACCELERATION</small></div><div><b>???</b><small>HANDLING</small></div></div><div class="garage-card-bottom"><span>CONDITION ???</span><button class="primary" disabled>???</button></div></div></article>`;const v=garageInfo(id),body=g[id],hp=body?.hp??100,boost=id==='panda'?150:id==='skyline'?170:null;return `<article class="garage-card"><div class="garage-picture"><canvas data-vehicle="${id}" width="420" height="300" aria-label="Top-down ${esc(v.name)}"></canvas></div><div class="garage-spec"><h3>${esc(v.name)}</h3><p>${esc(v.description)}</p><div class="garage-stat-grid"><div><b>${Math.round(v.topMPH)}</b><small>MPH${boost?' · '+boost+' BOOST':''}</small></div><div><b>${v.gears||'—'}</b><small>GEARS</small></div><div><b>${Math.min(10,Math.round(v.acceleration/4))}/10</b><small>ACCELERATION</small></div><div><b>${Math.min(10,Math.round(v.handling*2.5))}/10</b><small>HANDLING</small></div></div><p class="garage-quip">“${esc(v.joke)}”</p><div class="garage-card-bottom"><span>${pod?this.podBest(event,id):`CONDITION ${Math.round(hp)}%`}</span>${pod?this.podButton(event,id,pod.refuse(event,id)):id==='rs3'&&g.story?.two?.stowed?'<button class="primary" disabled>UNDER THE SHEET</button>':`<button data-drive="${id}" class="primary">BRING TO DRIVEWAY →</button>`}</div></div></article>`;}).join('');
  this.api.setOverlay('garage');for(const c of $('garageCarousel').querySelectorAll('canvas')){this.api.picture(c,c.dataset.vehicle||'rs3');if(c.dataset.mystery){const ctx=c.getContext('2d');ctx.globalCompositeOperation='source-in';ctx.fillStyle='#19202b';ctx.fillRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over';}}$('garageCarousel').scrollLeft=0;this.garageCount();
 }
 garageCount(){const n=this.pages.length,value=(this.garageIndex+1)+' / '+n;if($('garageCounter').textContent!==value)$('garageCounter').textContent=value;$('garagePrevious').disabled=this.garageIndex<=0;$('garageNext').disabled=this.garageIndex>=n-1;}
 syncGaragePage(){const e=$('garageCarousel');this.garageIndex=Math.max(0,Math.min(this.pages.length-1,Math.round(e.scrollLeft/(e.clientWidth||1))));this.garageCount();}
 settleGaragePage(){const e=$('garageCarousel');if(this.garageTarget!==null&&Math.abs(e.scrollLeft-this.garageTarget*e.clientWidth)>2)return;this.garageTarget=null;this.syncGaragePage();}
 scrollGarage(direction){const e=$('garageCarousel');this.garageIndex=Math.max(0,Math.min(this.pages.length-1,(this.garageTarget??this.garageIndex)+direction));this.garageTarget=this.garageIndex;this.garageCount();e.scrollTo({left:this.garageIndex*e.clientWidth,behavior:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 results(results){$('racePodium').innerHTML=[results[1],results[0],results[2]].map(r=>`<article class="podium-place place-${r.place} ${r.player?'you':''}"><canvas data-place="${r.place}" width="260" height="160" aria-label="${esc(r.name)}’s car"></canvas><strong class="podium-number">${r.place}</strong><h3>${esc(r.name)}</h3><b>${raceTime(r.total)}</b><small>${r.penalties?'+'+r.penalties+'s penalties':'Clean race'}</small></article>`).join('');
  $('raceResultsRows').innerHTML=results.map(r=>`<tr><th>${r.place}. ${esc(r.name)}</th><td>${r.laps.map(raceTime).join(' / ')}</td><td>${raceTime(r.raw)}</td><td>+${r.penalties}s</td><td>${raceTime(r.total)}</td></tr>`).join('');this.api.setOverlay('race-results');for(const c of $('racePodium').querySelectorAll('canvas')){const r=results.find(r=>r.place===Number(c.dataset.place));this.api.picture(c,r.type,r.tint,100);}this.api.audio.effects?.play('goalJingle');
 }
 paintRace(){const g=this.api.game(),r=g.race;if(!r.active){$('raceModeDetails').hidden=true;$('startRace').disabled=!g.inCar;$('startRace').textContent='3 LAP RACE';return;}
  const p=r.player;$('raceModeDetails').hidden=false;$('startRace').disabled=true;$('raceState').textContent=r.phase==='countdown'?'WAIT FOR LIGHTS':p.finished?'FINISHED · FIELD STILL RACING':'LAP '+Math.min(3,p.laps.length+1)+' / 3 · P'+(r.standings.indexOf(p)+1)+'/3';$('raceTotal').replaceChildren(document.createTextNode('TOTAL '+raceTime(r.playerTime)));if(p.penalty){const total=document.createElement('span');total.className='race-penalty-total';total.textContent=' +'+p.penalty+'s';total.style.opacity=r.penaltyDisplay.visible?'1':'0';$('raceTotal').append(total);}$('raceLaps').textContent=p.laps.map((n,i)=>'L'+(i+1)+' '+raceTime(n)).join(' · ');$('lapClock').textContent=r.phase==='countdown'?'READY':raceTime(p.finished?p.laps.at(-1):r.elapsed-p.lapStart);$('lapBest').textContent= p.laps.length?raceTime(Math.min(...p.laps)):'—';$('lapSector').textContent='S'+(p.session.nextGate||6)+'/6';
 }
 tick(){const g=this.api.game(),playing=this.api.overlay()==='game',m=g.living.sports.current;document.body.classList.toggle('playing-sport',!!m&&playing);$('sportsCelebration').hidden=!m?.celebration||!playing;
  if(m){if(m.celebration){$('sportsCelebration').querySelector('strong').textContent=m.celebration.text;$('sportsCelebration').querySelector('span').textContent=m.scores.join(' — ');}}
  $('wastedOverlay').hidden=!g.destroyed||g.destroyed.age<.85;if(g.destroyed)$('wastedOverlay').style.opacity=Math.min(1,(g.destroyed.age-.85)*4);this.paintRace();
 }
}
