(()=>{
// Aerial: a wall of photographs from edge to edge. The ring from Now opens like a gate and grows past the edges of the window, and
// behind it the wall comes together: cut into concentric ribs, as fine as those of the tube, that turn into place one after the
// other. Under the pointer the tube closes round a photo and lifts it off the wall a little. A press carries it out until it
// fills the window, and another one puts it back.
// The list and the pictures are brought over from a Pinterest board by tools/aerial.py.
if(typeof LINK==='undefined'||LINK!==3||!AERIAL)return;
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
/* The title is dark until the photos arrive under it. */
.aerial{transition:color .4s var(--glide)}
/* The words step back for a photo, so it has the window to itself. */
.words{transition:opacity .7s var(--glide)}.quiet .words{opacity:0;transition-duration:.45s}.quiet .board{pointer-events:none}.board{transition:color .35s var(--glide),background .35s var(--glide),border-color .35s var(--glide),scale .45s var(--glide)}.quiet .note{opacity:1}
`;document.head.append(look);
const board=$('.board'),hovers=matchMedia('(hover:hover)');
const words=$('.words'),wall=$('.wall'),tiles=document.createElement('div'),note=document.createElement('p');
tiles.className='tiles';note.className='note';wall.after(note);
const canvas=document.createElement('canvas');canvas.ariaHidden='true';
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,centre; // in pixels of the window, from the top left
uniform float scale,front,span,rib,hole,drunk,swirl,shown,scrim,moving;
uniform vec4 fitA,fitB; // from the window to each picture
uniform vec4 lens; // the wall as it is seen through the frame while that is on its way
uniform vec4 frame,late,drop; // the photo that is coming forward: its middle and half its size; the wall a moment ago; a wave: where from, how far, how strong
uniform float corner,framed,dim,wind,lay;
uniform sampler2D A,B;
out vec4 fragColor;
float back(float x){x-=1.;return 1.+2.2*x*x*x+1.2*x*x;} // goes a touch too far and settles, like the tube
vec3 cut(sampler2D photo,vec4 fit,vec2 centre,vec2 d,float r,float turn,float near,float relief){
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
// A photo with fewer pixels than the screen is enlarged along smooth curves (Catmull-Rom), which stays clearer than straight lines do.
vec3 crisp(sampler2D photo,vec2 uv){
 vec2 n=vec2(textureSize(photo,0));
 if(fwidth(uv.x)*n.x>.98)return texture(photo,uv).rgb;
 vec2 p=uv*n,c=floor(p-.5)+.5,f=p-c;
 vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),m=b+d;
 vec2 x=(c-1.)/n,y=(c+d/m)/n,z=(c+2.)/n;
 return clamp((textureLod(photo,vec2(x.x,x.y),0.).rgb*a.x+textureLod(photo,vec2(y.x,x.y),0.).rgb*m.x+textureLod(photo,vec2(z.x,x.y),0.).rgb*e.x)*a.y
  +(textureLod(photo,vec2(x.x,y.y),0.).rgb*a.x+textureLod(photo,vec2(y.x,y.y),0.).rgb*m.x+textureLod(photo,vec2(z.x,y.y),0.).rgb*e.x)*m.y
  +(textureLod(photo,vec2(x.x,z.y),0.).rgb*a.x+textureLod(photo,vec2(y.x,z.y),0.).rgb*m.x+textureLod(photo,vec2(z.x,z.y),0.).rgb*e.x)*e.y,0.,1.);
}
void main(){
 vec2 at=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
 vec4 o=vec4(0.);
 if(moving<.5)o=vec4(crisp(B,at*fitB.xy+fitB.zw),1.);
 else if(framed>0.&&swirl<=0.){
  vec2 b=abs(at-frame.xy)-frame.zw+corner;
  float off=length(max(b,0.))+min(max(b.x,b.y),0.)-corner,inside=clamp(.5-off*scale,0.,1.);
  // The wall is soft: what lies further from the frame follows it later, and a wave runs outward through its ribs.
  vec2 d=at-drop.xy;float r=length(d),i=floor(r/rib),mid=(i+.5)*rib,wave=drop.w*exp(-pow((mid-drop.z)/(rib*4.5),2.));
  vec3 far=cut(A,mix(fitA,late,smoothstep(0.,span*.8,off)),drop.xy,d,r,wave*rib*1.5*(.75+.5*sin(i*1.9))/max(mid,rib*2.),1.-.02*wave,wave*.85),col=far;
  if(inside>0.&&lay<1.)col=texture(A,at*lens.xy+lens.zw).rgb;
  if(inside>0.&&lay>0.){
   // On its way the photo is cut into ribs that turn, and lock from the middle outward.
   d=at-frame.xy;r=length(d);i=floor(r/rib);mid=(i+.5)*rib;
   float t=clamp(wind*1.85-.85*mid/length(frame.zw),0.,1.),k=sin(3.14159*pow(t,.8))*(1.-.4*t);
   vec3 photo=cut(B,fitB,frame.xy,d,r,k*.42*(.72+.5*sin(i*1.9)+.28*sin(i*.7+1.)),1.-.06*k,k*.95);
   col=mix(col,photo,lay);
  }
  far*=mix(1.,.36,dim)*(1.-.5*dim*exp(-max(off,0.)/70.)); // the frame's shadow on the wall
  o=vec4(mix(far,col,inside),1.);
 }else{
  vec2 d=at-centre;float r=length(d),i=floor(r/rib),mid=(i+.5)*rib,odd=.72+.5*sin(i*1.9)+.28*sin(i*.7+1.);
  if(swirl>0.){
   // On the way into the wormhole the ribs come loose again and are wound up around the hole.
   if(r>hole){float k=swirl*exp(-max(mid-hole,0.)/(span*.55));o=vec4(cut(A,fitA,centre,d,r,-k*k*2.6*odd-.25*swirl*swirl,1.+.25*k,min(1.,swirl*1.6)),1.);}
  }else if(r<front&&r>drunk*front){
   // What is left of the photos stretches towards the tube.
   if(drunk>0.){float in_=drunk*front,q=(r-in_)/(1.-drunk);d*=q/max(r,1.);r=q;i=floor(r/rib);mid=(i+.5)*rib;odd=.72+.5*sin(i*1.9)+.28*sin(i*.7+1.);}
   float t=clamp((front-mid)/span,0.,1.),k=1.-back(t);
   o=vec4(cut(B,fitB,centre,d,r,k*2.3*odd,1.-.3*(1.-t)*(1.-t),pow(1.-t,1.5)*1.15),1.);
   if(drunk>0.)o*=clamp((length(at-centre)-drunk*front)*scale,0.,1.);
  }
 }
 float y=at.y/size.y;
 o.rgb*=1.-.5*pow(1.-smoothstep(0.,.2,y),1.4)-scrim*pow(smoothstep(.46,.96,y),1.4);
 o*=shown;
 fragColor=o;
}`;
const names=['size','centre','scale','front','span','rib','hole','drunk','swirl','shown','scrim','moving','fitA','fitB','frame','corner','framed','late','drop','dim','wind','lay','lens','A','B'];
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
// What moves is drawn a little coarser than what stands still, which gets every pixel of a sharp screen.
const density=(fine=false)=>Math.min(fine?3:2,devicePixelRatio||1,Math.sqrt((fine?9.4e6:5.2e6)/width/height));
const sparing=()=>navigator.connection?.saveData;
// The smallest copy with enough pixels for a photo this wide on the screen. tools/aerial.py makes them.
function copyFor(p,wide){
 const long=Math.max(p.w,p.h),need=wide*long/p.w/1.1;
 if(need<=800)return 'mini/';
 if(packed||sparing()||need<=1280||long<=1280)return 'small/';
 return long>2560&&need<=2560?'large/':'';
}
function fetchPhoto(i){
 if(store.has(i))return;
 const p=photos[i],s={p,tex:null,img:null};store.set(i,s);
 // The copy from the wall stands in until the large one is there, so nobody waits for a photo to come forward.
 if(thumbs[i]){s.img=thumbs[i];upload(s)}
 const size=copyFor(p,Math.max(width/p.w,height/p.h)*p.w*1.045*density(true));
 const img=new Image();img.src=file(p,size==='mini/'?'small/':size);
 img.decode().then(async()=>{let made=img;try{made=await createImageBitmap(img)}catch{}if(store.get(i)===s){s.img=made;s.full=true;if(launched&&u!==1)s.waits=true;else{upload(s);drawn=''}}}).catch(()=>{s.full=false});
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
   // By keyboard a photo is lifted when it is reached. The pointer is seen to below.
   b.onfocus=()=>{if(b.matches(':focus-visible'))choose(i,big)};b.onblur=()=>{if(want===i&&over<0)choose(-1)};
   b.onclick=e=>{if(!e.detail)choose(i,!(big&&want===i))};return b;
  }));
  // The wall opens with the photos that are there after a few seconds. The others take their places as they come.
  const all=list.map((p,i)=>{const img=new Image();img.src=file(p,'mini/');return img.decode().then(()=>{thumbs[i]=img;if(sight.ready)sheet.key=''})});
  return Promise.race([Promise.allSettled(all),new Promise(done=>setTimeout(done,4000))]).then(()=>thumbs.length?0:Promise.any(all)).then(()=>{
   paint();sight.pair=pairOf(0);sight.edge=sheet.edge;sight.ready=true;since=performance.now()+1100;dirty=true;
  });
 }).catch(()=>{photos=[]});
}
const pairOf=i=>[paler(photos[i].tube),photos[i].tube];
const part=(hex,i)=>parseInt(hex.slice(i,i+2),16),hexed=v=>'#'+v.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
const paler=hex=>hexed([1,3,5].map(i=>lerp(part(hex,i),255,.25)));
// From one colour to another without turning grey half way.
function blend(a,b,k){
 const [x,y]=[a,b].map(hex=>[1,3,5].map(i=>part(hex,i))),rich=v=>Math.max(...v)-Math.min(...v);
 const v=x.map((n,i)=>lerp(n,y[i],k)),mean=(v[0]+v[1]+v[2])/3,more=Math.min(2.6,lerp(rich(x),rich(y),k)/Math.max(1,rich(v)));
 return hexed(v.map(n=>mean+(n-mean)*more));
}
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
let finer=0; // counts the walls, so that photos fetched for an earlier one are left out
// Whole pixels that never leave the picture: Safari draws nothing at all when a cut is outside by the smallest fraction.
const cut=(W,H,w,h)=>{
 const k=Math.max(w/W,h/H),cw=Math.max(1,Math.min(W,Math.round(w/k))),ch=Math.max(1,Math.min(H,Math.round(h/k)));
 return [Math.floor((W-cw)/2),Math.floor((H-ch)/2),cw,ch];
};
// The wall is there at once from the smallest copies. Then every photo comes again in the size this screen can show, and the wall is
// painted a second time in one go.
async function refine(){
 const turn=++finer,q=Math.min(density(true),limit/width,limit/height);
 if(sparing()||packed&&q<=1)return;
 const got=await Promise.all(cells.map(async({w,h},i)=>{
  const p=photos[i],size=copyFor(p,Math.max(w/p.w,h/p.h)*p.w*q);
  try{
   const img=new Image();img.src=file(p,size);await img.decode();if(turn!==finer)return;
   const [x,y,cw,ch]=cut(img.naturalWidth,img.naturalHeight,w,h);
   // Scaled here, away from the page's own thread, where the browser can.
   try{return await createImageBitmap(img,x,y,cw,ch,{resizeWidth:Math.round(w*q),resizeHeight:Math.round(h*q),resizeQuality:'high'})}catch{return img}
  }catch{}
 }));
 if(turn===finer)sheet.next=got;else for(const b of got)b?.close?.();
}
function paint(fine){
 if(!fine){sheet.key=[width,height].join();for(const b of sheet.next||[])b?.close?.();sheet.next=null;arrange();refine()}
 const c=document.createElement('canvas'),q=Math.min(density(!!fine),limit/width,limit/height),g=c.getContext('2d',{alpha:false});
 c.width=Math.round(width*q);c.height=Math.round(height*q);g.scale(c.width/width,c.height/height);g.imageSmoothingQuality='high';
 g.fillStyle='#10120f';g.fillRect(0,0,width,height);
 cells.forEach(({x,y,w,h},i)=>{
  const img=fine?.[i]||thumbs[i];if(!img){g.fillStyle=photos[i].tube;g.fillRect(x,y,w,h);return}
  g.drawImage(img,...cut(img.naturalWidth||img.width,img.naturalHeight||img.height,w,h),x,y,w,h);img.close?.();
 });
 // What the wall looks like where a phone's browser bars continue it.
 const dot=document.createElement('canvas'),d=dot.getContext('2d',{willReadFrequently:true});dot.width=dot.height=1;d.imageSmoothingQuality='high';
 sheet.edge=[0,.92].map(from=>{d.drawImage(c,0,Math.floor(c.height*from),c.width,Math.floor(c.height*.08),0,0,1,1);return [...d.getImageData(0,0,1,1).data].slice(0,3).map(v=>v*.55)});
 if(plain){wall.classList.add('plain');sheet.el?.remove();wall.prepend(sheet.el=c)}
 else{sheet.img=c;upload(sheet);sheet.img=null}
 sheet.next=null;drawn='';dirty=true;movedOnce=false;
}
// The tube is a thing with weight, held by springs. As a ring it lands on a photo and unwinds into the frame around it (grip), the
// photo is lifted a little and, when asked, carried out to the whole window (out), each edge at its own pace. To another photo the frame glides over.
const spring=(x=0)=>({x,v:0});
function pull(s,to,w,z,dt){for(let n=Math.max(1,Math.ceil(dt*240)),h=dt/n;n--;){s.v+=(w*w*(to-s.x)-2*z*w*s.v)*h;s.x+=s.v*h}}
const grip=spring(),out=[0,1,2,3].map(()=>spring()),home=[0,1,2,3].map(()=>spring()); // the edges: left, right, top, bottom
const LIFT=.1; // how far a photo comes off the wall by itself, as a part of the way to the whole window
const lead=[0,0,0,0];let pace=0,roll=0,sharp=0,tint=1,was=null; // where the edges are drawn to, how fast the frame glides, how far its ribs have rolled, how clear the photo is in it
let veiled=false,quiet=false; // whether the title lies on the photo in the frame, and steps back for it
let open=-1,want=-1,big=false,u=0,fullAt=0,born=0,forward=false,launched=false,resting=0,drop={x:0,y:0,start:-9999,force:0};
const sides=c=>[c.x,c.x+c.w,c.y,c.y+c.h],far=()=>[-1,1,-1,1].map((s,i)=>(s<0?0:i<2?width:height)+s*Math.max(66,Math.min(180,Math.min(width,height)*.17)));
const carried=()=>out.reduce((a,s)=>a+s.x,0)/4;
function choose(i,full=false){if(full&&i>=0)window.photographed?.(i);hand=performance.now();auto=false;want=i;big=full&&i>=0;movedOnce=false}
function knock(force){const c=cells[open];drop={x:c.x+c.w/2,y:c.y+c.h/2,start:performance.now(),force}}
function take(i){open=i;fetchPhoto(i);note.textContent=photos[i].text||'';dirty=true;born=0;
 const c=cells[i],r=[...words.children].map(el=>el.getBoundingClientRect());veiled=r.some(h=>c.x<h.right&&c.x+c.w>h.left&&c.y+c.h>h.top);
}
function still(){Object.assign(grip,spring());for(const s of out)Object.assign(s,spring());launched=big=false;u=0;open=-1}
function advance(t,dt,rush){
 if(reduced.matches){
  const next=big?want:-1;
  if(next!==open){if(next>=0){take(next);sight.pair=pairOf(next)}else open=-1;for(const s of out)s.x=open>=0?1:0;grip.x=0;u=open>=0?1:0;movedOnce=false}
 }else{
  dt*=rush||1;
  const e=carried(),away=want!==open;
  // The next photo: the ring lands on it, or the frame glides over from the last one just as it is, lifted and in motion.
  if(away&&want>=0&&(open<0||e<LIFT*1.6)){
   const fresh=open<0||grip.x<.05;was=sight.pair;tint=0;take(want);launched=false;sharp=0;
   if(fresh){sides(cells[open]).forEach((x,i)=>{lead[i]=x;Object.assign(home[i],spring(x));Object.assign(out[i],spring())});sight.pair=pairOf(open);tint=1;grip.v=1.4;knock(.4)}
  }
  if(open>=0){
   const cell=sides(cells[open]),there=Math.max(...cell.map((x,i)=>Math.abs(x-home[i].x)))<Math.min(width,height)*.04;
   // The springs are drawn by a point that eases off by itself, so the frame neither starts nor stops with a jerk. The edge that
   // leads is quicker than the one that follows, and in between the frame stretches.
   cell.forEach((x,i)=>{lead[i]+=(x-lead[i])*(1-Math.exp(-dt*7.5));const ahead=(x-home[i].x)*(i%2?1:-1)>0;pull(home[i],lead[i],ahead?12:8,.9,dt)});
   pace=Math.hypot(home[0].v+home[1].v,home[2].v+home[3].v)/2;roll+=pace*dt*.03;
   sharp=clamp(sharp+(there&&!away?dt*3.2:0));
   // Its colour changes on the way.
   if(tint<1){tint=Math.min(1,tint+dt*1.5);const to=pairOf(open),k=ease(tint);motion.pair=sight.pair=was.map((c,i)=>blend(c,to[i],k));if(tint===1)dirty=true}
   const on=!away&&want>=0,go=on&&big&&(!rush||e>.5)&&(launched||grip.x>.85&&there&&e>LIFT*.7);
   if(go&&!launched){launched=true;born=t;pluck(1.5708,30);for(const s of out)s.v-=.3}
   const [l,r_,o,b]=cell,room=[l,width-r_,o,height-b],most=Math.max(...room,1),lift=on&&!rush?LIFT:0;
   out.forEach((s,i)=>go?pull(s,1,4.7-1.1*room[i]/most,1,dt):pull(s,lift,launched?5.6:7,launched?.86:.8,dt));
   if(launched&&!go&&carried()<=LIFT*1.2){launched=false;knock(.6);pluck(1.5708,20)} // back on the wall with a soft thud
   // With nowhere to go the frame waits a moment, then winds up into the ring and is gone.
   const free=(want<0||rush&&!go)&&carried()<LIFT*.6;resting=free?resting+dt:0;
   pull(grip,resting>.35||free&&rush?0:1,9,resting?.95:.66,dt);
   if(resting&&grip.x<.015)still();
  }
  const full=open>=0&&launched&&out.every(s=>Math.abs(1-s.x)<.0015&&Math.abs(s.v)<.01);
  if(full)for(const s of out)Object.assign(s,spring(1));
  if(full&&u!==1)fullAt=t;
  u=open<0?0:full?1:.5;
 }
 const now=open>=0&&carried()>.28;
 if(now!==forward){forward=now;sight.edge=now?photos[open].edge:sheet.edge;dirty=true;movedOnce=false}
 const hush=now||open>=0&&veiled&&want===open&&grip.x>.5;if(hush!==quiet){quiet=hush;AERIAL.classList.toggle('quiet',hush)}
 wall.style.cursor=big?'zoom-out':'zoom-in';
 sight.busy=u===.5;
 // On its way the frame is liquid; where it stays it sets.
 sight.moving=open>=0&&(pace>Math.min(width,height)*.12||launched&&!full||grip.x<.9);
}
// Left alone, the photos are shown one after the other: lifted first, so everybody sees what is about to come, then in full.
const SHOWN=1700,LOOK=3600,REST=1200,IDLE=2500,HELD=9000,SEEN=14000;
let over=-1,entered=0,hand=0,auto=true,since=0,turn=0,spot=null;
function stride(n){for(let s=Math.max(1,Math.round(n*.38));;s++){let a=s,b=n;while(b)[a,b]=[b,a%b];if(a===1)return s}} // never the neighbour, and never one left out
function tour(t){
 const n=photos.length;
 if(reduced.matches||document.hidden||navigator.connection?.saveData){since=t;return}
 if(!auto){
  // A photo under a pointer that lies still, or opened by touch, has its time, and then the round goes on.
  if(t-hand<(big?SEEN:want>=0?HELD:IDLE)||hovers.matches&&board?.matches(':hover'))return; // nor does a photo open over the link while it is pointed at
  auto=true;big=false;want=-1;since=t;
 }
 if(want<0){if(u===0&&t-since>REST){want=turn++*stride(n)%n;since=t}}
 else if(!big){if(want===open&&t-since>SHOWN){big=true;since=t}}
 else if(u===1&&t-fullAt>LOOK){big=false;want=turn++*stride(n)%n;since=t+600}
 fetchPhoto(turn*stride(n)%n);
}
const at=(x,y)=>cells.findIndex(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h);
const here=()=>sight.ready&&Math.abs(progress-AIR)<.02&&!dive;
const onPhoto=(i,x,y)=>{const c=cells[i],m=18;return x>c.x-m&&x<c.x+c.w+m&&y>c.y-m&&y<c.y+c.h+m};
const inFrame=(x,y)=>frame&&x>frame.x&&x<frame.x+frame.w&&y>frame.y&&y<frame.y+frame.h;
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced.matches)return;
 // The page moving under a pointer that lies still is not a choice, and neither is a hand that only trembles.
 if(spot&&Math.hypot(e.clientX-spot[0],e.clientY-spot[1])<(auto?10:2))return;
 spot=[e.clientX,e.clientY];
 if(!here())return;
 hand=performance.now();
 // A photo that was opened by hand stays, wherever the pointer goes, until it is pressed again.
 if(big&&!auto)return;
 if(auto){auto=false;if(big){big=false;want=-1}}
 // The lifted photo lets go of the pointer a little late, so nothing flickers along the seams.
 const i=!e.target.closest?.('.wall')?-1:open>=0&&want===open&&!launched&&onPhoto(open,...spot)?open:at(...spot);
 if(i!==over){over=i;entered=hand}
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{if(over>=0){over=-1;choose(-1)}});
let press=null;
wall.addEventListener('pointerdown',e=>{if(!e.button)press=[e.clientX,e.clientY]});
wall.addEventListener('pointercancel',()=>press=null);
wall.addEventListener('pointerup',e=>{
 if(!press||!here()||e.button)return;
 const x=e.clientX-press[0],y=e.clientY-press[1],n=photos.length;press=null;
  if(e.pointerType!=='mouse'&&Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.3)choose(((open<0?-(x>0):open)+(open<0&&x<0?0:x<0?1:-1)+n)%n,true);
 else if(Math.hypot(x,y)<10){
  const i=frame&&!launched&&inFrame(e.clientX,e.clientY)?open:at(e.clientX,e.clientY);
  // Put back, a photo stays lifted for as long as the pointer is on it. A finger leaves nothing behind.
  if(big)choose(e.pointerType==='mouse'?over=i:-1);else choose(i,true);
 }
});
addEventListener('keydown',e=>{
 if(!here()||e.target.matches?.('input')||$('dialog').open)return;
 const n=photos.length;
 if(e.key==='ArrowRight')choose((Math.max(open,want)+1)%n,big);
 if(e.key==='ArrowLeft')choose(((want>=0?want:open<0?0:open)-1+n)%n,big);
 if(e.key==='Escape')choose(big?want:-1);
});
// The tube in the ring's form: its middle lies at this part of its size, its inner edge at the second.
const MID=.3648,INNER=.29;
const reach=(x,y)=>Math.hypot(Math.max(x,width-x),Math.max(y,height-y)),span=()=>Math.hypot(width,height)*.5;
const mix=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),w:lerp(a.w,b.w,k),h:lerp(a.h,b.h,k)});
let held=0,lastStep=0; // how far the page has opened as drawn: who scrolls on while a photo is moving sees that end quickly
// Keeps an edge inside the window. It leans against the limit gently instead of running into it.
const within=(v,i,pad)=>{const far=i<2?width:height,d=(i%2?far-v:v)-pad,x=pad+(d+Math.sqrt(d*d+pad*pad*.5))/2;return i%2?far-x:x};
let gate={x:0,y:0,front:0,k:0,drunk:0},divedAt=0,frame=null;
// Where the tube stands, for work.js to draw: k is how far the page has opened, and x, y and size are the place the ring comes from.
function ring(k,x,y,size,leaving){
 if(sight.busy&&k<1&&!dive)k=held=1;
 else{held=dive||Math.abs(held-k)<.004||held<k?k:lerp(held,k,1-Math.exp(-lastStep*14));k=held}
 frame=null;
 if(k===1&&sight.busy&&!dive){
  const go=carried(),thick=Math.max(11,Math.min(30,Math.min(width,height)*.026)),g=Math.max(0,grip.x),tube=thick*Math.min(1.25,.35+.65*g)*(1+1.2*clamp(go)),soft=pace/(pace+1000);
  // A photo at the edge of the window is pushed in by the tube, so the frame is whole.
  const pad=tube*2.1*clamp(g),h=home.map(s=>s.x),near=h.map((v,i)=>within(v,i,pad)),to=far(),hug=1-ease((go-LIFT)/.25);
  const [l,rr,o,b]=near.map((v,i)=>{const x=lerp(v,to[i],out[i].x);return lerp(x,within(x,i,pad),hug)});
  const r={x:l,y:o,w:Math.max(8,rr-l),h:Math.max(8,b-o)},c={x:near[0],y:near[2],w:near[1]-near[0],h:near[3]-near[2]},// While it glides the frame is as soft as a drop, and firms up where it comes to rest.
   round=Math.min(lerp(tube*1.25,Math.min(r.w,r.h)*.5,soft),r.w/2,r.h/2),gap=tube*.94;
  // The ring comes in small and spinning, and unwinds into the frame.
  const unwound=swift((g-.12)/.8),S=(Math.max(r.w,r.h)*1.12+tube*5)*(.06+.94*swift(g/.55)),unit=7.84/S;
  frame={...r,c,go,from:{x:h[0],y:h[2],w:h[1]-h[0],h:h[3]-h[2]},round,cx:r.x+r.w/2,cy:r.y+r.h/2};
  return {x:frame.cx,y:frame.cy,size:S,turn:0,wound:1-unwound,box:[(r.w/2+gap)*unit,(r.h/2+gap)*unit,(round+gap)*unit,Math.max(.001,tube*unit)],gone:g<.02,roll};
 }
 const e=ease(k),X=lerp(x,width/2,ease(k*1.5)),Y=lerp(y,height/2,ease(k*1.5)),base=MID*size,end=reach(X,Y)+span(),front=k===1?end:base*(end/base)**e;
 // The photos run out of the tube towards the middle, and on the way out the ring drinks them up again.
 gate={x:X,y:Y,front,k,drunk:k<1?ease((.62-k)/.5):0};
 return {x:X,y:Y,size:Math.max(8,front/MID),turn:leaving?-e*2.6:k*1.3,gone:(k===1||front/MID*INNER>reach(X,Y)+4)&&!dive};
}
// Called with every frame while this page is in reach.
let wide='',steady=0;
function step(p,t,dt){
 load();
 if(!sight.ready)return;
 // A new size of the window gets a new wall as soon as it stands still.
 const size=[width,height].join();if(size!==wide){wide=size;steady=t}
 if(sheet.key!==size&&t-steady>120&&!sight.busy)paint();
 // Large pictures are handed over while nothing moves, so no frame of a flight is lost.
 else if(sheet.next&&sheet.key===size&&!flying)paint(sheet.next);
 if(!flying||u===1)for(const s of store.values())if(s.waits){s.waits=false;upload(s);drawn=''}
 const near=Math.abs(p-AIR),rest=near<.02&&!dive;lastStep=dt;
 if(rest){
  // A pointer on its way across the wall picks nothing up. It has to slow down on a photo.
  if(!auto&&!big&&!launched&&want!==over&&(over<0||t-entered>(open<0?170:110)))want=over;
  tour(t);
 }else{since=t+1100;over=-1;auto=true;want=near>.6||!big?-1:want;if(near>.6&&open>=0)still()}
 if(!dive)advance(t,dt,!rest&&sight.busy?2.6:0);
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
let trail=null,drawn='',grade=1,drift=1,late=0,lastT=0,scrim=.62,flying=false,pose='',posed=0;
function draw(p,t){
 const k=motion.sight&&held,shown=sight.ready&&(k>0||dive&&divedAt)&&!(dive&&motion.mouth>=9999);
 motion.covered=shown&&!dive&&k===1;
 if(plain){
  if(!sight.ready)return;
  wall.style.clipPath=k===1?'':`circle(${gate.front*(1-gate.drunk)}px at ${gate.x}px ${gate.y}px)`;
  let el=wall.querySelector('.full');
  if(open<0||carried()<.004){el?.remove();return}
  if(!el||el.dataset.i!=open){el?.remove();el=document.createElement('div');el.className='full';el.dataset.i=open;el.style.backgroundImage=`url("${file(photos[open],copyFor(photos[open],Math.max(width,height*photos[open].w/photos[open].h)*density())||'')}")`;sheet.el.after(el)}
  const c=cells[open],f=frame||{go:1};el.style.clipPath='';
  el.style.opacity=frame?ease(sharp*2):1;
  const s=lerp(Math.max(c.w/width,c.h/height),1,f.go);
  el.style.transform=f.go===1?'':`translate(${f.cx-width/2}px,${f.cy-height/2}px) scale(${s})`;
  if(f.go<1)el.style.clipPath=`inset(${Math.max(0,height/2-f.h/2/s)}px ${Math.max(0,width/2-f.w/2/s)}px round ${f.round/s}px)`;
  return;
 }
 if(!gl)return;
 canvas.style.visibility=shown&&!gl.isContextLost()?'visible':'hidden';
 if(!shown||gl.isContextLost()){drawn='';return}
 const s=open>=0&&store.get(open),back=!frame&&u<1||!s?.tex,ripple=dive?1:(t-drop.start)/1000,waving=ripple>=0&&ripple<1.1&&k===1;if(!sheet.tex)return;
 const moving=dive||frame||waving||k<1;
 // A frame that has come to rest around its photo stands as still as the wall.
 const now=frame?[...[frame.x,frame.y,frame.w,frame.h,frame.round].map(v=>v.toFixed(1)),grip.x.toFixed(3),sharp.toFixed(2),frame.go.toFixed(4)].join():'';
 if(now!==pose){pose=now;posed=t}
 flying=!!(dive||waving||k<1||frame&&t-posed<140);
 const gap=t-lastT;lastT=t;
 // Where a flight takes too long to draw, it is drawn a little coarser, and so is a full photo that drifts.
 if((flying||!back)&&gap<400){late=Math.max(0,late+(gap>30?1:-.5));if(late>8){late=0;if(flying)grade=Math.max(.5,grade*.8);else if(!frame)drift=Math.max(.5,drift*.8)}}
 const q=flying?density()*grade:density(true)*(back||frame?1:drift),w=Math.round(width*q),h=Math.round(height*q);
 const calm=frame?1-clamp(frame.go):back?1:0;scrim=lerp(.12,.52,calm);
 const flat={x:0,y:0,w:width,h:height};let A=flat,B=back?A:flown(s.p,t);
 if(frame&&!back){
  const c=cells[open],e=frame.go,z=Math.sqrt(frame.w*frame.h/c.w/c.h);
  const come=clamp((e-LIFT)/(1-LIFT));B=mix(fitted(frame,s.p),B,come);
  // Whatever of the frame can be seen is filled.
  const {cx,cy}=frame,grow=Math.max(1,(cx-Math.max(0,frame.x))/(cx-B.x),(Math.min(width,frame.x+frame.w)-cx)/(B.x+B.w-cx),(cy-Math.max(0,frame.y))/(cy-B.y),(Math.min(height,frame.y+frame.h)-cy)/(B.y+B.h-cy));
  B={x:cx-(cx-B.x)*grow,y:cy-(cy-B.y)*grow,w:B.w*grow,h:B.h*grow};
  // It swells with its speed and settles as it slows down.
  B=((r,m)=>({x:cx-(cx-r.x)*m,y:cy-(cy-r.y)*m,w:r.w*m,h:r.h*m}))(B,1+.035*Math.max(0,out[0].v+out[1].v)/2);
  // The wall comes nearer with the photo, so the others fly out past the edges.
  A=mix(flat,{x:cx-(c.x+c.w/2)*z,y:cy-(c.y+c.h/2)*z,w:width*z,h:height*z},ease((e-LIFT*1.1)/.3));
 }else if(k<1)B=swollen(B,1+.3*(1-ease(k)));
 trail=frame?mix(trail||A,A,1-Math.exp(-lastStep*8.5)):null;const L=trail||A;
 // Through the frame the wall looks nearer, as through a lens that slides across it. At rest that is the photo itself.
 const glass=frame?((f,n)=>{const X=f.w/n.w,Y=f.h/n.h;return {x:f.x-n.x*X,y:f.y-n.y*Y,w:width*X,h:height*Y}})(frame,frame.from):flat;
 const key=[w,h,...map(A),...map(B),k,open,u,!!s?.full,gate.front,gate.drunk,flying?t:0].join();if(key===drawn)return;drawn=key;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 const hole=dive?motion.mouth||0:0,centre=dive?motion.at:[gate.x,gate.y];
 gl.uniform2f(uniforms.size,width,h/q);gl.uniform1f(uniforms.scale,q);gl.uniform2f(uniforms.centre,...centre);
 gl.uniform1f(uniforms.front,gate.front);gl.uniform1f(uniforms.span,span());gl.uniform1f(uniforms.rib,Math.hypot(width,height)/62);
 gl.uniform1f(uniforms.hole,hole);gl.uniform1f(uniforms.drunk,gate.drunk);gl.uniform1f(uniforms.swirl,dive?.001+ease((t-divedAt)/1050):0);
 gl.uniform1f(uniforms.shown,dive?1:ease(k/.09));gl.uniform1f(uniforms.scrim,scrim*ease(k*2-1));gl.uniform1f(uniforms.moving,moving?1:0);
 gl.uniform4f(uniforms.fitA,...map(dive?B:A));gl.uniform4f(uniforms.fitB,...map(B));
 const f=frame||{cx:-9e3,cy:-9e3,w:0,h:0,round:0,go:0},go=clamp(f.go),shade=back?0:clamp(clamp(grip.x)*.2+go*1.1);
 gl.uniform1f(uniforms.framed,frame||waving?1:0);gl.uniform1f(uniforms.dim,frame?shade:0);gl.uniform1f(uniforms.wind,back?0:clamp((go-LIFT*1.15)/(1-LIFT*1.15)));gl.uniform1f(uniforms.lay,back?0:ease(sharp));gl.uniform4f(uniforms.lens,...map(glass));
 gl.uniform4f(uniforms.frame,f.cx,f.cy,f.w/2,f.h/2);gl.uniform1f(uniforms.corner,f.round);gl.uniform4f(uniforms.late,...map(L));
 gl.uniform4f(uniforms.drop,drop.x,drop.y,span()*2.1*(1-(1-clamp(ripple/1.1))**2),waving?drop.force*(1-ripple/1.1)**1.5:0);
 const front=back?sheet.tex:s.tex;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dive?front:sheet.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,front);
 gl.drawArrays(gl.TRIANGLES,0,3);
}
dirty=true;
})();
