// A full-screen drawn scene: the dig, the title, the boards and the visit. One
// layer runs whichever is needed; each scene paints itself, and tells the layer
// when it has finished.
import {DigScene} from './scene-dig.mjs?v=116';
import {TitleScene} from './scene-title.mjs?v=114';
import {WriteScene,PlanScene} from './scene-board.mjs?v=116';
import {VisitScene} from './scene-visit.mjs?v=116';
import {portraitOf} from './brother-look.mjs?v=114';
const KINDS={dig:DigScene,title:TitleScene,write1:WriteScene,write2:WriteScene,plan:PlanScene,visit:VisitScene};
export const readingTime=text=>1.5+text.length*.055;
const FACES={Guard:'assets/portraits/guard.svg'};
const faceOf=name=>(FACES[name]||portraitOf(name.toLowerCase()))+'?v=114';
export class SceneLayer{
 constructor({parent,sound,audio,done,reduced,touch}){
  Object.assign(this,{sound,audio,done,reduced,touch});this.scene=null;this.kind=null;this.keys=new Set();
  const r=this.root=document.createElement('section');r.id='sceneLayer';r.className='screen';r.hidden=true;r.setAttribute('aria-label','Story scene');
  r.innerHTML='<canvas aria-hidden="true"></canvas><p class="scene-hint" hidden></p><div class="scene-line" role="status" aria-live="polite" hidden><img alt=""><div><strong></strong><span></span></div></div><button type="button" class="scene-act" hidden></button><i class="scene-shade"></i>';
  parent.append(r);this.canvas=r.querySelector('canvas');this.c=this.canvas.getContext('2d');this.line=r.querySelector('.scene-line');this.button=r.querySelector('.scene-act');this.hint=r.querySelector('.scene-hint');this.shade=r.querySelector('.scene-shade');
  this.button.onclick=e=>{e.stopPropagation();this.audio.init();this.scene?.action?.();};
  // The game's own touch guard listens further up; a scene keeps its touches.
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])r.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  r.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;this.audio.init();try{r.setPointerCapture(e.pointerId);}catch{}this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,far:0};this.scene?.press?.(e.clientX,e.clientY);});
  r.addEventListener('pointermove',e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.far=Math.max(d.far,Math.hypot(d.x-d.sx,d.y-d.sy));if(d.far>9)this.scene?.pan?.(dx,dy);});
  const up=e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;this.drag=null;if(e.type==='pointerup'&&d.far<=9)this.tap(d.x,d.y);else this.scene?.release?.();};
  r.addEventListener('pointerup',up);r.addEventListener('pointercancel',up);
 }
 get open(){return !!this.scene;}
 begin(kind,g){
  this.kind=kind;this.g=g;this.keys.clear();this.drag=null;this.say(null);this.tip('');this.act('');this.fade(0);this.root.dataset.kind=kind;this.t=0;this.resize();
  this.scene=new KINDS[kind](this,kind);
 }
 close(){this.scene?.leave?.();this.scene=null;this.kind=null;this.say(null);this.tip('');this.act('');}
 finish(){if(!this.scene)return;const kind=this.kind;this.close();this.done(kind);}
 resize(){const w=this.root.clientWidth||innerWidth,h=this.root.clientHeight||innerHeight,k=Math.min(2,devicePixelRatio||1);if(this.canvas.width!==Math.round(w*k)||this.canvas.height!==Math.round(h*k)){this.canvas.width=Math.round(w*k);this.canvas.height=Math.round(h*k);}this.w=w;this.h=h;this.k=k;}
 step(dt){
  if(!this.scene)return;this.t+=dt;this.resize();
  if(this.speech){this.speech.left-=dt;if(this.speech.left<=0&&!this.speech.hold)this.next();}
  if(!this.scene)return;this.scene.step(dt);if(!this.scene)return;
  const c=this.c;c.setTransform(this.k,0,0,this.k,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,this.w,this.h);c.save();this.scene.draw(c,this.w,this.h);c.restore();
 }
 fade(v){this.shade.style.opacity=String(v);}
 tip(text){this.hint.hidden=!text;if(this.hint.textContent!==text)this.hint.textContent=text;}
 act(label,quiet=false){this.button.hidden=!label;if(label&&this.button.textContent!==label)this.button.textContent=label;this.button.classList.toggle('resting',quiet);}
 // A spoken line along the bottom, or a run of them. A tap hurries it on.
 say(line,{seconds=null,plain=false,then=null,hold=false}={}){
  this.speech=null;this.line.hidden=!line;if(!line)return;
  const [who,text]=line,img=this.line.querySelector('img');this.line.classList.toggle('plain',plain);img.hidden=plain;if(!plain){const src=faceOf(who);if(img.getAttribute('src')!==src)img.src=src;}
  this.line.querySelector('strong').textContent=plain?'':who;this.line.querySelector('span').textContent=text;this.speech={left:seconds??readingTime(text),age:0,then,hold};
 }
 talk(lines,then){const rest=lines.slice(),go=()=>{const l=rest.shift();if(!l){this.say(null);then?.();return;}if(!l[1]){this.say(null);this.speech={left:l[2]||2.1,then:go,silent:true};return;}this.say(l,{then:go});};go();}
 next(){const s=this.speech;if(!s)return;this.speech=null;this.line.hidden=true;s.then?.();}
 tap(x,y){if(this.speech&&!this.speech.hold&&!this.speech.silent&&this.line.dataset.at!==''&&(this.scene?.canSkip?.()??true)){this.next();return;}this.scene?.tap?.(x,y);}
 key(e,down){
  if(!this.scene)return false;const arrows={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
  if(arrows[e.code]){down?this.keys.add(arrows[e.code]):this.keys.delete(arrows[e.code]);return true;}
  if(!down||e.repeat)return ['Space','Enter','KeyE'].includes(e.code);
  if(['Space','Enter','KeyE'].includes(e.code)){this.audio.init();if(!this.button.hidden)this.scene.action?.();else this.tap(this.w/2,this.h/2);return true;}
  return false;
 }
}
