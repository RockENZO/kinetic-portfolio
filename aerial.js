(()=>{
// Aerial: a wall of photographs from edge to edge. The ring from Now opens like a gate and grows past the edges of the window, and
// behind it the wall comes together: cut into concentric ribs, as fine as those of the tube, that turn into place one after the
// other. Under the pointer the tube closes round a photo and carries it out until it fills the window. Off it, everything goes back.
// The list and the pictures are brought over from a Pinterest board by tools/aerial.py.
if(typeof LINK==='undefined'||LINK!==2||!AERIAL)return;
const look=document.createElement('style');
look.textContent=`
.wall canvas{position:absolute;inset:0;width:100%;height:100%;opacity:1}
.wall .full{position:absolute;inset:0;background-position:center;background-size:cover}
.wall.plain::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(#0008,#0000 20%,#0000 48%,#000a)}
.tiles button{position:absolute;outline:none}
.tiles button:active{scale:1}
.words>*,.words h2,.note{text-shadow:0 0 28px #0006}
.aerial[style*='--ink'] .words *{text-shadow:none}
.note{position:absolute;left:var(--g);bottom:5.2svh;margin:0;font:600 clamp(12px,1vw,20px) 'Courier New',monospace;opacity:0;pointer-events:none;transition:opacity .5s var(--glide)}
/* The words step back for a photo, so it has the window to itself. */
.words{transition:opacity .7s var(--glide)}.quiet .words{opacity:0;transition-duration:.45s}.quiet .note{opacity:1}
`;document.head.append(look);
const words=$('.words'),wall=$('.wall'),tiles=document.createElement('div'),note=document.createElement('p');
tiles.className='tiles';note.className='note';wall.after(note);
const canvas=document.createElement('canvas');canvas.ariaHidden='true';
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,centre; // in pixels of the window, from the top left
uniform float scale,front,span,rib,hole,swirl,shown,scrim,moving;
uniform vec4 fitA,fitB; // from the window to each picture
uniform vec4 frame;uniform float corner,framed; // the photo that is coming forward: its middle and half its size
uniform sampler2D A,B;
out vec4 fragColor;
float back(float x){x-=1.;return 1.+2.2*x*x*x+1.2*x*x;} // goes a touch too far and settles, like the tube
vec3 cut(sampler2D photo,vec4 fit,vec2 d,float r,float turn,float near,float relief){
 float c=cos(turn),s=sin(turn);
 vec2 q=centre+mat2(c,s,-s,c)*d*near;
 vec3 col=texture(photo,q*fit.xy+fit.zw).rgb;
 // Each ring is a rib of the sculpture for as long as it moves, lit from the same side.
 float x=fract(r/rib)*2.-1.;vec2 n=d/max(r,1.);
 float lit=dot(n*x,vec2(-.53,-.85)),groove=smoothstep(.62,1.,abs(x));
 col*=1.+relief*(.62*lit-.62*groove);
 col+=relief*.3*pow(max(lit,0.),5.)*(.35+col);
 return col;
}
void main(){
 vec2 at=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
 vec4 o=vec4(0.);
 if(moving<.5)o=vec4(texture(B,at*fitB.xy+fitB.zw).rgb,1.);
 else if(framed>0.&&swirl<=0.){
  vec2 b=abs(at-frame.xy)-frame.zw+corner;
  float off=length(max(b,0.))+min(max(b.x,b.y),0.)-corner;
  vec3 far=texture(A,at*fitA.xy+fitA.zw).rgb*mix(1.,.38,framed);
  far*=1.-.5*framed*exp(-max(off,0.)/60.); // the frame's shadow on the wall
  o=vec4(mix(texture(B,at*fitB.xy+fitB.zw).rgb,far,clamp(off*scale+.5,0.,1.)),1.);
 }else{
  vec2 d=at-centre;float r=length(d),i=floor(r/rib),mid=(i+.5)*rib,odd=.72+.5*sin(i*1.9)+.28*sin(i*.7+1.);
  if(swirl>0.){
   // On the way into the wormhole the ribs come loose again and are wound up around the hole.
   if(r>hole){float k=swirl*exp(-max(mid-hole,0.)/(span*.55));o=vec4(cut(A,fitA,d,r,-k*k*2.6*odd-.25*swirl*swirl,1.+.25*k,min(1.,swirl*1.6)),1.);}
  }else if(r<front){
   float t=clamp((front-mid)/span,0.,1.),k=1.-back(t);
   o=vec4(cut(B,fitB,d,r,k*2.3*odd,1.-.3*(1.-t)*(1.-t),pow(1.-t,1.5)*1.15),1.);
  }
 }
 float y=at.y/size.y;
 o.rgb*=1.-.5*pow(1.-smoothstep(0.,.2,y),1.4)-scrim*pow(smoothstep(.46,.96,y),1.4);
 o*=shown;
 fragColor=o;
}`;
const names=['size','centre','scale','front','span','rib','hole','swirl','shown','scrim','moving','fitA','fitB','frame','corner','framed','A','B'];
let gl=null,uniforms,plain=false,limit=9999;
function build(){
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s)}
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){if(!gl.isContextLost())console.error('Photo shader failed:',gl.getProgramInfoLog(program));return false}
 gl.useProgram(program);uniforms=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
 gl.uniform1i(uniforms.A,0);gl.uniform1i(uniforms.B,1);gl.clearColor(0,0,0,0);limit=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 return true;
}
function start(){
 if(gl||plain)return;
 gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false});
 if(!gl||!build()){plain=true;wall.append(tiles);return}
 wall.append(canvas,tiles);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();for(const s of store.values())s.tex=null;sheet.tex=null});
 canvas.addEventListener('webglcontextrestored',()=>{build();for(const s of store.values())upload(s);sheet.key=''});
}
const sight=window.sight={ready:false,pair:null,edge:null,busy:false,step,ring,draw};
let photos=[],thumbs=[],cells=[],asked=0;
const store=new Map(); // the photos in memory at full size
const sheet={p:null,img:null,tex:null,key:'',edge:null}; // the wall, painted once for each size of the window
const file=(p,size='')=>media(`media/aerial/${size}${p.id}.webp`);
const density=()=>Math.min(2,devicePixelRatio||1,Math.sqrt(5.2e6/width/height));
function fetchPhoto(i){
 if(store.has(i))return;
 const p=photos[i],s={p,tex:null,img:null};store.set(i,s);
 // The copy from the wall stands in until the large one is there, so nobody waits for a photo to come forward.
 if(thumbs[i]){s.img=thumbs[i];upload(s)}
 const wide=Math.max(width/p.w,height/p.h)*p.w*Math.min(2,devicePixelRatio);
 const small=packed||wide<=1280*p.w/Math.max(p.w,p.h)*1.15||navigator.connection?.saveData;
 const img=new Image();img.src=file(p,small?'small/':'');
 img.decode().then(async()=>{let made=img;try{made=await createImageBitmap(img)}catch{}if(store.get(i)===s){s.img=made;s.full=true;upload(s);drawn=''}}).catch(()=>{s.full=false});
}
function upload(s){
 if(!gl||!s.img||gl.isContextLost())return;
 if(s.tex)gl.deleteTexture(s.tex);
 s.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,s.tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.img);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.MIRRORED_REPEAT);
}
function tidy(keep){
 for(const [i,s] of store)if(!keep.includes(i)){if(s.tex)gl?.deleteTexture(s.tex);if(s.img!==thumbs[i])s.img?.close?.();store.delete(i)}
}
function load(){
 if(photos.length||Date.now()-asked<8000)return;
 asked=Date.now();start();
 (packed?Promise.resolve(assets['media/aerial/list.json']):fetch('media/aerial/list.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status))).then(list=>{
  if(!list.length)return;
  photos=list;
  tiles.replaceChildren(...list.map((p,i)=>{
   const b=document.createElement('button');b.setAttribute('aria-label',p.text||`Aerial photo ${i+1} of ${list.length}`);
   // By keyboard a photo comes forward when it is reached. A press is seen to below.
   b.onfocus=()=>{if(b.matches(':focus-visible'))choose(i)};b.onblur=()=>{if(want===i&&over<0)choose(-1)};
   b.onclick=e=>{if(!e.detail)choose(want===i?-1:i)};return b;
  }));
  // The wall opens with the photos that are there after a few seconds. The others take their places as they come.
  const all=list.map((p,i)=>{const img=new Image();img.src=file(p,'mini/');return img.decode().then(()=>{thumbs[i]=img;if(sight.ready)sheet.key=''})});
  return Promise.race([Promise.allSettled(all),new Promise(done=>setTimeout(done,4000))]).then(()=>thumbs.length?0:Promise.any(all)).then(()=>{
   paint();sight.pair=pairOf(0);sight.edge=sheet.edge;sight.ready=true;sight.failed=false;dirty=true;
  });
 }).catch(()=>{photos=[];sight.failed=true;dirty=true});
}
const pairOf=i=>[paler(photos[i].tube),photos[i].tube];
const paler=hex=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(hex.slice(i,i+2),16),255,.25)).toString(16).padStart(2,'0')).join('');
// Sorts the photos into rows that fill the window: as many rows as leave the photos closest to their own proportions, and in every
// row about the same width of photos.
function arrange(){
 const gap=Math.max(3,Math.round(Math.min(width,height)*.006)),shape=photos.map(p=>Math.min(1.9,Math.max(.72,p.w/p.h))),n=shape.length;
 let best=null;
 for(let rows=1;rows<=n;rows++){
  const goal=shape.reduce((a,b)=>a+b)/rows,cost=[[0]],from=[[]];
  for(let r=1;r<=rows;r++){
   cost[r]=[];from[r]=[];
   for(let j=r;j<=n-rows+r;j++){
    cost[r][j]=Infinity;let sum=0;
    for(let i=j;i>=r;i--){sum+=shape[i-1];const c=(cost[r-1][i-1]??Infinity)+(sum-goal)**2;if(c<cost[r][j]){cost[r][j]=c;from[r][j]=i-1}}
   }
  }
  const cuts=[n];for(let r=rows;r>0;r--)cuts.unshift(from[r][cuts[0]]);
  const lines=cuts.slice(1).map((end,r)=>shape.slice(cuts[r],end)),tall=lines.map(l=>width/l.reduce((a,b)=>a+b)),total=tall.reduce((a,b)=>a+b),off=Math.abs(Math.log(total/height));
  if(!best||off<best.off)best={off,lines,tall,total};
 }
 cells=[];let y=0;const free=height-gap*(best.lines.length-1);
 best.lines.forEach((line,r)=>{
  const h=best.tall[r]/best.total*free,sum=line.reduce((a,b)=>a+b),room=width-gap*(line.length-1);let x=0;
  for(const a of line){const w=a/sum*room;cells.push({x,y,w,h});x+=w+gap}
  y+=h+gap;
 });
 [...tiles.children].forEach((b,i)=>{const c=cells[i];Object.assign(b.style,{left:c.x+'px',top:c.y+'px',width:c.w+'px',height:c.h+'px'})});
}
function paint(){
 sheet.key=[width,height].join();arrange();
 const c=document.createElement('canvas'),q=Math.min(density(),limit/width,limit/height),g=c.getContext('2d',{alpha:false});
 c.width=Math.round(width*q);c.height=Math.round(height*q);g.scale(c.width/width,c.height/height);g.imageSmoothingQuality='high';
 g.fillStyle='#10120f';g.fillRect(0,0,width,height);
 cells.forEach(({x,y,w,h},i)=>{
  const img=thumbs[i];if(!img){g.fillStyle=photos[i].tube;g.fillRect(x,y,w,h);return}
  const W=img.naturalWidth,H=img.naturalHeight,k=Math.max(w/W,h/H);
  g.drawImage(img,(W-w/k)/2,(H-h/k)/2,w/k,h/k,x,y,w,h);
 });
 // What the wall looks like where a phone's browser bars continue it.
 const dot=document.createElement('canvas'),d=dot.getContext('2d',{willReadFrequently:true});dot.width=dot.height=1;d.imageSmoothingQuality='high';
 sheet.edge=[0,.92].map(from=>{d.drawImage(c,0,c.height*from,c.width,c.height*.08,0,0,1,1);return [...d.getImageData(0,0,1,1).data].slice(0,3).map(v=>v*.55)});
 if(plain){wall.classList.add('plain');sheet.el?.remove();wall.prepend(sheet.el=c)}
 else{sheet.img=c;upload(sheet);sheet.img=null}
 drawn='';dirty=true;movedOnce=false;
}
// One photo at a time comes forward: u runs from its place on the wall to the whole window, and back the same way.
const OPEN=1.35,SHUT=.8;
let open=-1,want=-1,u=0,born=0,forward=false;
function choose(i){want=i;hand=performance.now();auto=false;movedOnce=false}
function advance(t,dt,rush){
 if(want!==open&&u===0){
  open=want;
  if(open>=0){
   fetchPhoto(open);sight.pair=pairOf(open);note.textContent=photos[open].text||'';dirty=true;born=0;
   if(!reduced.matches)pluck(1.5708,20); // the tube shivers as it closes round the photo
  }
 }
 const up=rush?u>.5:want===open&&open>=0;
 if(reduced.matches)u=up?1:0;else u=clamp(u+dt*(rush||1)/(up?OPEN:-SHUT));
 if(reduced.matches&&!up&&want!==open)movedOnce=false;
 if(u>0)born||=t;
 const out=up&&u>.12||u>.75;
 if(out!==forward){forward=out;AERIAL.classList.toggle('quiet',out);sight.edge=out?photos[open].edge:sheet.edge;dirty=true;movedOnce=false}
 sight.busy=u>0&&u<1;
}
// Left alone, the photos come forward one after the other.
const LOOK=2700,REST=700,IDLE=1600,HELD=9000;
let over=-1,entered=0,hand=0,auto=true,since=0,turn=0,spot=null;
function stride(n){for(let s=Math.max(1,Math.round(n*.38));;s++){let a=s,b=n;while(b)[a,b]=[b,a%b];if(a===1)return s}} // never the neighbour, and never one left out
function tour(t){
 const n=photos.length;
 if(reduced.matches||document.hidden||navigator.connection?.saveData){since=t;return}
 if(!auto){
  // A photo under a pointer that lies still, or opened by touch, has its time, and then the round goes on.
  if(t-hand<(want>=0?HELD:IDLE))return;
  auto=true;want=-1;since=t;
 }
 if(u>0&&u<1||want!==open&&u>0){since=t;return}
 if(u===1&&t-since>LOOK){want=-1;since=t}
 else if(u===0&&t-since>REST){want=turn++*stride(n)%n;since=t}
 if(u===0)fetchPhoto(turn*stride(n)%n);
}
const at=(x,y)=>cells.findIndex(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h);
const here=()=>sight.ready&&Math.abs(progress-AIR)<.02&&!dive;
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced.matches)return;
 // The page moving under a pointer that lies still is not a choice.
 const still=spot&&Math.hypot(e.clientX-spot[0],e.clientY-spot[1])<2;if(still)return;
 spot=[e.clientX,e.clientY];
 if(!here())return;
 const now=performance.now(),i=e.target.closest?.('.wall')?at(e.clientX,e.clientY):-1;
 hand=now;auto=false;
 if(i!==over){over=i;entered=now;if(want!==i)want=-1}
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{if(over>=0){over=-1;choose(-1)}});
let press=null;
wall.addEventListener('pointerdown',e=>{if(!e.button)press=[e.clientX,e.clientY]});
wall.addEventListener('pointercancel',()=>press=null);
wall.addEventListener('pointerup',e=>{
 if(!press||!here())return;
 const x=e.clientX-press[0],y=e.clientY-press[1],n=photos.length;press=null;
 if(e.pointerType==='mouse'&&!reduced.matches)return;
 if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.3)choose(((open<0?-(x>0):open)+(open<0&&x<0?0:x<0?1:-1)+n)%n);
 else if(Math.hypot(x,y)<10)choose(want>=0?-1:at(e.clientX,e.clientY));
});
addEventListener('keydown',e=>{
 if(!here()||e.target.matches?.('input')||$('dialog').open)return;
 const n=photos.length;
 if(e.key==='ArrowRight')choose((Math.max(open,want)+1)%n);
 if(e.key==='ArrowLeft')choose(((want>=0?want:open<0?0:open)-1+n)%n);
 if(e.key==='Escape')choose(-1);
});
// The tube in the ring's form: its middle lies at this part of its size, its inner edge at the second.
const MID=.3648,INNER=.29;
const reach=(x,y)=>Math.hypot(Math.max(x,width-x),Math.max(y,height-y)),span=()=>Math.hypot(width,height)*.5;
const mix=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),w:lerp(a.w,b.w,k),h:lerp(a.h,b.h,k)});
let held=0,lastStep=0; // how far the page has opened as drawn: who scrolls on while a photo is moving sees that end quickly
let gate={x:0,y:0,front:0,k:0},divedAt=0,frame=null;
// Where the tube stands, for work.js to draw: k is how far the page has opened, and x, y and size are the place the ring comes from.
function ring(k,x,y,size){
 if(sight.busy&&k<1&&!dive)k=held=1;
 else{held=dive||Math.abs(held-k)<.004||held<k?k:lerp(held,k,1-Math.exp(-lastStep*14));k=held}
 frame=null;
 if(k===1&&sight.busy&&!dive){
  const go=ease((u-.13)/.87)**1.25,thick=Math.max(11,Math.min(30,Math.min(width,height)*.026)),tube=thick*ease(u/.2)*(1+1.4*go),out=thick*6;
  // A photo at the edge of the window is pushed in by the tube, so the frame is whole.
  const {x:l,y:o,w:cw,h:ch}=cells[open],pad=tube*2.1,x1=Math.max(l,pad),y1=Math.max(o,pad),c={x:x1,y:y1,w:Math.min(l+cw,width-pad)-x1,h:Math.min(o+ch,height-pad)-y1};
  const to={x:-out,y:-out,w:width+out*2,h:height+out*2},r=mix(c,to,go),round=Math.min(tube*1.25,r.w/2,r.h/2),gap=tube*.94,S=Math.max(r.w,r.h)*1.12+tube*5,unit=7.84/S;
  frame={...r,c,go,round,cx:r.x+r.w/2,cy:r.y+r.h/2};
  return {x:frame.cx,y:frame.cy,size:S,turn:0,box:[(r.w/2+gap)*unit,(r.h/2+gap)*unit,(round+gap)*unit,Math.max(.001,tube*unit)],gone:tube<.4};
 }
 const e=ease(k),X=lerp(x,width/2,ease(k*1.5)),Y=lerp(y,height/2,ease(k*1.5)),base=MID*size,end=reach(X,Y)+span(),front=k===1?end:base*(end/base)**e;
 gate={x:X,y:Y,front,k};
 return {x:X,y:Y,size:Math.max(8,front/MID),turn:k*1.3,gone:(k===1||front/MID*INNER>reach(X,Y)+4)&&!dive};
}
// Called with every frame while this page is in reach.
let wide='',steady=0;
function step(p,t,dt){
 load();
 if(!sight.ready)return;
 // A new size of the window gets a new wall as soon as it stands still.
 const size=[width,height].join();if(size!==wide){wide=size;steady=t}
 if(sheet.key!==size&&t-steady>120&&!sight.busy)paint();
 const near=Math.abs(p-AIR),rest=near<.02&&!dive;lastStep=dt;
 if(rest){
  if(!auto&&over>=0&&want!==over&&t-entered>110){want=over}
  tour(t);
 }else{since=t+1100;over=-1;auto=true;if(near>.6){want=-1;u=0;open=-1}}
 if(!dive)advance(t,dt,!rest&&sight.busy?3:0);
 if(near<1)tidy([open,want,turn*stride(photos.length)%photos.length]);
 if(!dive)divedAt=0;else divedAt||=t;
}
// The drone never stands quite still. A photo that is wider or taller than the window is flown along, there and back, and the view
// leans a little with the pointer.
function flown(p,t){
 const still=reduced.matches,age=still?0:Math.max(0,t-born)/1000,go=still?.5:.5-.4*Math.cos(age*6.28319/52+.9);
 const k=Math.max(width/p.w,height/p.h)*(still?1:1.045+.03*(1-Math.exp(-age/9))),w=p.w*k,h=p.h*k,min=still?1:1.045;
 const lean=still?[0,0]:[motion.light[0]*width*.011,-motion.light[1]*height*.011];
 const free=(size,full)=>{const edge=(full-full/min)/2,room=Math.max(0,full/min-size);return edge+room*go+(full-size-2*edge-room)/2};
 return {x:-free(width,w)-lean[0],y:-free(height,h)-lean[1],w,h};
}
const fitted=(c,p)=>{const k=Math.max(c.w/p.w,c.h/p.h),w=p.w*k,h=p.h*k;return {x:c.x+(c.w-w)/2,y:c.y+(c.h-h)/2,w,h}};
const map=r=>[1/r.w,1/r.h,-r.x/r.w,-r.y/r.h];
const swollen=(r,k)=>({x:width/2+(r.x-width/2)*k,y:height/2+(r.y-height/2)*k,w:r.w*k,h:r.h*k});
let drawn='',grade=1,late=0,lastT=0,scrim=.62;
function draw(p,t){
 const k=motion.sight&&held,shown=sight.ready&&(k>0||dive&&divedAt)&&!(dive&&motion.mouth>=9999);
 motion.covered=shown&&!dive&&k===1;
 if(plain){
  if(!sight.ready)return;
  wall.style.clipPath=k===1?'':`circle(${gate.front}px at ${gate.x}px ${gate.y}px)`;
  let el=wall.querySelector('.full');
  if(u===0){el?.remove();return}
  if(!el||el.dataset.i!=open){el?.remove();el=document.createElement('div');el.className='full';el.dataset.i=open;el.style.backgroundImage=`url("${file(photos[open],'small/')}")`;sheet.el.after(el)}
  const c=cells[open],f=frame||{go:1};
  el.style.clipPath=f.go===1?'':`inset(${f.y}px ${width-f.x-f.w}px ${height-f.y-f.h}px ${f.x}px round ${f.round}px)`;
  const s=lerp(Math.max(c.w/width,c.h/height),1,f.go);
  el.style.transform=f.go===1?'':`translate(${f.cx-width/2}px,${f.cy-height/2}px) scale(${s})`;
  if(f.go<1)el.style.clipPath=`inset(${Math.max(0,height/2-f.h/2/s)}px ${Math.max(0,width/2-f.w/2/s)}px round ${f.round/s}px)`;
  return;
 }
 if(!gl)return;
 canvas.style.visibility=shown?'visible':'hidden';
 if(!shown||gl.isContextLost()){drawn='';return}
 const s=u>0&&store.get(open),back=!frame&&u<1||!s?.tex;if(!sheet.tex)return;
 const moving=dive||frame||k<1,gap=t-lastT;lastT=t;
 // Where a flight takes too long to draw, it is drawn a little coarser.
 if(moving&&gap<400){late=Math.max(0,late+(gap>30?1:-.5));if(late>8&&grade>.5){grade*=.8;late=0}}
 const q=density()*(moving?grade:1),w=Math.round(width*q),h=Math.round(height*q);
 const calm=frame?1-frame.go:back?1:0;scrim=lerp(.12,.52,calm);
 let A={x:0,y:0,w:width,h:height},B=back?A:flown(s.p,t);
 if(frame&&!back){
  const c=cells[open],z=Math.sqrt(frame.w*frame.h/c.w/c.h);
  B=mix(fitted(frame.c,s.p),B,frame.go);
  // Whatever of the frame can be seen is filled.
  const {cx,cy}=frame,grow=Math.max(1,(cx-Math.max(0,frame.x))/(cx-B.x),(Math.min(width,frame.x+frame.w)-cx)/(B.x+B.w-cx),(cy-Math.max(0,frame.y))/(cy-B.y),(Math.min(height,frame.y+frame.h)-cy)/(B.y+B.h-cy));
  B={x:cx-(cx-B.x)*grow,y:cy-(cy-B.y)*grow,w:B.w*grow,h:B.h*grow};
  // The wall comes nearer with the photo, so the others fly out past the edges.
  A={x:frame.cx-(c.x+c.w/2)*z,y:frame.cy-(c.y+c.h/2)*z,w:width*z,h:height*z};
 }else if(k<1)B=swollen(B,1+.3*(1-ease(k)));
 const key=[w,h,...map(A),...map(B),k,open,u,!!s?.full,gate.front,dive?t:0].join();if(key===drawn)return;drawn=key;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 const hole=dive?motion.mouth||0:0,centre=dive?motion.at:[gate.x,gate.y];
 gl.uniform2f(uniforms.size,width,h/q);gl.uniform1f(uniforms.scale,q);gl.uniform2f(uniforms.centre,...centre);
 gl.uniform1f(uniforms.front,gate.front);gl.uniform1f(uniforms.span,span());gl.uniform1f(uniforms.rib,Math.hypot(width,height)/62);
 gl.uniform1f(uniforms.hole,hole);gl.uniform1f(uniforms.swirl,dive?.001+ease((t-divedAt)/1050):0);
 gl.uniform1f(uniforms.shown,dive?1:ease(k/.09));gl.uniform1f(uniforms.scrim,scrim*ease(k*2-1));gl.uniform1f(uniforms.moving,moving?1:0);
 gl.uniform4f(uniforms.fitA,...map(dive?B:A));gl.uniform4f(uniforms.fitB,...map(B));
 gl.uniform1f(uniforms.framed,frame&&!back?Math.max(.001,ease(u/.3)*.45+frame.go*.55):0);
 if(frame){gl.uniform4f(uniforms.frame,frame.cx,frame.cy,frame.w/2,frame.h/2);gl.uniform1f(uniforms.corner,frame.round)}
 const front=back?sheet.tex:s.tex;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dive?front:sheet.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,front);
 gl.drawArrays(gl.TRIANGLES,0,3);
}
dirty=true;
})();
