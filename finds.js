(()=>{
// Finds: sixteen small jokes hidden in things the page already does. Each one is a sculpture of its own, made of the same ribbed tube,
// and each one lights a ray of the logo. Nothing asks for them: the names on the shelf are the only clues.
// What a visitor has found stays in their own browser. Other files report a find with window.award(id, x, y).
if(typeof LINK==='undefined'||LINK!==2)return;
const TAU=Math.PI*2,{sin,cos,PI}=Math,still=()=>reduced.matches;
// Paths for the sculptures. Everything stays within about one unit of the middle.
const line=(...p)=>t=>{ // a smooth curve through points
 const n=p.length-1,x=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(x),f=x-i,at=k=>p[Math.max(0,Math.min(n,k))];
 return [0,1,2].map(c=>{const [a,b,d,e]=[at(i-1),at(i),at(i+1),at(i+2)].map(q=>q[c]||0);return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))});
};
const straight=(...p)=>t=>{const n=p.length-1,x=Math.min(n-1e-6,t*n),i=Math.floor(x);return [0,1,2].map(c=>lerp(p[i][c]||0,p[i+1][c]||0,x-i))};
const ring=(r,x=0,y=0,z=0)=>t=>[x+r*sin(t*TAU),y+r*cos(t*TAU),z];
const box=(w,h,n)=>t=>{const c=cos(t*TAU),s=sin(t*TAU);return [w*Math.sign(s)*Math.abs(s)**n,h*Math.sign(c)*Math.abs(c)**n,0]};
const tilt=(f,a,b=0)=>t=>{const [x,y,z]=f(t),Y=y*cos(a)-z*sin(a),Z=y*sin(a)+z*cos(a);return [x*cos(b)+Z*sin(b),Y,Z*cos(b)-x*sin(b)]};
// Name, line, colour, and the tubes it is made of: path, radius, closed.
const FINDS=[
['warranty','Warranty Void','You break it, you bought it.','',()=>[[t=>{const a=t*TAU,r=.55+.25*cos(3*a),k=Math.exp(-(((t-.17)/.075)**2));return [r*cos(2*a)-.2+k*1.05,r*sin(2*a)-.1+k*.5,.28*sin(3*a)]},.19,1]]],
['fidget','Not a Fidget Toy','It was art. Now it’s a fan.','#b4f03c',()=>[[ring(.24),.13,1],...[0,1,2].map(i=>[ring(.3,.62*sin(i*TAU/3),.62*cos(i*TAU/3)),.14,1])]],
['god','Playing God','Adelaide would like its sky back.','#ffb52e',()=>[[ring(.42),.17,1],...Array.from({length:8},(_,i)=>{const a=i*TAU/8,s=sin(a),c=cos(a);return [straight([.76*s,.76*c],[1.02*s,1.02*c]),.085]})]],
['jetlag','Jet Lag','No miles were earned.','#ff6b6b',()=>[[ring(.8),.16,1],[straight([0,-.06,.05],[0,.5,.05]),.095],[line([0,0,.1],[.18,-.04,.12],[.3,-.2,.14],[.44,-.14,.12]),.095]]],
['refunds','No Refunds','Arrived in one piece. Mostly.','#8f7bff',()=>[[tilt(t=>{const r=.12+.82*t**1.5;return [r*cos(t*TAU*5),r*sin(t*TAU*5),-1.05+1.45*t]},-.75),t=>.055+.095*t]]],
['menu','Read the Whole Menu','And ordered nothing.','#1fc48a',()=>[[t=>[.52*cos(t*TAU*7),.9-1.8*t,.52*sin(t*TAU*7)],.115]]],
['window','Window Seat','Zero legroom, great view.','#8fb8ff',()=>[[box(.66,.9,.5),.16,1],[box(.4,.62,.5),.07,1],[straight([-.36,.22,.02],[.36,.22,.02]),.075]]],
['trust','Trust Issues','Go on, read the code. I’ll wait.','#bfc6d1',()=>[[ring(.5,-.22,.24),.15,1],[straight([.2,-.18],[.84,-.82]),.15]]],
['grass','Touched Grass','The digital kind. Doesn’t count.','#7fd63a',()=>[[-.62,.42,-.5],[-.34,.86,-.16],[0,1.02,.12],[.32,.7,.34],[.56,.3,.62]].map(([x,h,lean],i)=>[line([x*.5,-.85,.1*(i%2)],[x*.62,-.85+h*.75,.1*(i%2)],[x*.8+lean*.35,-.85+h*1.35,0],[x+lean*.6,-.9+h*1.72,-.05]),t=>.15*(1-.72*t**1.4)])],
['speedrun','Speedrun, Any%','Skipped everything. Straight to the credits.','#ffca1c',()=>[[straight([.3,1],[-.38,.02],[.36,.1],[-.3,-1]),.16]]],
['iss','They Can’t See You Waving','You waved anyway.','#ffc79a',()=>[[-.4,.5,-.14],[-.17,.76,-.05],[.07,.8,.04],[.3,.62,.13]].map(([x,y,l])=>[line([x*.8,-.1],[x+l*.3,y*.55],[x+l,y]),.12]).concat([[line([.2,-.6,.04],[.5,-.36,.06],[.72,-.06,.04]),.125],[straight([-.04,.12],[-.02,-.95]),.37]])],
['rain','Free Car Wash','Adelaide rain. Rare. Screenshot it.','#5fdcff',()=>[[t=>{const a=t*TAU,s=sin(a);return [.62*s*sin(a/2)**1.4,.2+.78*cos(a)-.18,0]},.15,1],[t=>{const a=t*TAU;return [.72+.15*sin(a)*sin(a/2),.62+.2*cos(a),0]},.06,1]]],
['bed','Go to Bed','The website will be here tomorrow.','#c3b2ff',()=>[[t=>{const a=.75+t*4.1;return [-.12+.66*cos(a),-.1+.66*sin(a),0]},t=>.035+.27*sin(PI*t)**.8],[straight([.22,.36],[.52,.36],[.22,.02],[.52,.02]),.05],[straight([.62,.86],[.86,.86],[.62,.6],[.86,.6]),.042]]],
['logo','It’s Just a Logo','What did you expect?','',()=>Array.from({length:8},(_,i)=>{const a=i*PI/8,s=.95*sin(a),c=.95*cos(a);return [straight([-s,-c],[s,c]),.095]})],
['deadline','Professional Procrastinator','Your deadline says hi.','#e9b47c',()=>[[t=>{const a=t*TAU*2.3+.9,r=.08+.42*t;return [.12-r*cos(a),.12+r*sin(a),.16*(1-t)]},t=>.075+.095*t],[line([.86,-.62],[.3,-.6],[-.3,-.6],[-.66,-.42],[-.8,-.02]),t=>.06+.11*Math.min(1,t*1.8)],[line([-.8,.02,.06],[-.86,.24,.1],[-.98,.42,.14]),.04],[line([-.74,.02,-.04],[-.7,.26,-.08],[-.72,.46,-.1]),.04]]],
['talk','We Should Talk','This is getting serious.','#ff92d2',()=>[[tilt(ring(.52,-.34,0),.35,.3),.15,1],[tilt(ring(.52,.34,0),-.75,-.5),.15,1]]]
].map(([id,name,text,colour,parts],i)=>({id,name,text,colour,parts,i}));
const byId=Object.fromEntries(FINDS.map(f=>[f.id,f])),N=FINDS.length;

