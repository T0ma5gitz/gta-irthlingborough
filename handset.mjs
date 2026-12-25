import {SnakeApp} from './snake.mjs?v=98';
import {cameras,setCamera} from './phone-preferences.mjs?v=98';
import {inventoryPicture} from './inventory.mjs?v=101';
import {animalPicture,SPECIES} from './compendium.mjs?v=71';
import {completionProgress} from './expansion-view.mjs?v=101';
import {COMPLETION_INTERIORS,COMPLETION_ITEMS} from './completion-discoveries.mjs?v=101';
import {teaBagProgress} from './tea-bags.mjs?v=1';
import {ODD_JOBS} from './odd-jobs.mjs?v=34';
import {DISCOVERIES} from './adventure.mjs?v=101';
import {chipsLost} from './chips-easter-egg.mjs?v=39';
import {missionNames} from './story.mjs?v=101';
import {MESSAGE_HISTORY,PHONE_REPLY} from './phone-message.mjs?v=98';
import {LEWIS_MESSAGE} from './familiar-car.mjs?v=101';
import {DAD_HISTORY} from './the-sting.mjs?v=101';
import {LUNCH_HISTORY} from './sunday-lunch.mjs?v=101';
import {HOME,CHURCH_DOOR,REPAIR,POLICE_DOOR,MARKET_DOOR,CLUB_GATE,REC} from './borough-layout.mjs?v=71';
import {VEHICLE_NOTES} from './home-garage.mjs?v=97';
function displayRows(timeOfDay){
 const rows=[['foot','On-foot camera',cameras.foot],['vehicle','In-vehicle camera',cameras.vehicle],['time','Time of Day',timeOfDay]];
 return '<section class="hs-group hs-cameras">'+rows.map(([mode,label,current])=>{
  const options=mode==='time'?['DYNAMIC','DAY','NIGHT']:['Close','Far'];
  return '<div><span>'+label+'</span><div class="hs-segment" role="group" aria-label="'+label+'" data-camera="'+mode+'" data-value="'+current+'">'+
   options.map(name=>'<button data-zoom="'+name.toLowerCase()+'" aria-pressed="'+(current===name.toLowerCase())+'">'+name+'</button>').join('')+'</div></div>';
 }).join('')+'</section>';
}
const icons={
 iMessage:['#1ebc67','<path fill="currentColor" d="M3 11C3 1 29 0 29 12c0 8-10 12-17 10l-7 4 2-7q-4-3-4-8Z"/>'],
 Settings:['#667581','<path d="M16 4v5m0 14v5M4 16h5m14 0h5M7 7l4 4m10 10 4 4M7 25l4-4M21 11l4-4" stroke-width="5"/><circle cx="16" cy="16" r="9"/><circle cx="16" cy="16" r="3"/>'],
 iCar:['#18465d','<path d="m4 18 3-8h18l3 8v6H4Zm0 0h24M7 23v3m18-3v3M7 20h3m12 0h3"/>'],
 Bag:['#bc7952','<path d="M5 13h22l2 14H3Zm6 0V9a5 5 0 0 1 10 0v4"/>'],
 Compendium:['#578558','<g fill="currentColor" stroke="none"><ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="8" rx="3" ry="4"/><ellipse cx="20" cy="8" rx="3" ry="4"/><ellipse cx="26" cy="13" rx="3" ry="4"/><path d="M8 22q8-16 16 0 2 6-6 4l-3-1-4 1q-6 1-3-4Z"/></g>'],
 Photos:['#fff',['#fa445d','#ff9026','#ffce24','#7dc740','#00bca8','#2589fa','#895bea','#df5abc'].map((colour,i)=>
  '<ellipse cx="16" cy="8.3" rx="4" ry="7" transform="rotate('+i*45+' 16 16)" fill="'+colour+'" fill-opacity=".83" stroke="none"/>').join('')],
 Snake:['#acc578','<g fill="#223421" stroke="none" shape-rendering="crispEdges"><path d="M2 23h18v-5H6V5h14v5H11v3h14v15H2z"/><path d="M18 4h8v7h-8zM27 6h4v2h-4zM2 18h3v3H2z"/><path fill="#cee590" d="M23 5h2v2h-2zM11 5h1v5h-1zM6 10h5v1H6zM13 13h1v5h-1zM19 13h1v5h-1zM20 20h5v1h-5zM14 23h1v5h-1zM8 23h1v5H8z"/></g>'],
 Progression:['#5661a3','<path d="M5 25h22M8 21v-6m8 6V9m8 12V5" stroke-width="4"/>']
};
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyph=(name)=>'<i class="hs-icon" style="--swatch:'+icons[name][0]+'"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name][1]+'</svg></i>';
const row=(action,title,sub='')=>'<button class="hs-row" data-go="'+safe(action)+'"><strong>'+safe(title)+'</strong><small>'+safe(sub)+'</small><b>›</b></button>';
const heading=name=>'<h2>'+safe(name)+'</h2>';
const para=t=>'<p>'+safe(t)+'</p>';
const meter=(n,total)=>'<progress max="'+(total||1)+'" value="'+n+'"></progress>';

