// Two hundred pounds, seen from above. Red and gold, on runners, and rather
// more in it than there is room for.
import {dot,line,oval,shape,hash} from './east-kit.mjs?v=139';
const TAU=Math.PI*2,MIX=['#ff3b3f','#45d468','#ffc23c','#4a8dff','#ff7ec2'],red='#b3202c',dark='#741320',gold='#f0bb45';
const box=(c,x,y,w,h,f,r=2)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const PRESENTS=[[-44,-13,13,11,'#2f6f55','#f3efe4'],[-43,11,14,12,'#3b5f9c','#f2d68a'],[-29,16,11,9,'#e9e3d3','#c8322a'],[-28,-17,12,9,'#8a3f86','#f2d68a'],[22,14,13,11,'#c8322a','#f6f1e3'],[34,-13,12,12,'#e0b133','#c8322a'],[36,3,10,9,'#2f8f8a','#f6f1e3'],[23,-17,10,8,'#d9618c','#fff']];
const BAUBLES=[[-14,16,3.6],[-7,18,3],[1,17,3.8],[9,18,3.1],[-12,-18,3.2],[-4,-17,3.7],[6,-18,3.3],[14,-16,3.6],[-50,1,3.4],[30,-3,3.2]];
// Where the lights hang over the side: along, and how far out they swing.
export const EDGE=Array.from({length:24},(_,i)=>{const s=i<12?-1:1,k=i%12;return {u:-49+k*8.4,v:s*(21.5+Math.sin((k%4)/4*Math.PI)*4.2),c:MIX[(k+(s>0?2:0))%5],k:i};});
export function drawSleigh(c,p,t=0){
 const w=p.rig?.sway||{x:0,y:0},now=p.rig?.t??t,hang=p.rig?.towing?0:1,home=!!p.rig?.job.lit;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);
 c.globalAlpha*=.3;box(c,-52,-17,108,46,'#14233a',14);c.globalAlpha/=.3;
 // The bar, and the bit that goes clunk.
 for(const s of [-1,1])line(c,40,s*12,80,s*1.4,'#3b444c',3.6);line(c,42,0,84,0,'#59656e',4);dot(c,86,0,4.6,'#2b3137');dot(c,86,0,2.2,'#8b979e');if(hang)box(c,71,-2.4,5,4.8,'#c9a24a',1);
 // Two little wheels that everybody has agreed not to mention.
 for(const s of [-1,1])box(c,-32,s*19.5-3.4,18,6.8,'#20262b',2);
 // Runners, curling up at the front.
 c.lineCap='round';for(const [ink,wide] of [['#7d5a16',5.4],[gold,3.2],['#ffe39a',1]])for(const s of [-1,1]){c.strokeStyle=ink;c.lineWidth=wide;c.beginPath();c.moveTo(-54,s*20);c.lineTo(44,s*20);c.quadraticCurveTo(62,s*20,59,s*12.5);c.quadraticCurveTo(56,s*8,51.5,s*12);c.stroke();}
 for(const u of [-38,-6,28])line(c,u,-20,u,20,'#7d5a16',3);
 // The body: a high back, low sides, and a scroll at the front.
 c.fillStyle=dark;c.beginPath();c.moveTo(-56,-15);c.quadraticCurveTo(-58,0,-56,15);c.quadraticCurveTo(-52,19,-44,18.6);c.lineTo(30,17);c.quadraticCurveTo(48,16,50,0);c.quadraticCurveTo(48,-16,30,-17);c.lineTo(-44,-18.6);c.quadraticCurveTo(-52,-19,-56,-15);c.fill();
 c.strokeStyle=red;c.lineWidth=4.6;c.stroke();c.strokeStyle=gold;c.lineWidth=1.3;c.stroke();
 box(c,-57,-14,6,28,red,3);line(c,-54,-12,-54,12,gold,1.2);
 c.strokeStyle=gold;c.lineWidth=1.6;c.beginPath();c.arc(44,0,4.4,-2.4,2.6);c.stroke();
 // Everything he could get her to put in it. It all shifts about a bit.
 c.save();c.beginPath();c.roundRect(-52,-23,102,46,8);c.clip();
 const load=(k,f)=>{c.save();c.translate(w.x*k,w.y*k);f();c.restore();};
 load(.35,()=>{for(const [x,y,a,b,col,bow] of PRESENTS){const n=hash(x,y)%7*.07-.2;c.save();c.translate(x+w.x*.2*(n>0?1:-1),y);c.rotate(n+w.y*.012*(n>0?1:-1));box(c,-a/2+1,-b/2+2,a,b,'#1b0a0e66',1);box(c,-a/2,-b/2,a,b,col,1);box(c,-a/2,-1.1,a,2.2,bow,0);box(c,-1.1,-b/2,2.2,b,bow,0);dot(c,-2,-1.4,1.7,bow);dot(c,2,-1.4,1.7,bow);box(c,-a/2,-b/2,a,1.2,'#ffffff55',0);c.restore();}});
 // A nice big one, tied down flat, with its top over the tailboard.
 if(home)load(.3,()=>{for(const [x,y,r,col] of [[-20,1,12.5,'#8f1f29'],[4,-2,10.5,'#2f6a4a']]){dot(c,x+1.5,y+2.5,r,'#0004');dot(c,x,y,r,col);dot(c,x-r*.2,y-r*.2,r*.72,'#ffffff1c');c.strokeStyle='#f0d9a0';c.lineWidth=1.6;c.beginPath();c.arc(x,y,r*.36,0,TAU);c.stroke();for(let k=0;k<7;k++)line(c,x+Math.cos(k*.9)*r*.4,y+Math.sin(k*.9)*r*.4,x+Math.cos(k*.9)*r*.84,y+Math.sin(k*.9)*r*.84,'#00000026',1.2);}});
 // Until it goes up in the front garden, that is.
 else load(.55,()=>{c.save();c.translate(28,0);c.rotate(w.y*.006);
  // Lying on its side: the wide end at the front, the tip over the tailboard.
  const fir=(dx,dy,f)=>{for(let k=0;k<6;k++){const u=-k*13+dx,h=16.5-k*2.5,q=[];for(let i=0;i<=6;i++)q.push([u-(i%2?5.5:0),dy-h+i*h/3]);shape(c,[[u-20,dy],...q],f(k));}};
  fir(3,4,()=>'#0d1f1866');fir(0,0,k=>k%2?'#2f6a4a':'#24563f');
  for(let k=0;k<6;k++)for(const i of [-2,-1,0,1,2]){const h=15-k*2.4,v=i*h/2.5;line(c,-k*13-2,v,-k*13-10,v*.62,'#4d8a64',1.3);}
  c.restore();
  line(c,24,0,34,0,'#6d4a35',5);for(const u of [-26,2]){line(c,u,-17,u,17,'#e8dcc0',1.5);line(c,u+1,-17,u+1,17,'#8a7a5a',.6);}
  c.strokeStyle='#ffd766';c.lineWidth=2.2;c.setLineDash([1.6,1.5]);c.beginPath();for(let i=0;i<=26;i++){const u=26-i*2.9,v=Math.sin(i*.72)*(13-i*.42);i?c.lineTo(u,v):c.moveTo(u,v);}c.stroke();c.setLineDash([]);});
 load(.95,()=>{BAUBLES.forEach(([x,y,r],i)=>{const u=x+Math.sin(now*9+i)*Math.min(1,Math.abs(w.x)+Math.abs(w.y))*.5,col=MIX[i%5];dot(c,u+.6,y+1.1,r,'#0004');dot(c,u,y,r,col);dot(c,u-r*.32,y-r*.36,r*.3,'#ffffffcc');});});
 c.restore();
 // Tinsel over the sides, lights over the tinsel.
 for(const s of [-1,1]){c.strokeStyle='#dfe9ee';c.lineWidth=2;c.setLineDash([1.4,1.7]);c.beginPath();for(let i=0;i<=22;i++){const u=-50+i*4.2,v=s*(19+Math.abs(Math.sin(i*.55))*3.2);i?c.lineTo(u,v):c.moveTo(u,v);}c.stroke();c.setLineDash([]);
  c.strokeStyle='#25382f';c.lineWidth=.9;c.beginPath();EDGE.filter(e=>e.v*s>0).forEach((e,i)=>i?c.lineTo(e.u,e.v+w.y*.3):c.moveTo(e.u,e.v+w.y*.3));c.stroke();}
 for(const e of EDGE)lamp(c,e.u,e.v+w.y*.3,e.c,glowOf(e.k,now));
 c.restore();
}
export const glowOf=(i,t)=>.55+.45*Math.sin(t*(1.7+i%5*.35)+i*2.3);
export function lamp(c,x,y,colour,on){dot(c,x,y,1.75,'#1d2a25');dot(c,x,y,1.55,on>.3?colour:'#5d6068');if(on>.3)dot(c,x-.3,y-.4,.6,'#fffdf2');}
