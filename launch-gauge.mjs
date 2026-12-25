import {LAUNCH_CHARGE_SECONDS} from './performance.mjs?v=71';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const launchVibration=time=>Math.sin(time*113)*.65+Math.sin(time*71)*.35;
// The pointer is a short radial segment on the rim, never a centre needle.
export function launchGaugeFrame({assist,vehicle,camera,width,height,time=0,reducedMotion=false}){
 if(!assist?.staging)return null;
 const ready=assist.launch==='ready',progress=ready?1:clamp(assist.elapsed/LAUNCH_CHARGE_SECONDS,0,1),radius=Math.min(174,width*.37,height*.26)/2;
 const compact=width<height&&height<650;
 const x=width/2+(vehicle.x-camera.x)*camera.zoom,y=height/2+(vehicle.y-camera.y)*camera.zoom+(compact?20:12);
 const vibration=ready&&!reducedMotion?launchVibration(time)*.235:0;
 return {x,y,radius,captionY:compact?38:-radius-36,progress,ready,angle:Math.PI+Math.PI*progress+vibration,pressure:1.5*progress,green:ready&&(reducedMotion||Math.sin(time*13)>-.15)};
}
export function launchReadyPose(car,assist,time,reducedMotion=false){
 if(reducedMotion||assist?.launch!=='ready')return {dx:0,dy:0,lift:0,angle:0};
 const vibration=launchVibration(time),shake=vibration*3.4;
 return {dx:-Math.sin(car.a)*shake,dy:Math.cos(car.a)*shake,lift:0,angle:vibration*.018};
}
export function drawLaunchGauge(c,options){
 const f=launchGaugeFrame(options);if(!f)return null;
 const {x,y,radius:r,ready,angle:a}=f,col=ready?(f.green?'#8affbd':'#247951'):'#f44b63';
 c.save();c.translate(x,y);c.lineCap='round';
 // A fine dark rim gives contrast against scenery without covering the car.
 c.strokeStyle='#152329d9';c.lineWidth=15;c.beginPath();c.arc(0,0,r,Math.PI,Math.PI*2);c.stroke();
 c.strokeStyle=col;c.lineWidth=7;c.shadowColor=col;c.shadowBlur=ready?10:5;
 c.beginPath();c.arc(0,0,r,Math.PI,Math.PI*2);c.stroke();c.shadowBlur=0;
 c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<=30;i++){
  const t=Math.PI+Math.PI*i/30,major=i%10===0,length=major?7:4;
  c.strokeStyle=major?'#f0e9e2':'#b5a5a1';c.lineWidth=major?1.8:1;
  c.beginPath();c.moveTo(Math.cos(t)*(r-7),Math.sin(t)*(r-7));c.lineTo(Math.cos(t)*(r-7-length),Math.sin(t)*(r-7-length));c.stroke();
 }
 c.font='700 '+Math.max(11,r*.085)+'px Arial,sans-serif';c.fillStyle='#fff1e4';
 for(const value of [.5,1,1.5]){const t=Math.PI+Math.PI*value/1.5,rr=r+16;c.fillText(value.toFixed(1),Math.cos(t)*rr,Math.sin(t)*rr+(value===1.5?-3:0));}
 // Unit sits beside the high-pressure end, away from the centre/vehicle.
 c.font='600 '+Math.max(10,r*.068)+'px Arial,sans-serif';c.fillStyle='#b8c4c7';c.fillText('bar',r+16,17);
 c.fillStyle='#bac3cb';c.strokeStyle='#f2f5f5';c.lineWidth=1;
 const radial=(rr,offset=0)=>({x:Math.cos(a)*(rr)+Math.sin(a)*offset,y:Math.sin(a)*(rr)-Math.cos(a)*offset});
 const tip=radial(r-8),left=radial(r+8,-3),right=radial(r+8,3);
 c.beginPath();c.moveTo(tip.x,tip.y);c.lineTo(left.x,left.y);c.lineTo(right.x,right.y);c.closePath();c.fill();c.stroke();
 c.font='900 '+Math.max(ready?15:12,r*(ready?.18:.14))+'px Arial,sans-serif';c.fillStyle=ready?'#a0ffc2':'#c6cbd0';
 c.fillText(ready?'GO GO GO!':'TURBO / BOOST PRESSURE',0,f.captionY);
 c.restore();return f;
}
