// Lettering for Act 2, in the two hands of the game's own logo: the white
// blocks, and the pink brush script underneath.
const A='M0,144V12Q0,0 12,0H93Q105,0 105,12V144H61V108H44V144ZM44,36V74H61V36Z',C='M12,0H93Q105,0 105,12V58H61V36H44V108H61V86H105V132Q105,144 93,144H12Q0,144 0,132V12Q0,0 12,0Z',T='M4,0H101Q105,0 105,4V36H75V144H30V36H0V4Q0,0 4,0Z',TWO='M0,8Q0,0 8,0H97Q105,0 105,8V84Q105,88 101,88H46V108H60V100Q60,96 64,96H105V140Q105,144 101,144H4Q0,144 0,140V64Q0,52 12,52H57V36H45V44H0Z';
const GLYPHS=[[A,0],[C,113],[T,226],[TWO,377]];
export const ACT_W=482,ACT_H=144;
let paths=null,strokes=null;
const block=()=>paths??=GLYPHS.map(([d,x])=>[new Path2D(d),x]);
// "ACT 2", centred on x,y and w wide.
export function actTwo(c,x,y,w,{glow=0,pulse=0}={}){
 const k=w/ACT_W;c.save();c.translate(x-w/2,y-ACT_H*k/2);c.scale(k,k);c.lineJoin='round';
 if(glow){c.shadowColor=pulse>.5?'#77ded8':'#ff6f9f';c.shadowBlur=glow*k*(1.5+pulse);}
 for(const [p,u] of block()){c.save();c.translate(u+7,9);c.fillStyle=c.strokeStyle=u>300?'#1fa8a4':'#ff4f8b';c.lineWidth=16;c.stroke(p);c.fill(p);c.restore();}c.shadowBlur=0;
 for(const [p,u] of block()){c.save();c.translate(u,0);c.strokeStyle='#120b1b';c.lineWidth=13;c.stroke(p);const g=c.createLinearGradient(0,0,0,144);if(u>300){g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#a9f7ef');g.addColorStop(1,'#3fc9c4');}else{g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#fff3f7');g.addColorStop(1,'#ffb3cd');}c.fillStyle=g;c.fill(p,'evenodd');c.restore();}
 c.restore();
}
const SCRIPT=['M96 -146C70 -184 4 -168 -6 -96C-12 -40 18 4 62 -4C96 -12 108 -46 102 -76L52 -74M102 -76L96 26','M126 0L139 -86M133 -46C142 -84 162 -96 182 -82','M252 -68C240 -100 192 -94 188 -44C186 4 234 10 249 -42M256 -88L247 -26C245 -2 258 4 272 -12','M284 0L296 -86M290 -46C302 -92 342 -100 340 -58L334 -20C332 2 346 4 358 -12','M428 -68C416 -100 368 -94 364 -44C362 4 410 10 425 -42M446 -172L424 -26C421 -2 434 4 448 -12','M460 0L472 -86M466 -46C477 -92 512 -100 509 -58L503 0M508 -46C519 -92 554 -100 551 -58L545 -20C543 2 556 4 568 -12','M638 -68C626 -100 578 -94 574 -44C572 4 620 10 635 -42M642 -88L633 -26C631 0 654 6 690 -18','M26 62C200 34 440 18 640 30C694 34 700 62 668 78'];
export const SCRIPT_W=720;
// "Grandma" in the brush script, centred, w wide.
export function grandmaScript(c,x,y,w){
 strokes??=SCRIPT.map(d=>new Path2D(d));const k=w/SCRIPT_W;c.save();c.translate(x,y);c.scale(k,k);c.transform(1,-.045,-.2,1,0,0);c.translate(-340,48);c.lineCap=c.lineJoin='round';
 for(const [color,width] of [['#000',74],['#ff6b95',52],['#ffffff',29]]){c.strokeStyle=color;c.lineWidth=width;for(const p of strokes)c.stroke(p);}c.restore();
}
let logo=null;
export function warmLogo(){if(logo||typeof Image==='undefined')return logo;logo=new Image();logo.src='assets/game-logo.png';return logo;}
// The first two words are the logo itself, so they are exactly the same.
export const BLOCKS={x:340,y:22,w:890,h:474};
export function grandTheft(c,x,y,w){const im=warmLogo();if(!im?.complete||!im.naturalWidth)return false;const k=im.naturalWidth/1536,h=w*BLOCKS.h/BLOCKS.w;c.save();c.globalCompositeOperation='screen';c.drawImage(im,BLOCKS.x*k,BLOCKS.y*k,BLOCKS.w*k,BLOCKS.h*k,x-w/2,y-h/2,w,h);c.restore();return true;}
