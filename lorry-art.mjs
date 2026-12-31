// An articulated lorry, seen from above: the tractor unit and its trailer are
// drawn separately because they turn separately.
import {rr,poly} from './traffic-art.mjs?v=161';
import {trafficModels} from './traffic-models.mjs?v=151';
const wheel='#1b2226',mix=(hex,k)=>{const n=parseInt(hex.slice(1),16),t=k<0?0:255,p=Math.abs(k),f=s=>Math.round(((n>>s)&255)+(t-((n>>s)&255))*p);return '#'+(f(16)<<16|f(8)<<8|f(0)).toString(16).padStart(6,'0');};
const box=(c,x,y,w,h,fill,r=1)=>rr(c,x,y,w,h,r,fill);
export function drawCab(c,p){
 const {length,width}=trafficModels.lorry,X=length/2,Y=width/2,paint=p.color;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);rr(c,-X+5,-Y+8,length+2,width+1,8,'#14233255');
 // Chassis, axles and the fifth wheel that the trailer sits on.
 box(c,-X,-9,50,18,'#39434b',2);for(const u of [-X+12,-X+31,X-17])for(const s of [-1,1])box(c,u-9,s*(Y-4)-4.5,18,9,wheel,2);
 for(const s of [-1,1]){box(c,-6,s*17-6,15,12,'#9aa5ab',3);box(c,-X,s*17-2,4,4,'#c8413a',1);}
 box(c,-33,-11,18,22,'#586269',5);box(c,-29,-2,10,4,'#20282d',1);
 // Cab: sleeper roof, visor, windscreen, mirrors, and a row of roof lamps.
 rr(c,-2,-Y,X+2,width,6,mix(paint,-.32));rr(c,0,-Y+1.5,X-2,width-3,5,paint);
 rr(c,3,-Y+5,24,width-10,4,mix(paint,.2));box(c,6,-Y+9,3,width-18,mix(paint,-.12));box(c,12,-7,10,14,mix(paint,-.22),2);
 poly(c,[{x:29,y:-Y+5},{x:37,y:-Y+3.5},{x:37,y:Y-3.5},{x:29,y:Y-5}],'#22343f');poly(c,[{x:30,y:-Y+8},{x:36,y:-Y+7},{x:33,y:-1},{x:30,y:-1}],'#7fa7b466');
 for(const s of [-1,1]){box(c,33,s*(Y+3)-2.5,4,5,'#20282d',1);box(c,X-4,s*(Y-7)-3.5,4,7,'#f7eccb',1);}
 for(let k=-2;k<=2;k++)box(c,26.5,k*7-1.5,2.6,3,'#f3b13e',1);box(c,X-4,-9,3,18,mix(paint,-.45),1);
 c.restore();
}
export function drawTrailer(c,p){
 if(p.flat)return drawFlatbed(c,p);
 const {length,width}=trafficModels.trailer,X=length/2,Y=width/2,paint=p.color;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);rr(c,-X+6,-Y+9,length,width+1,4,'#14233255');
 for(const u of [-X+22,-X+42,-X+62])for(const s of [-1,1])box(c,u-9,s*(Y-2)-4.5,18,9,wheel,2);
 rr(c,-X,-Y,length,width,3,mix(paint,-.34));rr(c,-X+2,-Y+2,length-4,width-4,2,paint);
 c.strokeStyle=mix(paint,-.1);c.lineWidth=1.3;c.beginPath();for(let u=-X+14;u<X-6;u+=12){c.moveTo(u,-Y+3);c.lineTo(u,Y-3);}c.stroke();
 box(c,-X+3,-Y+3,length-6,3,mix(paint,.28),1);box(c,-X,-Y+2,3,width-4,mix(paint,-.5),1);box(c,X-9,-Y+5,6,width-10,mix(paint,-.18),2);
 for(const s of [-1,1]){box(c,-X-1,s*(Y-7)-4,4,8,'#c8413a',1);box(c,-X-1,s*3-2,3,4,'#8b979e',1);}
 if(p.text){c.save();c.rotate(Math.PI);c.font='800 23px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=p.ink||'#fdf7e8';c.fillText(p.text,2,1,length-24);c.restore();}
 c.restore();
}
// One crate of fireworks, straps, stencil and all.
function load(c,u,v=0){
 box(c,u-15,v-14,36,36,'#14233250',3);box(c,u-18,v-19,36,38,'#6d4522',2);for(let i=0;i<4;i++)box(c,u-16.5+i*8.5,v-17.5,7.4,35,i%2?'#c98f4e':'#bb8243',1);
 box(c,u-18,v-15,36,5,'#8b5a2d',1);box(c,u-18,v+10,36,5,'#8b5a2d',1);box(c,u-11,v-8,22,16,'#d23b3b',2);
 c.fillStyle='#ffd65a';c.beginPath();for(let i=0;i<16;i++){const a=i/8*Math.PI,r=i%2?2.6:6.6;c.lineTo(u+Math.cos(a)*r,v+Math.sin(a)*r);}c.closePath();c.fill();
}
// The transporter: an open deck, a load and a ramp at the back.
function drawFlatbed(c,p){
 const {length,width}=trafficModels.trailer,X=length/2,Y=width/2,ramp=p.ramp||0;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);rr(c,-X+6,-Y+9,length,width+1,4,'#14233255');
 for(const u of [-X+22,-X+42,-X+62])for(const s of [-1,1])box(c,u-9,s*(Y-2)-4.5,18,9,wheel,2);
 rr(c,-X,-Y,length,width,3,'#3d484f');for(let v=-Y+5;v<Y-5;v+=8)box(c,-X+4,v,length-8,7,Math.round(v)%16?'#8a6a47':'#7d5f3e',1);
 for(const s of [-1,1]){box(c,-X,s*(Y-1.6)-1.8,length,3.6,'#e0a52e',1);for(let u=-X+16;u<X-8;u+=30)box(c,u,s*(Y-1.6)-1.8,12,3.6,'#2a3238',0);}
 box(c,X-7,-Y+2,6,width-4,'#5b6a73',1);
 // The ramp stands up when it is stowed and reaches the ground when it is not.
 const reach=5+ramp*45;if(ramp>.02)rr(c,-X-reach+5,-Y+8,reach,width-6,2,'#14233250');rr(c,-X-reach,-Y+3,reach,width-6,2,'#59666e');for(let u=6;u<reach-3;u+=9)box(c,-X-u-3,-Y+5,3.4,width-10,'#9aa7ad',0);for(const s of [-1,1])box(c,-X-reach,s*(Y-5)-2,reach,4,'#e0a52e',1);
 for(const s of [-1,1])box(c,-X-1,s*(Y-7)-4,4,8,'#c8413a',1);
 for(let i=0;i<(p.load||0);i++)load(c,[58,14,-30][i]);
 if(p.load)for(let i=0;i<p.load;i++)box(c,[58,14,-30][i]-1.6,-Y+1,3.2,width-2,'#efb52fcc',0);
 c.restore();
}
export function drawForklift(c,p){
 const {length,width}=trafficModels.forklift,X=length/2,Y=width/2,paint=p.color,s1=(p.steer||0)*.65;
 const up=1+(p.raise||0)*.07;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(up,up);rr(c,-X+4,-Y+7,length+2,width,8,'#14233255');
 // Fixed wheels at the front, the steering ones at the back.
 for(const s of [-1,1]){box(c,8,s*(Y-1)-4,18,8,wheel,2);c.save();c.translate(-X+12,s*(Y-3));c.rotate(s1);box(c,-7,-4,14,8,wheel,2);c.restore();}
 for(const s of [-1,1]){box(c,X-2,s*9-2.6,30,5.2,'#3b464d',1);box(c,X-2,s*9-2.6,29,1.6,'#93a1a8',0);}
 box(c,X-6,-Y+3,8,width-6,'#30393f',2);for(const s of [-1,1])box(c,X-5,s*11-2,6,4,'#8f9ca2',1);
 rr(c,-X,-Y+1,X+6,width-2,[10,3,3,10],mix(paint,-.32));rr(c,-X+2,-Y+3,X+1,width-6,[8,2,2,8],paint);rr(c,3,-Y+4,20,width-8,2,mix(paint,-.2));
 box(c,-X+2,-Y+7,7,width-14,'#30393f',4);for(let v=-6;v<=6;v+=4)box(c,-X+3,v-1,5,2,'#59666e',0);
 // Whoever is driving it sits under the bars of the guard.
 rr(c,-12,-9,14,18,4,'#262e33');
 if(!p.empty){c.fillStyle='#eb8b39';c.beginPath();c.ellipse(-4,0,6.5,10,0,0,Math.PI*2);c.fill();const hat=p.driver==='boss'?['#b9c0c2','#fbfbf7','#ffffff']:['#c98f1c','#f7c83c','#fbe08a'];for(const [r,k] of [[7.4,hat[0]],[6.4,hat[1]]]){c.fillStyle=k;c.beginPath();c.arc(-2,0,r,0,Math.PI*2);c.fill();}c.fillStyle=hat[2];c.fillRect(-8,-1,12,2);c.fillStyle='#e8ce7e';if(!p.driver)for(const s of [-1,1]){c.beginPath();c.arc(-6.6,s*5,2.2,0,Math.PI*2);c.fill();}}
 c.strokeStyle='#232b30';c.lineWidth=2.4;c.strokeRect(-14,-13,31,26);c.lineWidth=1.8;for(const u of [-4,6]){c.beginPath();c.moveTo(u,-13);c.lineTo(u,13);c.stroke();}
 box(c,-X+9,-3,5,6,'#ff9d2e',2);if(p.load)load(c,47);
 c.restore();
}
