(()=>{
// Back to top is a wormhole. The sculpture opens into its ring, everything on the page is drawn through it, the camera
// follows along a ribbed tunnel past the colours of all projects, and the first page assembles itself on the other side.
if(LINK!==3)return;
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
${motion.studio}float hash(float x){return fract(sin(x*91.7)*43758.5453);}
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
 // Long stretches of the wall are molten. There the ribs sink in.
 float wet=smoothstep(-.1,.45,sin(z*.9+1.1*sin(angle+z*.23)))*.95;
 float top=mix(.5+.5*cos(turns),.8,wet),slope=sin(turns)*clear*(1.-wet);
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
 if(wet>0.){
  float e=.85*sin(angle*2.+z*.55+.6*sin(z*.8+angle))+.3*sin(z*1.3-angle)+.1,blur=exp(-speed*speed*2.);
  float s=mix(.55,studio(e,.02),blur);
  vec3 metal=mix(mix(shadow,body,smoothstep(0.,.62,s)),mix(shine,vec3(1.),.42),smoothstep(.55,1.05,s));
  col=mix(col,metal*(.7+.4*lit),wet);
 }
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
// Where frames take too long the picture gets coarser step by step. The page only goes back to plain scrolling where even the
// coarsest picture stutters badly. A phone that saves power shows 30 frames a second everywhere: that is its own rhythm, not a
// sign of a slow one, so frames are held against the rhythm the page has while no effect is running.
let grade=1,slow=0,weak=false,last=0,beat=1/60,best=1,calm=0,busy=false,drew=false;
// Runs with every frame the browser shows, also where the page stands still, so a pause in scrolling never looks like a stutter.
// The time up to this frame is what the frame before it cost.
(function frame(t){
 requestAnimationFrame(frame);
 const g=(t-last)/1000,worked=drew;last=t;drew=busy;busy=false;
 if(!(g>0&&g<.4))return; // the page was away
 if(!worked){best=Math.min(best,g);if(++calm===30){beat=Math.min(.036,best);best=1;calm=0}return}
 const coarsest=grade<=.46;
 slow=Math.max(0,slow+(g>(coarsest?.075:Math.max(.027,beat*1.5))?1:-.5));
 if(slow<7)return;
 slow=0;if(coarsest)weak=true;else grade*=.8;
})(performance.now());
const sharp=()=>grade*Math.min(1,1500/Math.max(width,height))*Math.min(1.5,Math.max(1,devicePixelRatio));
function prepare(){
 if(gl||gl===null)return;
 gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false});
 if(!gl)return;
 ready=build()&&buildSheets();
 film.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
 film.addEventListener('webglcontextrestored',()=>ready=buildSheets());
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
 canvas.addEventListener('webglcontextrestored',()=>ready=build());
 art.before(canvas);stage.append(film);
}
// Nobody sees this on the first screen, so it waits like the light does.
(function later(){awake?(window.requestIdleCallback||setTimeout)(prepare):setTimeout(later,250)})();

