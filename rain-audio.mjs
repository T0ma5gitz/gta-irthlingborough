// Independent noise and droplet layers share the normal SFX bus. Build them
// only during a shower and release the voices when the surfaces are dry.
function loop(ctx,bus,hits){
 const rate=24000,n=Math.round(rate*(hits?4.37:2.71));
 const buffer=ctx.createBuffer(1,n,rate),data=buffer.getChannelData(0);
 for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*(hits?.46:.64);
 if(hits)for(let i=0;i<690;i++){
  const start=Math.floor(Math.random()*n),pitch=.18+Math.random()*.61,volume=.04+.18*Math.random();
  for(let j=0;j<250;j++)data[(start+j)%n]+=Math.sin(j*pitch)*volume*(1-j/250)**4;
 }
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 source.buffer=buffer;source.loop=true;filter.type=hits?'lowpass':'bandpass';
 gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(bus);
 source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 source.start();
 return {source,filter,gain};
}
export function updateShower(audio,g,enabled,t){
 const {rain,wet}=g.clock.light,ctx=audio.ctx;
 if(!enabled||!(rain||wet)){
  if(audio.shower){
   for(const v of audio.shower){
    v.gain.gain.setTargetAtTime(0,t,.04);v.source.stop(t+.24);
   }
   audio.shower=null;
  }
  return;
 }
 const indoor=!!g.interior;
 const cab=g.inCar&&g.activeVehicle!=='kart'&&g.activeVehicle!=='f1';
 let hiss=g.inCar?Math.min(1,Math.abs(g.car.speed)/320):0;
 if(!indoor&&wet&&!g.circuit.active){
  const p=g.mapActor;
  for(const cars of [g.traffic,g.cops])for(const car of cars){
   const d=(car.x-p.x)**2+(car.y-p.y)**2;
   if(d<57600)hiss=Math.max(hiss,(1-d/57600)*Math.min(.54,Math.abs(car.roadSpeed??car.speed)/260));
  }
 }
 const [drops,tyres]=audio.shower??=[loop(ctx,audio.sfx,true),loop(ctx,audio.sfx,false)];
 drops.filter.frequency.setTargetAtTime(indoor?740:cab?1780:6200,t,.23);
 drops.gain.gain.setTargetAtTime(rain*(indoor?.069:cab?.128:.162),t,.19);
 tyres.filter.frequency.setTargetAtTime(1450+2100*hiss,t,.12);
 tyres.gain.gain.setTargetAtTime(indoor?0:wet*hiss*.138,t,.12);
}
