import {GRID_BOXES,START_LIGHTS} from './three-lap-race.mjs?v=102';
import {trackPoint,TRACK_LENGTH,TRACK_EDGE} from './circuit.mjs?v=102';
export const MARSHAL=(()=>{const p=trackPoint(35/TRACK_LENGTH),offset=TRACK_EDGE+105;return {x:p.x-Math.sin(p.a)*offset,y:p.y+Math.cos(p.a)*offset,a:p.a-Math.PI/2,trackside:true,id:'marshal'};})();
export function drawFinishMarshal(c,race,time,person){
 if(!race.marshalVisible||race.phase==='results')return;
 // Decorative actor/flag only, well outside the track and collision bodies.
 person(c,MARSHAL,'#ef9a51',1.05,'#374550');
 const t=time*3.5,x=MARSHAL.x+Math.sin(t)*16,y=MARSHAL.y-26+Math.sin(t*2)*10;
 c.save();c.strokeStyle='#d5b798';c.lineWidth=4;c.beginPath();c.moveTo(MARSHAL.x+2,MARSHAL.y-3);c.lineTo(x,y);c.stroke();c.translate(x,y);c.rotate(Math.sin(t)*.55);c.strokeStyle='#afbab8';c.lineWidth=2;c.beginPath();c.moveTo(0,5);c.lineTo(0,-30);c.stroke();
 for(let row=0;row<4;row++)for(let col=0;col<5;col++){c.fillStyle=(row+col)%2?'#202631':'#fff6df';c.fillRect(col*5,-30+row*5+Math.sin(t+col*.65)*1.6,5.2,5.2);}c.restore();
}
export function drawRaceFixtures(c,race){
 c.save();c.strokeStyle='#eee1cd';c.lineWidth=2;
 for(const p of GRID_BOXES){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.beginPath();c.moveTo(43,-27);c.lineTo(-43,-27);c.lineTo(-43,27);c.lineTo(43,27);c.stroke();c.restore();}
 const p=START_LIGHTS;c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle='#263642';c.fillRect(-13,-91,26,182);c.fillStyle='#536571';for(const y of [-103,94])c.fillRect(-8,y,16,9);
 for(let i=0;i<5;i++){const y=-64+i*32;c.beginPath();c.arc(0,y,11,0,Math.PI*2);c.fillStyle=race.phase==='countdown'&&i<race.lit?'#ff414e':'#472d3d';c.fill();if(race.phase==='countdown'&&i<race.lit){c.globalAlpha=.18;c.beginPath();c.arc(0,y,19,0,Math.PI*2);c.fill();c.globalAlpha=1;}}
 c.restore();
}
