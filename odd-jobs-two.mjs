// Act 2's odd jobs. Nobody advertises: whoever needs a hand has a ring round
// his feet, and he only goes on the map once somebody has actually met him.
import {BOSS} from './crane-plan.mjs?v=136';
import {CRANE_JOB} from './crane-script.mjs?v=135';
import {STOP_DOOR} from './yards-plan.mjs?v=135';
export const LARRY_JOB='Don’t Lie, Larry';
// after: the mission that has to be finished first. who: the only one he will tell.
export const ODD_JOBS_TWO=[
 {id:'larry',quest:'larryjob',title:LARRY_JOB,who:'lewis',after:'You Alright, Larry?',room:'truck-stop',at:{x:858,y:438},map:{x:STOP_DOOR.x,y:STOP_DOOR.y}},
 {id:'crane',quest:'cranejob',title:CRANE_JOB,who:'charlie',after:'A Day at the Pod',at:BOSS.wait,map:{x:BOSS.wait.x,y:BOSS.wait.y}}
];
export const cleanJobs=raw=>Object.fromEntries(ODD_JOBS_TWO.map(j=>[j.id,{found:!!raw?.[j.id]?.found||!!raw?.[j.id]?.done,done:!!raw?.[j.id]?.done,...(raw?.[j.id]?.crushed>0?{crushed:Math.min(9999,Math.floor(raw[j.id].crushed))}:{})}]));
export const jobDone=(two,id)=>!!two?.state.jobs[id]?.done;
// Still sat there, wanting somebody to ask.
export function jobWaiting(two,id){const j=ODD_JOBS_TWO.find(j=>j.id===id);return !!two&&two.phase==='free'&&two.state.passed.includes(j.after)&&!jobDone(two,id)&&(!two.quest||!!two.quest.loose);}
// Only what has been met, and only where the fog has gone.
export function jobDots(g){
 const two=g.story?.two;if(!two||g.circuit.active)return [];
 return ODD_JOBS_TWO.filter(j=>two.state.jobs[j.id].found&&jobWaiting(two,j.id)&&g.exploration.has(j.map)).map(j=>({...j.map,title:j.title}));
}
export function jobGroup(g){
 const two=g.story?.two,done=ODD_JOBS_TWO.filter(j=>jobDone(two,j.id)),met=ODD_JOBS_TWO.filter(j=>two?.state.jobs[j.id].found&&!jobDone(two,j.id));
 return {id:'act2-jobs',icon:'📋',title:'Odd jobs',n:done.length,total:ODD_JOBS_TWO.length,list:[...done.map(j=>[j.title,'','Done','done']),...met.map(j=>[j.title,'','Not done yet',''])],rest:met.length?null:'odd job'};
}
export function drawJobRing(c,p,time=0){
 const k=.5+.5*Math.sin(time*3.4);c.save();c.beginPath();c.ellipse(p.x,p.y+5,22+k*2,15+k*1.4,0,0,Math.PI*2);c.fillStyle='#ad57ff44';c.fill();c.strokeStyle='#432361';c.lineWidth=4.4;c.stroke();c.strokeStyle='#c58aff';c.lineWidth=2.4;c.stroke();c.restore();
}
