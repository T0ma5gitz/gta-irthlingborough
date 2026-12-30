import {stored} from './garage-store.mjs?v=145';
import {portraitOf} from './brother-look.mjs?v=131';
import {SnakeApp} from './snake.mjs?v=98';
import {cameras,setCamera} from './phone-preferences.mjs?v=98';
import {inventoryPicture} from './inventory.mjs?v=148';
import {animalPicture,ALL_SPECIES} from './compendium.mjs?v=148';
import {MESSAGE_HISTORY,PHONE_REPLY} from './phone-message.mjs?v=107';
import {LEWIS_MESSAGE} from './familiar-car.mjs?v=148';
import {DAD_HISTORY} from './the-sting.mjs?v=148';
import {LUNCH_HISTORY} from './sunday-lunch.mjs?v=148';
import {HOME,CHURCH_DOOR,REPAIR,POLICE_DOOR,MARKET_DOOR,CLUB_GATE,REC} from './borough-layout.mjs?v=148';
import {VEHICLE_NOTES} from './home-garage.mjs?v=148';
import {progressionPage,recordsPage,mapsPage,controlsPage,whereabouts,safe,row,para,back} from './phone-pages.mjs?v=148';
import {openFresh} from './phone-fresh.mjs?v=148';
import {canLocate,canSummon,laidUp,rideOutside,rideName} from './vehicle-locator.mjs?v=148';
function displayRows(timeOfDay,touch){
 const rows=[['foot','On-foot camera',cameras.foot],['vehicle','In-vehicle camera',cameras.vehicle],['time','Time of Day',timeOfDay],['touch','Touch controls',touch?'on':'off']];
 return '<section class="hs-group hs-cameras">'+rows.map(([mode,label,current])=>{
  const options=mode==='time'?['DYNAMIC','DAY','NIGHT']:mode==='touch'?['On','Off']:['Close','Far'];
  return '<div><span>'+label+'</span><div class="hs-segment" role="group" aria-label="'+label+'" data-camera="'+mode+'" data-value="'+current+'">'+
   options.map(name=>'<button data-zoom="'+name.toLowerCase()+'" aria-pressed="'+(current===name.toLowerCase())+'">'+name+'</button>').join('')+'</div></div>';
 }).join('')+'</section>';
}
const icons={
 iMessage:['#1ebc67','<path fill="currentColor" d="M3 11C3 1 29 0 29 12c0 8-10 12-17 10l-7 4 2-7q-4-3-4-8Z"/>'],
 Maps:['#8fbf8a','<g stroke="none"><path fill="#f3e6cf" d="M-6 20 38 7v7L-6 27zM11-6h6l7 44h-6z"/><path fill="#7fb7c4" d="M-6 29 12 24l3 14H-6z"/><path fill="#d8567f" stroke="#fff6ea" stroke-width="1.6" d="M20 25c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12Z"/><circle cx="20" cy="13" r="2.6" fill="#fff6ea"/></g>'],
 Settings:['#667581','<path d="M16 4v5m0 14v5M4 16h5m14 0h5M7 7l4 4m10 10 4 4M7 25l4-4M21 11l4-4" stroke-width="5"/><circle cx="16" cy="16" r="9"/><circle cx="16" cy="16" r="3"/>'],
 iCar:['#18465d','<path d="m4 18 3-8h18l3 8v6H4Zm0 0h24M7 23v3m18-3v3M7 20h3m12 0h3"/>'],
 Bag:['#bc7952','<path d="M5 13h22l2 14H3Zm6 0V9a5 5 0 0 1 10 0v4"/>'],
 Compendium:['#578558','<g fill="currentColor" stroke="none"><ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="8" rx="3" ry="4"/><ellipse cx="20" cy="8" rx="3" ry="4"/><ellipse cx="26" cy="13" rx="3" ry="4"/><path d="M8 22q8-16 16 0 2 6-6 4l-3-1-4 1q-6 1-3-4Z"/></g>'],
 Photos:['#fff',['#fa445d','#ff9026','#ffce24','#7dc740','#00bca8','#2589fa','#895bea','#df5abc'].map((colour,i)=>
  '<ellipse cx="16" cy="8.3" rx="4" ry="7" transform="rotate('+i*45+' 16 16)" fill="'+colour+'" fill-opacity=".83" stroke="none"/>').join('')],
 Snake:['#acc578','<g fill="#223421" stroke="none" shape-rendering="crispEdges"><path d="M2 23h18v-5H6V5h14v5H11v3h14v15H2z"/><path d="M18 4h8v7h-8zM27 6h4v2h-4zM2 18h3v3H2z"/><path fill="#cee590" d="M23 5h2v2h-2zM11 5h1v5h-1zM6 10h5v1H6zM13 13h1v5h-1zM19 13h1v5h-1zM20 20h5v1h-5zM14 23h1v5h-1zM8 23h1v5H8z"/></g>'],
 Records:['#c98a3c','<path fill="currentColor" stroke="none" d="M9 5h14v8a7 7 0 0 1-14 0zM14.5 19h3v5h-3zM10 24h12v3H10z"/><path d="M9 8H4c0 5 2 7 6 7m13-7h5c0 5-2 7-6 7"/>'],
 Progression:['#5661a3','<path d="M5 25h22M8 21v-6m8 6V9m8 12V5" stroke-width="4"/>']
};
export const appIcon=name=>glyph(name);
const glyph=(name)=>'<i class="hs-icon" style="--swatch:'+icons[name][0]+'"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name][1]+'</svg></i>';
const heading=name=>'<h2>'+safe(name)+'</h2>';

