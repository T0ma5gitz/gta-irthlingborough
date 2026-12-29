import {createDeveloperWorld,renderDeveloperWorld} from './developer-world.mjs?v=127';
import {FloatingStick} from './controls.mjs?v=93';

export class MarkerSession{
 constructor(){this.markers=[];this.history=[];this.nextId=1;this.exported='[]';}
 place(position){if(![position.x,position.y,position.z].every(Number.isFinite)||typeof position.scene!=='string')throw Error('Invalid scene coordinates');const last=this.markers.at(-1);if(last&&['x','y','z','scene'].every(k=>last[k]===position[k]))return null;const marker={id:this.nextId++,x:position.x,y:position.y,z:position.z,scene:position.scene};this.history.push({kind:'place',marker,index:this.markers.length});this.markers.push(marker);return marker;}
 remove(id){const index=this.markers.findIndex(m=>m.id===id);if(index<0)return false;const[marker]=this.markers.splice(index,1);this.history.push({kind:'delete',marker,index});return true;}
 undo(){const action=this.history.pop();if(!action)return false;if(action.kind==='place')this.markers=this.markers.filter(m=>m.id!==action.marker.id);else this.markers.splice(action.index,0,action.marker);return true;}
 get dirty(){return JSON.stringify(this.markers)!==this.exported;}
 export(){return {map:'irthlingborough',markers:this.markers.map(m=>({...m}))};}
 exportedNow(markers=this.markers){this.exported=JSON.stringify(markers);}
}

// Injectable clock for precise continuous-hold checks; no game state involved.
export function createHold({available,activate,setTimer=setTimeout,clearTimer=clearTimeout}){
 let timer=null,id=null;
 const cancel=()=>{if(timer!==null)clearTimer(timer);timer=null;id=null;};
 return {start(pointer){if(id!==null||!available())return false;id=pointer;timer=setTimer(()=>{timer=null;id=null;if(available())activate();},3000);return true;},cancel,release(pointer){if(pointer===id)cancel();}};
}

