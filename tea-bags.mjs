// Optional, non-solid collectibles. Coordinates belong to this activity only.
export const TEA_BAG_SIZE=14,TEA_BAG_RADIUS=7,TEA_BAG_TURN_SECONDS=6;
export const TEA_BAG_IMAGE_CROP=Object.freeze({x:0,y:0,size:32});
import {TEA_BAG_REQUIREMENTS} from './tea-bag-manifest.mjs?v=39';
export let TEA_BAG_LOCATIONS=Object.freeze([]);
import {EAST_TEA,reached,picked} from './tea-bags-east.mjs?v=148';
let ready=false;
export const teaBagsReady=()=>ready;

export function cleanTeaBagIds(ids){
 return [...new Set((Array.isArray(ids)?ids:[]).filter(id=>Number.isSafeInteger(id)&&id>0))];
}

export function configureTeaBags(data){
 if(data?.map!=='irthlingborough'||!Array.isArray(data.markers))throw Error('Invalid tea bag coordinate file');
 const seen=new Set();
 const positions=data.markers.map(p=>{
  if(!Number.isSafeInteger(p.id)||p.id<=0||seen.has(p.id)||![p.x,p.y,p.z].every(Number.isFinite)||p.z!==0||typeof p.scene!=='string'||!p.scene)throw Error('Invalid tea bag marker');
  seen.add(p.id);
  return Object.freeze({id:p.id,x:p.x,y:p.y,z:p.z,scene:p.scene});
 });
 if(positions.length!==TEA_BAG_REQUIREMENTS.length||TEA_BAG_REQUIREMENTS.some(p=>!positions.some(q=>q.id===p.id&&q.scene===p.scene)))throw Error('Tea bag manifest does not match placements');
 TEA_BAG_LOCATIONS=Object.freeze(positions);ready=true;
 return TEA_BAG_LOCATIONS;
}

export function teaBagProgress(g,positions=TEA_BAG_REQUIREMENTS){
 const ids=new Set(cleanTeaBagIds(g.adventure.data.hiddenTeaBags));
 const collected=positions.reduce((n,p)=>n+Number(ids.has(p.id)),0),total=positions.length;
 return {collected,total,complete:total>0&&collected===total};
}

export function teaBagJournal(g){
 const p=teaBagProgress(g);
 return p.total?`<article class="journal-current tea-bag-hunt"><span>COLLECTIBLES</span><h3>Hidden Tea Bags: ${p.collected}/${p.total}${p.complete?' — Complete':''}</h3><p>Dad’s missing teabags are scattered throughout the borough. Walk into a teabag to collect it.</p></article>`:'';
}

export function teaBagAnimation(time){
 const turn=time*Math.PI*2/TEA_BAG_TURN_SECONDS,face=Math.cos(turn);
 return {y:-2.5+Math.sin(time*Math.PI)*1.4,scaleX:(face<0?-1:1)*(.35+.65*Math.abs(face))};
}

export class TeaBagHunt{
 constructor({positions=null,note=()=>{},notify=()=>{},save=()=>{},hideNotice=()=>{},canNotify=()=>true}={}){
  this.positions=positions;this.note=note;this.notify=notify;this.save=save;this.hideNotice=hideNotice;this.canNotify=canNotify;
  this.pending=new WeakMap();this.game=null;this.image=null;
 }
 get locations(){
  if(this.positions||!EAST_TEA.length)return this.positions||TEA_BAG_LOCATIONS;
  // The first twenty arrive a moment after the game does.
  if(this.from!==TEA_BAG_LOCATIONS){this.from=TEA_BAG_LOCATIONS;this.all=[...TEA_BAG_LOCATIONS,...EAST_TEA];}
  return this.all;
 }
 async load(){
  const image=new Image();this.image=image;
  const decoded=new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Tea bag sprite unavailable'));});
  image.src=new URL('./assets/tea-bag.svg',import.meta.url);
  const coordinates=fetch(new URL('./tea-bag-coordinates.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Tea bag coordinates unavailable');return r.json();}).then(configureTeaBags);
  await Promise.all([decoded,coordinates]);return true;
 }
 step(g,{active=false,notifications=false}={}){
  if(this.game!==g){this.hideNotice();this.game=g;}
  let pending=this.pending.get(g);if(!pending){pending=[];this.pending.set(g,pending);}
  if(active&&!g.inCar&&!g.onBike&&!g.riding&&!g.circuit.active&&!g.story.controlLocked&&!g.garageIntro.active&&!g.arrested&&!g.destroyed&&!g.repair&&!g.custody.active&&!g.treasure.revealing&&!g.globo?.active){
   const ids=new Set(cleanTeaBagIds(g.adventure.data.hiddenTeaBags)),scene=g.interior||'world';
   for(const p of this.locations){
    if(p.scene!==scene||ids.has(p.id)||!(p.by?reached(p,g):Math.hypot(g.player.x-p.x,g.player.y-p.y)<=11+TEA_BAG_RADIUS))continue;
    ids.add(p.id);g.adventure.data.hiddenTeaBags=[...ids];
    // One hunt, one number: only the phone splits it into acts.
    const progress=teaBagProgress(g,this.locations);
    pending.push(`TEA BAG COLLECTED — ${progress.collected}/${progress.total}`);
    if(p.east)picked(p,g);this.note();this.save();
   }
  }
  if(!notifications)this.hideNotice();
  else if(pending.length&&this.canNotify())this.notify(pending.shift());
 }
 draw(c,g,time){
  if(g.circuit.active||!this.image?.complete||!this.image.naturalWidth)return;
  const ids=new Set(cleanTeaBagIds(g.adventure.data.hiddenTeaBags)),scene=g.interior||'world',animation=teaBagAnimation(time),crop=TEA_BAG_IMAGE_CROP;
  for(const p of this.locations){
   if(p.scene!==scene||ids.has(p.id))continue;
   // Paper on snow: over the river each has a bit of shade under it.
   if(p.east){const r=9.5-animation.y*.35;c.save();c.fillStyle='#26304a30';c.beginPath();c.ellipse(p.x,p.y+3,r*1.15,r*.9,0,0,Math.PI*2);c.fill();c.fillStyle='#26304a4a';c.beginPath();c.ellipse(p.x,p.y+3.5,r*.8,r*.62,0,0,Math.PI*2);c.fill();c.restore();}
   c.save();c.translate(p.x,p.y+animation.y);c.scale(animation.scaleX,1);
   c.drawImage(this.image,crop.x,crop.y,crop.size,crop.size,-TEA_BAG_SIZE/2,-TEA_BAG_SIZE/2,TEA_BAG_SIZE,TEA_BAG_SIZE);c.restore();
  }
 }
 beforeActors(person,g,time){
  let drawn=false;
  return (...args)=>{if(!drawn){this.draw(args[0],g,time);drawn=true;}return person(...args);};
 }
}
