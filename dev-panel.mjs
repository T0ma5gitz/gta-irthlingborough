// Developer controls, for testing only. They exist only when the game is opened
// with ?dev=1 in the address, and that session never writes to storage, so a test
// can't overwrite a real save.
export const DEV=typeof location!=='undefined'&&new URLSearchParams(location.search).get('dev')==='1';
if(DEV)Storage.prototype.setItem=Storage.prototype.removeItem=Storage.prototype.clear=()=>{};

const RAIN={rain:1,wet:1,cloud:1,canopy:.51};
export function installDevPanel({game,playing,build}){
 if(!DEV)return;
 let raining=false;
 const panel=document.createElement('div');panel.id='devPanel';
 panel.style.cssText='position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:95;display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:62vw;font:700 11px/1 monospace;opacity:.88';
 const clock=h=>()=>{const c=game().clock;c.mode='dynamic';c.minutes=h*60;c.update(0);};
 const hurt=n=>()=>{const g=game();if(g.riding&&Number.isFinite(g.actor.hp))g.actor.hp=Math.max(1,Math.min(100,g.actor.hp+n));};
 const actions=[['Dawn',clock(6)],['Noon',clock(12)],['Dusk',clock(18.7)],['Night',clock(23)],
  ['Rain',b=>{raining=!raining;b.style.background=raining?'#2f7fb5':'#26283f';}],['Damage',hurt(-25)],['Mend',hurt(100)]];
 for(const [name,run] of actions){
  const b=document.createElement('button');b.type='button';b.textContent=name;
  b.style.cssText='padding:8px 9px;border:1px solid #82efe0;border-radius:4px;background:#26283f;color:#fff1e5;font:inherit;pointer-events:auto';
  b.onclick=()=>{if(playing())run(b);b.blur();};panel.append(b);
 }
 const tag=document.createElement('span');tag.textContent='DEV '+build+' · saving off';tag.style.cssText='align-self:center;color:#ffad68;text-shadow:0 1px 2px #000';panel.append(tag);
 document.body.append(panel);
 // Wrap each game's own weather so the forced shower rides on the real renderer.
 setInterval(()=>{
  const w=game()?.clock?.weather;if(!w||w.devWrapped)return;w.devWrapped=true;
  const update=w.update.bind(w);
  w.update=(l,...rest)=>{update(l,...rest);if(raining){Object.assign(l,RAIN);l.sun*=.4;l.soft=1;}};
 },200);
}
