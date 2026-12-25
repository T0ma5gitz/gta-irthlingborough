function snakeRecord(score){
 try{
  const key='ward-irth-snake-v1',best=Number(localStorage.getItem(key))||0;
  if(score>best){localStorage.setItem(key,String(score));return score;}
  return best;
 }catch{return score||0;}
}

const cols=24,rows=15,cells=cols*rows;
const offsets=[1,cols,-1,-cols],directions=['Right','Down','Left','Up'];
const keys={arrowright:0,d:0,arrowdown:1,s:1,arrowleft:2,a:2,arrowup:3,w:3};
export class SnakeRound{
 constructor(){
  const head=7*cols+6;
  this.body=[head,head-1,head-2,head-3];
  this.direction=0;this.turns=[];this.score=0;this.best=snakeRecord();
  this.delay=.82;this.over=false;this.record=false;this.food=this.place();
 }
 place(){
  // Choose the nth free cell, even when only one square remains.
  const used=new Set(this.body);
  let n=Math.floor(Math.random()*(cells-used.size));
  for(let i=0;i<cells;i++)if(!used.has(i)&&n--===0)return i;
  return null;
 }
 turn(dir){
  const last=this.turns.at(-1)??this.direction;
  if(this.over||this.turns.length>=2||dir%2===last%2)return;
  this.turns.push(dir);
 }
 move(){
  if(this.over)return;
  this.direction=this.turns.shift()??this.direction;
  const head=this.body[0],next=head+offsets[this.direction],eat=next===this.food;
  const wall=next<0||next>=cells||Math.abs(next%cols-head%cols)>1;
  const index=this.body.indexOf(next);
  if(wall||index>=0&&(eat||index<this.body.length-1)){this.over=true;return;}
  if(!eat)this.body.pop();
  this.body.unshift(next);
  if(eat){
   this.score+=10;
   if(this.score>this.best){this.best=snakeRecord(this.score);this.record=this.best===this.score;}
   this.food=this.place();this.over=this.food===null;
  }
 }
 step(dt){
  if(this.over||dt>.5)return false;
  this.delay-=dt;
  if(this.delay>0)return false;
  while(this.delay<=0&&!this.over){
   this.move();
   this.delay+=.09+.155*Math.exp(-this.score/220);
  }
  return true;
 }
}

// Five-column LCD glyphs. Draw on the same pixel grid as the board.
const font={
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',
 4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',
 8:'0e11110e11110e',9:'0e11110f01010e',A:'0e11111f111111',B:'1e11111e11111e',
 C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',R:'1e11111e141211',
 S:'0f10100e01011e',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11'
};
const ink='#233424',lime='#bcd487';
function label(c,str,x,y,s=2){
 for(const char of str){
  const glyph=font[char];
  if(glyph)for(let row=0;row<7;row++){
   const bits=parseInt(glyph.slice(row*2,row*2+2),16);
   for(let col=0;col<5;col++)if(bits&(16>>col))c.fillRect(x+col*s,y+row*s,s,s);
  }
  x+=6*s;
 }
}
const digits=n=>String(n).padStart(4,'0');
function paint(c,r){
 c.fillStyle=lime;c.fillRect(0,0,256,192);
 c.fillStyle=ink;
 label(c,'HI '+digits(r.best),8,7);label(c,'SCORE '+digits(r.score),118,7);
 c.fillRect(5,27,246,156);c.fillStyle=lime;c.fillRect(7,29,242,152);
 c.fillStyle='#263a2217';
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)c.fillRect(9+x*10,31+y*10,8,8);
 if(r.food!==null){
  const x=8+r.food%cols*10,y=30+Math.floor(r.food/cols)*10;
  c.fillStyle=ink;c.fillRect(x+1,y+3,8,5);c.fillRect(x+2,y+2,6,7);
  c.fillRect(x+5,y,3,2);c.fillStyle=lime;c.fillRect(x+3,y+3,2,2);
 }
 r.body.forEach((cell,i)=>{
  const x=8+cell%cols*10,y=30+Math.floor(cell/cols)*10;
  c.fillStyle=ink;
  if(!i){
   c.save();c.translate(x+5,y+5);c.rotate(r.direction*Math.PI/2);
   c.fillRect(-5,-4,10,8);c.fillRect(-4,-5,7,10);
   c.fillStyle=lime;c.fillRect(1,-3,2,2);c.fillRect(1,1,2,2);c.restore();
  }else{
   const end=i===r.body.length-1;
   c.fillRect(x+1,y+1,8,8);c.fillStyle=lime;c.fillRect(x+2,y+2,end?4:2,2);
  }
 });
 if(r.over){
  const title=r.food===null?'BOARD FULL':'GAME OVER';
  c.fillStyle=ink;c.fillRect(21,65,214,80);c.fillStyle=lime;c.fillRect(23,67,210,76);
  c.fillStyle=ink;c.fillRect(25,69,206,72);c.fillStyle=lime;
  label(c,title,130-title.length*9,79,3);
  const status=r.record?'NEW HIGH SCORE':'SCORE '+digits(r.score);
  label(c,status,129-status.length*6,113);
 }
}

