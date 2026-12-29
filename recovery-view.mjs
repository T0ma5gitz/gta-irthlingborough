import {titles} from './incident-art.mjs?v=128';
// Visible ink rectangles in the two original 1672 × 941 PNGs, including a soft edge.
const artwork={busted:[611,403,450,134],wasted:[448,366,771,202]};
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const impactScale=u=>1+.32*(1-ease(u/.13))-.038*Math.sin(Math.PI*ease((u-.11)/.18));
export class RecoveryView{
 constructor(root){
  const d=root.ownerDocument,el=this.element=d.createElement('section');
  el.id='recoveryScreen';el.hidden=true;el.setAttribute('role','status');
  this.game=d.getElementById('game');
  this.letters={};
  for(const [kind,[x,y,w,h]] of Object.entries(artwork)){
   const crop=d.createElement('div'),img=d.createElement('img');
   crop.hidden=true;crop.style.aspectRatio=w+'/'+h;
   img.src=titles[kind];img.alt=kind==='busted'?'Busted':'Wasted';
   img.style.cssText='width:'+1672/w*100+'%;left:'+-x/w*100+'%;top:'+-y/h*100+'%';
   crop.append(img);el.append(crop);this.letters[kind]=crop;
  }
  root.append(el);
  this.entered=new WeakSet();
  this.stars=d.getElementById('wanted');
 }
 pursuit(g,enabled,still){
  const stars=this.stars;
  const active=!!g.wanted&&!g.story.active&&!g.incidentLocked;
  stars.classList.toggle('losing',active&&g.escape>0);
  if(!active){this.entrance?.cancel();this.entrance=null;return;}
  if(!enabled||!g.policeTutorial||still||!stars.animate)return;
  if(this.entered.has(g.cops))return;
  const b=stars.getBoundingClientRect();
  if(!b.width)return; // Wait until the HUD has its final layout after a modal.
  this.entered.add(g.cops);
  const x=innerWidth/2-b.left-b.width/2,y=innerHeight/2-b.top-b.height/2;
  const pose=(k,s)=>'translate('+x*k+'px,'+y*k+'px) scale('+s+')';
  this.entrance=stars.animate([{opacity:0,transform:pose(1,.7)},{offset:.29,opacity:1,transform:pose(.95,1.45)},
   {offset:.8,opacity:1,transform:pose(.02,1.06)},{opacity:1,transform:pose(0,1)}],
   {duration:900,easing:'cubic-bezier(.34,.07,.2,1)'});
 }
 focus(g,camera,still){
  const target=g.destroyed?.pose||g.actor;
  const o=this.origin??={x:camera.x,y:camera.y,zoom:camera.zoom};
  const k=still?0:ease(g.incident.age/3.7);
  camera.x=o.x+(target.x-o.x)*k;camera.y=o.y+(target.y-o.y)*k;camera.zoom=o.zoom*(1+.17*k);
 }
 paint(g,enabled,still){
  const s=enabled?g.incident:null,locked=enabled&&g.incidentLocked;
  this.pursuit(g,enabled,still);
  if(!locked&&!this.locked)return;
  this.locked=locked;
  document.body.classList.toggle('recovery-locked',locked);
  for(const id of ['hud','touchControls'])document.getElementById(id).inert=locked;
  this.element.hidden=!s;document.body.classList.toggle('recovery-splash',!!s);
  if(!s||s.arrival){
   this.origin=null;this.game.style.filter='';
   for(const crop of Object.values(this.letters))crop.hidden=true;
  }
  if(!s)return;
  const t=s.age;
  if(!s.arrival){
   this.game.style.filter='grayscale('+ease(t)+')';
   const crop=this.letters[s.kind];crop.hidden=t<2;
   if(t>=2){
    const u=t-2,scale=still?1:impactScale(u);
    crop.style.transform='scale('+scale+')';
   }
  }
  const fade=!s.arrival?ease(t-3):1-ease(t/.65);
  this.element.style.setProperty('--black',fade);
 }
}
