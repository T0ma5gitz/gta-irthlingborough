export const ENDGAME_DIALOGUE={
 Dad:[['Dad','','Are you staying out of trouble son?'],['Charlie','','Ye'],['Dad','','Ok, love you'],['Charlie','','Love you too']],
 Lewis:[['Lewis','','Naaah bro, how is that even fair, he was one shot!?'],['Charlie','','…']],
 Isaac:[['Isaac','','I can’t find the updawg…'],['Charlie','','What’s updawg?'],['Isaac','','Not much, what’s up with you?'],['Charlie','','…']],
 Grandma:[['Grandma','','Don’t worry Charlie, I’ll be busting outta this joint in no time'],['Charlie','','Really??'],['Grandma','','Yea, I have connections. See you Sunday for lunch'],['Charlie','','Er… ok then!']]
};
// The existing radio stays in the ordinary furniture pass with no new sprite.
export const GRANDMA_RADIO={id:'grandma-radio',kind:'prop',name:'Radio',x:216.5,y:384,room:'grandma'};

// ---- Once Act 2 is over ----------------------------------------------------
// Who is spoken to, then who is being played. The first line is not always theirs.
export const AFTER_TALK={
 grandma:{
  charlie:[['Charlie','Are you actually allowed to be out?'],['Grandma','Nobody’s asked.']],
  lewis:[['Lewis','Do you miss anything about prison?'],['Grandma','The food fights.']],
  isaac:[['Isaac','So, are you done with tunnels now?'],['Grandma','Don’t lift the rug.']]
 },
 dad:{
  charlie:[['Dad','Somebody blew up the bridge, you know.'],['Charlie','Did they?'],['Dad','Kids, probably.'],['Charlie','…Probably.']],
  lewis:[['Dad','Someone’s nicked a load of fireworks from Nene Works.'],['Lewis','No way. Who?'],['Dad','Some bloke called Larry.']],
  // The story has changed.
  cleared:[['Dad','Someone’s nicked a load of fireworks from Nene Works.'],['Lewis','No way. Who?'],['Dad','Some bloke who looks like Larry.']],
  isaac:[['Dad','That power cut reset the oven clock.'],['Isaac','Sorry.'],['Dad','What for?'],['Isaac','…Nothing.']]
 },
 charlie:{
  lewis:[['Lewis','Can we jump the bridge again?'],['Charlie','There’s barely a bridge left.'],['Lewis','That’s not a no.']],
  isaac:[['Isaac','Can I drive Gertrude?'],['Charlie','You can’t reach the pedals.'],['Isaac','I can reach the BEAST button.'],['Charlie','…Don’t.']]
 },
 lewis:{
  charlie:[['Lewis','Go on. Say it.'],['Charlie','…Three was the best one.'],['Lewis','Three was the best one.']],
  isaac:[['Isaac','Can I be Larry next time?'],['Lewis','There’s only one Larry.'],['Isaac','There’s two.'],['Lewis','…Good point.']]
 },
 isaac:{
  charlie:[['Charlie','Got any plans?'],['Isaac','Dave and Steve’s. They’ve got doughnuts.'],['Charlie','Of course they have.']],
  lewis:[['Lewis','Do you know any other door codes?'],['Isaac','6767.'],['Lewis','Any OTHERS?'],['Isaac','Why would you need another one?']]
 }
};
export const afterTalk=(who,me,role='')=>AFTER_TALK[who][me].map(([name,text])=>[name,role,text,{exact:true}]);
// Said in passing, after that: at home, then in the garage.
export const AFTER_HOME={charlie:['The bridge is open. Ish.','Respect.'],lewis:['Another victory royale!','Nobody ever questions a cone.'],isaac:['Beep. Boop.','I haven’t touched anything. Yet.']};
export const AFTER_GARAGE={charlie:['She still smells of fireworks.','We are never telling Dad.'],lewis:['So, what are we blowing up next?','I’m keeping the board.'],isaac:['It’s still freezing in here.','I miss having a plan.']};
