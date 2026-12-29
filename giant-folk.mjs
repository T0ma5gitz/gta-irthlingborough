// The population, from a very long way up.
import {UP} from './giant-legs.mjs?v=137';
const TAU=Math.PI*2;
const rr=(c,x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();},dot=(c,x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
// Arms in the air, every one of them.
export function drawFolk(c,p,t){
 const k=(p.size||1)*1.22*(1+(p.z||0)/900),run=p.down>0?0:Math.sin(p.walk)*4;c.save();c.globalAlpha=.3;c.fillStyle='#1a2220';c.beginPath();c.ellipse(p.x+3+p.z*.12,p.y+5+p.z*.1,11,8,0,0,TAU);c.fill();c.globalAlpha=1;
 c.translate(p.x,p.y-(p.z||0)*UP);c.rotate(p.a);c.scale(k,k);rr(c,-8-run,-8,12,6,3,'#34483f');rr(c,-8+run,2,12,6,3,'#34483f');
 c.strokeStyle='#d5b28a';c.lineWidth=4.4;c.lineCap='round';const w=Math.sin(t*15+p.walk)*3.4;for(const s of [-1,1]){c.beginPath();c.moveTo(0,s*8);c.lineTo(8,s*(13+w*s));c.stroke();}
 rr(c,-8,-10,15,20,6,p.color);dot(c,4,0,7,'#d5b28a');dot(c,2.4,0,6,p.hair);c.restore();
}
// Minding his own business, for the moment.
export function drawFarmer(c,f,t){
 const dig=f.mode==='dig'?Math.max(0,Math.sin(f.age*3.6)):0,run=f.mode==='run'?Math.sin(f.walk)*4:0;c.save();c.fillStyle='#1a222044';c.beginPath();c.ellipse(f.x+4+f.z*.1,f.y+6+f.z*.1,13,10,0,0,TAU);c.fill();c.translate(f.x,f.y-f.z*UP);c.rotate(f.a);c.scale(1.24,1.24);
 rr(c,-8-run,-9,13,7,3,'#3f5a3a');rr(c,-8+run,2,13,7,3,'#3f5a3a');
 if(f.mode!=='run'){c.save();c.rotate(-.16+dig*.2);c.strokeStyle='#8a6238';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-6,10);c.lineTo(34-dig*7,2);c.stroke();rr(c,32-dig*7,-4,5,12,1.5,'#9aa4a8');c.restore();}
 c.strokeStyle='#d5b28a';c.lineWidth=4.6;c.lineCap='round';if(f.mode==='run')for(const s of [-1,1]){c.beginPath();c.moveTo(0,s*8);c.lineTo(9,s*14+Math.sin(t*16)*3);c.stroke();}else{c.beginPath();c.moveTo(2,9);c.lineTo(11,7);c.moveTo(2,-9);c.lineTo(17-dig*5,-1);c.stroke();}
 rr(c,-9,-11,17,22,6,'#b5473c');rr(c,-9,-7,14,3.4,1,'#3e5f8f');rr(c,-9,4,14,3.4,1,'#3e5f8f');
 // The hat he keeps for turnips.
 dot(c,3,0,12.5,'#c69f52');dot(c,3,0,11,'#e2c274');c.strokeStyle='#b98f45';c.lineWidth=1;for(const r of [4.5,7,9.3]){c.beginPath();c.arc(3,0,r,0,TAU);c.stroke();}dot(c,2.4,0,6.2,'#ecd08a');c.strokeStyle='#8f3b34';c.lineWidth=2;c.beginPath();c.arc(2.6,0,6.6,0,TAU);c.stroke();c.restore();
}
export function drawHeli(c,h,t){
 c.save();c.globalAlpha=.24;c.fillStyle='#172433';c.beginPath();c.ellipse(h.x+h.z*.12,h.y+h.z*.1,66,34,h.a,0,TAU);c.fill();c.globalAlpha=1;c.translate(h.x,h.y-h.z*UP);c.rotate(h.a);c.scale(1.7,1.7);
 rr(c,-88,-6,73,12,3,'#394b63');rr(c,-91,-23,10,46,2,'#c9d2d5');rr(c,-34,-26,83,52,18,'#d8dbd8');rr(c,17,-22,28,44,12,'#5d8c9e');rr(c,-21,-23,32,46,4,'#3a526b');rr(c,-29,-30,55,4,2,'#19293b');rr(c,-29,26,55,4,2,'#19293b');dot(c,-11,-25,6,Math.sin(t*13)>0?'#fc5975':'#415072');dot(c,-11,25,6,Math.sin(t*13)>0?'#40506e':'#6dbdff');dot(c,35,0,5,'#fff3b3');
 c.save();c.rotate(t*34);for(let i=0;i<4;i++){c.rotate(Math.PI/2);rr(c,5,-4,94,8,2,'#27364799');}dot(c,0,0,8,'#8b98a3');c.restore();c.restore();
}
