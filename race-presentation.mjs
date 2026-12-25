// One clock drives both penalty elements, so their three flashes cannot drift.
export const PENALTY_PERIOD=.55,PENALTY_ON=.34,PENALTY_FLASHES=3;
export const PENALTY_MESSAGES={Collision:'Causing a collision! +3s','Jump start':'Jump start! +3s'};
export class PenaltyPresentation {
 constructor(){this.text='';this.elapsed=Infinity;}
 show(reason){this.text=PENALTY_MESSAGES[reason]||'Track limits! +3s';this.elapsed=0;}
 step(dt){this.elapsed+=Math.max(0,dt);}
 get active(){return this.elapsed<PENALTY_PERIOD*PENALTY_FLASHES-1e-8;}
 get visible(){return !this.active||this.elapsed%PENALTY_PERIOD<PENALTY_ON;}
}
