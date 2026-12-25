// 2.0.1. Static objects only. Keep original ordering across cells so overlapping
// trees paint identically. Never put moving actors or scripted obstacles here.
export class StaticGrid {
 constructor(items,bounds,size=512){
  this.size=size;
  this.rows=new Map();
  items.forEach((item,order)=>{
   const box=bounds(item),entry={item,box,order};
   for(let y=Math.floor(box.y/size);y<=Math.floor((box.y+box.h)/size);y++){
    if(!this.rows.has(y))this.rows.set(y,new Map());
    const row=this.rows.get(y);
    for(let x=Math.floor(box.x/size);x<=Math.floor((box.x+box.w)/size);x++){
     if(!row.has(x))row.set(x,[]);
     row.get(x).push(entry);
    }
   }
  });
 }
 // The hot collision path can return immediately without allocating a result list.
 intersects(left,top,right,bottom,collect=null){
  const size=this.size;
  for(let y=Math.floor(top/size);y<=Math.floor(bottom/size);y++){
   const row=this.rows.get(y);
   if(!row)continue;
   for(let x=Math.floor(left/size);x<=Math.floor(right/size);x++){
    const bucket=row.get(x);
    if(!bucket)continue;
    for(const entry of bucket){
     const b=entry.box;
     if(right>b.x&&left<b.x+b.w&&bottom>b.y&&top<b.y+b.h){
      if(!collect)return true;
      collect.add(entry);
     }
    }
   }
  }
  return false;
 }
 query(left,top,right,bottom){
  const entries=new Set();
  this.intersects(left,top,right,bottom,entries);
  return [...entries].sort((a,b)=>a.order-b.order);
 }
}

export function visibleArea(camera,width,height,pad=0){
 const x=width/(2*camera.zoom)+pad,y=height/(2*camera.zoom)+pad;
 return {left:camera.x-x,top:camera.y-y,right:camera.x+x,bottom:camera.y+y};
}
export function inArea(area,p,pad=0){
 return p.x>=area.left-pad&&p.x<=area.right+pad&&p.y>=area.top-pad&&p.y<=area.bottom+pad;
}
