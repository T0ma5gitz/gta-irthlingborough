// The menu behind the three-second hold on the WardStar logo. Everything it
// changes is a saved game: the save that was there first is always kept aside.
import {CHAPTERS,chapterSave} from './chapters.mjs?v=166';
import {heaviest} from './weather.mjs?v=112';
import {ACT,SAVE_KEY} from './act.mjs?v=112';
const PROFILE_KEY='ward-collection-v1',KEPT='ward-dev-saves-v1',MADE='ward-dev-made-v1',CLOCK='ward-irth-v2-time-mode',LAUNCH='ward-launch';
export const DEV_PLACES=[
 {id:'',name:'As saved'},{id:'home',name:'Home',x:3160,y:5120},{id:'high',name:'High Street',x:4200,y:1740},{id:'bridge',name:'The bridge',x:7700,y:900},
 {id:'power',name:'Nene Power',act:2},{id:'pod',name:'Santa Pod',act:2},{id:'stop',name:'Truck stop',act:2},{id:'scrap',name:'Scrapyard',act:2},{id:'boat',name:'Boatyard',act:2},{id:'trees',name:'Tree farm',act:2},{id:'prison',name:'HMP Nene View',act:2}
];
const TIMES=[['','As saved'],['540','Morning'],['840','Afternoon'],['1140','Dusk'],['1380','Night'],['fall','Snow falling'],['deep','Deep snow']];
const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
const put=(k,v)=>v==null?localStorage.removeItem(k):localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
// Act 1 has the same alternate days, with rain in them.
export function setWeather(save,choice){
 if(!choice)return save;
 if(/^\d+$/.test(choice)){save.worldMinutes=Number(choice);save.weather={seed:7,day:1,fixed:720};return save;}
 save.worldMinutes=heaviest(save.act===2,7,2,choice==='deep');save.weather={seed:7,day:2,fixed:720};return save;
}
// Saves put aside, oldest first. One that was really played, rather than made
// by this menu, is never dropped to make room.
export const ROOM=4;
export function putAside(list,entry){
 const all=[...list,entry];
 while(all.length>ROOM){const i=all.findIndex(e=>e.made);if(i<0)break;all.splice(i,1);}
 return all;
}
export function takeLaunch(){try{const raw=sessionStorage.getItem(LAUNCH);sessionStorage.removeItem(LAUNCH);return raw?JSON.parse(raw):null;}catch{return null;}}
export function launch(how){try{sessionStorage.setItem(LAUNCH,JSON.stringify(how));}catch{}location.reload();}
const describe=s=>s?'Act '+(s.act===2?2:1)+(s.story?.mission5?.phase==='complete'?', story finished':'')+' · '+String(Math.floor((s.worldMinutes||0)/60)).padStart(2,'0')+':'+String(Math.floor((s.worldMinutes||0)%60)).padStart(2,'0'):'none';

export function openDeveloperMenu({app,godMode,locked,leave,build}){
 const root=document.createElement('section');root.id='developerMenu';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Developer menu');
 const mine=read(SAVE_KEY),kept=Array.isArray(read(KEPT))?read(KEPT):[];let pick=mine?'save':'start';
 const option=(id,name,sub='')=>'<button type="button" class="dm-row" data-pick="'+id+'"><strong>'+name+'</strong><small>'+sub+'</small></button>';
 const select=(id,label,list)=>'<label>'+label+'<select data-set="'+id+'">'+list.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>';
 root.innerHTML='<article><header><div><strong>DEVELOPER MENU</strong><small>Version '+build+'</small></div><button type="button" data-do="close" aria-label="Close">×</button></header><div class="dm-body">'+
  '<button type="button" class="dm-god" data-do="god"><strong>God mode</strong><small>Fly the camera round the Act '+ACT+' map</small></button>'+
  (locked?'<button type="button" class="dm-god dm-locked" data-do="locked"><strong>Locked</strong><small>PIN needed</small></button>':'')+
  '<h3>Start from</h3><div class="dm-list">'+(mine?option('save','The current save',describe(mine)):'')+CHAPTERS.map(c=>option(c.id,c.name)).join('')+'</div>'+
  '<h3>With</h3><div class="dm-set">'+select('place','Place',[])+select('time','Time and weather',TIMES)+select('who','Play as',[['','Charlie'],['lewis','Lewis'],['isaac','Isaac']])+'</div>'+
  '<h3>Saves put aside</h3>'+(kept.length?'<div class="dm-list">'+kept.map((k,i)=>[k,i]).reverse().map(([k,i])=>'<button type="button" class="dm-row dm-kept" data-do="swap" data-n="'+i+'"><strong>'+(k.made?'Go back to this test game':'Go back to my own save')+'</strong><small>'+describe(k.save)+' · put aside '+k.when+'</small></button>').join('')+'</div>':'<p class="dm-note">Your own save is put aside here before anything changes, ready to go back to.</p>')+
  '</div><footer><button type="button" class="primary" data-do="play">Play</button></footer></article>';
 const find=k=>root.querySelector('[data-set="'+k+'"]'),act=()=>pick==='save'?mine?.act===2?2:1:CHAPTERS.find(c=>c.id===pick).act;
 function paint(){
  for(const b of root.querySelectorAll('[data-pick]')){b.classList.toggle('on',b.dataset.pick===pick);b.setAttribute('aria-pressed',String(b.dataset.pick===pick));}
  const two=act()===2,was=find('place').value;find('place').innerHTML=DEV_PLACES.filter(p=>two||!p.act).map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');find('place').value=was;if(find('place').selectedIndex<0)find('place').value='';
  find('who').disabled=!two;if(!two)find('who').value='';for(const o of find('time').options)if(o.value==='fall')o.textContent=two?'Snow falling':'Rain';else if(o.value==='deep')o.textContent=two?'Deep snow':'Puddles';
 }
 const close=()=>{root.remove();app.inert=false;leave();};
 const aside=list=>{if(mine)put(KEPT,putAside(list,{save:mine,profile:read(PROFILE_KEY),made:!!read(MADE),when:new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}));else put(KEPT,list);};
 const sorry=error=>{console.error(error);root.querySelector('footer').insertAdjacentHTML('afterbegin','<p class="dm-note">That did not work, and nothing was changed: '+error.message+'</p>');};
 function play(){
  const plain=pick==='save'&&!find('place').value&&!find('time').value&&!find('who').value;
  try{
   if(!plain){const s=setWeather(pick==='save'?read(SAVE_KEY):chapterSave(pick),find('time').value);aside(kept);put(MADE,true);put(SAVE_KEY,s);put(PROFILE_KEY,s.extras?.profile||null);if(find('time').value)put(CLOCK,'dynamic');}
  }catch(error){sorry(error);return;}
  launch({how:'resume',place:find('place').value,who:find('who').value});
 }
 root.onclick=e=>{
  const p=e.target.closest('[data-pick]');if(p){pick=p.dataset.pick;paint();return;}
  const what=e.target.closest('[data-do]')?.dataset.do;
  if(what==='close')close();if(what==='god'){close();godMode();}if(what==='locked'){close();locked();}if(what==='play')play();
  if(what==='swap'){const n=Number(e.target.closest('[data-n]').dataset.n),k=kept[n];try{aside(kept.filter((_,i)=>i!==n));put(MADE,k.made?true:null);put(SAVE_KEY,k.save);put(PROFILE_KEY,k.profile);}catch(error){sorry(error);return;}launch({how:'resume'});}
 };
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close();});
 document.body.append(root);app.inert=true;paint();root.querySelector('.dm-god').focus({preventScroll:true});return root;
}
