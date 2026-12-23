(()=>{
// The coloured light behind the demos. When the project changes, its colour spreads out from the sculpture as a soft wave.
// Waves stack, so changing project again before one has finished simply sends the next one after it.
const tint=document.querySelector('.tint');
if(!tint)return;
const canvas=document.createElement('canvas');
const vertex=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 size,centre,reach;
uniform float turn,stir,breath;
uniform vec3 base,tone[3];
uniform float wave[3];
out vec4 fragColor;
void main(){
 vec2 at=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-centre*size,p=at/(reach*size*(1.+.16*(breath-.35)));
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
 // While the sculpture turns, the light leans round with it.
 float lean=length(p-stir*.2*vec2(sin(turn),-.6*cos(turn)));
 float light=.58*(1.+.42*(breath-.35))*pow(max(0.,1.-lean),1.35)*(1.-.3*stir)+.13+.2*crest;
 vec3 col=mix(vec3(.063,.063,.059),c,light);
 // Dither, because dark gradients show bands otherwise.
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
 fragColor=vec4(col,1.);
}`;
const names=['size','centre','reach','turn','stir','breath','base','tone','wave'];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
let gl,uniforms,ready=false,drawn='',base=null,shown=null,waves=[],calm=0,phase=0,last=0;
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
 if(!ready||hidden||document.hidden)return;
 const w=Math.round(width/2),h=Math.round(height/2),tall=width/height<=.9;
 const spread=waves.map(v=>swift((t-v.start)/1700)),stir=reduced.matches?0:ease(motion.shut);
 // The light breathes while a recording plays: a quick breath in and a long one out, about seven seconds in all.
 // On pause it slows to a stop and nothing is drawn any more.
 const alive=visible&&!player.paused&&!reduced.matches?1:0;
 calm+=(alive-calm)*(1-Math.exp(-dt*2.5));if(Math.abs(alive-calm)<.01)calm=alive;
 phase=(phase+dt*calm*.9)%(Math.PI*2);
 // Breathing alone needs 30 steps a second; a change of project gets every frame.
 const step=waves.length||stir?phase:Math.floor(phase*34)/34,breath=(Math.exp(Math.sin(step))-.368)/2.35;
 const key=[w,h,place.x,place.y,shown,spread,stir&&motion.turn,stir,breath].join();
 if(key===drawn)return;
 drawn=key;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 const tones=[0,1,2].flatMap(i=>waves[i]?.tone||base);
 gl.uniform2f(uniforms.size,w,h);gl.uniform2f(uniforms.centre,place.x/width,place.y/height);
 gl.uniform2f(uniforms.reach,tall?1.1:.66,tall?.62:.95);
 gl.uniform1f(uniforms.turn,motion.turn);gl.uniform1f(uniforms.stir,stir);gl.uniform1f(uniforms.breath,breath);
 gl.uniform3fv(uniforms.base,base);gl.uniform3fv(uniforms.tone,tones);
 gl.uniform1fv(uniforms.wave,[0,1,2].map(i=>spread[i]||0));
 gl.drawArrays(gl.TRIANGLES,0,3);
 canvas.style.opacity=1;
}
function start(){
 gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
 if(gl&&(ready=build())){
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
  canvas.addEventListener('webglcontextrestored',()=>{drawn='';ready=build()});
  tint.append(canvas);requestAnimationFrame(frame);
 }
}
requestAnimationFrame(()=>setTimeout(start,60));
})();
