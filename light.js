(()=>{
// The coloured light behind the demos. When the project changes, its colour spreads out from the sculpture as a soft wave.
// Waves stack, so changing project again before one has finished simply sends the next one after it.
const tint=document.querySelector('.tint');
if(!tint)return;
const canvas=document.createElement('canvas');canvas.ariaHidden='true';
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,centre,reach,lean; // lean: how far the glow bends towards the pointer
uniform float turn,stir,phase,flow,calmest;
uniform vec3 base,tone[3];
uniform vec3 box; // demo frame: half width, half height, corner radius
uniform float wave[3];
out vec4 fragColor;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float cloud(vec2 p){return .6*noise(p)+.28*noise(p*2.03+5.)+.12*noise(p*4.1+11.);}
// One breath: in quickly, out slowly.
float breathe(float x){return .5+.5*sin(x+.45*sin(x));}
void main(){
 vec2 at=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-centre*size,p=at/(reach*size)-lean,s=at/min(size.x,size.y);
 float d=length(p),angle=atan(p.y,p.x);
 // The edge of a wave is uneven and turns with the sculpture.
 float edge=d+min(d,1.)*(.13*sin(2.*angle+turn)+.07*sin(3.*angle-turn*1.6+1.));
 vec3 c=base*base;float crest=0.;
 for(int i=0;i<3;i++){
  float w=wave[i],front=w*2.9-.25,soft=.28+.5*w;
  c=mix(c,tone[i]*tone[i],1.-smoothstep(front-soft,front+soft,edge));
  crest+=exp(-pow((edge-front)/(.22+.3*w),2.))*w*(1.-w)*(1.-w)*3.;
 }
 c=sqrt(c);
 // Slow drifting density, so the light has depth instead of being one flat gradient.
 vec2 warp=vec2(cloud(s*1.5+vec2(flow*.05,3.)),cloud(s*1.5+vec2(9.,-flow*.04)));
 float fold=cloud(s*1.2+warp*2.4+vec2(-flow*.03,0.));
 // A breath starts at the frame and travels outward, so the edges of the page follow a moment later.
 float air=breathe(phase-1.5*min(edge,1.3));
 // While the sculpture turns, the light leans round with it.
 float lean=length(p-stir*.2*vec2(sin(turn),-.6*cos(turn)))/(.82+.4*air);
 float body=pow(max(0.,1.-lean),1.3)*(1.-.3*stir);
 vec2 q=abs(at)-box.xy+box.z;
 float gap=length(max(q,0.))+min(max(q.x,q.y),0.)-box.z,near=breathe(phase),far=max(gap,0.)/min(size.x,size.y);
 // Each breath pushes soft rings of light outward. They keep the shape of the frame, like its ribs, and loosen as they go.
 float ring=pow(.5+.5*sin(far*19.+(fold-.5)*7.*smoothstep(0.,.35,far)-phase+1.2),1.6)*smoothstep(0.,.05,far)*(1.-stir);
 float halo=exp(-far/(.035+.075*near))*(1.-stir);
 float light=.12+body*(.3+.52*air)*(.72+.5*fold)+ring*pow(body,.7)*.24+halo*(.03+.24*near)+.2*crest;
 light=.86*(1.-exp(-1.45*light))*calmest;
 // Thin light is deeper in colour, strong light a little paler.
 vec3 lit=mix(pow(c,vec3(1.3)),c+(1.-c)*.06,smoothstep(.1,.8,light));
 vec3 col=mix(vec3(.063,.063,.059),lit,light);
 // Dither, because dark gradients show bands otherwise.
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
 fragColor=vec4(col,1.);
}`;
const names=['size','centre','lean','reach','turn','stir','phase','flow','calmest','box','base','tone','wave'];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
let gl,uniforms,ready=false,drawn='',base=null,shown=null,waves=[],calm=0,flow=0,last=0;
function build(){
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  if(!gl.isContextLost())console.error('Light shader failed:',gl.getProgramInfoLog(program));
  return false;
 }
 gl.useProgram(program);
 uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
 return true;
}
function frame(t){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(t-last)/1000);last=t;
 const tone=demos[Math.max(0,index)][6],hidden=+tint.style.opacity<.004;
 if(tone!==shown){
  // The first project is simply lit; later ones arrive as a wave.
  if(hidden||shown===null||reduced.matches){base=rgb(tone);waves=[]}
  else{if(waves.length===3)base=waves.shift().tone;waves.push({tone:rgb(tone),start:t})}
  shown=tone;
 }
 while(waves.length&&t-waves[0].start>1700)base=waves.shift().tone;
 if(!ready||hidden||document.hidden||dive?.deep)return;
 const w=Math.round(width/2),h=Math.round(height/2),tall=width/height<=.9;
 const spread=waves.map(v=>swift((t-v.start)/1700)),stir=reduced.matches?0:ease(motion.shut);
 // The light breathes while a recording plays, about seven seconds a breath.
 // On pause it slows to a stop and nothing is drawn any more.
 const alive=visible&&!player.paused&&!reduced.matches?1:0;
 calm+=(alive-calm)*(1-Math.exp(-dt*2.5));if(Math.abs(alive-calm)<.01)calm=alive;
 flow+=dt*calm*.9;
 // Breathing alone needs 30 steps a second; a change of project gets every frame.
 const now=1+(waves.length||stir?flow:Math.floor(flow*34)/34),scale=motion.size/3.92/4;
 const box=motion.box.slice(0,3).map(v=>v*scale);
 const lean=reduced.matches?[0,0]:[(motion.light[0]*.2).toFixed(3),(-motion.light[1]*.16).toFixed(3)];
 const key=[w,h,place.x,place.y,shown,spread,stir&&motion.turn,stir,now,box,lean].join();
 if(key===drawn)return;
 drawn=key;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 const tones=[0,1,2].flatMap(i=>waves[i]?.tone||base);
 gl.uniform2f(uniforms.size,w,h);gl.uniform2f(uniforms.centre,place.x/width,place.y/height);gl.uniform2f(uniforms.lean,...lean);
 gl.uniform2f(uniforms.reach,tall?1.1:.66,tall?.62:.95);
 gl.uniform1f(uniforms.turn,motion.turn);gl.uniform1f(uniforms.stir,stir);gl.uniform1f(uniforms.phase,now%(Math.PI*2));gl.uniform1f(uniforms.flow,now);
 gl.uniform1f(uniforms.calmest,tall?.86:1);gl.uniform3fv(uniforms.box,box);
 gl.uniform3fv(uniforms.base,base);gl.uniform3fv(uniforms.tone,tones);
 gl.uniform1fv(uniforms.wave,[0,1,2].map(i=>spread[i]||0));
 gl.drawArrays(gl.TRIANGLES,0,3);
 canvas.style.opacity=1;
}
function start(){
 gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
 if(gl&&(ready=build())){
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;canvas.style.opacity=0});
  canvas.addEventListener('webglcontextrestored',()=>{drawn='';ready=build()});
  tint.append(canvas);requestAnimationFrame(frame);
 }
}
// Nobody sees this on the first screen, so it waits until the visitor moves or the page has settled.
(function later(){awake?start():setTimeout(later,120)})();
})();
