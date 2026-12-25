// Temporary glass and casing. The live app stays in its original grid cell.
const powerOff=160,lift=920,hold=250,wipe=440;
const wallpaper='assets/gertrude-miami.png';
const dateFormat=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'});

// A rising wrist arc, easing out of the tilt as the glass meets the viewport.
const arc=[
  {transform:'perspective(1250px) translate3d(49vw,78vh,0) rotateZ(29deg) rotateX(37deg) rotateY(-26deg) scale(.39)'},
  {transform:'perspective(1250px) translate3d(21vw,23vh,0) rotateZ(15deg) rotateX(20deg) rotateY(-16deg) scale(.69)',offset:.49},
  {transform:'perspective(1250px) translate3d(5vw,4vh,0) rotateZ(4deg) rotateX(7deg) rotateY(-5deg) scale(.91)',offset:.78},
  {transform:'perspective(1250px) translate3d(0,0,0) rotateZ(0deg) rotateX(0deg) rotateY(0deg) scale(1)'}
 ];
const move=(device,reverse=false)=>device.animate(arc,{duration:lift,delay:reverse?powerOff:0,direction:reverse?'reverse':'normal',easing:'cubic-bezier(.37,.06,.49,1)',fill:'both'});
const fade=(element,start,duration,from,to)=>element.animate([{opacity:from},{opacity:to}],{delay:start,duration,fill:'both',easing:'ease-in-out'});

function handset(panel,lock=''){
 const screen=panel.parentElement,device=document.createElement('div');
 device.className='phone-device';
 device.setAttribute('aria-hidden','true');
 device.innerHTML=`
  <div class="phone-rail"><i></i><i></i><i></i><i></i></div>
  <div class="phone-glass">
   <div class="phone-off"></div>
   ${lock}
   <div class="phone-island"></div>
  </div>`;
 screen.classList.add('lifting');
 screen.append(device);
 return device;
}

function motion(device,animation,effects){
 const clear=()=>{
  for(const effect of effects)effect.cancel();
  device.parentElement?.classList.remove('lifting','lowering');
  device.remove();
 };
 return {finished:animation.finished.finally(clear),cancel:()=>animation.cancel()};
}

export function lowerPhone(panel){
 const device=handset(panel);
 device.parentElement.classList.add('lowering');
 // Cover the live display before moving the sleeping handset away.
 return motion(device,move(device,true),[
  fade(device,0,powerOff,0,1),
  fade(panel,powerOff-1,1,1,0)
 ]);
}

export function liftPhone(panel,game){
 const device=handset(panel,`<div class="lock-sheet">
    <img alt="" draggable="false">
    <div class="lock-info"><div class="lock-date"></div><time></time></div>
    <div class="lock-tools">
     <svg viewBox="0 0 24 24"><path d="M7 2h10v3H7zm0 4h10l-2 5v9a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-9z"/><circle cx="12" cy="14" r="1.7" fill="#353539"/></svg>
     <svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2m8 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10m0 1.6a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 1 1 0-6.8"/></svg>
    </div>
    <div class="lock-status"><svg viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3h1a1 1 0 0 1 1 1v10H4V11a1 1 0 0 1 1-1zm3 0h6V7a3 3 0 0 0-6 0z"/></svg></div>
   </div>`);
 const sheet=device.querySelector('.lock-sheet'),time=sheet.querySelector('time');
 sheet.querySelector('img').src=wallpaper;
 sheet.querySelector('.lock-date').textContent=dateFormat.format(new Date());
 sheet.querySelector('.lock-status').append(panel.querySelector('.hs-status > svg').cloneNode(true));
 time.textContent=game.clock.text;
 const effects=[
  move(device),fade(sheet,lift*.48,lift*.49,0,1),
  fade(panel,lift-80,75,0,1),fade(device.querySelector('.phone-off'),lift-70,65,1,0),
  fade(device.querySelector('.phone-island'),lift+hold,140,1,0),
  fade(device.querySelector('.phone-rail'),lift+hold+wipe-200,200,1,0)
 ];
 const unlock=sheet.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],
  {delay:lift+hold,duration:wipe,easing:'cubic-bezier(.45,.02,.18,1)',fill:'both'});
 return {...motion(device,unlock,effects),
  clock(value){if(time.textContent!==value)time.textContent=value;}};
}
