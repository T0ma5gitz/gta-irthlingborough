// Lewis's headset, left on the sofa as if he has only just taken it off: one
// controller beside it, the other face down on the rug.
const P=Math.PI,LIME='#a8f03c';
export const HEADSET={x:98,y:97,a:-.34},REACH=74;
// It is there once Act 2's story is finished.
export const headsetOut=g=>!!g.story?.two?.done&&!g.story.two.duty;
export const nearHeadset=g=>g.interior==='home'&&!g.riding&&headsetOut(g)&&Math.hypot(g.player.x-HEADSET.x,g.player.y-HEADSET.y)<REACH;
export const TRY='LOOK AT HEADSET';
const el=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,P*2);c.fill();};
const rr=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.stroke();}};
function controller(c,x,y,a,{flip=1,under=false,drop=2}={}){
 c.save();c.translate(x,y);c.rotate(a);c.scale(flip,1);c.lineWidth=.8;
 el(c,1,2+drop,5.4,9.4,'#1b24383d');
 rr(c,-2.6,-1,5.4,12,2.6,under?'#e6e7ec':'#f7f7f8','#8c91a1');rr(c,-1.7,1,1.3,8,.6,under?'#f7f7f9':'#ffffff');
 if(!under)rr(c,-4.1,1.2,1.7,3.2,.8,'#2a2c35');
 c.lineWidth=2.5;c.strokeStyle='#8c91a1';c.beginPath();c.ellipse(0,-4.6,5.6,4.6,0,0,P*2);c.stroke();c.lineWidth=1.8;c.strokeStyle=under?'#eceef2':'#fbfbfc';c.stroke();
 if(under){
  // Its underneath: the two triggers and the battery cover, and no buttons.
  el(c,0,-.6,3.9,3.2,'#8c91a1');el(c,0,-.9,3.6,2.9,'#dfe1e8');rr(c,-1.9,-3.2,3.8,3.9,1.5,'#2a2c35');rr(c,-1.1,-2.8,1.1,2.6,.5,'#50535f');rr(c,-3.3,2.6,2,3.4,.9,'#2a2c35');
  c.lineWidth=.6;c.strokeStyle='#b3b6c2';c.beginPath();c.moveTo(-1,7);c.lineTo(1.9,7);c.stroke();
 }else{el(c,0,-.6,4,3.3,'#8c91a1');el(c,0,-.9,3.7,3,'#f4f4f6');el(c,-1.3,-1.1,1.5,1.4,'#25272f');el(c,-1.5,-1.4,.6,.5,'#6a6e7b');el(c,1.5,-1.9,.75,.7,'#343741');el(c,2,-.2,.75,.7,'#343741');}
 c.restore();
}
// A quick soft wink every couple of seconds.
const wink=t=>{const u=(t%2.6)/2.6;return u<.06?u/.06:u<.2?1:u<.42?1-(u-.2)/.22:0;};
export function drawHeadset(c,g,time){
 if(!headsetOut(g))return;
 controller(c,80,160,2.35,{under:true,drop:1.4});controller(c,127.5,100,.66,{flip:-1});
 c.save();c.translate(HEADSET.x,HEADSET.y);c.rotate(HEADSET.a);c.scale(1.08,1.08);c.lineJoin=c.lineCap='round';
 el(c,1,5,18,12,'#1b243840');
 // The strap in a loop behind, then the foam, the arms and the shell.
 c.lineWidth=4.4;c.strokeStyle='#767a89';c.beginPath();c.moveTo(-12.5,2);c.bezierCurveTo(-18,-15,13,-18,12.5,2);c.stroke();c.lineWidth=3.1;c.strokeStyle='#c6c8d0';c.stroke();
 c.lineWidth=.8;rr(c,-2.8,-11.8,4.6,12,1,'#b4b7c2','#767a89');rr(c,-2.8,-6.4,4.6,1.8,.5,'#4a4d59');
 rr(c,-12,-3.6,24,7,3.2,'#30323c');rr(c,-15.4,-.6,4,6.4,1.6,'#e4e5ea','#8c91a1');rr(c,11.4,-.6,4,6.4,1.6,'#e4e5ea','#8c91a1');
 c.beginPath();c.moveTo(-14,1.5);c.quadraticCurveTo(-13.6,-.8,-10.5,-1);c.lineTo(10.5,-1);c.quadraticCurveTo(13.6,-.8,14,1.5);c.lineTo(13.4,8);c.quadraticCurveTo(12.6,11,8.5,11.6);c.quadraticCurveTo(0,12.8,-8.5,11.6);c.quadraticCurveTo(-12.6,11,-13.4,8);c.closePath();
 const s=c.createLinearGradient(0,-1,0,12);s.addColorStop(0,'#ffffff');s.addColorStop(.6,'#f2f2f5');s.addColorStop(1,'#c3c6d0');c.fillStyle=s;c.fill();c.strokeStyle='#8c91a1';c.lineWidth=.9;c.stroke();
 c.strokeStyle='#ffffff';c.lineWidth=1.1;c.beginPath();c.moveTo(-10.5,.8);c.lineTo(9,.8);c.stroke();c.strokeStyle='#d3d5dd';c.lineWidth=.7;c.beginPath();c.moveTo(-11,8);c.quadraticCurveTo(0,10,11,8);c.stroke();
 for(const [u,v,r] of [[-11.4,1.9,-.6],[11.4,1.9,.6],[-10.6,9.2,.5],[10.6,9.2,-.5]]){el(c,u,v,1.7,1.3,'#b9bcc7',r);el(c,u,v,1.25,.95,'#12141c',r);el(c,u-.35,v-.3,.35,.3,'#cfdcff');}
 // The little light on the front.
 const on=wink(time);el(c,0,5.6,1.1,1,'#aeb3bf');
 if(on){const q=c.createRadialGradient(0,5.6,0,0,5.6,10);q.addColorStop(0,'#a8f03c99');q.addColorStop(.35,'#a8f03c40');q.addColorStop(1,'#a8f03c00');c.globalAlpha=on;c.fillStyle=q;c.beginPath();c.arc(0,5.6,10,0,P*2);c.fill();el(c,0,5.6,1.1,1,LIME);el(c,-.2,5.3,.5,.45,'#f2ffd8');}
 c.restore();
}
