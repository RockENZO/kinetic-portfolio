(()=>{
// Back to top is a wormhole. The sculpture opens into its ring, everything on the page is drawn through it, the camera
// follows along a ribbed tunnel past the colours of all projects, and the first page assembles itself on the other side.
if(LINK!==1)return;
const canvas=document.createElement('canvas');canvas.className='warp';canvas.ariaHidden='true';
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,bend;
uniform float zoom,cam,end,mouth,dawn,speed,scale; // depths are counted in tunnel radii
uniform vec3 tint[9];
uniform float count;
out vec4 fragColor;
float hash(float x){return fract(sin(x*91.7)*43758.5453);}
vec2 centre(float z){float d=z-cam;return bend*d*d/(d+9.);}
void main(){
 vec2 at=(gl_FragCoord.xy-.5*size)/scale;
 float far=length(at);
 // Follow the curve of the tunnel until this pixel's line of sight meets the wall.
 float z=cam+zoom/max(far,.5);
 for(int i=0;i<5;i++){
  float d=max(z-cam,.02);
  z=mix(z,cam+zoom/max(length(at-centre(min(z,end))*zoom/d),.5),.75);
 }
 float d=max(z-cam,.02);
 vec2 q=at-centre(min(z,end))*zoom/d;
 float angle=atan(q.y,q.x);
 // Ribs wind along the wall like a thread. Where they get too fine or too fast to see they turn into streaks of light.
 float turns=z*15.+angle*2.,fine=15.*d*d/zoom/scale;
 float clear=exp(-fine*fine*.35)*exp(-speed*speed*9.);
 float top=.5+.5*cos(turns),slope=sin(turns)*clear;
 vec3 N=normalize(vec3(-cos(angle),-sin(angle),slope*.95));
 vec3 L=normalize(vec3(-.45,.8,.55));
 // The colour changes rib by rib.
 float rib=(floor(turns/6.2831853+.5)*6.2831853-angle*2.)/15.,step_=clamp((mix(z,rib,clear)-1.)/(end-1.),0.,1.)*(count-1.);
 int i=int(min(floor(step_),count-2.));
 vec3 c=mix(tint[i],tint[i+1],smoothstep(.3,.7,fract(step_)+(step_>=count-1.?1.:0.)));
 vec3 shadow=.012+.1*c*c,body=c*(.74+.26*c),shine=.45+.55*c;
 float lit=dot(N,L)*.5+.5,near=exp(-d*.2);
 vec3 col=mix(shadow,body,smoothstep(.12,.85,lit*.75+.25*near));
 col*=mix(1.,.46+.54*smoothstep(0.,.55,top),clear);
 col+=shine*pow(max(dot(N,normalize(vec3(-.3,.55,.75))),0.),12.)*.8*clear;
 float lane=angle*28.6479,seed=mod(floor(lane),180.);
 float streak=pow(hash(seed),7.)*(.5+.5*sin(z*(.6+hash(seed+7.))+seed))*pow(sin(fract(lane)*3.1415927),2.);
 col+=shine*streak*min(1.,speed*3.2)*.85;
 // The far end is dark until daylight from the first page reaches down the wall.
 vec3 day=vec3(.957,.953,.929);
 col*=.1+.98*exp(-d*.13);
 float rest=max(end-z,0.);
 col=mix(col,day,dawn*(.72*exp(-rest*.55)+.12*exp(-rest*.12)));
 float open=smoothstep(end-.02*d,end+.02*d,z);
 col*=1.-open;
 float alpha=1.-open*dawn;
 // Only the inside of the ring is tunnel. Around it the page darkens a little, as if light itself were pulled in.
 float edge=smoothstep(mouth+1.,mouth-1.,far);
 float pull=.42*smoothstep(0.,60.,mouth)*exp(-max(far-mouth,0.)/max(mouth*.55,1.))*(1.-dawn);
 fragColor=vec4(col*edge,mix(pull,alpha,edge));
}`;
// The way into the projects: behind the growing ring, light catches the edges of the dark, stretches into lines that rush
// past, and gathers where the first demo stands. It is added to the page, so it melts into the light of the project itself.
const streaks=`#version 300 es
precision highp float;
uniform vec2 size,focus;
uniform float scale,unit,way,rise,melt,stretch;
uniform vec3 tone,tube;
out vec4 fragColor;
float hash(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
void main(){
 vec2 at=(gl_FragCoord.xy-vec2(focus.x,size.y-focus.y))/scale/unit;
 float far=length(at),angle=atan(at.y,at.x)/6.2831853+.5;
 vec3 col=vec3(0.);
 for(int i=0;i<4;i++){
  float n=float(i),lanes=54.+n*37.,lane=angle*lanes+n*.37,id=mod(floor(lane),lanes)+n*211.;
  float a=hash(id),b=hash(id+57.),c=hash(id+113.);
  // Every line keeps its own distance from the line of flight, so near ones are long and fast, far ones fine and slow.
  float off=.16+.9*b*b+.1*n,z=off/max(far,.004),seat=z*.32+way*(.55+.5*c)+a*7.;
  float cell=fract(seat),len=mix(.05,.62,stretch)*(.45+.55*c);
  float body=smoothstep(0.,.035+.05*stretch,cell)*pow(1.-smoothstep(0.,len,cell),1.7);
  float across=abs(fract(lane)-.5)*far*6.2831853/lanes,thick=(.0011+.0034*c*c)*(.25+far*1.5);
  float line=exp(-across*across/(thick*thick))+.16*exp(-across*across/(thick*thick*22.));
  float fog=exp(-z*.42)*smoothstep(.0,.12,far);
  vec3 hue=mix(tone*1.15,mix(tube,vec3(1.),.35),smoothstep(.55,1.,1.-cell/len));
  col+=hue*line*body*fog*step(.34,hash(id+floor(seat)*17.))*(.45+1.1*c);
 }
 // The dark lights up from its edges inwards, and the light ahead grows out of the middle.
 float lit=smoothstep(1.25-1.35*rise,1.75-1.35*rise,far+.12*sin(angle*37.7));
 col*=lit*(1.-melt);
 float ahead=exp(-far*far*mix(26.,3.2,melt));
 col+=tone*ahead*.5*smoothstep(.45,1.,rise)*(1.-melt);
 col=1.-exp(-col*1.35);
 col+=(hash(dot(gl_FragCoord.xy,vec2(.129,.782)))-.5)*.01*rise*(1.-melt);
 // Zero alpha adds the light to whatever is behind it.
 fragColor=vec4(max(col,0.),0.);
}`;
const names=['size','bend','zoom','cam','end','mouth','dawn','speed','scale','tint','count','focus','unit','way','rise','melt','stretch','tone','tube'];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
let gl,uniforms,tunnel,lines,ready=false;
function make(fragment){
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  if(!gl.isContextLost())console.error('Tunnel shader failed:',gl.getProgramInfoLog(program));
  return null;
 }
 return {program,at:Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]))};
}
function build(){tunnel=make(fragment);lines=make(streaks);return !!(tunnel&&lines)}
function use(kind,q){
 gl.useProgram(kind.program);uniforms=kind.at;
 const w=Math.round(width*q),h=Math.round(height*q);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 gl.uniform2f(uniforms.size,w,h);gl.uniform1f(uniforms.scale,q);
}
// Where frames take too long the picture gets coarser step by step. If that is not enough, the page goes back to plain scrolling.
let grade=1,slow=0,weak=false;
function watch(dt){
 slow=Math.max(0,slow+(dt>.027?1:-.5));
 if(slow<7)return;
 slow=0;if(grade>.46)grade*=.8;else weak=true;
}
const sharp=()=>grade*Math.min(1,1500/Math.max(width,height))*Math.min(1.5,Math.max(1,devicePixelRatio));
function prepare(){
 if(gl||gl===null)return;
 gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false});
 if(!gl)return;
 ready=build();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
 canvas.addEventListener('webglcontextrestored',()=>ready=build());
 art.before(canvas);
}
// Nobody sees this on the first screen, so it waits like the light does.
(function later(){awake?(window.requestIdleCallback||setTimeout)(prepare):setTimeout(later,250)})();

// Timing in seconds. The camera covers END+1 radii between GO and STOP; SWAP is where the pages change places, unseen.
const END=27,GO=.72,STOP=3.05,SWAP=1.72,ARRIVE=2.22;
const smooth=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10)};
let pieces=[],restore=[],now=0,rate=1,rush=1,swapped=false,rung=false;

// Splits a text into letters or words that can move on their own, without shifting any of them by a pixel.
function split(el,words){
 const text=el.firstChild;
 if(text?.nodeType!==3)return [];
 const old=text.data,parts=words?old.split(/(\s+)/):[...old],range=document.createRange(),spots=[];
 let at=0;
 for(const part of parts){range.setStart(text,at);range.setEnd(text,at+=part.length);spots.push(range.getBoundingClientRect().left)}
 const box=document.createElement('x-text'),scale=el.getBoundingClientRect().width/el.offsetWidth||1;
 const made=parts.map(part=>{
  if(!part.trim()){box.append(part);return null}
  const bit=document.createElement('x-bit');bit.textContent=part;box.append(bit);return bit;
 });
 text.replaceWith(box);
 if(!words)made.forEach((bit,i)=>{const off=(spots[i]-bit.getBoundingClientRect().left)/scale;if(Math.abs(off)>.01)bit.style.marginLeft=off+'px'});
 restore.push(()=>box.replaceWith(old));
 return made.filter(Boolean);
}
function collect(list){
 const X=width/2,Y=height/2,unit=Math.min(width,height);
 pieces=list.filter(el=>el&&el.offsetParent!==null).map((el,i)=>{
  const box=el.getBoundingClientRect(),x=(box.left+box.width/2-X)/unit,y=(box.top+box.height/2-Y)/unit;
  el.style.transition='none';el.style.willChange='transform,opacity';
  // Bigger pieces are heavier.
  const mass=Math.sqrt(box.width*box.height)/unit;
  return {el,i,x,y,X:x,Y:y,mass,vx:0,vy:0,turn:0,spin:0,z:0,vz:0,loose:false,done:false,stretch:el.closest('h1')?1.12:1,alpha:swapped?1:+getComputedStyle(el).opacity};
 });
}
function clear(){
 for(const {el} of pieces)for(const key of ['transform','opacity','transition','willChange'])el.style[key]='';
 for(const back of restore)back();
 pieces=[];restore=[];
}
const top=()=>all('.brand,.clock,nav>*');
function leaving(){
 const list=progress>8.4
  ?[...all('.about small'),...split($('.about h2')),...all('.about h2>span:last-child'),...split($('.about p'),true),...all('.about .links>*,.return')]
  :[$('#category'),...letters,...split($('#detail'),true),...all('.links>:not([hidden])').filter(el=>el.closest('.info')),screenBox,...all('.caption>div>*,.strip button')];
 collect([...top(),...list]);
}
function arriving(){
 const [rock,wang]=all('h1 b');
 collect([...top(),...all('.name small'),...split(rock),...split(wang),...all('.role,.cross,.dial>*,.scroll,.film button')]);
}
// Distances are in units of the shorter side of the window, times in seconds. The motion is simulated in small equal steps,
// so it runs the same on every screen.
const STEP=1/240;
let clock=0,lastTug=0;
// The hole pulls with the inverse square of the distance, and harder as it opens and comes closer.
const strength=()=>.085*swift((clock-.26)/.6)*(1+Math.min(60,(clock/.5)**4.2));
function fall(p,g){
 let far=Math.hypot(p.x,p.y);
 const a=g/(far*far+.012);
 if(!p.loose){
  // Pieces cling to the page: they tremble as the pull grows, then tear off, the light ones first.
  const grip=.34+1.5*Math.min(.26,p.mass)+.1*(p.i*7%5)/5;p.strain=a/grip;
  if(a<grip)return;
  p.loose=true;p.since=clock;
 }
 const ux=p.x/far,uy=p.y/far,across=-p.vx*uy+p.vy*ux;
 // The hole turns and drags everything round with it. The closer a piece gets, the faster it circles.
 const drag=(.62*Math.sqrt(a*far)-across)*4.5;
 p.vx+=(-a*ux-drag*uy-p.vx*.5)*STEP;p.vy+=(-a*uy+drag*ux-p.vy*.5)*STEP;
 p.x+=p.vx*STEP;p.y+=p.vy*STEP;
 p.spin+=(across/Math.max(far,.06)*.7-p.spin)*5*STEP;p.turn+=p.spin*STEP;
 const next=Math.hypot(p.x,p.y);
 if(next<.02||next>far&&far<.05){
  p.done=true;
  // The ring feels what it swallows.
  if(clock-lastTug>.11&&clock<1.2){lastTug=clock;pluck(-Math.atan2(p.y,p.x)-motion.rz,9+60*Math.min(.4,p.mass))}
 }
}
// On the other side every piece flies in from the distance and is caught by a spring at its own place.
function land(p){
 const wait=ARRIVE+.72*p.i/pieces.length;
 if(clock<wait)return;
 if(!p.loose){
  p.loose=true;p.z=15;
  const out=Math.atan2(p.Y,p.X)-1.15;
  p.x=Math.cos(out)*.12;p.y=Math.sin(out)*.12;p.vx=Math.cos(out)*1.1;p.vy=Math.sin(out)*1.1;p.vz=-60;
  p.turn=-1.5+.5*(p.i%3);p.spin=2;
 }
 const w=13.5-Math.min(4.5,p.mass*13),damp=2*.76*w;
 p.vx+=((p.X-p.x)*w*w-damp*p.vx)*STEP;p.vy+=((p.Y-p.y)*w*w-damp*p.vy)*STEP;
 p.vz+=(-p.z*w*w-2*.86*w*p.vz)*STEP;p.spin+=(-p.turn*w*w-damp*p.spin)*STEP;
 p.x+=p.vx*STEP;p.y+=p.vy*STEP;p.z=Math.max(-.07,p.z+p.vz*STEP);p.turn+=p.spin*STEP;
 if(!p.done&&p.z<0){
  // A heavy piece arriving shakes what already sits next to it.
  p.done=true;
  if(p.mass>.12)for(const o of pieces)if(o!==p&&o.done){
   const x=o.X-p.X,y=o.Y-p.Y,d=Math.hypot(x,y)+.05,hit=.022*p.mass/(d*d)/(1+8*o.mass);
   if(d<.6){o.vx+=x/d*Math.min(.45,hit);o.vy+=y/d*Math.min(.45,hit)+.04;o.spin+=(o.i%2?1:-1)*Math.min(.6,hit)}
  }
 }
}
function move(){
 while(clock+STEP<=now){
  clock+=STEP;
  if(swapped)pieces.forEach(land);else{const g=strength();for(const p of pieces)if(!p.done)fall(p,g)}
 }
 const unit=Math.min(width,height),fade=swapped?1:clamp((SWAP-now)/.14);
 for(const p of pieces){
  let x=p.x,y=p.y,size=1,long=0,alpha=fade;
  const far=Math.hypot(x,y);
  if(!swapped){
   if(p.done)alpha=0;
   else if(!p.loose){const s=Math.max(0,(p.strain||0)-.35)*.0032;x+=s*Math.sin(now*83+p.i*2.1);y+=s*Math.cos(now*71+p.i*3.7)}
   else{
    // Tides pull the near side harder than the far side, so a piece grows long towards the hole and thin across.
    long=Math.min(2.2,.017/far**3)*Math.min(1,Math.hypot(p.vx,p.vy));size=lerp(1,Math.min(1,far/.34)**.92,ease((now-p.since)/.3));alpha*=clamp((far-.02)/.045);
   }
  }else if(!p.loose)alpha=0;
  else{
   size=1/(1+p.z);x*=size;y*=size;alpha=clamp((15-p.z)/2.5);
   long=Math.min(.7,Math.hypot(p.vx,p.vy)*.12*size)*clamp(p.z*2);
  }
  const deg=(swapped?Math.atan2(p.vy,p.vx):Math.atan2(y,x))*57.2958,own=p.turn*57.2958,dx=(x-p.X)*unit/p.stretch,dy=(y-p.Y)*unit;
  p.el.style.transform=`translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) `+(long>.004?`rotate(${deg.toFixed(2)}deg) scale(${(size*(1+long)).toFixed(4)},${(size/Math.sqrt(1+long)).toFixed(4)}) rotate(${(own-deg).toFixed(2)}deg)`:`rotate(${own.toFixed(2)}deg) scale(${size.toFixed(4)})`);
  p.el.style.opacity=(p.alpha*alpha).toFixed(3);
 }
}
function swap(mobile){
 swapped=true;clear();
 progress=0;scrollTo(0,0);speed=0;layout(0,mobile);previous=0;
 arriving();
}
function draw(cam,mouth,pace){
 const dawn=ease((now-SWAP-.05)/.75);
 use(tunnel,sharp());
 // The tunnel swings while nothing else is in sight and is straight again before the exit comes close.
 const sway=Math.sin(clamp((now-GO-.1)/(STOP-GO-.75))*Math.PI)**2;
 gl.uniform2f(uniforms.bend,sway*.13*Math.sin(now*2.6-1.2),sway*.09*Math.cos(now*3.1));
 gl.uniform1f(uniforms.zoom,dive.zoom);gl.uniform1f(uniforms.cam,cam);gl.uniform1f(uniforms.end,END-.35);
 gl.uniform1f(uniforms.mouth,mouth);gl.uniform1f(uniforms.dawn,dawn);gl.uniform1f(uniforms.speed,pace);
 gl.uniform3fv(uniforms.tint,dive.tint);gl.uniform1f(uniforms.count,dive.tint.length/3);
 gl.drawArrays(gl.TRIANGLES,0,3);
}
const impatient=e=>{if(e.cancelable&&e.type!=='pointerdown')e.preventDefault();if(now>.35)rush=3};
const signals=['wheel','touchmove','keydown','pointerdown'];
function finish(mobile){
 if(!swapped)swap(mobile);
 clear();dive=null;shown='';canvas.style.display='none';
 stage.classList.remove('leaping','landing');stage.inert=false;dirty=true;
 for(const type of signals)removeEventListener(type,impatient);
}
addEventListener('resize',()=>{if(dive)finish(width/height<=.9)});
// Runs while the ring comes closer. Everything follows the page, so it plays backwards on the way out.
let shown='';
window.enter=(p,mobile,dt)=>{
 const on=p>1.03&&p<1.985&&ready&&!weak&&index>=0;
 if(!on){if(shown){shown='';canvas.style.display='none'}return}
 const state=[p.toFixed(4),width,height,index].join();
 if(state===shown)return;
 if(shown)watch(dt);
 shown=state;canvas.style.display='block';
 const q=sharp(),k=ease((p-1.35)/.5),unit=Math.min(width,height);
 use(lines,q);
 gl.uniform2f(uniforms.focus,lerp(width*.5,place.x,k)*q,lerp(height*.535,place.y,k)*q);gl.uniform1f(uniforms.unit,unit);
 gl.uniform1f(uniforms.way,5.2*smooth((p-1)/1.02)+p*.4);
 gl.uniform1f(uniforms.rise,ease((p-1.03)/.42));gl.uniform1f(uniforms.melt,ease((p-1.6)/.38));
 gl.uniform1f(uniforms.stretch,ease((p-1.08)/.36)*(1-.75*ease((p-1.6)/.36)));
 gl.uniform3fv(uniforms.tone,rgb(demos[index][6]));gl.uniform3fv(uniforms.tube,rgb(demos[index][7]));
 gl.drawArrays(gl.TRIANGLES,0,3);
};
// Called for Back to top and the logo. Without WebGL or with reduced motion the page scrolls up as before.
window.leap=()=>{
 if(dive)return true;
 if(reduced.matches||!motion.ready||weak||document.fullscreenElement)return false;
 prepare();if(!ready)return false;
 travel=null;now=clock=lastTug=0;rate=rush=1;swapped=rung=false;
 const near=progress>8.4?7:index+1,orange=[.99,.33,.05];
 // From here back through every project to the first page.
 const past=demos.slice(0,near).reverse().map(d=>rgb(d[7]));
 dive={from:progress,zoom:0,tint:(near===7&&progress>8.4?[orange,...past,orange]:[...past,orange,orange]).flat()};
 leaving();
 stage.classList.add('leaping');stage.inert=true;
 for(const type of signals)addEventListener(type,impatient,{passive:false});
 pluck(.8,30);
 return true;
};
// Runs after the page has worked out where the sculpture would be, and takes it from there.
window.warp=(dt,x,y,mobile)=>{
 watch(dt);rate=lerp(rate,rush,1-Math.exp(-dt*9));now+=dt*rate;
 if(now>=SWAP&&!swapped)swap(mobile);
 const trip=v=>(END+1)*smooth((v-GO)/(STOP-GO)),cam=trip(now),pace=(trip(now+.008)-trip(now-.008));
 const hold=(mobile?.98*width:.86*Math.min(width,height));dive.zoom=.3648*hold;
 let size=motion.size,rx=motion.rx,ry=motion.ry,rz=motion.rz,shown=true,mouth=9999;
 if(!swapped){
  // The sculpture unwinds into the ring on its way to the middle, turns to face the visitor and then flies past.
  const k=swift(now/.95),left=1-cam;
  const wrap=v=>v-6.28319*Math.round(v/6.28319);
  size=lerp(size,hold,k)/Math.max(.05,left);x=lerp(x,.5,k);y=lerp(y,.5,k);
  rx=wrap(rx)*(1-k);ry=wrap(ry)*(1-k)+Math.sin(k*Math.PI)*.5;rz+=2.6*k*k+now*now*.9;
  shown=left>.05&&size*.29<Math.hypot(width,height)/2;
  dive.deep=!shown;mouth=shown?.3648*size*swift((now-.3)/.62):9999;
  Object.assign(motion,{a:motion.mix>.5?motion.b:motion.a,b:4,mix:k,fit:lerp(motion.fit,1,k),fine:motion.fine*(1-k),framed:motion.framed*(1-ease(k*2)),pulse:0});
 }else{
  // It waits beyond the exit and grows with the approach, already on the way to its place.
  const away=END+2-cam,u=Math.max(0,now-ARRIVE),k=1-Math.exp(-4.6*u)*(Math.cos(4.4*u)+1.045*Math.sin(4.4*u));
  size*=lerp(.62,1,k)/away;x=lerp(.5,x,k);y=lerp(.5,y,k);
  ry-=3.4*(1-k);rz+=1.3*(1-k);
  shown=now>SWAP+.12;
  ground.style.opacity=ease((now-STOP)/.6);stage.classList.toggle('landing',now>STOP-.1);
  if(!rung&&now>STOP+.35){rung=true;pluck(.8,30)}
 }
 const over=cam>END-.36;
 canvas.style.display=over||now<.02?'none':'block';
 if(!over)draw(cam,mouth,pace);
 art.classList.remove('framing');
 art.style.opacity=shown?swapped?ease((now-SWAP-.12)/.3):1:0;
 art.style.left=x*width+'px';art.style.top=y*height+'px';
 art.style.transform='scale('+size/Math.min(width,height)+')';
 Object.assign(motion,{size,rx,ry,rz,show:shown,demo:false,busy:true});
 $('.meter').style.transform='scaleX('+dive.from/9*(1-smooth((now-.2)/(STOP-.2)))+')';
 move();
 if(now>ARRIVE+.72+.95){ground.style.opacity='';finish(mobile)}
};
})();
