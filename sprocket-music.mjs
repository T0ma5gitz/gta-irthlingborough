// Sprocket League: the music. One track plays for the whole match, in two
// layers that lock together, and whoever scores gets their own anthem.
const src=n=>'assets/sprocket-'+n+'.mp3?v=159',BEATS=128,LOOP=BEATS*60/126,LEAD=.25;
export const ANTHEMS={
 Charlie:['charlie','Full Send'],Lewis:['lewis','Bounce Protocol'],Isaac:['isaac','Insert Coin'],
 Grandma_GG:['grandma','Shamrock Drop'],xX_Dad_Xx:['dad','Midnight Keys'],NotLarry:['notlarry','Definitely Not a Spy']
};
// How loud each layer sits: the bed, then the build on top of it.
const MOODS={title:[1.05,.75],count:[.5,0],play:[.52,0],late:[.56,.42],pause:[.2,0],anthem:[0,0],after:[.6,0]};
const files=new Map(),bytes=n=>{if(!files.has(n))files.set(n,fetch(src(n)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(n+' '+r.status))).catch(()=>{files.delete(n);return null;}));return files.get(n);};
export class Music{
 constructor(source){
  this.source=source;const a=source?.();if(!a?.ctx||!a.music)return;const c=this.ctx=a.ctx;this.out=c.createGain();this.out.connect(a.music);this.layers=[0,1].map(()=>{const g=c.createGain();g.gain.value=0;g.connect(this.out);return g;});this.mood=null;this.decoded=new Map();this.load();
 }
 async decode(name){
  if(this.decoded.has(name))return this.decoded.get(name);const b=await bytes(name);if(!b||!this.ctx)return null;
  try{const x=await this.ctx.decodeAudioData(b.slice(0));if(!this.ctx)return null;this.decoded.set(name,x);return x;}catch{return null;}
 }
 async load(){
  const [bed,build]=await Promise.all(['bed','build'].map(n=>this.decode(n)));if(!this.ctx||!bed||!build)return;
  // Both start on the same instant and go round together, so either can fade.
  const at=this.ctx.currentTime+.08;this.loops=[bed,build].map((b,i)=>{const s=this.ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+LOOP;s.connect(this.layers[i]);s.start(at,LEAD);return s;});
  const m=this.mood;this.mood=null;if(m)this.set(m,.6);
 }
 // The anthems come down once a match is on, ready for the first goal.
 ready(names){for(const n of names)if(ANTHEMS[n])bytes(ANTHEMS[n][0]);}
 set(mood,fade=.6){
  if(!this.ctx||this.mood===mood)return;this.mood=mood;const t=this.ctx.currentTime;
  MOODS[mood].forEach((v,i)=>{const g=this.layers[i].gain;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,fade/3);});
 }
 async anthem(name,wait=.35){
  const a=ANTHEMS[name];if(!this.ctx||!a)return;const due=this.ctx.currentTime+wait;this.hush(.1);const pass=this.pass=(this.pass||0)+1,b=await this.decode(a[0]);
  if(!b||!this.ctx||pass!==this.pass)return;
  // Only the last two stay unpacked: a phone has better uses for the memory.
  for(const k of this.decoded.keys())if(k!=='bed'&&k!=='build'&&k!==a[0]&&this.decoded.size>4)this.decoded.delete(k);
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=1.05;s.connect(g);g.connect(this.out);s.start(Math.max(due,c.currentTime+.02));this.song={s,g,name};s.onended=()=>{if(this.song?.s===s)this.song=null;g.disconnect();};
 }
 hush(fade=.5){this.pass=(this.pass||0)+1;const x=this.song;if(!x||!this.ctx)return;this.song=null;const t=this.ctx.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,fade/3);try{x.s.stop(t+fade*1.6);}catch{}}
 step(){if(this.ctx){const v=this.source().muted?0:1;if(v!==this.level){this.level=v;this.out.gain.setTargetAtTime(v,this.ctx.currentTime,.04);}}}
 destroy(){if(!this.ctx)return;const t=this.ctx.currentTime,out=this.out;this.hush(.2);out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(0,t,.05);for(const s of this.loops||[])s.stop(t+.4);setTimeout(()=>out.disconnect(),500);this.ctx=null;this.decoded.clear();}
}
