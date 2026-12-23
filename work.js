const demos=[
['Roadster & Beyond','Interactive 3D','Drive the launch-night stunts or take a lap of Spa-Francorchamps with a keyboard or gamepad.','roadster-and-beyond','Roadster-and-Beyond'],
['Touch Grass','Interactive 3D','Brush through 260,000 blades of grass and watch the meadow change from morning to golden hour and night.','touch-grass','touch-grass'],
['Football Analysis','Computer vision','Follow a 30-second match clip from player detections to pitch positions, speed and space control.','football-analysis','ML-object-detection-project','#060a10'],
['Sydney Spatial ETL','Data engineering','Run a spatial data pipeline in the browser, search Sydney addresses and follow a bus across the map.','datapipeline-etl','datapipeline-etl'],
['README Reality','Developer tools','Check README links, package scripts and Python paths against the files that actually exist in a repository.','readme-reality','readme-reality','#f1f3e8'],
['DemoProof','Developer tools','Replay a weather app snapshot and see how a verified run becomes a video, GIF and evidence report.','demo-proof','demo-proof','#ecf2e6'],
['Odyssey','AI agents','Watch a coding agent recover from an interrupted run using SQLite checkpoints, then verify its fix.','agent-crash-resume','odyssey','#0b1423']
];
const i720=new Set(['roadster-and-beyond','touch-grass']);
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)');
$('.brand svg').innerHTML=Array.from({length:8},(_,i)=>`<rect x="-2" y="-19" width="4" height="38" transform="rotate(${22.5*i})"/>`).join('');
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Australia/Adelaide',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,15000);
const stage=$('.stage'),player=$('video'),num=i=>String(i+1).padStart(2,'0');
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t;
function ease(v){v=clamp(v);return v*v*(3-2*v)}
const motion={size:Infinity,a:0,b:0,mix:0,pulse:0,rx:0,ry:0,rz:0,rev:0};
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
  b.innerHTML=`<img src="media/thumbs/${file}.webp" alt="">`;b.onclick=()=>go(i);strip.append(b);
 });
}
function play(){player.play().catch(()=>{})}
// The two 1080p recordings have a 720p copy for small screens.
const clip=file=>i720.has(file)&&innerWidth<=820?file+'-720':file;
function select(i){
 index=i;
 const [title,category,desc,file,repo,tone]=demos[i]; // tone: edge colour of the recording, so the frame has no black bars
 $('#position').textContent=num(i)+' / 07';$('#category').textContent=category;
 $('.info h2').textContent=title;$('#detail').textContent=desc;
 $('#source').href='https://github.com/RockENZO/'+repo;
 $('#live').hidden=i===6;$('#live').href='https://rockenzo.github.io/'+repo+'/';
 $('.screen').style.setProperty('--tone',tone||'#050505');
 player.poster='media/'+file+'.jpg';player.src='media/'+clip(file)+'.mp4';
 player.setAttribute('aria-label',title+' demo');player.loop=true;
 if(visible&&!paused)play();
 all('.strip button').forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
}
function toggle(){paused=!player.paused;if(paused)player.pause();else play()}
$('#play').onclick=player.onclick=toggle;
function status(){$('#play').textContent=player.paused?'▶':'Ⅱ';$('#play').ariaLabel=player.paused?'Play':'Pause'}
player.onplay=player.onpause=status;
player.ontimeupdate=()=>{$('#seek').value=player.duration?1000*player.currentTime/player.duration:0;$('output').textContent='00:'+String(Math.floor(player.currentTime)).padStart(2,'0')};
$('#seek').oninput=e=>{if(player.duration)player.currentTime=player.duration*e.target.value/1000};
$('#full').onclick=async()=>{player.controls=true;try{if(player.requestFullscreen)await player.requestFullscreen();else player.webkitEnterFullscreen()}catch{player.controls=false}};
document.onfullscreenchange=()=>player.controls=!!document.fullscreenElement;
player.onwebkitendfullscreen=()=>player.controls=false;
addEventListener('keydown',e=>{
  if(!visible||e.target.matches('input')||document.fullscreenElement||$('dialog[open]'))return;
  if(e.key==='ArrowRight')go(index+1);
  if(e.key==='ArrowLeft')go(index-1);
  if(e.code==='Space'&&!e.target.matches('a,button')){e.preventDefault();toggle()}
});
$('#archive').innerHTML=['Automatic-web-scraper-with-LLM-parsing','Secure-chat-app','MyWeather','NLP-Cyber-Harm-Detection','Road_Semantic_Segmentation_CV','MyExpenses','MagicTrick','flappy_bird_dqn-main','Feed-the-world-web-app','apple-website-replica','gsap-react-crash-course','automatically-refresh-profile','data','rockenzo'].map(r=>`<a href="https://github.com/RockENZO/${r}">${r.replace(/[-_]/g,' ')} ↗</a>`).join('');
$('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);
const repos=$('#repos'),study=$('#case');
$('#more').onclick=()=>repos.showModal();$('#close').onclick=()=>repos.close();
$('#study').onclick=()=>{
 travel=null;
 all('#case article').forEach((a,i)=>a.hidden=i!==index);
 study.setAttribute('aria-label',demos[index][0]+' case study');
 study.showModal();study.scrollTop=0;
};
$('#leave').onclick=()=>study.close();
for(const box of [repos,study])box.onclick=e=>{if(e.target===box)box.close()};
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo({'#home':0,'#work':2,'#about':9}[a.hash])});
const art=$('.art'),home=$('.home'),portal=$('.portal'),work=$('.work'),about=$('.about'),sat=all('.satellites button');
const nodes=all('.name small,h1 span,.role'),labels=all('.info>*');
const sequence=[3,2,1,0,3,1,2];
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
 const local=p-i-2,side=Math.sign(local),turn=ease((Math.abs(local)-.23)/.28);
 const was=visible;visible=showing>.3;
 if(index!==i&&showing>0)select(i);
 else if(visible&&!was&&!paused)play();
 if(!visible&&was)player.pause();
 $('.viewer').style.transform='translate3d(0,'+(-side*turn*10)+'%,0) rotateX('+(side*turn*31)+'deg) scale('+(1-turn*.15)+')';
 $('.viewer').style.clipPath='inset('+(side<0?turn*96:0)+'% 0 '+(side>0?turn*96:0)+'% 0)';
 labels.forEach((el,j)=>{
 const k=ease((Math.abs(local)-.18-j*.027)/(.31-j*.027));
 el.style.transform='translateY('+(-side*k*42)+'px)';el.style.opacity=1-k;
 });
 show(about,ease((p-8.48)/.45));
 about.style.transform='translateX('+((1-out)*-32)+'vw)';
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
  const k=clamp((p-2)/6)*6,idx=Math.floor(k),u=ease((k-idx-.15)/.7);
  a=sequence[idx];b=sequence[Math.min(6,idx+1)];mix=u;
  tilt=1;rot=.4+p*1.45+s*.75;
  const bump=Math.sin(u*Math.PI);
  x=lerp(mobile?.86:.094,mobile?.55:.735,end);
  y=lerp(mobile?.564:.198,mobile?.747:.505,end);
  size=lerp((mobile?Math.min(width*.175,height*.085):Math.min(height*.165,width*.105))*(.3+.7*land+.34*bump),mobile?Math.min(.88*width,.43*height):Math.min(.5*width,.8*height),end);
  if(end>0){a=2;b=form;mix=end}
 }else size*=1+fly*3.5;
 art.style.opacity=p<=1.55?1-ease((p-1.34)/.2):land;
 art.style.left=x*width+'px';art.style.top=y*height+'px';
 art.style.width=Math.min(width,height)+'px';
 art.style.transform='scale('+size/Math.min(width,height)+')';
 Object.assign(motion,{size,a,b,mix,pulse:Math.sin(mix*Math.PI),rx:tilt*(.29+.33*Math.sin(s)+dy),ry:tilt*(.26+.44*Math.sin(s*.86)+dx),rz:rot,busy:!!drag||Math.abs(target-progress)>.01});
}
function resize(){width=innerWidth;height=stage.offsetHeight;dirty=true;movedOnce=false}
addEventListener('resize',resize);reduced.onchange=()=>{dirty=true;paused=reduced.matches;if(paused)player.pause()};
select(0);tick(performance.now());
