const clamp=n=>Math.max(0,Math.min(1,n));
export function clioGeometry(progress=0){const m=clamp(progress);return {m,length:70+8*m,width:34+10*m,axle:21+m,roof:20+5*m,radius:9-5*m,wingX:-35-13*m,wingHeight:26+23*m,splitter:35+11*m};}
export function blendCarColour(from,to,progress){const m=clamp(progress),a=parseInt(from.slice(1),16),b=parseInt(to.slice(1),16);return '#'+[16,8,0].map(shift=>Math.round(((a>>shift)&255)*(1-m)+((b>>shift)&255)*m).toString(16).padStart(2,'0')).join('');}
function polygon(c,points,colour){c.fillStyle=colour;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
export function drawClioKit(c,geometry,front=false){
 const {m,length:l,width:w,axle,wingX,wingHeight,splitter}=geometry;if(!m)return;c.save();c.globalAlpha*=m;
 if(!front){
  // The splitter grows out beneath the bumper rather than replacing the car.
  polygon(c,[[l/2-3,-w/2-1],[splitter-3,-w/2-1],[splitter+1,-w*.26],[splitter+1,w*.26],[splitter-3,w/2+1],[l/2-3,w/2+1]],'#376574');
  polygon(c,[[l/2-2,-w/2],[splitter-3,-w/2],[splitter+1,-w*.26],[l/2-2,-w*.2]],'#6394a1');
  c.fillStyle='#84232e';for(const side of [-1,1])c.fillRect(wingX+3,-side*10-2,11,4);
 }else{
  // Raised wheel arches, faceted red side skirts and a large rear aerofoil.
  for(const side of [-1,1]){
   polygon(c,[[-l/2+5,side*(w/2-5)],[-axle-5,side*(w/2+2)],[-axle+5,side*(w/2+2)],[-axle+11,side*(w/2-2)],[axle-12,side*(w/2-2)],[axle-5,side*(w/2+2)],[axle+6,side*(w/2+2)],[l/2-5,side*(w/2-5)]],'#c62e3b');
   for(const x of [-axle,axle])polygon(c,[[x-9,side*(w/2-4)],[x-5,side*(w/2+1)],[x+6,side*(w/2+1)],[x+9,side*(w/2-5)]],side<0?'#ee5860':'#dc4650');
  }
  c.fillStyle='#c52e3a';c.fillRect(wingX,-wingHeight/2,7,wingHeight);c.fillStyle='#ef5a64';c.fillRect(wingX-1,-wingHeight/2,9,1.7);c.fillRect(wingX-1,wingHeight/2-1.7,9,1.7);
  polygon(c,[[wingX,-wingHeight/2+2],[wingX+2,-wingHeight/2+7],[wingX+2,wingHeight/2-7],[wingX,wingHeight/2-2]],'#e04955');
 }
 c.restore();
}
