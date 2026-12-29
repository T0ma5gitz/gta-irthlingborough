// The wobble that means none of this is really happening.
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
let spare=null;
// Bends whatever is on the canvas already. `c` is in CSS pixels.
export function ripple(source,c,w,h,amount,t){
 if(amount<.3)return;const W=source.width,H=source.height;spare??=canvas(W,H);if(spare.width!==W||spare.height!==H){spare.width=W;spare.height=H;}
 const b=spare.getContext('2d');b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='copy';b.drawImage(source,0,0);
 const k=W/w,step=Math.max(2,Math.round(3*k)),grow=1+amount/w*2.3,ph=t*3.1;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 for(let y=0;y<H;y+=step){const u=y/k,dx=(Math.sin(u*.021+ph)*.7+Math.sin(u*.047-ph*1.4)*.3)*amount*k,dy=Math.sin(u*.03+ph*.8)*amount*.34*k,s=Math.max(0,Math.min(H-step,H/2+(y-H/2)/grow+dy));c.drawImage(spare,0,s,W,step,-(grow-1)*W/2+dx,y,W*grow,step);}
 // And another, fainter, not quite in step.
 c.globalAlpha=Math.min(.34,amount/70);for(let y=0;y<H;y+=step*2){const u=y/k,dx=Math.sin(u*.017-ph*1.2)*amount*1.5*k;c.drawImage(spare,0,y,W,step*2,dx,y,W,step*2);}
 c.restore();
}
export class Snapshot{
 constructor(q){this.q=q;}
 static of(source){const q=canvas(Math.max(1,source?.width||1),Math.max(1,source?.height||1));if(source?.width)q.getContext('2d').drawImage(source,0,0);return new Snapshot(q);}
 draw(c,w,h){if(this.q)c.drawImage(this.q,0,0,w,h);}
 close(){if(this.q){this.q.width=0;this.q=null;}}
}
Snapshot.last=null;
export function calmDown(){if(spare){spare.width=spare.height=1;spare=null;}Snapshot.last?.close();Snapshot.last=null;}
