const role='BOROUGH POLICE · VEHICLE RELEASE';
export const GERTRUDE_IMPOUND=[['Desk Sergeant',role,'Your keys. Grandma sorted the paperwork. Your car is in the bay on the right. She said, and I quote, “Don’t tell Dad.”'],['Charlie','AN ENTIRELY ROUTINE VALET','If anyone asks, it’s been cleaned. Very thoroughly. By the government.']];
const exchanges={
 panda:['Save that boost mode for the racetrack, kid','Yea… my bad'],
 clio:['Don’t worry, we haven’t told Grandma','Thanks, it won’t happen again!'],
 motocross:['You should really keep that thing off the roads, kid!','Oops, you’re right…'],
 skyline:['Dude, we almost had you…','haha, good one'],
 kart:['Make sure you take this back to Whilton Mill, kid','um… yes of course sir… right away.'],
 podmobile:['Didn’t this one get crushed?','Did it?'],
 f1:['I… I’m not even going to ask…','😁']
};
export function impoundDialogue(id,vehicle={}){
 if(id==='rs3')return GERTRUDE_IMPOUND.map(line=>[...line]);
 const name=vehicle.model||vehicle.name||String(id).replace(/[-_]/g,' '),lines=exchanges[id]||[`We had to make a new parking category for your ${name}.`,`I’ll try to keep the ${name} out of your paperwork next time.`];
 return [['Attendant',role,lines[0]],['Charlie',role,lines[1]]];
}
