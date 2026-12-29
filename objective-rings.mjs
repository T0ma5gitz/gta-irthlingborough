export function objectiveRing(g){
 const o=g.navigationObjective;if(!o||o.bare||o.lunch||o.driftJob||o.hideWaypoint||g.circuit.active||o.kind==='escape'||g.free&&!g.impounded&&!o.extra&&!o.story)return null;
 const home=g.story?.missionMarker||g.story?.homeMarker;if(!g.interior&&home&&!o.extra&&Math.hypot(o.x-home.x,o.y-home.y)<1)return null;
 if(g.interior&&o.room!==g.interior&&o.indoor!==g.interior)return null;
 const driving=o.kind==='drive'||o.kind==='checkpoint';
 return {...o,radius:driving?88:o.kind==='car'?60:37,color:o.extra?'#8de7d8':'#ff91ae',label:o.kind==='drive'?'PARK':o.kind==='checkpoint'?String(o.extra?(g.adventure.challenge?.gate||0)+1:g.stage+1):''};
}
export function drawObjectiveRing(c,o,time=0,{reducedMotion=false}={}){
 if(!o)return;c.save();const pulse=reducedMotion?0:Math.sin(time*3)*3;
 c.beginPath();c.arc(o.x,o.y,o.radius+pulse,0,Math.PI*2);c.fillStyle=o.extra?'#8de7d810':'#ff9aba10';c.fill();c.strokeStyle=o.color;c.lineWidth=2.5;c.stroke();
 c.globalAlpha=.5;c.beginPath();c.arc(o.x,o.y,o.radius+6+pulse,0,Math.PI*2);c.lineWidth=1;c.stroke();c.globalAlpha=1;
 if(o.label){c.fillStyle=o.color;c.font='700 13px "Courier New",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(o.label,o.x,o.y-o.radius-21);}
 c.restore();
}
