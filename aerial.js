(()=>{
// Aerial: photographs from edge to edge, seen through the sculpture. The ring from Now opens like a gate, grows past the edges of
// the window, and behind it the photo comes together: cut into concentric ribs, as fine as those of the tube, that turn into place
// one after the other. Every change of photo is another flight through the ring, from wherever it was pressed.
// The list and the pictures are brought over from a Pinterest board by tools/aerial.py.
if(typeof LINK==='undefined'||LINK!==2||!AERIAL)return;
const arrow=d=>`<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`,look=document.createElement('style');
look.textContent=`
.wall canvas{position:absolute;inset:0;opacity:1}
.wall div{position:absolute;inset:0;background-position:center;background-size:cover}
.wall div::after{content:'';position:absolute;inset:0;background:linear-gradient(#0008,#0000 20%,#0000 48%,#000a)}
.browse{display:flex;align-items:center;justify-content:flex-end;gap:1.6vw;padding-bottom:1.1svh;font:600 clamp(11px,.94vw,19px) 'Courier New',monospace;letter-spacing:.035em}
.words>*,.words h2{text-shadow:0 0 28px #0006}
.aerial[style*='--ink'] .words *{text-shadow:none}
.browse>*{pointer-events:auto}
.browse>div{display:flex;align-items:center;gap:.9em}
.browse>div button{width:40px;height:40px}.browse #newer{margin-right:-11px}
.browse .arrow{display:block;margin:auto;width:19px;height:19px;stroke-width:1.5}
.browse span{white-space:nowrap;min-width:7ch;text-align:center;font-variant-numeric:tabular-nums}
.sheet{display:flex;gap:clamp(4px,.4vw,9px)}
.browse .sheet button{flex:none;position:relative;width:clamp(20px,2.1vw,44px);aspect-ratio:1;border-radius:clamp(4px,.45vw,9px);opacity:.62;outline:2px solid transparent;outline-offset:0;transition:opacity .6s var(--glide),outline-color .5s var(--glide),outline-offset .6s var(--glide),scale .45s var(--glide)}
.browse .sheet button[aria-current=true]{opacity:1;outline-color:currentColor;outline-offset:2px}
@media(hover:hover){.browse .sheet button:hover{opacity:1;scale:1.18}.browse button:hover{color:inherit}}
.words>p{grid-column:1/3;margin:0;font:600 clamp(12px,1vw,20px) 'Courier New',monospace}.words>p:empty{display:none}
/* Left alone, the words step back and the photo has the window to itself. */
.words{transition:opacity .9s var(--glide)}.quiet .words:not(:focus-within){opacity:0;transition-duration:1.8s}
@media(max-width:1099px){.browse .sheet{display:none}}
@media(max-aspect-ratio:9/10){.browse{justify-content:space-between;padding:.4svh 0 0}.browse>div{width:100%}.browse #older{margin-left:-11px}.browse span{margin-right:auto}.words>p{grid-column:1}}
`;document.head.append(look);
const words=$('.words'),wall=$('.wall');
words.insertAdjacentHTML('beforeend',`<div class="browse"><div class="sheet"></div><div><button id="older" aria-label="Previous photo">${arrow('M13.5 8h-11M7 3.5L2.5 8 7 12.5')}</button><span></span><button id="newer" aria-label="Next photo">${arrow('M2.5 8h11M9 3.5L13.5 8 9 12.5')}</button></div></div><p></p>`);
const sheet=$('.sheet'),text=words.querySelector('p'),count=words.querySelector('.browse span'),browse=$('.browse');
views=[...words.children];browse.style.visibility='hidden';wall.setAttribute('role','img');
const canvas=document.createElement('canvas');canvas.ariaHidden='true';
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,centre; // in pixels of the window, from the top left
uniform float scale,front,span,rib,outside,hole,swirl,shown,scrim,moving;
uniform vec4 fitA,fitB; // from the window to each photo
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
 else{
  vec2 d=at-centre;float r=length(d),i=floor(r/rib),mid=(i+.5)*rib,odd=.72+.5*sin(i*1.9)+.28*sin(i*.7+1.);
  if(swirl>0.){
   // On the way into the wormhole the ribs come loose again and are wound up around the hole.
   if(r>hole){float k=swirl*exp(-max(mid-hole,0.)/(span*.55));o=vec4(cut(A,fitA,d,r,-k*k*2.6*odd-.25*swirl*swirl,1.+.25*k,min(1.,swirl*1.6)),1.);}
  }else if(r<front){
   float t=clamp((front-mid)/span,0.,1.),k=1.-back(t);
   o=vec4(cut(B,fitB,d,r,k*2.3*odd,1.-.3*(1.-t)*(1.-t),pow(1.-t,1.5)*1.15),1.);
  }else if(outside>.5){
   // The old photo feels the ring coming: its ribs loosen just before they are passed.
   float k=1.-clamp((mid-front)/(span*.42),0.,1.);k*=k;k*=smoothstep(0.,span*.3,front);
   o=vec4(cut(A,fitA,d,r,-k*.42*odd,1.-.06*k,k),1.);
  }
 }
 float y=at.y/size.y;
 o.rgb*=1.-.5*pow(1.-smoothstep(0.,.2,y),1.4)-scrim*pow(smoothstep(.46,.96,y),1.4);
 o*=shown;
 fragColor=o;
}`;
const names=['size','centre','scale','front','span','rib','outside','hole','swirl','shown','scrim','moving','fitA','fitB','A','B'];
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
 if(!gl||!build()){plain=true;return}
 wall.append(canvas);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();for(const s of store.values())s.tex=null});
 canvas.addEventListener('webglcontextrestored',()=>{build();for(const s of store.values())upload(s);drawn=''});
}
const sight=window.sight={ready:false,pair:null,edge:null,step,ring,draw};
let photos=[],at=-1,want=-1,asked=0;
const store=new Map(); // the photos in memory: the one shown, the one before and the one after
const file=(p,size='')=>media(`media/aerial/${size}${p.id}.webp`),name=(p,i)=>p.text||`Aerial photo ${i+1} of ${photos.length}`;
const cover=p=>Math.max(width/p.w,height/p.h)*p.w; // how wide the photo stands when it fills the window
function fetchPhoto(i){
 const old=store.get(i);if(old)return old.done;
 const p=photos[i],s={p,tex:null,img:null,born:0};store.set(i,s);
 const small=packed||cover(p)*Math.min(2,devicePixelRatio)<=1280*p.w/Math.max(p.w,p.h)*1.15||navigator.connection?.saveData;
 const img=new Image();img.src=file(p,small?'small/':'');
 return s.done=img.decode().then(async()=>{s.img=img;try{s.img=await createImageBitmap(img)}catch{}if(store.get(i)===s)upload(s);return s}).catch(e=>{store.delete(i);throw e});
}
function upload(s){
 if(!gl||!s.img||gl.isContextLost())return;
 s.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,s.tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.img);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.MIRRORED_REPEAT);
}
function tidy(){
 const n=photos.length,keep=new Set([at,want,(want+1)%n,wipe?.old]);
 for(const [i,s] of store)if(!keep.has(i)){if(s.tex)gl?.deleteTexture(s.tex);s.img?.close?.();store.delete(i)}
}
function load(){
 if(photos.length||Date.now()-asked<8000)return;
 asked=Date.now();start();
 (packed?Promise.resolve(assets['media/aerial/list.json']):fetch('media/aerial/list.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status))).then(list=>{
  if(!list.length)return;
  photos=list;
  sheet.replaceChildren(...list.slice(0,14).map((p,i)=>{
   const b=document.createElement('button'),img=new Image();img.src=file(p,'mini/');img.alt='';b.append(img);b.setAttribute('aria-label',name(p,i));b.onclick=()=>{own=true;turnTo(i)};return b;
  }));
  return fetchPhoto(0).then(()=>{browse.style.visibility='';want=0;arrive(0)});
 }).catch(()=>{photos=[];sight.failed=true;dirty=true});
}
// One photo becomes the one on show.
function arrive(i){
 const p=photos[i];at=i;store.get(i).born||=performance.now();
 sight.pair=[paler(p.tube),p.tube];sight.edge=p.edge;sight.ready=true;sight.failed=false;dirty=true;
 count.textContent=num(i)+' / '+num(photos.length-1);text.textContent=p.text||'';wall.setAttribute('aria-label',name(p,i));
 [...sheet.children].forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
 if(plain){const old=[...wall.children],d=document.createElement('div');d.style.backgroundImage=`url("${file(p,packed?'small/':'')}")`;wall.append(d);old.forEach(el=>el.remove())}
}
const paler=hex=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(hex.slice(i,i+2),16),255,.25)).toString(16).padStart(2,'0')).join('');
// The flight from one photo to the next.
const FLIGHT=2300;let wipe=null;
function turnTo(i,from){
 if(!photos.length||dive)return;
 i=(i+photos.length)%photos.length;if(i===want)return;
 want=i;turn=0;
 fetchPhoto(i).then(s=>{
  if(want!==i)return;
  const old=at;
  if(reduced.matches||plain||Math.abs(progress-AIR)>.02){s.born=0;arrive(i);tidy();return}
  s.born=performance.now();wipe={old,start:performance.now(),x:from?from[0]/width:.5,y:from?from[1]/height:.5};
  arrive(i);tidy();
 },()=>{if(want===i)want=at});
}
const STAY=7500;let own=false,turn=0,stirred=0,quiet=false;
const by=(d,from)=>{own=true;turnTo(want+d,from)};
$('#older').onclick=()=>by(-1);$('#newer').onclick=()=>by(1);
const stir=()=>{stirred=performance.now()};
for(const type of ['pointermove','pointerdown','keydown','focusin'])addEventListener(type,stir,{passive:true});
let press=null;
wall.addEventListener('pointerdown',e=>{if(!e.button)press=[e.clientX,e.clientY]});
wall.addEventListener('pointercancel',()=>press=null);
wall.addEventListener('pointerup',e=>{
 if(!press)return;
 const x=e.clientX-press[0],y=e.clientY-press[1];press=null;
 if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.3)by(x<0?1:-1,[e.clientX,e.clientY]);else if(Math.hypot(x,y)<8)by(1,[e.clientX,e.clientY]);
});
addEventListener('keydown',e=>{
 if(Math.abs(progress-AIR)>.3||dive||e.target.matches?.('input')||$('dialog').open)return;
 if(e.key==='ArrowRight')by(1);if(e.key==='ArrowLeft')by(-1);
});
// The tube in the ring's form: its middle lies at this part of its size, its inner edge at the second.
const MID=.3648,INNER=.29;
const reach=(x,y)=>Math.hypot(Math.max(x,width-x),Math.max(y,height-y)),span=()=>Math.hypot(width,height)*.5;
let gate={x:0,y:0,front:0,k:0,over:false},divedAt=0;
// Where the ring stands, for work.js to draw: k is how far the page has opened, and x, y and size are the place it comes from.
function ring(k,x,y,size){
 let X=width/2,Y=height/2,turned=k*1.3,front;
 if(wipe&&k===1&&!dive){
  const u=clamp((performance.now()-wipe.start)/FLIGHT);
  X=wipe.x*width;Y=wipe.y*height;front=(reach(X,Y)+span())*ease(u)**1.35;turned+=u*2.4;
  if(u>=1)wipe=null;
 }else{
  wipe=null;
  const e=ease(k),base=MID*size,end=reach(X,Y)+span();
  X=lerp(x,X,ease(k*1.5));Y=lerp(y,Y,ease(k*1.5));front=k===1?end:base*(end/base)**e;
 }
 const now=front/MID,over=now*INNER>reach(X,Y)+4||k===1&&!wipe;
 gate={x:X,y:Y,front,k,over};
 return {x:X,y:Y,size:Math.max(8,now),turn:turned,gone:over&&!dive};
}
// Called with every frame while this page is in reach.
function step(p,t,dt){
 load();
 if(at<0)return;
 const near=Math.abs(p-AIR),rest=near<.02&&!dive;
 if(near<.7&&!navigator.connection?.saveData)fetchPhoto((want+1)%photos.length).catch(()=>{});
 if(near>.6){own=false;turn=0}
 if(!own&&!reduced.matches&&photos.length>1&&rest&&!wipe&&!document.hidden&&want===at&&!navigator.connection?.saveData)turn+=Math.min(100,dt*1000)/STAY;
 if(turn>=1){turn=0;turnTo(at+1)}
 if(!rest)stirred=t;
 const hush=rest&&!reduced.matches&&t-stirred>4200;
 if(hush!==quiet){quiet=hush;AERIAL.classList.toggle('quiet',quiet)}
 if(!dive)divedAt=0;else divedAt||=t;
}
// The drone never stands quite still. A photo that is wider or taller than the window is flown along, there and back, and the view
// leans a little with the pointer.
function fit(s,t,zoom){
 const still=reduced.matches,age=still?0:Math.max(0,t-s.born)/1000,p=s.p,go=still?.5:.1+.8*(.5-.5*Math.cos(age*6.28319/52));
 const k=Math.max(width/p.w,height/p.h)*(still?1:1.045+.075*Math.exp(-age/5))*zoom,w=p.w*k,h=p.h*k;
 const lean=still?[0,0]:[motion.light[0]*width*.011,-motion.light[1]*height*.011];
 const slack=1.045*zoom,free=(size,full)=>{const edge=(full-full/slack)/2,room=Math.max(0,full/slack-size);return edge+room*go+(full-size-2*edge-room)/2};
 const x=free(width,w)+lean[0],y=free(height,h)+lean[1];
 return [1/w,1/h,x/w,y/h];
}
let drawn='',grade=1,late=0,lastT=0,scrim=.62;
function draw(p,t){
 const k=motion.sight,show_=(k>0||dive&&divedAt)&&at>=0&&!(dive&&motion.mouth>=9999);
 motion.covered=show_&&!dive&&k===1&&!wipe;
 if(plain){
  wall.style.clipPath=k===1?'':`circle(${gate.front}px at ${gate.x}px ${gate.y}px)`;return;
 }
 if(!gl)return;
 canvas.style.visibility=show_?'visible':'hidden';
 if(!show_||gl.isContextLost()){drawn='';return}
 const s=store.get(at),old=wipe&&store.get(wipe.old);if(!s?.tex)return;
 const moving=dive||wipe||k<1,gap=t-lastT;lastT=t;
 // Where the flight takes too long to draw, it is drawn a little coarser.
 if(moving&&gap<400){late=Math.max(0,late+(gap>30?1:-.5));if(late>8&&grade>.5){grade*=.8;late=0}}
 const q=Math.min(2,devicePixelRatio||1,Math.sqrt(5.2e6/width/height))*(moving?grade:1),w=Math.round(width*q),h=Math.round(height*q);
 scrim+=((quiet?.12:.62)-scrim)*.05;
 const B=fit(s,t,1+.3*(1-ease(k))),A=old?.tex?fit(old,t,1+.1*ease((t-wipe.start)/FLIGHT)):B;
 const key=[w,h,...A,...B,k,at,!!old,scrim.toFixed(3),gate.front,dive?t:0].join();if(key===drawn)return;drawn=key;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 const hole=dive?motion.mouth||0:0,centre=dive?motion.at:[gate.x,gate.y];
 gl.uniform2f(uniforms.size,width,h/q);gl.uniform1f(uniforms.scale,q);gl.uniform2f(uniforms.centre,...centre);
 gl.uniform1f(uniforms.front,gate.front);gl.uniform1f(uniforms.span,span());gl.uniform1f(uniforms.rib,Math.hypot(width,height)/62);
 gl.uniform1f(uniforms.outside,wipe?1:0);gl.uniform1f(uniforms.hole,hole);gl.uniform1f(uniforms.swirl,dive?.001+ease((t-divedAt)/1050):0);
 gl.uniform1f(uniforms.shown,dive?1:ease(k/.09));gl.uniform1f(uniforms.scrim,scrim*ease(k*2-1));gl.uniform1f(uniforms.moving,moving?1:0);
 gl.uniform4f(uniforms.fitA,...A);gl.uniform4f(uniforms.fitB,...B);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,old?.tex||s.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.tex);
 gl.drawArrays(gl.TRIANGLES,0,3);
}
dirty=true;
})();
