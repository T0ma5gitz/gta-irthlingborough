export function stingBossBlip(g){const m=g.story?.sting,b=m?.boss;return g.story?.fifth&&m.phase==='takedown'&&b&&b.visible!==false&&!b.disabled&&b.hp>0?b:null;}
export function drawStingBossBlip(c,g,view,pixelRatio=1,full=false){
 const boss=stingBossBlip(g);if(!boss)return null;const p=view.project(boss),r=(full?8:6)*pixelRatio;
 c.save();c.translate(p.x,p.y);c.fillStyle='#171724';c.strokeStyle='#fff3e6';c.lineWidth=1.5*pixelRatio;c.beginPath();c.arc(0,0,r+2*pixelRatio,0,Math.PI*2);c.fill();c.stroke();
 c.rotate(Math.PI/4);c.fillStyle='#ff4266';c.fillRect(-r*.7,-r*.7,r*1.4,r*1.4);c.restore();return p;
}
