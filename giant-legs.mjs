// Isaac's trainers, and as much of the rest of him as anybody down there can see.
// The shoe is a real solid: a height map cut into thin slices and stacked, so it
// can be turned, lifted and tipped on its toe without ever looking like a sticker.
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
// How far up the screen something one unit off the ground is drawn.
export const UP=.52;
export const SHOE={back:-92,front:246,half:68,sole:42,cuff:158};
const X0=-104,Y0=-84,TW=362,TH=168,STEP=2.6;
// Half-widths along its length: outside edge, then the instep.
const OUT=[[-92,0],[-88,20],[-78,34],[-58,45],[-20,50],[30,51],[80,57],[130,65],[172,67],[206,59],[230,41],[242,20],[246,0]];
const INN=[[-92,0],[-88,20],[-78,33],[-58,43],[-20,45],[30,42],[80,46],[130,56],[172,60],[206,55],[230,39],[242,19],[246,0]];
// The top of the shoe, along the middle.
const TOP=[[-92,96],[-84,128],[-66,126],[-40,106],[0,104],[30,120],[52,132],[84,117],[120,99],[156,83],[190,77],[218,71],[238,58],[246,44]];
function along(p,x){if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const [a,u]=p[i-1],[b,v]=p[i],t=(x-a)/(b-a);return u+(v-u)*(t*t*(3-2*t)*.35+t*.65);}return p.at(-1)[1];}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const WHITE='#f3f1ea',SAGE='#83968f',CREAM='#ece2c9',RUBBER='#e4dac3',RIB='#b9ab8c';
// Laces: across, across, across, and a bow that has nearly had enough.
function laces(c,both){
 const run=(p,w,k,h)=>both((q,colour)=>{q.strokeStyle=colour;q.lineWidth=w;q.lineCap='round';q.lineJoin='round';q.beginPath();p(q);q.stroke();},k,h);
 for(let i=0;i<4;i++){const x=78+i*23,w=21-i*1.6;run(q=>{q.moveTo(x-2,-w);q.lineTo(x+9,w);},8.5,'#d8ceb6',4);run(q=>{q.moveTo(x-2,w);q.lineTo(x+9,-w);},8.5,'#f1ebdc',7);}
 // The loops, then the ends, one down each side.
 run(q=>{q.moveTo(66,0);q.bezierCurveTo(52,20,34,52,62,62);q.bezierCurveTo(88,66,88,28,68,2);},8,'#f1ebdc',10);
 run(q=>{q.moveTo(66,0);q.bezierCurveTo(74,-22,64,-58,92,-60);q.bezierCurveTo(112,-56,96,-20,69,-1);},8,'#f6f1e4',11);
 run(q=>{q.moveTo(68,2);q.bezierCurveTo(92,20,112,34,128,62);},7,'#e9e1cf',12);
 run(q=>{q.moveTo(68,-2);q.bezierCurveTo(84,-26,118,-30,150,-60);},7,'#efe8d8',12);
 both((q,colour)=>{q.fillStyle=colour;q.beginPath();q.ellipse(67,0,9,8,0,0,TAU);q.fill();},'#e2d7bd',14);
}
function texture(){
 const col=canvas(TW,TH),bump=canvas(TW,TH),c=col.getContext('2d',{willReadFrequently:true}),b=bump.getContext('2d',{willReadFrequently:true});
 b.fillStyle='#000';b.fillRect(0,0,TW,TH);c.fillStyle=WHITE;c.fillRect(0,0,TW,TH);for(const q of [c,b])q.translate(-X0,-Y0);
 const both=(fn,colour,h)=>{fn(c,colour);fn(b,'rgb('+h*10+',0,0)');},stitch=(fn,dash=[4,3])=>{c.save();c.strokeStyle='#a9aca6';c.lineWidth=1.3;c.setLineDash(dash);c.beginPath();fn(c);c.stroke();c.restore();},seam=fn=>{c.strokeStyle='#c4c5bf';c.lineWidth=2;c.beginPath();fn(c);c.stroke();};
 // Heel tab and tongue in green; the tongue pokes up behind the laces.
 c.fillStyle=SAGE;c.beginPath();c.moveTo(-104,-30);c.quadraticCurveTo(-58,-34,-54,-20);c.lineTo(-54,20);c.quadraticCurveTo(-58,34,-104,30);c.fill();
 c.fillStyle='#dcd6c6';c.beginPath();c.ellipse(-20,0,54,41,0,0,TAU);c.fill();
 both((q,k)=>{q.fillStyle=k;q.beginPath();q.moveTo(26,-31);q.quadraticCurveTo(20,0,26,31);q.lineTo(60,27);q.lineTo(158,15);q.quadraticCurveTo(166,0,158,-15);q.lineTo(60,-27);q.fill();},SAGE,0);
 // A blank tag, stitched on.
 c.strokeStyle='#eef0ea';c.lineWidth=2.6;c.strokeRect(33,-11,16,22);
 // Where the laces do up: two white panels, with holes in.
 for(const s of [-1,1]){both((q,k)=>{q.fillStyle=k;q.beginPath();q.moveTo(48,s*64);q.lineTo(50,s*29);q.quadraticCurveTo(110,s*24,160,s*14);q.quadraticCurveTo(176,s*22,164,s*44);q.lineTo(120,s*70);q.fill();},WHITE,3);
  stitch(q=>{q.moveTo(54,s*56);q.lineTo(56,s*34);q.quadraticCurveTo(112,s*29,156,s*19);});stitch(q=>{q.moveTo(124,s*60);q.quadraticCurveTo(160,s*46,166,s*28);});for(let i=0;i<4;i++){c.fillStyle='#4d5552';c.beginPath();c.arc(76+i*23,s*(28-i*2.4),2.6,0,TAU);c.fill();}
  seam(q=>{q.moveTo(-40,s*49);q.quadraticCurveTo(10,s*38,44,s*42);});stitch(q=>{q.moveTo(-34,s*54);q.quadraticCurveTo(12,s*43,44,s*47);});seam(q=>{q.moveTo(176,s*70);q.quadraticCurveTo(170,s*46,184,s*36);});}
 seam(q=>{q.moveTo(178,-30);q.quadraticCurveTo(168,0,178,30);});
 for(let i=0;i<3;i++)for(let j=-1;j<2;j++){c.fillStyle='#b9bab4';c.beginPath();c.arc(190+i*11,j*(11-i),1.5,0,TAU);c.fill();}
 laces(c,both);
 return {col:c.getImageData(0,0,TW,TH).data,bump:b.getImageData(0,0,TW,TH).data};
}
let stack=null;
// Everything is worked out once, the first time he puts his foot down.
export function cobble(){
 if(stack)return stack;const {col,bump}=texture(),N=TW*TH,H=new Float32Array(N),edge=new Float32Array(N),sock=new Uint8Array(N);
 for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){
  const x=i+X0+.5,y=j+Y0+.5,n=j*TW+i,w=y>0?along(OUT,x):along(INN,x),v=Math.abs(y);edge[n]=w-v;if(x<-92||x>246||v>=w){H[n]=0;continue;}
  // The upper sits just inside the sole, and rounds over as it climbs.
  const wu=Math.max(1,w-4),u=clamp(v/wu),t=along(TOP,x);let h=u>=1?SHOE.sole:SHOE.sole+(t-SHOE.sole)*Math.pow(1-Math.pow(u,3.1),.42);
  const sx=(x+20)/54,sy=y/41,open=sx*sx+sy*sy;if(open<1&&x<34)h=Math.min(h,92);
  const kx=(x+20)/43,ky=y/33,leg=kx*kx+ky*ky;if(leg<1){h=SHOE.cuff+4;sock[n]=1;}
  // Padding round the ankle.
  else if(open>=1&&open<1.55&&x<36)h+=5*Math.sin((open-1)/.55*PI);
  if(x>22&&x<64&&v<30&&!sock[n])h=Math.max(h,along([[22,146],[40,150],[64,130]],x)-(v/30)**2*9);
  if(!sock[n])h+=bump[n*4]/10*(u<1?1:0);H[n]=h;
 }
 // How far round the edge each bit of rubber is, for the ribs.
 const slices=[],levels=Math.ceil(SHOE.cuff/STEP),img=new ImageData(TW,TH),d=img.data,rub=rgb(RUBBER),rib=rgb(RIB),cream=rgb(CREAM);
 for(let s=0;s<levels;s++){
  const z=s*STEP,top=z+STEP;d.fill(0);
  for(let n=0;n<N;n++){
   const h=H[n];if(h<=z)continue;const i=n%TW,j=(n-i)/TW,x=i+X0,y=j+Y0;let r,g,b,k=1;
   if(z<SHOE.sole){
    // Ribbed at the toe and the heel, smooth along the middle, a line round the top.
    const e=edge[n];[r,g,b]=rub;const a=x>150?Math.atan2(y,(x-150)*.9)*21:x<-46?Math.atan2(y,-(x+46))*13:0;
    if(z>SHOE.sole-7.5){[r,g,b]=cream;k=1.05;}else if(z>SHOE.sole-12)k=.72;else if(a&&z>5&&Math.sin(a*2.4)>.1){[r,g,b]=rib;k=1;}else if(z<5)k=.76;else k=.95;
    if(e<1.6)k*=.9;if(h>z+STEP&&e>6)k*=.93;
   }else{
    r=col[n*4];g=col[n*4+1];b=col[n*4+2];
    if(sock[n]){r=248;g=248;b=250;k=h>top+1.5&&s<levels-2?.93+.06*Math.sin(Math.atan2(y,x+20)*24):.985;}
    // Light comes from above: the steeper it is, the less it gets.
    const gx=(H[n+1]||0)-(H[n-1]||0),gy=(H[n+TW]||0)-(H[n-TW]||0),m=Math.hypot(gx,gy)/2;if(!sock[n])k*=.74+.3/Math.sqrt(1+m*m*.5);if(h>top+1.5&&!sock[n])k*=.955;
    if(z<SHOE.sole+6&&!sock[n])k*=.86+(z-SHOE.sole)*.022;
   }
   const o=n*4;d[o]=Math.min(255,r*k);d[o+1]=Math.min(255,g*k);d[o+2]=Math.min(255,b*k);d[o+3]=clamp((edge[n]+.5)*1.2)*255;
  }
  const q=canvas(TW,TH);q.getContext('2d').putImageData(img,0,0);slices.push({z,q});
 }
 // The print it leaves, and the shadow it throws.
 const print=canvas(TW,TH),p=print.getContext('2d'),mask=new ImageData(TW,TH);for(let n=0;n<N;n++)if(edge[n]>0){mask.data[n*4+3]=clamp(edge[n]*.6)*255;}p.putImageData(mask,0,0);
 return stack={slices,print,leg:limb()};
}
// ---- Sock, shin, knee and shorts -----------------------------------------------------
const LW=160,LH=720,HIGH=1080;
// Half as wide as it is at each height.
const GIRTH=[[SHOE.cuff-10,36],[200,37],[262,43],[300,46],[318,43],[380,49],[460,54],[540,48],[600,45],[650,50],[690,54],[712,53],[716,70],[790,76],[900,84],[HIGH,92]];
const SOCK=306,HEM=714;
function limb(){
 const q=canvas(LW,LH),c=q.getContext('2d'),at=z=>LH-(z-SHOE.cuff+10)/(HIGH-SHOE.cuff+10)*LH,round=(y0,y1,stops)=>{const g=c.createLinearGradient(0,0,LW,0);for(const [t,k] of stops)g.addColorStop(t,k);c.fillStyle=g;c.fillRect(0,y0,LW,y1-y0);};
 round(at(SOCK),LH,[[0,'#c9cbd4'],[.16,'#f1f1f4'],[.4,'#ffffff'],[.7,'#eceaf0'],[.9,'#bfc0cd'],[1,'#a3a5b6']]);
 for(let i=0;i<19;i++){const u=.5+.5*Math.sin((i/18-.5)*PI),x=u*LW;c.fillStyle='#8d90a62e';c.fillRect(x-1.5,at(SOCK)+16,3,LH);c.fillStyle='#ffffff70';c.fillRect(x+1.6,at(SOCK)+16,2,LH);}
 // Turned-over top, one green stripe, and a wrinkle or two at the ankle.
 c.fillStyle='#ffffff66';c.fillRect(0,at(SOCK),LW,7);c.fillStyle='#8d90a640';c.fillRect(0,at(SOCK)+10,LW,2.5);c.globalAlpha=.86;round(at(284),at(272),[[0,'#56655f'],[.4,'#8a9d95'],[.75,'#74877f'],[1,'#4c5a55']]);c.globalAlpha=1;
 for(const [z,b] of [[196,6],[212,-5],[180,5]]){c.strokeStyle='#8d90a650';c.lineWidth=3;c.beginPath();c.moveTo(0,at(z));c.quadraticCurveTo(LW/2,at(z)+b*2.4,LW,at(z)+b*.4);c.stroke();}
 round(at(HEM),at(SOCK),[[0,'#b57a63'],[.14,'#dba489'],[.36,'#f8d0b6'],[.52,'#f5c7ab'],[.78,'#dba38a'],[1,'#a56a54']]);
 const s=c.createLinearGradient(0,at(SOCK),0,at(SOCK)-26);s.addColorStop(0,'#7b3f2f70');s.addColorStop(1,'#7b3f2f00');c.fillStyle=s;c.fillRect(0,at(SOCK)-26,LW,26);
 round(0,at(HEM),[[0,'#1c2a44'],[.2,'#33496f'],[.45,'#4a648f'],[.75,'#33496f'],[1,'#18243c']]);c.fillStyle='#ffffff30';c.fillRect(0,at(HEM)-6,LW,2);c.fillStyle='#0e172a88';c.fillRect(0,at(HEM)-2,LW,3);
 for(let i=0;i<5;i++){c.strokeStyle='#14203755';c.lineWidth=5;c.beginPath();c.moveTo(LW*(.2+i*.16),0);c.quadraticCurveTo(LW*(.1+i*.2),at(HEM)*.5,LW*(.22+i*.14),at(HEM)-8);c.stroke();}
 return {q,at};
}
// One foot. x,y: where his ankle is over the ground; z: how high; a: which way it
// points; pitch: heel up is positive. hip: how far his hip is from his ankle.
export function drawFoot(c,f,view){
 const {slices}=cobble(),ca=Math.cos(f.a),sa=Math.sin(f.a),p=f.pitch||0,cp=Math.cos(p),sp=Math.sin(p),flip=f.side,grow=1+f.z/3400,pivot=p>0?170:-70;
 c.save();c.translate(f.x,f.y);
 for(const {z,q} of slices){
  // Tipped about the ball of the foot, or the heel. Every slice stays flat on its own tilt.
  const lift=f.z+z*cp+pivot*sp,shift=pivot*(1-cp)+z*sp;
  c.save();c.translate(0,-lift*UP);c.transform(ca*cp*grow,(sa*cp+0)*grow+sp*UP,-sa*flip*grow,ca*flip*grow,ca*shift,sa*shift);
  c.drawImage(q,X0,Y0);c.restore();
 }
 c.restore();
}
// Where the top of the shoe has got to, once the foot has tipped.
function cuff(f){const p=f.pitch||0,cp=Math.cos(p),sp=Math.sin(p),pivot=p>0?170:-70,x=-20,z=SHOE.cuff-8,u=x*cp+pivot*(1-cp)+z*sp;return {x:f.x+Math.cos(f.a)*u,y:f.y+Math.sin(f.a)*u,z:f.z+z*cp+pivot*sp-x*sp};}
export function legPath(f,hip){
 const a=cuff(f),up=hip.z-a.z,reach=Math.hypot(hip.x-a.x,hip.y-a.y,up),shin=452,thigh=470,d=Math.min(reach,shin+thigh-2),bend=Math.sqrt(Math.max(0,shin*shin-((shin*shin-thigh*thigh+d*d)/(2*d))**2)),t=(shin*shin-thigh*thigh+d*d)/(2*d)/d;
 // Knees go the way the toes point.
 const k={x:mix(a.x,hip.x,t)+Math.cos(f.a)*bend,y:mix(a.y,hip.y,t)+Math.sin(f.a)*bend,z:mix(a.z,hip.z,t)+bend*.12};return {a,k,h:hip};
}
// The leg is stacked up out of rounds, the way the shoe is, so it can bend as far
// as it likes. Both go on one sheet, which thins out towards the top: he goes on
// for a long way, and nobody down there can see the rest.
const ROUND=96,LEVELS=168;let layer=null;
function rounds(){
 const {leg}=cobble();if(leg.rounds)return leg.rounds;const out=[];
 for(let i=0;i<LEVELS;i++){
  const high=SHOE.cuff+i/(LEVELS-1)*(HIGH-SHOE.cuff),q=canvas(ROUND,ROUND),r=q.getContext('2d');r.beginPath();r.arc(ROUND/2,ROUND/2,ROUND/2-1,0,TAU);r.clip();r.drawImage(leg.q,0,clamp(leg.at(high),0,LH-1),LW,1,0,0,ROUND,ROUND);
  // The underneath of his shorts, and the bit of shade they give.
  if(high>HEM-7&&high<HEM+4){r.fillStyle='#0b142499';r.fillRect(0,0,ROUND,ROUND);}else if(high>HEM-60&&high<HEM){r.fillStyle='rgba(74,30,24,'+.42*(1-(HEM-high)/60)+')';r.fillRect(0,0,ROUND,ROUND);}
  const g=r.createRadialGradient(ROUND*.42,ROUND*.4,ROUND*.2,ROUND/2,ROUND/2,ROUND/2);g.addColorStop(0,'#0000');g.addColorStop(.86,'#0000');g.addColorStop(1,'#1d1a3a12');if(high<430||high>HEM){r.fillStyle=g;r.fillRect(0,0,ROUND,ROUND);}out.push(q);
 }
 return leg.rounds=out;
}
function limbAt(f,hip){const {a,k,h}=legPath(f,hip),pts=[];for(let i=0;i<LEVELS;i++){const t=i/(LEVELS-1),m=t<.49?t/.49:(t-.49)/.51;let p=t<.49?{x:mix(a.x,k.x,m),y:mix(a.y,k.y,m),z:mix(a.z,k.z,m)}:{x:mix(k.x,h.x,m),y:mix(k.y,h.y,m),z:mix(k.z,h.z,m)};const s=.13,o=(t-.49)/s;if(Math.abs(o)<1){const g=(1-Math.abs(o))**2*.25*s,u={x:(h.x-k.x)/.51-(k.x-a.x)/.49,y:(h.y-k.y)/.51-(k.y-a.y)/.49,z:(h.z-k.z)/.51-(k.z-a.z)/.49};p={x:p.x+u.x*g,y:p.y+u.y*g,z:p.z+u.z*g};}
  const high=SHOE.cuff+t*(HIGH-SHOE.cuff),calf=8*Math.exp(-(((high-440)/90)**2));pts.push({x:p.x-Math.cos(f.a)*calf,y:p.y-Math.sin(f.a)*calf-p.z*UP,w:along(GIRTH,high)*(1+p.z/3400),high,z:p.z});}return pts;}
