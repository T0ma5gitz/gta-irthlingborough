// Sprocket League: the picture. Plain WebGL, no libraries.
import {FIELD,BALL_R,CAR,clamp,lerp,dot,len,unit,cross,sub,add,scale,right,nearest} from './sprocket-physics.mjs?v=159';
import {TEAM,WHEELS,carShape,wheelShape,ballShape,orbShape,arenaShapes,frameShape} from './sprocket-meshes.mjs?v=159';
const U=.01,HEAD='#version 300 es\nprecision highp float;\n';
const LIGHT=`vec3 lit(vec3 c,vec3 n,vec3 p,vec3 eye,float shine){vec3 v=normalize(eye-p);float a=max(dot(n,normalize(vec3(.35,.25,.9))),0.),b=max(dot(n,normalize(vec3(-.5,-.4,.75))),0.);vec3 h=normalize(v+normalize(vec3(.35,.25,.9)));
 float s=pow(max(dot(n,h),0.),42.)*shine,r=pow(1.-max(dot(n,v),0.),3.);return c*(.34+.62*a+.3*b+.12*n.z)+vec3(1.,.97,.9)*s+vec3(.35,.5,.8)*r*shine*.55;}
vec3 haze(vec3 c,float d){return mix(c,vec3(.05,.08,.17),1.-exp(-d*.0052));}`;
const SHADERS={
 solid:[`in vec3 a_p,a_n,a_c;in float a_e;uniform mat4 u_m,u_vp;out vec3 p,n,c;out float e;void main(){vec4 w=u_m*vec4(a_p,1.);p=w.xyz;n=mat3(u_m)*a_n;c=a_c;e=a_e;gl_Position=u_vp*w;}`,
  `in vec3 p,n,c;in float e;uniform vec3 u_eye;uniform vec4 u_tint;uniform float u_glow;out vec4 o;${LIGHT}void main(){vec3 k=lit(c,normalize(n),p,u_eye,.55);k=mix(k,c*1.15,e*u_glow);k=mix(k,u_tint.rgb,u_tint.a);o=vec4(haze(k,distance(p,u_eye)*(1.-e*.7)),1.);}`],
 ball:[`in vec3 a_p,a_n,a_c;in float a_e;uniform mat4 u_m,u_vp;out vec3 p,n,l;void main(){vec4 w=u_m*vec4(a_p,1.);p=w.xyz;l=a_p;n=mat3(u_m)*a_n;gl_Position=u_vp*w;}`,
  `in vec3 p,n,l;uniform vec3 u_eye,u_team;out vec4 o;${LIGHT}void main(){vec3 q=normalize(l);float a=-1.,b=-1.;const float s=.5257,t=.8507;
  vec3 v[6]=vec3[6](vec3(0,s,t),vec3(0,-s,t),vec3(s,t,0),vec3(-s,t,0),vec3(t,0,s),vec3(t,0,-s));for(int i=0;i<6;i++){float d=dot(q,v[i]);for(int j=0;j<2;j++){if(d>a){b=a;a=d;}else if(d>b)b=d;d=-d;}}
  float w=fwidth(a)*1.4+.004,seam=1.-smoothstep(.0,.03+w,abs(a-b)),pent=smoothstep(.905-w,.905+w,a),edge=1.-smoothstep(.008,.02+w,abs(a-.905));vec3 c=mix(vec3(.66,.69,.74),vec3(.2,.22,.27),pent);c=mix(c,vec3(.12,.13,.16),seam*(1.-pent));
  vec3 k=lit(c,normalize(n),p,u_eye,.8);k=mix(k,mix(vec3(.8,.92,1.),u_team,.75)*1.25,edge*.9);o=vec4(haze(k,distance(p,u_eye)*.5),1.);}`],
 arena:[`in vec3 a_p,a_n;in float a_k,a_u;uniform mat4 u_vp;out vec3 p,n;out float k,u;void main(){p=a_p;n=a_n;k=a_k;u=a_u;gl_Position=u_vp*vec4(a_p,1.);}`,
  `in vec3 p,n;in float k,u;uniform vec3 u_eye;uniform float u_t,u_cheer,u_flash;uniform vec3 u_fc;out vec4 o;${LIGHT}
  float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float line(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,abs(d));}
  float hexes(vec2 q){q.x*=1.1547;float r=mod(floor(q.y/.866),2.);vec2 g=vec2(1.1547,2.);vec2 a=mod(q,g)-g*.5,b=mod(q+g*.5,g)-g*.5;vec2 h=dot(a,a)<dot(b,b)?a:b;h=abs(h);float d=max(h.x*.866+h.y*.5,h.y);return .5-d;}
  vec3 side(float y){return y<0.?vec3(.1,.42,1.):vec3(1.,.46,.06);}
  void main(){float far=distance(p,u_eye);vec3 c;float alpha=1.,ay=abs(p.y);int kind=int(k+.5);
  if(kind==0){float s=step(.5,fract(p.y/10.24));c=mix(vec3(.075,.3,.105),vec3(.095,.37,.13),s);c*=.93+.14*hash(floor(p.xy*26.))*exp(-far*.09);c=mix(c,side(p.y)*.55,smoothstep(8.,51.,ay)*.26);
   float r=length(p.xy),w=.055+far*.0009,m=line(p.y,w*1.4)*step(abs(p.x),40.5);m=max(m,line(r-10.24,w));m=max(m,1.-smoothstep(.5,.6,r));
   vec2 b=abs(p.xy)-vec2(18.,0.);float bx=max(abs(p.x)-18.,36.-ay);m=max(m,line(bx,w)*step(ay,51.2));m=max(m,line(ay-51.2,w*2.)*step(abs(p.x),9.));
   float sm=max(abs(p.x)-11.5,44.-ay);m=max(m,line(sm,w)*step(ay,51.2));c=mix(c,vec3(.92,.96,1.),m*.8);if(ay>51.2)c=mix(c,side(p.y)*.5,.55);c=lit(c,n,p,u_eye,.06);}
  else if(kind==1){float hz=p.z;c=mix(vec3(.075,.22,.12),vec3(.12,.15,.22),smoothstep(.1,1.6,hz));c=mix(c,side(p.y),.12+.1*smoothstep(10.,45.,ay));float g=line(fract(u/2.56+.5)-.5,.012);c+=g*.1;c=lit(c,normalize(n),p,u_eye,.25);c+=side(p.y)*line(hz-2.72,.05)*1.1;}
  else if(kind==2){vec2 q=vec2(u,p.z)*.52;float h=hexes(q),e=1.-smoothstep(.02,.02+fwidth(h)*1.5+.02,h);vec3 t=side(p.y);c=mix(vec3(.16,.24,.4),t,.55);float hi=smoothstep(20.4,12.,p.z);alpha=.1+.16*e*exp(-far*.012)+.1*(1.-smoothstep(2.8,8.,p.z));alpha*=.45+.55*hi;float rim=line(p.z-17.7,.09);alpha=max(alpha,rim*.75);c=mix(c,t*1.2,rim);c+=e*.12;}
  else if(kind==3){vec2 q=abs(n.x)>.5?p.yz:abs(n.y)>.5?p.xz:p.xy;vec2 g=abs(fract(q*1.1)-.5);float m=max(smoothstep(.43-far*.0012,.49,g.x),smoothstep(.43-far*.0012,.49,g.y));c=mix(side(p.y),vec3(1.),.45);alpha=.12+m*.5*exp(-far*.014);c=mix(c*.7,c,m);}
  else if(kind==6){vec3 d=normalize(p-u_eye);float up=max(d.z,0.);c=mix(vec3(.13,.16,.36),vec3(.02,.03,.09),pow(up,.45));c+=vec3(.16,.09,.2)*exp(-up*7.);vec2 g=vec2(atan(d.y,d.x)*(24.+0.),asin(d.z)*30.),id=floor(g);float h=hash(id);vec2 f=fract(g)-vec2(.2+.6*hash(id+3.),.2+.6*hash(id+9.));c+=step(.72,h)*(1.-smoothstep(.02,.02+.09*h,length(f)))*vec3(.75,.8,1.)*(.5+.5*sin(u_t*1.4+h*60.));}
  else if(kind==5){c=side(p.y)*.35+vec3(.02);float w=step(.5,fract(u/14.));c=mix(c,side(p.y)*(1.1+.3*sin(u_t*2.+u)),w*step(.25,fract(p.z*.3)));}
  else{vec2 q=vec2(u*1.5,p.z*1.9),id=floor(q);float h=hash(id),bob=.22*abs(sin(u_t*(3.+h*4.)*(1.+u_cheer)+h*40.))*(.25+u_cheer);vec2 f=fract(q)-vec2(.5,.42+bob);float body=1.-smoothstep(.26,.34,length(f*vec2(1.,.8)));vec3 t=hash(id+7.)>.35?side(p.y):vec3(hash(id+1.),hash(id+2.),hash(id+3.));c=mix(vec3(.02,.025,.05),t*(.2+.45*h),body*step(.12,h));float fl=step(.9985-.004*u_cheer,hash(id+floor(u_t*5.)));c+=fl*vec3(.9);c*=exp(-max(0.,far-60.)*.006);}
  c+=u_fc*u_flash*exp(-far*.01)*.6;if(kind<2)c=haze(c,far);o=vec4(c,alpha);}`],
 spark:[`in vec3 a_p;in vec4 a_c;in float a_s;uniform mat4 u_vp;uniform float u_h;out vec4 c;void main(){c=a_c;gl_Position=u_vp*vec4(a_p,1.);float w=max(gl_Position.w-a_s*.6,.2);if(gl_Position.w>.2)gl_Position.z=(1.000924-.240111/w)*gl_Position.w;gl_PointSize=clamp(a_s*u_h/gl_Position.w,1.,320.);}`,
  `in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);o=vec4(c.rgb*a*a*c.a,a*a*c.a*.35);}`],
 mark:[`in vec3 a_p;in vec2 a_q;in vec4 a_c;uniform mat4 u_vp;out vec2 q;out vec4 c;void main(){q=a_q;c=a_c;gl_Position=u_vp*vec4(a_p,1.);}`,
  `in vec2 q;in vec4 c;out vec4 o;void main(){float d=length(q),a=c.a<0.?smoothstep(.78,.84,d)*(1.-smoothstep(.93,1.,d))*-c.a:(1.-smoothstep(.35,1.,d))*c.a;o=vec4(c.rgb,a);}`]
};
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o;};
const model=(p,x,y,z,s=1)=>new Float32Array([x[0]*s*U,x[1]*s*U,x[2]*s*U,0,y[0]*s*U,y[1]*s*U,y[2]*s*U,0,z[0]*s*U,z[1]*s*U,z[2]*s*U,0,p[0]*U,p[1]*U,p[2]*U,1]);
export class View{
 constructor(canvas){
  this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw new Error('no webgl');
  this.prog={};for(const [k,[v,f]] of Object.entries(SHADERS))this.prog[k]=this.compile(v,f);
  const solid=[['a_p',3],['a_n',3],['a_c',3],['a_e',1]],world=[['a_p',3],['a_n',3],['a_k',1],['a_u',1]],a=arenaShapes();
  this.mesh={wheel:this.build(wheelShape(),'solid',solid),ball:this.build(ballShape(),'ball',solid),cars:[0,1].map(t=>this.build(carShape(t),'solid',solid)),orbs:[false,true].map(b=>this.build(orbShape(b),'solid',solid)),goals:[-1,1].map(s=>this.build(frameShape(s),'solid',solid))};
  for(const k in a)this.mesh[k]=this.build(a[k],'arena',world);
  this.sparks=[];this.points=this.build(new Float32Array(8*900),'spark',[['a_p',3],['a_c',4],['a_s',1]],true);this.marks=this.build(new Float32Array(9*6*20),'mark',[['a_p',3],['a_q',2],['a_c',4]],true);
  this.eye=[0,-60,20];this.t=0;this.cheer=0;this.flash=0;this.flashColour=[1,1,1];this.shake=0;this.scale=1;this.look=null;gl.enable(gl.DEPTH_TEST);gl.clearColor(.025,.04,.1,1);
 }
 compile(v,f){
  const gl=this.gl,p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,HEAD+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
  gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;i<n;i++){const name=gl.getActiveUniform(p,i).name;u[name]=gl.getUniformLocation(p,name);}return {p,u};
 }
 build(data,prog,layout,live=false){
  const gl=this.gl,vao=gl.createVertexArray(),buf=gl.createBuffer(),size=layout.reduce((n,[,k])=>n+k,0);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,live?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  let o=0;for(const [name,k] of layout){const l=gl.getAttribLocation(this.prog[prog].p,name);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,size*4,o*4);}o+=k;}
  gl.bindVertexArray(null);return {vao,buf,n:data.length/size,size,data:live?data:null};
 }
 use(name){const p=this.prog[name],gl=this.gl;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.u_vp,false,this.vp);if(p.u.u_eye)gl.uniform3fv(p.u.u_eye,this.eye);return p.u;}
 put(m,n=m.n,mode=this.gl.TRIANGLES){this.gl.bindVertexArray(m.vao);this.gl.drawArrays(mode,0,n);}
 size(){const c=this.canvas,d=Math.min(2,globalThis.devicePixelRatio||1)*this.scale,w=Math.max(2,Math.round(c.clientWidth*d)),h=Math.max(2,Math.round(c.clientHeight*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return [w,h];}
 // Behind the car, looking at the ball, the way it always is.
 follow(car,ball,dt,{hold=false}={}){
  const tall=this.canvas.clientHeight>this.canvas.clientWidth,o=sub(ball.p,car.p),far=Math.hypot(o[0],o[1]),t=clamp((far-120)/380),nose=Math.hypot(car.f[0],car.f[1])>.25?unit([car.f[0],car.f[1],0]):this.way||[0,1,0];
  const want=unit(add(scale(far>1?[o[0]/far,o[1]/far,0]:nose,t),scale(this.way||nose,1-t)));
  this.way=!this.way||!dt?want:unit(add(scale(this.way,Math.exp(-9*dt)),want,1-Math.exp(-9*dt)));
  const back=tall?345:262,up=tall?150:104,quick=clamp(len(car.v)/2300),d=back+quick*55,pitch=clamp(Math.atan2(o[2]-60,Math.max(260,far)),0,.95);
  const eye=[car.p[0]-this.way[0]*d*Math.cos(pitch*.8),car.p[1]-this.way[1]*d*Math.cos(pitch*.8),Math.max(38,car.p[2]+up-Math.sin(pitch*.8)*d*.62)];
  for(let i=0;i<3;i++){const k=nearest(eye);if(k.d<46)add(eye,k.n,46-k.d);else break;}
  // The car stays in the lower half whatever the ball is up to.
  const to=unit(sub(ball.p,eye)),me=unit(sub(add([...car.p],[0,0,1],12),eye)),half=Math.atan(Math.tan(this.across(tall)/2)*this.canvas.clientHeight/Math.max(1,this.canvas.clientWidth));
  // Turn from the car towards the ball, but never so far that the car is lost.
  const apart=Math.acos(clamp(dot(to,me),-1,1)),s=Math.sin(apart),turn=Math.min(apart*.62,half*.76),aim=add(eye.slice(),s>.01?unit(add(scale(me,Math.sin(apart-turn)/s),to,Math.sin(turn)/s)):to,1000);
  this.set(eye,aim,dt,hold?14:26);
 }
 orbit(at,dt,spin=.25,r=900,h=330){const a=this.t*spin;const eye=[at[0]+Math.cos(a)*r,at[1]+Math.sin(a)*r,at[2]+h];for(let i=0;i<4;i++){const k=nearest(eye);if(k.d<60)add(eye,k.n,60-k.d);}this.set(eye,at,dt,60);}
 set(eye,aim,dt,rate=30){const k=!this.look||!dt?1:1-Math.exp(-rate*dt);this.at=this.at&&this.look?[0,1,2].map(i=>lerp(this.at[i],eye[i],k)):eye;this.look=this.look?[0,1,2].map(i=>lerp(this.look[i],aim[i],Math.min(1,k*1.1))):aim;}
 cut(){this.flash=0;this.look=null;this.way=null;}
 across(tall){return (tall?66:102)*Math.PI/180;}
 matrices(w,h){
  const s=this.shake,j=()=>(Math.random()-.5)*s,e=[this.at[0]*U+j(),this.at[1]*U+j(),this.at[2]*U+j()],f=unit(sub(scale(this.look,U),e)),r=unit(cross(f,[0,0,1])),u=cross(r,f),tall=h>w;
  // A tall phone sees more sky and turf; a wide one sees more pitch.
  const across=this.across(tall),ax=1/Math.tan(across/2),ay=ax*w/h,n=.12,z=260,p=[ax,0,0,0,0,ay,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0],v=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1];
  this.eye=e;this.vp=mul(p,v);this.focal=ay*h/2;
 }
 project(p){const m=this.vp,x=p[0]*U,y=p[1]*U,z=p[2]*U,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.1)return null;return {x:((m[0]*x+m[4]*y+m[8]*z+m[12])/w+1)/2,y:(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)/2,far:w};}
 spark(p,v,c,size,life,grow=0,drag=1,fall=0){if(this.sparks.length>880)this.sparks.shift();this.sparks.push({p:[...p],v:[...v],c,size,life,age:0,grow,drag,fall});}
 burst(at,c,n,speed,size,life,fall=600){for(let i=0;i<n;i++){const a=Math.random()*6.283,b=Math.acos(Math.random()*2-1),s=speed*(.25+Math.random()*.9);this.spark(at,[Math.cos(a)*Math.sin(b)*s,Math.sin(a)*Math.sin(b)*s,Math.abs(Math.cos(b))*s],Math.random()<.3?[1,1,1]:c,size*(.5+Math.random()),life*(.5+Math.random()*.7),0,1.4,fall);}}
 explode(at,team){const c=TEAM[team];this.burst(at,c,230,3300,95,1.7,500);for(let i=0;i<46;i++){const a=i/46*6.283;this.spark(at,[Math.cos(a)*2600,0,Math.sin(a)*2600],c,200,.8,120,.6);}this.spark(at,[0,0,0],[1,1,1],2600,.5,900);this.spark(at,[0,0,0],c,1700,1.3,1500);this.shake=.55;this.flash=.9;this.flashColour=c;this.cheer=1;}
 trail(c,dt){
  if(c.gone)return;const r=right(c),tail=add(add([...c.p],c.f,-68),c.u,7);
  if(c.lit){const j=()=>(Math.random()-.5)*70;this.spark(add([...tail],c.f,-Math.random()*22),add(add(scale(c.f,-420),c.v,.55),[j(),j(),j()]),Math.random()<.25?[1,.95,.7]:c.team?[1,.36,.06]:[.18,.5,1],34+Math.random()*16,.15+Math.random()*.1,-90,1);}
  if(c.sonic>0&&Math.random()<dt*70)for(const s of [-1,1])this.spark(add(add(add([...c.p],c.f,-40),r,36*s),c.u,-6),scale(c.v,.08),[.8,.9,1],26,.5,-20,1);
 }
 draw(world,dt,{pads=[],names=true}={}){
  const gl=this.gl;if(gl.isContextLost())return false;const [w,h]=this.size();this.t+=dt;this.shake*=Math.exp(-3.2*dt);this.cheer=Math.max(0,this.cheer-dt*.22);this.flash*=Math.exp(-3.5*dt);if(!this.look)return true;
  gl.viewport(0,0,w,h);this.matrices(w,h);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const arena=()=>{const u=this.use('arena');gl.uniform1f(u.u_t,this.t);gl.uniform1f(u.u_cheer,this.cheer);gl.uniform1f(u.u_flash,this.flash);gl.uniform3fv(u.u_fc,this.flashColour);};
  arena();this.put(this.mesh.sky);this.put(this.mesh.solid);this.put(this.mesh.stands);
  let u=this.use('solid');const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],paint=(m,mat,tint=[0,0,0,0],glow=1)=>{gl.uniformMatrix4fv(u.u_m,false,mat);gl.uniform4fv(u.u_tint,tint);gl.uniform1f(u.u_glow,glow);this.put(m);};
  for(const g of this.mesh.goals)paint(g,model([0,0,0],X,Y,Z));
  for(const p of pads){const b=Number(p.big);if(!p.wait){const a=this.t*1.6+p.x,s=b?1+.06*Math.sin(this.t*4+p.y):1;paint(this.mesh.orbs[b],model([p.x,p.y,(b?10:5)*Math.sin(this.t*2.4+p.x)],[Math.cos(a),Math.sin(a),0],[-Math.sin(a),Math.cos(a),0],Z,s));}}
  for(const c of world.cars){
   if(c.gone)continue;const r=right(c);paint(this.mesh.cars[c.team],model(c.p,c.f,r,c.u));
   for(const [i,[x,y,z,q]] of WHEELS.entries()){
    const st=i<2?(c.steer||0)*.5:0,cs=Math.cos(st),sn=Math.sin(st),fx=add(scale(c.f,cs),r,sn),ry=add(scale(r,cs),c.f,-sn),a=(c.roll||0)*17/q,wx=add(scale(fx,Math.cos(a)),c.u,-Math.sin(a)),wz=add(scale(c.u,Math.cos(a)),fx,Math.sin(a));
    paint(this.mesh.wheel,model(add(add(add([...c.p],c.f,x),r,y),c.u,z),wx,ry,wz,q));
   }
  }
  if(!world.hidden){const b=world.ball,p=this.use('ball'),r=cross(b.f,b.u);gl.uniformMatrix4fv(p.u_m,false,model(b.p,b.f,r,b.u,BALL_R));gl.uniform3fv(p.u_team,world.last?TEAM[world.last.team]:[.8,.92,1]);this.put(this.mesh.ball);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  // Soft shadows, and a ring on the turf under a high ball.
  const d=this.marks.data;let n=0;const mark=(p,q,c)=>{const [e,f]=Math.abs(p.n[2])>.5?[[1,0,0],unit(cross(p.n,[1,0,0]))]:[[0,0,1],unit(cross(p.n,[0,0,1]))];for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){for(let i=0;i<3;i++)d[n++]=(p.at[i]+e[i]*x*q+f[i]*y*q+p.n[i]*4)*U;d[n++]=x;d[n++]=y;for(const v of c)d[n++]=v;}};
  const under=(p,q,k)=>{const s=nearest(p);if(s.d<200&&s.n[2]<.9&&s.n[2]>-.5)mark({at:add([...p],s.n,-s.d),n:s.n},q,[0,0,0,k*(1-s.d/260)]);const f=Math.max(0,1-p[2]/1900);if(s.n[2]>=.9||p[2]>200)mark({at:[p[0],p[1],0],n:[0,0,1]},q*(1+p[2]/1500),[0,0,0,k*f]);};
  for(const c of world.cars)if(!c.gone)under(c.p,88,.62);
  if(!world.hidden){const b=world.ball;under(b.p,118,.6);if(b.p[2]>190)mark({at:[b.p[0],b.p[1],1],n:[0,0,1]},128,[1,1,1,-.6]);}
  gl.useProgram(this.prog.mark.p);gl.uniformMatrix4fv(this.prog.mark.u.u_vp,false,this.vp);gl.bindBuffer(gl.ARRAY_BUFFER,this.marks.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.subarray(0,n));this.put(this.marks,n/9);
  arena();this.put(this.mesh.glass);this.put(this.mesh.nets);
  // Fire and sparks, all light and no shadow.
  const s=this.points.data;n=0;for(const p of pads)if(!p.wait&&n<8*890){s.set([p.x*U,p.y*U,p.big?1.12:.5,1,.6,.12,p.big?.5:.32,p.big?3.4:1.25],n);n+=8;}
  for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;s.set([Math.cos(a)*82,Math.sin(a)*98,35,.8,.88,1,.9,17],n);n+=8;}
  const keep=[];for(const q of this.sparks){q.age+=dt;if(q.age>=q.life)continue;const k=Math.exp(-q.drag*dt);q.v=[q.v[0]*k,q.v[1]*k,q.v[2]*k-q.fall*dt];add(q.p,q.v,dt);if(q.p[2]<8){q.p[2]=8;q.v[2]=Math.abs(q.v[2])*.4;}q.size=Math.max(2,q.size+q.grow*dt);keep.push(q);if(n<8*898){const f=1-q.age/q.life;s.set([q.p[0]*U,q.p[1]*U,q.p[2]*U,q.c[0],q.c[1],q.c[2],f,q.size*U],n);n+=8;}}this.sparks=keep;
  gl.blendFunc(gl.ONE,gl.ONE);const sp=this.prog.spark;gl.useProgram(sp.p);gl.uniformMatrix4fv(sp.u.u_vp,false,this.vp);gl.uniform1f(sp.u.u_h,this.focal*2);gl.bindBuffer(gl.ARRAY_BUFFER,this.points.buf);if(n)gl.bufferSubData(gl.ARRAY_BUFFER,0,s.subarray(0,n));this.put(this.points,n/8,gl.POINTS);
  gl.bindVertexArray(null);return true;
 }
 destroy(){this.gl.getExtension('WEBGL_lose_context')?.loseContext();}
}
