// One permanent label style for every family actor, independent of scene/pose.
export function drawCharacterName(c,p){
 const name={charlie:'Charlie',lewis:'Lewis',isaac:'Isaac',grandma:'Grandma',dad:'Dad'}[p.name?.toLowerCase()];
 if(!name||p.nameless)return;
 c.save();c.font='700 10px Arial';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#3d465d';c.fillText(name,p.x,p.y+(p.nameAt??-24));c.restore();
}
