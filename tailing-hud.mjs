const overlaps=(a,b,gap=5)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
// Place the compact meter beside existing HUD, never in the driving controls.
// Bounds are read again after rotation, objective expansion or a joystick move.
export function tailingSpot(width,height,map,obstacles=[]){
 for(const [w,h]of[[124,32],[100,28]]){
  const xs=[Math.max(8,Math.min(width-w-14,map.right-w)),14],ys=[map.bottom+6,map.top-h-6];
  for(let y=65;y<height-h-8;y+=6)ys.push(y);
  for(const x of xs)for(const y of ys){const r={left:x,top:y,right:x+w,bottom:y+h};if(y<8||r.bottom>height-8||r.right>width-8)continue;if(obstacles.every(o=>!overlaps(r,o)))return {...r,width:w,height:h};}
 }
 return null;
}