// The first four indexes are saved photo slots from 2.0.9; new landmarks only append.
export const PHOTO_SPOTS=[['Home',HOME],['St Peter’s Church',CHURCH_DOOR],['Ward Autos',REPAIR],['Borough Police',POLICE_DOOR],['Aldi',MARKET_DOOR],['Whilton Mill',CLUB_GATE],['The Lakes',{x:3300,y:6530}],['The Rec',REC]];
const spots=PHOTO_SPOTS;
const portraits={Lewis:'assets/lewis-portrait.svg',Dad:'assets/portraits/dad.svg',Grandma:'assets/portraits/grandma.svg'};
const photosUnlocked=g=>g.story.sting.complete&&g.free;
const vehicleName=(g,id)=>g[id]?.name||({bicycle:'Mountain bike',motocross:'Motocross bike'})[id]||id;
function threads(g){
 const s=g.story,d=g.adventure.data;
 const Lewis=[...MESSAGE_HISTORY],Dad=[...DAD_HISTORY];
 if(s.followup.phase==='complete')Lewis.push({sender:'Lewis',text:LEWIS_MESSAGE},{sender:'Charlie',text:PHONE_REPLY});
 if(s.sting.state.message?.stage==='sent'||s.sting.complete)Dad.push({sender:'Dad',text:'Hi son, I’m almost home. Everything ok?'},{sender:'Charlie',text:'YES, EVERYTHING IS FINE!'});
 const final=d.completionCelebration;
 if(final?.phase==='complete'&&final.history?.length)Dad.splice(0,Dad.length,...final.history);
 const Grandma=d.sundayLunch?.history?.length?d.sundayLunch.history:LUNCH_HISTORY;
 return {Lewis,Dad,Grandma};
}
function progression(g){
 const d=g.adventure.data,p=completionProgress(g),t=teaBagProgress(g),w=g.woodenSigns.progress;
 const missions=[g.story.phase==='complete',g.story.followup.phase==='complete',g.story.trail.phase==='complete',g.story.audi.phase==='complete',g.story.sting.complete];
 const rows=[
  ['Story',missions.filter(Boolean).length,5],['Odd jobs',Object.keys(ODD_JOBS).filter(k=>d.completed[k]).length,Object.keys(ODD_JOBS).length],
  ['Discoveries',d.discoveries.filter(k=>k!=='pookie').length+Number(g.pookie.following),Object.keys(DISCOVERIES).length],
  ['Wildlife',g.compendium.seen.length,Object.keys(SPECIES).length],['Signs',w.destroyed,w.total],['Tea bags',t.collected,t.total],
  ['Interiors',COMPLETION_INTERIORS.filter(k=>d.interiorsDiscovered?.includes(k)).length,COMPLETION_INTERIORS.length],
  ['Unique items',COMPLETION_ITEMS.filter(k=>d.itemsDiscovered?.includes(k)).length,COMPLETION_ITEMS.length],
  ['Clean race victory',Number(!!d.cleanRaceVictory),1],['Boxes of Chips',Number(chipsLost(g)),1]
 ];
 return '<div class="hs-score">Borough completion<strong>'+p.percent+'%</strong>'+meter(p.done,p.total)+'Respect '+(d.respect||0)+'</div>'+
 rows.map(([name,n,total])=>'<div class="hs-entry"><div class="hs-category-meter">'+name+meter(n,total)+'</div><small>'+n+' / '+total+'</small></div>').join('')+
 '<h3>Story</h3>'+missions.map((done,i)=>'<div class="hs-entry">'+(i+1)+'. '+(done||i===missions.indexOf(false)?safe(missionNames[i+1]):'???')+'<small>'+(done?'Passed':'—')+'</small></div>').join('')+row('journal','Open journal','Activities and records');
}
function collection(g,app,detail){
 const bag=app==='Bag',list=bag?g.inventory:Object.entries(SPECIES).map(([id,v])=>({id,...v,unknown:!g.compendium.seen.includes(id)}));
 const art=i=>bag?inventoryPicture(i.id):'<div class="'+(i.unknown?'hs-mystery':'')+'">'+animalPicture(i.id)+'</div>';
 const item=list[detail];
 if(item&&!item.unknown)return row(app,'Back to collection')+'<article class="hs-detail">'+art(item)+'<h3>'+safe(item.name)+'</h3>'+para(item.text)+'</article>';
 const description=bag?(list.length?list.length+(list.length===1?' item':' items')+' in your bag':'Your bag is empty. Pick up items around town to see them here.'):g.compendium.seen.length+' / '+list.length+' animals discovered';
 return para(description)+'<div class="hs-collection">'+list.map((i,j)=>'<button '+(i.unknown?'disabled aria-label="Undiscovered animal"':'data-go="'+app+'/'+j+'"')+'>'+art(i)+'<strong>'+safe(i.unknown?'?':i.name)+'</strong></button>').join('')+'</div>';
}
export function photoSpot(g){
 if(!photosUnlocked(g)||g.circuit.active||g.interior||g.pursuitActive)return -1;
 return spots.findIndex(([,p],i)=>!g.phone.photos[i]&&Math.hypot(g.actor.x-p.x,g.actor.y-p.y)<175);
}
export class Handset{
 constructor(panel,api){
  this.panel=panel;this.api=api;this.layer=panel.querySelector('#hsLayer');this.screen=panel.querySelector('#hsContent');
  this.status=this.layer.querySelector('[role=status]');
  this.layer.onclick=e=>{
   const b=e.target.closest('button');if(!b||this.api.busy())return;
   if(!b.hasAttribute('data-dir'))this.api.sound('keyTap');
   if(b.dataset.go)this.select(b.dataset.go);
   if(b.dataset.zoom){
    const line=b.parentElement,mode=line.dataset.camera,value=b.dataset.zoom;
    if(mode==='time'){api.game().clock.select(value);this.clock();}else setCamera(mode,value);
    line.dataset.value=value;
    for(const item of line.children)item.setAttribute('aria-pressed',String(item===b));
   }
  };
  this.layer.oninput=e=>{const k=e.target.dataset.volume;if(k)api.settings.set(k,Number(e.target.value));};
 }
 get active(){return !!this.panel.dataset.hub;}
 clock(){
  const value=this.api.game().clock.text;
  if(this.lastTime!==value){this.lastTime=value;this.layer.querySelector('time').textContent=value;}
 }
 open(){
  this.panel.dataset.hub='true';this.clock();this.view('Home');
  this.api.animate(false,()=>this.panel.parentElement.focus({preventScroll:true}));
 }
 leave(){
  this.snake?.destroy();this.snake=null;
  const el=this.panel.parentElement;el.removeAttribute('aria-label');el.setAttribute('aria-labelledby','phoneName');
  delete this.panel.dataset.hub;delete this.panel.dataset.app;this.screen.replaceChildren();this.status.textContent='';
 }
 close(destination='game'){
  if(!this.active||this.api.busy())return;
  this.api.animate(true,()=>{this.leave();this.api.close(destination);});
 }
 select(key){
  if(this.api.busy())return;
  const g=this.api.game();
  if(key==='close'){
   if(this.panel.dataset.app==='Home')this.close();
   else this.view(this.back);return;
  }
  if(key==='save'){this.status.textContent=this.api.save()?'Game saved.':'Unable to save on this device.';return;}
  if(key==='menu-confirm'){if(this.api.save())this.close('title');else this.status.textContent='Unable to save on this device.';return;}
  if(key==='prev'||key==='next'){
   const track=this.screen.querySelector('.hs-cars');
   const n=track.children.length,step=track.firstElementChild.offsetWidth+10;
   const index=key==='prev'?Math.ceil((track.scrollLeft-2)/step)-1:Math.floor((track.scrollLeft+2)/step)+1;
   track.scrollLeft=Math.max(0,Math.min(n-1,index))*step;
   return;
  }
  if(key==='recover'||key==='journal'){this.close(key);return;}
  if(key==='snap'){
   const index=photoSpot(g);if(index<0)return;
   try{
    const url=this.api.capture();g.phone.photos[index]=url;
    if(!this.api.save()){delete g.phone.photos[index];throw Error();}
    this.api.sound('shutter');this.view('Photos/'+index);
   }catch{this.status.textContent='Photo could not be saved.';}
   return;
  }
  this.view(key);
 }
 view(key){
  this.snake?.destroy();this.snake=null;
  const g=this.api.game(),s=this.screen,[app,detail]=key.split('/'),el=this.panel.parentElement;
  this.back=detail!==undefined?app:'Home';
  this.panel.dataset.app=app;el.removeAttribute('aria-labelledby');el.setAttribute('aria-label',app==='Home'?'Charlie’s phone':app);
  this.status.textContent='';s.scrollTop=0;
  this.layer.querySelector('[data-go=close]').setAttribute('aria-label',app==='Home'?'Close phone':detail!==undefined?'Back to '+app:'Return to homescreen');
  if(app==='Home'){
   const guide=this.api.guide();
   s.innerHTML='<div class="hs-grid">'+Object.keys(icons).filter(n=>n!=='Photos'||photosUnlocked(g)).map(n=>'<button data-go="'+n+'" '+(guide===n?'data-guide':'')+'>'+glyph(n)+'<span>'+n+'</span></button>').join('')+'</div>';
   if(guide)this.status.textContent=guide==='Photos'?'Find local landmarks in Photos':'See your discoveries in Compendium';
   return;
  }
  if(app==='Snake'){this.snake=new SnakeApp(s,this.api.sound);return;}
  s.innerHTML=heading(app);
  if(app==='Settings'){
   if(detail==='menu'){s.innerHTML+=para('Save your game and return to the main menu?')+row('menu-confirm','Save and return')+row('Settings','Cancel');return;}
   s.innerHTML+=row('save','Save Game')+row('Settings/menu','Return to Main Menu')+'<section class="hs-group">'+[['sfx','Effects volume'],['music','Music volume']].map(([k,label])=>'<label>'+label+'<input type="range" min="0" max="1" step=".01" data-volume="'+k+'" value="'+this.api.settings.values[k]+'"></label>').join('')+'</section>'+displayRows(g.clock.mode);
  }else if(app==='iMessage'){
   const conversations=threads(g);
   if(!detail){s.innerHTML+=Object.entries(conversations).map(([name,thread])=>'<button class="hs-row hs-chat" data-go="iMessage/'+name+'"><img alt="" src="'+portraits[name]+'"><span><strong>'+name+'</strong><small>'+safe(thread.at(-1)?.text)+'</small></span><b>›</b></button>').join('');return;}
   s.innerHTML='<div class="hs-contact"><img alt="" src="'+portraits[detail]+'"><strong>'+safe(detail)+'</strong></div><div class="hs-thread">'+conversations[detail].map(l=>'<p class="message-bubble '+(l.sender==='Charlie'?'outgoing':'incoming')+'">'+safe(l.text)+'</p>').join('')+'</div>';
   s.scrollTop=s.scrollHeight;
  }else if(app==='iCar'){
   const current=g.rideId,ids=[...new Set([current,...g.garage.owned])];
   const can=!g.pursuitActive&&!g.interior&&!g.impounded&&!g.story.active&&!g.circuit.active&&!g.repair&&!g.adventure.busy;
   s.innerHTML+='<div class="hs-cars">'+ids.map(id=>'<article><canvas width="320" height="158" aria-label="'+safe(vehicleName(g,id))+'"></canvas><small>'+(id===g.impounded?'Impounded':g[id].temporary?'Borrowed':current===id?'Current ride':'Garage')+'</small><h3>'+safe(vehicleName(g,id))+'</h3>'+(g[id].hp!=null?para('Condition '+Math.round(g[id].hp)+'%'):'')+para(VEHICLE_NOTES[id]?.description||'A set of wheels for now.')+(current===id?'<button data-go="recover" '+(can?'':'disabled')+'>Recover vehicle</button>':'')+'</article>').join('')+'</div>';
   if(ids.length>1)s.insertAdjacentHTML('beforeend','<div class="hs-car-nav"><button data-go="prev" aria-label="Previous ride">‹</button><span>'+ids.length+' rides</span><button data-go="next" aria-label="Next ride">›</button></div>');
   s.querySelectorAll('canvas').forEach((c,i)=>this.api.picture(c,ids[i]));
   if(!can)s.insertAdjacentHTML('beforeend',para(g.impounded?'Collect your keys at Borough Police.':'Recovery is unavailable here.'));
  }else if(app==='Bag'||app==='Compendium'){
   s.innerHTML+=collection(g,app,detail);if(app==='Compendium')this.api.guided(app);
  }else if(app==='Progression')s.innerHTML+=progression(g);
  else if(app==='Photos'&&photosUnlocked(g)){
   this.api.guided(app);
   const album=g.phone.photos,near=photoSpot(g);
   if(album[detail]){s.innerHTML+='<figure class="memory-view"><img alt="" src="'+album[detail]+'"><figcaption>'+safe(spots[detail][0])+'</figcaption></figure>';return;}
   const taken=spots.filter((_,i)=>album[i]).length;
   s.innerHTML+=para(taken===spots.length?'Album complete · all '+spots.length+' landmarks photographed. Irthlingborough, captured.':taken+' / '+spots.length+' landmarks. Visit each spot and open Photos to take a picture.')+(near>=0?row('snap','Take photo',spots[near][0]):'')+'<div class="memory-grid">'+spots.map(([name],i)=>album[i]?'<button data-go="Photos/'+i+'"><img alt="'+safe(name)+'" src="'+album[i]+'"></button>':'<span>'+safe(name)+'</span>').join('')+'</div>';
  }
 }
}
