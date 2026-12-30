// Everything anybody says in the scrapyard. Boxes only where it matters; the
// rest is shouted over the noise of a crane.
export const CRANE_JOB='Any Old Iron';
export const MUTTER=['Eight of them. EIGHT.','Where am I meant to put all this?','Why is there a CARAVAN?','All in one night…'];
export const BRUSH='Not now, kid. Look at the state of this place.';
export const BOXES={
 start:[['Owner','Look at this lot. All in one night!'],['Charlie','What happened?'],['Owner','Some maniac in an ice cream van.'],['Charlie','…'],['Owner','And my crane driver took one look and went home.'],['Charlie','Need a hand?']],
 collect:[['Ice cream man','Morning. I’ve come to pick up my van.'],['Owner','…Which van?'],['Ice cream man','…Is that her?'],['Charlie','She’s easier to park now.']]
};
// who, what, how long.
export const SAYS={
 show:[['boss','Ever driven a crane before?',2],['me','How hard can it be?',1.8]],
 walk:[['boss','Stick moves it. Button grabs it.',2.5],['boss','And don’t touch the red one.',2.1],['me','What does the red one do?',2],['boss','DON’T touch the red one.',2.2]],
 gold:[['boss','Start small. The gold one.',2.4]],
 goldUp:[['boss','That’s it. Now, the crusher.',2.2]],
 goldOver:[['boss','You’ve done this before.',2],['me','Never.',1.5]],
 muscle:[['boss','Next. The big black one.',2.2]],
 muscleUp:[['boss','He couldn’t bear to watch.',2.2],['me','It’s what he would’ve wanted.',2.4]],
 muscleOver:[['boss','Did you know him?',1.8],['me','We shook hands.',2]],
 caravan:[['boss','Now the caravan. Nice and easy.',2.4]],
 caravanUp:[['man','Er… hello?',1.9],['boss','There’s somebody IN there!',2],['boss','Put him down! GENTLY!',2]],
 tea:[['man','Why is my tea going sideways?',2.4]],
 occupied:['OCCUPIED!','I LIVE here!','What’s that grinding noise?'],
 plates:['The PLATES!','That was my good mug!','Mind the telly!','Is this a roundabout?','I’m going to be sick!'],
 steps:[['man','Is this Hunstanton?',2.2],['me','No, mate. This is a scrapyard.',2.5],['man','…I’ll get the kettle on.',2.4]],
 boxvan:[['boss','Now that removal van.',2.2]],
 red:[['boss','DID YOU TOUCH THE RED ONE?',2.2],['me','…Maybe.',1.7]],
 boots:'My BOOTS!',dog:'NOT THE DOG!',mine:'That’s MY car!',his:'That’s MY car!',
 panic:[['boss','NOBODY PANIC!',1.6],['boots','I’M PANICKING!',2]],
 down:[['boss','Him first! Onto the mattresses!',2.6]],
 dangle:['Left a bit! No, MY left!','I can see my house from here!','My lunch has fallen out!'],
 notCrusher:'NOT THE CRUSHER!',
 shakes:['Don’t shake it!','I said DON’T sh-','Aaaaagh!'],
 landed:['…Keep the boots.'],
 nap:[['boss','Now the dog. Don’t wake him.',2.6]],napShakes:['Shhh!','Gently!','…'],napDone:[['boss','He never even noticed.',2.4]],
 own:[['me','Now mine. Carefully.',2.2]],ownShakes:['Easy…','Don’t scratch it.','Don’t scratch it!'],ownDone:[['me','Not a scratch.',2]],
 hisOwn:[['boss','Now mine. CAREFULLY.',2.2]],hisDone:[['boss','I’ve only just paid that off.',2.4]],
 when:[['boss','Everything else, over the crusher!',2.6]],ready:[['boss','I’ll pull the plug. Say when!',9]],now:'WHEN!',
 after:[['boss','…That’s one way to do it.',2.4]],
 last:[['boss','One left.',1.6],['boss','Funny. That one never even moved.',2.4],['me','Tough old thing.',2]],
 lastUp:[['boss','It’s still SINGING?',2.2]],
 finally:'…Finally.',still:'How is it STILL going?',
 works:'…She still works.',
 bye:[['ices','Last time I lend you anything, kid.',2.6],['boss','You two know each other?',2.1],['me','It’s complicated.',1.9]],
 yours:[['boss','Crane’s yours, whenever you like.',2.4],['boss','Bring your own cars.',2],['me','My own?',1.4],['boss','ANY cars.',2]],
 steady:['Steady!','STEADY!','Whoa, whoa, whoa!','It’s not a swing!'],
 duck:['Oi!','Mind my head!','WATCH it!','Hard hats! HARD HATS!'],
 wrong:['Not that one.','Leave that one for now.','The OTHER one.'],
 nothere:['Not there!','There’s no room!','Not on THAT!'],
 rim:['In the HOLE!','Left a bit!','Missed!']
};
// After that he can crush whatever he likes.
export const PLAY={
 hello:['Knock yourself out.','Back again?','Mind the dog.'],
 tally:{1:'Lovely.',3:'You’re enjoying this too much.',5:'Five! Want a job?',10:'TEN. I’ll have to clear some space.',20:'There can’t be any cars LEFT.',50:'…Are you all right at home?'},
 more:['Next!','Lovely.','No receipt, no questions.','That was somebody’s pride and joy.','And another one.','Crunchy.'],
 family:'Not THAT one!',heavy:'Too heavy! You’ll have us all over!',man:'OCCUPIED!',wait:'One at a time!',full:'Crush some of THOSE first!'
};
export const AFTER={
 boss:['Bring me something to crush.','Crane’s all yours.','Quiet today. I like quiet.','We buy any car. ANY car.'],
 man:['It’s very quiet here. Apart from the crane.','Tea?','Not a bad view, once you’re used to it.','Best pitch I’ve ever had.'],
 hands:['Hard hats on!','He’s back. Heads down.','I’ve got new boots.'],
 ices:['She still works.','Don’t mind her. She does requests. One request.','99s! Cold ones and a song!','Best parking I’ve ever had.','She’s never been so easy to clean.']
};
