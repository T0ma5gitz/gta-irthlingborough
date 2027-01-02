// One wheel: who he is along the top, what he is holding along the bottom.
// Opened the way changing brother is: hold on him, slide, let go. Or C.
import {SwitchGesture} from './brother-switch.mjs?v=169';
import {THINGS,picture} from './after-hand.mjs?v=176';
const TEAM=[['lewis','Lewis'],['charlie','Charlie'],['isaac','Isaac']],R=112,rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Five to a ring, and another ring outside it when there is that much to carry.
export const ring=n=>Array.from({length:n},(_,i)=>{const row=Math.floor(i/5),m=Math.min(5,n-row*5),k=i%5,gap=row?30:m>4?40:m>2?46:58;return [90-(k-(m-1)/2)*gap,R+row*86];});
export class Wheel{
 constructor(root,{world,audio,allowed,app}){
  this.world=world;this.root=root;this.audio=audio;this.app=app;this.allowed=allowed;const el=this.el=document.createElement('div');el.className='am-wheel';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label','Who you are and what you’re holding');root.append(el);this.cells=[];
  for(const [id] of TEAM)new Image().src='./assets/portraits/winter/'+id+'.svg?v=112';
  el.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b||b.disabled){this.gesture.cancel();return;}this.gesture.cancel(true);this.choose(b.dataset.pick);});
  this.gesture=new SwitchGesture({allowed,refusal:()=>'',show:(x,y)=>this.show(x,y),paint:i=>this.paint(i),hide:x=>this.hide(x),confirm:id=>this.choose(id),haptic:()=>navigator.vibrate?.(12)});
 }
 get on(){return this.gesture.active;}
 get anchor(){const w=this.world,c=w.camera,p=w.g.player,r=this.app.getBoundingClientRect();return {x:r.left+r.width/2+(p.x-c.x)*c.zoom,y:r.top+r.height/2+(p.y-c.y)*c.zoom,radius:clamp(30*c.zoom,34,78)};}
 over(x,y){if(!this.allowed())return false;const a=this.anchor;return Math.hypot(x-a.x,y-a.y)<=a.radius;}
 show(x,y){
  const w=this.world,area=this.root.getBoundingClientRect(),crew=w.crew,spots=ring(w.bag.length),far=Math.max(R,...spots.map(s=>s[1])),side=Math.min(area.width/2,R+48),cx=clamp(x-area.left,side,area.width-side),cy=clamp(y-area.top,R+50,Math.max(R+50,area.height-far-62));this.audio.effects?.play('switchInhale');
  const cell=(kind,id,name,art,deg,r,o)=>'<button type="button" class="am-pick am-'+kind+(o.now?' now':'')+'" data-pick="'+id+'" style="--x:'+(Math.cos(deg*rad)*r).toFixed(1)+'px;--y:'+(Math.sin(deg*rad)*r).toFixed(1)+'px"'+(o.off?' disabled':'')+(o.now?' aria-current="true"':'')+' aria-label="'+name+(o.off?', not here':o.now?', now':'')+'">'+art+'<span>'+name+'</span></button>';
  this.el.innerHTML='<i class="am-hub"></i>'+TEAM.map(([id,name],i)=>cell('who',id,name,'<img alt="" src="./assets/portraits/winter/'+id+'.svg?v=112">',[-148,-90,-32][i],R,{off:!crew.includes(id),now:id==='charlie'})).join('')+w.bag.map((id,i)=>cell('what',id,THINGS[id].name,picture(id),...spots[i],{now:id===w.hand.item})).join('');
  this.el.style.setProperty('--cx',cx+'px');this.el.style.setProperty('--cy',cy+'px');this.el.hidden=false;this.app.classList.add('after-choosing');this.root.classList.add('choosing');
  this.cells=[...this.el.querySelectorAll('.am-pick:not(:disabled)')];
  return this.cells.map(b=>({id:b.dataset.pick,x:area.left+cx+parseFloat(b.style.getPropertyValue('--x')),y:area.top+cy+parseFloat(b.style.getPropertyValue('--y')),radius:46}));
 }
 paint(i){this.cells.forEach((b,k)=>b.classList.toggle('selected',k===i));}
 hide(exhale){if(this.el.hidden)return;if(exhale)this.audio.effects?.play('switchExhale');this.el.hidden=true;this.el.innerHTML='';this.app.classList.remove('after-choosing');this.root.classList.remove('choosing');}
 choose(id){if(THINGS[id])this.world.hand.equip(id);}
 key(e){
  const g=this.gesture;
  if(g.pointerId==='keyboard'){
   const d={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];
   if(d){const from=g.faces[g.picked]||g.faces[0];let best=-1,low=1e9;g.faces.forEach((f,i)=>{const x=f.x-from.x,y=f.y-from.y,along=x*d[0]+y*d[1],off=Math.abs(x*d[1])+Math.abs(y*d[0]);if(along>6&&along+off*1.5<low){low=along+off*1.5;best=i;}});if(best>=0)g.pick(best);}
   else if(e.repeat);else if(['Enter','Space','KeyC','KeyE'].includes(e.code))g.accept();else if(e.code==='Escape')g.cancel();
   e.preventDefault();return true;
  }
  if(e.code!=='KeyC'||e.repeat||!this.allowed())return false;
  const a=this.anchor;if(g.begin('keyboard',a.x,a.y,0)&&g.active){const n=g.faces.findIndex(f=>THINGS[f.id]&&f.id!==this.world.hand.item);g.pick(n);}e.preventDefault();return true;
 }
}
