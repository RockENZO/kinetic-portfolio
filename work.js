const demos=[
['Roadster & Beyond','Interactive 3D','Drive the launch-night stunts or take a lap of Spa-Francorchamps with a keyboard or gamepad.','roadster-and-beyond','Roadster-and-Beyond',16/9,'#ff2d1c'],
['Touch Grass','Interactive 3D','Brush through 260,000 blades of grass and watch the meadow change from morning to golden hour and night.','touch-grass','touch-grass',16/9,'#8fc531'],
['Football Analysis','Computer vision','Follow a 30-second match clip from player detections to pitch positions, speed and space control.','football-analysis','ML-object-detection-project',700/804,'#2f9d63'],
['Sydney Spatial ETL','Data engineering','Run a spatial data pipeline in the browser, search Sydney addresses and follow a bus across the map.','datapipeline-etl','datapipeline-etl',16/9,'#b9a987'],
['README Reality','Developer tools','Check README links, package scripts and Python paths against the files that actually exist in a repository.','readme-reality','readme-reality',4/3,'#c9d3ae'],
['DemoProof','Developer tools','Replay a weather app snapshot and see how a verified run becomes a video, GIF and evidence report.','demo-proof','demo-proof',960/676,'#b5d27e'],
['Odyssey','AI agents','Watch a coding agent recover from an interrupted run using SQLite checkpoints, then verify its fix.','agent-crash-resume','odyssey',1280/760,'#3f67c4']
];
// A cached page from the previous version can pick up this newer script. Fetch the matching page once.
if(!document.querySelector('.glow')){
 document.querySelector('.viewer').insertAdjacentHTML('afterbegin','<div class="glow"></div>');
 try{if(!sessionStorage.reloaded){sessionStorage.reloaded=1;location.reload()}}catch{}
}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)');
$('.brand svg').innerHTML=Array.from({length:8},(_,i)=>`<rect x="-2" y="-19" width="4" height="38" transform="rotate(${22.5*i})"/>`).join('');
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Australia/Adelaide',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,15000);
// The packed single file defines assets; on the site each file is fetched when it is needed.
const packed=typeof assets!=='undefined',media=path=>packed?assets[path]:path;
const stage=$('.stage'),player=$('video'),num=i=>String(i+1).padStart(2,'0');
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t;
function ease(v){v=clamp(v);return v*v*(3-2*v)}
const motion={size:0,show:true,demo:false,framed:0,flow:0,played:0,box:[1,1,.5,.1],a:0,b:0,mix:0,pulse:0,rx:0,ry:0,rz:0,rev:0};
const forms=['Trefoil','Infinity','Bloom','Wave'];
let form=0,from=0,changed=-1500,dx=0,dy=0,vx=0,drag=null;
const shapeLabel=()=>$('#shape').textContent=num(form)+' / '+forms[form];
shapeLabel();
function morph(d){
 from=form;form=(form+d+4)%4;changed=performance.now();shapeLabel();motion.rev++;
}
$('#after').onclick=()=>morph(1);$('#before').onclick=()=>morph(-1);
const grab=$('#grab');
grab.onpointerdown=e=>{grab.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dist:0};vx=0};
grab.onpointermove=e=>{
 if(!drag)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 drag.dist+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY;
 dx+=x*.011;dy+=y*.011;vx=Math.max(-.12,Math.min(.12,x*.009));motion.rev++;
};
grab.onpointerup=()=>{if(drag&&drag.dist<6)morph(1);drag=null};
grab.onpointercancel=()=>drag=null;
grab.onclick=e=>{if(!e.detail)morph(1)};
let index=-1,visible=false,paused=reduced.matches,travel=null;
let height=stage.offsetHeight,width=innerWidth,progress=scrollY/height;
function goTo(p){
 origin=null;
 p=Math.max(0,Math.min(9,p));
 if(reduced.matches){scrollTo(0,p*height);return}
 travel={start:performance.now(),from:progress,to:p,duration:Math.min(1450,560+Math.abs(progress-p)*160)};
}
function go(i){goTo(2+(i+7)%7)}
for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,()=>travel=null,{passive:true});
for(const strip of all('.film,.strip,.satellites')){
 demos.forEach(([title,,,file],i)=>{
  const b=document.createElement('button');b.title=title;b.setAttribute('aria-label','Watch '+title);
  b.innerHTML=`<img src="${media(`media/thumbs/${file}.webp`)}" alt="">`;b.onclick=()=>go(i);strip.append(b);
 });
}
function play(){player.play().catch(()=>{})}
const large=new Set(['roadster-and-beyond','touch-grass']);
// AV1 is up to 58% smaller at the same look. Touch Grass lost blades and Odyssey gained nothing, so those stay H.264,
// as do the packed file and any browser that cannot play AV1.
const slim=new Set(['roadster-and-beyond','football-analysis','datapipeline-etl','readme-reality','demo-proof']);
let av1=!packed&&player.canPlayType('video/mp4; codecs="av01.0.08M.08"')==='probably';
const clip=file=>media('media/'+file+(large.has(file)&&(packed||innerWidth<=820)?'-720':'')+(av1&&slim.has(file)?'.av1':'')+'.mp4');
function select(i){
 index=i;
 const [title,category,desc,file,repo,,tone]=demos[i];
 $('#position').textContent=num(i)+' / 07';$('#category').textContent=category;
 $('.info h2').textContent=title;$('#detail').textContent=desc;
 $('#source').href='https://github.com/RockENZO/'+repo;
 $('#live').hidden=i===6;$('#live').href='https://rockenzo.github.io/'+repo+'/';
 $('.glow').style.setProperty('--tone',tone);motion.played=0;
 player.poster=media('media/'+file+'.jpg');player.src=clip(file);
 player.setAttribute('aria-label',title+' demo');player.loop=true;
 if(visible&&!paused)play();
 all('.strip button').forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
}
function toggle(){paused=!player.paused;if(paused)player.pause();else play()}
$('#play').onclick=toggle;
function status(){$('#play').textContent=player.paused?'▶':'Ⅱ';$('#play').ariaLabel=player.paused?'Play':'Pause'}
player.onplay=player.onpause=status;
player.onerror=()=>{if(av1&&index>=0){av1=false;player.src=clip(demos[index][3]);if(visible&&!paused)play()}};
player.ontimeupdate=()=>{const done=player.duration?player.currentTime/player.duration:0;$('#seek').value=1000*done;motion.played=Math.round(done*160)/160;$('output').textContent='00:'+String(Math.floor(player.currentTime)).padStart(2,'0')};
$('#seek').oninput=e=>{if(player.duration)player.currentTime=player.duration*e.target.value/1000};
// The frame is the progress bar: press or drag along it to seek, press the picture to pause.
const viewer=$('.viewer'),screenBox=$('.screen');
let place={cx:0,cy:0,w:1,h:1,tube:10,canvas:1},seeking=false;
function along(x,y){
 const W=place.w/2+place.tube,H=place.h/2+place.tube,full=4*(W+H);
 x-=place.cx;y-=place.cy;
 const u=Math.max(-W,Math.min(W,x)),v=Math.max(-H,Math.min(H,y));
 let d;
 if(Math.abs(x)/W>Math.abs(y)/H)d=x>0?W+H+v:3*W+3*H-v;
 else d=y<0?(u+full)%full:2*W+2*H-u;
 return d/full;
}
function onTube(e){
 const r=viewer.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const dx=Math.abs(x-place.cx)-place.w/2,dy=Math.abs(y-place.cy)-place.h/2,edge=Math.max(dx,dy);
 return{x,y,inside:edge<-6,on:edge>=-6&&edge<place.tube*2+12};
}
function seekTo(at){if(player.duration){player.currentTime=player.duration*Math.min(.999,along(at.x,at.y));motion.played=Math.round(along(at.x,at.y)*160)/160}}
viewer.onpointerdown=e=>{
 const at=onTube(e);if(!at.on||e.button)return;
 seeking=true;
 // A finger may be starting to scroll the page, so touch seeks on the first sideways move or on release.
 if(e.pointerType==='mouse'){viewer.setPointerCapture(e.pointerId);seekTo(at)}
};
viewer.onpointermove=e=>{const at=onTube(e);if(seeking)seekTo(at);else viewer.style.cursor=at.on||at.inside?'pointer':'auto'};
viewer.onpointerup=e=>{if(seeking)seekTo(onTube(e));setTimeout(()=>seeking=false)};
viewer.onpointercancel=()=>seeking=false;
viewer.onclick=e=>{if(!seeking&&onTube(e).inside)toggle()};
$('#full').onclick=async()=>{player.controls=true;try{if(player.requestFullscreen)await player.requestFullscreen();else player.webkitEnterFullscreen()}catch{player.controls=false}};
document.onfullscreenchange=()=>player.controls=!!document.fullscreenElement;
player.onwebkitendfullscreen=()=>player.controls=false;
addEventListener('keydown',e=>{
  if(!visible||e.target.matches('input')||document.fullscreenElement)return;
  if(e.key==='ArrowRight')go(index+1);
  if(e.key==='ArrowLeft')go(index-1);
  if(e.code==='Space'&&!e.target.matches('a,button')){e.preventDefault();toggle()}
});
$('#archive').innerHTML=['Automatic-web-scraper-with-LLM-parsing','Secure-chat-app','MyWeather','NLP-Cyber-Harm-Detection','Road_Semantic_Segmentation_CV','MyExpenses','MagicTrick','flappy_bird_dqn-main','Feed-the-world-web-app','apple-website-replica','gsap-react-crash-course','automatically-refresh-profile','data','rockenzo'].map(r=>`<a href="https://github.com/RockENZO/${r}">${r.replace(/[-_]/g,' ')} ↗</a>`).join('');
$('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);
$('#more').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close();
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo({'#home':0,'#work':2,'#about':9}[a.hash])});
const art=$('.art'),home=$('.home'),portal=$('.portal'),work=$('.work'),about=$('.about'),sat=all('.satellites button');
const nodes=all('.name small,h1 span,.role'),labels=all('.info>*');
let movedOnce=false,lastForm=-1,lastProgress=-1;
let previous=-1,dirty=true,settle,touching=false,origin=null;
addEventListener('wheel',()=>{if(origin===null)origin=scrollY/height},{passive:true});
function settleLater(){
 clearTimeout(settle);
 settle=setTimeout(()=>{
  if(touching||travel||reduced.matches||document.fullscreenElement){origin=null;return}
  const v=scrollY/height;
  let to=Math.round(v);
  if(origin!==null&&Math.abs(v-origin)>.065&&to===Math.round(origin)){
   to=Math.min(9,Math.max(0,to+Math.sign(v-origin)));
  }
  origin=null;
  if(Math.abs(to-v)>.012)travel={start:performance.now(),from:v,to,duration:400};
 },200);
}
addEventListener('scroll',settleLater,{passive:true});
addEventListener('touchstart',()=>touching=true,{passive:true});
for(const event of ['touchend','touchcancel'])addEventListener(event,()=>{touching=false;settleLater()},{passive:true});
function show(el,a){
 el.style.visibility=a>.001?'visible':'hidden';el.style.opacity=a;
 el.inert=a<.35;
}
function layout(p,mobile){
 const open=ease((p-.08)/.74),enter=ease((p-1.13)/.72),out=ease((p-8.15)/.72);
 const night=open-out;
 $('.eclipse').style.clipPath='circle('+night*122+'vmax at '+(mobile?'52% 63%':'72% 47%')+')';
 $('header').style.color=night>.65?'var(--bg)':'var(--ink)';
 $('.brand svg').style.transform='rotate('+p*100+'deg)';
 $('.meter').style.transform='scaleX('+p/9+')';
 show(home,1-ease((p-.1)/.45));
 nodes.forEach((node,i)=>node.style.transform='translateX('+(-55*ease((p-.035*i)/.6))+'vw)');
 $('.base').style.transform='translateY('+open*125+'%)';
 show(portal,ease((p-.52)/.38)*(1-ease((p-1.13)/.36)));
 const zoom=1+Math.pow(enter,2)*4;
 $('.invitation').style.transform='scale('+(.68+.32*open+enter*1.8)+')';
 sat.forEach((b,i)=>{
   const angle=(i<4?i-1.5:i-5)*(mobile?.32:.43)+(p-1)*.68;
   const side=i<4?1:-1;
   const x=(mobile?Math.sin(angle)*.78:Math.cos(angle)*.39)*width*side;
   const y=height*.031+(mobile?Math.cos(angle)*.34:Math.sin(angle)*.48)*height*side;
   b.style.transform='translate('+x*zoom+'px,'+y*zoom+'px) rotate('+(angle*19)+'deg) scale('+(.55+.45*open+enter)+')';
 });
 const showing=ease((p-1.56)/.37)*(1-ease((p-8.12)/.42));
 show(work,showing);
 const i=Math.max(0,Math.min(6,Math.round(p-2)));
 const local=p-i-2,side=Math.sign(local);
 const was=visible;visible=showing>.3;
 if(index!==i&&showing>0){select(i);measure()}
 else if(visible&&!was&&!paused)play();
 if(!visible&&was)player.pause();
 // Between projects the frame closes to a small ring, then opens to the next recording's shape.
 const shut=ease((Math.abs(local)-.16)/.3),box=place;
 const w=lerp(box.w,box.ring*2,shut),h=lerp(box.h,box.ring*2,shut),round=lerp(box.round,box.ring,shut);
 const tube=lerp(box.tube,box.ring*.62,shut),unit=7.84/box.canvas;
 screenBox.style.borderRadius=round+'px';
 screenBox.style.clipPath='inset('+(box.h-h)/2+'px '+(box.w-w)/2+'px round '+round+'px)';
 screenBox.style.opacity=1-ease((shut-.6)/.4);
 $('.glow').style.opacity=.26*(1-shut);
 motion.box=[(w/2+tube)*unit,(h/2+tube)*unit,(round+tube)*unit,tube*unit];
 // Half a rib of offset puts the start of the progress bar in a groove instead of across a rib.
 motion.flow=Math.PI*(1+side*shut*14);
 motion.framed=1-shut;
 labels.forEach((el,j)=>{
 const k=ease((Math.abs(local)-.18-j*.027)/(.31-j*.027));
 el.style.transform='translateY('+(-side*k*42)+'px)';el.style.opacity=1-k;
 });
 show(about,ease((p-8.48)/.45));
 about.style.transform='translateX('+((1-out)*-32)+'vw)';
}
function measure(){
 // Largest box with this recording's proportions, leaving room for the tube around it.
 const mobile=width/height<=.9,ratio=demos[Math.max(0,index)][5],tube=mobile?8:Math.max(9,Math.min(17,width*.0085));
 const W=viewer.offsetWidth-tube*4,H=Math.min(viewer.offsetHeight-tube*4,height*.6),w=Math.min(W,H*ratio),h=w/ratio;
 let x=0,y=0;for(let el=viewer;el&&el!==stage;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop}
 const cx=viewer.offsetWidth/2,cy=viewer.offsetHeight/2;
 place={w,h,tube,cx,cy,x:x+cx,y:y+cy,round:tube*1.5,ring:Math.min(W,H)*.09,canvas:Math.max(W,H)+tube*8};
 Object.assign(screenBox.style,{width:w+'px',height:h+'px',marginLeft:-w/2+'px',marginTop:-h/2+'px'});
}
function tick(t){
 requestAnimationFrame(tick);
 if(travel){
  const u=clamp((t-travel.start)/travel.duration);
  scrollTo(0,lerp(travel.from,travel.to,ease(u))*height);
  if(u===1)travel=null;
 }
 const still=reduced.matches,mobile=width/height<=.9;
 const target=scrollY/height;
 progress=still||travel||Math.abs(target-progress)<.001?target:lerp(progress,target,.24);
 const p=still?Math.round(progress):progress;
 if(previous!==p||dirty){layout(p,mobile);motion.rev++;previous=p;dirty=false}
 if(still&&lastProgress===p&&movedOnce&&lastForm===form&&!drag)return;
 movedOnce=true;lastForm=form;lastProgress=p;
 const o=ease(p/.93),fly=ease((p-1.1)/.55),land=ease((p-1.56)/.4),end=ease((p-8.15)/.78);
 const m=still?1:ease((t-changed)/980),s=still?0:t*.00014;
 if(!drag){dx+=vx;vx*=.937;if(p>.12){dx*=.88;dy*=.88}}
 let x=lerp(mobile?.53:.719,.5,o),y=lerp(mobile?.65:.465,.535,o);
 let size=lerp(mobile?Math.min(.94*width,.435*height):Math.min(.51*width,.727*height),Math.min(.875*height,.98*width),o);
 let a=from,b=form,mix=m;
 if(p>.02){a=form;b=4;mix=o}
 let rot=(1-o)*(-.42+Math.sin(s)*.4)+o*2.1+fly*1.5;
 let tilt=1-o;
 if(p>1.55){
  // The sculpture becomes the frame around each recording, then folds back into a form on the About page.
  a=5;b=form;mix=end;tilt=end;rot=end*(.4+p*1.45+s*.75);
  x=lerp(place.x/width,mobile?.55:.735,end);y=lerp(place.y/height,mobile?.747:.505,end);
  size=lerp(place.canvas,mobile?Math.min(.88*width,.43*height):Math.min(.5*width,.8*height),end);
 }else{size*=1+fly*3.5;motion.framed=0;motion.flow=0}
 if(end>0){motion.framed*=1-end;motion.flow*=1-end;screenBox.style.opacity=1-ease(end*6)}
 art.classList.toggle('framing',p>1.55&&end<.5);
 art.style.opacity=p<=1.55?1-ease((p-1.34)/.2):land;
 art.style.left=x*width+'px';art.style.top=y*height+'px';
 art.style.width=Math.min(width,height)+'px';
 art.style.transform='scale('+size/Math.min(width,height)+')';
 Object.assign(motion,{size,a,b,mix,pulse:Math.sin(mix*Math.PI),rx:tilt*(.29+.33*Math.sin(s)+dy),ry:tilt*(.26+.44*Math.sin(s*.86)+dx),rz:rot,show:p<1.54||p>1.56,demo:p>1.55&&end===0,busy:!!drag||Math.abs(target-progress)>.01});
}
function resize(){width=innerWidth;height=stage.offsetHeight;measure();dirty=true;movedOnce=false}
addEventListener('resize',resize);reduced.onchange=()=>{dirty=true;paused=reduced.matches;if(paused)player.pause()};
select(0);measure();tick(performance.now());
