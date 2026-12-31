// What he needs to know while he is sideways, and while he is being hit.
import {DRIFT_TARGET,LAPS,GATES,TRACK} from './charlie-plan.mjs?v=148';
let el=null,shown='',was='';
const n=v=>Math.floor(v).toLocaleString('en-GB');
export function paintPodHud(root,g,playing){
 const q=g?.story?.two?.quest,kind=playing&&(q?.id==='charlie'||q?.id==='podplay')&&!g.destroyed&&!g.incident&&(q.phase==='drift'||q.phase==='derby'||q.phase==='drifthim'&&q.show)&&q.fade<.9?q.phase:'';
 if(!el){if(!kind)return;el=document.createElement('div');el.id='podHud';root.append(el);}
 if(kind!==shown){shown=kind;was='';el.hidden=!kind;el.dataset.kind=kind==='drifthim'?'drift':kind;el.classList.toggle('show',kind==='drifthim');el.innerHTML=kind==='drift'||kind==='drifthim'?'<span class="pod-lap"></span><strong></strong><div class="pod-bar"><u></u><i></i></div><div class="pod-risk"><b></b><span></span><small></small><s><i></i></s></div><em></em>':kind==='derby'?'<span class="pod-lap"></span><div class="pod-engine"><small>YOUR ENGINE</small><div class="pod-bar"><i></i></div></div><em></em>':'';}
 if(!kind)return;const $=s=>el.querySelector(s),set=(s,t)=>{const e=$(s);if(e.textContent!==t)e.textContent=t;};
 if(kind==='drift'||kind==='drifthim'){
  const him=kind==='drifthim',d=him?q.show:q.drift;if(!d)return;const goal=q.goal??DRIFT_TARGET,bar=goal||5000;const f=q.flash,age=f?q.clock-f.at:9,risk=Math.floor(d.pending),near=d.pending>0&&d.off>TRACK*.68;
  set('.pod-lap',(him?'THE PODFATHER · ':'')+'LAP '+Math.min(LAPS,d.lap)+'/'+LAPS+(q.timeLeft!=null?' · '+Math.ceil(q.timeLeft)+'s':''));set('strong',him?n(d.score):n(d.score)+(goal?' / '+n(goal):''));$('.pod-bar i').style.width=Math.min(100,d.score/bar*100)+'%';$('.pod-bar u').style.width=Math.min(100,(d.score+d.pending)/bar*100)+'%';
  el.classList.toggle('hot',d.hot);el.classList.toggle('done',!him&&goal>0&&d.score>goal);el.classList.toggle('wide',near);
  // What is on the table, and how long he has to decide.
  const r=$('.pod-risk'),say=age<1.15?f.kind:risk>0?'risk':'';if(r.dataset.say!==say)r.dataset.say=say;set('.pod-risk b',say==='risk'?n(risk):say?f.text:'');set('.pod-risk span',say==='risk'?'×'+d.mult:'');set('.pod-risk small',say!=='risk'?'':near?'STAY ON THE TRACK':d.hot?'NOT BANKED YET':'BANKING…');$('.pod-risk i').style.width=say==='risk'?(d.hot?100:d.deciding*100)+'%':'0%';
  set('em',him?'':q.go>0?String(Math.ceil(q.go)):q.state.elapsed<4?'GO!':'');
 }else{
  const d=q.derby;if(!d)return;const hp=Math.max(0,d.van.hp);set('.pod-lap',d.left+(d.left===1?' CAR LEFT':' CARS LEFT')+(q.oddJob?' · '+d.time.toFixed(1)+'s':''));$('.pod-bar i').style.width=hp+'%';el.classList.toggle('low',hp<35);set('em',d.wait>0?String(Math.min(3,Math.ceil(d.wait/.8))):d.time<1?'GO!':d.over==='won'?'LAST ONE MOVING':'');
 }
 void GATES;void was;
}
// ---- The van's one tune, for as long as the van can manage it -----------------------
// Pop Goes the Weasel, in quavers: semitones above the key, then how long.
export const TUNE=[[0,2],[0,1],[2,2],[2,1],[4,1],[7,1],[4,1],[0,2],[-5,1],[0,2],[0,1],[2,2],[2,1],[4,3],[0,2],[-5,1],[0,2],[0,1],[2,2],[2,1],[4,1],[7,1],[4,1],[0,3],[9,3],[2,2],[5,1],[4,3],[0,3],[null,3]];
export class VanChimes{
 constructor(sound){this.sound=sound;this.i=0;this.left=.4;}
 step(dt,q,on){
  // Only the ice cream van in the derby plays it: other missions have vans of their own.
  if(!on||q?.id!=='charlie'||!q.van||q.phase==='brief'){this.i=0;this.left=.5;return;}
  const dead=q.phase==='beaten',k=dead?1:q.derby?.damage??0;if(dead&&q.state.elapsed>3.4)return;
  if((this.left-=dt)>0)return;const [s,len]=TUNE[this.i];this.i=(this.i+1)%TUNE.length;const tired=k**1.4;this.left+=len*(.165+tired*.2+(dead?q.state.elapsed*.07:0))*(1+(Math.random()-.5)*tired*.7);if(this.left<0)this.left=.05;
  if(s==null)return;const off=-tired*3.2-(dead?q.state.elapsed*1.6:0)+(Math.random()-.5)*tired*2.6;this.sound.play('chime',{rate:2**((s+off)/12),level:.8});
 }
}
