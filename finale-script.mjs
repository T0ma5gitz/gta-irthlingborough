// Everything anybody says on the night, and the day after. Boxes wait to be
// dismissed. Everything else is said out loud, in passing.
const D=(...l)=>l;
export const PIECES=D(['Lewis','Okay, I think we have all the pieces of the puzzle now.'],['Isaac','Shall we reach out to Grandma?'],['Charlie','Let’s do it.']);
export const FIN_LINES={
 call1:D(['Charlie','Hi Grandma. I was thinking we could come round for lunch.'],['Grandma','That’s nice. When?'],['Charlie','3 a.m.'],['Grandma','3 a.m.? Who has lunch at 3 a.m.?'],['Charlie','No, Grandma. I was thinking we could come round for LUNCH. At 3 a.m.']),
 call2:D(['Grandma','Ohhh. LUNCH. Yes. I’d like that.'],['Charlie','Don’t bother leaving the LIGHTS on for us.'],['Grandma','No LIGHTS. Very cosy.'],['Charlie','I just hope it won’t be too CHAOTIC in there.'],['Grandma','At 3 a.m.? No, it’s lovely and quiet.'],['Charlie','It’d be a shame if there were lots of DISTRACTIONS.'],['Grandma','…Oh! Yes. A terrible shame. I’ll have a word with everyone.'],['Grandma','And will you be coming up through the FLOOR?'],['Charlie','No.'],['Grandma','Down through the ROOF?'],['Charlie','No, Grandma. We’ll use the MAIN GATE. Like normal people.'],['Grandma','They keep it locked, you know.'],['Charlie','That’s alright. We’ll KNOCK.'],['Grandma','…Ooh.']),
 call3:D(['Isaac','Do you think she got it?'],['Lewis','I think everyone got it.']),
 intercom:D(['Steve','Hello?'],['Isaac','It’s Isaac.'],['Steve','ISAAC! What’s up, bro?!'],['Dave','Is that Isaac? Tell him to come in!']),
 mech:D(['Mechanic','Back so soon? How did the project go?'],['Charlie','It worked perfectly, but I need you to strip this all off now.'],['Mechanic','Blink and you’ll miss it.']),
 lunch:D(['Dad','So they just let you out early?'],['Grandma','Good behaviour.'],['Dad','That’s brilliant! Did I miss anything else?'],['Charlie','Ummmm.'],['Lewis','I… er… got another victory royale.'])
};
export const FIN_SAYS={
 phone:'Phone call for Mrs. Ward.',shouting:'Why do you two keep SHOUTING?',badline:'Bad line.',
 blew:'We blew up the bridge.',good:'Hahaha! Good one, Isaac.',sunday:'See you Sunday, Grandma!',
 whoa:'Whoa.',push:'Help me push this thing.',shh:'Shh!',
 loud:[['isaac','It’s a bit loud, isn’t it?',2],['charlie','What?',1.2],['isaac','IT’S A BIT LOUD, ISN’T IT?',2.2],['charlie','WHAT?',1.8]],
 what:'…What is happening?',ride:'Sick ride, bro.',way:'You know the way, bro. Mind the vent.',vent:'No idea how that happened.',
 wait:'…Wait, isn’t it 3 a.m.?',kettle:'Yeah. I’ll put the kettle on.',
 sorry:'Sorry, Steve.',touch:'STEVE! What did you touch?!',the:'The KETTLE!',night:'Night, Dave! Night, Steve!',buddy:'Night, buddy! Mind how you go!',
 calm:['Stay calm. No one do anything stupid.','This will all be sorted soon. Just relax.','Nobody panic. It’s only the lights.'],
 // The canteen.
 who:'Who threw that?!',he:'He did.',him:'Right! Have some of THIS!',me:'I was just sat here!',fight:'FOOD FIGHT!',
 food:['Not the custard!','My good overalls!','It’s in my EAR!','Is this gravel?','Best dinner in years!','Sprouts! INCOMING!','Medic! He’s been jellied!','That one had PEAS in it!'],
 // The pool table.
 black:'Where’s the black gone?',look:'Don’t look at me.',pocket:'It’s sticking out of your pocket!',how:'How did THAT get in there?',saw:'I saw him do it.',cheat:'CHEAT!',
 rowdy:['Leave my cue alone!','You started it!','I don’t even play pool!','Best of three?','That was my GOOD shoe!','WAAAAAGH!','Mind the table tennis!','Get on my back!'],
 guards:['Get off!','Calm down!','You’ll regret this!','Put the sausage DOWN!','That’s your pudding gone!','Break it up!','I’m telling the governor!','Not in the face!'],
 chaos:'Time I was off.',late:['Everyone inside! Now!','It’s all kicking off in there!','Who’s watching the front? …Anyone?'],
 oi:'Oi!',move:'Did that cart just move?',wind:'Must’ve been the wind.',
 got:'Got ya! Nice try, Grandma.',
 getin:'Grandma, get in!',floor:'You’re late! FLOOR IT!',crushed:'Whoa.',stop:['Stop! Police!','STOP!','Pull over!','Stop! …Please?'],
 ramp:'Charlie, why is there a ramp?',hold:'Hold on!',jesus:'Jesus, Mary and Joseph—',now:'Lewis, NOW!',did:'I think we did it!',
 strip:'Okay, let’s strip this car.',new:'Just like new.',depend:'I knew I could depend on you boys.'
};
export const FAILED={hurt:'You damaged Gertrude. Dad can’t know she’s been out.',caught:'Nene Valley Police caught up with you.',slow:'Too slow. You’ll need a lot more speed for that ramp.',wet:'Gertrude 2.0 does many things. Swimming isn’t one of them.'};
