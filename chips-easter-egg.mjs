import {REC_PITCH} from './borough-layout.mjs?v=144';
export const CHIP_FAN=Object.freeze({x:REC_PITCH.x+REC_PITCH.w*.46+14.5,y:REC_PITCH.y-36});
const shots=new WeakMap(),flights=new WeakMap();
const near=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.hypot(p.x-CHIP_FAN.x,p.y-CHIP_FAN.y)<120;
export function cleanChips(raw){return raw?.done&&near(raw.box)&&Array.isArray(raw.chips)&&raw.chips.length===9&&raw.chips.every(near)?{done:true,box:{x:raw.box.x,y:raw.box.y,a:Number.isFinite(raw.box.a)?raw.box.a:0},chips:raw.chips.map(p=>({x:p.x,y:p.y,a:Number.isFinite(p.a)?p.a:0}))}:null;}
export const chipsLost=g=>!!g.adventure?.data.chipsLost?.done;
export function markChipShot(ball,g,actor){if(g&&ball.kind==='football'&&actor===g.player&&!g.riding)shots.set(ball,g);}
export function clearChipShot(ball){shots.delete(ball);}
export function observeChipShot(ball,old,g){
 if(shots.get(ball)!==g||chipsLost(g)||g.interior||g.riding||g.circuit.active||ball.vy>=0)return false;
 const y=REC_PITCH.y+ball.r;if(old.y<y||ball.y>y||old.y===ball.y)return false;
 const t=(old.y-y)/(old.y-ball.y),x=old.x+(ball.x-old.x)*t;if(Math.abs(x-CHIP_FAN.x)>38)return false;
 const random=g.rng||Math.random,box={x:CHIP_FAN.x+17,y:CHIP_FAN.y+25,a:.27},chips=Array.from({length:9},(_,i)=>{const a=i*2.39996,r=12+random()*20;return{x:box.x+Math.cos(a)*r,y:box.y+Math.sin(a)*r,a:random()*Math.PI};});
 for(const p of g.living.footballers)p.barkTime=0;g.adventure.data.chipsLost={done:true,box,chips};flights.set(g,{start:g.time,dialogue:0,after:0});shots.delete(ball);g.emit('chipsImpact');g.emit('save');return true;
}
export function chipsInFlight(g){const f=flights.get(g);return f&&g.time-f.start<1.25?f:null;}
export function drawChipsGround(c,g){if(!chipsLost(g)||g.interior||g.circuit.active||chipsInFlight(g))return;drawPieces(c,g,1);}
export function drawChipsFlight(c,g){const f=chipsInFlight(g);if(f&&!g.interior&&!g.circuit.active)drawPieces(c,g,Math.min(1,(g.time-f.start)/1.25));}
function drawPieces(c,g,t){const data=g.adventure.data.chipsLost,from={x:CHIP_FAN.x,y:CHIP_FAN.y+10},piece=(p,chip)=>{const lift=Math.sin(Math.PI*t)*(chip?43:52),x=from.x+(p.x-from.x)*t,y=from.y+(p.y-from.y)*t-lift;c.save();c.translate(x,y);c.rotate((p.a||0)*t);if(chip){c.fillStyle='#d7a44c';c.fillRect(-1.5,-4,3,8);c.fillStyle='#f4d07b';c.fillRect(-1,-4,1,7);}else{c.fillStyle='#f9f2dd';c.strokeStyle='#bfc1b7';c.lineWidth=1;c.fillRect(-10,-6,21,14);c.strokeRect(-10,-6,21,14);c.fillStyle='#dddacb';c.fillRect(-9,-10,19,5);}c.restore();};piece(data.box,false);for(const p of data.chips)piece(p,true);}
export function chipsDialogue(g,fan,offer){const f=flights.get(g);if(!f||f.dialogue>=2||g.time<f.after)return false;const actor=f.dialogue===0?fan:g.player,text=f.dialogue===0?'My chips!!':'Oops, my bad!';if(!offer(g,actor,text))return false;f.dialogue++;f.after=g.time+3.15;return true;}
export const chipsDialoguePending=g=>{const f=flights.get(g);return !!f&&f.dialogue<2;};
