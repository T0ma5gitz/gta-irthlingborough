// How it went, who it went to, and whether he would like to do it again.
import {book,enter,makesIt,isTop,isBest,topOf,bestIn,show,PLACES,CARS} from './pod-scores.mjs?v=151';
import {EVENT,TITLES} from './pod-replay-script.mjs?v=151';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export class PodBoardScene{
 constructor(l,kind,g){
  this.l=l;this.g=g;this.t=0;this.at=0;this.place=-1;this.tab='top';this.out=0;const q=this.q=g.story.two.quest,r=this.r=q.result||{event:q.event,car:q.as||q.car,lost:true};this.event=r.event;this.name=[...book().last];
  this.scored=!r.lost&&r.value>0;this.first=this.scored&&isTop(this.event,r.value);this.best=this.scored&&isBest(this.event,r.value,r.car);this.naming=this.scored&&makesIt(this.event,r.value,r.car);this.black=this.event==='drag';if(this.black)l.fade(1);
  const p=this.p=document.createElement('div');p.className='pod-card pod-board';p.setAttribute('role','dialog');p.setAttribute('aria-label',EVENT[this.event].name+' result');l.root.append(p);this.paint();requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('up')));
  l.sound.play(this.first?'eventWon':r.lost?'multLost':'cardGo');
 }
 get headline(){const r=this.r;if(r.lost)return r.event==='derby'?'OUT OF IT':'NO SCORE';if(!this.scored)return r.event==='drift'?'0 POINTS':'NO TIME';return show(this.event,r.value)+(this.event==='drift'?' points':'');}
 get verdict(){
  const r=this.r,car=TITLES[r.car],top=topOf(this.event);
  if(r.lost)return r.event==='derby'?(r.left===1?'One car':r.left+' cars')+' still moving.':'Better luck next time.';
  if(!this.scored)return r.event==='drift'?'You have to bank it for it to count.':'You have to get to the other end.';
  if(this.first)return 'New '+(this.event==='drift'?'high score':'fastest time')+'!';
  if(this.best)return 'Best yet in '+car.replace(/^The /,'the ')+'!';
  if(this.event==='drag'&&r.rival)return r.won?'You beat '+r.rival.replace(/^The /,'the ').replace('the Podfather','The Podfather')+'.':r.rival+' got there first.';
  return this.naming?'You’re on the board.':top?'The one to beat is '+show(this.event,top.v)+'.':'';
 }
 rows(){
  const e=this.event,b=book()[e],best=this.tab==='cars'?CARS.map(id=>b.cars[id]).filter(Boolean).sort((x,y)=>e==='drift'?y.v-x.v:x.v-y.v):b.top,n=this.tab==='cars'?Math.max(PLACES,best.length):PLACES;let mine=-1;
  if(this.done)mine=this.tab==='cars'?best.findIndex(r=>r.car===this.r.car&&r.v===this.kept):this.place;
  return Array.from({length:n},(_,i)=>{const r=best[i];return '<tr'+(i===mine?' class="mine"':r?'':' class="none"')+'><td>'+(i+1)+'</td><td>'+(r?r.n:'– – –')+'</td><td>'+(r?esc(TITLES[r.car]):'')+'</td><td>'+(r?show(e,r.v):'–')+'</td></tr>';}).join('');
 }
 paint(){
  const p=this.p,r=this.r;p.classList.toggle('naming',!!this.naming);
  p.innerHTML='<header><small>SANTA POD · '+EVENT[this.event].name.toUpperCase()+'</small><b>'+esc(TITLES[r.car]).toUpperCase()+'</b></header><h2>'+this.headline+'</h2><p class="pod-win">'+this.verdict+'</p><div class="pod-two"><div class="pod-names"'+(this.naming?'':' hidden')+'><span>Put your name on it</span><div class="pod-letters">'+[0,1,2].map(i=>'<div data-i="'+i+'"><button type="button" data-turn="-1" aria-label="Letter '+(i+1)+' back">▲</button><b></b><button type="button" data-turn="1" aria-label="Letter '+(i+1)+' on">▼</button></div>').join('')+'<button type="button" class="pod-ok">OK</button></div></div><div class="pod-table"><nav><button type="button" data-tab="top">BEST '+PLACES+'</button><button type="button" data-tab="cars">BY VEHICLE</button></nav><div class="pod-rows"><table><tbody>'+this.rows()+'</tbody></table></div></div></div><footer'+(this.naming?' hidden':'')+'><button type="button" data-go="again">GO AGAIN</button><button type="button" data-go="swap">CHANGE VEHICLE</button><button type="button" data-go="leave">LEAVE</button></footer>';
  p.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');this.l.audio.init();if(!b){const i=e.target.closest('[data-i]');if(i&&this.naming){this.at=+i.dataset.i;this.letters();}return;}if(b.dataset.turn)this.turn(+b.parentNode.dataset.i,+b.dataset.turn);else if(b.classList.contains('pod-ok'))this.ok();else if(b.dataset.tab){this.tab=b.dataset.tab;this.table();}else if(b.dataset.go)this.go(b.dataset.go);};
  this.letters();this.tabs();
 }
 letters(){this.p.querySelectorAll('[data-i]').forEach((d,i)=>{d.querySelector('b').textContent=this.name[i];d.classList.toggle('on',i===this.at);});}
 tabs(){for(const b of this.p.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===this.tab));}
 table(){this.p.querySelector('tbody').innerHTML=this.rows();this.tabs();this.p.querySelector('.mine')?.scrollIntoView?.({block:'nearest'});}
 turn(i,d){this.at=i;this.name[i]=String.fromCharCode(65+(this.name[i].charCodeAt(0)-65+d+26)%26);this.l.sound.play('countIn',{level:.35,rate:1.5});this.letters();}
 ok(){
  if(!this.naming||this.t<.35)return;this.place=enter(this.event,this.name.join(''),this.r.value,this.r.car);this.kept=bestIn(this.event,this.r.car)?.v;this.naming=false;this.done=true;if(this.place<0)this.tab='cars';this.l.sound.play('banked');
  this.p.classList.remove('naming');this.p.querySelector('.pod-names').hidden=true;this.p.querySelector('footer').hidden=false;this.table();this.p.querySelector('[data-go=again]').focus({preventScroll:true});
 }
 go(to){if(this.out||this.naming||this.t<.35)return;this.q.next_go=to;this.out=.001;this.l.sound.play('cardGo');this.p.classList.remove('up');}
 step(dt){this.t+=dt;this.g.east.pod.breathe(dt);if(this.black)this.l.fade(1-clamp(this.t/.45));if(this.out&&(this.out+=dt)>.22)this.l.finish();}
 key(e,down){
  if(!down)return this.naming;const c=e.code;
  if(this.naming){this.l.audio.init();if(/^Key[A-Z]$/.test(c)){this.name[this.at]=c[3];this.at=Math.min(2,this.at+1);this.letters();}else if(c==='ArrowUp')this.turn(this.at,-1);else if(c==='ArrowDown')this.turn(this.at,1);else if(c==='ArrowLeft'||c==='Backspace'){this.at=Math.max(0,this.at-1);this.letters();}else if(c==='ArrowRight'||c==='Tab'){this.at=Math.min(2,this.at+1);this.letters();}else if((c==='Enter'||c==='Space')&&!e.repeat)this.ok();return true;}
  if(c==='Escape'){this.go('leave');return true;}
  if(['ArrowLeft','ArrowRight'].includes(c)){const l=[...this.p.querySelectorAll('footer button')],i=l.indexOf(document.activeElement);l[(i+(c==='ArrowRight'?1:l.length-1)+l.length)%l.length].focus();return true;}
  return false;
 }
 leave(){this.p.remove();}
 draw(c,w,h){c.fillStyle='rgba(10,10,22,.5)';c.fillRect(0,0,w,h);}
}
