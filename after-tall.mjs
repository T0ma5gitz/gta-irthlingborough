// The cooling towers and the chimney. They are drawn on their own, so that light
// lands on the front of them and nobody is lost for good round the back.
import {COOLING,CHIMNEY} from './power-plan.mjs?v=122';
import {coolingTower,chimney} from './power-art.mjs?v=161';
import {drain} from './after-ground.mjs?v=168';
const TAU=Math.PI*2,LEGS=26,waist=v=>v<.68?1-.39*Math.sin(v/.68*Math.PI/2):.61+.075*(1-Math.cos((v-.68)/.32*Math.PI/2));
const ring=(x,y,rx,ry)=>Array.from({length:12},(_,i)=>[x+Math.cos(i/12*TAU)*rx,y+Math.sin(i/12*TAU)*ry]);
const tower=t=>{const {x,y,rx,ry,h}=t;return {id:'tower',x,y,w:rx*2+20,h:h+ry+68,top:h+54,foot:ring(x,y,rx,ry),tall:h,base:y+10,box:[x-rx,y-h-ry,x+rx,y+ry],paint:c=>coolingTower(c,t),
 trace(c){const l=[];for(let i=0;i<=12;i++){const v=i/12;l.push([rx*waist(v),y-h*v-LEGS*(1-v)]);}c.moveTo(x-rx,y);for(const [q,v] of l)c.lineTo(x-q,v);const q=rx*waist(1)+4,k=ry*waist(1)+4;for(let i=1;i<12;i++)c.lineTo(x-Math.cos(i/12*Math.PI)*q,y-h-Math.sin(i/12*Math.PI)*k);for(const [u,v] of l.reverse())c.lineTo(x+u,v);for(let i=0;i<=12;i++)c.lineTo(x+Math.cos(i/12*Math.PI)*rx,y+Math.sin(i/12*Math.PI)*ry);c.closePath();}};};
const stack=({x,y,r,h})=>({id:'chimney',x,y,w:92,h:h+40,top:h+14,foot:ring(x,y,r,14),tall:h,base:y+4,box:[x-r,y-h-8,x+r,y+10],paint:chimney,trace(c){c.moveTo(x-r,y+8);c.lineTo(x-r*.62,y-h-7);c.lineTo(x+r*.62,y-h-7);c.lineTo(x+r,y+8);c.closePath();}});
const ALL=[stack(CHIMNEY),...COOLING.map(tower)];
// The names the town's own painter knows them by, so that it leaves them out.
export const LEFT_OUT=new Set(['chimney',...COOLING.map((_,i)=>'tower'+i)]);
export class Tall{
 constructor(){this.sheets=new Map();this.veil=new Map();}
 near(a){return ALL.filter(t=>t.box[0]<a.right+40&&t.box[2]>a.left-40&&t.box[1]<a.bottom+40&&t.box[3]>a.top-40);}
 sheet(t){
  let s=this.sheets.get(t);if(s)return s;const k=1.35;s=document.createElement('canvas');s.width=Math.ceil(t.w*k);s.height=Math.ceil(t.h*k);const c=s.getContext('2d');c.scale(k,k);c.translate(t.w/2-t.x,t.top-t.y);t.paint(c);
  // Years of rain down the concrete, and a winter nobody cleaned off.
  c.globalCompositeOperation='source-atop';for(let i=0;i<26;i++){const u=Math.sin(i*12.9)*.5,x=t.x+u*t.w*.8,y=t.y-t.tall*(.3+.7*Math.abs(Math.sin(i*4.7))),l=40+Math.abs(Math.sin(i*7.1))*130,g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'#2c332d55');g.addColorStop(1,'#2c332d00');c.fillStyle=g;c.fillRect(x-5-i%4*3,y,9+i%5*5,l);}
  const keep=document.createElement('canvas');keep.width=s.width;keep.height=s.height;keep.getContext('2d').drawImage(s,0,0);c.globalCompositeOperation='source-over';drain(c,s.width,s.height,{grey:.5,wash:'#bdbda8'});c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.drawImage(keep,0,0);keep.width=0;
  this.sheets.set(t,s);return s;
 }
 paint(c,a,p,dt){for(const t of this.near(a)){const hid=p.x>t.box[0]+4&&p.x<t.box[2]-4&&p.y>t.box[1]+14&&p.y<t.y,was=this.veil.get(t)??1,now=was+((hid?.34:1)-was)*Math.min(1,dt*7);this.veil.set(t,now);c.globalAlpha=now;c.drawImage(this.sheet(t),t.x-t.w/2,t.y-t.top,t.w,t.h);c.globalAlpha=1;}}
 light(n,a){n.upright=this.near(a).filter(t=>(this.veil.get(t)??1)>.7).map(t=>({owner:t,base:t.base,box:t.box,trace:t.trace}));for(const t of this.near(a))n.casters.push({x:t.x,y:t.y,corners:t.foot,height:t.tall,extent:Math.max(t.w/2,40),owner:t});}
 drop(){for(const s of this.sheets.values())s.width=0;this.sheets.clear();}
}
