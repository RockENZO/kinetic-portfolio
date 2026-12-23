(()=>{
// One mesh, one shader, plain WebGL2. Vertices are only a uv grid; the vertex shader bends it into the current form.
const canvas=$('.art canvas');
const vertex=`#version 300 es
precision highp float;
in vec2 uv;
uniform mat4 modelViewMatrix,projectionMatrix;
uniform mat3 normalMatrix;
uniform float a,b,blend,pulse,fit,fine;
uniform vec4 box; // demo frame: half width, half height, corner radius, tube radius
uniform float brand;
uniform vec3 paint[25]; // five colours, each as shadow, body, lift, shine and rim: base, up to three newer ones, and the orange
uniform float wave[3];
flat out vec3 shadow,body,lift,shine,rim; flat out float crest; // worked out once per vertex, not per pixel
out vec3 n; out vec3 pos; out float rib; out float along;
vec2 frame(float s){
 // Walk a rounded rectangle clockwise from the top centre at constant speed, so the ribs stay even.
 float r=box.z,A=box.x-r,B=box.y-r,Q=1.5707963*r,h=2.*(A+B+Q),d=fract(s)*2.*h,side=1.;
 if(d>=h){d-=h;side=-1.;}
 vec2 p;
 if(d<A)p=vec2(d,B+r);
 else if(d<A+Q){float f=(d-A)/r;p=vec2(A+r*sin(f),B+r*cos(f));}
 else if(d<A+Q+2.*B)p=vec2(A+r,B-(d-A-Q));
 else if(d<A+2.*Q+2.*B){float f=(d-A-Q-2.*B)/r;p=vec2(A+r*cos(f),-B-r*sin(f));}
 else p=vec2(2.*A+2.*Q+2.*B-d,-B-r);
 return p*side;
}
vec4 curve(float t,float k){
 // The frame runs the same way round as the forms, so they unwind into each other instead of turning inside out.
 // It also rises and dips in depth, which gives it the sculpture's light and shade.
 if(k>4.5) return vec4(frame(.25-t/6.2831853),.55+1.*sin(t+.25),box.w);
 float c=cos(t),s=sin(t);
 if(k<.5) return vec4((1.88+.86*cos(3.*t))*vec2(cos(2.*t),sin(2.*t))-.22*vec2(1.,0.),.98*sin(3.*t),.77);
 if(k<1.5) return vec4(2.84*c,1.66*sin(2.*t),1.27*s,.81);
 if(k<2.5) return vec4((2.04+.75*cos(5.*t))*vec2(c,s),1.05*sin(5.*t),.68);
 if(k<3.5) return vec4(2.22*c,2.22*s,1.57*sin(3.*t),.86);
 return vec4(2.86*c,2.86*s,.08*cos(8.*t),.54);
}
vec4 form(float t,float k){return curve(t,k)*(k>4.5?1.:fit);}
vec4 path(float t){
 // A change of form travels round the tube instead of happening everywhere at once.
 // The thickness changes over the whole tube together, so no part is ever fatter than its neighbour.
 float late=.25*(.5-.5*cos(t-.8)),m=smoothstep(0.,1.,blend*1.25-late);
 vec4 u=form(t,a),v=form(t,b);
 return vec4(mix(u.xyz,v.xyz,m),u.w*pow(v.w/u.w,smoothstep(0.,1.,blend)));
}
void main(){
 float t=uv.x*6.2831853,angle=uv.y*6.2831853;
 vec4 m=path(t);
 vec3 tangent=normalize(path(t+.002).xyz-path(t-.002).xyz);
 vec3 side=normalize(cross(tangent,vec3(.0001,.0001,1.)));
 vec3 normalDir=cos(angle)*side+sin(angle)*cross(tangent,side);
 rib=t*160.;along=uv.x;
 float width=m.w*(1.+.095*mix(cos(rib),cos(rib*2.),fine)+pulse*.15*sin(9.*t));
 vec3 p=m.xyz+normalDir*width;
 pos=(modelViewMatrix*vec4(p,1.)).xyz;
 n=normalMatrix*normalDir;
 gl_Position=projectionMatrix*vec4(pos,1.);
 // A new colour runs round the tube rib by rib, in the same order as the change of form.
 float turn=(floor(rib/6.2831853+.5)*6.2831853)/160.,order=.5-.5*cos(turn-.8);crest=0.;
 int from=brand>=1.?20:0; // At rest there is only one colour to look up.
 shadow=paint[from];body=paint[from+1];lift=paint[from+2];shine=paint[from+3];rim=paint[from+4];
 if(from==0)for(int i=0;i<4;i++){
  float w=i<3?wave[i]:brand;
  if(w<=0.)continue;
  float front=w*1.45-.2,k=1.-smoothstep(front-.22,front+.22,order);
  int j=5+i*5;
  shadow=mix(shadow,paint[j],k);body=mix(body,paint[j+1],k);lift=mix(lift,paint[j+2],k);
  shine=mix(shine,paint[j+3],k);rim=mix(rim,paint[j+4],k);
  if(i<3)crest+=exp(-pow((order-front)/.16,2.))*smoothstep(0.,.1,w)*(1.-smoothstep(.75,1.,w));
 }
}`;
const fragment=`#version 300 es
precision highp float;
out vec4 fragColor;
uniform float framed,played,fine;
flat in vec3 shadow,body,lift,shine,rim; flat in float crest;
in vec3 n; in vec3 pos; in float rib; in float along;
void main(){
 vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 N=normalize(n);
 vec3 l=normalize(vec3(-.55,.88,.52));
 float f=dot(N,l)*.5+.5;
 float groove=.5+.5*mix(cos(rib),cos(rib*2.),fine);
 float band=dot(face,l)*.5+.5;
 float glow=smoothstep(-13.6,-10.6,pos.z);
 float t=clamp(.08+.46*f+.24*band+.22*glow,0.,1.);
 vec3 col=mix(shadow,body,smoothstep(.2,.64,t));
 col+=lift*smoothstep(.6,.95,t);
 col*=.52+.48*smoothstep(.0,.53,groove);
 col+=shine*(.68+.5*crest)*pow(max(dot(face,normalize(vec3(-.35,.66,1.))),0.),14.)+rim*.22*pow(1.-abs(N.z),3.)+shine*crest*.16*groove;
 col*=.57+.5*glow;

 // Playback is light moving round the frame; the rest falls into the sculpture's own shadow colour.
 float left=smoothstep(-.012,.006,fract(.25-along)-played);
 col=mix(col,col*(.5+.16*body/max(body.r,max(body.g,body.b))),left*framed);
 col+=.045*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 fragColor=vec4(col,1.);
}`;
const COLS=2880,ROWS=40;
const names=['a','b','blend','pulse','played','framed','box','fit','fine','modelViewMatrix','projectionMatrix','normalMatrix','paint','wave','brand'];
// The orange is mixed by hand; the project colours follow the same recipe. Their edge catches the light behind them.
const orange=[.105,.018,.008,1,.206,.012,.14,.19,.04,1,.78,.42,1,.78,.42];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
function mixed(i){
 if(!demos[i]?.[7])return orange;
 const c=rgb(demos[i][7]),light=rgb(demos[i][6]);
 return [...c.map(v=>.012+.1*v*v),...c.map(v=>v*(.74+.26*v)),...c.map(v=>.06+.1*v),...c.map(v=>.45+.55*v),...light.map((v,k)=>.25*c[k]+1.1*v)];
}
let base=orange,shown=-1,waves=[];
let gl,uniforms,count,ready=false,last=-100,drawn='',side=0;
function build(){
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  if(!gl.isContextLost())console.error('Sculpture shader failed:',gl.getProgramInfoLog(program));
  return false;
 }
 gl.useProgram(program);
 const uv=new Float32Array((COLS+1)*(ROWS+1)*2),index=new Uint32Array(COLS*ROWS*6);
 let k=0;
 for(let y=0;y<=ROWS;y++)for(let x=0;x<=COLS;x++){uv[k++]=x/COLS;uv[k++]=1-y/ROWS}
 k=0;
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  const p=x+(COLS+1)*y,q=p+COLS+1;
  index.set([p,q,p+1,q,q+1,p+1],k);k+=6;
 }
 count=k;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
 const slot=gl.getAttribLocation(program,'uv');
 gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,2,gl.FLOAT,false,0,0);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
 // Orthographic camera: half extent 3.92, near .1, far 50, 12 units back.
 const s=1/3.92;
 gl.uniformMatrix4fv(uniforms.projectionMatrix,false,[s,0,0,0,0,s,0,0,0,0,-2/49.9,0,0,0,-50.1/49.9,1]);
 return true;
}
function resolution(){
 // The demo frame is sized in screen pixels; the big sculpture is supersampled a little.
 return Math.min(1900,Math.round(motion.demo?motion.size*Math.min(2,Math.max(1.5,devicePixelRatio)):Math.min(innerHeight,innerWidth)*1.48));
}
function frame(t){
 requestAnimationFrame(frame);
 if(index!==shown){
  // The first project arrives through the ring's own change of colour, later ones as a wave.
  if(shown<0||motion.brand===1||reduced.matches){base=mixed(index);waves=[]}
  else{if(waves.length===3)base=waves.shift().paint;waves.push({paint:mixed(index),start:t})}
  shown=index;
 }
 while(waves.length&&t-waves[0].start>1200)base=waves.shift().paint;
 if(!ready||document.hidden||!motion.show||t-last<(motion.busy||waves.length?15:32))return;
 const m=motion,size=resolution(),flow=[0,1,2].map(i=>waves[i]?swift((t-waves[i].start)/1200):0),brand=motion.brand??1;
 // Draw only when something moved. A frame at rest costs nothing beyond the next lit rib.
 const state=[size,m.a,m.b,m.mix,m.pulse,m.played,m.framed,m.fit,m.fine,...m.box,...flow,shown,brand,m.rx,m.ry,m.rz].join();
 if(state===drawn)return;
 drawn=state;last=t;
 if(size!==side){side=canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
 const a=Math.cos(m.rx),b=Math.sin(m.rx),c=Math.cos(m.ry),d=Math.sin(m.ry),e=Math.cos(m.rz),f=Math.sin(m.rz);
 const r=[c*e,a*f+b*e*d,b*f-a*e*d,-c*f,a*e-b*f*d,b*e+a*f*d,d,-b*c,a*c];
 gl.uniform1f(uniforms.a,m.a);gl.uniform1f(uniforms.b,m.b);gl.uniform1f(uniforms.blend,m.mix);gl.uniform1f(uniforms.pulse,m.pulse);
 gl.uniform1f(uniforms.fit,m.fit);gl.uniform1f(uniforms.fine,m.fine);gl.uniform1f(uniforms.played,m.played);gl.uniform1f(uniforms.framed,m.framed);gl.uniform4fv(uniforms.box,m.box);
 gl.uniform3fv(uniforms.paint,[base,...[0,1,2].map(i=>waves[i]?.paint||base),orange].flat());gl.uniform1fv(uniforms.wave,flow);gl.uniform1f(uniforms.brand,brand);
 gl.uniformMatrix3fv(uniforms.normalMatrix,false,r);
 gl.uniformMatrix4fv(uniforms.modelViewMatrix,false,[r[0],r[1],r[2],0,r[3],r[4],r[5],0,r[6],r[7],r[8],0,0,0,-12,1]);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
 canvas.style.opacity=1;
}
function start(){
 gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl||!(ready=build()))return;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
 canvas.addEventListener('webglcontextrestored',()=>{side=0;drawn='';ready=build()});
 requestAnimationFrame(frame);
}
// Let the page paint its text and still image before compiling shaders.
requestAnimationFrame(()=>setTimeout(start));
})();
