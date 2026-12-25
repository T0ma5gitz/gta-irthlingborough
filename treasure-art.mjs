import {SHOVEL,FRESH_RUBBLE,SKYLINE_CONTAINER as B,revealPose} from './treasure-plan.mjs?v=71';
import {drawSkyline} from './skyline-art.mjs?v=71';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const box=(c,x,y,w,h,color,r=2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const disk=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
function flag(c,x,y,w=34,h=20){box(c,x,y,w,h,'#f7f0dc',1);disk(c,x+w/2,y+h/2,h*.29,'#c65365');}
function chain(c,a,b,opacity=1){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/7);c.save();c.globalAlpha*=opacity;for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;c.strokeStyle=i%2?'#c4c9bf':'#697984';c.lineWidth=2;c.beginPath();c.ellipse(x,y,4.6,2.7,Math.atan2(b.y-a.y,b.x-a.x)+(i%2?.4:0),0,TAU);c.stroke();}c.restore();}
export function drawTreasureWorld(c,g){if(g.interior||g.circuit.active)return;const q=g.treasure;if(q.stage===0){c.save();c.translate(SHOVEL.x,SHOVEL.y);c.rotate(-.55);box(c,-2,-21,4,30,'#ac9479',1);c.strokeStyle='#d3dce0';c.lineWidth=3;c.beginPath();c.roundRect(-6,-29,12,9,3);c.stroke();box(c,-6,6,12,14,'#bbc9d1',2);c.fillStyle='#eef0e6';c.beginPath();c.moveTo(-6,13);c.lineTo(0,24);c.lineTo(6,13);c.fill();c.restore();}
 const age=q.stage===4?q.revealAge:0,open=clamp((age-.7)/1.1,0,1),end=B.y+B.h;
 box(c,B.x+6,B.y+8,B.w,B.h,'#33434a44',3);box(c,B.x,B.y,B.w,B.h,B.color,2);box(c,B.x+4,B.y+4,B.w-8,B.h-20,'#a58b75',1);
 for(let x=B.x+9;x<B.x+B.w-5;x+=10)box(c,x,B.y+6,2,B.h-28,'#d7b59a66',0);
 flag(c,B.x+10,B.y+B.h*.35,42,28);
 box(c,B.x+4,end-18,B.w-8,18,'#263c47',1);
 if(open>0){c.save();c.translate(B.x,end);c.scale(1,open);box(c,0,0,B.w,49,'#7d736a',2);box(c,4,4,B.w-8,39,'#a08d79',1);for(let x=10;x<B.w-5;x+=10)box(c,x,7,2,32,'#c0af9766',0);c.restore();}
 if(open<1){c.save();c.translate(B.x,end-17);c.scale(1,1-open);box(c,0,0,B.w,18,'#907864',2);box(c,4,3,B.w/2-7,12,'#b1987c',1);box(c,B.w/2+3,3,B.w/2-7,12,'#b1987c',1);c.restore();}
 const fall=clamp((age-.15)/.9,0,1),top=B.y+12+fall*(B.h+36),bottom=end-5+fall*47;
 for(const side of [-1,1]){const x=B.x+B.w/2+side*(B.w*.34+fall*14);chain(c,{x,y:top},{x:x+side*9,y:bottom});}
 for(const t of [.20,.72]){const half=B.w*.34+fall*14+9*t,y=top+(bottom-top)*t;chain(c,{x:B.x+B.w/2-half,y},{x:B.x+B.w/2+half,y:y+3*(1-fall)});}
 const lockX=B.x+B.w/2+fall*40,lockY=end-7+fall*55;c.strokeStyle='#c2c7ba';c.lineWidth=3;c.beginPath();c.arc(lockX,lockY-6,5,Math.PI,0);c.stroke();box(c,lockX-8,lockY-6,16,14,fall>.7?'#8c9c9f':'#d0bd88',3);disk(c,lockX,lockY,2,'#506675');
}
export function drawRollingSkyline(c,g){if(!g.treasure.revealing||g.treasure.revealAge<1.9)return;c.save();c.beginPath();c.rect(B.x-80,B.y+B.h-1,B.w+160,300);c.clip();drawSkyline(c,{...revealPose(g.treasure.revealAge,g.treasure.releasePose),type:'skyline'});c.restore();}
export function drawTreasureInterior(c,g){if(g.interior!=='cave')return;const {x,y}=FRESH_RUBBLE,stage=g.treasure.stage;c.save();
 if(stage<2){disk(c,x+3,y+5,28,'#5f53634d');for(let i=0;i<15;i++){const a=i*2.4,r=Math.sqrt(i)*5,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;c.fillStyle=i%2?'#c7b9a3':'#dac9ae';c.beginPath();c.moveTo(xx-6,yy+6);c.lineTo(xx-9,yy-1);c.lineTo(xx-1,yy-7);c.lineTo(xx+8,yy-2);c.lineTo(xx+6,yy+6);c.closePath();c.fill();}c.fillStyle='#ede0c2';for(const [dx,dy] of [[-12,-4],[6,10],[15,-9]])c.fillRect(x+dx,y+dy,3,2);}
 else{disk(c,x,y,29,'#514858');disk(c,x,y,23,'#746172');box(c,x-20,y-11,40,30,'#866c56',3);box(c,x-19,y-11,38,12,stage>=3?'#4a464c':'#ad8b61',3);for(const dx of [-13,9])box(c,x+dx,y-10,4,28,'#c6b991',1);if(stage>=3){box(c,x-21,y-28,42,16,'#a38868',3);for(const dx of [-13,9])box(c,x+dx,y-27,4,14,'#d0bd91',1);}box(c,x-4,y+1,8,9,'#d6c394',1);disk(c,x,y+5,1.5,'#5b535b');for(let i=0;i<6;i++)disk(c,x-29+i*11,y+29+Math.sin(i)*4,4,'#c8b39b');}
 c.restore();
}
