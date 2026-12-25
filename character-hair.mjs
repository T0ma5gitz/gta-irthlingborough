// Local head coordinates: the ordinary person transform owns pose/scale.
export function drawGrandmaHair(c){
 c.fillStyle='#ded9bf';c.beginPath();c.arc(5,-1,5.4,0,Math.PI*2);c.fill();
 c.fillStyle='#c6c9bf';c.beginPath();c.arc(.8,-5.2,3.6,0,Math.PI*2);c.fill();
 c.strokeStyle='#f0e9cf';c.lineWidth=1.2;c.beginPath();c.arc(4.4,-1.8,3.5,-2.6,.2);c.stroke();
}
