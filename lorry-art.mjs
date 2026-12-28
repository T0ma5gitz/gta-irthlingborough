// An articulated lorry, seen from above: the tractor unit and its trailer are
// drawn separately because they turn separately.
import {rr,poly} from './traffic-art.mjs?v=111';
import {trafficModels} from './traffic-models.mjs?v=111';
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
