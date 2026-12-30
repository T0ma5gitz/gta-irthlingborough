import {completionProgress} from './expansion-view.mjs?v=151';
import {actTwoProgress} from './act-two.mjs?v=151';
import {DAD_HISTORY} from './the-sting.mjs?v=151';
import {messageState} from './phone-message.mjs?v=107';
export const COMPLETION_TURNS=[['100% completion?? Wow. Well done son! I’m very proud of you.','Thanks Dad, love you'],['Love you too. Hope you had fun. 👍🏻',null]];
// The second time round there is some dispute about the arithmetic.
export const COMPLETION_TWO=[['Wow, 100% completion, again, well done son!','So, that’s 200% completion, nice!'],['Well, technically it’s still 100%','But, I already did 100% of Act 1, now 100% of Act 2, so that’s 200%...'],['Yea but... ok fine, 200%. Well done son. I’m proud of you.','Thanks Dad, love you'],['Love you too',null]];

export const celebrationData=g=>g.adventure.data.completionCelebration,celebrationTwo=g=>g.adventure.data.completionCelebrationTwo;
const whole=p=>p.done===p.total,ringing=s=>['pending','phone'].includes(s?.phase),ONE=()=>[...DAD_HISTORY.map(p=>({...p})),{sender:'Dad',text:'Hi son, I’m almost home. Everything ok?'},{sender:'Charlie',text:'YES, EVERYTHING IS FINE!'}];
const actOneWhole=g=>{const p=completionProgress(g);return p.ready&&whole(p);};
// Which of the two Dad is on about, if either.
function current(g){return ringing(celebrationData(g))?{s:celebrationData(g),turns:COMPLETION_TURNS,act:1}:ringing(celebrationTwo(g))?{s:celebrationTwo(g),turns:COMPLETION_TWO,act:2}:null;}
export function queueCompletion(g,safe){
 const s=celebrationData(g),two=celebrationTwo(g);if(!safe||!g.free||!g.story.sting.complete)return false;
 if(s.phase==='idle'){if(!actOneWhole(g))return false;s.phase='pending';s.history=ONE();}
 // Act 2, and nothing at all left of either of them.
 else{
  const t=g.story.two;if(two.phase!=='idle'||ringing(s)||!t?.done||t.quest||t.phase!=='free'||g.phone.photoTour!=='done'||g.time-(g.countedAt??-9)<.5)return false;
  g.countedAt=g.time;if(!whole(actTwoProgress(g))||!actOneWhole(g))return false;
  two.phase='pending';two.history=s.history?.length?s.history.map(p=>({...p})):[...ONE(),...COMPLETION_TURNS.flatMap(([a,b])=>[{sender:'Dad',text:a},...(b?[{sender:'Charlie',text:b}]:[])])];
 }
 g.emit('phoneAlert',{ring:true});g.emit('save');return true;
}
export const completionAlerting=g=>!!current(g)&&actOneWhole(g);
export function completionNotification(g,camera,w,h,visible){return visible&&completionAlerting(g)?{x:(g.actor.x-camera.x)*camera.zoom+w/2+48,y:(g.actor.y-camera.y)*camera.zoom+h/2-8}:null;}
export class CompletionPhone {
 constructor(phone,save){this.phone=phone;this.save=save;}
 open(g){if(!completionAlerting(g))return false;current(g).s.phase='phone';this.show(g);this.save();return true;}
 show(g){const {s,turns}=current(g),[text,reply]=turns[s.turn];s.message=messageState(s.message,reply||'');this.phone.show({id:'completion-dad',sender:'Dad',text,reply:reply||'',incomingOnly:reply===null,keepKeyboard:true,history:s.history||DAD_HISTORY},s.message);this.mask(g);}
 // The last word is his, so there is nothing to type back.
 mask(g){const {s,turns}=current(g);if(turns[s.turn][1]!==null)return;const el=this.phone.element;if(s.message.stage==='ready'){s.message.stage='sent';this.phone.render('ready');this.save();}this.phone.keyboard.disabled=true;this.phone.sendButton.disabled=true;el.querySelector('#phoneOutgoing').hidden=true;el.querySelector('#phoneDelivered').hidden=true;el.querySelector('#phoneHint').textContent=s.message.stage==='sent'?'Put the phone away when you’re ready':'Message arriving…';}
 step(g){const now=current(g);if(this.phone.id!=='completion-dad'||now?.s.phase!=='phone')return;const {s,turns}=now,[text,reply]=turns[s.turn];this.mask(g);if(reply!==null&&s.message.stage==='sent'){s.history.push({sender:'Dad',text},{sender:'Charlie',text:reply});s.turn++;s.message=null;this.show(g);this.save();}}
 // Says which act it was, so that the right thing can come after the fireworks.
 dismiss(g){const now=current(g);if(!now)return 0;const {s,turns,act}=now;if(s.phase!=='phone'||s.turn!==turns.length-1||s.message?.stage!=='sent')return 0;s.history.push({sender:'Dad',text:turns[s.turn][0]});s.message=null;s.phase='complete';g.emit('save');return act;}
}
const COLORS=['#ffd17d','#f59cb8','#8fe9d6','#aebaff','#f5e9be'];
export class CompletionFireworks {
 constructor(audio,random=Math.random){this.audio=audio;this.random=random;this.nodes=new Set();this.active=false;}
 start(now=performance.now()){this.stop();this.active=true;this.started=now;this.last=0;const r=this.random;this.rockets=Array.from({length:9},(_,i)=>{const launch=.06+i*.36+r()*.12,ascent=.52+r()*.19;return {launch,ascent,burst:launch+ascent,x:.12+r()*.76,y:.15+r()*.4,color:COLORS[i%COLORS.length],radius:38+r()*48,phase:r()*Math.PI*2,launched:false,exploded:false};});}
 get elapsed(){return this.last;}
 tone(f,endF,duration,volume,type='sine'){const a=this.audio;if(!a.ctx||a.ctx.state!=='running')return;const o=a.ctx.createOscillator(),v=a.ctx.createGain(),t=a.ctx.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(endF,t+duration);v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(volume,t+.015);v.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(v);v.connect(a.sfx);this.track(o,v,t+duration);}
 noise(duration,volume,crackle=false){const a=this.audio;if(!a.ctx||a.ctx.state!=='running')return;const rate=a.ctx.sampleRate,buffer=a.ctx.createBuffer(1,Math.ceil(rate*duration),rate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(this.random()*2-1)*(crackle?(i%Math.floor(rate*.033)<rate*.002?1:.025):1);const o=a.ctx.createBufferSource(),v=a.ctx.createGain(),filter=a.ctx.createBiquadFilter(),t=a.ctx.currentTime;o.buffer=buffer;filter.type='lowpass';filter.frequency.value=crackle?2800:700;o.connect(filter);filter.connect(v);v.connect(a.sfx);v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.001,t+duration);this.track(o,v,t+duration,filter);}
 track(o,v,end,filter){this.nodes.add(o);o.onended=()=>{this.nodes.delete(o);o.disconnect();v.disconnect();filter?.disconnect();};o.start();o.stop(end);}
 step(now=performance.now()){if(!this.active)return false;this.last=Math.min(5,Math.max(0,(now-this.started)/1000));if(this.last>=5){this.stop();return true;}for(const p of this.rockets){if(!p.launched&&this.last>=p.launch){p.launched=true;if(this.last<p.burst){this.noise(.13,.08);this.tone(650,2100,p.ascent,.045);}}if(!p.exploded&&this.last>=p.burst){p.exploded=true;if(this.last<p.burst+.15){this.noise(.34,.18);this.noise(.75,.065,true);this.tone(105,38,.28,.11,'triangle');}}}return false;}
 draw(c,w,h){if(!this.active)return;const t=this.last;c.save();c.globalCompositeOperation='lighter';for(const p of this.rockets){const x=p.x*w,y=p.y*h,age=t-p.burst;if(t<p.launch)continue;if(age<0){const u=(t-p.launch)/p.ascent,yy=h*.91+(y-h*.91)*u;c.strokeStyle=p.color;c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.moveTo(x,yy+35);c.lineTo(x,yy);c.stroke();c.fillStyle='#fff1ce';c.beginPath();c.arc(x,yy,2.4,0,Math.PI*2);c.fill();continue;}const life=Math.min(1.15,5-p.burst),u=age/life;if(u>=1)continue;c.globalAlpha=(1-u)**1.4;c.fillStyle=p.color;for(let i=0;i<42;i++){const a=i/42*Math.PI*2+p.phase,speed=p.radius*(.65+(i%5)*.09),d=speed*(1-Math.exp(-age*2.7)),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d+age*age*25;c.globalAlpha=(1-u)**1.4*(.7+.3*Math.sin(i*13+age*24)**2);c.beginPath();c.arc(px,py,(i%4===0?2.4:1.5)*(1-u*.5),0,Math.PI*2);c.fill();c.globalAlpha*=.35;c.fillRect(px-.6,py-8*age,1.2,Math.max(1,8*age));}if(age<.12){c.globalAlpha=(1-age/.12)*.55;c.beginPath();c.arc(x,y,12+age*95,0,Math.PI*2);c.fill();}}c.restore();}
 stop(){for(const n of this.nodes){try{n.stop();}catch{}n.disconnect();}this.nodes.clear();this.active=false;this.rockets=[];}
}
