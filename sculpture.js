(()=>{
const canvas=$('canvas'), T=THREE;
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(!gl)return;
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.92,3.92,3.92,-3.92,.1,50);
camera.position.z=12;
const geometry=new T.PlaneGeometry(1,1,960,52);
const uniforms={a:{value:0},b:{value:0},blend:{value:0},pulse:{value:0}};
const shader=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
vertexShader:`
uniform float a,b,blend,pulse;
varying vec3 n; varying vec3 pos; varying float rib;
vec4 curve(float t,float k){
 float c=cos(t),s=sin(t);
 if(k<.5) return vec4((1.88+.86*cos(3.*t))*vec2(cos(2.*t),sin(2.*t))-.22*vec2(1.,0.),.98*sin(3.*t),.77);
 if(k<1.5) return vec4(2.84*c,1.66*sin(2.*t),1.27*s,.81);
 if(k<2.5) return vec4((2.04+.75*cos(5.*t))*vec2(c,s),1.05*sin(5.*t),.68);
 if(k<3.5) return vec4(2.22*c,2.22*s,1.57*sin(3.*t),.86);
 return vec4(2.86*c,2.86*s,.08*cos(8.*t),.54);
}
vec4 path(float t){return mix(curve(t,a),curve(t,b),blend);}
void main(){
 float t=uv.x*6.2831853,angle=uv.y*6.2831853;
 vec4 m=path(t);
 vec3 tangent=normalize(path(t+.002).xyz-path(t-.002).xyz);
 vec3 side=normalize(cross(tangent,vec3(.0001,.0001,1.)));
 vec3 normalDir=cos(angle)*side+sin(angle)*cross(tangent,side);
 rib=t*160.;
 float width=m.w*(1.+.095*cos(rib)+pulse*.15*sin(9.*t));
 vec3 p=m.xyz+normalDir*width;
 pos=(modelViewMatrix*vec4(p,1.)).xyz;
 n=normalMatrix*normalDir;
 gl_Position=projectionMatrix*vec4(pos,1.);
}`,
fragmentShader:`
varying vec3 n; varying vec3 pos; varying float rib;
void main(){
 vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 N=normalize(n);
 vec3 l=normalize(vec3(-.55,.88,.52));
 float f=dot(N,l)*.5+.5;
 float groove=.5+.5*cos(rib);
 float band=dot(face,l)*.5+.5;
 float glow=smoothstep(-13.6,-10.6,pos.z);
 float t=clamp(.08+.46*f+.24*band+.22*glow,0.,1.);
 vec3 col=mix(vec3(.105,.018,.008),vec3(1.,.206,.012),smoothstep(.2,.64,t));
 col+=vec3(.14,.19,.04)*smoothstep(.6,.95,t);
 col*=.52+.48*smoothstep(.0,.53,groove);
 col+=vec3(1.,.78,.42)*(.68*pow(max(dot(face,normalize(vec3(-.35,.66,1.))),0.),14.)+.22*pow(1.-abs(N.z),3.));
 col*=.57+.5*glow;
 col+=.045*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 gl_FragColor=vec4(col,1.);
}`});
const knot=new T.Mesh(geometry,shader); scene.add(knot);
knot.frustumCulled=false;
let last=-100,lastSize=0;
function frame(t){
 requestAnimationFrame(frame);
 if(document.hidden||t-last<(motion.busy?15:32))return;
 if(reduced.matches&&lastSize===motion.rev)return;
 lastSize=motion.rev;last=t;
 const u=motion;
 uniforms.a.value=u.a;uniforms.b.value=u.b;uniforms.blend.value=u.mix;uniforms.pulse.value=u.pulse;
 knot.rotation.set(u.rx,u.ry,u.rz);
 renderer.render(scene,camera);
 canvas.style.opacity=1;
}
function resize(){
 const size=Math.min(1500,Math.round(Math.min(innerHeight,innerWidth)*1.48));
 renderer.setSize(size,size,false);lastSize=-1;
}
resize();window.addEventListener('resize',resize);requestAnimationFrame(frame);
})();
