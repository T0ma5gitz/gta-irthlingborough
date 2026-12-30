import {bodyShape} from './impact-physics.mjs?v=144';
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
// A flash, a shock ring, flames and thrown debris, then rolling smoke.
export function drawVehicleExplosion(c,incident){
 if(!incident||!(incident.age<=1.15))return;
 const t=incident.age;c.night?.point(incident.pose.x,incident.pose.y,420,'#ffd79a',Math.max(0,1-t*1.4));
 c.save();c.translate(incident.pose.x,incident.pose.y);c.scale(1.3,1.3);
 // A short flash and expanding rim, followed by rolling smoke behind the flames.
 const disk=(x,y,r,color,alpha)=>{
  c.globalAlpha=Math.min(1,Math.max(0,alpha));c.fillStyle=color;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 };
 disk(0,0,55+t*220,'#fff4cb',.85-t*4);
 if(t<.47){
  c.globalAlpha=.65*(1-t/.47);c.lineWidth=7-12*t;c.strokeStyle='#ffdda0';
  c.beginPath();c.arc(0,0,17+210*t,0,Math.PI*2);c.stroke();
 }
 for(let i=0;i<14;i++){
  const a=i*2.4,u=Math.max(0,t-i%4*.047),r=14+u*(42+i%5*12);
  disk(Math.cos(a)*r,Math.sin(a)*r*.63-u*63,8+u*44,i%2?'#302f36':'#585256',Math.min(1,u*5)*(1.15-t)*.82);
 }
 for(let i=0;i<16;i++){
  const u=t-(i%4)*.042;if(u<0||u>.76)continue;
  const a=i*2.4,r=(33+i%3*18)*(1-Math.exp(-6*u)),x=Math.cos(a)*r,y=Math.sin(a)*r*.69-u*34;
  const size=12+17*Math.sin(Math.PI*u/.76),fade=1-u/.76;
  disk(x,y,size,i%2?'#ea5723':'#f59c39',fade);
  disk(x,y+4,size*.66,'#fff0aa',fade*fade);
 }
 for(let i=0;i<36;i++){
  const a=i*2.4,r=13+(i%7*31+97)*t,x=r*Math.cos(a),y=r*Math.sin(a)*.7+88*t*t;
  c.globalAlpha=Math.max(0,1-t/(.58+i%4*.15));c.fillStyle=i%4?'#fff2b2':'#38333a';
  c.save();c.translate(x,y);c.rotate(i%4?a:a+t*9);c.fillRect(-5,-1,8+i%6,i%4?2:5);c.restore();
 }
 c.restore();
}