const directions={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ShiftLeft:'sprint',ShiftRight:'sprint'};
export function installDeveloperMode(api){
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./developer-mode.css?v=dev1',import.meta.url);document.head.append(style);
 let session=null;
 const mode={get active(){return !!session;},frame(t){if(!session)return;const s=session,{width,height,dpr}=api.readView(),dt=Math.min(.05,Math.max(0,(t-s.last)/1000||0));s.last=t;const input={axisX:s.stick.axisX,axisY:s.stick.axisY};for(const key of s.keys)input[directions[key]]=true;s.world.step(document.hidden||s.dialog.open?0:dt,input);renderDeveloperWorld(api.context,s.world,{width,height,dpr},dt,api.painter,api.drawPerson);drawMarkers(s,width,height,dpr);paintLocation(s);}};
 const hold=createHold({available:()=>!session&&api.available(),activate:()=>api.choose?api.choose(enter):enter()});
 const logo=api.logo;
 logo.addEventListener('pointerdown',e=>{if(e.button>0||e.isPrimary===false)return;if(hold.start(e.pointerId)){e.preventDefault();try{logo.setPointerCapture(e.pointerId);}catch{}}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])logo.addEventListener(event,e=>hold.release(e.pointerId));
 logo.addEventListener('pointermove',e=>{const r=logo.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hold.release(e.pointerId);});
 logo.addEventListener('contextmenu',e=>e.preventDefault());logo.addEventListener('dragstart',e=>e.preventDefault());window.addEventListener('blur',hold.cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)hold.cancel();});
 function enter(){
  if(session||!api.available())return;
  const root=document.createElement('section');root.id='developerMode';root.setAttribute('aria-label','Developer Mode');
  root.innerHTML='<div class="dev-toolbar" role="toolbar" aria-label="Coordinate tools"><strong>DEVELOPER MODE</strong><span class="dev-count"></span><button data-dev="place">Place Marker</button><label><span class="sr-only">Selected marker</span><select data-dev="selection" aria-label="Selected marker"></select></label><button data-dev="delete">Delete Marker</button><button data-dev="undo">Undo</button><button data-dev="export">Export Coordinates</button><button data-dev="scene" hidden></button><button data-dev="exit">Exit Developer Mode</button><output class="dev-location"></output></div><div class="dev-walk-zone" aria-label="Walking joystick"></div><div class="dev-stick" hidden><i></i></div><div class="dev-note" role="status" aria-live="polite">WASD / arrows to walk · Shift to run<br>Touch: drag the lower-left area to walk</div><dialog aria-label="Discard unexported markers?"><strong>Unexported marker changes</strong><p>Exit and discard these changes? Export first if you want to keep them.</p><button data-dev="stay">Keep editing</button><button data-dev="discard">Discard and exit</button></dialog>';
  const app=api.canvas.parentElement,s=session={root,app,appMasked:app.classList.contains('developer-world-active'),world:createDeveloperWorld(),markers:new MarkerSession(),keys:new Set(),stick:new FloatingStick(),selected:null,last:performance.now(),abort:new AbortController(),urls:new Set(),menuHidden:api.menu.hidden,menuInert:api.menu.inert};
  const find=key=>root.querySelector('[data-dev="'+key+'"]');s.find=find;s.dialog=root.querySelector('dialog');s.note=root.querySelector('.dev-note');
  api.onEnter();api.menu.hidden=true;api.menu.inert=true;app.classList.add('developer-world-active');document.body.append(root);api.canvas.focus({preventScroll:true});
  function action(fn){return()=>{fn();if(session&&!s.dialog.open)api.canvas.focus({preventScroll:true});};}
  find('place').onclick=action(()=>{const m=s.markers.place(s.world.position());if(m)s.selected=m.id;paintMarkers(s);});
  find('selection').onchange=()=>{s.selected=Number(find('selection').value)||null;paintMarkers(s);};
  find('delete').onclick=action(()=>{s.markers.remove(s.selected);s.selected=null;paintMarkers(s);});
  find('undo').onclick=action(()=>{s.markers.undo();paintMarkers(s);});
  find('export').onclick=()=>exportMarkers(s);
  find('scene').onclick=action(()=>{s.world.interact();s.keys.clear();s.stick.reset();paintMarkers(s);});
  find('exit').onclick=requestExit;find('stay').onclick=()=>{s.dialog.close();api.canvas.focus();};find('discard').onclick=leave;
  s.dialog.addEventListener('cancel',()=>{s.keys.clear();s.stick.reset();});
  const signal=s.abort.signal;
  window.addEventListener('keydown',e=>{if(!session)return;e.stopPropagation();if(e.code==='Escape'){e.preventDefault();if(!s.dialog.open)requestExit();return;}if(e.target.closest?.('button,select,dialog')){if(e.repeat)e.preventDefault();return;}if(directions[e.code]){e.preventDefault();s.keys.add(e.code);}if(e.code==='KeyE'&&!e.repeat){e.preventDefault();s.world.interact();}}, {capture:true,signal});
  window.addEventListener('keyup',e=>{e.stopPropagation();s.keys.delete(e.code);},{capture:true,signal});
  const clear=()=>{s.keys.clear();s.stick.reset();paintStick(s);};window.addEventListener('blur',clear,{signal});document.addEventListener('visibilitychange',clear,{signal});window.addEventListener('resize',clear,{signal});
  const zone=root.querySelector('.dev-walk-zone');zone.addEventListener('pointerdown',e=>{if(e.button>0||s.dialog.open)return;if(s.stick.begin(e.pointerId,e.clientX,e.clientY)){e.preventDefault();zone.setPointerCapture(e.pointerId);api.canvas.focus();paintStick(s);}},{signal});
  zone.addEventListener('pointermove',e=>{if(s.stick.move(e.pointerId,e.clientX,e.clientY)){e.preventDefault();paintStick(s);}},{signal});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(event,e=>{if(s.stick.end(e.pointerId))paintStick(s);},{signal});
  api.canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;api.canvas.focus();const v=api.readView(),camera=s.world.camera;const marker=s.markers.markers.findLast(m=>m.scene===(s.world.g.interior||'world')&&Math.hypot(v.width/2+(m.x-camera.x)*camera.zoom-e.clientX,v.height/2+(m.y-camera.y)*camera.zoom-e.clientY)<23);if(marker){e.preventDefault();e.stopPropagation();s.selected=marker.id;paintMarkers(s);}},{signal});
  paintMarkers(s);paintLocation(s);
 }
 function requestExit(){if(!session)return;session.keys.clear();session.stick.reset();paintStick(session);if(session.markers.dirty)session.dialog.showModal();else leave();}
 function leave(){const s=session;if(!s)return;s.abort.abort();s.keys.clear();s.stick.reset();for(const url of s.urls)URL.revokeObjectURL(url);s.root.remove();if(!s.appMasked)s.app.classList.remove('developer-world-active');api.menu.hidden=s.menuHidden;api.menu.inert=s.menuInert;session=null;api.onExit();}
 async function exportMarkers(s){
  const data=s.markers.export(),json=JSON.stringify(data,null,2)+'\n',file=new File([json],'irthlingborough-marker-coordinates.json',{type:'application/json'});
  s.find('export').disabled=true;
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Irthlingborough marker coordinates'});}else{const url=URL.createObjectURL(file);s.urls.add(url);const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();}if(session===s){s.markers.exportedNow(data.markers);s.note.textContent=s.markers.dirty?'Coordinates exported. Newer edits still need exporting.':'Coordinates exported. All marker changes are in the JSON file.';}}
  catch(error){if(session===s)s.note.textContent=error.name==='AbortError'?'Export cancelled — markers are still here.':'Export unavailable in this browser. Keep editing and try Export again.';}
  finally{if(session===s)s.find('export').disabled=false;}
 }
 function paintMarkers(s){const select=s.find('selection');select.replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='Select marker';select.append(empty);for(const m of s.markers.markers){const option=document.createElement('option');option.value=m.id;option.textContent='#'+m.id+' · '+m.scene;select.append(option);}if(!s.markers.markers.some(m=>m.id===s.selected))s.selected=null;select.value=s.selected||'';s.root.querySelector('.dev-count').textContent=s.markers.markers.length+' markers';s.find('delete').disabled=s.selected===null;s.find('undo').disabled=!s.markers.history.length;}
 function paintLocation(s){const p=s.world.position();s.root.querySelector('.dev-location').textContent=p.scene+' · X '+p.x.toFixed(3)+' · Y '+p.y.toFixed(3)+' · Z '+p.z;const action=s.world.sceneAction(),button=s.find('scene');button.hidden=!action;button.textContent=action||'';}
 function paintStick(s){const circle=s.root.querySelector('.dev-stick');circle.hidden=s.stick.pointerId===null;circle.style.left=s.stick.x+'px';circle.style.top=s.stick.y+'px';circle.firstElementChild.style.transform='translate('+s.stick.knobX+'px,'+s.stick.knobY+'px)';}
 function drawMarkers(s,width,height,dpr){const c=api.context,camera=s.world.camera;c.setTransform(dpr,0,0,dpr,0,0);for(const m of s.markers.markers){if(m.scene!==(s.world.g.interior||'world'))continue;const x=width/2+(m.x-camera.x)*camera.zoom,y=height/2+(m.y-camera.y)*camera.zoom;c.beginPath();c.arc(x,y,14,0,Math.PI*2);c.fillStyle=m.id===s.selected?'#ffe091':'#ff9cce';c.fill();c.strokeStyle='#282137';c.lineWidth=3;c.stroke();c.fillStyle='#241d30';c.font='bold 12px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(m.id),x,y);} }
 return mode;
}
