// The two wings visibly separate into mainplane and lifted flap when active.
// These coordinates are cosmetic; the car's physical envelope never changes.
export function aeroWingGeometry(active=false){
 return active?{
  rear:[{x:-41,y:-24,w:3,h:48},{x:-33,y:-22,w:2.5,h:44}],
  front:[{x:34,y:-26,w:3,h:52},{x:42,y:-23,w:2.5,h:46}],open:true
 }:{rear:[{x:-40,y:-24,w:8,h:48}],front:[{x:35,y:-26,w:9,h:52}],open:false};
}
export function drawFormulaWings(c,palette,active=false){
 const wings=aeroWingGeometry(active);c.lineWidth=1;
 for(const end of ['rear','front']){
  const parts=wings[end];
  if(active){c.fillStyle='#152e3b';const x=end==='rear'?-41:34;c.fillRect(x,-23,11,46);}
  for(const r of parts){c.fillStyle=palette.body;c.strokeStyle=active?'#a7f5d4':palette.light;c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,1.2);c.fill();c.stroke();}
  if(active){c.strokeStyle='#baf4d8';c.lineWidth=1.2;for(const y of [-19,19]){c.beginPath();c.moveTo(parts[0].x+parts[0].w,y);c.lineTo(parts[1].x,y);c.stroke();}}
 }
}