// Timing in seconds. The camera covers END+1 radii between GO and STOP; SWAP is where the pages change places, unseen.
const END=27,GO=1,STOP=3.6,SWAP=1.95,BURST=3.02,ARRIVE=2.95;
const smooth=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10)};
let set={pieces:[]},old=null,restore=[],now=0,rate=1,rush=1,swapped=false,rung=false;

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
// Every letter, word, button and picture becomes a soft sheet: its look is painted once into a shared texture, and a small
// grid of points carries it. The points move on their own and are held together by springs, so a sheet peels, bends and
// curls the way the pull acts on it.
const film=document.createElement('canvas');film.className='warp sheets';film.ariaHidden='true';
const sheetVertex=`#version 300 es
in vec4 spot; // position on the page, thickness, opacity
in vec2 uv; in vec2 light;
uniform vec2 half_; uniform float depth,unit;
out vec2 at; out vec3 look;
void main(){
 at=uv;look=vec3(light,spot.w);
 // Where the sheet lies flat it has no edge, so it matches the page to the pixel.
 if(depth>0.)look.z*=clamp(spot.z*length(spot.xy)*unit/3.,0.,1.);
 // Each layer sits a little further down the funnel, which gives the sheet its edge.
 gl_Position=vec4(spot.xy*(1.-depth*spot.z)/half_*vec2(1.,-1.),0.,1.);
}`;
const sheetFragment=`#version 300 es
precision highp float;
uniform sampler2D art; uniform float depth; uniform vec3 edge;
in vec2 at; in vec3 look;
out vec4 fragColor;
void main(){
 vec4 c=texture(art,at);
 if(depth>0.)c.rgb=mix(c.rgb*.5,edge*c.a,.62)*(.92-.5*depth);
 else c.rgb=c.rgb*look.x+c.a*look.y*mix(vec3(1.),edge,.45);
 fragColor=c*look.z;
}`;
const WALL=[85,220]; // how bright the tunnel is at the top and the bottom of the window, of 255
const ATLAS=2048,LAYERS=7;
const paper=document.createElement('canvas'),pen=paper.getContext('2d',{willReadFrequently:false});
let sheet,sheetAt,queue=[],painted=false,cursor={x:0,y:0,row:0};
function buildSheets(){
 sheet=film.getContext('webgl2',{alpha:true,antialias:true,depth:false});
 if(!sheet)return false;
 const program=sheet.createProgram();
 for(const [type,source] of [[sheet.VERTEX_SHADER,sheetVertex],[sheet.FRAGMENT_SHADER,sheetFragment]]){
  const shader=sheet.createShader(type);
  sheet.shaderSource(shader,source);sheet.compileShader(shader);sheet.attachShader(program,shader);
 }
 sheet.linkProgram(program);
 if(!sheet.getProgramParameter(program,sheet.LINK_STATUS)){
  if(!sheet.isContextLost())console.error('Sheet shader failed:',sheet.getProgramInfoLog(program));
  return false;
 }
 sheet.useProgram(program);
 sheetAt=Object.fromEntries(['half_','depth','unit','edge'].map(name=>[name,sheet.getUniformLocation(program,name)]));
 sheet.bindBuffer(sheet.ARRAY_BUFFER,sheet.createBuffer());
 [['spot',4,0],['uv',2,16],['light',2,24]].forEach(([name,n,from])=>{
  const slot=sheet.getAttribLocation(program,name);
  sheet.enableVertexAttribArray(slot);sheet.vertexAttribPointer(slot,n,sheet.FLOAT,false,32,from);
 });
 sheet.pixelStorei(sheet.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 sheet.enable(sheet.BLEND);sheet.blendFunc(sheet.ONE,sheet.ONE_MINUS_SRC_ALPHA);
 sheet.clearColor(0,0,0,0);
 return true;
}
// Paints an element as the browser shows it: backgrounds, borders, pictures, icons and text.
function paint(el,home,ink){
 const s=getComputedStyle(el),b=el.getBoundingClientRect(),x=b.left-home.left,y=b.top-home.top;
 if(s.display==='none')return;
 const solid=v=>v&&v!=='transparent'&&!/, 0\)$|\/ 0\)$/.test(v);
 pen.save();
 if(el!==home.el)pen.globalAlpha*=+s.opacity;
 if(el!==home.el&&s.filter!=='none'||el===home.el&&s.filter!=='none')pen.filter=s.filter;
 const round=()=>{const r=s.borderTopLeftRadius,v=r.endsWith('%')?parseFloat(r)/100*b.width:parseFloat(r)||0;pen.beginPath();
  if(pen.roundRect)pen.roundRect(x,y,b.width,b.height,Math.min(v,b.width/2,b.height/2));else pen.rect(x,y,b.width,b.height)};
 if(solid(s.backgroundColor)){round();pen.fillStyle=s.backgroundColor;pen.fill()}
 if(el.matches('img,video,canvas')){
  const w=el.naturalWidth||el.videoWidth||el.width,h=el.naturalHeight||el.videoHeight||el.height;
  if(w){const k=Math.max(b.width/w,b.height/h);round();pen.clip();pen.drawImage(el,x+(b.width-w*k)/2,y+(b.height-h*k)/2,w*k,h*k)}
 }else if(el.matches('svg')){
  const [vx,vy,vw]=el.getAttribute('viewBox').split(' ').map(Number),k=b.width/vw;
  pen.translate(x-vx*k,y-vy*k);pen.scale(k,k);
  for(const shape of el.children){
   const look=getComputedStyle(shape);if(+look.opacity<.2)continue;
   pen.save();pen.globalAlpha*=+look.opacity;
   if(shape.matches('rect')){
    const a=n=>+shape.getAttribute(n),turn=parseFloat((shape.getAttribute('transform')||'').slice(7))||0;
    pen.rotate(turn/57.29578);pen.fillStyle=shape.matches('.lit')?look.fill:ink||s.color;pen.fillRect(a('x'),a('y'),a('width'),a('height'));
   }else{
    const line=new Path2D(shape.getAttribute('d'));
    if(look.fill==='none'){pen.strokeStyle=ink||s.color;pen.lineWidth=parseFloat(look.strokeWidth)||2;pen.stroke(line)}else{pen.fillStyle=ink||s.color;pen.fill(line)}
   }
   pen.restore();
  }
 }else for(const node of el.childNodes){
  if(node.nodeType===1)paint(node,home,ink&&!node.matches('sup')?ink:'');
  else if(node.nodeType===3&&node.data.trim()){
   const range=document.createRange();range.selectNodeContents(node);
   const r=range.getBoundingClientRect(),wide=el.offsetWidth?b.width/el.offsetWidth:1;
   const text=node.data.replace(/[ \n]+/g,' ').replace(node.previousSibling?/ $/:/^ | $/g,'');
   pen.save();
   pen.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;pen.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;
   pen.fillStyle=ink||s.color;pen.textBaseline='alphabetic';
   const m=pen.measureText('H'),up=m.fontBoundingBoxAscent,down=m.fontBoundingBoxDescent;
   pen.translate(r.left-home.left,r.top-home.top+(r.height-up-down)/2+up);pen.scale(el.closest('h1')?1.12:wide>1.01||wide<.99?wide:1,1);
   pen.fillText(s.textTransform==='uppercase'?text.toUpperCase():text,0,0);
   pen.restore();
  }
 }
 const line=parseFloat(s.borderLeftWidth);
 if(line&&s.borderLeftStyle!=='none'){round();pen.strokeStyle=s.borderLeftColor;pen.lineWidth=line;pen.stroke()}
 pen.restore();
}
function shelve(p,q){
 // Leaves a margin, because letters reach a little beyond their boxes.
 const b=p.el.getBoundingClientRect(),m=Math.min(14,4+b.height*.05),big=Math.min(1,620/Math.max(b.width,b.height));
 const k=q*big,w=Math.ceil((b.width+2*m)*k),h=Math.ceil((b.height+2*m)*k);
 if(cursor.x+w+2>ATLAS){cursor.x=0;cursor.y+=cursor.row+2;cursor.row=0}
 if(cursor.y+h>ATLAS){p.uv=[0,0,0,0];return}
 pen.save();pen.setTransform(k,0,0,k,cursor.x+m*k,cursor.y+m*k);
 paint(p.el,{left:b.left,top:b.top,el:p.el},swapped&&p.el.closest('header')?'rgb('+(window.sky?.ink||[22,22,19])+')':'');
 pen.restore();
 p.uv=[cursor.x/ATLAS,cursor.y/ATLAS,w/ATLAS,h/ATLAS];
 cursor.x+=w+2;cursor.row=Math.max(cursor.row,h);
}
// A few pieces are painted per frame, so no frame has to wait for all of them.
function paintSome(){
 const q=Math.min(2,Math.max(1.25,devicePixelRatio))*(width>1700?.8:1);
 for(let n=0;n<6&&queue.length;n++)shelve(queue.shift(),q);
 if(queue.length)return;
 sheet.bindTexture(sheet.TEXTURE_2D,set.texture=sheet.createTexture());
 sheet.texParameteri(sheet.TEXTURE_2D,sheet.TEXTURE_MIN_FILTER,sheet.LINEAR_MIPMAP_LINEAR);
 sheet.texParameteri(sheet.TEXTURE_2D,sheet.TEXTURE_WRAP_S,sheet.CLAMP_TO_EDGE);sheet.texParameteri(sheet.TEXTURE_2D,sheet.TEXTURE_WRAP_T,sheet.CLAMP_TO_EDGE);
 sheet.texImage2D(sheet.TEXTURE_2D,0,sheet.RGBA,sheet.RGBA,sheet.UNSIGNED_BYTE,paper);sheet.generateMipmap(sheet.TEXTURE_2D);
 painted=set.ready=true;
}
function collect(list){
 const X=width/2,Y=height/2,unit=Math.min(width,height);
 const pieces=list.filter(el=>el&&el.offsetParent!==null).map((el,i)=>{
  const box=el.getBoundingClientRect(),m=Math.min(14,4+box.height*.05),w=(box.width+2*m)/unit,h=(box.height+2*m)/unit;
  const X0=(box.left+box.width/2-X)/unit,Y0=(box.top+box.height/2-Y)/unit;
  el.style.transition='none';el.style.willChange='transform';if(swapped)el.style.visibility='hidden';
  // Bigger pieces are heavier. The grid has more points along the longer side.
  const mass=Math.sqrt(box.width*box.height)/unit,small=mass<.045,nx=small?4:Math.max(4,Math.min(9,Math.round(w/.05)+2)),ny=small?3:Math.max(3,Math.min(7,Math.round(h/.05)+2));
  const n=nx*ny,p={el,i,mass,nx,ny,n,X:X0,Y:Y0,w,h,far:Math.hypot(X0,Y0),alpha:swapped?1:+getComputedStyle(el).opacity,free:0,done:false,bend:0,uv:null,links:[]};
  for(const key of ['x','y','z','vx','vy','vz','hx','hy','state'])p[key]=new Float32Array(n);
  let near=1e9,far=0;
  for(let k=0;k<n;k++){
   p.hx[k]=X0+w*(k%nx/(nx-1)-.5);p.hy[k]=Y0+h*((k/nx|0)/(ny-1)-.5);
   const d=Math.hypot(p.hx[k],p.hy[k]);near=Math.min(near,d);far=Math.max(far,d);
  }
  p.x.set(p.hx);p.y.set(p.hy);p.deep=far-near;p.sunk=0;
  // The radius at which it will circle in the tunnel. Big pieces keep further out.
  p.ring=Math.max(Math.min(.3,mass*.6),.1+.22*((i*.618)%1));
  // How far each point lies behind the edge that faces the hole.
  p.late=Float32Array.from(p.hx,(v,k)=>(Math.hypot(v,p.hy[k])-near)/(far-near||1));
  const tie=(a,b,soft)=>p.links.push([a,b,Math.hypot(p.hx[a]-p.hx[b],p.hy[a]-p.hy[b]),soft]);
  for(let r=0;r<ny;r++)for(let c=0;c<nx;c++){
   const k=r*nx+c;
   if(c<nx-1)tie(k,k+1,1);if(r<ny-1)tie(k,k+nx,1);
   if(c<nx-1&&r<ny-1){tie(k,k+nx+1,.5);tie(k+1,k+nx,.5)}
   if(c<nx-2)tie(k,k+2,.35);if(r<ny-2)tie(k,k+2*nx,.35);
  }
  return p;
 });
 paper.width=paper.height=ATLAS;cursor={x:0,y:0,row:0};queue=[...pieces];painted=false;
 // The grids are drawn finer than they are simulated.
 let vertices=0;const index=[];
 for(const p of pieces){
  const f=p.mass<.045?3:4;p.fx=(p.nx-1)*f+1;p.fy=(p.ny-1)*f+1;p.fine=f;p.at=vertices;
  for(let r=0;r<p.fy-1;r++)for(let c=0;c<p.fx-1;c++){const a=vertices+r*p.fx+c,b=a+p.fx;index.push(a,b,a+1,b,b+1,a+1)}
  p.first=index.length-(p.fx-1)*(p.fy-1)*6;p.count=(p.fx-1)*(p.fy-1)*6;
  vertices+=p.fx*p.fy;
 }
 set={pieces,cells:sheet.createBuffer(),drawn:new Float32Array(vertices*8),ready:false,live:0};
 sheet.bindBuffer(sheet.ELEMENT_ARRAY_BUFFER,set.cells);
 sheet.bufferData(sheet.ELEMENT_ARRAY_BUFFER,new Uint32Array(index),sheet.STATIC_DRAW);
}
function clear(){
 for(const {el} of set.pieces)for(const key of ['transform','visibility','transition','willChange'])el.style[key]='';
 for(const back of restore)back();
 restore=[];
}
function discard(group){if(group?.cells){sheet.deleteBuffer(group.cells);if(group.texture)sheet.deleteTexture(group.texture)}}
const top=()=>all('.brand,.tally,.clock,nav>*');
function leaving(){
 const list=NOW&&progress>8.4&&progress<9.5
  ?[...all('.now>small'),...split($('.now h2')),...all('.now h2>span:last-child'),...all('.feeds button>*,.origin>*,.reading>small,.reading>strong,.reading>em')]
  :AERIAL&&Math.abs(progress-AIR)<.5
  ?[...all('.aerial small'),...split($('.aerial h2')),...all('.board')]
  :progress>8.4
  ?[...all('.about small'),...split($('.about p'),true),...all('.about .links>*,.return')]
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
const strength=()=>.085*swift((clock-.26)/.6)*(1+Math.min(48,(clock/.56)**4));
// Things look smaller the deeper they are in the tunnel.
const depthSize=far=>Math.min(1,far/.42+.03);
// A very large piece, such as a recording, is folded down further so it does not hide the others.
const sizeAt=(p,far)=>depthSize(far)*lerp(1,Math.min(1,.21/p.mass),p.caught||0);
function middle(p){let X=0,Y=0;for(let k=0;k<p.n;k++){X+=p.x[k];Y+=p.y[k]}return [X/p.n,Y/p.n]}
// Springs hold a sheet together. They give way to being pulled long, but push back firmly, so it keeps its width.
function hold(p,size,force){
 const {x,y,vx,vy,state}=p,stiff=p.nx+p.ny;
 for(const [a,b,rest,soft] of p.links){
  if(!state[a]&&!state[b])continue;
  const dx=x[b]-x[a],dy=y[b]-y[a],d=Math.hypot(dx,dy)||1e-5;
  const want=rest*(size||lerp(1,sizeAt(p,(Math.hypot(x[a],y[a])+Math.hypot(x[b],y[b]))/2),p.sunk)),over=d/want-1;
  const pull=(over>0?over>1.1?60*over+260*(over-1.1):60*over:320*over)*soft*stiff*want/d;
  const rub=((vx[b]-vx[a])*dx+(vy[b]-vy[a])*dy)/(d*d)*8*soft,f=Math.max(-900,Math.min(900,pull+rub))*STEP*force;
  if(state[a]){vx[a]+=dx*f;vy[a]+=dy*f}
  if(state[b]){vx[b]-=dx*f;vy[b]-=dy*f}
 }
}
function fall(p,g){
 const {x,y,vx,vy,state,n}=p;
 // Pieces cling to the page. They tremble as the pull grows, then peel off from the edge that faces the hole.
 const grip=.34+1.5*Math.min(.26,p.mass)+.1*(p.i*7%5)/5;
 p.strain=g/(p.far*p.far+.012)/grip;
 // Whatever has fallen in keeps circling in the tunnel, ahead of the camera. Just before the exit it is drawn together.
 const [X,Y]=middle(p),squeeze=ease((clock-BURST+.3)/.28),ring=p.ring*(1-.42*squeeze);
 if(p.orbit===undefined&&p.free&&Math.hypot(X,Y)<p.ring*1.25){
  p.orbit=clock;
  // The ring feels what it swallows.
  if(clock-lastTug>.11&&clock<GO+.5){lastTug=clock;pluck(-Math.atan2(Y,X)-motion.rz,9+60*Math.min(.4,p.mass))}
 }
 const caught=p.caught=p.orbit===undefined?0:ease((clock-p.orbit)/(.24+1.3*p.mass)),spin=2.5/Math.sqrt(p.ring)*(1+1.1*squeeze);
 p.sunk=ease((clock-(p.since??clock))/.35);
 const thick=p.deep*sizeAt(p,ring);
 for(let k=0;k<n;k++){
  const far=Math.hypot(x[k],y[k])||1e-4,a=g/(far*far+.02);
  if(!state[k]){
   if(a<grip*(1+1.15*p.late[k])&&p.free<n*.7)continue;
   state[k]=1;p.free++;p.since??=clock;
  }
  // The hole turns and drags everything round with it, the inside faster than the outside. This is what winds a sheet up.
  const ux=x[k]/far,uy=y[k]/far,across=-vx[k]*uy+vy[k]*ux,out=vx[k]*ux+vy[k]*uy;
  const wantAcross=lerp(.8*Math.sqrt(a*far),spin*far*(ring/far)**.35,caught);
  const wantFar=ring+(p.late[k]-.5)*thick;
  const inward=lerp(a+.6*out,across*across/far+(far-wantFar)*150+16*out,caught),drag=(wantAcross-across)*(6+4*caught);
  vx[k]+=(-inward*ux-drag*uy)*STEP;vy[k]+=(-inward*uy+drag*ux)*STEP;
 }
 if(!p.free)return;
 hold(p,0,1);
 for(let k=0;k<n;k++)if(state[k]){
  const v=Math.hypot(vx[k],vy[k]),cap=v>5?5/v:1;vx[k]*=cap;vy[k]*=cap;
  x[k]+=vx[k]*STEP;y[k]+=vy[k]*STEP;
 }
}
// The exit spits everything out at once. The sheets fly towards the visitor and outwards, still bent, until each is caught by
// a spring at its own place, one point after the other. That unrolls it, lets it overshoot a little and lie flat.
function land(p){
 const start=BURST+.13*((p.i*.618)%1);
 if(clock<start)return fall(p,1);
 const {x,y,z,vx,vy,vz,hx,hy,n}=p;
 if(!p.thrown){
  p.thrown=true;
  const [X,Y]=middle(p),far=Math.hypot(X,Y)||1,deep=1/sizeAt(p,far);
  for(let k=0;k<n;k++){
   x[k]*=deep;y[k]*=deep;z[k]=deep-1;
   vx[k]=vx[k]*1.1+X/far*1.7;vy[k]=vy[k]*1.1+Y/far*1.7;vz[k]=-7*z[k]-4;
  }
 }
 const w=13.5-Math.min(4,p.mass*12),age=clock-start,order=.06+.26*p.i/set.pieces.length;
 let rest=0,down=0,grabbed=0;
 for(let k=0;k<n;k++){
  const m=ease((age-order-p.late[k]*(.04+Math.min(.1,p.mass*.4)))/.34),c=lerp(4,1.42*w,m);
  grabbed+=m/n;
  vx[k]+=((hx[k]-x[k])*w*w*m-c*vx[k])*STEP;vy[k]+=((hy[k]-y[k])*w*w*m-c*vy[k])*STEP;
  vz[k]+=(-z[k]*110-lerp(11,18,m)*vz[k])*STEP;
  x[k]+=vx[k]*STEP;y[k]+=vy[k]*STEP;z[k]+=vz[k]*STEP;
  if(z[k]<-.3){z[k]=-.3;vz[k]*=-.2}
  const off=Math.abs(x[k]-hx[k])+Math.abs(y[k]-hy[k])+Math.abs(z[k]);
  if(off<.02)down++;
  if(off<.001&&Math.abs(vx[k])+Math.abs(vy[k])+Math.abs(vz[k])<.03)rest++;
 }
 if(grabbed<.98)hold(p,1,1-grabbed);
 if(!p.felt&&down>n/2){
  // A heavy piece arriving shakes what already sits next to it, the near side more.
  p.felt=true;
  if(p.mass>.12)for(const o of set.pieces)if(o!==p&&o.felt&&!o.done)for(let k=0;k<o.n;k++){
   const X=o.hx[k]-p.X,Y=o.hy[k]-p.Y,d=Math.hypot(X,Y)+.05,hit=Math.min(.6,.03*p.mass/(d*d)/(1+6*o.mass));
   if(d<.6){o.vx[k]+=X/d*hit;o.vy[k]+=Y/d*hit;o.vz[k]+=hit*4}
  }
 }
 if(rest===n)p.done=true;
}
// Inside the tunnel the pieces of the old page turn into those of the new one, each taking over the place and swing of another.
function takeOver(){
 set.live=clock;
 set.pieces.forEach((p,i)=>{
  const from=old.pieces[i%old.pieces.length],[X,Y]=middle(from),angle=Math.atan2(Y,X)+(i>=old.pieces.length?2.4:0);
  p.ring=Math.max(p.mass*.55,from.ring);p.since=p.orbit=clock-1;p.sunk=p.caught=1;p.free=p.n;p.state.fill(1);
  const far=Math.max(.05,Math.hypot(X,Y)),s=sizeAt(p,far),spin=2.5/Math.sqrt(p.ring),home=Math.atan2(p.Y,p.X),c=Math.cos(angle-home),d=Math.sin(angle-home);
  for(let k=0;k<p.n;k++){
   const x=(p.hx[k]-p.X)*s,y=(p.hy[k]-p.Y)*s;
   p.x[k]=Math.cos(angle)*far+x*c-y*d;p.y[k]=Math.sin(angle)*far+x*d+y*c;p.vx[k]=-p.y[k]*spin;p.vy[k]=p.x[k]*spin;
  }
 });
}
// Catmull-Rom weights for the finer grid.
const curves={};
for(const f of [3,4])curves[f]=Array.from({length:f+1},(_,i)=>{const t=i/f;return [(-t+2*t*t-t*t*t)/2,(2-5*t*t+3*t*t*t)/2,(t+4*t*t-3*t*t*t)/2,(t*t*t-t*t)/2]});
const fineX=new Float32Array(2048),fineY=new Float32Array(2048),fineZ=new Float32Array(2048),lift=new Float32Array(2048);
function shape(p,drawn,fade){
 const {nx,ny,fx,fy,fine,x,y,z,uv}=p,table=curves[fine];
 // How far the sheet is from lying flat on its page. Shading, ripple and thickness all grow out of this, so nothing jumps.
 const bend=ease((clock-p.since)/.35);
 p.near=0;
 for(let r=0;r<fy;r++){
  const R=Math.min(ny-2,r/fine|0),wr=table[r-R*fine];
  for(let c=0;c<fx;c++){
   const C=Math.min(nx-2,c/fine|0),wc=table[c-C*fine];
   let X=0,Y=0,Z=0,off=0;
   for(let j=0;j<4;j++){
    const row=R+j-1,J=Math.max(0,Math.min(ny-1,row))*nx;
    for(let i=0;i<4;i++){
     const col=C+i-1,k=J+Math.max(0,Math.min(nx-1,col)),w=wr[j]*wc[i];
     // Beyond the border the sheet goes on straight.
     let px=x[k],py=y[k];
     if(col<0){px=2*px-x[k+1];py=2*py-y[k+1]}else if(col>=nx){px=2*px-x[k-1];py=2*py-y[k-1]}
     if(row<0){px+=x[k]-x[k+nx];py+=y[k]-y[k+nx]}else if(row>=ny){px+=x[k]-x[k-nx];py+=y[k]-y[k-nx]}
     X+=px*w;Y+=py*w;Z+=z[k]*w;
     if(p.thrown)off+=(Math.abs(x[k]-p.hx[k])+Math.abs(y[k]-p.hy[k])+Math.abs(z[k]))*w;
    }
   }
   const k=r*fx+c,up=p.thrown?Math.min(1,Math.max(0,off)*3.2):bend;
   if(p.thrown){const s=1/(1+Z);X*=s;Y*=s}
   fineX[k]=X;fineY[k]=Y;lift[k]=up;
   const far=Math.hypot(X,Y),u=c/(fx-1),v=r/(fy-1);p.near=Math.max(p.near,far);
   // Height above the page: down the tunnel, plus a ripple that runs through the loose cloth.
   fineZ[k]=(p.thrown?-Z*.12:-.05*bend/(far+.12))+.017*up*Math.min(1,far*4)*Math.sin(4.2*(u*p.w*1.3+v*p.h)/(.1+p.mass)-clock*11+p.i);
  }
 }
 const thick=Math.min(.034,.18*Math.max(.004,Math.min(p.w,p.h)-.02));
 let o=p.at*8;
 for(let r=0;r<fy;r++)for(let c=0;c<fx;c++){
  const k=r*fx+c,a=c?k-1:k,b=c<fx-1?k+1:k,d=r?k-fx:k,e=r<fy-1?k+fx:k,up=lift[k];
  const ax=fineX[b]-fineX[a],ay=fineY[b]-fineY[a],az=fineZ[b]-fineZ[a],bx=fineX[e]-fineX[d],by=fineY[e]-fineY[d],bz=fineZ[e]-fineZ[d];
  let X=ay*bz-az*by,Y=az*bx-ax*bz,Z=ax*by-ay*bx;const l=(Z<0?-1:1)*(Math.hypot(X,Y,Z)||1);X/=l;Y/=l;Z/=l;
  // The same light as on the tube, from the upper left.
  const lit=Math.max(0,-.42*X-.62*Y+.66*Z)/.66,gloss=Math.max(0,-.25*X-.4*Y+.88*Z)**22;
  drawn[o]=fineX[k];drawn[o+1]=fineY[k];drawn[o+2]=up*thick/Math.max(.04,Math.hypot(fineX[k],fineY[k]));drawn[o+3]=fade*lerp(p.alpha,1,up);
  drawn[o+4]=uv[0]+uv[2]*c/(fx-1);drawn[o+5]=uv[1]+uv[3]*r/(fy-1);
  drawn[o+6]=1+up*(.35+.75*Math.min(1.18,lit)-1);drawn[o+7]=up*(.03+.26*gloss);
  o+=8;
 }
}
function move(cam){
 while(clock+STEP<=now){
  clock+=STEP;
  const g=strength();
  if(old&&(!set.live||clock<set.live+.4))for(const p of old.pieces)fall(p,g);
  if(!swapped)for(const p of set.pieces)fall(p,g);
  else if(set.live)for(const p of set.pieces)if(!p.done)land(p);
 }
 if(!painted){paintSome();if(painted&&swapped)takeOver()}
 const unit=Math.min(width,height),mixed=set.live?ease((clock-set.live)/.38):0;
 for(const p of set.pieces){
  const s=p.el.style,now_=!swapped&&!p.free?0:p.done?2:1;
  if(!now_){
   const q=Math.max(0,(p.strain||0)-.3)*.0034*unit;
   s.transform=q?`translate(${(q*Math.sin(now*83+p.i*2.1)).toFixed(2)}px,${(q*Math.cos(now*71+p.i*3.7)).toFixed(2)}px)`:'';
  }else if(p.shown!==now_){s.transform='';s.visibility=now_===2?'':'hidden'}
  p.shown=now_;
 }
 const q=Math.min(2,Math.max(1.25,devicePixelRatio))*grade*Math.min(1,2600/(Math.max(width,height)*Math.min(2,devicePixelRatio))),w=Math.round(width*q),h=Math.round(height*q);
 if(film.width!==w||film.height!==h){film.width=w;film.height=h}
 sheet.viewport(0,0,w,h);sheet.clear(sheet.COLOR_BUFFER_BIT);
 film.style.display='block';
 sheet.uniform1f(sheetAt.unit,unit);sheet.uniform2f(sheetAt.half_,width/2/unit,height/2/unit);
 // The edges of the sheets catch the colour of the tunnel around them.
 const tints=dive.tint.length/3,at=clamp((cam+1.5)/END)*(tints-1),i=Math.min(tints-2,at|0);
 sheet.uniform3fv(sheetAt.edge,[0,1,2].map(c=>lerp(dive.tint[i*3+c],dive.tint[i*3+3+c],at-i)));
 if(old&&mixed<1)render(old,1-mixed);
 if(!swapped)render(set,1);else if(set.live)render(set,mixed);
}
function render(group,fade){
 const show=group.pieces.filter(p=>p.free&&!p.done&&p.uv);
 if(!show.length||!group.ready)return;
 for(const p of show)shape(p,group.drawn,fade);
 sheet.bindTexture(sheet.TEXTURE_2D,group.texture);sheet.bindBuffer(sheet.ELEMENT_ARRAY_BUFFER,group.cells);
 sheet.bufferData(sheet.ARRAY_BUFFER,group.drawn,sheet.DYNAMIC_DRAW);
 // Deep pieces first, and each from its back layer to its face, so they cover each other properly.
 show.sort((a,b)=>a.thrown||b.thrown?b.z[0]-a.z[0]:a.near-b.near);
 for(const p of show)for(let k=LAYERS-1;k>=0;k--){
  sheet.uniform1f(sheetAt.depth,k/(LAYERS-1));
  sheet.drawElements(sheet.TRIANGLES,p.count,sheet.UNSIGNED_INT,p.first*4);
 }
}
function swap(mobile){
 swapped=true;clear();discard(old);old=set;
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
 clear();discard(old);discard(set);old=null;set={pieces:[]};dive=null;shown='';if(scrollY>1)scrollTo(0,0);canvas.style.display=film.style.display='none';
 stage.classList.remove('leaping','landing');stage.inert=false;dirty=true;
 for(const type of signals)removeEventListener(type,impatient);
}
// A phone's toolbar coming or going is no reason to stop: only a page that really changed its size is.
addEventListener('resize',()=>{if(dive&&(width!==dive.wide||height!==dive.tall))finish(width/height<=.9)});
// Runs while the ring comes closer. Everything follows the page, so it plays backwards on the way out.
let shown='';
window.enter=(p,mobile,dt)=>{
 const on=p>1.03&&p<1.985&&ready&&!weak&&index>=0;
 if(!on){if(shown){shown='';canvas.style.display='none'}return}
 const state=[p.toFixed(4),width,height,index].join();
 if(state===shown)return;
 busy=true;shown=state;canvas.style.display='block';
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
 dive={word:motion.b===6&&motion.mix,wide:width,tall:height,from:progress,zoom:0,tint:(near===7&&progress>8.4?[orange,...past,orange]:[...past,orange,orange]).flat()};
 leaving();
 stage.classList.add('leaping');stage.inert=true;
 for(const type of signals)addEventListener(type,impatient,{passive:false});
 pluck(.8,30);
 return true;
};
// Runs after the page has worked out where the sculpture would be, and takes it from there.
window.warp=(dt,x,y,mobile)=>{
 busy=true;rate=lerp(rate,rush,1-Math.exp(-dt*9));now+=dt*rate;
 if(now>=SWAP&&!swapped)swap(mobile);
 const trip=v=>(END+1)*smooth((v-GO)/(STOP-GO)),cam=trip(now),pace=(trip(now+.008)-trip(now-.008));
 const hold=(mobile?.98*width:.86*Math.min(width,height));dive.zoom=.3648*hold;
 let size=motion.size,rx=motion.rx,ry=motion.ry,rz=motion.rz,shown=true,mouth=9999;
 if(!swapped){
  // The sculpture unwinds into the ring on its way to the middle, turns to face the visitor and then flies past.
  const k=swift(now/1.05),left=1-cam;
  const wrap=v=>v-6.28319*Math.round(v/6.28319);
  size=lerp(size,hold,k)/Math.max(.05,left);x=lerp(x,.5,k);y=lerp(y,.5,k);
  rx=wrap(rx)*(1-k);ry=wrap(ry)*(1-k)+Math.sin(k*Math.PI)*.5*(dive.word?0:1);
  let whole=1;
  if(dive.word){
   // The thread runs back into its ring first. The ring, not the word, is what flies to the middle and turns.
   const back=dive.word*(1-ease(now/.6)),grown=ease((now-.36)/.46),[X,Y,small]=motion.word.coil,at=(g,size,turn)=>{const a=X*(1-g)*size/7.84,b=Y*(1-g)*size/7.84;return [(a*Math.cos(turn)-b*Math.sin(turn))/width,-(a*Math.sin(turn)+b*Math.cos(turn))/height]};
   const from=at(0,motion.size,rz),turn=rz+(2.6*k*k+now*now*.9)*(1-back),to=at(grown,size,turn);whole=lerp(small,1,grown);
   x=lerp(motion.at[0]/width+from[0],.5,k)-to[0];y=lerp(motion.at[1]/height+from[1],.5,k)-to[1];rz=turn;
   Object.assign(motion,{a:6,b:6,mix:back,grown,thin:1});
  }else rz+=2.6*k*k+now*now*.9;
  // From a photograph the ring comes back in from beyond the edges of the window.
  shown=left>.05&&(k<.8||size*.29<Math.hypot(width,height)/2);
  dive.deep=!shown;mouth=shown?.3648*whole*Math.min(size,hold/left)*swift((now-(dive.word?.46:.3))/.6):9999;
  if(!dive.word)Object.assign(motion,{a:motion.mix>.5?motion.b:motion.a,b:4,mix:k,fit:lerp(motion.fit,1,k),fine:motion.fine*(1-k),thin:(motion.thin||0)*(1-k),framed:motion.framed*(1-ease(k*2)),pulse:0});
 }else{
  // It waits beyond the exit and grows with the approach, already on the way to its place.
  const away=END+2-cam,u=Math.max(0,now-ARRIVE),k=1-Math.exp(-4.6*u)*(Math.cos(4.4*u)+1.045*Math.sin(4.4*u));
  size*=lerp(.62,1,k)/away;x=lerp(.5,x,k);y=lerp(.5,y,k);
  ry-=3.4*(1-k);rz+=1.3*(1-k);
  shown=now>SWAP+.12;
  ground.style.opacity=ease((now-STOP)/.6)*.25;stage.classList.toggle('landing',now>STOP-.1);
  if(!rung&&now>BURST+.05){rung=true;pluck(.8,30)}
 }
 motion.mouth=swapped?0:mouth;
 const over=cam>END-.36;
 canvas.style.display=over||now<.02?'none':'block';
 if(!over)draw(cam,mouth,pace);
 // The browser's bars take the colour of the wall that is flying past.
 const tints=dive.tint.length/3,at=clamp((cam-.7)/(END-1))*(tints-1),i=Math.min(tints-2,at|0),out=ease((cam-END+3.4)/2.6);
 motion.edge=over?null:!shown||swapped?WALL.map((far,end)=>[0,1,2].map(c=>lerp(Math.min(255,lerp(dive.tint[i*3+c],dive.tint[i*3+3+c],ease((at-i-.3)/.4))*far),(window.sky?.edge[end]||CREAM)[c],out))):null;
 art.classList.remove('framing');
 art.style.opacity=shown?swapped?ease((now-SWAP-.12)/.3):1:0;
 art.style.left=x*width+'px';art.style.top=y*height+'px';
 art.style.transform='scale('+size/Math.min(width,height)+')';
 Object.assign(motion,{size,rx,ry,rz,at:[x*width,y*height],show:shown,demo:false,busy:true});
 $('.meter').style.transform='scaleX('+dive.from/LAST*(1-smooth((now-.2)/(STOP-.2)))+')';
 move(cam);
 if(now>BURST+.3&&set.live&&set.pieces.every(p=>p.done)||now>BURST+2.2){ground.style.opacity='';finish(mobile)}
};
})();
