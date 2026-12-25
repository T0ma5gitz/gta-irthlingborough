export const RELEASE_LINES=['Don’t do it again.','What did you do this time?','Next time I’ll tell your Dad.','Be careful on those roads.','Stay out of trouble.','You again…','Try keeping your nose clean, Charlie.','I don’t want to see you back here.','Your Dad’s not gonna be happy.','Go on, get out of here.'];
export const CELL_DOOR={x:548,y:210,w:50,h:8};
export const CELL_BED={kind:'prison-bed',x:540,y:61,w:78,h:28};
export class CustodyRelease {
 constructor(raw){this.phase=['opening','walking','closing'].includes(raw?.phase)?raw.phase:'idle';this.elapsed=Number.isFinite(raw?.elapsed)?Math.max(0,Math.min(2,raw.elapsed)):0;this.line=Number.isInteger(raw?.line)?Math.max(0,Math.min(9,raw.line)):0;this.last=Number.isInteger(raw?.last)?raw.last:-1;}
 get active(){return this.phase!=='idle';}
 get open(){return this.phase==='walking'?1:this.phase==='opening'?Math.min(1,this.elapsed/.65):this.phase==='closing'?1-Math.min(1,this.elapsed/.65):0;}
 begin(g){g.speech.active=null;g.speech.queue=[];this.phase='opening';this.elapsed=0;this.line=Math.floor(g.rng()*RELEASE_LINES.length);if(this.line===this.last)this.line=(this.line+1)%RELEASE_LINES.length;this.last=this.line;g.interior='police';g.insideShop=false;Object.assign(g.player,{x:575,y:133,a:Math.PI/2,walk:0});g.story?.onEnterInterior('police',g);g.emit('door',{kind:'shop'});g.emit('scene');g.emit('save');}
 step(dt,g){this.elapsed+=dt;if(this.phase==='opening'&&this.elapsed>=.65){this.phase='walking';this.elapsed=0;g.emit('save');}else if(this.phase==='walking'){const t=Math.min(1,this.elapsed/1.25);Object.assign(g.player,{x:575,y:133+132*t,a:Math.PI/2,walk:t*10});if(t>=1){this.phase='closing';this.elapsed=0;g.emit('door',{kind:'shop'});g.emit('save');}}else if(this.phase==='closing'&&this.elapsed>=.65){this.phase='idle';this.elapsed=0;g.emit('ambient',{speaker:'Officer',actor:'release-officer',text:RELEASE_LINES[this.line]});g.emit('save');}g.syncPookie();}
 snapshot(){return {phase:this.phase,elapsed:this.elapsed,line:this.line,last:this.last};}
}
