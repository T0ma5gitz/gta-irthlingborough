// Everything said in "Don't Lie, Larry", the parts that matter exactly as approved.
export const JOB_LINES={
 // Nobody knows who he is until he has finished.
 cafe:[['Lewis','What’s wrong?'],['Worker','Oh, don’t worry, kid. It’s nothing you can help with, I just lost my job....'],['Lewis','Oh no, that’s terrible, what happened?'],['Worker','Well, that’s just it. Nothing happened. But apparently, I stole a year’s supply of fireworks and a lorry!'],['Lewis','Wait a minute...'],['Worker','I told them that’s impossible but they kept saying, “Don’t lie Larry!” and “We saw you do it Larry!”'],['Lewis','...'],['Larry','So here I am, drinking this coffee, trying to figure out how I’m going to afford Christmas this year...']],
 double:[['Worker','There’s TWO Larrys?'],['Larry','I TOLD you it wasn’t me!'],['Foreman','Larry, I’m so sorry. You can have your job back.'],['Foreman','But if Larry didn’t steal the fireworks…'],['Foreman','…then YOU did!'],['Foreman','SHUT THE GATES! GET HIM!']]
};
export const JOB_BRUSH='Don’t worry, kid. It’s nothing you can help with.';
export const JOB_SAYS={
 sniff:'Sniff... sniff...',
 come:[['me','Come with me.',1.8],['larry','Huh?',1.3],['me','Do you want your job back or not?',2.5]],
 where:[['larry','Where are we going?'],['me','You’ll see.']],
 lorry:[['larry','That looks like my lorry.'],['me','No it doesn’t.']],
 barred:'I’m not allowed to be here!',
 seats:'Where am I meant to sit?',
 met:[['boss','Larry, what are you doing back here? And who’s this kid?',3.3],['larry','Uhhhhhh.',1.7],['me','I’ll be right back.',2]],
 wear:'Works every time.',
 double:[['boss','And ANOTHER thing, Larry!',2.3],['me','Yes?',1.3],['boss','Not you, Larry. I’m talking to Larry.',2.7],['boss','…Hang on.',1.7]],
 end:'End of the road, Larry.',firewo:'Now. Where are my firewo—',ufo:'Wait, is that a UFO?',where2:'WHERE?!',nothing:'There’s nothing there, Larry. Now, as I was say—',kid:'…Where did you come from, kid?',took:'It’s took him. The UFO’s took Larry!',here:'I’m right here.',not:'Not you, Larry.',
 out:'You shouldn’t be here, kid. Larry, see him out.',
 walk:[['larry','That was you, wasn’t it?',2.3],['me','…Sorry about your job.',2.3],['larry','You got it back, didn’t you?',2.4]],
 bye:[['larry','Merry Christmas, kid.',2.1],['me','Merry Christmas, Larry.',2.2]]
};
// The foreman, for as long as anybody will stand there. Larry mostly does.
export const RANT=[
 ['boss','Do you know how much you cost this company?'],['boss','A YEAR’S supply, Larry!'],['larry','But I didn’t—'],['boss','Don’t lie, Larry!'],['boss','I stuck my neck out for you!'],
 ['boss','After all these years, THIS is how you repay me!'],['boss','We had to cancel New Year!'],['larry','I was off that day!'],['boss','We SAW you, Larry!'],['boss','You drove it out of the front gate!'],
 ['boss','I gave you a mug, Larry. With your NAME on it!'],['larry','I liked that mug.'],['boss','And you WAVED!'],['boss','Loading a lorry in under an hour! I should have known it wasn’t you!'],['larry','It WASN’T me!'],['boss','Don’t lie, Larry!']
];
// The same people, before and after he puts it on.
export const TELL_OFF=['You shouldn’t be here, kid.','This is for grown-ups only.','Where’s your hard hat?','Does anyone own this child?','Oi. Those Heelys aren’t steel toecap.','No kids on site!','School’s that way.','Mind the forklifts, kid.'];
export const WELCOME=['Oh, good to have you back, Larry!','Where did you come from, Larry?','Larry! Looking well!','Didn’t they sack you, Larry?','Alright, Larry? Have you lost weight?','There he is! Morning, Larry!','Did you see a kid come through here, Larry?','Nice to see you smiling, Larry.'];
// ---- The slowest chase there has ever been -----------------------------------
export const WAITING=[['w1','Seatbelts first.'],['boss','HURRY UP!'],['w2','Check your mirrors.'],['boss','Has anybody got the key?'],['w1','Which one’s reverse?'],['boss','GET AFTER HIM!']];
export const CHASE_SAYS=[
 [1.1,[['boss','FASTER!'],['w1','This IS fast!']]],
 [10.5,[['w2','I’m gaining on him!'],['boss','You’re NOT!']]],
 [18.5,[['boss','CUT HIM OFF!'],['w2','With WHAT?']]],
 [27,[['boss','He can’t run forever!'],['w2','At this speed he can.']]],
 [36,[['boss','Don’t let him near the biscuits!'],['w2','He WOULDN’T.']]]
];
export const BUMPED=['Mind the paintwork!','Sorry, Larry!','That’s going in the accident book!','Indicate, Larry!','Zero days since last accident!','You’re meant to beep first!'];
export const MY_CAR='MY CAR!',FORM='I’ll get you a form.';
export const OCCUPIED=['OCCUPIED!','Do you MIND?','I’d JUST sat down!','There’s a QUEUE, you know!'];
export const STUCK=[['w1','I’m in the sand.'],['boss','REVERSE!'],['w1','I AM reversing!']];
export const SMASHED=['We JUST stacked that!','That took me all week!','That was Tuesday’s delivery!','Who’s sweeping that up?'];
export const PASSING=['Morning, Larry!','Slow down, Larry!','In a hurry, Larry?','Is it a race?'];
// Afterwards, every time he goes by.
export const AT_WORK=['Morning, kid!','Keep out of trouble, kid!','Need any fireworks? Joking.','Nice hat, eh?'];