export class SnakeApp{
 constructor(host,sound){
  this.sound=sound;this.voices=new Map();
  host.innerHTML='<div class="snake-shell"><div class="snake-glass"><canvas width="256" height="192" role="img"></canvas></div>'+
   '<div class="snake-pad">'+directions.map((name,i)=>'<button type="button" data-dir="'+i+'" aria-label="'+name+'"><i></i></button>').join('')+
   '<span aria-hidden="true"></span><button type="button" class="snake-retry" hidden>PLAY AGAIN</button></div></div>';
  this.ctx=host.querySelector('canvas').getContext('2d');
  this.pad=host.querySelector('.snake-pad');
  this.retry=this.pad.querySelector('.snake-retry');
  this.retry.onclick=()=>this.restart();
  this.pad.onpointerdown=e=>{
   const b=e.target.closest('[data-dir]');
   if(!b||e.button!==0||e.pointerType==='touch')return;
   e.preventDefault();e.stopPropagation();this.press(Number(b.dataset.dir));
  };
  this.pad.onclick=e=>{
   const b=e.target.closest('[data-dir]');
   if(b&&e.detail===0)this.press(Number(b.dataset.dir));
  };
  this.restart();
 }
 play(name){
  this.voices.get(name)?.stop();
  this.voices.set(name,this.sound(name));
 }
 restart(){
  this.stopSounds();this.round=new SnakeRound();this.render();
 }
 press(dir){
  if(this.round.over)return;
  this.round.turn(dir);this.play('keyTap');
  const key=this.pad.children[dir];
  key.animate?.([{transform:'translateY(4px)'},{transform:'translateY(0)'}],{duration:125,easing:'ease-out'});
 }
 key(e){
  const dir=keys[e.key.toLowerCase()];
  if(dir===undefined)return false;
  e.preventDefault();if(!e.repeat)this.press(dir);return true;
 }
 step(dt){
  const r=this.round,score=r.score;
  if(!r.step(dt))return;
  if(r.over)this.play('snakeEnd');
  else if(score!==r.score)this.play('snakeEat');
  this.render();
 }
 render(){
  const r=this.round;paint(this.ctx,r);
  this.ctx.canvas.setAttribute('aria-label','Snake. Score '+r.score+'. High score '+r.best+(r.over?'. Game over.':''));
  this.pad.classList.toggle('finished',r.over);this.retry.hidden=!r.over;
 }
 stopSounds(){for(const voice of this.voices.values())voice?.stop();this.voices.clear();}
 destroy(){
  this.stopSounds();this.pad.onpointerdown=this.pad.onclick=this.retry.onclick=null;
 }
}
