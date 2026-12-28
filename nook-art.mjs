// The gaps only Isaac fits through, drawn over the fence or hedge they are in,
// with a little trodden path so sharp eyes can find them. Act 2 only.
import {NOOKS} from './nooks.mjs?v=112';
import {cover} from './season.mjs?v=112';
const TAU=Math.PI*2;
function path(c,n){
 c.save();c.fillStyle=cover.depth>.35?'#b9c3c8':'#8a7f68';
 for(let i=0;i<9;i++){const d=(i-4)*9,s=Math.sin(i*2.3)*3.2;c.globalAlpha=.5-Math.abs(d)/95;c.beginPath();c.ellipse(n.up?n.x+d:n.x+s,n.up?n.y+s:n.y+d,n.up?7:4.6,n.up?4.6:7,0,0,TAU);c.fill();}
 c.restore();
}
function mesh(c,n){
 // A corner of the wire peeled back, and the dark of the hole behind it.
 c.save();c.translate(n.x,n.y);if(n.up)c.rotate(Math.PI/2);
 c.fillStyle='#1d222b';c.beginPath();c.ellipse(0,0,11,6,0,0,TAU);c.fill();c.fillStyle='#4b5157';c.beginPath();c.ellipse(0,1.4,8.4,3.6,0,0,TAU);c.fill();
 c.strokeStyle='#aab6bb';c.lineWidth=1.5;c.lineCap='round';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-11+i*1.6,-3);c.quadraticCurveTo(-17+i*2,-9-i,-20+i*4,-15-i*1.2);c.stroke();}
 c.beginPath();c.moveTo(-15,-7);c.lineTo(-6,-12);c.moveTo(-18,-12);c.lineTo(-6,-17);c.stroke();
 c.strokeStyle='#6f7c83';c.lineWidth=2.2;c.beginPath();c.moveTo(12,-7);c.lineTo(12,7);c.moveTo(-12,-7);c.lineTo(-12,7);c.stroke();c.restore();
}
function hedge(c,n){
 c.save();c.translate(n.x,n.y);
 c.fillStyle='#14241b';c.beginPath();c.ellipse(0,0,15,10,0,0,TAU);c.fill();c.fillStyle='#2b3b2b';c.beginPath();c.ellipse(0,2,11,6.4,0,0,TAU);c.fill();
 for(let i=0;i<14;i++){const a=i/14*TAU,x=Math.cos(a)*15,y=Math.sin(a)*10.4;c.fillStyle=i%2?'#2f6b41':'#3c7d4d';c.beginPath();c.arc(x,y,3.6+i%3*.6,0,TAU);c.fill();if(cover.depth>.25&&y<2){c.fillStyle='#f4f9fc';c.beginPath();c.ellipse(x,y-2.2,3,1.6,0,0,TAU);c.fill();}}
 c.restore();
}
function board(c,n){
 c.save();c.translate(n.x,n.y);
 c.fillStyle='#1c1a1d';c.fillRect(-11,-6,22,12);c.save();c.translate(10,-4);c.rotate(.62);c.fillStyle='#a87f55';c.strokeStyle='#5c422c';c.lineWidth=1.2;c.beginPath();c.rect(-3,-3,9,25);c.fill();c.stroke();c.fillStyle='#5c422c';c.beginPath();c.arc(1.5,0,1.2,0,TAU);c.fill();c.restore();
 c.strokeStyle='#5c422c';c.lineWidth=2;c.beginPath();c.moveTo(-11,-8);c.lineTo(-11,8);c.moveTo(11,-8);c.lineTo(11,8);c.stroke();c.restore();
}
export function drawNooks(c,area,time,family){
 for(const n of NOOKS){
  if(n.x<area.left-60||n.x>area.right+60||n.y<area.top-60||n.y>area.bottom+60)continue;
  path(c,n);if(n.hedge)hedge(c,n);else if(n.board)board(c,n);else if(n.id!=='power')mesh(c,n);
  // Only Isaac gets the hint, and only until he has been through.
  if(family.active==='isaac'&&!family.nooks.has(n.id)){const k=.5+.5*Math.sin(time*3);c.save();c.globalAlpha=.25+k*.4;c.strokeStyle='#bff5c8';c.lineWidth=2;c.beginPath();c.arc(n.x,n.y,20+k*4,0,TAU);c.stroke();c.restore();}
 }
}
