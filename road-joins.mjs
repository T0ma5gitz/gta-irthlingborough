// Small tangent fillets between adjacent road arms soften pointed junction mouths.
// These polygons are shared by painting and surface sampling.
const cross=(a,b)=>a.x*b.y-a.y*b.x,TAU=Math.PI*2;
function armPose(arm,distance){
 const points=arm.reverse?[...arm.road.points].reverse():arm.road.points;let left=distance;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(left<=d||i===points.length-1){const t=Math.min(1,left/d);return {x:a.x+dx*t,y:a.y+dy*t,u:{x:dx/d,y:dy/d}};}left-=d;}
}
export function makeJunctionPatches(nodes,margin=0){
 const patches=[];
 for(const node of nodes){
  if(node.links.length<3)continue;
  for(const surface of ['dirt','road']){
   const arms=node.links.filter(e=>e.road.surface===surface&&!e.road.driveway).map(e=>{
    const points=e.road.points,p=e.reverse?points.at(-2):points[1],dx=p.x-node.x,dy=p.y-node.y,d=Math.hypot(dx,dy)||1;
    return {road:e.road,reverse:e.reverse,u:{x:dx/d,y:dy/d},half:e.road.width/2+margin,a:(Math.atan2(dy,dx)+TAU)%TAU};
   }).sort((a,b)=>a.a-b.a);
   if(arms.length<2)continue;
   for(let i=0;i<arms.length;i++){
    const a=arms[i],b=arms[(i+1)%arms.length],angle=(b.a-a.a+TAU)%TAU;
    if(angle<.50||angle>Math.PI-.22)continue;
    const ea={x:-a.u.y*a.half,y:a.u.x*a.half},eb={x:b.u.y*b.half,y:-b.u.x*b.half},q={x:eb.x-ea.x,y:eb.y-ea.y},den=cross(a.u,b.u);
    if(Math.abs(den)<.01)continue;
    const da=cross(q,b.u)/den,db=cross(q,a.u)/den;
    if(da<0||db<0||Math.max(da,db)>280+margin)continue;
    const lengthA=Math.min(Math.max(a.half,da)+52,a.road.length*.48),lengthB=Math.min(Math.max(b.half,db)+52,b.road.length*.48),pa=armPose(a,lengthA),pb=armPose(b,lengthB);
    // Use the actual curved road edges, rather than tangent extrapolations that
    // can leave little triangular spurs beyond a bend's shoulder.
    const start={x:pa.x-pa.u.y*a.half,y:pa.y+pa.u.x*a.half},end={x:pb.x+pb.u.y*b.half,y:pb.y-pb.u.x*b.half},ha=Math.max(10,lengthA-da)*2/3,hb=Math.max(10,lengthB-db)*2/3;
    const ca={x:start.x-pa.u.x*ha,y:start.y-pa.u.y*ha},cb={x:end.x-pb.u.x*hb,y:end.y-pb.u.y*hb};
    const points=[{x:node.x,y:node.y},start];
    for(let j=1;j<=12;j++){const t=j/12,s=1-t;points.push({x:s*s*s*start.x+3*s*s*t*ca.x+3*s*t*t*cb.x+t*t*t*end.x,y:s*s*s*start.y+3*s*s*t*ca.y+3*s*t*t*cb.y+t*t*t*end.y});}
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);patches.push({surface,node,points,bounds:{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}});
   }
  }
 }
 return patches;
}
