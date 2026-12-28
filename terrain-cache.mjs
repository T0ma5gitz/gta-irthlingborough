import {visibleArea} from './frame-space.mjs?v=90';

// A four-pixel bleed supplies neighbouring texels at fractional camera zoom.
// Use an exact pixel/world ratio for the interior of every tile.
const SIZE=1024, PIXELS=666, BLEED=4, SIDE=PIXELS+2*BLEED, SCALE=PIXELS/SIZE;
const schedule=fn=>typeof requestIdleCallback==='function'
 ? requestIdleCallback(fn) : setTimeout(fn,48);
export class TerrainCache {
 constructor(paintGround,width,height,west,idle=schedule){
  this.ground=paintGround;this.idle=idle;
  this.tiles=new Map();this.limit=20;this.generated=0;
  this.size=SIZE;this.scale=SCALE;
  this.minX=Math.floor(west/SIZE);this.maxX=Math.ceil(width/SIZE)-1;
  this.maxY=Math.ceil(height/SIZE)-1;
  this.pending=false;this.next=[];this.last=null;this.bare=new Set();
 }
 get bytes(){return this.tiles.size*SIDE*SIDE*4;}
 coverage({left,top,right,bottom}){
  const cells=[];
  for(let y=Math.max(0,Math.floor(top/SIZE));y<=Math.min(this.maxY,Math.floor(bottom/SIZE));y++)
   for(let x=Math.max(this.minX,Math.floor(left/SIZE));x<=Math.min(this.maxX,Math.floor(right/SIZE));x++)
    cells.push({key:x+','+y,x:x*SIZE,y:y*SIZE});
  return cells;
 }
 tile({key,x,y}){
  let canvas=this.tiles.get(key);
  if(canvas)this.tiles.delete(key);
  else{
   if(this.tiles.size>=this.limit){
    const oldest=this.tiles.keys().next().value;
    canvas=this.tiles.get(oldest);this.tiles.delete(oldest);
   }else{
    canvas=document.createElement('canvas');canvas.width=canvas.height=SIDE;
   }
   const p=canvas.getContext('2d',{alpha:false});
   p.save();
   p.setTransform(1,0,0,1,0,0);
   p.fillStyle='#8bab9e';p.fillRect(0,0,SIDE,SIDE);
   p.setTransform(SCALE,0,0,SCALE,BLEED-x*SCALE,BLEED-y*SCALE);
   const pad=BLEED/SCALE+2;
   this.ground(p,{left:x-pad,top:y-pad,right:x+SIZE+pad,bottom:y+SIZE+pad});
   p.restore();this.generated++;if(this.finish)this.bare.add(key);
  }
  this.tiles.set(key,canvas);
  return canvas;
 }
 // An optional second coat (winter's faint trace of snow) goes on in a frame of
 // its own, one tile at a time, so new ground never costs a double-length frame.
 dress(){
  const key=this.bare.values().next().value;this.bare.delete(key);const canvas=this.tiles.get(key);if(!canvas)return;
  const [i,j]=key.split(',').map(Number),x=i*SIZE,y=j*SIZE,pad=BLEED/SCALE+2,p=canvas.getContext('2d',{alpha:false});
  p.save();p.setTransform(SCALE,0,0,SCALE,BLEED-x*SCALE,BLEED-y*SCALE);
  this.finish(p,{left:x-pad,top:y-pad,right:x+SIZE+pad,bottom:y+SIZE+pad},SCALE);p.restore();
 }
 prefetch(){
  if(this.pending||!this.next.length)return;
  this.pending=true;
  this.idle(deadline=>{
   this.pending=false;
   if(document.hidden||!this.next.length||deadline&&deadline.timeRemaining()<5)return;
   const cell=this.next.shift();
   if(!this.tiles.has(cell.key))this.tile(cell);
   // The next visible frame may schedule one more tile. Never chain idle work.
  });
 }
 paint(c,camera,w,h){
  const area=visibleArea(camera,w,h),visible=this.coverage(area);
  if(visible.length>this.limit){
   this.next=[];this.last=null;
   c.save();this.ground(c,area);c.restore();return;
  }
  const made=this.generated;
  // From high above and moving fast, a soft picture of the whole map stands in
  // for ground not yet painted, which then sharpens one tile a frame.
  const {hurry,survey}=this,soft=hurry&&survey?.ready;let spare=1;
  for(const cell of visible)if(soft&&!this.tiles.has(cell.key)&&spare--<=0)survey.draw(c,cell,SIZE);else c.drawImage(this.tile(cell),BLEED,BLEED,PIXELS,PIXELS,cell.x,cell.y,SIZE,SIZE);
  if(this.bare.size&&made===this.generated)this.dress();
  const prior=this.last;
  if(!prior||Math.abs(camera.x-prior.x)>48||Math.abs(camera.y-prior.y)>48||
     prior.w!==w||prior.h!==h||Math.abs(prior.zoom-camera.zoom)>.03){
   const lead=d=>Math.max(-280,Math.min(280,d*4));
   const dx=prior?lead(camera.x-prior.x):0,dy=prior?lead(camera.y-prior.y):0;
   const distance=p=>Math.hypot(p.x+SIZE/2-camera.x-dx,p.y+SIZE/2-camera.y-dy);
   const ahead=visibleArea(camera,w,h,180);
   ahead.left+=Math.min(dx,0);ahead.right+=Math.max(dx,0);
   ahead.top+=Math.min(dy,0);ahead.bottom+=Math.max(dy,0);
   this.next=this.coverage(ahead).filter(p=>!this.tiles.has(p.key))
    .sort((a,b)=>distance(a)-distance(b)).slice(0,this.limit-visible.length);
   this.last={x:camera.x,y:camera.y,zoom:camera.zoom,w,h};
  }
  // Visible entries were just refreshed in LRU order.
  if(visible.length<this.limit)this.prefetch();
 }
}