// The first four indexes are saved photo slots from 2.0.9; new landmarks only append.
export const PHOTO_SPOTS=[['Home',HOME],['St Peter’s Church',CHURCH_DOOR],['Ward Autos',REPAIR],['Borough Police',POLICE_DOOR],['Aldi',MARKET_DOOR],['Whilton Mill',CLUB_GATE],['The Lakes',{x:3300,y:6530}],['The Rec',REC]];
const spots=PHOTO_SPOTS;
const portraits={Lewis:portraitOf('lewis'),Dad:portraitOf('dad'),get Grandma(){return portraitOf('grandma');}};
const photosUnlocked=g=>g.story.sting.complete&&g.free;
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
function collection(g,app,detail){
 const bag=app==='Bag',list=bag?g.inventory:Object.entries(ALL_SPECIES).map(([id,v])=>({id,...v,unknown:!g.compendium.has(id)}));
 const art=i=>bag?inventoryPicture(i.id):'<div class="'+(i.unknown?'hs-mystery':'')+'">'+animalPicture(i.id)+'</div>';
 const item=list[detail];
 if(item&&!item.unknown)return back(app)+'<article class="hs-detail">'+art(item)+'<h3>'+safe(item.name)+'</h3>'+para(item.text)+'</article>';
 const description=bag?(list.length?list.length+(list.length===1?' item':' items')+' in your bag':'Your bag is empty. Pick up items around town to see them here.'):g.compendium.known.length+' / '+list.length+' animals discovered';
 return para(description)+'<div class="hs-collection">'+list.map((i,j)=>'<button '+(i.unknown?'disabled aria-label="Undiscovered animal"':'data-go="'+app+'/'+j+'" data-mark="'+safe(i.id)+'"')+'>'+art(i)+'<strong>'+safe(i.unknown?'?':i.name)+'</strong></button>').join('')+'</div>';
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
    if(mode==='time'){api.game().clock.select(value);this.clock();}else if(mode==='touch')api.touch(value==='on');else setCamera(mode,value);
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
 open(app='Home'){
  this.panel.dataset.hub='true';this.clock();this.view(app);
  this.api.animate(false,()=>this.panel.parentElement.focus({preventScroll:true}));
 }
 leave(){
  this.snake?.destroy();this.snake=null;this.fresh=this.freshApp=null;
  const el=this.panel.parentElement;el.removeAttribute('aria-label');el.setAttribute('aria-labelledby','phoneName');
  delete this.panel.dataset.hub;delete this.panel.dataset.app;this.screen.replaceChildren();this.status.textContent='';
 }
 close(destination='game'){
  if(!this.active||this.api.busy()||destination==='game'&&this.api.guide())return;
  this.api.animate(true,()=>{this.leave();this.api.close(destination);});
 }
 select(key){
  if(this.api.busy())return;
  const g=this.api.game(),lead=this.api.guide();
  // Shown round once: one app to press, and nothing else does anything yet.
  if(lead&&key!==lead)return;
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
  if(['recover','lunch-retry','restart-track','leave-track'].includes(key)||/^(locate|summon)\//.test(key)){this.close(key);return;}
  if(key.startsWith('pin/')){if(this.api.pin(key.slice(4)))this.close();return;}
  if(key==='unpin'){g.adventure.pin=null;this.view('Maps');return;}
  if(key==='replay'){g.adventure.data.replay=!g.adventure.data.replay;this.api.save();const top=this.screen.scrollTop;this.view('Records');this.screen.scrollTop=top;return;}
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
 // A map you can push around, opening on Charlie.
 chart(box){
  const canvas=box.querySelector('canvas'),at=this.api.map(canvas,box.clientWidth||360);
  box.scrollLeft=at.x*canvas.clientWidth-box.clientWidth/2;box.scrollTop=at.y*canvas.clientHeight-box.clientHeight/2;
  box.onpointerdown=e=>{
   if(e.pointerType!=='mouse')return;
   const from={x:e.clientX+box.scrollLeft,y:e.clientY+box.scrollTop};box.setPointerCapture(e.pointerId);
   box.onpointermove=m=>{box.scrollLeft=from.x-m.clientX;box.scrollTop=from.y-m.clientY;};
   box.onpointerup=box.onpointercancel=()=>{box.onpointermove=null;};
  };
 }
 // What changed is worked out once per visit, so it stays marked while Charlie
 // looks around the app and is old news the next time.
 view(key){
  const app=key.split('/')[0];
  if(app!==this.freshApp){this.freshApp=app;this.fresh=openFresh(this.api.game(),app);}
  this.render(key);
  if(!this.fresh?.marks.size)return;
  const [,detail]=key.split('/'),scope=app==='Progression'?detail+':':'';
  const hits=[...this.screen.querySelectorAll('[data-mark]')].filter(n=>this.fresh.marks.has(scope+n.dataset.mark));
  for(const n of hits){n.classList.add('hs-fresh');n.querySelector('strong,h3')?.insertAdjacentHTML('beforeend','<em class="hs-new">New</em>');}
  hits[0]?.scrollIntoView({block:'nearest',inline:'center'});
 }
 render(key){
  this.snake?.destroy();this.snake=null;
  const g=this.api.game(),s=this.screen,[app,detail]=key.split('/'),el=this.panel.parentElement;
  this.back=detail!==undefined?app:'Home';
  this.panel.dataset.app=app;el.removeAttribute('aria-labelledby');el.setAttribute('aria-label',app==='Home'?'Charlie’s phone':app);
  this.status.textContent='';s.scrollTop=0;
  this.layer.querySelector('[data-go=close]').setAttribute('aria-label',app==='Home'?'Close phone':detail!==undefined?'Back to '+app:'Return to homescreen');
  this.api.seen(app);
  if(app==='Home'){
   const news=this.api.news(),now=this.api.now(),dock=['iMessage','Maps','iCar','Settings'];
   const lead=this.api.guide(),app=n=>'<button data-go="'+n+'"'+(lead?n===lead?' data-guide':' class="hs-later"':'')+'>'+glyph(n)+(news[n]?'<em aria-label="'+news[n]+' new">'+news[n]+'</em>':'')+'<span>'+n+'</span></button>';
   s.innerHTML='<button class="hs-now" data-go="Progression"><small>'+safe(now.tag)+'</small><strong>'+safe(now.title)+'</strong></button><div class="hs-grid">'+
    ['Photos','Bag','Compendium','Records','Progression','Snake'].filter(n=>n!=='Photos'||photosUnlocked(g)).map(app).join('')+'</div><div class="hs-grid hs-dock">'+dock.map(app).join('')+'</div>';
   return;
  }
  if(app==='Snake'){this.snake=new SnakeApp(s,this.api.sound);return;}
  if(app==='Progression'){s.innerHTML=progressionPage(g,detail,this.fresh);return;}
  if(app==='Records'){s.innerHTML=recordsPage(g);const c=s.querySelector('canvas');this.api.picture(c,c.dataset.ride);return;}
  if(app==='Maps'){s.innerHTML=mapsPage(g);this.chart(s.querySelector('.hs-map'));return;}
  if(app==='Settings'&&detail==='controls'){s.innerHTML=controlsPage();return;}
  s.innerHTML=heading(app);
  if(app==='Settings'){
   if(detail==='menu'){s.innerHTML+=para('Save your game and return to the main menu?')+'<div class="hs-list">'+row('menu-confirm','Save and return')+row('Settings','Cancel')+'</div>';return;}
   s.innerHTML+='<div class="hs-list">'+row('save','Save Game')+row('Settings/controls','Controls & tips')+row('Settings/menu','Return to Main Menu')+'</div><section class="hs-group">'+[['sfx','Effects volume'],['music','Music volume']].map(([k,label])=>'<label>'+label+'<input type="range" min="0" max="1" step=".01" data-volume="'+k+'" value="'+this.api.settings.values[k]+'"></label>').join('')+'</section>'+displayRows(g.clock.mode,this.api.touching());
  }else if(app==='iMessage'){
   const conversations=threads(g);
   if(!detail){s.innerHTML+='<div class="hs-list">'+Object.entries(conversations).map(([name,thread])=>'<button class="hs-row hs-chat" data-go="iMessage/'+name+'"><img alt="" src="'+portraits[name]+'"><span><strong>'+name+'</strong><small>'+safe(thread.at(-1)?.text)+'</small></span><b>›</b></button>').join('')+'</div>';return;}
   s.innerHTML='<div class="hs-contact"><button class="hs-back" data-go="iMessage" aria-label="Back to iMessage"><b>‹</b></button><img alt="" src="'+portraits[detail]+'"><strong>'+safe(detail)+' ›</strong></div><div class="hs-thread"><small>iMessage</small>'+conversations[detail].map(l=>'<p class="message-bubble '+(l.sender==='Charlie'?'outgoing':'incoming')+'">'+safe(l.text)+'</p>').join('')+'</div>';
   s.scrollTop=s.scrollHeight;
  }else if(app==='iCar'){
   const current=g.rideId,ids=[...new Set([current,...g.garage.owned])];
   const down=id=>laidUp(g,id),can=!down(current)&&!g.pursuitActive&&!g.interior&&!g.impounded&&!g.repair;
   const label=id=>down(id)?(g.story.two.sheeted?'Under the sheet':'At Ward Autos'):id===g.impounded?'Impounded':g[id].temporary?'Borrowed':current===id&&g.riding?'You’re in it':rideOutside(g,id)?whereabouts(g.mapActor,g[id]):stored(g[id])?'In the garage':'Away';
   s.innerHTML+='<div class="hs-cars">'+ids.map(id=>'<article '+(down(id)?'class="hs-down" ':'')+'data-mark="'+safe(id)+'"><canvas width="320" height="158" aria-label="'+safe(rideName(g,id))+'"></canvas><small>'+safe(label(id))+'</small><h3>'+safe(rideName(g,id))+'</h3>'+(g[id].hp!=null?'<div class="hs-health"><i style="width:'+Math.round(g[id].hp)+'%"></i></div>':'')+para(down(id)?'Out of action. She can’t be found, recovered or brought round for now.':VEHICLE_NOTES[id]?.description||'A set of wheels for now.')+'<div class="hs-actions">'+(current===id&&g.riding?'':'<button data-go="summon/'+id+'" '+(canSummon(g,id)?'':'disabled')+'>Bring it here</button>')+'<button data-go="locate/'+id+'" '+(canLocate(g,id)&&!down(id)?'':'disabled')+'>Find it</button>'+(current===id&&!down(id)&&(g.riding||g.story.active)?'<button data-go="recover" '+(can?'':'disabled')+'>Recover</button>':'')+'</div></article>').join('')+'</div>';
   if(ids.length>1)s.insertAdjacentHTML('beforeend','<div class="hs-car-nav"><button data-go="prev" aria-label="Previous ride">‹</button><span>'+ids.length+' rides</span><button data-go="next" aria-label="Next ride">›</button></div>');
   s.querySelectorAll('canvas').forEach((c,i)=>this.api.picture(c,ids[i]));
   s.insertAdjacentHTML('beforeend',para(g.impounded?'Collect your keys at Borough Police.':g.story.active?'Mid-mission, Recover can take you back to the last checkpoint.':can||down(current)&&!g.interior?'Bring it here parks it on the nearest road to you. Find it chirps the locks and shows the way.'+(g.riding?' Recover puts the one you’re in back on the road.':''):'Not from in here. Try again outside.'));
  }else if(app==='Bag'||app==='Compendium'){
   s.innerHTML+=collection(g,app,detail);if(app==='Compendium')this.api.guided(app);
  }else if(app==='Photos'&&photosUnlocked(g)){
   this.api.guided(app);
   const album=g.phone.photos,near=photoSpot(g);
   if(album[detail]){s.innerHTML=back('Photos')+'<figure class="memory-view"><img alt="" src="'+album[detail]+'"><figcaption>'+safe(spots[detail][0])+'</figcaption></figure>';return;}
   const taken=spots.filter((_,i)=>album[i]).length;
   s.innerHTML+=para(taken===spots.length?'Album complete · all '+spots.length+' landmarks photographed. Irthlingborough, captured.':taken+' / '+spots.length+' landmarks. Visit each spot and open Photos to take a picture.')+(near>=0?'<div class="hs-list">'+row('snap','Take photo',spots[near][0])+'</div>':'')+'<div class="memory-grid">'+spots.map(([name,p],i)=>album[i]?'<button data-go="Photos/'+i+'"><img alt="'+safe(name)+'" src="'+album[i]+'"></button>':'<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l2-2.5h6l2 2.5h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>'+safe(name)+'<small>'+(g.circuit.active?'':whereabouts(g.mapActor,p))+'</small></span>').join('')+'</div>';
  }
 }
}
