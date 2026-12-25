import {bodyShape} from './impact-physics.mjs?v=96';
export const vehicleHealthStyle=hp=>hp<=25?{state:'critical',color:'#ff4c60'}:hp<=50?{state:'warning',color:'#ffd56a'}:{state:'normal',color:'#77ded8'};
export const healthScale=body=>body?.type!=='bike'&&(body?.hp??100)<=25?.5:1;
export const damageable=body=>!!body&&body.type!=='bike';
// Legacy saves have health but no recorded contact positions.
export function drawVehicleDamage(c,body){
 const hp=body.repairHP??body.hp??100;
 if(!damageable(body)||hp>=50||body.repairFade===1)return;
 const v=bodyShape(body);c.save();const opacity=c.globalAlpha*(1-(body.repairFade||0));c.globalAlpha=opacity;c.translate(body.x,body.y);c.rotate(body.a);
 c.fillStyle='#3c44474d';c.beginPath();c.ellipse(v.length*.28,0,v.length*.12,v.width*.32,-.15,0,Math.PI*2);c.fill();
 c.strokeStyle='#27313ce6';c.lineWidth=3;c.beginPath();c.moveTo(v.length*.20,-v.width*.29);c.lineTo(v.length*.32,-v.width*.05);c.lineTo(v.length*.12,v.width*.18);c.moveTo(-v.length*.25,-v.width*.39);c.lineTo(-v.length*.13,-v.width*.22);c.stroke();
 c.strokeStyle='#e4d9c89c';c.lineWidth=1;c.beginPath();c.moveTo(-v.length*.3,v.width*.35);c.lineTo(v.length*.1,v.width*.4);c.stroke();
 c.restore();
}
export function drawVehicleExplosion(c,incident){
 if(!incident||incident.age>.85)return;const t=incident.age/.85;c.save();c.translate(incident.pose.x,incident.pose.y);
 for(let i=0;i<12;i++){const a=i*2.4,r=(10+i%3*8)+t*65;c.globalAlpha=(1-t)*.8;c.fillStyle=i%3?'#f59c59':'#ffe3a0';c.beginPath();c.arc(Math.cos(a)*r*t,Math.sin(a)*r*t,8+(1-t)*18,0,Math.PI*2);c.fill();}c.restore();
}
