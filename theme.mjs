// Original Wardstar theme: 32 bars of Miami chords and a chiptune lead.
export const THEME_BPM=112,THEME_BEATS=128,THEME_SECONDS=THEME_BEATS*60/THEME_BPM;
export function themeScore(){
 const notes=[],chords=[[62,65,69],[58,62,65],[65,69,72],[60,64,67]],bass=[38,34,41,36];
 const hook=[[74,77,79,81,79,77,74,72],[74,77,81,84,81,79,77,74],[77,81,84,86,84,81,79,77],[76,79,81,79,76,74,72,69]];
 const add=(beat,midi,duration,instrument,level)=>notes.push({beat,midi,duration,instrument,level});
 for(let bar=0;bar<32;bar++){
  const ch=bar%4,b=bar*4,full=bar>=4&&bar<28,answer=bar>=12&&bar<20;
  for(const midi of chords[ch])add(b,midi,3.7,'pad',.018);
  for(const [off,pitch] of [[0,bass[ch]],[1.5,bass[ch]],[2,bass[ch]+12],[3,bass[ch]]])add(b+off,pitch,.65,'bass',.075);
  for(let i=0;i<8;i++){add(b+i*.5,chords[ch][i%3]+12,.21,'arp',.013);if(bar>=2)add(b+i*.5,0,.09,'hat',i%2?.014:.009);}
  for(const off of [0,2])add(b+off,0,.25,'kick',.15);
  if(bar>=2)for(const off of [1,3])add(b+off,0,.19,'snare',.04);
  if(full){const melody=hook[ch];for(let i=0;i<melody.length;i++){const off=[0,.5,1.25,1.75,2.25,2.75,3.25,3.5][i];if(answer&&i===1)continue;add(b+off,melody[answer?7-i:i]+(bar>=20?12:0),i===7?.43:.31,'lead',bar>=20?.043:.05);}}
  if(bar===31)for(const midi of [74,77,81])add(b+3,midi,.85,'lead',.022);
 }
 return notes.sort((a,b)=>a.beat-b.beat);
}
export const THEME_SCORE=themeScore();
const hz=midi=>440*Math.pow(2,(midi-69)/12);
export class ThemePlayer {
 constructor(ctx,destination){
  this.ctx=ctx;this.bus=ctx.createGain();this.bus.gain.value=0;this.bus.connect(destination);this.started=false;this.cursor=0;this.loop=0;this.scheduled=0;this.activeVoices=0;this.discoUntil=0;
  this.noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const data=this.noise.getChannelData(0);let seed=913;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/4294967296*2-1;}
 }
 start(sting=true){if(this.started)return;this.started=true;this.startTime=this.ctx.currentTime+(sting?.7:.08);if(sting){this.bus.gain.setValueAtTime(.65,this.ctx.currentTime);for(const [i,n] of [57,64,69,76].entries())this.voice({midi:n,duration:.5,instrument:'lead',level:.07},this.ctx.currentTime+.02+i*.12);}}
 disco(){this.discoUntil=this.ctx.currentTime+12;}
 voice(note,time){
  const ctx=this.ctx,t=Math.max(ctx.currentTime+.001,time),seconds=Math.max(.035,note.duration*60/THEME_BPM),gain=ctx.createGain();let src,filter=null;
  if(note.instrument==='hat'||note.instrument==='snare'){
   src=ctx.createBufferSource();src.buffer=this.noise;filter=ctx.createBiquadFilter();filter.type='highpass';filter.frequency.value=note.instrument==='hat'?6500:1250;src.connect(filter);filter.connect(gain);
  }else{
   src=ctx.createOscillator();src.type=note.instrument==='lead'||note.instrument==='arp'?'square':note.instrument==='pad'?'triangle':'sine';src.frequency.setValueAtTime(note.instrument==='kick'?125:hz(note.midi),t);
   if(note.instrument==='kick')src.frequency.exponentialRampToValueAtTime(43,t+.15);
   if(note.instrument==='lead'||note.instrument==='arp'){filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=note.instrument==='lead'?2450:1700;src.connect(filter);filter.connect(gain);}else src.connect(gain);
  }
  if(this.calm&&src.type)src.type='triangle';
  const attack=note.instrument==='pad'?.16:.006,release=note.instrument==='pad'?.25:.045,level=note.level*(this.calm?(note.instrument==='bass'?.4:.7):1);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+Math.min(attack,seconds*.3));gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level*(note.instrument==='pad'?.65:.25)),t+seconds);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds+release);gain.connect(this.bus);
  src.start(t);src.stop(t+seconds+release+.02);this.activeVoices++;this.scheduled++;src.onended=()=>{src.disconnect();filter?.disconnect();gain.disconnect();this.activeVoices--;};
 }
 update(level=0,mode='menu'){
  if(!this.started)return;this.calm=mode==='lakes'||mode==='interior';const now=this.ctx.currentTime,disco=mode!=='silent'&&mode!=='dialog'&&now<this.discoUntil;
  this.bus.gain.setTargetAtTime(disco?Math.max(level,1.1):level,now,.16);
  if(now<this.startTime)return;
  const currentLoop=Math.floor((now-this.startTime)/THEME_SECONDS);
  if(currentLoop>this.loop){this.loop=currentLoop;const beat=((now-this.startTime)%THEME_SECONDS)*THEME_BPM/60;this.cursor=THEME_SCORE.findIndex(n=>n.beat>=beat-.05);if(this.cursor<0){this.cursor=0;this.loop++;}}
  let limit=0;
  while(limit++<256){
   const n=THEME_SCORE[this.cursor],time=this.startTime+this.loop*THEME_SECONDS+n.beat*60/THEME_BPM;
   if(time>now+.2)break;
   if(time>=now-.035&&(level>0||disco)&&!(this.calm&&['kick','snare','hat'].includes(n.instrument))&&!(mode==='drive'&&!disco&&['lead','pad'].includes(n.instrument)))this.voice(n,time);
   this.cursor++;if(this.cursor===THEME_SCORE.length){this.cursor=0;this.loop++;}
  }
 }
}
