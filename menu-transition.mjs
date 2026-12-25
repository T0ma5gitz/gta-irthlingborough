// One copy of the existing logo glides into its exact menu slot. Only opacity
// and transforms animate; the menu keeps its normal responsive layout.
export function revealMenu({intro,menu,reveal,reducedMotion=false,schedule=setTimeout,cancel=clearTimeout}){
 const original=intro.querySelector('.intro-game-logo'),from=original?.getBoundingClientRect();
 if(!original||!from?.width){reveal();return ()=>{};}
 const parent=original.parentElement,oldStyle=original.getAttribute('style'),oldClass=original.className;
 const host=document.createElement('div'),image=original;
 // Install the already decoded, already visible image above both screens
 // before switching overlays. A fresh clone can decode one frame too late.
 host.className='menu-bridge';host.setAttribute('aria-hidden','true');image.className='menu-bridge-logo';
 Object.assign(image.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 host.append(image);menu.parentElement.append(host);menu.classList.add('title-arriving');menu.inert=true;
 reveal();
 const target=menu.querySelector('.game-logo'),to=target.getBoundingClientRect();
 Object.assign(image.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
 const duration=reducedMotion?350:1450,transform=`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`;
 let finished=false,timer,animations=[];
 const finish=()=>{if(finished)return;finished=true;cancel(timer);menu.classList.remove('title-arriving');animations.forEach(a=>a.cancel());parent.append(image);image.className=oldClass;if(oldStyle===null)image.removeAttribute('style');else image.setAttribute('style',oldStyle);host.remove();menu.inert=false;};
 if(image.animate){
  animations.push(image.animate(reducedMotion?[{opacity:1},{opacity:0}]:[{transform,opacity:1},{transform:'translate(0,0) scale(1)',opacity:1}],{duration,easing:'cubic-bezier(.22,.75,.19,1)',fill:'both'}));
  animations.push(host.animate([{backgroundColor:'#100f1c'},{backgroundColor:'transparent',offset:.82},{backgroundColor:'transparent'}],{duration,fill:'both'}));
  animations[0].finished.then(finish,()=>{});
 }else{host.style.transition=`opacity ${duration}ms ease`;host.style.opacity='0';}
 // Animation cancellation, rotation or a suspended tab must never trap a menu.
 timer=schedule(finish,duration+120);return finish;
}