// The visitor's own record.
const KEY='finds';let memory={};
try{memory=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
let got=(Array.isArray(memory.got)?memory.got:[]).filter(id=>byId[id]);
const has=id=>got.includes(id);
function save(){try{localStorage.setItem(KEY,JSON.stringify({got,last:Date.now(),gold:motion.gild}))}catch{}}

const look=document.createElement('style');
look.textContent=`
.brand rect{transition:fill .6s var(--glide),opacity .6s var(--glide)}
.brand .begun rect{opacity:.34}.brand .begun .lit{opacity:1;fill:var(--hot)}
.brand .lit{animation:ray .9s var(--rise)}
@keyframes ray{0%{fill:#fff;scale:1 0}45%{fill:#fff;scale:1 1.5}}
.wordmark{transition:opacity .4s var(--glide),translate .6s var(--glide)}
.telling .wordmark{opacity:0;translate:0 -.6em}
.tally{margin:0 auto 0 1.1em;font:600 clamp(12px,.94vw,19px) 'Courier New',monospace;letter-spacing:.02em;position:relative;padding:.45em .8em;border:1px solid color-mix(in srgb,currentColor 36%,transparent);border-radius:50px;white-space:nowrap}
.tally::after{content:"";position:absolute;inset:-12px -8px}
.tally[hidden]{display:none}.tally.fresh{animation:arrive .9s var(--glide)}
.telling .tally,.telling.wide nav,.telling.wide .clock{opacity:0;pointer-events:none}
nav,.tally{transition:opacity .4s var(--glide),color .35s var(--glide),border-color .35s var(--glide)}
.finding{position:absolute;top:50%;translate:0 -50%;pointer-events:none;white-space:nowrap;visibility:hidden}
.finding>*{display:block;opacity:0;transform:translateY(.8em);transition:opacity .45s var(--glide),transform .7s var(--rise)}
.finding strong{font-size:clamp(17px,1.5vw,34px);letter-spacing:-.045em;line-height:1.15}
.finding span{font-size:clamp(13px,1vw,21px);letter-spacing:-.015em;line-height:1.3;opacity:0}
.telling .finding{visibility:visible}.leaping .finding{display:none}.telling .finding>*{opacity:1;transform:none}.telling .finding span{transition-delay:.12s}
.prize{position:absolute;left:0;top:0;z-index:8;pointer-events:none;opacity:1;will-change:transform}
.shelf{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border-radius:0;overflow:hidden;background:#10100f;color:var(--paper);transform:none;opacity:1;touch-action:none;overscroll-behavior:contain;user-select:none;-webkit-user-select:none;clip-path:circle(var(--open,0) at var(--lx) var(--ly));transition:clip-path .85s var(--glide)}
.shelf:focus{outline:none}.shelf[open]{opacity:1;transform:none}.shelf::backdrop{background:none!important}
.shelf.shown{--open:150vmax}.shelf.leaving{transition-duration:.55s}
.shelf::before{content:"";position:absolute;inset:0;background:radial-gradient(62vmax 52vmax at var(--px,25%) var(--py,50%),color-mix(in oklab,var(--tone) 34%,transparent),color-mix(in oklab,var(--tone) 10%,transparent) 55%,transparent);transition:--tone .9s var(--glide)}
.shelf canvas{position:absolute;inset:0;opacity:1;pointer-events:none;width:100%;height:100%}
.stand{position:absolute;left:var(--g);top:0;bottom:0;width:33vw;display:flex;flex-direction:column;padding:10svh 0 7svh;box-sizing:border-box;pointer-events:none}
.shelf h2{font-size:min(7.6vw,15svh);margin:1.6svh 0 0 -.02em}.shelf h2 span{color:var(--tone);transition:color .9s var(--glide)}
.plinth{flex:1;min-height:0;cursor:grab;touch-action:none;pointer-events:auto}.plinth:active{cursor:grabbing}
.told{min-height:7.2em;font-size:clamp(17px,1.45vw,30px);letter-spacing:-.03em;line-height:1.3}
.told strong{display:block;font:400 clamp(26px,2.5vw,54px)/1.08 Anton,Impact,sans-serif;letter-spacing:-.005em;text-transform:uppercase;margin-bottom:.28em}
.told>*{animation:arrive .7s var(--glide) backwards}.told p{animation-delay:.07s}
.cells{position:absolute;right:var(--g);top:12svh;bottom:6svh;left:41vw;display:grid;grid-template:repeat(4,1fr)/repeat(4,1fr);gap:1svh .6vw}
.cells button{display:flex;align-items:flex-end;justify-content:center;text-align:center;font-weight:600;font-size:clamp(12px,1vw,20px);line-height:1.2;letter-spacing:-.02em;color:#b9b8b1;border-radius:16px;min-width:0}
.cells button span{height:2.4em;max-width:11.5em}
.cells button:not(.found){cursor:default;color:#8f8e88}.cells .found{color:var(--paper)}.cells button:active{scale:1}
.cells [aria-pressed=true]{color:var(--mine)}
@media(hover:hover){.cells .found:hover{color:var(--mine)}.cells button:not(.found):hover{color:#b9b8b1}}
.shelf .shut{position:absolute;right:calc(var(--g) - 10px);top:2.6svh;width:44px;height:44px}
.shut svg{width:24px;display:block;margin:auto;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
@media(max-aspect-ratio:9/10){
.telling .finding{max-width:calc(100vw - 2*var(--g) - 2.6em)}
.finding strong{font-size:17px}.finding span{font-size:min(13px,3.35vw)}
.tally{margin-left:.7em;padding:.35em .6em;font-size:11px}
.stand{width:auto;right:var(--g);top:0;bottom:auto;height:46svh;padding:3.4svh 0 0}
.shelf h2{font-size:min(15vw,7.6svh);margin-top:.8svh}
.told{min-height:4.6em;font-size:clamp(15px,2svh,20px)}.told strong{font-size:clamp(22px,3.3svh,34px)}
.cells{left:calc(var(--g)*.6);right:calc(var(--g)*.6);top:47.5svh;bottom:2.5svh;gap:.4svh 4px}
.cells button{font-size:clamp(10.5px,2.9vw,15px);line-height:1.12;letter-spacing:-.03em}.cells button span{height:2.24em}
}
@media(max-width:360px){.begun~.wordmark{display:none}}
@media(max-height:620px) and (min-aspect-ratio:9/10){
.stand{padding:4svh 0 3svh;width:27vw}.shelf h2{font-size:13svh;margin-top:0}.told{font-size:13px;min-height:5.4em}.told strong{font-size:19px}
.cells{left:33vw;top:13svh;bottom:3svh;grid-template:repeat(2,1fr)/repeat(8,1fr)}.cells button{font-size:10px;letter-spacing:-.045em}.cells button span{height:3.6em}
.finding strong{font-size:16px}.finding span{font-size:12px}
}`;
document.head.append(look);

// The mesh of a sculpture: ribs run along every tube, their flanks catch the light like those of the big one, and open ends are round.
function mesh(parts){
 const data=[],index=[],ROWS=18;
 for(const [path,size,closed] of parts){
  const M=600,radius=typeof size==='function'?size:()=>size,raw=[],far=[0];
  for(let i=0;i<=M;i++){raw.push(path(i/M));if(i)far.push(far[i-1]+Math.hypot(...raw[i].map((v,c)=>v-raw[i-1][c])))}
  const long=far[M];let k=0;
  const at=s=>{while(k<M-1&&far[k+1]<s)k++;while(k>0&&far[k]>s)k--;const f=clamp((s-far[k])/(far[k+1]-far[k]||1));return [raw[k].map((v,c)=>lerp(v,raw[k+1][c],f)),(k+f)/M]};
  let mean=0;for(let i=0;i<20;i++)mean+=radius((i+.5)/20)/20;
  const ribs=Math.max(3,Math.round(long/(mean*.5))),cols=ribs*8,first=data.length/14;
  // The path stops one radius short at open ends, and the last ribs close over it.
  const wide=s=>{const r=radius(closed?s/long:clamp(s/long));if(closed)return r;const d=Math.min(s,long-s),e=radius(s<long/2?0:1)*1.1;return d<e?r*Math.sqrt(Math.max(1e-4,1-(1-d/e)**2)):r};
  let normal=null;
  for(let i=0;i<=cols;i++){
   // More columns towards the ends, where the tube curves in.
   const u=i/cols,s=long*(closed?u:lerp(u,.5-.5*cos(u*PI),.35)),h=long*.0015,[p]=at(s),a=at(Math.max(0,s-h))[0],b=at(Math.min(long,s+h))[0];
   let T=b.map((v,c)=>v-a[c]);const l=Math.hypot(...T)||1;T=T.map(v=>v/l);
   normal=normal||(Math.abs(T[2])<.9?[T[1],-T[0],0]:[1,0,0]);
   const dot=normal[0]*T[0]+normal[1]*T[1]+normal[2]*T[2];normal=normal.map((v,c)=>v-T[c]*dot);const m=Math.hypot(...normal)||1;normal=normal.map(v=>v/m);
   const B=[T[1]*normal[2]-T[2]*normal[1],T[2]*normal[0]-T[0]*normal[2],T[0]*normal[1]-T[1]*normal[0]];
   const phase=x=>x/long*ribs*TAU,R=x=>wide(x)*(1+.1*cos(phase(x))),r=R(s),rise=closed?(R(s+h)-R(s-h))/(2*h):(R(Math.min(long,s+h))-R(Math.max(0,s-h)))/(Math.min(long,s+h)-Math.max(0,s-h));
   const level=closed?0:Math.max(-3,Math.min(3,(wide(Math.min(long,s+h))-wide(Math.max(0,s-h)))/(Math.min(long,s+h)-Math.max(0,s-h)))),deep=r-wide(s);
   for(let j=0;j<=ROWS;j++){
    const q=j/ROWS*TAU,n=normal.map((v,c)=>v*cos(q)+B[c]*sin(q)),slope=Math.max(-3,Math.min(3,rise)),f=n.map((v,c)=>v-T[c]*slope),w=Math.hypot(...f),flat=n.map((v,c)=>v-T[c]*level);
    data.push(...p.map((v,c)=>v+n[c]*r),...n,...f.map(v=>v/w),phase(s),...flat,deep);
    if(i<cols&&j<ROWS){const o=first+i*(ROWS+1)+j,e=o+ROWS+1;index.push(o,e,o+1,e,e+1,o+1)}
   }
  }
 }
 return [new Float32Array(data),new Uint32Array(index)];
}
const vertex=`#version 300 es
in vec3 p,a,b;in float c;in vec4 d;uniform mat3 turn;uniform float zoom,melt;
out vec3 n,slant,pos;out float rib,wet;
// Liquid, a find has no ribs either: d is its smooth slope and how far the rib stands out here. It sets from the bottom up.
void main(){pos=turn*p;wet=smoothstep(0.,1.,clamp(melt*1.7-.35*(1.-pos.y),0.,1.));pos-=turn*a*d.w*wet;n=turn*mix(a,d.xyz,wet);slant=turn*b;rib=c;gl_Position=vec4(pos.xy*zoom,-pos.z*.3,1.);}`;
// The light of the big sculpture, see sculpture.js. What is not found yet stands in the dark.
const fragment=`#version 300 es
precision highp float;
in vec3 n,slant,pos;in float rib,wet;uniform vec3 paint[5];uniform vec2 lamp;uniform float dark,flash,shown,flow;out vec4 o;
${motion.studio}void main(){
 vec3 face=normalize(slant),N=normalize(n),l=normalize(vec3(vec2(-.55,.88)+vec2(.75,.4)*lamp,.52));
 float f=dot(N,l)*.5+.5,groove=mix(.5+.5*cos(rib),.85,wet),band=dot(face,l)*.5+.5,glow=smoothstep(-1.,.7,pos.z),t=clamp(.08+.46*f+.24*band+.22*glow,0.,1.);
 vec3 col=mix(paint[0],paint[1],smoothstep(.2,.64,t))+paint[2]*smoothstep(.6,.95,t);
 col*=.52+.48*smoothstep(0.,.53,groove);
 col+=paint[3]*.68*pow(max(dot(face,normalize(vec3(vec2(-.35,.66)+vec2(.5,.4)*lamp,1.))),0.),14.)+paint[4]*.22*pow(1.-abs(N.z),3.);
 if(wet>0.){
  vec2 r=2.*N.z*N.xy,q=pos.xy*1.1;q+=.3*vec2(sin(q.y*2.1+flow*.9),cos(q.x*1.8-flow*.7));
  float rim=pow(1.-abs(N.z),2.),e=.95*r.y-.34*r.x+.35*sin(q.x*2.6+q.y*1.9+flow*.8)+.1-.3*lamp.y,w=fwidth(e)*.8,apart=.008+.03*rim;
  vec3 s=vec3(studio(e+apart,w),studio(e,w),studio(e-apart,w));
  col=mix(col,1.1*mix(mix(paint[0],paint[1],smoothstep(0.,.62,s)),mix(paint[3],vec3(1.),.42),smoothstep(.55,1.05,s))*(.78+.34*f),wet);
 }
 col*=.6+.47*glow;
 vec3 shade=vec3(.13,.128,.122)+vec3(.1)*band*groove*t+vec3(.09)*pow(1.-abs(N.z),3.);
 col=mix(col,shade,dark)+flash*(.35+.4*groove);
 o=vec4(col,1.)*shown;
}`;
const canvas=document.createElement('canvas');canvas.ariaHidden='true';
let gl=null,uniforms,failed=false;const made=new Map(),paints=new Map();
function build(){
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s)}
 ['p','a','b','c','d'].forEach((n,i)=>gl.bindAttribLocation(program,i,n));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){if(!gl.isContextLost())console.error('Finds shader failed:',gl.getProgramInfoLog(program));return false}
 gl.useProgram(program);uniforms=Object.fromEntries(['turn','zoom','paint','lamp','dark','flash','shown','melt','flow'].map(n=>[n,gl.getUniformLocation(program,n)]));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);made.clear();return true;
}
function ready(){
 if(failed)return false;if(gl)return !gl.isContextLost();
 gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl||!build()){failed=true;return false}
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());canvas.addEventListener('webglcontextrestored',()=>build());
 return true;
}
function shape(f){
 let m=made.get(f.id);if(m)return m;
 const [data,index]=mesh(f.parts()),vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
 [3,3,3,1,4].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,56,[0,12,24,36,40][i])});
 made.set(f.id,m={vao,count:index.length});return m;
}
const tone=f=>f.colour||'#fc500b';
function paintOf(f){if(!paints.has(f.id))paints.set(f.id,new Float32Array(motion.mixed(f.colour?[f.colour,f.colour]:null)));return paints.get(f.id)}
// Draws one sculpture into a square of the canvas, given in its own pixels from the top left.
function draw(f,x,y,side,{rx=0,ry=0,rz=0,dark=0,flash=0,shown=1,melt=0,lamp=[0,0]}={}){
 const m=shape(f),a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),g=sin(rz);side=Math.round(side);x=Math.round(x-side/2);y=Math.round(canvas.height-y-side/2);
 if(side<2)return;
 gl.viewport(x,y,side,side);gl.scissor(x,y,side,side);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(m.vao);
 gl.uniformMatrix3fv(uniforms.turn,false,[c*e,a*g+b*e*d,b*g-a*e*d,-c*g,a*e-b*g*d,b*e+a*g*d,d,-b*c,a*c]);
 gl.uniform1f(uniforms.zoom,.74);gl.uniform3fv(uniforms.paint,paintOf(f));gl.uniform2fv(uniforms.lamp,lamp);gl.uniform1f(uniforms.dark,dark);gl.uniform1f(uniforms.flash,flash);gl.uniform1f(uniforms.shown,shown);gl.uniform1f(uniforms.melt,melt);gl.uniform1f(uniforms.flow,performance.now()*.001%1000);
 gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
}
function clean(w,h){
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.scissor(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
}

// The logo: the same eight strokes as ever, cut in the middle, so each of the sixteen rays can be lit.
const header=$('header'),brand=$('.brand'),logo=brand.querySelector('svg');
logo.innerHTML=FINDS.map((f,i)=>`<rect x="-2" y="-19" width="4" height="19.2" transform="rotate(${i*22.5})"/>`).join('');
const rays=[...logo.children],mark=document.createElement('span');mark.className='wordmark';
for(const node of [...brand.childNodes])if(node.nodeType===3&&node.data.trim()){mark.textContent=node.data.trim();node.replaceWith(mark)}
const tally=document.createElement('button');tally.className='tally';tally.hidden=true;brand.after(tally);
const finding=document.createElement('div');finding.className='finding';finding.setAttribute('role','status');header.append(finding);
let lit=0;
function light(id){
 const ray=rays[byId[id].i];if(ray.matches('.lit'))return;
 lit++;logo.classList.add('begun');logo.append(ray);ray.classList.add('lit');
 if(tally.hidden){tally.hidden=false;tally.classList.add('fresh')}
 tally.textContent=lit+'/'+N;tally.setAttribute('aria-label',`Open the shelf. ${lit} of ${N} found`);
}
got.forEach((id,i)=>still()?light(id):setTimeout(()=>light(id),200+i*70));

// A find: the sculpture springs out where it happened, turns once, and flies into the logo as one more ray. Then the logo says what it was.
let queue=[],show=null,born=performance.now();
window.award=(id,x,y)=>{
 if(!byId[id]||has(id))return;
 got.push(id);save();
 const recent=performance.now()-pointed.t<2500;
 queue.push({f:byId[id],x:x??(recent?pointed.x:null),y:y??(recent?pointed.y:null)});
 if(got.length===N)queue.push({all:true});
};
const pointed={x:0,y:0,t:-1e9};
addEventListener('pointerdown',e=>Object.assign(pointed,{x:e.clientX,y:e.clientY,t:performance.now()}),{passive:true,capture:true});
// It waits for a free moment: nothing in anyone's hand, no page on its way, and somebody looking.
const free=()=>!document.hidden&&!dive&&!drag&&!turning&&!pull.held&&!motion.held&&!hand&&!travel&&!shelf.open&&!document.fullscreenElement&&!stage.matches('.opening');
const heart=()=>{const r=logo.getBoundingClientRect(),s=brand.getBoundingClientRect();return [r.left+r.width/2,s.top+s.height/2,parseFloat(getComputedStyle(logo).width)]};
function present_(){
 show=queue.shift();show.start=performance.now();show.said=false;
 if(show.all){unlock(true);say('All Sixteen','Achievement complete. Now go get a job. Or give me one.');show.said=show.start;return}
 if(still()||!ready()){light(show.f.id);say(show.f.name,show.f.text);show.said=show.start;return}
 show.side=Math.min(260,Math.max(170,Math.min(width,height)*.3));const m=show.side*.42;
 show.x=Math.max(m,Math.min(width-m,show.x??motion.at?.[0]??width/2));show.y=Math.max(m,Math.min(height-m,show.y??motion.at?.[1]??height/2));
 canvas.className='prize';stage.append(canvas);Object.assign(canvas.style,{width:show.side+'px',height:show.side+'px'});
 pluck(.8,24);
}
function say(name,text){
 finding.replaceChildren(...[['strong',name],['span',text]].map(([tag,t])=>{const el=document.createElement(tag);el.textContent=t;return el}));
 const at=parseFloat(getComputedStyle(logo).width)+parseFloat(getComputedStyle(brand).columnGap||0);finding.style.left=at+'px';
 // Where the header is too short for it, the menu steps aside for a moment.
 const box=dial?.getBoundingClientRect(),room=(width/height>.9&&box?.width?box.left:$('nav').getBoundingClientRect().left)-header.getBoundingClientRect().left-at-14;
 header.classList.toggle('wide',finding.scrollWidth>room);
 finding.offsetWidth;header.classList.add('telling');
}
const LAND=1500,READ=4300; // milliseconds; a line has less time when another find is waiting
function play_(t){
 const age=t-show.start;if(dive)show.stop=true;
 if(!show.all&&canvas.className==='prize'){
  // Out with a spring, a slow turn, then away on an arc.
  const u=clamp((age-820)/(LAND-820)),go=u*u*(2.2*u-1.2)*.5+u*u*u*.5,k=age/1000,out=1-Math.exp(-7.5*k)*(cos(13*k)+.5*sin(13*k)),[lx,ly,size]=heart();
  const x=lerp(show.x,lx,go),y=lerp(show.y,ly,go)-sin(PI*clamp(go))*height*.05,scale=out*lerp(1,size/show.side*.8,clamp(go))*(show.gone?0:1);
  if(age>=LAND&&!show.said){show.said=t;light(show.f.id);say(show.f.name,show.f.text)}
  if(age>LAND+40){canvas.remove();canvas.className=''}
  else if(ready()){
   const q=Math.min(2,devicePixelRatio||1),px=Math.round(show.side*q);clean(px,px);
   draw(show.f,px/2,px/2,px,{rx:.25-.2*k,ry:-1.6+swift(k/1.1)*1.9+u*u*7,rz:.12*(1-out),melt:Math.max(1-clamp((k-.3)/.6),clamp(u*2.5)),flash:.9*Math.exp(-k*6)+u*u*.9,lamp:motion.light});
   canvas.style.transform=`translate(${(x-show.side/2).toFixed(1)}px,${(y-show.side/2).toFixed(1)}px) scale(${Math.max(0,scale).toFixed(4)})`;
  }
 }
 if(show.said&&t-show.said>(show.all?6000:queue.length?2900:READ)||show.stop){
  header.classList.remove('telling');if(show.stop&&show.f)light(show.f.id);if(canvas.className==='prize'){canvas.remove();canvas.className=''}
  show=null;resume=t+700;
 }
}
let resume=0;

// All sixteen: the big sculpture learns a fifth form, in gold. From then on it is there with every visit.
function unlock(now){
 motion.gild=true;save();
 if(forms.length<5)forms.push('Gold');
 if(now&&progress<.3&&form!==4)morph(4-form);
}
if(got.length===N)unlock();

// The shelf. It opens out of the logo. Whatever is picked comes off it and can be turned by hand.
const shelf=document.createElement('dialog');shelf.className='shelf';shelf.tabIndex=-1;shelf.setAttribute('aria-label','The shelf');
shelf.innerHTML=`<div class="stand"><small></small><h2>SHELF<span>.</span></h2><div class="plinth"></div><div class="told" aria-live="polite"></div></div><div class="cells">${FINDS.map(f=>`<button data-id="${f.id}" style="--mine:${tone(f)}"><span>${f.name}</span></button>`).join('')}</div><button class="shut" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const cells=[...shelf.querySelectorAll('.cells button')],plinth=shelf.querySelector('.plinth'),told=shelf.querySelector('.told');
let picked=null,opened=0,spots=[],seat_=null,hover=-1,grip=null,over=[0,0],clock_=0;
const body_=FINDS.map(()=>({up:0,v:0,ry:0,rx:0,vy:0,vx:0,grow:1,shake:0,wet:0}));
function measureShelf(){
 const mid=el=>{const r=el.getBoundingClientRect();return r};
 spots=cells.map(el=>{const r=mid(el),s=mid(el.firstElementChild),h=s.top-r.top;return {x:r.left+r.width/2,y:r.top+h/2,side:Math.min(r.width*1.08,h*1.1)}});
 const r=mid(plinth);seat_={x:r.left+r.width*(width/height<=.9?.5:.44),y:r.top+r.height/2,side:Math.min(r.width*1.05,r.height*1.06)};
 shelf.style.setProperty('--px',seat_.x+'px');shelf.style.setProperty('--py',seat_.y+'px');
}
function pick(f,quiet){
 if(picked===f)return;picked=f;const b=body_[f.i];b.rx=b.vx=0;if(!quiet&&!still()){b.vy=TAU*2.4;b.ry=-TAU}
 cells.forEach((el,i)=>el.setAttribute('aria-pressed',i===f.i));shelf.style.setProperty('--tone',tone(f));
 told.innerHTML='<strong></strong><p></p>';told.firstChild.textContent=f.name;told.lastChild.textContent=f.text;
}
tally.onclick=()=>{
 if(shelf.open||dive)return;
 if(show){show.stop=true;play_(performance.now())}
 const [x,y]=heart();shelf.style.setProperty('--lx',x+'px');shelf.style.setProperty('--ly',y+'px');
 if(!shelf.isConnected)document.body.append(shelf);
 cells.forEach((el,i)=>{const on=has(FINDS[i].id);el.classList.toggle('found',on);el.setAttribute('aria-label',FINDS[i].name+(on?'':', not found yet'))});
 shelf.querySelector('small').textContent=got.length===N?'All sixteen found':`${got.length} of ${N} found`;
 picked=null;body_.forEach(b=>Object.assign(b,{up:0,v:0,ry:0,rx:0,vy:0,vx:0,grow:1,wet:0}));
 shelf.showModal();shelf.focus();shelf.classList.remove('leaving');shelf.offsetWidth;shelf.classList.add('shown');measureShelf();
 pick(byId[got.at(-1)],true);opened=clock_=performance.now();motion.shade=[[16,16,15],[16,16,15]];
 if(ready()){canvas.className='';canvas.style.cssText='';shelf.insertBefore(canvas,shelf.firstChild)}
 if(!paused)player.pause();
 requestAnimationFrame(stand);
};
function shut(){
 if(!shelf.open||shelf.matches('.leaving'))return;
 motion.shelved=false;motion.shade=null;shelf.classList.add('leaving');shelf.classList.remove('shown');
 setTimeout(()=>{shelf.close();canvas.remove();resume=performance.now()+500;if(visible&&!paused)play()},still()?0:560);
}
shelf.querySelector('.shut').onclick=shut;shelf.addEventListener('cancel',e=>{e.preventDefault();shut()});
shelf.addEventListener('keydown',e=>{
 e.stopPropagation();
 const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4}[e.key],at=cells.indexOf(document.activeElement);
 if(!step)return;e.preventDefault();cells[at<0?0:(at+step+N)%N].focus();
});
shelf.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
cells.forEach((el,i)=>{
 el.onclick=()=>{if(has(FINDS[i].id))pick(FINDS[i]);else body_[i].shake=1};
 el.onpointerenter=e=>{if(e.pointerType==='mouse')hover=i};el.onpointerleave=()=>{if(hover===i)hover=-1};
});
plinth.onpointerdown=e=>{plinth.setPointerCapture(e.pointerId);grip={x:e.clientX,y:e.clientY}};
plinth.onpointermove=e=>{if(!grip||!picked)return;const b=body_[picked.i],x=e.clientX-grip.x,y=e.clientY-grip.y;grip={x:e.clientX,y:e.clientY};b.ry+=x*.012;b.rx+=y*.012;b.vy=lerp(b.vy,x*.7,.5);b.vx=lerp(b.vx,y*.7,.5)};
plinth.onpointerup=plinth.onpointercancel=()=>grip=null;
shelf.addEventListener('pointermove',e=>{over=[e.clientX/width*2-1,1-e.clientY/height*2]},{passive:true});
addEventListener('resize',()=>{if(shelf.open)measureShelf()});
let glow=[0,0];
function stand(t){
 if(!shelf.open)return;requestAnimationFrame(stand);
 const dt=Math.min(.04,(t-clock_)/1000),age=(t-opened)/1000,calm=still();clock_=t;
 if(age>1&&!shelf.matches('.leaving'))motion.shelved=true; // nobody sees the page behind it
 if(!ready())return;
 glow=glow.map((v,i)=>lerp(v,over[i],1-Math.exp(-dt*7)));
 const q=Math.min(2,devicePixelRatio||1);clean(Math.round(width*q),Math.round(innerHeight*q));
 const order=FINDS.map(f=>f).sort((a,b)=>body_[a.i].up-body_[b.i].up);
 for(const f of order){
  const i=f.i,b=body_[i],on=has(f.id),spot=spots[i],to=picked===f?1:0;
  if(calm)b.up=to;else{for(let n=0;n<4;n++){const d=dt/4;b.v+=((to-b.up)*90-b.v*15)*d;b.up+=b.v*d}}
  if(!(grip&&to)){b.ry+=b.vy*dt;b.rx+=b.vx*dt;const slow=Math.exp(-dt*2.4);b.vy*=slow;b.vx*=slow;if(!grip){b.rx*=Math.exp(-dt*.9);if(Math.abs(b.vy)<.6)b.ry-=TAU*Math.round(b.ry/TAU),b.ry*=Math.exp(-dt*(to?.5:3))}}
  b.grow=calm?1:lerp(b.grow,hover===i&&on&&!to?1.13:1,1-Math.exp(-dt*10));b.shake*=Math.exp(-dt*4);
  // Coming off the shelf, under the pointer and in the hand it is liquid. Left alone it sets.
  const run=!calm&&on&&(hover===i||grip&&to||Math.abs(b.v)>.5||Math.abs(b.vy)>2.5)?1:0;b.wet=calm?0:Math.abs(run-b.wet)<.004?run:lerp(b.wet,run,1-Math.exp(-dt*(run?7:2.4)));
  const late=calm?9:age-.16-(i%4+(i>>2))*.055,k=late<0?0:1-Math.exp(-8*late)*(cos(9*late)+.6*sin(9*late)),s=calm?0:t*.001;
  // Seen a little from the side, never quite still, so the shapes read as things.
  const pose={rx:.16+b.rx+.07*sin(s*.8+i),ry:-.32+b.ry+(to?.34:.24)*sin(s*.6+i*1.7)+b.shake*.5*sin(t*.03),lamp:glow};
  const up=b.up,big=Math.max(0,k);
  if(up>.02||!on)draw(f,spot.x*q,spot.y*q,spot.side*q*big,{...pose,ry:on?-.32:pose.ry,dark:1,shown:on?clamp(up*1.4):1});
  if(on)draw(f,lerp(spot.x,seat_.x,up)*q,(lerp(spot.y,seat_.y,up)-sin(PI*clamp(up))*height*.04)*q,lerp(spot.side,seat_.side,up)*q*big*b.grow,{...pose,melt:b.wet});
 }
}

// The finds that show in where the page is or what the visitor does over time. The others are reported by the file they happen in.
const visited=new Set(),photos_=new Set();
let spun=0,lastX=dx,dialed=false,top=-1e9,spent=0,falling=false,taps=0,tapped=0,beat=performance.now();
const last=+memory.last||0,again=last&&Date.now()-last>18e5;
save();addEventListener('pagehide',save);
window.photographed=i=>{photos_.add(i);if(photos_.size>=3)award('window',width/2,height/2)};
for(const el of [dial,orb])for(const type of ['pointerdown','keydown'])el?.addEventListener(type,()=>dialed=el===dial);
$('#source').addEventListener('click',()=>award('trust'));$('#archive').addEventListener('click',()=>award('trust'));
$('#live').addEventListener('click',()=>{if(index===1)award('grass')});
door.addEventListener('click',()=>falling=true);
brand.addEventListener('click',()=>{const t=performance.now();taps=t-tapped<1500?taps+1:1;tapped=t;if(taps>=5)award('logo')});
const reshaped=new Set();
setInterval(()=>{
 const t=performance.now(),dt=Math.min(1000,t-beat);beat=t;
 if(document.hidden)return;
 if(!has('fidget')){if(progress<.12&&(drag||vx)&&!motion.held)spun+=Math.abs(dx-lastX);lastX=dx;if(spun>3*TAU)award('fidget')}
 if(pull.held?.far>90)award('god');
 if(sky){if(dialed&&Math.abs(sky.shift)>=12)award('jetlag',width/2,height*.3);if(sky.live&&!turning)dialed=false}
 if(dive)falling=true;else if(falling&&progress<.05){falling=false;award('refunds',motion.at?.[0],motion.at?.[1])}else if(falling&&!travel&&progress<LAST-.6)falling=false;
 const page=Math.round(progress);if(page>1&&page<9&&Math.abs(progress-page)<.15&&(!travel||Math.abs(travel.to-progress)<.3)){visited.add(page);if(visited.size===7)award('menu')}
 if(progress<.3)top=t;else if(progress>LAST-.2&&t-top<12000)award('speedrun');
 // Without its springs the tube cannot be overstretched. Going through every form counts instead.
 if(still()){reshaped.add(form);if(reshaped.size>=4)award('warranty')}
 spent+=dt;if(spent>9e4)award('deadline');
 if(t-born>3500){const h=new Date().getHours();if(h>=23||h<5)award('bed');if(again)award('talk')}
},120);
(function run(t){
 requestAnimationFrame(run);
 if(show)play_(t);else if(queue.length&&t>resume&&free())present_();
})(performance.now());
window.finds={list:FINDS,open:()=>tally.click(),
 // For trying things out from the console: finds.all() and finds.none().
 all(){for(const f of FINDS){if(!has(f.id))got.push(f.id);light(f.id)}unlock(true);save()},
 none(){got=[];queue=[];lit=0;for(const r of rays)r.classList.remove('lit');logo.classList.remove('begun');tally.hidden=true;motion.gild=false;if(form===4)morph(1);forms.length=4;visited.clear();photos_.clear();spun=spent=0;save()}};
})();
