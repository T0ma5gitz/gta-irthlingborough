// Two people who found the ramp before you did, and have been waiting ever
// since for somebody to be daft enough.
import {box,dot,line} from './east-kit.mjs?v=161';
import {STUNT} from './stunt-plan.mjs?v=142';
import {crowdPose} from './crowd-hop.mjs?v=169';
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const at=(id,u,v,color,more)=>({id,x:STUNT.x+u,y:STUNT.y+v,a:Math.PI/2,home:Math.PI/2+(u<0?-.45:.45),color,walk:0,lift:0,role:'fan',...more});
export const FANS=[at('fan-phone',-92,-68,'#7a4fa3',{phone:true}),at('fan-chips',92,-68,'#c7913a',{chips:true})];
export const FANS_SAY=['Ayooo','Sick jump bro'];
const now={t:99,said:[]};
export const cheerJump=()=>{now.t=0;now.said=FANS.map((actor,i)=>({actor,text:FANS_SAY[i],from:.12+i*.75,to:3+i*.75}));};
export const quietFans=()=>{now.t=99;now.said=[];for(const p of FANS)p.lift=0;};
export const fanVoices=()=>now.said.filter(s=>now.t>=s.from&&now.t<s.to).map(s=>({actor:s.actor,text:s.text,id:'fan-'+s.text,exact:true}));
export function stepFans(dt,g){
 now.t+=dt;if(g.interior||now.t>5)now.said=[];if(g.interior)return;const me=g.player;
 for(const [i,p] of FANS.entries()){
  const d=Math.hypot(me.x-p.x,me.y-p.y),want=d<300&&!g.riding?Math.atan2(me.y-(me.lift||0)-p.y,me.x-p.x):p.home;p.a+=turn(want-p.a)*Math.min(1,dt*6);
  // Up and down on the spot for as long as it takes to calm down.
  const u=now.t-.1-i*.12;p.lift=u>0&&u<1.65?Math.abs(Math.sin(u/.55*Math.PI))*(11-u*3):0;
 }
}
export function drawFans(c,g,area,person){
 if(g.interior||area.right<STUNT.x-140||area.left>STUNT.x+140||area.bottom<STUNT.y-140||area.top>STUNT.y+60)return;
 for(const p of FANS){
  person(c,p,p.color,1);const o=crowdPose(g,p),up=p.lift>0,x=p.x+o.x,y=p.y+o.y-o.lift-(o.moving?0:p.lift),fx=Math.cos(p.a),fy=Math.sin(p.a),t=c.still?0:g.time;
  if(up)for(const s of [-1,1]){line(c,x+s*6,y-4,x+s*11,y-15,p.color,4);dot(c,x+s*11.4,y-16,2.6,'#d5b28a');}
  else if(p.phone){const u=x+fx*14,v=y+fy*14;box(c,u-3,v-4.5,6,9,'#1d2229',1.4);box(c,u-2,v-3.3,4,6.4,'#8fd3ec',.6);if(t%1.2<.6)dot(c,u+1.6,v-3.2,.9,'#ff4a3d');}
  else{const u=x+fx*12,v=y+fy*12;box(c,u-4.5,v-3.5,9,8,'#f4efe2',1.2);box(c,u-4.5,v-.5,9,2,'#c8322a',0);for(const k of [-3,-1,1.4,3])line(c,u+k,v-3,u+k*1.2,v-7,'#efc258',1.5);const k=(t+2)%3.4;if(k<.6){const q=Math.sin(k/.6*Math.PI);dot(c,u-fx*7*q,v-fy*7*q-2,2.4,'#d5b28a');}}
 }
}
