(()=>{
if(typeof LINK==='undefined'||LINK!==3||reduced.matches)return;
// The sculpture can be held. Points along the tube are tied to their neighbours and to the form they belong to, so a pull in
// one place draws the rest along, strands push each other aside, and letting go sends the tube ringing back into shape.
// The same tube shoves the big letters it runs into. All of it sleeps, at no cost, until a pointer touches the tube.
const N=48,STEP=1/240,TAU=Math.PI*2;
const d=new Float32Array(N*3),v=new Float32Array(N*3),f=new Float32Array(N*3),rest=new Float32Array(N*3),seen=new Float32Array(N*3);
const points=new Float32Array(N*4);
let awakeFor=0,hold=null,turnX=0,turnY=0,before=0,spare=0,wide=false,over=false,px=0,py=0,pt=0,thick=.8;
motion.soft={points,wide:false,rev:0,find:(x,y,reach)=>find(x,y,reach)};
const calm=()=>!motion.ready||reduced.matches||dive||progress>1.25&&progress<8.92||motion.sight>0;
// The forms, as the vertex shader draws them.
function curve(t,k){
 if(k===6)return motion.word.at(t);
 const c=Math.cos(t),s=Math.sin(t);
 if(k===0){const r=1.88+.86*Math.cos(3*t);return [r*Math.cos(2*t)-.22,r*Math.sin(2*t),.98*Math.sin(3*t),.77]}
 if(k===1)return [2.84*c,1.66*Math.sin(2*t),1.27*s,.81];
 if(k===2){const r=2.04+.75*Math.cos(5*t);return [r*c,r*s,1.05*Math.sin(5*t),.68]}
 if(k===3)return [2.22*c,2.22*s,1.57*Math.sin(3*t),.86];
 if(k<0){const r=1.93+.8*Math.cos(5*t);return [r*Math.cos(2*t),r*Math.sin(2*t),1.02*Math.sin(5*t),.56]}
 return [2.86*c,2.86*s,.08*Math.cos(8*t),.54];
}
// The word on About has two ends; every other form is closed.
let open=false;const nth=i=>open?i<0?0:i>=N?N-1:i:(i%N+N)%N;
function place(t){
 if(motion.b===6){
  const {a,mix}=motion,k=ease((mix*1.2-t/TAU)/.2),w=curve(t,6);if(k===1)return w;
  const u=curve(t+Math.PI,a>4?4:a).map(v=>v*motion.fit);return [0,1,2,3].map(c=>lerp(u[c],w[c],c<3?k:ease(mix)));
 }
 const {a,b,mix}=motion,late=.25*(.5-.5*Math.cos(t-.8)),m=ease(mix*1.25-late),u=curve(t,a>4?b:a),w=curve(t,b);
 return [lerp(u[0],w[0],m),lerp(u[1],w[1],m),lerp(u[2],w[2],m),u[3]*(w[3]/u[3])**ease(mix)];
}
let R=[1,0,0,0,1,0,0,0,1];
function pose(){
 const {rx,ry,rz}=motion,a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),s=Math.sin(ry),e=Math.cos(rz),g=Math.sin(rz);
 R=[c*e,a*g+b*e*s,b*g-a*e*s,-c*g,a*e-b*g*s,b*e+a*g*s,s,-b*c,a*c];open=motion.b===6;
 for(let i=0;i<N;i++){const q=place(i/N*TAU);rest[i*3]=q[0];rest[i*3+1]=q[1];rest[i*3+2]=q[2];thick=q[3]}
}
const toView=(x,y,z)=>[R[0]*x+R[3]*y+R[6]*z,R[1]*x+R[4]*y+R[7]*z,R[2]*x+R[5]*y+R[8]*z];
const toForm=(x,y,z)=>[R[0]*x+R[1]*y+R[2]*z,R[3]*x+R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z];
// The displacement between the points is a smooth curve, the same one the shader draws.
function weights(u){
 const i=Math.floor(u),q=u-i,r=1-q;
 return [[nth(i-1),r*r*r/6],[nth(i),(3*q*q*q-6*q*q+4)/6],[nth(i+1),(3*r*r*r-6*r*r+4)/6],[nth(i+2),q*q*q/6]];
}
function blend(list,u){let x=0,y=0,z=0;for(const [i,w] of weights(u)){x+=list[i*3]*w;y+=list[i*3+1]*w;z+=list[i*3+2]*w}return [x,y,z]}
const unit=()=>7.84/motion.size,view=(x,y)=>[(x-motion.at[0])*unit(),(motion.at[1]-y)*unit()];
// The strand nearest to the eye under the pointer.
function find(x,y,reach){
 if(calm()||!motion.at)return null;
 const [X,Y]=view(x,y);
 if(Math.hypot(X,Y)>(motion.b===6?9:7))return null;
 pose();
 let best=null;
 for(let j=0;j<N*4;j++){
  const u=j/4,q=place(u/N*TAU),e=blend(d,u),p=toView(q[0]+e[0],q[1]+e[1],q[2]+e[2]),gap=Math.hypot(p[0]-X,p[1]-Y);
  if(gap<q[3]*reach&&(!best||p[2]-gap*.5>best.z-best.gap*.5))best={u,z:p[2],gap,dx:p[0]-X,dy:p[1]-Y};
 }
 return best;
}
const wakeUp=()=>{if(!awakeFor){before=performance.now();spare=0;requestAnimationFrame(run)}awakeFor=1};
const control='a,button,input,dialog,.film,.strip';
addEventListener('pointerdown',e=>{
 if(e.button||hold||e.target.closest?.(control)&&e.target.id!=='grab')return;
 const at=find(e.clientX,e.clientY,e.pointerType==='mouse'?1.12:1.5);
 if(!at)return;
 hold={id:e.pointerId,u:at.u,dx:at.dx,dy:at.dy,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,pull:0};
 motion.held=true;document.documentElement.classList.add('holding');wakeUp();
});
addEventListener('mousedown',e=>{if(hold&&e.target.id!=='grab')e.preventDefault()});
addEventListener('pointermove',e=>{
 if(hold){if(e.pointerId===hold.id){hold.x=e.clientX;hold.y=e.clientY}return}
 if(e.pointerType!=='mouse'||e.buttons)return;
 // A mouse passing over the tube strokes it.
 const now=performance.now(),gap=Math.max(.004,(now-pt)/1000),mx=e.clientX-px,my=e.clientY-py;
 px=e.clientX;py=e.clientY;pt=now;
 const at=e.target.closest?.(control)&&e.target.id!=='grab'?null:find(px,py,1.12);
 if(!!at!==over){over=!!at;document.documentElement.classList.toggle('holdable',over)}
 if(!at||gap>.12)return;
 const k=unit()*.18/gap,speed=Math.hypot(mx,my)*k,cap=speed>4.6?4.6/speed:1;
 if(speed<.25)return;
 const push=toForm(mx*k*cap,-my*k*cap,0);
 for(let j=-3;j<=3;j++){const i=nth(Math.round(at.u)+j),w=Math.exp(-j*j/4);for(let c=0;c<3;c++)v[i*3+c]+=push[c]*w}
 wakeUp();
},{passive:true});
function release(e){
 if(!hold||e&&e.pointerId!==hold.id)return;
 // The ribs carry the tug on round the tube.
 if(hold.pull>.35)pluck(hold.u/N*TAU,Math.min(40,10+hold.pull*12));
 hold=null;motion.held=false;document.documentElement.classList.remove('holding');
}
for(const type of ['pointerup','pointercancel'])addEventListener(type,release);
addEventListener('blur',()=>release());

// Tension passes a pull along, stiffness keeps the bend round, and a weak spring remembers the form.
const TENSION=4300,BEND=3600,HOME=112,DRAG=2.9,INNER=34;
function step(target){
 const h=STEP;
 for(let i=0;i<N;i++)for(let c=0;c<3;c++){
  const o=k=>d[nth(i+k)*3+c],at=i*3+c,near=o(1)+o(-1)-2*o(0);
  f[at]=TENSION*near-BEND*(o(2)+o(-2)-4*(o(1)+o(-1))+6*o(0))-HOME*o(0)-DRAG*v[at]+INNER*(v[nth(i+1)*3+c]+v[nth(i-1)*3+c]-2*v[at]);
 }
 // Strands cannot pass through each other. Where the form itself brings them closer, that distance is the limit.
 for(let i=0;i<N;i++)for(let j=i+5;j<N;j++){
  if(!open&&i+N-j<5)continue;
  const a=i*3,b=j*3,rx=rest[a]-rest[b],ry=rest[a+1]-rest[b+1],rz=rest[a+2]-rest[b+2];
  const x=rx+d[a]-d[b],y=ry+d[a+1]-d[b+1],z=rz+d[a+2]-d[b+2],l=x*x+y*y+z*z,full=thick*2.1;
  if(l>=full*full)continue;
  const limit=Math.min(full,Math.sqrt(rx*rx+ry*ry+rz*rz)*.98),far=Math.sqrt(l)||.001;
  if(far>=limit)continue;
  const k=2600*(limit-far)/far;
  f[a]+=x*k;f[a+1]+=y*k;f[a+2]+=z*k;f[b]-=x*k;f[b+1]-=y*k;f[b+2]-=z*k;
 }
 if(target){
  const e=blend(d,hold.u),s=blend(v,hold.u),q=hold.home,p=toView(q[0]+e[0],q[1]+e[1],q[2]+e[2]),g=toForm(target[0]-p[0],target[1]-p[1],0);
  for(const [i,w] of weights(hold.u))for(let c=0;c<3;c++)f[i*3+c]+=w*(12000*g[c]-150*s[c]);
 }
 for(let k=0;k<N*3;k++){v[k]+=f[k]*h;d[k]+=v[k]*h}
}
// The shadow on the floor belongs to the tube as it is now, not to the form it will return to.
function shadow(){
 if(progress>.5||dive)return;
 let a=9,b=-9,A=9,B=-9,low=9,floor=9;
 for(let i=0;i<N;i++){
  const k=i*3,p=toView(rest[k],rest[k+1],rest[k+2]),q=toView(d[k],d[k+1],d[k+2]);
  a=Math.min(a,p[0]);b=Math.max(b,p[0]);floor=Math.min(floor,p[1]);A=Math.min(A,p[0]+q[0]);B=Math.max(B,p[0]+q[0]);low=Math.min(low,p[1]+q[1]);
 }
 const span=(B-A+2*thick)/(b-a+2*thick),lifted=Math.max(0,low-floor);
 ground.style.translate=((A+B-a-b)/2/unit()).toFixed(1)+'px';ground.style.scale=span.toFixed(3)+' '+(1+lifted*.25).toFixed(3);
 ground.style.opacity=(Math.min(1,1/Math.sqrt(span)/(1+lifted*.6))*.25).toFixed(3);
}
function run(now){
 const dt=Math.min(.04,(now-before)/1000);before=now;
 if(!awakeFor)return;
 if(calm()){if(hold)release();for(let k=0;k<N*3;k++){d[k]*=.8;v[k]*=.6}}
 else{
  pose();
  let target=null;
  if(hold){
   // Like rubber, it gives less the further it is pulled.
   const q=hold.home=place(hold.u/N*TAU),o=toView(q[0],q[1],q[2]),[X,Y]=view(hold.x,hold.y);
   let x=X+hold.dx-o[0],y=Y+hold.dy-o[1];const far=Math.hypot(x,y)||.001,most=motion.reach||4.6,k=most*Math.tanh(far/most)/far;
   x*=k;y*=k;hold.pull=far*k;if(hold.pull>3.3)window.award?.('warranty',hold.x,hold.y);target=[o[0]+x,o[1]+y];
   // The pull also turns the whole body, as it would turn anything hung in the air.
   if(progress<.12){const z=Math.max(-2,Math.min(2.4,o[2]));turnX+=x*z*2.1*dt;turnY-=y*z*1.3*dt}
  }
  for(spare+=dt;spare>=STEP;spare-=STEP)step(target);
 }
 const slow=Math.exp(-dt*(hold?3.4:1.7));turnX*=slow;turnY*=slow;dx+=turnX*dt;dy+=turnY*dt;
 shove(dt);
 let most=0,fast=0;
 for(let i=0;i<N;i++){
  const a=i*3;points[i*4]=d[a];points[i*4+1]=d[a+1];points[i*4+2]=d[a+2];
  most=Math.max(most,Math.abs(d[a]),Math.abs(d[a+1]),Math.abs(d[a+2]));fast=Math.max(fast,Math.abs(v[a]),Math.abs(v[a+1]),Math.abs(v[a+2]));
 }
 // The drawing covers the window while the tube may reach out of its square.
 if(hold&&hold.pull>.1||most>.3)wide=true;else if(most<.08)wide=false;
 shadow();
 if(!hold&&most<.002&&fast<.02&&Math.abs(turnX)+Math.abs(turnY)<.01&&!shoved){d.fill(0);v.fill(0);points.fill(0);awakeFor=0;wide=false;ground.style.translate=ground.style.scale=ground.style.opacity=''}
 motion.soft.on=awakeFor>0;motion.soft.wide=wide;motion.soft.rev++;
 if(awakeFor)requestAnimationFrame(run);
}

// Everything around the tube stands in the same space. Titles are cut into letters and texts into words when the tube first
// reaches them, buttons and cards move whole, and all of it is put back once it has settled.
let scene=null,shoved=false;
const cast=()=>progress<.4?[['.home h1 b','.role'],'.name small,.cross,.dial>*']:progress<1.4?[['.invitation strong'],'.invitation small,.invitation a,.satellites button']:progress<LAST-.5?[['.now h2'],'.now small,.feeds>*,.origin>*,.reading>small,.reading>strong,.reading>em']:[['.about .big','.about p'],'.about small,.about .links>*,.return'];
function cut([texts,whole]){
 const bits=[],undo=[];
 const add=(el,r,scale,row,tall,own,big)=>bits.push({el,scale,row,own,big,x:r.left+r.width/2,y:r.top+r.height/2,w:r.width*.46,h:r.height*tall,dx:0,dy:0,vx:0,vy:0,a:0,va:0});
 texts.forEach((css,words)=>all(css).forEach(line=>{
  const walk=document.createTreeWalker(line,NodeFilter.SHOW_TEXT),found=[];
  while(walk.nextNode())if(walk.currentNode.data.trim())found.push(walk.currentNode);
  const scale=line.getBoundingClientRect().width/line.offsetWidth||1;
  for(const text of found){
   const parts=words?text.data.split(/(\s+)/).filter(Boolean):[...text.data],range=document.createRange();let at=0;
   const rects=parts.map(part=>{range.setStart(text,at);range.setEnd(text,at+=part.length);return range.getBoundingClientRect()});
   const box=document.createElement('x-text'),made=parts.map(part=>{if(!part.trim()){box.append(part);return null}const b=document.createElement('x-bit');b.textContent=part;box.append(b);return b});
   text.replaceWith(box);undo.push(()=>box.replaceWith(text));
   made.forEach((el,i)=>{
    if(!el)return;
    if(!words){const shift=(rects[i].left-el.getBoundingClientRect().left)/scale;if(Math.abs(shift)>.01)el.style.marginLeft=shift+'px'}
    add(el,rects[i],scale,css+Math.round(rects[i].top),words?.5:.36,false,!words);
   });
  }
 }));
 for(const el of all(whole)){
  const {transition}=el.style;el.style.transition='none';add(el,el.getBoundingClientRect(),1,null,.5,true);
  undo.push(()=>{el.style.translate=el.style.rotate='';el.style.transition=transition});
 }
 scene={bits,undo,page:Math.round(progress)};stage.classList.add('loose');
}
function mend(){scene?.undo.forEach(back=>back());scene=null;shoved=false;stage.classList.remove('loose')}
function shove(dt){
 if(scene&&(Math.abs(progress-scene.page)>.02||dive)){mend();return}
 if(Math.abs(progress-Math.round(progress))>.01||calm())return;
 const k=1/unit(),[ox,oy]=motion.at,near=[];
 for(let i=0;i<N;i++){
  const a=i*3,far=Math.hypot(d[a],d[a+1],d[a+2]);if(far<.3)continue;
  const p=toView(rest[a]+d[a],rest[a+1]+d[a+1],rest[a+2]+d[a+2]);
  near.push([ox+p[0]*k,oy-p[1]*k,ease((far-.3)/.7)]);
 }
 const radius=thick*k*1.1;
 if(!scene){
  if(!near.length)return;
  const list=cast(),spots=all([...list[0],list[1]].join()).map(el=>el.getBoundingClientRect());
  if(!near.some(([x,y])=>spots.some(s=>x>s.left-radius&&x<s.right+radius&&y>s.top-radius&&y<s.bottom+radius)))return;
  cut(list);
 }
 const bits=scene.bits;let moving=0;
 for(let n=0,steps=Math.max(1,Math.round(dt*240)),h=dt/steps;n<steps;n++)bits.forEach((b,j)=>{
  let fx=-150*b.dx-11*b.vx,fy=-150*b.dy-11*b.vy,fa=-170*b.a-10*b.va;
  // Letters and words of one line lean on each other, so a shove runs along it instead of piling them up.
  if(b.row)for(const s of [-1,1]){
   const o=bits[j+s];if(o?.row!==b.row)continue;
   const gap=(o.dx-b.dx)*s;fx+=(gap<0?1900:60)*(o.dx-b.dx)+(gap<0?14*(o.vx-b.vx):0);fy+=60*(o.dy-b.dy);
  }
  const X=b.x+b.dx,Y=b.y+b.dy;
  // Big letters that are knocked out of line push the smaller things around them, so no text ends up underneath.
  if(!b.big)for(const o of bits){
   if(!o.big)break;
   if(Math.abs(o.dx)+Math.abs(o.dy)<1)continue;
   const ex=X-o.x-o.dx,ey=Y-o.y-o.dy,cx=b.w+o.w+4-Math.abs(ex),cy=b.h+o.h+4-Math.abs(ey);
   if(cx>0&&cy>0)if(cy<cx*1.6)fy+=Math.sign(ey)*cy*900;else fx+=Math.sign(ex)*cx*900;
  }
  // Words of neighbouring lines keep the distance they were set with.
  if(!b.big&&!b.own)for(const o of bits){
   if(o.big||o.own||o.row===b.row)continue;
   const rows=b.y-o.y,ex=X-o.x-o.dx,ey=(Y-o.y-o.dy)*Math.sign(rows),need=Math.min(Math.abs(rows),b.h+o.h);
   if(Math.abs(ex)<b.w+o.w&&ey<need)fy+=Math.sign(rows)*Math.min(need,need-ey)*700;
  }
  for(const [x,y,w] of near){
   const qx=Math.max(X-b.w,Math.min(X+b.w,x)),qy=Math.max(Y-b.h,Math.min(Y+b.h,y));let nx=qx-x,ny=qy-y,gap=Math.hypot(nx,ny);
   if(gap>=radius)continue;
   if(gap<1){nx=X-x;ny=Y-y;gap=Math.hypot(nx,ny)||1;nx/=gap;ny/=gap;gap=0}else{nx/=gap;ny/=gap}
   const push=520*w*(radius-gap);
   fx+=nx*push;fy+=ny*push;fa+=((qx-X)*ny-(qy-Y)*nx)*push/(b.w*b.w+b.h*b.h)*.45;
  }
  b.vx+=fx*h;b.vy+=fy*h;b.va+=fa*h;b.dx+=b.vx*h;b.dy+=b.vy*h;b.a=Math.max(-.7,Math.min(.7,b.a+b.va*h));
 });
 for(const b of bits){
  const size=Math.max(Math.abs(b.dx),Math.abs(b.dy),Math.abs(b.vx)*.05,Math.abs(b.vy)*.05,Math.abs(b.a)*60);
  moving=Math.max(moving,size);
  if(size<.01&&!b.moved)continue;
  b.moved=true;const go=`${(b.dx/b.scale).toFixed(2)}px${b.own?' ':','}${b.dy.toFixed(2)}px`,turn=b.a.toFixed(4)+'rad';
  if(b.own){b.el.style.translate=go;b.el.style.rotate=turn}else b.el.style.transform=`translate(${go}) rotate(${turn})`;
 }
 shoved=moving>.15||near.length>0;
 if(!shoved)mend();
}
addEventListener('resize',()=>{release();mend()});
})();
