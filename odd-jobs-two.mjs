// Act 2's odd jobs. Nobody advertises: whoever needs a hand has a ring round
// his feet, and he only goes on the map once somebody has actually met him.
import {BOSS} from './crane-plan.mjs?v=145';
import {CRANE_JOB} from './crane-script.mjs?v=145';
import {POWER_DOOR} from './power-plan.mjs?v=122';
import {topScore} from './giant-scores.mjs?v=137';
import {WORTH_JOB} from './worth-script.mjs?v=140';
import {DAD} from './worth-plan.mjs?v=139';
import {STOP_DOOR} from './yards-plan.mjs?v=145';
export const LARRY_JOB='Don’t Lie, Larry',GIANT_JOB='Isaaczilla';
// after: the mission that has to be finished first. who: the only one he will tell.
export const ODD_JOBS_TWO=[
 {id:'larry',quest:'larryjob',title:LARRY_JOB,who:'lewis',after:'You Alright, Larry?',room:'truck-stop',at:{x:858,y:438},map:{x:STOP_DOOR.x,y:STOP_DOOR.y}},
 {id:'crane',quest:'cranejob',title:CRANE_JOB,who:'charlie',after:'A Day at the Pod',at:BOSS.wait,map:{x:BOSS.wait.x,y:BOSS.wait.y}},
 {id:'giant',quest:'giantjob',title:GIANT_JOB,who:'isaac',after:'Do Not Pull',room:'power-station',at:{x:430,y:800},map:{x:POWER_DOOR.x,y:POWER_DOOR.y}},
 // They share the money, so any of them will do.
 {id:'worth',quest:'worth',title:WORTH_JOB,who:null,after:'A Day at the Pod',at:DAD,map:{x:DAD.x,y:DAD.y}}
];
// met: he has heard about it. paid: there is a sleigh. left: until the lights go up.
const spot=p=>[p?.x,p?.y,p?.a].every(Number.isFinite)?{sleigh:{x:p.x,y:p.y,a:p.a}}:{};
const cleanWorth=w=>w?{...(w.met||w.paid||w.done?{met:true}:{}),...(w.paid||w.done?{paid:true,...spot(w.sleigh)}:{}),...(w.done?w.lit?{lit:true}:{left:Math.max(0,Math.min(1440,Number.isFinite(w.left)?w.left:1440))}:{})}:{};
export const cleanJobs=raw=>Object.fromEntries(ODD_JOBS_TWO.map(j=>[j.id,{found:!!raw?.[j.id]?.found||!!raw?.[j.id]?.done,done:!!raw?.[j.id]?.done,...(raw?.[j.id]?.crushed>0?{crushed:Math.min(9999,Math.floor(raw[j.id].crushed))}:{}),...(raw?.[j.id]?.wreck?.left>0?{wreck:{left:Math.min(1440,raw[j.id].wreck.left)}}:{}),...(j.id==='worth'?cleanWorth(raw?.worth):{})}]));
export const jobDone=(two,id)=>!!two?.state.jobs[id]?.done;
// Still sat there, wanting somebody to ask.
export function jobWaiting(two,id){const j=ODD_JOBS_TWO.find(j=>j.id===id);return !!two&&two.phase==='free'&&two.state.passed.includes(j.after)&&!jobDone(two,id)&&!two.state.jobs[id].met&&(!two.quest||!!two.quest.loose);}
// Only what has been met, and only where the fog has gone.
export function jobDots(g){
 const two=g.story?.two;if(!two||g.circuit.active)return [];
 return ODD_JOBS_TWO.filter(j=>two.state.jobs[j.id].found&&jobWaiting(two,j.id)&&g.exploration.has(j.map)).map(j=>({...j.map,title:j.title}));
}
export function jobGroup(g){
 const two=g.story?.two,done=ODD_JOBS_TWO.filter(j=>jobDone(two,j.id)),met=ODD_JOBS_TWO.filter(j=>two?.state.jobs[j.id].found&&!jobDone(two,j.id));
 return {id:'act2-jobs',icon:'📋',title:'Odd jobs',n:done.length,total:ODD_JOBS_TWO.length,list:[...done.map(j=>[j.title,j.id==='giant'&&topScore()?'Best: '+topScore().s.toLocaleString('en-GB')+' ('+topScore().n+')':'','Done','done']),...met.map(j=>[j.title,'',two.state.jobs[j.id].met?'Active':'Not done yet',''])],rest:met.length?null:'odd job'};
}
export function drawJobRing(c,p,time=0){
 const k=.5+.5*Math.sin(time*3.4);c.save();c.beginPath();c.ellipse(p.x,p.y+5,22+k*2,15+k*1.4,0,0,Math.PI*2);c.fillStyle='#ad57ff44';c.fill();c.strokeStyle='#432361';c.lineWidth=4.4;c.stroke();c.strokeStyle='#c58aff';c.lineWidth=2.4;c.stroke();c.restore();
}
