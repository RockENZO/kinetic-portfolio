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
}`;
const fragment=`#version 300 es
precision highp float;
out vec4 fragColor;
uniform float framed,played,fine;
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
 vec3 col=mix(vec3(.105,.018,.008),vec3(1.,.206,.012),smoothstep(.2,.64,t));
 col+=vec3(.14,.19,.04)*smoothstep(.6,.95,t);
 col*=.52+.48*smoothstep(.0,.53,groove);
 col+=vec3(1.,.78,.42)*(.68*pow(max(dot(face,normalize(vec3(-.35,.66,1.))),0.),14.)+.22*pow(1.-abs(N.z),3.));
 col*=.57+.5*glow;

 // Playback is light moving round the frame; the rest falls into the sculpture's own shadow colour.
 float left=smoothstep(-.012,.006,fract(.25-along)-played);
 col=mix(col,col*vec3(.66,.5,.5),left*framed);
 col+=.045*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 fragColor=vec4(col,1.);
}`;
const COLS=2880,ROWS=40;
const names=['a','b','blend','pulse','played','framed','box','fit','fine','modelViewMatrix','projectionMatrix','normalMatrix'];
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
 if(!ready||document.hidden||!motion.show||t-last<(motion.busy?15:32))return;
 const m=motion,size=resolution();
 // Draw only when something moved. A frame at rest costs nothing beyond the next lit rib.
 const state=[size,m.a,m.b,m.mix,m.pulse,m.played,m.framed,m.fit,m.fine,...m.box,m.rx,m.ry,m.rz].join();
 if(state===drawn)return;
 drawn=state;last=t;
 if(size!==side){side=canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
 const a=Math.cos(m.rx),b=Math.sin(m.rx),c=Math.cos(m.ry),d=Math.sin(m.ry),e=Math.cos(m.rz),f=Math.sin(m.rz);
 const r=[c*e,a*f+b*e*d,b*f-a*e*d,-c*f,a*e-b*f*d,b*e+a*f*d,d,-b*c,a*c];
 gl.uniform1f(uniforms.a,m.a);gl.uniform1f(uniforms.b,m.b);gl.uniform1f(uniforms.blend,m.mix);gl.uniform1f(uniforms.pulse,m.pulse);
 gl.uniform1f(uniforms.fit,m.fit);gl.uniform1f(uniforms.fine,m.fine);gl.uniform1f(uniforms.played,m.played);gl.uniform1f(uniforms.framed,m.framed);gl.uniform4fv(uniforms.box,m.box);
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
