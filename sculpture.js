(()=>{
// One mesh, one shader, plain WebGL2. Vertices are only a uv grid; the vertex shader bends it into the current form.
const canvas=$('.art canvas');
// The light of the liquid metal. The wormhole and the finds use it as well, so the metal is the same everywhere.
const studio=motion.studio=`// Liquid metal: the light strips of a dark studio, bent by the surface and drifting, with red and blue a little apart.
// After the liquid metal shader of Paper Shaders (Apache-2.0, see PAPER-LICENSE.txt), on the tube's own curvature instead of a flat mask.
float studio(float e,float w){
 // From the floor up: a warm bounce, the dark horizon with one bright line in it, a wide soft light, and a dimmer ceiling.
 float v=mix(.3,.6,smoothstep(-1.1,-.45,e))-.36*smoothstep(-.5,-.16,e);
 v*=1.-smoothstep(-.2-w,-.1+w,e);
 v+=.8*smoothstep(-.045-w,-.02+w,e)*(1.-smoothstep(.0-w,.03+w,e));
 v+=smoothstep(.1-w,.2+w,e)*(1.-.5*smoothstep(.42,.95,e));
 return v+.35*smoothstep(1.02,1.3,e);
}
`;
const vertex=`#version 300 es
precision highp float;
in vec2 uv;
uniform mat4 modelViewMatrix,projectionMatrix;
uniform mat3 normalMatrix;
uniform float a,b,blend,pulse,fit,fine,level;
uniform vec4 box; // demo frame: half width, half height, corner radius, tube radius
uniform float brand;
uniform vec3 paint[25]; // five colours, each as shadow, body, lift, shine and rim: base, up to three newer ones, and the orange
uniform float wave[3];
uniform vec3 pluck[3]; // where the tube was tugged, how far the wave has gone, how strong it still is
uniform float flow,wire,fill;
uniform vec4 soft[48]; // how far each part of the tube has been pulled out of its form, see soft.js
uniform float bent;
uniform vec4 days[40]; // one value for each of the 160 ribs, see now.js
uniform vec4 melt; // liquid metal: where it starts, how far it has spread, how far it has set again, and its drift
uniform vec3 dip; // where the pointer keeps the tube liquid, and how much
uniform highp sampler2D word; // the line that writes hello on About, see script() below
uniform float thin; // the word is a long line, so its ribs stand closer and lower
uniform float cap; // how much of the tube one of its rounded ends takes up
uniform vec3 chart; // how much the ribs show them, which rib is picked and how brightly
flat out vec3 shadow,body,lift,shine,rim; flat out float crest; flat out vec2 heat; // worked out once per vertex, not per pixel
out vec3 n; out vec3 slant; out vec3 pos; out float rib; out float along; out float wet;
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
vec4 script(float t){
 float s=clamp(t/6.2831853,0.,1.)*255.,q=fract(s),r=1.-q;int i=int(s);
 return (texelFetch(word,ivec2(max(i-1,0),0),0)*r*r*r+texelFetch(word,ivec2(i,0),0)*(3.*q*q*q-6.*q*q+4.)+texelFetch(word,ivec2(min(i+1,255),0),0)*(3.*r*r*r-6.*r*r+4.)+texelFetch(word,ivec2(min(i+2,255),0),0)*q*q*q)/6.;
}
vec4 curve(float t,float k){
 if(k>5.5) return script(t);
 // The frame runs the same way round as the forms, so they unwind into each other instead of turning inside out.
 // It also rises and dips in depth, which gives it the sculpture's light and shade.
 if(k>4.5) return vec4(frame(.25-t/6.2831853),.55+1.*sin(t+.25),box.w);
 float c=cos(t),s=sin(t);
 if(k<-.5) return vec4((1.93+.8*cos(5.*t))*vec2(cos(2.*t),sin(2.*t)),1.02*sin(5.*t),.56); // the fifth form, for those who found everything
 if(k<.5) return vec4((1.88+.86*cos(3.*t))*vec2(cos(2.*t),sin(2.*t))-.22*vec2(1.,0.),.98*sin(3.*t),.77);
 if(k<1.5) return vec4(2.84*c,1.66*sin(2.*t),1.27*s,.81);
 if(k<2.5) return vec4((2.04+.75*cos(5.*t))*vec2(c,s),1.05*sin(5.*t),.68);
 if(k<3.5) return vec4(2.22*c,2.22*s,1.57*sin(3.*t),.86);
 // The ring sways a little in depth. Where it leans, its ribs close up and the outline looks thinner, so on Now it lies level.
 return vec4(2.86*c,2.86*s,.08*cos(8.*t)*(1.-level),.54);
}
vec4 form(float t,float k){return curve(t,k)*(k>4.5?1.:fit);}
bool written(){return max(a,b)>5.5;}
float inked(float t){return smoothstep(0.,1.,(blend*1.2-clamp(t/6.2831853,0.,1.))/.2);}
vec3 pulled(float t){
 float u=fract(t/6.2831853)*48.,q=fract(u),r=1.-q;int i=int(u);
 // The word has two ends, and they do not hold on to each other.
 if(written()){
  u=clamp(t/6.2831853,0.,1.)*48.;i=int(u);q=u-float(i);r=1.-q;
  return (soft[clamp(i-1,0,47)].xyz*r*r*r+soft[min(i,47)].xyz*(3.*q*q*q-6.*q*q+4.)+soft[min(i+1,47)].xyz*(3.*r*r*r-6.*r*r+4.)+soft[min(i+2,47)].xyz*q*q*q)/6.;
 }
 return (soft[(i+47)%48].xyz*r*r*r+soft[i%48].xyz*(3.*q*q*q-6.*q*q+4.)+soft[(i+1)%48].xyz*(3.*r*r*r-6.*r*r+4.)+soft[(i+2)%48].xyz*q*q*q)/6.;
}
vec4 path(float t){
 // A change of form travels round the tube instead of happening everywhere at once.
 // The thickness changes over the whole tube together, so no part is ever fatter than its neighbour.
 float late=.25*(.5-.5*cos(t-.8)),m=smoothstep(0.,1.,blend*1.25-late);
 if(written()){
  // Writing: the ring opens at its left, and the tube runs out of it like a thread into the letters, from the first to the last.
  float s=clamp(t/6.2831853,0.,1.),k=inked(t),e=clamp(min(s,1.-s)/(cap*mix(5.,1.,b>5.5?k:1.-k)),0.,1.),even=smoothstep(0.,1.,blend);
  vec4 u=form(a>5.5?t:t+3.1415927,a),v=form(b>5.5?t:t+3.1415927,b);
  vec3 p=mix(u.xyz,v.xyz,k);if(bent>0.)p+=pulled(t);
  return vec4(p,mix(u.w,v.w,even)*mix(1.,sqrt(1.-(1.-e)*(1.-e))+.0005,smoothstep(0.,.02,a>5.5?1.-blend:blend)));
 }
 vec4 u=form(t,a),v=form(t,b);
 vec3 p=mix(u.xyz,v.xyz,m);if(bent>0.)p+=pulled(t);
 return vec4(p,u.w*pow(v.w/u.w,smoothstep(0.,1.,blend)));
}
float ribs(float t){
 float r=t*160.+flow;
 for(int i=0;i<3;i++)if(pluck[i].z!=0.){
  float x=mod(t-pluck[i].x+3.1415927,6.2831853)-3.1415927,d=abs(x);
  r-=pluck[i].z*exp(-pow((d-pluck[i].y)/.36,2.))*smoothstep(0.,.75,d)*smoothstep(3.1415927,2.6,d)*sign(x);
 }
 return r;
}
float back(float x){x=clamp(x,0.,1.)-1.;return 1.+2.2*x*x*x+1.2*x*x;}
void main(){
 float t=uv.x*6.2831853,angle=uv.y*6.2831853;
 vec4 m=path(t);
 vec3 ahead=path(t+.002).xyz,behind=path(t-.002).xyz,run=ahead-behind,tangent=normalize(run);
 vec3 side=normalize(cross(tangent,vec3(.0001,.0001,1.)));
 vec3 normalDir=cos(angle)*side+sin(angle)*cross(tangent,side);
 // Ribs slide along the tube: with the page, and in a wave after a tug. The thickness stays the same.
 rib=ribs(t);along=uv.x;crest=0.;
 for(int i=0;i<3;i++)if(pluck[i].z!=0.){
  float x=mod(t-pluck[i].x+3.1415927,6.2831853)-3.1415927,d=abs(x);
  float push=pluck[i].z*exp(-pow((d-pluck[i].y)/.36,2.))*smoothstep(0.,.75,d)*smoothstep(3.1415927,2.6,d);
  crest+=abs(push)*.028; // the squeezed ribs catch a little more light
 }
 // Opening: a thin wire traces the form, then the tube fills out behind it.
 float grown=1.;
 if(fill<1.){
  float way=abs(mod(t-1.2+3.1415927,6.2831853)-3.1415927)/3.1415927;
  grown=max(.045*smoothstep(0.,.03,wire*1.04-way),back((fill*1.45-way)/.45));
 }
 // Liquid metal has no ribs: they sink in as it melts and rise again as it sets. The thickness stays the same.
 wet=0.;
 if(melt.y>0.){
  float d=abs(mod(t-melt.x+3.1415927,6.2831853)-3.1415927)/3.1415927;
  wet=smoothstep(0.,.3,melt.y*1.3-d)*(1.-smoothstep(0.,.3,melt.z*1.3-d));
 }
 // Whatever is not part of the word yet is still liquid.
 if(written()){float k=inked(t);wet=max(wet,b>5.5?(1.-k)*smoothstep(0.,.02,blend):k*smoothstep(0.,.02,1.-blend));}
 if(dip.z>0.){
  vec3 at=(modelViewMatrix*vec4(m.xyz,1.)).xyz;vec2 off=at.xy-dip.xy;
  float near=min(1.,dip.z*1.25)*(1.-smoothstep(.55,1.6,length(off)))*smoothstep(-13.6,-12.3,at.z);
  wet=1.-(1.-wet)*(1.-near);
 }
 float deep=.095*(1.-wet)*(1.-.32*thin);
 float width=grown*m.w*(1.+deep*mix(mix(cos(rib),cos(rib*2.),fine),cos(rib*3.),thin)+pulse*.15*sin(9.*t));
 vec3 p=m.xyz+normalDir*width;
 pos=(modelViewMatrix*vec4(p,1.)).xyz;
 n=normalMatrix*normalDir;
 // The slope of each rib's flank, worked out exactly, so light runs over it without steps.
 float pace=length(run)/.004,bend=dot(normalDir,ahead-2.*m.xyz+behind)/(.000004*pace*pace);
 float rise=-grown*m.w*deep*mix(mix(sin(rib),2.*sin(rib*2.),fine),3.*sin(rib*3.),thin)*(ribs(t+.001)-ribs(t-.001))/.002;
 slant=normalMatrix*(normalDir-tangent*rise/(pace*max(1.-bend*width,.12)));
 gl_Position=projectionMatrix*vec4(pos,1.);
 heat=vec2(1.,0.);
 if(chart.x>0.){
  float k=mod(floor(t*25.464791+.5),160.),d=abs(mod(k-chart.y+80.,160.)-80.);int i=int(k);
  heat=vec2(days[i/4][i%4],chart.z*exp(-d*d*.55));
 }
 // A new colour runs round the tube rib by rib, in the same order as the change of form.
 float turn=(floor(t*25.464791+.5)*6.2831853)/160.,order=.5-.5*cos(turn-.8);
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
uniform float framed,played,fine,thin;
uniform vec3 chart;
uniform vec2 lamp;
uniform vec4 sun; // where the daylight comes from, how far night has fallen, and how much of all this reaches the tube here
uniform vec3 warm; // the colour of that light
uniform vec3 spot; // where the pointer's own light hangs in front of the tube, and how bright it is
flat in vec3 shadow,body,lift,shine,rim; flat in float crest; flat in vec2 heat;
in vec3 n; in vec3 slant; in vec3 pos; in float rib; in float along; in float wet;
uniform vec4 melt;
${studio}vec3 liquid(vec3 N){
 vec2 q=pos.xy*.34,r=2.*N.z*N.xy;float T=melt.w;
 q+=.34*vec2(sin(q.y*2.1+T*.9),cos(q.x*1.8-T*.7));
 float edge=pow(1.-abs(N.z),2.),e=.95*r.y-.34*r.x+.42*sin(q.x*2.6+q.y*1.9+T*.8)+.1+.35*edge*sin(q.y*3.+T*.5),w=fwidth(e)*.8,apart=.008+.03*edge;
 return vec3(studio(e+apart,w),studio(e,w),studio(e-apart,w));
}
void main(){
 vec3 face=normalize(slant);
 vec3 N=normalize(n);
 float low=sun.w*(1.-sun.z);
 vec3 l=normalize(vec3(mix(vec2(-.55,.88),sun.xy,low)+vec2(.75,.4)*lamp*(1.-.5*low),.52));
 float f=dot(N,l)*.5+.5;
 float groove=mix(.5+.5*mix(mix(cos(rib),cos(rib*2.),fine),cos(rib*3.),thin),.85,wet);
 float band=dot(face,l)*.5+.5;
 float glow=smoothstep(-13.6,-10.6,pos.z);
 float t=clamp(.08+.46*f+.24*band+.22*glow,0.,1.);
 vec3 col=mix(shadow,body,smoothstep(.2,.64,t));
 col+=lift*smoothstep(.6,.95,t);
 col*=.52+.48*smoothstep(.0,.53,groove);
 col+=shine*(.68+.5*crest)*pow(max(dot(face,normalize(vec3(mix(vec2(-.35,.66),sun.xy*vec2(.7,.72),low)+vec2(.5,.4)*lamp,1.))),0.),14.)+rim*.22*pow(1.-abs(N.z),3.)+shine*crest*.16*groove;
 if(wet>.002){
  vec3 s=liquid(N),metal=mix(mix(shadow,body,smoothstep(0.,.62,s)),mix(shine,vec3(1.),.42),smoothstep(.55,1.05,s));
  // The studio is dimmer below, so the tube keeps its weight.
  metal=1.1*metal*mix(vec3(1.),.5*body+.5,.75-.75*f)*(.78+.34*f)+rim*.25*pow(1.-abs(N.z),3.);
  col=mix(col,metal,wet);
 }
 col*=.57+.5*glow;
 col*=mix(vec3(1.),warm,sun.w);
 // After dark the tube is a lantern: light from inside shows through the thin folds between the ribs.
 float inside=sun.z*sun.w,fold=1.-groove;
 col+=(1.-.55*wet)*inside*(body*(.38+1.*fold*fold)+shine*.5*pow(fold,4.))*(.3+.7*abs(N.z))*(.5+.6*glow);

 // On Now each rib is as bright as its day. A day with nothing in it is left in the page's own ink.
 if(chart.x>0.){
  float v=heat.x,some=smoothstep(0.,.04,v);
  vec3 ash=dot(col,vec3(.42,.5,.08))*vec3(.4,.39,.37)+vec3(.035,.034,.032)*(1.+1.6*inside)*(.4+groove);
  vec3 ember=col*(.62+.5*v)+body*(.05+.27*v*v)*groove;
  vec3 told=mix(ash,ember,some*(.42+.58*sqrt(v)));
  told+=(body*.55+shine*.3)*heat.y*(.35+.65*groove);
  col=mix(col,told,chart.x*(1.-.75*wet)); // the numbers show as the metal sets
 }

 // Playback is light moving round the frame; the rest falls into the sculpture's own shadow colour.
 float left=smoothstep(-.012,.006,fract(.25-along)-played);
 col=mix(col,col*(.5+.16*body/max(body.r,max(body.g,body.b))),left*framed);
 // The pointer holds a small lamp: nearby ribs brighten and carry a gloss that slides along as it moves.
 if(spot.z>0.){
  vec3 to=vec3(spot.xy,-6.8)-pos,aim=normalize(to);
  // The frame is thinner and stands round the pointer, so the lamp reaches further there.
  float near=spot.z*exp(-mix(.17,.11,framed)*dot(to.xy,to.xy))*(.35+.65*glow)*(1.+.9*framed);
  col+=body*near*.4*max(dot(face,aim),0.)*groove+shine*near*1.05*pow(max(dot(face,normalize(aim+vec3(0.,0.,1.))),0.),26.);
 }
 col+=.045*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 fragColor=vec4(col,1.);
}`;
// A phone shows the tube at a third of the size, so it needs fewer points.
const light=Math.min(innerWidth,innerHeight)<600,COLS=light?1920:2880,ROWS=light?28:40;
const names=['a','b','blend','pulse','played','framed','box','fit','fine','level','modelViewMatrix','projectionMatrix','normalMatrix','paint','wave','brand','pluck','flow','wire','fill','lamp','spot','sun','warm','soft','bent','days','chart','melt','dip','word','cap','thin'];
// The orange is mixed by hand; the project colours follow the same recipe. Their edge catches the light behind them.
const orange=[.105,.018,.008,1,.206,.012,.14,.19,.04,1,.78,.42,1,.78,.42];
const golden=[.11,.05,.004,.98,.6,.07,.1,.2,.12,1,.93,.6,1,.84,.42];let gold=0;
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
function mixed(pair){
 if(!pair?.[1])return orange;
 const c=rgb(pair[1]),glow=rgb(pair[0]);
 return [...c.map(v=>.012+.1*v*v),...c.map(v=>v*(.74+.26*v)),...c.map(v=>.06+.1*v),...c.map(v=>.45+.55*v),...glow.map((v,k)=>.25*c[k]+1.1*v)];
}
motion.mixed=mixed;
let base=orange,shown=-1,waves=[];
// The word is one line without lifting the pen, laid down as points and rounded off. Where it crosses itself the later stroke
// passes in front, so it is a real tube that could be picked up. x-height is 1; soft.js reads the same table.
const pen=[-60,12,-24,12,22,52,68,135,90,205,78,244,48,234,32,175,22,95,16,28,20,3,33,-3,45,12,54,44,76,84,103,102,124,80,126,34,144,2,176,12,214,44,247,80,232,108,200,92,190,46,210,8,248,2,290,36,330,110,352,195,338,242,308,234,292,172,287,80,298,18,328,1,366,36,406,110,428,195,414,242,384,234,368,172,363,80,374,18,404,0,440,16,472,58,502,92,524,106,480,84,472,46,490,8,528,0,566,20,576,58,560,96,530,106,520,84,548,66,590,70,634,98];
const SIZE=1.9,THICK=.31;
function script(){
 const P=[];for(let i=0;i<pen.length;i+=2)P.push([pen[i]/100*SIZE,pen[i+1]/100*SIZE]);
 const at=i=>P[i<0?0:i>=P.length?P.length-1:i],even=(list,n)=>{
  const L=[0];for(let i=1;i<list.length;i++)L[i]=L[i-1]+Math.hypot(list[i][0]-list[i-1][0],list[i][1]-list[i-1][1]);
  let j=1;return Object.assign(Array.from({length:n},(_,i)=>{const s=L.at(-1)*i/(n-1);while(j<L.length-1&&L[j]<s)j++;const f=(s-L[j-1])/(L[j]-L[j-1]||1);return [0,1].map(c=>lerp(list[j-1][c],list[j][c],f))}),{long:L.at(-1)});
 };
 let line=[];
 for(let i=0;i<P.length-1;i++)for(let s=0;s<24;s++){const t=s/24,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];line.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
 line=even([...line,P.at(-1)],512);
 // Rounded off by a few passes, so light runs along the bends without a kink.
 for(let n=0;n<16;n++)line=line.map((p,i)=>i&&i<511?[0,1].map(k=>(line[i-1][k]+2*p[k]+line[i+1][k])/4):p);
 line=even(line,256);
 const deep=new Float32Array(256),raise=(at,by)=>{for(let i=0;i<256;i++)deep[i]+=by*Math.exp(-(((i-at)/7)**2))};
 for(let i=0;i<255;i++)for(let j=i+4;j<255;j++){
  const [a,b,c,d]=[line[i],line[i+1],line[j],line[j+1]],side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0){raise(i+.5,-THICK*1.08);raise(j+.5,THICK*1.08)}
 }
 const xs=line.map(p=>p[0]),ys=line.map(p=>p[1]),mid=v=>(Math.min(...v)+Math.max(...v))/2,X=mid(xs),Y=mid(ys);
 const table=new Float32Array(1024);line.forEach((p,i)=>table.set([p[0]-X,p[1]-Y,Math.max(-.5,Math.min(.5,deep[i])),THICK],i*4));
 return {table,cap:THICK/line.long,at(t){const s=clamp(t/6.2831853)*255,i=Math.min(254,s|0),f=s-i;return [0,1,2,3].map(c=>lerp(table[i*4+c],table[i*4+4+c],f))}};
}
const word=motion.word=script();
let gl,uniforms,count,program,ready=false,last=-100,drawn='',side='',opened=0,spread=false;
// Still, the tube is ribbed. Whenever it changes its form or its place it is liquid metal, and it sets again where it arrives.
// Under the pointer it stays liquid, too. It is poured when the page opens.
let hot=0,cold=0,heat=-1e4,source=1.2,quick=false,drift=0,seen=0,dip=[0,0,0];
// How far the pointer is from the line of the frame or the ring. The other forms fill their place, so there it is always near.
function near(x,y){
 const m=motion,k=m.mix<.5?m.a:m.b,[w,h,r]=m.box;
 if(k===4)return Math.abs(Math.hypot(x,y)-2.86*m.fit);
 if(k!==5)return 0;
 const X=Math.abs(x)-w+r,Y=Math.abs(y)-h+r;
 return Math.abs(Math.hypot(Math.max(X,0),Math.max(Y,0))+Math.min(Math.max(X,Y),0)-r);
}
function smelt(t){
 const dt=Math.min(.1,(t-seen)/1000),m=motion;seen=t;
 if(reduced.matches){hot=0;dip[2]=0;return [0,0,0,0]}
 if(m.melted>heat){heat=m.melted;if(!hot){cold=0;source=m.from??.8;quick=!!m.quick}else quick=quick&&!!m.quick} // still liquid: it goes on from where it is
 if(m.moving){heat=Math.max(heat,t-(hot<.99?420:700));if(!hot){cold=0;source=.8}quick=false}
 // A quick melt is only a drop of liquid that runs round the tube once.
 if(quick&&hot){hot=Math.min(1,hot+dt/.9);if(t-heat>190)cold=Math.min(1,cold+dt/.95)}
 else if(t-heat<760){hot=Math.min(1,hot+dt/.42);cold=Math.max(0,cold-dt/.4)}
 else if(hot){hot=Math.min(1,hot+dt/.42);cold=Math.min(1,cold+dt/1.5)}
 if(cold===1)hot=cold=0;
 // The liquid follows the pointer a little late and sets behind it.
 const [x,y]=m.spot,want=near(x,y)<1.9?m.dip||0:0,k=1-Math.exp(-dt*7);
 dip=dip[2]<.01&&!want?[x,y,0]:dip[2]<.01?[x,y,.011]:[lerp(dip[0],x,k),lerp(dip[1],y,k),lerp(dip[2],want,1-Math.exp(-dt*(want>dip[2]?5:2.2)))];
 if(hot||dip[2])drift+=dt;
 return [source,ease(hot),ease(cold),drift];
}
function compile(){
 program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
}
function build(){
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
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,256,1,0,gl.RGBA,gl.FLOAT,word.table);
 uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
 gl.uniform1i(uniforms.word,0);gl.uniform1f(uniforms.cap,word.cap);
 // Orthographic camera: half extent 3.92, near .1, far 50, 12 units back.
 const s=1/3.92;
 gl.uniformMatrix4fv(uniforms.projectionMatrix,false,[s,0,0,0,0,s,0,0,0,0,-2/49.9,0,0,0,-50.1/49.9,1]);
 return true;
}
// A pulled tube can reach anywhere, so while it is out of shape the drawing covers the whole window.
function resolution(whole){
 if(whole){const k=Math.min(2,Math.sqrt(3.7e6/width/height));return [Math.round(width*k),Math.round(height*k)]}
 // The demo frame is sized in screen pixels; the big sculpture is supersampled a little.
 const side=Math.min(1900,Math.round(motion.demo?motion.size*Math.min(2,Math.max(1.5,devicePixelRatio)):Math.min(innerHeight,innerWidth)*1.48));
 return [side,side];
}
function frame(t){
 requestAnimationFrame(frame);
 const rich=forms[form]==='Gold'?1:0;gold=reduced.matches||Math.abs(rich-gold)<.004?rich:lerp(gold,rich,.07);
 const own=gold?orange.map((v,i)=>lerp(v,golden[i],gold)):orange;
 const pair=motion.pair||demos[index]?.slice(6),key=motion.pair?pair.join():index;
 if(key!==shown){
  // The first project arrives through the ring's own change of colour, later ones as a wave.
  if(shown<0||motion.brand===1||motion.sight||reduced.matches){base=mixed(pair);waves=[]}
  else{if(waves.length===3)base=waves.shift().paint;waves.push({paint:mixed(pair),start:t})}
  shown=key;
 }
 while(waves.length&&t-waves[0].start>1200)base=waves.shift().paint;
 if(!ready||document.hidden||!motion.show||motion.shelved||t-last<(motion.busy||waves.length||motion.plucks?.length||opened!==1?15:32))return;
 const m=motion,soft=m.soft,whole=!!((soft?.wide||m.wide)&&m.at),size=resolution(whole),flow=[0,1,2].map(i=>waves[i]?swift((t-waves[i].start)/1200):0),brand=motion.brand??1;
 const plucks=(motion.plucks||[]).filter(k=>t-k.start<1500);
 if(motion.plucks)motion.plucks=plucks;
 const tugs=[0,1,2].flatMap(i=>{const k=plucks[i],age=k?Math.max(0,t-k.start)/1000:0;return k?[k.at,age*2.5,k.force*Math.exp(-age*1.1)*Math.min(1,age*5)*Math.min(1,(1.5-age)*4)]:[0,0,0]});
 // The first drawing on the first page is the opening; anywhere else the sculpture is simply there.
 if(!opened)opened=reduced.matches||progress>.1?1:t;
 const since=opened===1?9999:t-opened,wire=swift(since/1300),fill=since>2300?1:swift((since-260)/2040)*.9999;
 if(since>2900)opened=1;
 const lamp=motion.light||[0,0],spot=motion.spot||[0,0,0],ry=m.ry-1.5*(1-swift(since/2800)),flowed=(motion.flow||0)%6.2831853;
 const days=m.days,chart=days&&!dive?(m.chart||0)*days.on:0;
 const sky=window.sky,by=sky?m.day??1:0;
 const melt=smelt(t);
 if(since<1500&&opened!==1){hot=1;cold=0;heat=t-760+Math.max(0,1500-since);melt.splice(1,2,1,0)}
 // Draw only when something moved. A frame at rest costs nothing beyond the next lit rib.
 const state=[gold,...size,whole?m.size+m.at.join():'',m.a,m.b,m.mix,m.pulse,m.played,m.framed,m.fit,m.fine,m.level,m.thin,...m.box,...flow,shown,brand,...tugs,...lamp,...spot,wire,fill,motion.flow,by,by&&sky.rev,m.rx,ry,m.rz,soft?.rev,chart,chart&&days.rev,chart&&days.pick,chart&&days.lit,...melt,...dip].join();
 if(state===drawn)return;
 drawn=state;last=t;
 if(side!==size.join()){side=size.join();[canvas.width,canvas.height]=size;gl.viewport(0,0,...size)}
 if(whole||spread){
  // In the window's own measures: the box sits inside .art, which is scaled about its middle.
  const box=Math.min(width,height),k=m.size/box,[x,y]=whole?m.at:[0,0],s=1/3.92;
  Object.assign(canvas.style,whole?{position:'absolute',left:box/2-x/k+'px',top:box/2-y/k+'px',width:width/k+'px',height:height/k+'px'}:{position:'',left:'',top:'',width:'',height:''});
  const X=whole?m.size*s/width:s,Y=whole?m.size*s/height:s;
  gl.uniformMatrix4fv(uniforms.projectionMatrix,false,[X,0,0,0,0,Y,0,0,0,0,-2/49.9,0,whole?2*x/width-1:0,whole?1-2*y/height:0,-50.1/49.9,1]);
  spread=whole;
 }
 gl.uniform1f(uniforms.bent,soft?.on?1:0);if(soft?.on)gl.uniform4fv(uniforms.soft,soft.points);
 gl.uniform4fv(uniforms.melt,melt);gl.uniform3fv(uniforms.dip,dip);
 gl.uniform3f(uniforms.chart,chart,days?.pick||0,days?.lit||0);if(chart)gl.uniform4fv(uniforms.days,days.levels);
 const a=Math.cos(m.rx),b=Math.sin(m.rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(m.rz),f=Math.sin(m.rz);
 const r=[c*e,a*f+b*e*d,b*f-a*e*d,-c*f,a*e-b*f*d,b*e+a*f*d,d,-b*c,a*c];
 gl.uniform1f(uniforms.a,m.a);gl.uniform1f(uniforms.b,m.b);gl.uniform1f(uniforms.blend,m.mix);gl.uniform1f(uniforms.pulse,m.pulse);
 gl.uniform1f(uniforms.fit,m.fit);gl.uniform1f(uniforms.fine,m.fine);gl.uniform1f(uniforms.level,m.level||0);gl.uniform1f(uniforms.thin,m.thin||0);gl.uniform1f(uniforms.played,m.played);gl.uniform1f(uniforms.framed,m.framed);gl.uniform4fv(uniforms.box,m.box);
 gl.uniform3fv(uniforms.paint,[base,...[0,1,2].map(i=>waves[i]?.paint||base),own].flat());gl.uniform1fv(uniforms.wave,flow);gl.uniform1f(uniforms.brand,brand);
 gl.uniform3fv(uniforms.pluck,tugs);gl.uniform1f(uniforms.flow,flowed);gl.uniform1f(uniforms.wire,wire);gl.uniform1f(uniforms.fill,fill);gl.uniform2fv(uniforms.lamp,lamp);gl.uniform3fv(uniforms.spot,spot);gl.uniform4fv(uniforms.sun,by?[...sky.light,sky.night,by]:[0,0,0,0]);gl.uniform3fv(uniforms.warm,sky?.warm||[1,1,1]);
 gl.uniformMatrix3fv(uniforms.normalMatrix,false,r);
 gl.uniformMatrix4fv(uniforms.modelViewMatrix,false,[r[0],r[1],r[2],0,r[3],r[4],r[5],0,r[6],r[7],r[8],0,0,0,-12,1]);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
 canvas.style.opacity=1;
}
// Phones take a while to compile a shader. Where the browser can do that on the side, the page keeps moving meanwhile.
function prepare(){
 compile();
 const aside=gl.getExtension('KHR_parallel_shader_compile');
 (function check(){
  if(aside&&!gl.isContextLost()&&!gl.getProgramParameter(program,aside.COMPLETION_STATUS_KHR))return void setTimeout(check,8);
  art.classList.toggle('still',!(motion.ready=ready=build()));
 })();
}
function start(){
 gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
 if(!gl){art.classList.add('still');return}
 prepare();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();motion.ready=ready=false;art.classList.add('still')});
 canvas.addEventListener('webglcontextrestored',()=>{side='';spread=true;drawn='';prepare()});
 requestAnimationFrame(frame);
}
// The page paints its text first.
requestAnimationFrame(()=>setTimeout(start));
})();
