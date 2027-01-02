// The tune inside the headset. It is the game's own theme at half the pace on the
// same beat, so bar for bar the two are the same song: whatever bar Dad has reached
// at the piano, this carries on from that bar, and hands it back when you leave.
const BEAT=60/112,PARTS=8,LOOP=256*BEAT,PART=LOOP/PARTS,EDGE=.1,V='?v=165',mod=(n,m)=>(n%m+m)%m;
const file=k=>'assets/soon-'+k+'.mp3'+V;
// Where the theme will be on the first beat at least `lead` seconds away, and the same place in here.
export const meetAt=(pos,lead=.7)=>{const beat=Math.ceil((pos+lead)/BEAT-1e-6);return {wait:beat*BEAT-pos,inside:mod(beat*2,256)*BEAT};};
// The way back: our next whole bar line or half-bar, and where the theme is there.
export const returnAt=(pos,lead=.35)=>{const beat=Math.ceil((pos+lead)/(2*BEAT)-1e-6);return mod(beat*BEAT-(beat*2*BEAT-pos),LOOP/2);};
export class SoonMusic{
 constructor(mixer){this.mixer=mixer;this.bytes={};this.pass=0;}
 warm(){for(const k of ['hit',1,2,3,4,5,6,7,8])this.bytes[k]??=fetch(file(k)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(b=>{if(!b)delete this.bytes[k];return b;});}
 async load(ctx,k){const b=await this.bytes[k];if(!b)return null;try{return await ctx.decodeAudioData(b.slice(0));}catch{return null;}}
 // Returns how long until the two meet, which is when the logo lands.
 open(from){
  const a=this.mixer(),ctx=a?.ctx;if(!ctx||!a.music||a.muted)return null;this.warm();
  const now=ctx.currentTime,{wait,inside}=from==null?{wait:.95,inside:64*BEAT}:meetAt(from),meet=now+wait,rise=ctx.createGain(),out=ctx.createGain(),pass=++this.pass;
  rise.gain.setValueAtTime(0,now);rise.gain.linearRampToValueAtTime(1,meet+.45);rise.connect(out);out.connect(a.music);
  this.song={ctx,rise,out,zero:meet-inside,meet,sources:new Set()};
  this.load(ctx,'hit').then(b=>{if(b&&pass===this.pass)this.start(b,out,Math.max(meet,ctx.currentTime),0);});
  this.part(Math.floor((now-this.song.zero)/PART),pass);return wait;
 }
 start(buffer,to,at,offset){const {ctx,sources}=this.song,s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.connect(g);g.connect(to);s.start(at,offset);sources.add(s);s.onended=()=>{g.disconnect();sources.delete(s);};return g.gain;}
 // The loop is kept in eight short pieces, so a phone only ever holds two of them.
 async part(n,pass){
  const {ctx,zero,rise}=this.song,b=await this.load(ctx,mod(n,PARTS)+1);if(pass!==this.pass)return;
  const now=ctx.currentTime;if(now>zero+(n+1)*PART-.2)return this.part(Math.floor((now+.3-zero)/PART),pass);
  const from=zero+n*PART-EDGE,end=from+PART;
  if(b){const at=Math.max(from,now+.01),gain=this.start(b,rise,at,at-from);if(at===from){gain.setValueAtTime(0,from);gain.linearRampToValueAtTime(1,from+2*EDGE);}else gain.setValueAtTime(1,at);gain.setValueAtTime(1,Math.max(at,end));gain.linearRampToValueAtTime(0,Math.max(at,end)+2*EDGE);}
  this.timer=setTimeout(()=>pass===this.pass&&this.part(n+1,pass),Math.max(200,(end-now-6)*1000));
 }
 // Fades away and returns the place in the theme that we have reached.
 close(){
  this.pass++;clearTimeout(this.timer);const x=this.song;this.song=null;if(!x)return null;const t=x.ctx.currentTime;
  x.out.gain.setTargetAtTime(0,t,.45);for(const s of x.sources)try{s.stop(t+3);}catch{}setTimeout(()=>x.out.disconnect(),3200);
  return returnAt(t-x.zero);
 }
}
