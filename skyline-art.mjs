const TAU=Math.PI*2;
const box=(c,x,y,w,h,color,r=2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
export function drawSkyline(c,car){
 c.save();c.translate(car.x,car.y);c.rotate(car.a);const ghost=car.livery==='ghost';
 box(c,-43,-14,94,44,'#1c303b55',8);for(const x of [-28,29])for(const y of [-22,16])box(c,x-8,y,17,7,'#1e2c34',2);
 box(c,-46,-20,92,40,ghost?'#c4edf1':car.tint||'#c0c8d1',5);box(c,-40,-18,78,3,'#edf0e9',1);
 box(c,-27,-17,45,34,'#213d51',5);box(c,-15,-16,20,32,ghost?'#d8f0ef':'#b8c4d3',2);
 c.fillStyle='#6bacc4';c.beginPath();c.moveTo(7,-16);c.lineTo(19,-12);c.lineTo(19,12);c.lineTo(7,16);c.closePath();c.fill();box(c,-28,-14,10,28,'#5d91ab',2);
 box(c,21,-16,22,32,'#d6dce0',2);box(c,-42,-15,11,30,'#aebac8',2);
 // The film car's silver body, blue graphics and tall rear wing stay legible
 // from above without replacing the established code-native sprite style.
 for(const side of [-1,1]){const y=side*13;c.fillStyle='#2873c8';c.beginPath();c.moveTo(-42,y-side*2);c.lineTo(-17,y-side*2);c.lineTo(5,y+side*4);c.lineTo(42,y+side*3);c.lineTo(42,y+side*6);c.lineTo(5,y+side*7);c.lineTo(-17,y+side*1);c.lineTo(-42,y+side*1);c.closePath();c.fill();}
 box(c,20,-7,23,4,'#2676cd',0);box(c,20,3,23,4,'#2676cd',0);box(c,-43,-5,11,3,'#2676cd',0);box(c,-43,2,11,3,'#2676cd',0);
 for(const y of [-17,12]){box(c,40,y,6,5,'#f7ebc5',1);box(c,-47,y,4,5,'#e35f76',2);}box(c,43,-9,4,18,'#273a49',1);box(c,42,-6,2,12,'#7994a6',0);
 for(const y of [-16,13])box(c,-41,y,4,3,'#eb7a83',1);box(c,-48,-5,2,10,'#e9d3a1',0);
 box(c,-38,-25,5,50,'#273e5b',1);box(c,-40,-24,3,48,'#c6d1df',1);for(const y of [-17,13])box(c,-38,y,10,4,'#304b70',0);
 c.textAlign='center';c.textBaseline='middle';c.font='800 5px Arial';c.fillStyle='#eff4ed';c.fillText('TOYO',-5,-12);c.fillStyle='#184d8a';c.fillText('NISMO',31,12);c.fillStyle='#c33454';box(c,-12,11,7,3,'#d44d66',0);box(c,-3,11,8,3,'#2268ae',0);c.fillStyle='#315b8d';c.font='800 4.5px Arial';c.fillText('GT-R',-36,0);
 c.restore();
}
