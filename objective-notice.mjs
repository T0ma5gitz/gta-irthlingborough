export const OBJECTIVE_SECONDS=5;

// Use objective steps rather than live hint text, distances or countdowns.
export function objectiveIdentity(g){
 if(g.impounded)return `impound:${g.impounded}:${g.arrests}`;
 if(g.story?.objective(g)&&g.story.phase!=='available')return 'story:'+(g.story.identity||g.story.phase)+(g.story.two?.phase==='free'&&!g.story.two.quest?':'+g.family.active:'');
 const a=g.adventure;
 if(a.job)return `job:${a.job.id}:${a.job.step}`;
 if(a.challenge){const c=a.challenge;return `challenge:${c.id}:${c.running}:${c.id==='lakes'?c.gate:''}`;}
 if(a.pin)return `pin:${a.pin.title}:${a.pin.x}:${a.pin.y}`;
 if(g.story?.present)return 'story:'+(g.story.identity||g.story.phase);
 return g.free?'free-roam':g.done?'complete':`story:${g.stage}`;
}

export class ObjectiveNotice {
 constructor(){this.reset();}
 reset(){this.key=null;this.remaining=0;}
 sync(key){if(key===this.key)return false;this.key=key;this.reveal();return true;}
 reveal(){if(this.key===null)return false;this.remaining=OBJECTIVE_SECONDS;return true;}
 step(dt,visible=true){if(visible&&Number.isFinite(dt))this.remaining=Math.max(0,this.remaining-Math.max(0,dt));}
 get expanded(){return this.key!==null&&this.remaining>1e-8;}
}