export function drawLegs(c,feet,hips,body,{fade=[700,1000]}={}){
 const discs=rounds(),limbs=feet.map((f,i)=>({f,pts:limbAt(f,hips[i])})),m=c.getTransform(),K=Math.hypot(m.a,m.b);let l=1e9,r=-1e9,t=1e9,b=-1e9;
 for(const {pts} of limbs)for(const p of pts){l=Math.min(l,p.x-p.w-4);r=Math.max(r,p.x+p.w+4);t=Math.min(t,p.y-p.w-4);b=Math.max(b,p.y+p.w+4);}
 t=Math.max(t,body.y-1130*UP);const W=Math.ceil((r-l)*K),D=Math.ceil((b-t)*K);if(W<2||D<2)return;layer??=canvas(8,8);if(layer.width<W||layer.height<D){layer.width=Math.max(layer.width,W+60);layer.height=Math.max(layer.height,D+60);}
 const q=layer.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,W+2,D+2);q.setTransform(K,0,0,K,-l*K,-t*K);
 for(const {f,pts} of limbs)for(const [i,p] of pts.entries()){
  q.drawImage(discs[i],p.x-p.w,p.y-p.w,p.w*2,p.w*2);
  // A knee, on the side his toes are.
  if(p.high>560&&p.high<652){const u=(p.high-606)/46,k=Math.sqrt(1-u*u),o=p.w*(.5+.08*k);q.fillStyle=u>.35?'#ffd9c2':u<-.55?'#d99a7f':'#f9c9ae';q.globalAlpha=.5;q.beginPath();q.arc(p.x+Math.cos(f.a)*o,p.y+Math.sin(f.a)*o,p.w*.5*k,0,TAU);q.fill();q.globalAlpha=1;}
 }
 q.setTransform(1,0,0,1,0,0);const g=q.createLinearGradient(0,(body.y-fade[0]*UP-t)*K,0,(body.y-fade[1]*UP-t)*K);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');q.globalCompositeOperation='destination-out';q.fillStyle=g;q.fillRect(0,0,W+2,D+2);
 c.drawImage(layer,0,0,W,D,l,t,W/K,D/K);
}
// The outline of a sole, in the dark. `size` spreads as he climbs.
const tints=new Map();
function tinted(colour){if(!tints.has(colour)){const q=canvas(TW,TH),t=q.getContext('2d');t.drawImage(cobble().print,0,0);t.globalCompositeOperation='source-in';t.fillStyle=colour;t.fillRect(0,0,TW,TH);tints.set(colour,q);}return tints.get(colour);}
export function drawPrint(c,x,y,a,side,alpha=1,size=1,colour=null){const q=colour?tinted(colour):cobble().print,o=77*(1-size);c.save();c.translate(x+Math.cos(a)*o,y+Math.sin(a)*o);c.rotate(a);c.scale(size,side*size);c.globalAlpha*=alpha;c.drawImage(q,X0,Y0);c.restore();}
export const PRINT={x:X0,y:Y0,w:TW,h:TH};
