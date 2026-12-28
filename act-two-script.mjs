// Every line of the Act 2 opening, as approved. [speaker, text, cue]
const CALL=[
 ['Recorded voice','You have a call from a prisoner at… HMP Nene View. Maximum security.'],
 ['Grandma','Charlie! Slight problem with lunch.'],
 ['Charlie','Grandma?! Where are you?'],
 ['Grandma','Well, I popped out. They popped me back in.'],
 ['Lewis','Popped out?'],
 ['Grandma','I dug a tunnel. Bloody good one, too.'],
 ['Isaac','You dug a TUNNEL?!']
],CALL_AGAIN=[
 ['Grandma','They’ve moved me somewhere new. Big walls. No digging. I’ve checked.'],
 ['Charlie','So… no lunch?'],
 ['Grandma','Not unless somebody comes and gets me.'],
 ['Recorded voice','You have ten seconds remaining.'],
 ['Grandma','Anyway, wrap up warm. Bye!']
];
export const A2_LINES={
 ambush:[['Officer','Freeze!'],['Grandma','I already am, it’s so cold!'],['Main officer','You’re coming with us… again.'],['Grandma','Jesus, Mary and Joseph…']],
 call:CALL,call2:CALL_AGAIN,
 after:[['Isaac','We’re going to break her out, aren’t we?'],['Lewis','Let me just finish this game.']],
 plan1:[['Lewis','Right. The plan.'],['Charlie','It’s blank.'],['Lewis','It’s early.'],['Isaac','Do we even know what this prison looks like?'],['Charlie','Big walls. No digging.']],
 plan2:[['Isaac','We need to see it for ourselves.'],['Charlie','Then we visit her. Three grandsons, visiting their gran. Nothing suspicious.'],['Lewis','And while we’re there, we look at everything.'],['Isaac','And if Dad asks?']],
 gate:[['Guard','Stop right there. What are you doing here?'],['Charlie','We’re here for visiting time.'],['Guard','All three of you?'],['Lewis','We come as a set.'],['Guard','…Right. OPEN THE GATES!']],
 desk:[['Guard','Purpose of visit?'],['Charlie','Visiting our grandma.'],['Guard','And the notebook?'],['Isaac','Homework.'],['Guard','Through there. Booth three.']]
};
export const DIG_LINES={2:'Hehe. No one stops Grandma.',4:'Just a little further…',6:'Hmm, should be right around…',8:'Here!'};
export const VISIT_CHAT=[['Grandma','You look well! How’s your dad?'],['Charlie','He thinks you’re in for another six months.'],['Grandma','Good. Let’s not worry him.']];
export const VISIT_FINDS={
 power:['Isaac','Everything’s electric. The doors, the lights, all of it.'],
 map:['Lewis','There’s only one way home. They’d be right behind us.']
};
export const VISIT_END=[['Grandma','You didn’t hear it from me, but Nene Works has a warehouse full of fireworks.'],['Lewis','How do you know that?'],['Grandma','I have connections.'],['Guard','Time’s up!'],['Grandma','See you soon, boys. Very soon.'],['Guard','What was that?'],['Grandma','I said, what a lovely spoon.']];
export const PLAN_TALK=[['Isaac','One. We turn the power off. No locks, no lights.'],['Charlie','Two. We smash through the gates.'],['Lewis','Three. We jump the bridge and blow it up behind us.'],['',''],['Isaac','Three’s a bit much.'],['Lewis','Three’s the best one!'],['Charlie','…Three’s the best one.']];
// What Dad overhears from the piano: [when, who, text, for how long].
export const OVERHEARD={dug:[[.8,'Dad','Who’s dug a tunnel?',2.3],[3.4,'Lewis','…Minecraft.',2],[5.7,'Dad','Nice.',1.7]],out:[[.8,'Dad','Break who out?',2.2]]};
export const SKETCH='Right, let’s sketch this out.';
// Said on the move, one after another.
export const BANTER={
 snow:[['Isaac','Look at all this snow!'],['Lewis','Mind the corners, Charlie.']],
 lights:[['Lewis','Have you seen everyone’s Christmas lights?'],['Isaac','Ours are still the best.']],
 bridge:[['Isaac','They’ve repaired the bridge again!'],['Lewis','Still looks a bit wobbly.']],
 tree:[['Isaac','Do you think Grandma’s got a Christmas tree?'],['Lewis','If she hasn’t, she’ll have made one.']],
 parked:[['Charlie','Did you see the size of that gate? Gertrude would just bounce off it.']],
 leaving:[['Charlie','I think we have all we need.'],['Isaac','Let’s head back to base.']],
 back:[['Lewis','You know that bridge…'],['Isaac','Yeah?'],['Lewis','What if it broke again?']]
};
