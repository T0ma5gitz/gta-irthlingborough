// The way she got out. The police have dealt with it, by putting tape on it.
import {ACT} from './act.mjs?v=112';
import {box,dot,line} from './east-kit.mjs?v=161';
export const CELL_HOLE={x:541,y:147};
const TAU=Math.PI*2,rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);};
function tape(c,x,y,u,v){
 const l=Math.hypot(u-x,v-y);c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));box(c,0,0,l,6,'#0000003c',0);box(c,0,-3,l,6,'#f4c21f',0);c.beginPath();c.rect(0,-3,l,6);c.clip();for(let i=-4;i<l;i+=9)line(c,i,3.5,i+6,-3.5,'#1b1c20',3.6);c.restore();
 for(const [p,q] of [[x,y],[u,v]]){dot(c,p,q,2.2,'#d9dde0');dot(c,p,q,1,'#7f898f');}
}
export function drawCellTunnel(c){
 if(ACT<2)return;const {x,y}=CELL_HOLE;
 for(let i=0;i<46;i++){const a=rnd(i)*TAU,r=14+rnd(i+.4)*9;dot(c,x+Math.cos(a)*r*.92,y+Math.sin(a)*r,1.1+rnd(i+.7)*2.5,['#6b4e3a','#8a6a50','#57402f','#9b7d61'][i%4]);}
 // Floor tiles, stacked neatly. She was brought up properly.
 for(let i=0;i<3;i++){box(c,x-17+i,y+27-i*2.2,13,9,'#5b666d',1);box(c,x-17+i,y+26-i*2.2,13,8,'#b9c2c4',1);}
 c.fillStyle='#3a271c';c.beginPath();c.ellipse(x,y,15,17,0,0,TAU);c.fill();const g=c.createRadialGradient(x-2,y-3,1,x,y,16);g.addColorStop(0,'#050303');g.addColorStop(.7,'#120b08');g.addColorStop(1,'#2a1a12');c.fillStyle=g;c.beginPath();c.ellipse(x,y+.5,12.6,14.4,0,0,TAU);c.fill();
 c.strokeStyle='#a98a69';c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,15,17,0,2.6,5.4);c.stroke();
 if(c.torn)return;
 tape(c,x-18,y-17,x+17,y+18);tape(c,x+17,y-17,x-18,y+17);
}
