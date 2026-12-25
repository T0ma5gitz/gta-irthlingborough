// Exterior paint only: every mark is clipped to the existing solid footprint.
// This ground/building pass remains below people, vehicles and tree canopies.
const fill=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function line(c,x,y,xx,yy,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
function pane(c,x,y,w,h){fill(c,x-2,y-2,w+4,h+4,'#d8cdb6');fill(c,x,y,w,h,'#526e78');fill(c,x+2,y+2,w-4,h/2-2,'#a1bdbe');line(c,x+w/2,y,x+w/2,y+h,'#e1d6bd',2);fill(c,x-3,y+h,w+6,3,'#b5ac98');}
function tiles(c,x,y,w,h,a,b,horizontal=false){
 fill(c,x,y,w,h,a);fill(c,horizontal?x:x+w/2,horizontal?y+h/2:y,horizontal?w:w/2,horizontal?h/2:h,b);
 for(let yy=y+7,row=0;yy<y+h;yy+=8,row++){line(c,x,yy,x+w,yy,'#263d3f45');for(let xx=x+4+(row%2)*7;xx<x+w;xx+=14)line(c,xx,yy-7,xx,yy,'#ddceb62d');}
 line(c,horizontal?x:x+w/2,horizontal?y+h/2:y,horizontal?x+w:x+w/2,horizontal?y+h/2:y+h,'#b7ad94',3);
}
function vent(c,x,y){fill(c,x,y,23,19,'#384d54');fill(c,x+2,y+2,19,15,'#a2aea6');for(let k=4;k<16;k+=4)line(c,x+4,y+k,x+19,y+k,'#657b7b');}
function gothic(c,x,y,w,h){
 c.fillStyle='#d8c9aa';c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+10);c.quadraticCurveTo(x+w*.18,y+2,x+w/2,y-4);c.quadraticCurveTo(x+w*.82,y+2,x+w,y+10);c.lineTo(x+w,y+h);c.closePath();c.fill();
 c.fillStyle='#526b73';c.beginPath();c.moveTo(x+3,y+h-3);c.lineTo(x+3,y+11);c.quadraticCurveTo(x+w*.25,y+5,x+w/2,y+1);c.quadraticCurveTo(x+w*.75,y+5,x+w-3,y+11);c.lineTo(x+w-3,y+h-3);c.closePath();c.fill();line(c,x+w/2,y+5,x+w/2,y+h-2,'#bbae94',2);fill(c,x-2,y+h,w+4,3,'#a99a80');
}
function churchExterior(c,{x,y,w,h}){
 const mx=x+w/2;
 // Slate nave, brick south wall and stone buttresses stay inside the old body.
 fill(c,x+7,y+7,w-14,h-14,'#ac947c');
 fill(c,x+22,y+185,w-44,h-195,'#b69c83');
 tiles(c,x+36,y+182,w-72,116,'#7d8580','#596c72');
 tiles(c,x+13,y+231,w-26,42,'#7b837d','#52686d',true);
 fill(c,x+23,y+h-41,w-46,34,'#a88069');
 for(const xx of [x+23,x+w-35]){fill(c,xx,y+191,12,134,'#d1c1a1');fill(c,xx-2,y+227,16,6,'#b5a88f');fill(c,xx-2,y+285,16,6,'#b5a88f');}
 for(const xx of [x+49,x+w-67])gothic(c,xx,y+h-35,18,24);
 // The foreshortened tower uses a brick face, pale quoins and stone bands.
 fill(c,mx-57,y+96,114,113,'#9e6f59');fill(c,mx+37,y+101,20,108,'#855f50');
 for(let yy=y+104,row=0;yy<y+205;yy+=8,row++){line(c,mx-53,yy,mx+36,yy,'#ceb79766');for(let xx=mx-48+(row%2)*8;xx<mx+36;xx+=16)line(c,xx,yy-7,xx,yy,'#c6ad8c55');}
 for(const xx of [mx-57,mx+36]){fill(c,xx,y+96,13,113,'#cfbea0');for(let yy=y+102;yy<y+208;yy+=14)line(c,xx,yy,xx+13,yy,'#a99a82');}
 for(const yy of [y+111,y+165,y+202]){fill(c,mx-60,yy,120,7,'#ded0af');fill(c,mx-59,yy+6,118,3,'#968d78');}
 for(const xx of [mx-30,mx+7])gothic(c,xx,y+126,22,32);
 gothic(c,mx-10,y+179,20,21);
 // Octagonal belfry and crenellated crown, with just two narrow louvres.
 const crown=[[mx-47,y+72],[mx-28,y+58],[mx+28,y+58],[mx+47,y+72],[mx+47,y+104],[mx+28,y+117],[mx-28,y+117],[mx-47,y+104]];
 c.fillStyle='#c9b99a';c.beginPath();crown.forEach(([xx,yy],i)=>i?c.lineTo(xx,yy):c.moveTo(xx,yy));c.closePath();c.fill();fill(c,mx-28,y+78,56,29,'#a7775d');
 for(const xx of [mx-22,mx+6]){gothic(c,xx,y+82,16,22);for(let yy=y+90;yy<y+102;yy+=4)line(c,xx+4,yy,xx+12,yy,'#b5aa8e');}
 fill(c,mx-45,y+69,90,8,'#e0d2b1');for(let xx=mx-45;xx<mx+45;xx+=18){fill(c,xx,y+60,10,13,'#d7c7a6');fill(c,xx,y+59,10,3,'#ece0c4');}
 // Lead spire is a roof plane, with a small gold weather vane at its tip.
 c.fillStyle='#89908a';c.beginPath();c.moveTo(mx-31,y+67);c.lineTo(mx,y+24);c.lineTo(mx+31,y+67);c.lineTo(mx,y+78);c.closePath();c.fill();
 c.fillStyle='#b1afa0';c.beginPath();c.moveTo(mx,y+24);c.lineTo(mx-8,y+70);c.lineTo(mx-31,y+67);c.closePath();c.fill();line(c,mx,y+24,mx+8,y+70,'#5d6c6b',2);
 line(c,mx,y+12,mx,y+28,'#c9a34c',1.6);line(c,mx-9,y+17,mx+10,y+17,'#e1bd60',1.7);c.fillStyle='#dfb956';c.beginPath();c.moveTo(mx+5,y+17);c.quadraticCurveTo(mx+3,y+9,mx+10,y+11);c.lineTo(mx+12,y+14);c.lineTo(mx+8,y+14);c.lineTo(mx+7,y+18);c.fill();
}
export function polishBuilding(c,b){
 if(['home','grandma','homeGarage','grandmaGarage'].includes(b.id))return;
 const {x,y,w,h}=b,type=b.type||b.kind,seed=[...b.id].reduce((n,s)=>n+s.charCodeAt(0),0),rx=x+9,ry=y+9,rw=w-18,rh=h-52;
 c.save();c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();
 // Keep the original lower doors, thresholds and mounted-sign pass intact.
 if(type==='house'||type==='cottage'){
  const colours=[['#81725e','#605c50'],['#7a7774','#565e63'],['#a17c68','#765c52'],['#71817b','#536963']][seed%4];
  tiles(c,rx,ry,rw,rh,...colours,seed%3===0);
  const dx=rx+rw*(seed%2?.25:.64);fill(c,dx-4,ry+rh*.42-4,40,37,'#3b4f55');fill(c,dx-1,ry+rh*.42,34,30,'#d4c7b2');pane(c,dx+4,ry+rh*.42+5,24,17);
  fill(c,x+w-35,y+17,17,27,'#a48670');fill(c,x+w-38,y+15,23,5,'#c7b89c');fill(c,x+w-32,y+17,5,8,'#4f5350');
  fill(c,x+6,y+h-43,w-12,39,b.color||'#ad9584');
  for(let yy=y+h-38,row=0;yy<y+h-5;yy+=7,row++){line(c,x+7,yy,x+w-7,yy,'#e0c9ae55');for(let xx=x+10+(row%2)*7;xx<x+w-8;xx+=14)line(c,xx,yy-6,xx,yy,'#e0c9ae44');}
  pane(c,x+20,y+h-32,27,18);pane(c,x+w-47,y+h-32,27,18);
  fill(c,x+w/2-12,y+h-30,24,28,['#627b76','#6f788a','#966e71'][seed%3]);fill(c,x+w/2-7,y+h-26,14,9,'#a6c0bd');fill(c,x+w/2+6,y+h-12,2,2,'#d9c79c');
  fill(c,x+w/2-20,y+h-37,40,6,colours[1]);line(c,x+w/2-21,y+h-38,x+w/2+21,y+h-38,'#d2c6ae',2);
  for(let xx=x+14;xx<x+w-12;xx+=13)line(c,xx,y+h-47,xx+5,y+h-47,'#e5cfb4');
 }else if(type==='church'){
  churchExterior(c,b);
 }else if(type==='school'){
  fill(c,rx,ry,rw,rh,'#887a76');
  const palette=b.id==='schoolHall'?['#739193','#536e78']:b.id==='schoolWing'?['#8c8991','#686877']:['#8b7c78','#665f65'];
  tiles(c,rx+5,ry+5,rw-10,rh-10,...palette,true);
  for(let xx=rx+22;xx<rx+rw-35;xx+=78)pane(c,xx,ry+rh*.32,47,25);
  for(const xx of [rx+14,rx+rw-42]){fill(c,xx,ry+10,27,12,'#b6b2a3');line(c,xx+3,ry+16,xx+24,ry+16,'#64787a',2);}
  fill(c,rx+5,y+h-49,rw-10,7,'#d4b299');
 }else if(['barn','warehouse','foundry','garage','garageSmall','office','police','civic','supermarket','market'].includes(type)){
  const farm=type==='barn',brick=type==='office'||type==='police'||type==='civic',base=farm?(b.id==='farm-barn'?'#807561':'#6b7c74'):type==='foundry'?'#806c64':brick?'#8c8580':seed%2?'#72888a':'#7a7f8b';
  fill(c,rx,ry,rw,rh,base);
  if(farm)fill(c,rx+rw/2,ry,rw/2,rh,'#535f59');
  for(let xx=rx+7;xx<rx+rw;xx+=farm?10:16)line(c,xx,ry+3,xx,ry+rh-3,'#e0d7bd3c',1.5);
  line(c,rx,ry+rh/2,rx+rw,ry+rh/2,'#475e63',3);
  if(brick){for(let yy=ry+7;yy<ry+rh;yy+=12)line(c,rx,yy,rx+rw,yy,'#d2c0a52e');for(let xx=rx+22;xx<rx+rw-45;xx+=74)pane(c,xx,ry+rh*.57,40,22);}
  else for(let xx=rx+(type==='foundry'?96:28);xx<rx+rw-44;xx+=85){if(!farm&&[rx+rw-34,...(rw>270?[rx+rw-65]:[])].some(vx=>xx-3<vx+23&&xx+43>vx))continue;fill(c,xx-3,ry+23,46,29,'#415960');pane(c,xx,ry+25,40,20);}
  if(!farm){vent(c,rx+rw-34,ry+7);if(rw>270)vent(c,rx+rw-65,ry+7);}
  fill(c,rx,ry,rw,4,'#c6bda7');fill(c,rx+rw-4,ry,4,rh,'#43565b');
  if(type==='police'){fill(c,x+w/2-38,y+h-55,76,12,'#405e78');for(let i=0;i<8;i++)fill(c,x+w/2-36+i*9,y+h-53,7,7,i%2?'#aebfb1':'#668fa8');}
 }else{
  const restaurant=type==='pub'||type==='restaurant';
  tiles(c,rx,ry,rw,rh,restaurant?'#657f79':b.id==='bakery'?'#aa806c':b.id==='chippy'?'#738d91':'#878397',restaurant?'#465f60':'#66677a',true);
  for(let xx=rx+20;xx<rx+rw-31;xx+=68)pane(c,xx,ry+rh*.4,31,22);
  if(b.id==='pub'){
   fill(c,rx+15,ry+12,rw-30,20,'#8f6575');line(c,rx+17,ry+14,rx+rw-17,ry+14,'#d7b681',2);
   for(const xx of [rx+22,rx+rw/2-9,rx+rw-40]){c.fillStyle='#c7b38a';c.beginPath();c.moveTo(xx,ry+31);c.quadraticCurveTo(xx+9,ry+9,xx+18,ry+31);c.fill();fill(c,xx+3,ry+24,12,7,'#546e78');}
  }else if(b.id==='bakery'){fill(c,rx+rw-31,ry+12,18,24,'#9d7d66');fill(c,rx+rw-34,ry+10,24,5,'#d4baa0');}
  else if(b.id==='wildward'){for(let xx=rx+17;xx<rx+rw-20;xx+=34)fill(c,xx,ry+12,16,7,'#d3b6a2');}
 }
 c.restore();
}
export function polishPitBuildings(c){
 // Only the two pre-existing pit roofs, not the pit lane or track furniture.
 for(const [x,w,base] of [[750,420,'#8a7587'],[1660,390,'#5f828a']]){
  c.save();c.beginPath();c.rect(x,1585,w,65);c.clip();fill(c,x,1585,w,65,base);
  for(let xx=x+8;xx<x+w;xx+=12)line(c,xx,1588,xx,1636,'#cfcec443');
  for(let xx=x+16;xx<x+w-30;xx+=62){pane(c,xx,1597,32,14);fill(c,xx-3,1633,40,13,'#c4c9be');line(c,xx,1639,xx+34,1639,'#6d8286');}
  fill(c,x,1585,w,4,'#d9cdb8');c.restore();
 }
}

export function polishKioskRoof(c,k){
 c.save();c.beginPath();c.rect(k.x,k.y,k.w,22);c.clip();
 for(let x=k.x+8;x<k.x+k.w;x+=12)line(c,x,k.y+7,x,k.y+20,'#d8d4bd66');
 line(c,k.x+3,k.y+20,k.x+k.w-3,k.y+20,'#405c65',2);c.restore();
}
