// A full-screen drawn scene: the dig, the title, the boards and the visit. One
// layer runs whichever is needed; each scene paints itself, and tells the layer
// when it has finished.
import {PodBoardScene} from './scene-pod-board.mjs?v=151';
import {DigScene} from './scene-dig.mjs?v=145';
import {TitleScene} from './scene-title.mjs?v=114';
import {WriteScene,PlanScene,TickScene,LookScene} from './scene-board.mjs?v=145';
import {VisitScene} from './scene-visit.mjs?v=145';
import {KeypadScene,FaceScene} from './scene-keypad.mjs?v=166';
import {PosterScene,PodCardScene,DragScene} from './scene-pod.mjs?v=169';
import {DarkScene,DetonateScene,LeverScene} from './scene-finale.mjs?v=148';
import {GiantScene} from './scene-giant.mjs?v=169';
import {GiantWake,BoardScene} from './scene-giant-board.mjs?v=169';
import {PizzaScene} from './scene-pizza.mjs?v=154';
import {portraitOf} from './brother-look.mjs?v=131';
const KINDS={dig:DigScene,title:TitleScene,write1:WriteScene,write2:WriteScene,plan:PlanScene,visit:VisitScene,tick:TickScene,board:LookScene,keypad:KeypadScene,face:FaceScene,poster:PosterScene,podcard:PodCardScene,drag:DragScene,dark:DarkScene,detonate:DetonateScene,lever:LeverScene,giant:GiantScene,giantwake:GiantWake,giantboard:BoardScene,podboard:PodBoardScene,pizza:PizzaScene};
export const readingTime=text=>1.5+text.length*.055;
const FACES={Guard:'assets/portraits/guard.svg'};
const faceOf=name=>(FACES[name]||portraitOf(name.toLowerCase()))+'?v=114';
export class SceneLayer{
 constructor({parent,sound,audio,done,reduced,touch,view}){
  Object.assign(this,{sound,audio,done,reduced,touch,view});this.scene=null;this.kind=null;this.keys=new Set();
  const r=this.root=document.createElement('section');r.id='sceneLayer';r.className='screen';r.hidden=true;r.setAttribute('aria-label','Story scene');
  r.innerHTML='<canvas aria-hidden="true"></canvas><p class="scene-hint" hidden></p><div class="scene-line" role="status" aria-live="polite" hidden><img alt=""><div><strong></strong><span></span></div><em class="scene-next" aria-hidden="true"></em></div><em class="scene-next alone" aria-hidden="true" hidden></em><button type="button" class="scene-act" hidden></button><i class="scene-shade"></i>';
  parent.append(r);this.canvas=r.querySelector('canvas');this.c=this.canvas.getContext('2d');this.line=r.querySelector('.scene-line');this.button=r.querySelector('.scene-act');this.hint=r.querySelector('.scene-hint');this.alone=r.querySelector('.scene-next.alone');this.shade=r.querySelector('.scene-shade');
  this.button.onclick=e=>{e.stopPropagation();this.audio.init();this.scene?.action?.();};
  // The game's own touch guard listens further up; a scene keeps its touches.
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])r.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  r.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;this.audio.init();try{r.setPointerCapture(e.pointerId);}catch{}this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,far:0};this.scene?.press?.(e.clientX,e.clientY);});
  r.addEventListener('pointermove',e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.far=Math.max(d.far,Math.hypot(d.x-d.sx,d.y-d.sy));if(d.far>9)this.scene?.pan?.(dx,dy);});
  const up=e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;this.drag=null;if(e.type==='pointerup'&&d.far<=9)this.tap(d.x,d.y);else this.scene?.release?.();};
  r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
 }
 get open(){return !!this.scene;}
 // The visit happens in the real room, so the room has to be drawn behind it.
 get clear(){return ['visit','keypad','podcard','podboard','drag','detonate','lever','giantwake'].includes(this.kind);}
 begin(kind,g){
  this.kind=kind;this.g=g;this.keys.clear();this.drag=null;this.say(null);this.tip('');this.act('');this.fade(0);this.rest(null);this.root.dataset.kind=kind;for(const n of this.root.querySelectorAll('.scene-next'))n.dataset.word=this.touch()?'TAP':'CLICK';this.t=0;this.resize();
  this.scene=new KINDS[kind](this,kind,g);
 }
 close(){this.scene?.leave?.();this.scene=null;this.kind=null;this.say(null);this.tip('');this.act('');}
 finish(){if(!this.scene)return;const kind=this.kind;this.close();this.done(kind);}
 resize(){const w=this.root.clientWidth||innerWidth,h=this.root.clientHeight||innerHeight,k=Math.min(2,devicePixelRatio||1);if(this.canvas.width!==Math.round(w*k)||this.canvas.height!==Math.round(h*k)){this.canvas.width=Math.round(w*k);this.canvas.height=Math.round(h*k);}this.w=w;this.h=h;this.k=k;}
 step(dt){
  if(!this.scene)return;this.t+=dt;this.resize();
  if(this.speech){const s=this.speech;s.age=(s.age||0)+dt;s.left-=dt;if(s.wait)this.line.classList.toggle('idle',s.age>3.2);else if(s.left<=0)this.next();}
  if(this.resting){this.resting.age+=dt;this.alone.classList.toggle('idle',this.resting.age>3.2);}
  if(!this.scene)return;this.scene.step(dt);if(!this.scene)return;
  const c=this.c;c.setTransform(this.k,0,0,this.k,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';if(this.clear)c.clearRect(0,0,this.w,this.h);else{c.fillStyle='#000';c.fillRect(0,0,this.w,this.h);}c.save();this.scene.draw(c,this.w,this.h);c.restore();
 }
 fade(v){this.shade.style.opacity=String(v);}
 tip(text){this.hint.hidden=!text;if(this.hint.textContent!==text)this.hint.textContent=text;}
 act(label,quiet=false){this.button.hidden=!label;if(label&&this.button.textContent!==label)this.button.textContent=label;this.button.classList.toggle('resting',quiet);}
 // A spoken line along the bottom, or a run of them. One that waits stays up
 // until it is tapped, however long that takes.
 say(line,{seconds=null,plain=false,then=null,wait=false}={}){
  this.speech=null;this.line.hidden=!line;if(!line)return;
  const [who,text]=line,img=this.line.querySelector('img');this.line.classList.toggle('plain',plain);this.line.classList.toggle('waits',wait);this.line.classList.remove('idle');img.hidden=plain;if(!plain){const src=faceOf(who);if(img.getAttribute('src')!==src)img.src=src;}
  this.line.querySelector('strong').textContent=plain?'':who;this.line.querySelector('span').textContent=text;this.speech={left:seconds??readingTime(text),age:0,then,wait};
 }
 talk(lines,then){const rest=lines.slice(),go=()=>{const l=rest.shift();if(!l){this.say(null);then?.();return;}if(!l[1]){this.say(null);this.speech={left:l[2]||2.1,then:go,silent:true};return;}this.say(l,{then:go,wait:true});};go();}
 // Nobody is talking, but the picture is finished: carry on when he likes.
 rest(then){this.resting=then?{then,age:0}:null;this.alone.hidden=!then;this.alone.classList.remove('idle');}
 next(){const s=this.speech;if(!s)return;this.speech=null;this.line.hidden=true;s.then?.();}
 tap(x,y,key=false){
  if(this.resting){if(this.resting.age>.3){const go=this.resting.then;this.rest(null);go();}return;}
  // The tap that brought a line up cannot also be the one that clears it.
  if(this.speech&&!this.speech.silent&&(this.scene?.canSkip?.()??true)){if(!this.speech.wait||this.speech.age>.28)this.next();return;}this.scene?.tap?.(x,y,key);}
 key(e,down){
  if(!this.scene)return false;if(this.scene.key?.(e,down))return true;const arrows={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
  if(arrows[e.code]){down?this.keys.add(arrows[e.code]):this.keys.delete(arrows[e.code]);return true;}
  if(!down||e.repeat)return ['Space','Enter','KeyE'].includes(e.code);
  if(['Space','Enter','KeyE'].includes(e.code)){this.audio.init();if(!this.button.hidden)this.scene.action?.();else this.tap(this.w/2,this.h/2,true);return true;}
  return false;
 }
}
