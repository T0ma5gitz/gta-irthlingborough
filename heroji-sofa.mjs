// The photo sofa in Heroji: white and gold against the west wall, flowers and
// curtains at each end, and a red neon sign above it, edge on from up here.
export const SOFA={kind:'throne',x:32,y:236,w:66,h:176};
const box=(c,x,y,w,h,col,r=2)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const GOLD='#d9a441',DARK='#8a5a1e',PALE='#f6d98a';
// Neon is never perfectly steady.
export const neon=t=>.93+Math.sin(t*2.1)*.03+(Math.sin(t*.83)>.985?-.3*(Math.sin(t*61)>0):0);
function wash(c,x,y,r,k){const g=c.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,'rgba(255,44,30,'+k+')');g.addColorStop(.45,'rgba(255,40,34,'+k*.42+')');g.addColorStop(1,'rgba(255,40,40,0)');c.fillStyle=g;c.fillRect(28,y-r,r+x,r*2);}
function rose(c,x,y,r,col='#a3182f'){dot(c,x+.8,y+1,r,'#3c0d1a88');dot(c,x,y,r,col);dot(c,x-.6,y-.5,r*.66,'#c93249');c.strokeStyle='#6d0f22';c.lineWidth=.8;c.beginPath();c.arc(x-.4,y-.3,r*.36,.4,4.6);c.stroke();}
function fan(c,x,y,a,r=13){c.save();c.translate(x,y);c.rotate(a);for(let i=-4;i<=4;i++){c.save();c.rotate(i*.17);c.fillStyle=i%2?GOLD:PALE;c.beginPath();c.moveTo(0,0);c.lineTo(r,-1.5);c.lineTo(r+1.2,0);c.lineTo(r,1.5);c.fill();c.restore();}dot(c,0,0,1.8,DARK);c.restore();}
function flowers(c,y,up){
 // A curtain gathered on the wall with the flowers in front of it.
 for(let i=0;i<5;i++)box(c,29,y-16+i*7,11-i%2*2,8,i%2?'#6b1024':'#8f1a33',3);
 for(const [x,dy,a]of[[42,-13,-.5],[44,12,.6],[52,-2,.05]])fan(c,x,y+dy*up,a);
 for(const [x,dy]of[[36,-16],[47,-7],[40,15],[51,8],[56,-10]]){c.fillStyle=x%2?'#47683f':'#5f7f45';c.beginPath();c.ellipse(x,y+dy*up,5.5,2.4,x,0,7);c.fill();}
 for(const [x,dy,r]of[[36,-8,5.5],[45,1,6.5],[35,8,5.6],[50,-12,4],[44,14,4.4]])rose(c,x,y+dy*up,r,r>5?'#a3182f':'#7f1430');
 for(const [x,dy]of[[53,4],[40,-15],[30,15],[56,-4]])dot(c,x,y+dy*up,1.9,'#ffd24d');
}
function scroll(c,x,y,r,dir){dot(c,x+1,y+1.4,r,'#4b2c1166');dot(c,x,y,r,DARK);dot(c,x,y,r-1,GOLD);c.strokeStyle=PALE;c.lineWidth=1.3;c.beginPath();c.arc(x,y,r*.58,dir>0?.3:3.4,dir>0?4.8:7.9);c.stroke();dot(c,x,y,1.4,DARK);}
function bolster(c,y,f){
 const x=f.x+27;box(c,x+1,y-5,27,13,'#58404a55',6);box(c,x,y-6.5,27,13,'#e9e0df',6);box(c,x+1.5,y-5.5,24,6,'#fffaf6',3);
 c.strokeStyle='#bfb1b5';c.lineWidth=.7;c.beginPath();for(let i=5;i<24;i+=4){c.moveTo(x+i,y-6);c.lineTo(x+i,y+6);}c.stroke();
 dot(c,x+26,y,3,DARK);dot(c,x+26,y,2.2,PALE);c.strokeStyle=GOLD;c.lineWidth=1;c.beginPath();for(const d of[-2,0,2]){c.moveTo(x+28,y);c.lineTo(x+36,y+d*1.3);}c.stroke();
}
export function drawSofa(c,time){
 const f=SOFA,{x,y,w,h}=f,mid=y+h/2,k=neon(time);c.save();
 wash(c,34,mid,200,.5*k);
 flowers(c,y-17,1);flowers(c,y+h+17,-1);
 box(c,x+5,y+6,w+2,h+1,'#2b18204d',15);
 // The carved crest along the back, highest in the middle.
 c.save();c.beginPath();c.rect(28,y-4,w+20,h+8);c.clip();c.fillStyle=DARK;c.beginPath();c.moveTo(x+13,y);for(const [cy,out]of[[y+17,7],[y+51,4],[mid,-1.5],[y+h-51,4],[y+h-17,7]])c.arc(x+out+13,cy,cy===mid?21:17,-Math.PI/2,Math.PI/2,true);c.lineTo(x+w-22,y+h);c.lineTo(x+w-22,y);c.closePath();c.fill();c.restore();
 box(c,x+4,y+2,w-6,h-4,GOLD,13);box(c,x+7,y+4,w-13,h-8,DARK,12);
 // Buttoned back, then the seat.
 box(c,x+8,y+5,20,h-10,'#e6dcda',9);box(c,x+9,y+7,12,h-14,'#fbf5f0',6);
 c.strokeStyle='#c3b3b5';c.lineWidth=.8;c.beginPath();for(let i=0;i<8;i++){const a=y+16+i*18.4;c.moveTo(x+9,a);c.lineTo(x+18,a+9.2);c.lineTo(x+27,a);c.moveTo(x+9,a+18.4);c.lineTo(x+18,a+9.2);c.lineTo(x+27,a+18.4);}c.stroke();
 for(let i=0;i<8;i++)dot(c,x+18,y+25.2+i*18.4,1.5,'#fff');
 box(c,x+26,y+20,34,h-40,'#d5c8c9',5);box(c,x+27,y+20,31,h-41,'#f7f0ec',5);box(c,x+30,y+24,10,h-49,'#ffffffb0',4);
 c.strokeStyle='#dccfd0';c.beginPath();for(const q of[1,2]){c.moveTo(x+28,y+20+(h-40)*q/3);c.lineTo(x+57,y+20+(h-40)*q/3);}c.stroke();
 // Rounded arms ending in gold scrolls.
 for(const [ay,d]of[[y+4,1],[y+h-22,-1]]){box(c,x+16,ay,w-22,18,DARK,9);box(c,x+17,ay+1,w-25,16,'#efe6e3',8);box(c,x+20,ay+3,w-33,5,'#fffdfa',3);scroll(c,x+w-6,ay+9,8.5,d);}
 bolster(c,y+31,f);bolster(c,y+h-31,f);
 // Gold rail along the front, carved flowers down it.
 box(c,x+59,y+18,6,h-36,DARK,3);box(c,x+59.6,y+18,4.4,h-37,GOLD,2);for(let i=0;i<9;i++){dot(c,x+61.8,y+32+i*14,1.9,i===4?'#fff0b8':PALE);}
 for(const cy of[y+17,y+51,mid,y+h-51,y+h-17]){dot(c,x+4,cy,cy===mid?4:2.8,PALE);dot(c,x+4,cy,1.3,DARK);}
 // The sign on the wall above: only the top edge of the letters.
 for(const [sy,len]of[[-54,13],[-35,11],[-18,12],[1,14],[21,6],[33,12],[51,7]]){c.globalAlpha=.32*k;box(c,25,mid+sy-3,12,len+6,'#ff2b1c',5);c.globalAlpha=k;box(c,27.5,mid+sy,5,len,'#e0201a',2);box(c,29,mid+sy+1,1.8,len-2,'#ffe08a',1);}
 c.globalAlpha=1;
 c.globalCompositeOperation='soft-light';wash(c,34,mid,150,.85*k);c.globalCompositeOperation='source-over';wash(c,34,mid,96,.17*k);
 c.restore();
}
