// The boatyard: a shed, a slipway, two narrowboats, a small car ferry that is
// shut for the winter, and something in the water that nobody believes in.
import {EAST_SIGNS} from './east-props.mjs?v=135';
import {sceneryLayer} from './scenery-debris.mjs?v=128';
import {BLACKOUT} from './blackout.mjs?v=127';
import {BOAT,JETTY,BOAT_SHED,BOAT_OFFICE,SLIP,HOIST,CRADLES,NARROWBOATS,FERRY,TIMBER,BOAT_FLOODS,BOAT_FENCES} from './yards-plan.mjs?v=135';
import {box,line,dot,oval,shape,hash,seen,about,words,shade,cleared,slabs,hatch,block,pane,fence,flood,signBoard} from './east-kit.mjs?v=139';
import {standing} from './power-art.mjs?v=139';
const TAU=Math.PI*2,deck='#a07a52';
const at=(c,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore();};
const planks=(c,b,flat)=>{box(c,b.x,b.y,b.w,b.h,'#6d4f35',2);box(c,b.x+1,b.y+1,b.w-2,b.h-4,deck,1);c.strokeStyle='#7d5c3c';c.lineWidth=1.5;c.beginPath();if(flat)for(let u=b.x+9;u<b.x+b.w;u+=9){c.moveTo(u,b.y+1);c.lineTo(u,b.y+b.h-3);}else for(let v=b.y+9;v<b.y+b.h-3;v+=9){c.moveTo(b.x+1,v);c.lineTo(b.x+b.w-1,v);}c.stroke();};
const hull=(c,l,w,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(-l/2,-w*.36);c.quadraticCurveTo(-l/2+4,-w/2,-l*.36,-w/2);c.lineTo(l*.14,-w/2);c.quadraticCurveTo(l*.38,-w*.46,l/2,0);c.quadraticCurveTo(l*.38,w*.46,l*.14,w/2);c.lineTo(-l*.36,w/2);c.quadraticCurveTo(-l/2+4,w/2,-l/2,w*.36);c.closePath();c.fill();};
export function drawBoatGround(c,a){
 if(!seen({x:8300,y:3880,w:1040,h:580},a,40))return;
 slabs(c,{x:8604,y:3916,w:698,h:510},a,{base:'#a9a293',joint:'#8f897b',seed:21});
 c.globalAlpha=.55;for(let i=0;i<90;i++){const n=hash(i,63);box(c,8610+n%680,3922+(n>>>9)%496,3+n%4,2+n%3,n%2?'#cfc8b8':'#7d7668',1);}c.globalAlpha=1;
 // Bank edge in old sleepers, then the slipway running down into the water.
 const s=SLIP;c.save();const g=c.createLinearGradient(s.x,0,s.x+s.w,0);g.addColorStop(0,'#5d7f8800');g.addColorStop(.14,'#6d8288');g.addColorStop(.3,'#8f9490');g.addColorStop(1,'#b1ada1');c.fillStyle=g;c.fillRect(s.x,s.y,s.w,s.h);c.restore();for(let x=s.x+46;x<s.x+s.w;x+=17)line(c,x,s.y+4,x,s.y+s.h-4,'#7b7c7755',2);for(const v of [22,s.h-22]){line(c,s.x+18,s.y+v,s.x+s.w+90,s.y+v,'#5b4a3a',7);line(c,s.x+18,s.y+v,s.x+s.w+90,s.y+v,'#9aa4a8',2.6);}hatch(c,s.x+s.w-8,s.y+4,10,s.h-8,'#e0b133',16,5);
 for(const p of [[8612,3950,60],[8612,4290,96]])box(c,p[0]-4,p[1],10,p[2],'#6d5138',1);
 // Paint splashes under the boats on trestles.
 for(const p of CRADLES)for(let k=0;k<9;k++){const n=hash(k,p.x);c.globalAlpha=.55;oval(c,p.x-p.w/2-12+n%(p.w+24),p.y-p.l/2+(n>>>8)%p.l,2+n%5,2+n%3,[p.color,'#f1ece0','#2f5f86'][k%3]);}c.globalAlpha=1;
}
function cradle(c,p){
 const {x,y,l,w,color,tarp}=p;box(c,x-w/2+7,y-l/2+10,w,l,'#1f2a3140',16);for(const v of [-.28,.22]){box(c,x-w/2-9,y+l*v-4,w+18,9,'#5b4636',1);for(const s of [-1,1])shape(c,[[x+s*(w/2+9),y+l*v+5],[x+s*(w/2+1),y+l*v-16],[x+s*(w/2-4),y+l*v+5]],'#7a5f48');}
 at(c,x,y,-Math.PI/2,()=>{hull(c,l,w,shade(color,-.4));c.save();c.scale(.965,.92);hull(c,l,w,color);c.restore();if(tarp){c.save();c.scale(.9,.84);hull(c,l,w,'#3f7fa8');c.restore();line(c,-l*.4,0,l*.42,0,'#2f6488',4);for(const u of [-.32,-.14,.04,.2]){line(c,l*u,-w*.42,l*u,w*.42,'#2f6488',2);dot(c,l*u,-w*.42,1.8,'#e8ecec');dot(c,l*u,w*.42,1.8,'#e8ecec');}}
  else{c.save();c.scale(.86,.74);hull(c,l,w,'#c99a68');c.restore();for(let v=-w*.28;v<=w*.28;v+=5)line(c,-l*.36,v,l*.2,v,'#a77a4c',1.2);for(const u of [-.3,-.06])box(c,l*u,-w*.36,9,w*.72,'#8a5f3a',1);box(c,l*.08,-w*.24,20,w*.48,shade(color,-.15),4);box(c,l*.1+10,-w*.2,5,w*.4,'#a9cbd3',1);}});
}
export function drawBoatStructures(c,a){
 if(!seen(BOAT,a,60))return;const b=BOAT_SHED;block(c,b);const v=b.y+b.h-b.front;
 // Doors rolled back, with a bow poking out into the light.
 box(c,b.x+26,v+8,152,b.front-8,'#1b2329',1);c.save();c.beginPath();c.rect(b.x+26,v+8,152,b.front+26);c.clip();at(c,b.x+102,v+34,Math.PI/2,()=>{hull(c,120,62,'#7d2c26');c.scale(.95,.9);hull(c,120,62,'#c8453a');c.scale(.86,.8);hull(c,120,62,'#c99a68');});c.restore();for(const u of [44,150]){dot(c,b.x+u,v+16,4,'#ffe2a4');}box(c,b.x+6,v+8,20,b.front-10,'#6d8794',1);box(c,b.x+178,v+8,20,b.front-10,'#6d8794',1);
 box(c,b.x+206,v+26,30,b.front-26,'#5b4636',1);dot(c,b.x+230,v+50,2,'#e8d9a8');box(c,b.x+40,v-13,b.w-80,18,'#1f4f63',2);words(c,'NENE BOATYARD',b.x+b.w/2,v-3.6,13,'#f6f1e3');
 const o=BOAT_OFFICE;block(c,o);for(const p of o.panes)pane(c,p.x,p.y,p.w,p.h,p.n);box(c,o.x+64,o.y+o.h-34,24,34,'#3f5f80',1);dot(c,o.x+83,o.y+o.h-17,1.8,'#e8d9a8');box(c,o.x+22,o.y+4+o.h-50,68,11,'#f6f1e3',1);words(c,'FERRY OFFICE',o.x+56,o.y+o.h-40.5,7.6,'#1f4f63');
 for(const p of CRADLES)cradle(c,p);
 const t=TIMBER;box(c,t.x+5,t.y+7,t.w,t.h,'#1f2a3140',2);for(let r=0;r<4;r++)for(let k=0;k<2;k++){const n=hash(r,k);box(c,t.x+k*4+n%5,t.y-8+r*13-k*5,t.w-10,12,['#b98d5c','#a77a4c','#c79c6a'][(r+k)%3],1);line(c,t.x+k*4+n%5+3,t.y-3+r*13-k*5,t.x+t.w-14,t.y-3+r*13-k*5,'#8a623b88',1);}
 // Canoe rack, barrels, buoys, a rope pile and the obligatory anchor.
 box(c,9200,4308,92,48,'#1f2a3138',2);for(let k=0;k<3;k++){oval(c,9244,4306+k*17,46,7.5,shade(['#c8322a','#e0b133','#3f7f6a'][k],-.3));oval(c,9244,4304+k*17,45,6.6,['#c8322a','#e0b133','#3f7f6a'][k]);oval(c,9244,4304+k*17,15,4,'#2b333a');}for(const x of [9206,9276])box(c,x,4296,6,58,'#6d4f35',1);
 for(const [x,y,q] of [[9220,4118,'#c8453a'],[9238,4126,'#e0b133'],[9256,4120,'#c8453a'],[9272,4132,'#f1ece0'],[9246,4140,'#3f7fa8']]){oval(c,x+3,y+5,10,6,'#1f2a3140');dot(c,x,y,9,shade(q,-.2));dot(c,x-1,y-1.5,7,q);dot(c,x-3,y-4,2,'#ffffff90');}
 for(const [x,y,q] of [[8926,4060,'#3f7f78'],[8948,4066,'#59656e']]){dot(c,x+3,y+4,12,'#1f2a3140');dot(c,x,y,12,shade(q,-.2));dot(c,x,y-2,10,q);dot(c,x+4,y-5,2,'#23282e');}
 c.strokeStyle='#d5bd8a';c.lineWidth=4;for(const r of [15,10,5]){c.beginPath();c.ellipse(8648,4124,r,r*.72,0,0,TAU);c.stroke();}
 at(c,9040,3972,0,()=>{oval(c,4,24,30,10,'#1f2a3138');c.strokeStyle='#39434b';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,-26);c.lineTo(0,18);c.moveTo(-15,-14);c.lineTo(15,-14);c.moveTo(-24,2);c.quadraticCurveTo(-18,22,0,20);c.quadraticCurveTo(18,22,24,2);c.stroke();c.lineWidth=4;c.beginPath();c.arc(0,-32,6,0,TAU);c.stroke();});
}
function narrowboat(c,p,t,i,lit){
 const bob=Math.sin(t*.9+i*2)*1.5;at(c,p.x+bob,p.y+Math.cos(t*.7+i)*1.2,p.a+Math.sin(t*.5+i)*.006,()=>{const l=p.l,w=33;c.globalAlpha=.3;box(c,-l/2-3,-w/2-1,l+8,w+10,'#0f2730',14);c.globalAlpha=1;
  hull(c,l,w,shade(p.hull,-.35));c.save();c.scale(.98,.9);hull(c,l,w,p.hull);c.restore();box(c,-l*.44,-w*.3,24,w*.6,deck,3);line(c,-l*.42,0,-l*.33,3,'#c8322a',3);dot(c,-l*.33,3,2.6,'#ffd257');
  // Cabin, brass portholes, roses, a chimney and logs on the roof.
  box(c,-l*.31,-w*.4,l*.6,w*.8,shade(p.top,-.38),2);box(c,-l*.3,-w*.32,l*.58,w*.64,p.top,2);box(c,-l*.28,-w*.25,l*.54,w*.5,shade(p.top,.14),1);for(let k=0;k<5;k++)for(const s of [-1,1]){dot(c,-l*.24+k*l*.115,s*w*.37,2.6,'#e8c35a');dot(c,-l*.24+k*l*.115,s*w*.37,1.6,lit?'#ffe2a0':'#9cc6cf');}
  dot(c,-l*.2,4,4.4,'#23282e');dot(c,-l*.2,4,2.6,'#59656e');for(let k=0;k<4;k++)box(c,-l*.11+k*7,-5,5.4,11,['#a77a4c','#8a623b'][k%2],2);for(const [u,q] of [[.08,'#e7628c'],[.12,'#ffd257'],[.16,'#e7628c']]){dot(c,l*u,-2,4.4,'#4f7f4a');dot(c,l*u,-2,2.6,q);}
  words(c,p.name,l*.03,w*.2,6.6,'#fff3cf',l*.4);box(c,l*.32,-w*.2,14,w*.4,'#2b333a',3);line(c,l*.42,0,l*.49,0,'#e8ecec',2);});
}
export function ferry(c,x,y,t,shut=true){
 const {l,w}=FERRY,b=Math.sin(t*.8)*1.4;c.save();c.translate(x,y+b);c.globalAlpha=.3;box(c,-l/2-2,-w/2+2,l+6,w+8,'#0f2730',6);c.globalAlpha=1;
 for(const s of [-1,1]){shape(c,[[s*l/2,-w/2+7],[s*(l/2+22),-w/2+11],[s*(l/2+22),w/2-11],[s*l/2,w/2-7]],'#59656e');for(let k=1;k<4;k++)line(c,s*(l/2+k*5.5),-w/2+10,s*(l/2+k*5.5),w/2-10,'#8b979e',1.6);}
 box(c,-l/2,-w/2,l,w,'#1f4f63',5);box(c,-l/2+3,-w/2+8,l-6,w-16,'#8b979e',2);for(let u=-l/2+10;u<l/2-6;u+=9)for(let v=-w/2+13;v<w/2-10;v+=8)line(c,u,v,u+4,v+3,'#a9b4b9',1.2);line(c,-l/2+10,-13,l/2-10,-13,'#e0b133',2);line(c,-l/2+10,13,l/2-10,13,'#e0b133',2);
 for(const s of [-1,1]){box(c,-l/2,s*(w/2-4)-4,l,8,'#e9e4d3',2);for(let u=-l/2+8;u<l/2;u+=16)box(c,u,s*(w/2-4)-4,8,8,'#c8453a',0);}
 box(c,-20,-w/2-20,40,24,'#e9e4d3',3);box(c,-17,-w/2-17,34,10,'#5f8794',1);box(c,-20,-w/2+1,40,4,'#c8453a',1);dot(c,15,-w/2-24,3,'#ffb52e');line(c,15,-w/2-22,15,-w/2-16,'#59656e',2);
 if(shut){line(c,l/2-4,-w/2+9,l/2-4,w/2-9,'#23282e',2);for(let v=-w/2+14;v<w/2-10;v+=9)dot(c,l/2-4,v,2.2,'#d5dadb');}c.restore();
}
// Nennie: seen for a few seconds on dark nights, mostly not at all.
export function nennieAt(time,dark){if(dark<.55)return null;const T=96,t=time%T;if(t>17)return null;const k=t/17,n=Math.floor(time/T),d=n%2?1:-1,y=4500+d*(k-.5)*380;return {x:8404-(y-4350)*.29+Math.sin(k*5+n)*22,y,d,fade:Math.sin(k*Math.PI),k,t:time};}
function nennie(c,p){
 c.save();c.lineCap='round';const X=i=>p.x+Math.sin(i*.55-p.t*2.4)*9,Y=i=>p.y-p.d*i*13;c.globalAlpha=.55*p.fade;for(let i=0;i<12;i++)oval(c,X(i),Y(i),Math.max(4,16-Math.abs(i-4)*1.9),11,'#04121a');
 // Three humps and a small, polite head, just breaking the surface.
 for(const i of [3,6,9]){const up=.5+.5*Math.sin(p.t*2.2+i);c.globalAlpha=p.fade*up*.9;oval(c,X(i),Y(i)-3,11-i*.5,7,'#2b5a58');oval(c,X(i)-2,Y(i)-5.5,6,2.8,'#7fb8a8');c.strokeStyle='#e4f6f8bb';c.lineWidth=1.6;c.beginPath();c.ellipse(X(i),Y(i)+2,15,8,0,0,TAU);c.stroke();}
 c.globalAlpha=p.fade;const hx=X(-.6),hy=Y(-.6);line(c,X(1),Y(1),hx,hy-14,'#2b5a58',8);oval(c,hx,hy-17,7,5.6,'#3f7a72');dot(c,hx-2.6,hy-19,1.5,'#e9f7c8');dot(c,hx+2.6,hy-19,1.5,'#e9f7c8');c.restore();
}
export function drawBoatActors(c,g,a,time){
 if(!seen({x:8120,y:3820,w:1100,h:700},a,40))return;const t=c.still?0:time,lit=g.clock.light.dark>.3&&!BLACKOUT.on,n=nennieAt(time,g.clock.light.dark);if(n)nennie(c,n);
 // Piles first, then the boards.
 for(const b of [JETTY.deck,JETTY.head]){c.globalAlpha=.3;box(c,b.x+5,b.y+9,b.w,b.h,'#0f2730',2);c.globalAlpha=1;}
 for(const [x,y] of [[8332,3948],[8368,3948],[8332,4042],[8332,4136],[8368,4136],[8410,4058],[8450,4058]])box(c,x-3.5,y-2,7,14,'#4f3a28',2);
 planks(c,JETTY.head,false);planks(c,JETTY.deck,true);for(const [x,y] of [[8334,3946],[8366,3946],[8334,4040],[8334,4134],[8366,4134],[8412,4024],[8412,4057],[8452,4024],[8452,4057]]){box(c,x-3,y-12,6,14,'#6d4f35',1);dot(c,x,y-12,3,'#8a6748');}
 for(const [i,p] of NARROWBOATS.entries())narrowboat(c,p,t,i,lit);line(c,8330,3968,8318,3960,'#e8dcb8',2);line(c,8330,4120,8318,4128,'#e8dcb8',2);
 c.save();ferry(c,FERRY.x,FERRY.y,t);c.restore();line(c,FERRY.x+62,FERRY.y-26,8572,4180,'#e8dcb8',2);line(c,FERRY.x+62,FERRY.y+26,8572,4246,'#e8dcb8',2);for(const y of [4180,4246]){box(c,8566,y-7,12,12,'#39434b',2);dot(c,8572,y-6,6,'#59656e');}
 for(const [x,y] of [[8350,4000],[8602,4138]]){box(c,x-2,y-22,4,24,'#f1ece0',1);c.strokeStyle='#f1ece0';c.lineWidth=5;c.beginPath();c.arc(x,y-20,7,0,TAU);c.stroke();c.strokeStyle='#d8343d';c.setLineDash([5.5,5.5]);c.stroke();c.setLineDash([]);}
}
function hoist(c){
 const {x,y,w,h,rise}=HOIST;for(const k of [-1,1])for(const s of [-1,1]){const u=x+s*w/2,v=y+k*h/2;box(c,u-8,v-10,16,22,'#23272c',4);box(c,u-5,v-rise,10,rise,'#2f6fa5',1);box(c,u-5,v-rise,3.4,rise,'#7fb6dc',0);}
 for(const s of [-1,1]){box(c,x+s*w/2-7,y-h/2-rise-6,14,h+12,'#2a6294',2);box(c,x+s*w/2-7,y-h/2-rise-6,4,h+12,'#7fb6dc',0);}box(c,x-w/2,y-h/2-rise-8,w,14,'#2f6fa5',2);box(c,x-w/2,y-h/2-rise-8,w,4,'#8fc3e4',0);words(c,'5 TONNES. ISH.',x,y-h/2-rise-.4,7.4,'#fff',w-12);
}
export function drawBoatForeground(c,g,a,time){
 if(!seen({x:8300,y:3800,w:1040,h:700},a,40))return;const t=c.still?0:time;for(const s of BOAT_FENCES.slice(0,3))fence(c,s,'mesh',a);
 const h=HOIST;if(seen({x:h.x-90,y:h.y-180,w:180,h:280},a)){// A little cruiser in the slings.
  const sway=Math.sin(t*.8)*2,y=h.y-24;oval(c,h.x+4,h.y+20,28,46,'#1f2a3138');at(c,h.x+sway,y,-Math.PI/2,()=>{hull(c,104,42,'#1f4f63');c.save();c.scale(.95,.88);hull(c,104,42,'#f3f0e6');c.restore();c.save();c.scale(.78,.66);hull(c,104,42,'#d5cdb8');c.restore();box(c,-20,-13,34,26,'#f7f5ee',5);box(c,6,-11,7,22,'#5f8794',2);line(c,-48,-14,20,-19,'#c8453a',2.4);line(c,-48,14,20,19,'#c8453a',2.4);});for(const v of [-26,22])line(c,h.x-h.w/2,h.y+v-h.rise*.8,h.x-20+sway,y+v,'#e0b133',3.4);for(const v of [-26,22])line(c,h.x+h.w/2,h.y+v-h.rise*.8,h.x+20+sway,y+v,'#e0b133',3.4);
  standing(c,g,'hoist',h.x-h.w/2-12,h.y-h.h/2-h.rise-12,h.w+24,h.h+h.rise+28,h.y+h.h/2-4,hoist);}
 for(const p of BOAT_FLOODS)if(about(p,a,40,150,40,20))sceneryLayer(c,g.scenery,p,k=>flood(k,p));for(const s of BOAT_FENCES.slice(3))fence(c,s,'mesh',a);
 sceneryLayer(c,g.scenery,EAST_SIGNS.ferry,c=>signBoard(c,8578,4270,142,'CAR FERRY','CLOSED FOR WINTER. SORRY.',{face:'#1f4f63',trim:'#e9e4d3',h:50,size:18}));sceneryLayer(c,g.scenery,EAST_SIGNS.boat,c=>signBoard(c,8890,3874,150,'NENE BOATYARD','MIND THE GEESE',{face:'#1f4f63',trim:'#e9e4d3',h:46,size:15}));
}
export function boatShadow(c,l,a){if(!seen(BOAT,a,120))return;const p=HOIST,h=p.rise*.8,dx=l.x*h,dy=l.y*h;c.save();c.strokeStyle='#163342';c.globalAlpha=l.sun*(.2-.07*l.soft);c.lineWidth=11;c.strokeRect(p.x-p.w/2+dx,p.y-p.h/2+dy,p.w,p.h);c.restore();}
export function boatLights(n,g,a,time){
 if(!seen({x:8280,y:3880,w:1060,h:580},a,300))return;const warm='#ffd49a';for(const p of BOAT_FLOODS)if(g.scenery.lit(p)){n.point(p.x,p.y+34,215,'#ffe9c4',.7);n.glow(p.x,p.y-115,32,'#ffe9c4',.5);}
 const b=BOAT_SHED;n.point(b.x+102,b.y+b.h+18,170,warm,1);n.glow(b.x+102,b.y+b.h-30,90,warm,.4,44);const o=BOAT_OFFICE;n.point(o.x+60,o.y+o.h+16,100,warm,.8);for(const p of o.panes)n.glow(p.x+15,p.y+9,30,warm,.5);
 n.point(8350,3990,110,warm,.6);n.point(8350,4110,110,warm,.6);for(const p of NARROWBOATS)for(const k of [-.18,0,.16]){const x=p.x+Math.cos(p.a)*p.l*k,y=p.y+Math.sin(p.a)*p.l*k;n.glow(x,y,34,'#ffcf82',.42);}const m=nennieAt(time,g.clock.light.dark);if(m)n.point(m.x,m.y-m.d*50,95,'#b8e6dc',.4*m.fade);n.glow(FERRY.x+15,FERRY.y-57,26,'#ffb52e',Math.sin(time*2)>0?.6:.1);
}
export function boatBare(c,a){
 if(!seen({x:8420,y:3880,w:900,h:580},a,40))return;const s=SLIP;c.save();cleared(c,s.x,s.y,s.w+60,s.h,.8,20);cleared(c,BOAT_SHED.x+26,BOAT_SHED.y+BOAT_SHED.h-10,156,60,.7);
 for(const p of CRADLES){at(c,p.x,p.y,-Math.PI/2,()=>hull(c,p.l,p.w,'#000'));for(const v of [-.28,.22])c.fillRect(p.x-p.w/2-10,p.y+p.l*v-14,p.w+20,19);}for(const [x,y,r] of [[9246,4128,36],[8936,4062,28],[8648,4124,17],[9040,3966,34]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}c.fillRect(8564,4168,18,18);c.fillRect(8564,4234,18,18);c.restore();
}
