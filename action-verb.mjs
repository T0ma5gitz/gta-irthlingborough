// Mobile buttons describe the action. E belongs only to the keyboard hint.
export function actionVerb(label,{onBike=false,inCar=false,nearVehicle=false}={}){
 if(!label)return '';if(label.startsWith('DRIVE '))return 'DRIVE';
 const exact={'PRESS INTERCOM':'BUZZ','CRAWL IN':'CRAWL','HOP IN THE CANOE':'HOP IN','HOP OUT':'HOP OUT','HOP UP':'HOP UP','PICK IT UP':'GRAB','DROP IT':'DROP','SHAKE IT':'SHAKE','SAY WHEN':'WHEN!','USE THE CRANE':'CRANE','CLIMB DOWN':'OUT',TEXT:'Text',BUZZ:'BUZZ',PULL:'PULL','GRAB SOME FOOD':'GRAB','THROW IT':'THROW','TAKE THE BLACK':'TAKE','SLIP IT IN HIS POCKET':'SLIP IT','HIDE IN THE CART':'HIDE','RUN FOR IT':'RUN!',SQUEEZE:'SQUEEZE',NUDGE:'NUDGE','TRY THE DOOR':'TRY','USE THE KEYPAD':'KEYPAD','DROP DOWN':'DROP',TAKE:'Take',PAY:'Pay',PET:'Pet','START THE STING':'START','SHOW LAPTOP':'SHOW','KNOCK ON DOOR':'KNOCK','START FOLLOWING THE TRAIL':'START',LOCKED:'LOCKED','WATCH TELEVISION':'WATCH','LAPTOP · NEXT MISSION':'Talk','PRESS PLAY':'PLAY','RETURN FOOTBALL':'RETURN','REPORT STOLEN CAR':'REPORT','ENTER CIRCUIT':'RACE','FINISH JOB':'FINISH','PLAY PIANO':'PLAY','TAKE A MOMENT':'REFLECT','SAY HELLO':'HELLO'};
 if(exact[label])return exact[label];
 if(/^(INSPECT|CHECK |EXAMINE|LOOK)/.test(label))return 'Look';
 if(label.startsWith('WARD AUTOS'))return 'INFO';
 for(const [prefix,verb]of[['SHOOT','SHOOT'],['REPAIR','FIX'],['KICK','KICK'],['BOUNCE','BOUNCE']])if(label.startsWith(prefix))return verb;
 if(onBike)return 'HOP OFF';if(label.startsWith('RIDE '))return 'RIDE';if(inCar)return 'EXIT';
 for(const [pattern,verb]of[[/^(TALK|SPEAK)/,'Talk'],[/^(COLLECT|PICK)/,'TAKE'],[/^FEED/,'FEED'],[/^LEAVE/,'LEAVE'],[/^GO INTO/,'ENTER'],[/^SIT/,'SIT'],[/^GREET/,'HELLO'],[/^OPEN/,'OPEN'],[/^CLIMB/,'UP'],[/^RECOVER/,'KEYS'],[/^READ/,'READ'],[/^(BUY|ORDER)/,'ORDER'],[/^START/,'START'],[/^JOIN/,'JOIN'],[/^WEAR/,'WEAR'],[/^GET IN/,'GET IN']])if(pattern.test(label))return verb;
 if(label.startsWith('ENTER'))return nearVehicle?'GET IN':'ENTER';return 'USE';
}
