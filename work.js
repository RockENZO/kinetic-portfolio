// Name, field, text, media file, repository, picture proportions, colour of the light behind the frame, colour of the frame.
const demos=[
['Roadster & Beyond','Interactive 3D','Drive the launch-night stunts or take a lap of Spa-Francorchamps with a keyboard or gamepad.','roadster-and-beyond','Roadster-and-Beyond',16/9,'#df2225','#bfc6d1'],
['Touch Grass','Interactive 3D','Brush through 260,000 blades of grass and watch the meadow change from morning to golden hour and night.','touch-grass','touch-grass',16/9,'#6ca600','#ffca1c'],
['Football Analysis','Computer vision','Follow a 30-second match clip from player detections to pitch positions, speed and space control.','football-analysis','ML-object-detection-project',700/804,'#019d7e','#b4f03c'],
['Sydney Spatial ETL','Data engineering','Run a spatial data pipeline in the browser, search Sydney addresses and follow a bus across the map.','datapipeline-etl','datapipeline-etl',16/9,'#1a83db','#5fdcff'],
['README Reality','Developer tools','Check README links, package scripts and Python paths against the files that actually exist in a repository.','readme-reality','readme-reality',4/3,'#ac9e74','#1fc48a'],
['DemoProof','Developer tools','Replay a weather app snapshot and see how a verified run becomes a video, GIF and evidence report.','demo-proof','demo-proof',960/676,'#d08000','#ff6b6b'],
['Odyssey','AI agents','Watch a coding agent recover from an interrupted run using SQLite checkpoints, then verify its fix.','agent-crash-resume','odyssey',1280/760,'#6f54dd','#ff92d2']
];
// Everything now travels inside the page. A page cached before that still asks for this file: fetch the current one, once.
if(document.querySelector('script[src*="work.js?v="]'))try{if(sessionStorage.reloaded!=='inline'){sessionStorage.reloaded='inline';location.reload()}}catch{}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)');
const sky=window.sky; // Adelaide's light, see sky.js. A page cached before it existed simply stays in daylight.
function clock(){$('time').textContent=new Date(sky?sky.now:Date.now()).toLocaleTimeString('en-GB',{timeZone:'Australia/Adelaide',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,15000);
// The packed single file defines assets; on the site each file is fetched when it is needed.
const packed=typeof assets!=='undefined',media=path=>packed?assets[path]:path;
const stage=$('.stage'),player=$('video'),num=i=>String(i+1).padStart(2,'0');
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t;
// Leaves quickly and settles slowly, for anything that runs on a clock.
const swift=v=>1-(1-clamp(v))**4*(1+4*clamp(v));
function ease(v){v=clamp(v);return v*v*(3-2*v)}
const motion={sight:0,pair:null,size:0,show:true,demo:false,framed:0,fine:0,fit:1,shut:0,played:0,next:0,turn:0,box:[1,1,.5,.1],a:0,b:0,mix:0,pulse:0,rx:0,ry:0,rz:0,rev:0,brand:1,flow:0,light:[0,0],spot:[0,0,0],plucks:[]};
// The tube is a spring: a tug sends its ribs outward in a wave, both ways round from where it was pulled.
function pluck(at,force){
 if(reduced.matches)return;
 motion.plucks=[...motion.plucks.slice(-2),{at,force,start:performance.now()}];
}
// The tube turns to liquid metal from one point on and sets again, see sculpture.js. Quick is a drop that runs round it once.
function melt(from=.8,quick=false){Object.assign(motion,{from,quick,melted:performance.now()})}
const forms=['Trefoil','Infinity','Bloom','Wave']; // a fifth joins them once everything is found, see finds.js
const kind=f=>f===4?-1:f; // its number in the shader, where 4 is the ring
let form=0,from=0,changed=-1500,dx=0,dy=0,vx=0,drag=null;
const shapeLabel=()=>$('#shape').textContent=num(form)+' / '+forms[form];
shapeLabel();
function morph(d){
 from=form;form=(form+d+forms.length)%forms.length;changed=performance.now();shapeLabel();motion.rev++;melt();pluck(.8,34);
}
$('#after').onclick=()=>morph(1);$('#before').onclick=()=>morph(-1);
const grab=$('#grab');
grab.onpointerdown=e=>{grab.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dist:0};vx=0};
grab.onpointermove=e=>{
 if(!drag)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 drag.dist+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY;
 if(motion.held)return; // the tube itself is being pulled, see soft.js
 dx+=x*.011;dy+=y*.011;turnDay(x*.011);vx=Math.max(-.12,Math.min(.12,x*.009));motion.rev++;
};
grab.onpointerup=()=>{if(drag&&drag.dist<6)morph(1);else if(Math.abs(vx)>.02)pluck(vx>0?0:3.14,28);drag=null};
grab.onpointercancel=()=>drag=null;
grab.onpointerenter=()=>{if(document.readyState==='complete')wake()};
grab.onclick=e=>{if(!e.detail)morph(1)};
let index=-1,visible=false,paused=reduced.matches,travel=null,speed=0,before=0;
let dive=null; // the way back to the top, see warp.js
const LINK=3; // raise this here, in warp.js and in soft.js when they change together, so a cached older half is ignored
const NOW=$('.now'),AERIAL=$('.aerial'),LAST=9+!!NOW+!!AERIAL,AIR=AERIAL?LAST-1:99; // About is the last page; a page cached before Now or Aerial existed goes on without them
let height=stage.offsetHeight,width=innerWidth,progress=scrollY/height;
// Pages move on a critically damped spring that starts at the speed the page already has, so a change of mind mid-way is smooth.
const fold=(p,[a,n])=>p<=a?p:Math.max(a,p-n),unfold=(p,[a,n])=>p<=a?p:p+n;
function spring(from,to,w){
 // On a jump between the projects and the last pages the pages in between only hold the ring still, so it flies over them.
 // Whole pages, so every rib is where it was.
 const [low,high]=from<to?[from,to]:[to,from],a=Math.max(2,Math.round(low))+.5,cut=[a,high>8.5&&NOW?Math.max(0,7.5-a):0];
 const d=fold(from,cut)-fold(to,cut),limit=w*Math.abs(d)*.9;
 heading=null;travel={start:performance.now(),from,to,cut,w,d,v:Math.max(-limit,Math.min(limit,speed))};
}
function goTo(p){
 origin=null;
 p=Math.max(0,Math.min(LAST,p));
 if(dive||p===0&&progress>1.5&&window.leap?.())return;
 if(reduced.matches){scrollTo(0,p*height);return}
 spring(progress,p,4.4);
}
function go(i){goTo(2+(i+7)%7)}
let heading=null; // where the page was going when a hand stopped it
for(const type of ['touchstart','keydown','pointerdown'])addEventListener(type,()=>{if(travel)heading=travel.to;travel=null},{passive:true});
for(const strip of all('.film,.strip,.satellites')){
 demos.forEach(([title,,,file],i)=>{
  const b=document.createElement('button');b.title=title;b.setAttribute('aria-label','Watch '+title);
  // The first screen needs only the tiny versions. The others show them too, until wake() fetches the full ones.
  const small=media(`media/thumbs/mini/${file}.webp`);
  b.innerHTML=strip.className==='film'?`<img src="${small}" alt="">`:`<img data-src="${media(`media/thumbs/${file}.webp`)}" alt="">`;
  if(strip.className!=='film')b.style.background='url("'+small+'") center/cover';
  b.onclick=()=>go(i);strip.append(b);
 });
}
// Adelaide's weather: the last seven days, now and tomorrow. The sky and the Now page share one answer for a quarter of an hour.
let asked=null;
function report(){
 if(!asked||Date.now()-asked.at>8.9e5){
  const mine=asked={at:Date.now()};
  mine.answer=fetch('https://api.open-meteo.com/v1/forecast?latitude=-34.93&longitude=138.6&current=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,cloud_cover,precipitation,wind_speed_10m,wind_direction_10m&past_days=7&forecast_days=2&timeformat=unixtime&timezone=Australia%2FAdelaide')
   .then(r=>r.ok?r.json():Promise.reject(new Error(r.status))).catch(e=>{if(asked===mine)asked=null;throw e});
 }
 return asked.answer;
}
let awake=false;
// Fetches what the pages below need: when the visitor starts to move, or once the first screen has settled.
function wake(){
 if(awake)return;
 awake=true;
 for(const img of all('img[data-src]')){img.src=img.dataset.src;img.removeAttribute('data-src')}
 if(index>=0)dress();
 // The flights through light and the give of the tube come last. Until they are here, or if they never arrive, the page
 // simply scrolls and the sculpture simply turns.
 const fetchLate=src=>{const s=document.createElement('script');s.src=src;document.body.append(s)};
 if(!reduced.matches){if(!window.warp)fetchLate('warp.js');if(!motion.soft)fetchLate('soft.js');if(sky&&!window.stars)fetchLate('stars.js')}
 if(sky&&!window.air)fetchLate('air.js');
 if(NOW&&!window.today)fetchLate('now.js');
 if(AERIAL&&!window.sight)fetchLate('aerial.js');
 if(!window.finds)fetchLate('finds.js');
}
function play(){player.play().catch(()=>{})}
const large=new Set(['roadster-and-beyond','touch-grass']);
// AV1 is up to 58% smaller at the same look. Touch Grass lost blades and Odyssey gained nothing, so those stay H.264,
// as do the packed file and any browser that cannot play AV1.
const slim=new Set(['roadster-and-beyond','football-analysis','datapipeline-etl','readme-reality','demo-proof']);
let av1=!packed&&player.canPlayType('video/mp4; codecs="av01.0.08M.08"')==='probably';
const clip=file=>media('media/'+file+(large.has(file)&&(packed||innerWidth<=820)?'-720':'')+(av1&&slim.has(file)?'.av1':'')+'.mp4');
const still=i=>media('media/'+demos[i][3]+'.webp');
function dress(){
 const file=demos[index][3];
 // The thumbnail is already here, so it holds the place until the full still arrives.
 screenBox.style.background='#050505 url("'+media(`media/thumbs/${file}.webp`)+'") center/cover';
 player.poster=still(index);player.src=clip(file);
 // The neighbours' stills are ready before anyone turns the page.
 const at=index;setTimeout(()=>{if(at===index&&!packed)for(const d of [1,-1])if(demos[at+d])new Image().src=still(at+d)},900);
}
// Titles are set letter by letter, so each one can move on its own. Screen readers get the plain title.
let letters=[];
function setTitle(text){
 const h=$('.info h2');h.ariaLabel=text;
 h.innerHTML=text.split(' ').map(word=>`<span aria-hidden="true">${[...word].map(c=>`<i>${c==='&'?'&amp;':c}</i>`).join('')}</span>`).join(' ');
 letters=[...h.querySelectorAll('i')];
}
function select(i){
 index=i;
 const [title,category,desc,,repo,,tone]=demos[i];
 $('#position').textContent=num(i)+' / 07';$('#category').textContent=category;
 setTitle(title);$('#detail').textContent=desc;
 $('#source').href='https://github.com/RockENZO/'+repo;
 $('#live').hidden=i===6;$('#live').href='https://rockenzo.github.io/'+repo+'/';
 stage.style.setProperty('--tone',tone);
 if(awake)dress();
 player.setAttribute('aria-label',title+' demo');player.loop=true;
 if(visible&&!paused)play();
 all('.strip button').forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
}
function toggle(){paused=!player.paused;if(paused)player.pause();else play()}
$('#play').onclick=toggle;
function status(){$('#play').classList.toggle('on',!player.paused);$('#play').ariaLabel=player.paused?'Play':'Pause'}
player.onplay=player.onpause=status;
player.onerror=()=>{if(av1&&index>=0){av1=false;player.src=clip(demos[index][3]);if(visible&&!paused)play()}};
player.ontimeupdate=()=>{const done=player.duration?player.currentTime/player.duration:0;$('#seek').value=1000*done;$('output').textContent='00:'+String(Math.floor(player.currentTime)).padStart(2,'0')};
$('#seek').oninput=e=>{if(player.duration)player.currentTime=player.duration*e.target.value/1000};
// The frame is the progress bar: press or drag along it to seek, press the picture to pause.
const viewer=$('.viewer'),screenBox=$('.screen');
let place={cx:0,cy:0,w:1,h:1,tube:10,canvas:1},seeking=false,sought=false;
function along(x,y){
 const W=place.w/2+place.tube*.94,H=place.h/2+place.tube*.94,full=4*(W+H);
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
 return{x,y,inside:edge<-6,on:edge>=-6&&edge<place.tube*2+10};
}
function seekTo(at){if(player.duration){player.currentTime=player.duration*Math.min(.999,along(at.x,at.y))}}
viewer.onpointerdown=e=>{
 const at=onTube(e);sought=false;if(!at.on||e.button)return;
 seeking=sought=true;pluck(6.28319*(.25-along(at.x,at.y)),24);
 // A finger may be starting to scroll the page, so touch seeks on the first sideways move or on release.
 if(e.pointerType==='mouse'){viewer.setPointerCapture(e.pointerId);seekTo(at)}
};
viewer.onpointermove=e=>{const at=onTube(e);if(seeking)seekTo(at);else viewer.style.cursor=at.on||at.inside?'pointer':'auto'};
viewer.onpointerup=e=>{if(seeking)seekTo(onTube(e));seeking=false};
viewer.onpointercancel=()=>seeking=false;
viewer.onclick=e=>{if(!sought&&onTube(e).inside)toggle()};
$('#full').onclick=async()=>{player.controls=true;try{if(player.requestFullscreen)await player.requestFullscreen();else player.webkitEnterFullscreen()}catch{player.controls=false}};
document.onfullscreenchange=()=>player.controls=!!document.fullscreenElement;
player.onwebkitendfullscreen=()=>player.controls=false;
addEventListener('keydown',e=>{
  if(!visible||e.target.matches('input')||document.fullscreenElement)return;
  if(e.key==='ArrowRight')go(index+1);
  if(e.key==='ArrowLeft')go(index-1);
  if(e.code==='Space'&&!e.target.matches('a,button')){e.preventDefault();toggle()}
});
// The keys that scroll turn whole pages, like one click of a wheel.
addEventListener('keydown',e=>{
 if(e.defaultPrevented||dive||e.ctrlKey||e.metaKey||e.altKey||document.fullscreenElement||e.target.closest?.('dialog,input'))return;
 const space=e.key===' '&&!e.target.closest?.('a,button'),dir=e.key==='ArrowDown'||e.key==='PageDown'||space&&!e.shiftKey?1:e.key==='ArrowUp'||e.key==='PageUp'||space?-1:0;
 const to=e.key==='Home'?0:e.key==='End'?LAST:dir?onward(progress,resting(),dir):-1;
 if(to<0)return;
 e.preventDefault();goTo(to);
});
const names={'flappy_bird_dqn-main':'Flappy Bird DQN','gsap-react-crash-course':'GSAP React crash course','rockenzo':'GitHub profile','apple-website-replica':'Apple website replica','Feed-the-world-web-app':'Feed the world web app'};
$('#archive').innerHTML=['Automatic-web-scraper-with-LLM-parsing','Secure-chat-app','MyWeather','NLP-Cyber-Harm-Detection','Road_Semantic_Segmentation_CV','MyExpenses','MagicTrick','flappy_bird_dqn-main','Feed-the-world-web-app','apple-website-replica','gsap-react-crash-course','automatically-refresh-profile','data','rockenzo'].map(r=>`<a href="https://github.com/RockENZO/${r}">${names[r]||r.replace(/[-_]/g,' ')} ${$('.github svg')?.outerHTML||''}</a>`).join('');
$('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);
$('#more').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close();
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo({'#home':0,'#work':2,'#now':9,'#aerial':AIR,'#about':LAST}[a.hash])});
const art=$('.art'),home=$('.home'),portal=$('.portal'),work=$('.work'),about=$('.about'),sat=all('.satellites button');
const reading=$('.reading'),rows=NOW?[...NOW.children].flatMap(el=>el.matches('.feeds')?[...el.children]:el):[];
let passing=false,lowest=0,parting=LAST-.9,views=AERIAL?[...$('.words').children]:[];
const nodes=all('.name small,h1 span,.role'),labels=all('.info>*');
const sequence=[3,2,1,0,3,1,2];
// Where the frame should be. The drawn frame follows it closely, which rounds off every change of plan.
const aim={box:motion.box,shut:0,next:0,turn:0,picture:0,sight:0};
let settled=true,lit=0;
let movedOnce=false,lastForm=-1,lastProgress=-1;
// The pointer carries the light. Where there is no mouse the light follows the finger, drifts slowly over the first page,
// and sweeps across once with every page turned.
const lamp=[0,0],touch=matchMedia('(hover:none)').matches;
let held=0,shine=0,finger=false;
function carry(e){lamp[0]=e.clientX/width*2-1;lamp[1]=1-e.clientY/height*2;held=1}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')carry(e)},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{lamp[0]=lamp[1]=held=0});
for(const type of ['touchstart','touchmove'])addEventListener(type,e=>{finger=true;carry(e.touches[0])},{passive:true});
for(const type of ['touchend','touchcancel'])addEventListener(type,()=>finger=false,{passive:true});
// Buttons lean a little towards a mouse that is on them.
if(!touch&&!reduced.matches)for(const b of all('.links a,.links button,.github,.return,.scroll,.dial button,.controls button,#prev,#next')){
 b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect(),pull=Math.min(8,r.height*.2);b.style.translate=((e.clientX-r.left)/r.width*2-1)*pull+'px '+((e.clientY-r.top)/r.height*2-1)*pull*.7+'px'});
 b.addEventListener('pointerleave',()=>b.style.translate='');
}
const ground=$('.ground');
let sunny=-1;
let away=false;
let previous=-1,dirty=true,settle,touching=false,origin=null;
function settleLater(){
 clearTimeout(settle);
 settle=setTimeout(()=>{
  if(touching||travel||dive||reduced.matches||document.fullscreenElement){origin=null;return}
  const v=Math.min(LAST,scrollY/height);
  let to=Math.round(v);
  if(origin!==null&&Math.abs(v-origin)>.065&&to===Math.round(origin)){
   to=Math.min(LAST,Math.max(0,to+Math.sign(v-origin)));
  }
  origin=heading=null;
  if(Math.abs(to-v)>.012)spring(v,to,Math.abs(to-v)>.3?5.5:8);
 },200);
}
addEventListener('scroll',settleLater,{passive:true});
addEventListener('touchstart',()=>touching=true,{passive:true});
for(const event of ['touchend','touchcancel'])addEventListener(event,()=>{touching=false;settleLater()},{passive:true});
// Turning pages by hand. A slow drag moves the page exactly as far as the hand does and can stop, turn round or go on at any point.
// A flick turns one page, however hard it is, and leaves at the speed of the hand. Flicks in a row add up.
const free=target=>!reduced.matches&&!dive&&!document.fullscreenElement&&!target.closest?.('dialog,input,.orb,.clock');
const resting=()=>{const to=travel?travel.to:heading;return to!==null&&Math.abs(to-progress)<1.2?to:Math.round(progress)};
const onward=(v,base,dir)=>Math.min(LAST,Math.max(0,Math.abs(v-base)<1.25?base+dir:dir>0?Math.floor(v)+1:Math.ceil(v)-1));
const REACH=1.5; // a comfortable stroke of the thumb covers a whole page
let hand=null,ours=false,pointer=0;
addEventListener('pointerdown',e=>pointer=e.pointerId,{passive:true});
addEventListener('touchstart',e=>{
 if(e.touches.length>1){if(hand?.on)letGo();hand=null;return}
 if(!ours||!free(e.target))return;
 const {clientX:x,clientY:y}=e.touches[0];
 hand={x,y,at:progress,v:progress,base:resting(),on:null,trail:[[e.timeStamp,y]]};
},{passive:true});
function stroke(e){
 if(!hand||hand.on===false)return;
 const {clientX:x,clientY:y}=e.touches[0];
 if(hand.on===null){
  if(Math.hypot(x-hand.x,y-hand.y)<8)return;
  hand.on=e.cancelable&&Math.abs(y-hand.y)>Math.abs(x-hand.x);
  if(!hand.on)return;
  hand.y+=Math.sign(y-hand.y)*8; // no jump by what it took to tell a drag from a press
  // The browser would do this when it starts to scroll: whatever the finger landed on lets go of it.
  e.target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:pointer,pointerType:'touch'}));
 }
 e.preventDefault();
 hand.v=Math.min(LAST,Math.max(0,hand.at+(hand.y-y)/height*REACH));
 hand.trail=[...hand.trail.filter(([t])=>e.timeStamp-t<110),[e.timeStamp,y]];
 scrollTo(0,hand.v*height);
}
function letGo(e){
 const {at,v,base,on,trail}=hand;hand=null;
 if(!on){if(on===null&&heading!==null&&!dive)spring(progress,base,5.5);return}
 const [t0,y0]=trail[0],[t1,y1]=trail.at(-1),pace=e&&e.type==='touchend'&&e.timeStamp-t1<70&&t1>t0?(y0-y1)/(t1-t0):0,moved=v-at,dir=Math.sign(pace);
 let to=Math.round(v);
 if(Math.abs(pace)>.2)to=dir===Math.sign(moved)?onward(v,base,dir):base;
 else if(Math.abs(moved)>.13&&Math.abs(v-base)<1.25)to=onward(v,base,Math.sign(moved));
 speed=pace*1000/height*REACH;
 spring(progress,to,Math.abs(pace)>.2?6:5.5);
}
for(const type of ['touchend','touchcancel'])addEventListener(type,e=>{if(hand)letGo(e)},{passive:true});
// The first page keeps the browser's own scrolling on touch, so that a phone can fold its toolbar away.
function takeOver(on){
 ours=on;stage.classList.toggle('ours',on);
 (on?addEventListener:removeEventListener)('touchmove',stroke,{passive:false});
}
// The same for a wheel or trackpad. One click of a wheel turns a page. A trackpad moves the page freely until it is flicked, and
// what the flick sends after it is ignored until the fingers push again.
let roll=null;
addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||dive||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 if(!free(e.target)||!e.cancelable){if(travel)heading=travel.to;travel=null;if(origin===null)origin=scrollY/height;return}
 e.preventDefault();
 const d=e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?height:1),size=Math.abs(d),dir=Math.sign(d),t=e.timeStamp;
 if(!d)return;
 let fresh=!roll||t-roll.t>160;
 if(!fresh&&roll.done){
  if((size>roll.push*1.8+6||dir!==roll.dir&&size>4)&&Math.abs(progress-roll.to)<.4)fresh=true;
  else{roll.push+=(size-roll.push)*.3;roll.t=t;return}
 }
 if(fresh){
  if(travel&&size<3)return;
  roll={at:progress,v:progress,base:resting(),click:e.deltaMode===1||size>=60,size,trail:[],done:false};
 }
 roll.t=t;
 if(roll.click){
  // A wheel repeats the same step. A hard flick on a trackpad can start just as big, but then it fades.
  const same=e.deltaMode===1||Math.abs(size/roll.size-Math.round(size/roll.size))<.02;
  if(!same&&travel){Object.assign(roll,{done:true,to:travel.to,dir,push:size});return}
  if(travel&&Math.abs(travel.to-progress)>.35&&dir===Math.sign(travel.to-progress))return;
  const to=onward(progress,resting(),dir);
  if(!travel||to!==travel.to)spring(progress,to,5.5);
  return;
 }
 travel=null;origin=roll.base;
 roll.v=Math.min(LAST,Math.max(0,roll.v+d/height));
 roll.trail=[...roll.trail.filter(([at])=>t-at<80),[t,d]];
 const pace=roll.trail.reduce((sum,[,part])=>sum+part,0)/80;
 if(Math.abs(pace)>1.5&&Math.abs(roll.v-roll.at)>.05){
  const to=onward(roll.v,roll.base,dir);
  Object.assign(roll,{done:true,to,dir,push:size});
  speed=pace*1000/height;spring(progress,to,5.5);
 }else scrollTo(0,roll.v*height);
},{passive:false});
function show(el,a){
 el.style.visibility=a>.001?'visible':'hidden';el.style.opacity=a;
 el.inert=a<.35;
}
// Depth on the way down from the first page: what is near rises faster than what is far. The sculpture keeps its own path, and
// the sky hardly moves. Depths are parts of the window's height. From top to bottom the lines of the name only part, never meet.
const crossings=all('.cross'),DEPTH={text:[.5,.34,.24,.17],cross:[.3,.62,.44,.2],dial:.1,sun:.07,stars:.035};
const daystar=$('.sun'),moony=$('.moon'),starry=$('.stars');
let risen=0,last_=0;
function rise(p){
 const r=dive||reduced.matches||p>1.6?0:p*(.7+.9*Math.min(1,p));
 motion.rise=r*height; // clouds read it, see air.js
 if(r===risen&&last_===height)return;
 risen=r;last_=height;const up=d=>r?'translateY('+(-r*d*height).toFixed(1)+'px)':'';
 if(p<.6||!r){ // after that the first page has faded
  crossings.forEach((el,i)=>el.style.transform=up(DEPTH.cross[i%4]));
  const dial=$('.dial');if(dial)dial.style.transform=up(DEPTH.dial);
  ground.style.translate=r?'0 '+(-r*DEPTH.dial*height).toFixed(1)+'px':'';
  // What rises goes under the line of the header, as the sun does.
  home.classList.toggle('under',r>0);
 }
 if(p<1||!r){
  // A low sun stays on the horizon, and one that has set stays behind it.
  const high=DEPTH.sun*clamp((sky?.high??0)/12);
  daystar?.style.setProperty('--deep',(-r*high*height).toFixed(1)+'px');moony?.style.setProperty('--deep',(-r*DEPTH.sun*height).toFixed(1)+'px');
  if(starry)starry.style.transform=up(DEPTH.stars);
  if(orb)orb.style.transform=up((sky?.high??0)>-2.4?high:DEPTH.sun);
 }
}
function layout(p,mobile){
 rise(p);
 if(p>.04)wake();
 const open=ease((p-.08)/.74),enter=ease((p-1.13)/.72),out=ease((p-8.15)/.72);
 const night=open-out;
 $('.eclipse').style.clipPath='circle('+night*122+'vmax at '+(mobile?'52% 63%':'72% 47%')+')';
 // Adelaide's light falls on the first page and on About. In between the work brings its own.
 motion.day=Math.max(1-open,out);
 sky?.face(p>5?180:0);$('.sky')?.classList.toggle('south',p>5);stage.style.setProperty('--home',1-ease(p/.3));stage.style.setProperty('--reach',p<.2?'auto':'none');
 $('header').style.color=night>.65?'var(--paper,var(--bg))':'var(--ink)';
 $('.brand svg').style.transform='rotate('+p*100+'deg)';
 $('.meter').style.transform='scaleX('+p/LAST+')';
 show(home,1-ease((p-.1)/.45));
 nodes.forEach((node,i)=>node.style.transform='translate('+(-55*ease((p-.035*i)/.6))+'vw,'+(-risen*DEPTH.text[i]*height).toFixed(1)+'px)');
 $('.base').style.transform='translateY('+open*125+'%)';
 show(portal,ease((p-.52)/.38)*(1-ease((p-1.13)/.36)));
 // The cards fly out as fast as the ring grows, so they never slide across it.
 const zoom=1+ease((p-1.1)/.55)*3.5;
 // The page below comes up and settles without a jolt. The lower a card on its side, the further its way, so they never overlap.
 const below=reduced.matches||dive?0:clamp(1-p)**2*height;
 $('.invitation').style.transform='translateY('+(below*.12).toFixed(1)+'px) scale('+(.68+.32*open+enter*1.8)+')';
 sat.forEach((b,i)=>{
   const angle=(i<4?i-1.5:i-5)*(mobile?.32:.43)+(p-1)*.68,lean=Math.min(1,width/1440);
   const side=i<4?1:-1;
   const x=(mobile?Math.sin(angle)*.78:Math.cos(angle)*Math.min(.39,.402-(34*lean+8)/width))*width*side;
   const y=height*.031+(mobile?Math.cos(angle)*.34:Math.sin(angle)*.48)*height*side;
   // Nearer cards drift further with the pointer.
   const near=mobile?0:(10+(i*5%7)*4)*lean;
   b.style.transform='translate('+(x*zoom-motion.light[0]*near)+'px,'+(y*zoom+motion.light[1]*near+below*(.15+.2*(i<4?i:6-i)))+'px) rotate('+(angle*19)+'deg) scale('+(.55+.45*open+enter)+')';
 });
 const showing=ease((p-1.56)/.37)*(1-ease((p-8.12)/.42));
 show(work,showing);
 // A jump across several projects stays in one form on the way and loads only the project it lands on.
 // Coming from or going to the other pages, it never flashes the projects in between.
 const shows=v=>v>1.5&&v<8.5,hop=travel&&Math.abs(travel.to-travel.from)>1.2,inner=hop&&shows(travel.from)&&shows(travel.to);
 const near=!hop?p:inner?(Math.abs(p-travel.from)<Math.abs(p-travel.to)?travel.from:travel.to):shows(travel.to)?travel.to:shows(travel.from)?travel.from:2+Math.max(0,index);
 const i=Math.max(0,Math.min(6,Math.round(near-2)));
 const local=p-i-2,side=Math.sign(local);
 const was=visible;visible=showing>.3;
 // While the sculpture is still orange the next project is made ready, so the ring already turns the right colour.
 if(index!==i&&(showing>0||p<1.02||p>8.72)){select(i);measure()}
 else if(visible&&!was&&!paused)play();
 if(!visible&&was)player.pause();
 // Between projects the frame lets go of the picture, winds up into one of the sculpture's forms, then opens around the next.
 const shut=clamp((Math.abs(local)-.12)/.33),box=place,picture=ease((Math.abs(local)-.08)/.17),unit=7.84/box.canvas,gap=box.tube*.94;
 screenBox.style.borderRadius=box.round+'px';
 aim.picture=picture;
 $('.tint').style.opacity=showing;
 // The ring takes on the project's colour as it flies past, and the frame turns orange again on the way to About.
 motion.brand=p<1.55?1-ease((p-1.02)/.42):ease((p-8.12)/.6);
 // On Aerial the tube takes a colour out of the photo it opens on. On the way past the page stays closed.
 if(travel&&Math.abs(travel.to-travel.from)>1.2&&travel.from!==AIR&&travel.to!==AIR){passing=true;lowest=Math.max(travel.from,travel.to)>9.5?Math.min(travel.from,travel.to):99}else if(Math.abs(p-Math.round(p))<.05)passing=false;
 const photo=window.sight?.ready&&!passing&&p>9.05;
 motion.pair=photo?sight.pair:null;
 if(photo)motion.brand=ease((Math.abs(p-AIR)-.4)/.42);
 aim.sight=photo?p<AIR?clamp((p-AIR+.82)/.76):1-clamp((p-AIR-.06)/.6):0;
 // The header steps aside while the ring passes over it, and comes back in white.
 $('header').style.opacity=aim.sight?Math.max(1-ease((aim.sight-.34)/.14),ease((aim.sight-.6)/.16)):'';
 if(aim.sight>.55)$('header').style.color='var(--paper,var(--bg))';
 paintPage(motion.brand<.5?photo?[,,,,,,,sight.pair[1]]:demos[index]:null);
 // The dark page opens as a circle, so it reaches the bottom and the top of the window at different moments.
 const reach=night*1.22*Math.max(width,height)/height,centre=mobile?.63:.47;
 edge.want=[[centre,.25],[1-centre,.145]].map(([far,k])=>mix3(sky?sky.edge[k<.2?1:0]:CREAM,mix3(NIGHT,dusk(demos[index][6],k),showing),clamp((reach-far)/.14+.5)));
 if(aim.sight&&sight.edge)edge.want=edge.want.map((c,i)=>mix3(c,sight.edge[i],ease((aim.sight-.45)/.4)));
 aim.box=[(box.w/2+gap)*unit,(box.h/2+gap)*unit,(box.round+gap)*unit,box.tube*unit];
 aim.shut=shut;
 // Each gap between projects has its own form; the turn runs on through the swap without a jump.
 const from=hop?Math.round(travel.from)-2:Math.floor(p-2);
 aim.next=NOW&&(p>7.9||hop&&!inner&&Math.max(travel.from,travel.to)>8.5)?4:p<2||p>8||hop&&!inner?kind(form):sequence[Math.max(0,Math.min(6,from))];
 const part=hop?clamp((fold(p,travel.cut)-fold(travel.from,travel.cut))/(fold(travel.to,travel.cut)-fold(travel.from,travel.cut))):p-Math.floor(p);
 // On a jump to or from the last pages the ring only leans on its way: turned right round it would show its thin side.
 aim.turn=hop&&aim.next===4?Math.sin(part*Math.PI)*.6:ease((part-.12)/.76)*Math.PI*2;
 // A title leaves upward and the next one follows from below, or the other way round when going back.
 letters.forEach((el,j)=>{
  const wait=Math.min(.012,.12/letters.length)*j,k=ease((Math.abs(local)-.13-wait)/.17);
  el.style.transform=k?'translateY('+(-side*k*112)+'%) rotate('+(-side*k*7)+'deg)':'';
 });
 labels.forEach((el,j)=>{
 if(el.matches('h2'))return;
 const k=ease((Math.abs(local)-.18-j*.027)/(.31-j*.027));
 el.style.transform='translateY('+(-side*k*42)+'px)';el.style.opacity=1-k;
 });
 show(about,ease((p-LAST+.5)/.42));
 if(AERIAL){
  const off=p-AIR;
  const photo_=window.sight?.ready&&!passing; // on a fast jump the ring is still closing round the photos here
  show(AERIAL,(photo||!passing&&window.sight&&!sight.ready)&&off>-.82&&off<.66||photo_&&motion.sight>.02?1:0);
  AERIAL.style.color=photo?'':'var(--ink)'; // until the photos are there the title stands on the page itself
  views.forEach((el,i)=>{const k=1-ease((off+.24-i*.03)/.18)*(1-ease((off-.03-i*.02)/.16));el.style.transform='translateY('+k*60+'px)';el.style.opacity=1-k;el.inert=k>.6});
 }
 [...about.children].forEach((el,i)=>el.style.transform='translateY('+(1-ease((p-LAST+.6-i*.05)/.45))*(60+i*22)+'px)');
 if(NOW){
  // On the way past, to About or back, the ring turns by without its numbers.
  const past=hop&&travel.from!==9&&travel.to!==9,here=past?0:ease((p-8.48)/.45)*(1-ease((p-9.08)/.36));
  show(NOW,here);show(reading,past?0:ease((p-8.7)/.26)*(1-ease((p-9.06)/.26)));motion.chart=past?0:ease((p-8.42)/.5)*(1-ease((p-9.04)/.5));
  rows.forEach((el,i)=>{const k=1-ease((p-8.44-i*.045)/.42),off=ease((p-9.03-i*.02)/.4);el.style.transform='translate('+(-off*18)+'vw,'+k*46+'px)'});
 }
}
// The button back to the top is the mouth of the wormhole in small: the same ribs under the same light, turning slowly.
// Under a pointer or the keyboard it opens, turns faster and draws the arrow up through it.
const door=$('.return'),mouth=door.querySelector('canvas'),brush=mouth?.getContext('2d');
let open=0,opening=0,spin=0,lift=0;
function drawMouth(dt,still){
 if(!brush)return;
 const call=door.matches(':hover,:focus-visible,:active')?1:0,side=mouth.offsetWidth,q=Math.min(3,Math.max(2,devicePixelRatio)),px=Math.round(side*q);
 if(!px)return;
 if(still){open=call;opening=0}
 else{opening+=((call-open)*170-opening*17)*dt;open+=opening*dt;spin+=dt*(.16+1.5*open);lift=call||lift%1>.02?lift+dt*1.15:0;if(!call&&lift%1<.04)lift=0}
 if(mouth.width!==px)mouth.width=mouth.height=px;
 const c=brush,ribs=36,tube=.15,R=.385+.026*open,inner=R-tube/2,outer=R+tube/2,step=Math.PI*2/ribs;
 c.setTransform(px,0,0,px,px/2,px/2);c.clearRect(-.5,-.5,1,1);
 // The tunnel behind the ring.
 const deep=c.createRadialGradient(0,0,0,0,0,R);
 deep.addColorStop(0,'#140400');deep.addColorStop(.5,'#4a1203');deep.addColorStop(1,'#6b1a03');
 c.fillStyle=deep;c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.fill();
 c.lineWidth=.012;
 for(let i=0;i<4;i++){const k=1-((i+spin*.9)/4)%1;c.strokeStyle='rgba(20,4,0,'+(.5*k)+')';c.beginPath();c.arc(0,0,inner*k*k,0,Math.PI*2);c.stroke()}
 // The arrow rises out of the hole while its successor follows from below.
 c.save();c.beginPath();c.arc(0,0,inner,0,Math.PI*2);c.clip();
 c.strokeStyle='#f4f3ed';c.lineWidth=.038;c.lineCap=c.lineJoin='round';
 const up=ease(lift%1)*.62;
 for(const y of [-up,.62-up]){c.beginPath();c.moveTo(0,y+.115);c.lineTo(0,y-.105);c.moveTo(-.085,y-.02);c.lineTo(0,y-.108);c.lineTo(.085,y-.02);c.stroke()}
 c.restore();
 // The ribs, then the light across the tube and over the whole ring.
 c.fillStyle='#8a2402';c.beginPath();c.arc(0,0,outer-.014,0,Math.PI*2);c.closePath();c.moveTo(inner+.012,0);c.arc(0,0,inner+.012,0,Math.PI*2);c.fill('evenodd');
 c.beginPath();
 for(let i=0;i<ribs;i++){
  const t=i*step+spin,h=step*.4,at=(r,d)=>[Math.cos(t+d)*r,Math.sin(t+d)*r];
  c.moveTo(...at(inner+.012,-h));c.quadraticCurveTo(...at(inner-.008,0),...at(inner+.012,h));
  c.lineTo(...at(outer-.014,h));c.quadraticCurveTo(...at(outer+.012,0),...at(outer-.014,-h));c.closePath();
 }
 const across=c.createRadialGradient(0,0,inner-.01,0,0,outer+.005);
 across.addColorStop(0,'#d03c03');across.addColorStop(.3,'#fc500b');across.addColorStop(.55,'#ff8433');across.addColorStop(.8,'#fc500b');across.addColorStop(1,'#dc4204');
 c.fillStyle=across;c.fill();
 // Called on, the little ring melts like the big one.
 const wet=clamp(open);
 if(wet>.01&&c.createConicGradient){
  const metal=c.createConicGradient(spin*1.4,0,0);
  for(const [at,colour] of [[0,'#fc500b'],[.12,'#ffd9a0'],[.2,'#ff8433'],[.27,'#2a0702'],[.29,'#ffc27a'],[.31,'#2a0702'],[.4,'#d03c03'],[.55,'#ff6a1c'],[.64,'#ffe3b8'],[.72,'#fc500b'],[.79,'#2a0702'],[.88,'#b93203'],[1,'#fc500b']])metal.addColorStop(at,colour);
  c.globalAlpha=wet;c.fillStyle=metal;c.beginPath();c.arc(0,0,outer-.004,0,Math.PI*2);c.closePath();c.moveTo(inner+.002,0);c.arc(0,0,inner+.002,0,Math.PI*2);c.fill('evenodd');c.globalAlpha=1;
  c.beginPath();c.arc(0,0,outer-.004,0,Math.PI*2);c.closePath();c.moveTo(inner+.002,0);c.arc(0,0,inner+.002,0,Math.PI*2);
 }
 const lx=-.2+.25*motion.light[0],ly=-.3-.2*motion.light[1],shade=c.createRadialGradient(lx,ly,0,lx,ly,.85);
 shade.addColorStop(0,'rgba(255,218,130,.75)');shade.addColorStop(.4,'rgba(255,160,70,.15)');shade.addColorStop(.68,'rgba(90,18,0,0)');shade.addColorStop(1,'rgba(70,12,0,.42)');
 c.fillStyle=shade;c.fill('evenodd');
}
// Buttons, outlines and the progress line share the colour of the tube.
let painted='';
function paintPage(demo){
 const hot=demo?demo[7]:'';
 if(painted===hot)return;
 painted=hot;
 if(hot)stage.style.setProperty('--hot',hot);else stage.style.removeProperty('--hot');
}
// The browser's own bars continue the page. Older browsers read the theme colour. Since iOS 26 Safari looks at what is fixed to
// the top and bottom of the window instead, and it keeps the first colour it finds on anything as large as the stage. So two
// strips that paint nothing carry the colours, and the body shows the lower one where the stage ends above Safari's toolbar.
const CREAM=[244,243,237],NIGHT=[16,16,15],mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const dusk=(hex,k)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)*k+14);
const edge={want:[CREAM,CREAM],now:[CREAM,CREAM],shown:[],fresh:true};
function paintEdges(dt,still){
 const strips=all('.edge');if(strips.length<2)return;
 let moving=false;
 edge.now=edge.now.map((now,i)=>{
  const want=(motion.shade||dive&&motion.edge||edge.want)[i],next=still?want:mix3(now,want,1-Math.exp(-dt*(dive?24:11)));
  if(want.every((v,k)=>Math.abs(v-next[k])<.6))return want;
  moving=true;return next;
 });
 edge.now.forEach((c,i)=>{
  const css='rgb('+c.map(Math.round)+')';
  if(edge.shown[i]===css)return;
  edge.shown[i]=css;edge.fresh=false;strips[i].style.backgroundColor=css;stage.style.setProperty(i?'--low':'--high',css);
  if(i)document.body.style.backgroundColor=css;else $('meta[name=theme-color]')?.setAttribute('content',css);
 });
 // Safari may not look again once the page is still. A strip that has just arrived makes it look.
 if(!moving&&!edge.fresh){edge.fresh=true;for(const strip of strips)strip.replaceWith(strip.cloneNode())}
}
// The clock in the header is a handle on the day: drag it and the hours go by, let go and the page stays there. A click brings the
// present back, or, from the present, lets one whole day pass. Dragging coasts a little, like anything with weight.
const dial=$('button.clock');
let turning=null,coast=0,hour=0,lastMinute=0;
const soften=u=>u*u*u*(u*(u*6-15)+10);
function present(){if(!sky||sky.live)return;coast=0;hour=0;const s=sky.shift;reduced.matches?sky.turn(0):sky.glide(s,0,900+Math.min(1500,Math.abs(s)*140),swift)}
if(dial&&sky){
 const pace=()=>24/Math.max(620,width*.62);
 dial.onpointerdown=e=>{if(e.button)return;dial.setPointerCapture(e.pointerId);rest=null;turning={x:e.clientX,far:0,at:sky.shift,v:0,t:e.timeStamp};hour=sky.shift;coast=0;wake()};
 dial.onpointermove=e=>{
  if(!turning)return;
  const step=e.clientX-turning.x,gap=Math.max(4,e.timeStamp-turning.t);turning.x=e.clientX;turning.t=e.timeStamp;turning.far+=Math.abs(step);
  if(turning.far<5)return;
  hour+=step*pace();turning.v=lerp(turning.v,step*pace()/gap*1000,.4);turning.moved=true;
 };
 dial.onpointerup=e=>{if(turning?.moved&&e.timeStamp-turning.t<90)coast=turning.v;dial.skip=turning?.moved;turning=null;if(!coast&&Math.abs(hour)<.08)hour=0};
 dial.onpointercancel=()=>turning=null;
 dial.onclick=()=>{
  if(dial.skip){dial.skip=false;return}
  wake();
  if(!sky.live)present();else if(!reduced.matches){hour=0;sky.glide(0,24,11000,soften)}
 };
 dial.onkeydown=e=>{
  const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(d){e.preventDefault();if(sky.moving)hour=sky.shift;hour+=d*.5;turning=null;coast=0;dial.hold=true}else if(e.key==='Escape')present();
 };
 dial.onkeyup=()=>dial.hold=false;
}
// Turning the sculpture turns the sky with it: once round is one day. Left alone for a moment, the day finds its way back.
let rest=null,turned=0;
function turnDay(angle){
 if(!sky||reduced.matches||progress>.3)return;
 if(rest===null){rest=sky.moving?0:hour;hour=sky.shift;sky.turn(hour);coast=0}
 hour-=angle*24/6.28319;turned=performance.now();
}
// The sun, and after dark the moon, can be taken by hand. It goes wherever the hand goes, and the hour follows from where it is:
// over the top is noon, below the horizon is night, once round is a day. Let go, and it glides to its real place for that hour.
// Both lean towards a pointer that comes near.
const orb=$('.orb'),pull={x:0,y:0,vx:0,vy:0,grown:1,to:[0,0,1],held:null,moon:false};
const inView=()=>sky&&!dive&&(progress<.12||progress>8.9);
const body=()=>!inView()?null:sky.high>-2.4?{at:sky.sun,r:Math.min(width,height)*.115}:sky.moon?{at:sky.moon,r:Math.min(width,height)*.042,moon:true}:null;
const pivot=()=>[width*.5,height*((progress>5?1:.89)-.3)],around=(x,y)=>{const [a,b]=pivot();return Math.atan2(y-b,x-a)};
const nearer=v=>v-6.28319*Math.round(v/6.28319);
// How far round its loop the body is at each moment of the day, starting from now.
function loop(moon){
 const half=moon?12.42:12,list=[],at=h=>{const t=sky.days(sky.now+h*36e5),[x,y]=sky.place(...(moon?sky.moonAt(t):sky.sunAt(t)));return around(x*width,y*height)};
 let last=at(-half),sum=0;
 for(let i=-72;i<=72;i++){const h=i/72*half,a=at(h);sum+=nearer(a-last);last=a;list.push([h,sum])}
 const zero=list[72][1],way=Math.sign(sum);let top=-9;
 return {half,way,list:list.map(([h,a])=>[h,top=Math.max(top+1e-6,(a-zero)*way)])};
}
function hoursAt({half,way,list},angle){
 let a=angle*way,days=0;const first=list[0][1],full=6.28319;
 while(a<first){a+=full;days--}while(a>=first+full){a-=full;days++}
 let k=1;while(k<list.length-1&&list[k][1]<a)k++;
 const [h,p]=list[k-1],[g,q]=list[k];
 return lerp(h,g,clamp((a-p)/(q-p)))+days*half*2;
}
if(orb&&sky){
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||pull.held)return;
  const b=body();if(!b){pull.to=[0,0,1];return}
  const x=e.clientX-b.at[0]*width,y=e.clientY-b.at[1]*height,far=Math.hypot(x,y),reach=b.r*2.2+30,k=e.buttons?0:1-ease((far-b.r*.4)/(reach-b.r*.4)),lean=Math.min(b.r*.16,14)*k/(far||1);
  pull.to=[x*lean,y*lean,1+.1*k];
 },{passive:true});
 orb.onpointerdown=e=>{
  const b=body();
  if(!b||e.button||motion.soft?.find(e.clientX,e.clientY,1.12))return; // the tube hangs in front of it
  wake();orb.setPointerCapture(e.pointerId);document.documentElement.classList.add('orbiting');
  if(rest!==null||sky.moving){rest=null;sky.turn(sky.shift)}
  hour=sky.shift;coast=0;
  if(pull.moon!==!!b.moon)pull.x=pull.y=pull.vx=pull.vy=0;
  const x=b.at[0]*width+pull.x,y=b.at[1]*height+pull.y;sky.carried=!!b.moon;
  pull.held={far:0,px:e.clientX,py:e.clientY,gapX:x-e.clientX,gapY:y-e.clientY,x,y,toX:x,toY:y,angle:around(b.at[0]*width,b.at[1]*height),turned:0,from:hour,loop:loop(b.moon)};
  pull.moon=!!b.moon;pull.to=[0,0,1.12];
 };
 orb.onpointermove=e=>{
  const h=pull.held;if(!h)return;
  h.far+=Math.hypot(e.clientX-h.px,e.clientY-h.py);h.px=e.clientX;h.py=e.clientY;
  if(h.far>=5){h.toX=h.px+h.gapX;h.toY=h.py+h.gapY}
 };
 const drop=e=>{
  const h=pull.held;if(!h)return;
  pull.held=null;pull.to=[0,0,1];sky.carried=false;document.documentElement.classList.remove('orbiting');
  if(e.type==='pointercancel'||h.far>=5)return;
  if(!sky.live)present();else if(!reduced.matches){hour=0;sky.glide(0,24,11000,soften)}
 };
 orb.onpointerup=orb.onpointercancel=drop;
}
// The hand's part of the motion. It runs before the hour is painted.
function followHand(dt){
 const h=pull.held;if(!h||h.far<5)return;
 if(!inView()){pull.held=null;sky.carried=false;pull.to=[0,0,1];document.documentElement.classList.remove('orbiting');return}
 // A little weight, but never behind the hand.
 const k=reduced.matches?1:1-Math.exp(-dt*30),x=lerp(h.x,h.toX,k),y=lerp(h.y,h.toY,k);
 pull.vx=lerp(pull.vx,(x-h.x)/dt,.4);pull.vy=lerp(pull.vy,(y-h.y)/dt,.4);h.x=x;h.y=y;
 // Close to the middle the direction means little, so the hour waits until the hand has passed.
 const [a,b]=pivot();if(Math.hypot(x-a,y-b)<Math.min(width,height)*.07)return;
 const now=around(x,y);h.turned+=nearer(now-h.angle);h.angle=now;
 hour=h.from+hoursAt(h.loop,h.turned);
}
let bent='';
function reachOrb(dt){
 if(!orb)return;
 const b=body(),h=pull.held;
 if(!h&&b&&pull.moon!==!!b.moon&&Math.abs(pull.x)+Math.abs(pull.y)<2){pull.moon=!!b.moon;pull.x=pull.y=pull.vx=pull.vy=0}
 const real=pull.moon?sky.moon:sky.sun;
 if(h){if(h.far>=5&&real){pull.x=h.x-real[0]*width;pull.y=h.y-real[1]*height}}
 else if(reduced.matches){pull.x=pull.y=0}
 else for(let n=0;n<4;n++){ // back to its path on a soft spring, with the speed the hand gave it
  const d=dt/4;pull.vx+=((pull.to[0]-pull.x)*95-pull.vx*15)*d;pull.vy+=((pull.to[1]-pull.y)*95-pull.vy*15)*d;pull.x+=pull.vx*d;pull.y+=pull.vy*d;
 }
 pull.grown=reduced.matches?1:lerp(pull.grown,pull.to[2],1-Math.exp(-dt*9));
 const now=[b?b.at.map(v=>v.toFixed(4)):'',b?.r,pull.moon,!!h,pull.x.toFixed(1),pull.y.toFixed(1),pull.grown.toFixed(3)].join();
 if(now===bent)return;bent=now;
 const free=h||Math.abs(pull.x)+Math.abs(pull.y)>20;
 [$('.sun'),$('.moon')].forEach((el,i)=>{
  if(!el)return;const mine=!!i===pull.moon;
  el.style.setProperty('--lean-x',(mine?pull.x:0).toFixed(1)+'px');el.style.setProperty('--lean-y',(mine?pull.y:0).toFixed(1)+'px');el.style.setProperty('--swell',mine?pull.grown.toFixed(3):1);
 });
 // The glow round the sun goes along when the sun is carried off.
 const s=$('.sky')?.style;s?.setProperty('--free-x',(free&&!pull.moon?pull.x:0).toFixed(1)+'px');s?.setProperty('--free-y',(free&&!pull.moon?pull.y:0).toFixed(1)+'px');
 orb.style.display=b||h?'block':'none';if(!b||h)return;
 const r=Math.max(30,b.r*1.1),floor=height*(progress>5?1:width/height<=.9?.91:.89),cut=Math.max(0,b.at[1]*height+r-floor);
 Object.assign(orb.style,{left:b.at[0]*width+'px',top:b.at[1]*height+'px',width:r*2+'px',height:r*2+'px',clipPath:cut?'inset(0 0 '+cut+'px)':''});
}
function sunlight(t){
 if(!sky)return;
 const dt=Math.min(.05,sunlight.last?(t-sunlight.last)/1000:.016);sunlight.last=t;
 if(coast){hour+=coast*dt;coast*=Math.exp(-dt*3.2);if(Math.abs(coast)<.02)coast=0}
 followHand(dt);
 if(!sky.moving&&Math.abs(hour-sky.shift)>.0005)sky.turn(reduced.matches||Math.abs(hour-sky.shift)<.004?hour:lerp(sky.shift,hour,1-Math.exp(-dt*12)));
 const gliding=sky.moving;sky.step(t);if(gliding)hour=sky.shift;
 if(rest!==null&&!drag&&!vx&&t-turned>1800&&!sky.moving){const s=sky.shift;sky.glide(s,rest,1200+Math.min(1800,Math.abs(s-rest)*160),soften);rest=null}
 reachOrb(dt);
 const minute=Math.floor(sky.now/6e4);
 if(minute!==lastMinute){lastMinute=minute;clock();dial?.classList.toggle('away',Math.abs(sky.shift)>.02&&!sky.moving)}
 window.stars?.(progress>5?180:0,(motion.day??1)>.02&&!dive?.deep);
}
// On a phone the sculpture stands under the text. On a short one it gets smaller instead of covering a line or a button.
let wound_=0,fresh=true; // fresh: the page has not been past the ring since it was last at the top
let seats=[],line={y:.4,size:1},written=0; // where hello stands on About, and how much of it is there
function seat(above,below){
 const at=el=>{let y=0;for(;el&&el!==stage;el=el.offsetParent)y+=el.offsetTop;return y},a=$(above),b=below&&$(below);
 return a?[at(a)+a.offsetHeight+height*.014,b?at(b)+b.offsetHeight*.2:height*.985]:[0,height];
}
function seated(size,y,[top,bottom]){
 size=Math.min(size,(bottom-top)/.91);
 return [size,Math.max(top+size*.455,Math.min(bottom-size*.455,y*height))/height];
}
function measure(){
 // Largest box with this recording's proportions, leaving room for the tube around it.
 const mobile=width/height<=.9,ratio=demos[Math.max(0,index)][5],tube=mobile?Math.max(11,width*.031):Math.max(13,Math.min(30,width*.0145));
 const W=viewer.offsetWidth-tube*4.2,H=Math.min(viewer.offsetHeight-tube*4,height*.575),w=Math.min(W,H*ratio),h=w/ratio;
 let x=0,y=0;for(let el=viewer;el&&el!==stage;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop}
 const cx=viewer.offsetWidth/2,cy=viewer.offsetHeight/2;
 stage.style.setProperty('--x',x+cx+'px');stage.style.setProperty('--y',y+cy+'px');
 seats=[seat('.role','.dial'),seat('.origin')];
 // On About the tube writes across the window, between the menu and the text at the bottom. The word is 14.1 by 5.4 of its own measures.
 const low=about.offsetTop,high=$('header').offsetHeight,room=low-high;
 line={size:Math.min((mobile?.94:.91)*width/14.1,room*.93/5.4)*7.84,y:(high+room*.5)/height};
 place={w,h,tube,cx,cy,x:x+cx,y:y+cy,round:tube*1.25,canvas:Math.max(W,H)*1.06+tube*5,form:Math.min(W,(mobile?viewer.offsetHeight:height*.68))};
 Object.assign(screenBox.style,{width:w+'px',height:h+'px',marginLeft:-w/2+'px',marginTop:-h/2+'px'});
}
function tick(t){
 requestAnimationFrame(tick);
 const dt=Math.min(.05,(t-before)/1000||.016),was=progress;before=t;
 let at=null;const over=travel?.cut||[0,0];
 if(travel){
  const u=Math.max(0,t-travel.start)/1000,{to,w,d,v}=travel;
  at=unfold(fold(to,travel.cut)+(d+(v+w*d)*u)*Math.exp(-w*u),travel.cut);
  if(u>.25&&Math.abs(at-to)*height<.4){at=to;travel=null}
  scrollTo(0,at*height);
 }
 const still=reduced.matches,mobile=width/height<=.9;
 const target=Math.min(LAST,scrollY/height); // there is a little more to scroll while a phone shows its toolbar
 progress=at!==null&&!still?at:still||Math.abs(target-progress)<.001?target:lerp(progress,target,1-Math.exp(-dt*(hand?.on?36:16)));
 speed=lerp(speed,(fold(progress,over)-fold(was,over))/dt,.5);
 if(ours!==(!still&&progress>.5)&&!hand)takeOver(!ours);
 const p=still?Math.round(progress):progress;
 if(touch&&!finger){
  const roam=p<1?1-p:0;
  lamp[0]=Math.sin(p*6.28319)*.8*(1-roam)+Math.sin(t*.0007)*.65*roam;lamp[1]=.45+Math.cos(t*.0009)*.4*roam;held=.75;
 }
 const glow=motion.light,moved=!still&&Math.abs(lamp[0]-glow[0])+Math.abs(lamp[1]-glow[1])>.004;
 if(moved)motion.light=glow.map((v,i)=>lerp(v,lamp[i],1-Math.exp(-dt*7)));
 shine=still?0:Math.abs(held-shine)<.004?held:lerp(shine,held,1-Math.exp(-dt*4));
 // The shadow falls away from the light.
 sunlight(t);
 if((moved||sunny!==sky?.rev)&&p<.6){
  // It also leans away from the sun: long and pale when the sun is low, and at night it is the tube's own light on the floor.
  const [side]=sky?.light||[0],low=sky?.low||0,n=sky?.night||0;
  ground.style.transform='translateX('+(-motion.light[0]*7-side*low*(1-n)*34).toFixed(2)+'%) scaleX('+(1+Math.abs(motion.light[0])*.08+low*(1-n)*.55+n*.35).toFixed(3)+')';
 }
 if(sunny!==sky?.rev){sunny=sky?.rev;dirty=true}
 if(previous!==p||dirty||moved&&p>.5&&p<1.6){layout(p,mobile);motion.rev++;previous=p;dirty=false}
 // The light moves on one rib at a time and dims softly when the recording starts again.
 const now=player.duration?Math.floor(player.currentTime/player.duration*320)/320:0;
 if(now<motion.played)lit=t;
 motion.played=now;
 if(p>LAST-.55&&!dive)drawMouth(dt,still);
 if(NOW&&p>7.6)window.today?.(p>7.9?1:0,t);
 if(p>AIR-1.7)window.sight?.step(p,t,dt);
 window.air?.(t,p);
 paintEdges(dt,still);
 if(still&&lastProgress===p&&movedOnce&&lastForm===form&&!drag)return;
 movedOnce=true;lastForm=form;lastProgress=p;
 const o=ease(p/.93),fly=ease((p-1.1)/.55),land=ease((p-1.56)/.4),end=ease((p-8.15)/.78);
 const m=still?1:swift((t-changed)/1300),s=still?0:t*.00014;
 if(!drag){dx+=vx;if(vx)turnDay(vx);vx*=.937;if(Math.abs(vx)<.0004)vx=0;if(p>.12){dx*=.88;dy*=.88}}
 const [first,high]=mobile?seated(Math.min(.94*width,.435*height),.65,seats[0]):[Math.min(.51*width,.727*height),.465];
 let x=lerp(mobile?.53:.719,.5,o),y=lerp(high,.535,o),size=lerp(first,Math.min(.875*height,.98*width),o);
 let a=kind(from),b=kind(form),mix=m;
 if(p>.02){a=kind(form);b=4;mix=o}
 const between=v=>v>.03&&v<.97;let moving=between(o)||between(fly);
 let gone=false,roll=0,rolled=0,rot=(1-o)*(-.42+Math.sin(s)*.4)+o*2.1+fly*1.5;
 let tilt=1-o,lie=0,about_=0,free=0;
 if(p<=1.55)fresh=true;
 if(p>1.55){
  // The sculpture becomes the frame around each recording, then folds back into a form on the About page.
  const k=still?1:1-Math.exp(-dt*13),by=(v,to)=>Math.abs(to-v)<.0008?to:lerp(v,to,k);
  let turn=(aim.turn-motion.turn)%6.28319;if(Math.abs(turn)>Math.PI)turn-=6.28319*Math.sign(turn);
  // The frame closes round the picture with a small shiver.
  if(motion.shut>.3)away=true;else if(away&&motion.shut<.05&&aim.shut===0){away=false;pluck(1.5708,20)}
  settled=motion.shut===aim.shut&&Math.abs(turn)<.001;
  motion.turn=settled?aim.turn:motion.turn+turn*k;
  motion.shut=by(motion.shut,aim.shut);motion.box=motion.box.map((v,i)=>by(v,aim.box[i]));
  // The picture waits until the frame is back around it.
  const picture=Math.max(aim.picture,ease(motion.shut/.17));
  screenBox.style.opacity=1-picture;screenBox.style.transform='scale('+(1-.1*picture)+')';
  if(motion.shut<.06||p<1.62||fresh)motion.next=aim.next;
  fresh=false;
  a=5;b=motion.next;mix=motion.shut;
  // On Now the tube is a ring that faces the visitor. On About it is a small one where the word begins. Around the photos it changes from
  // one to the other unseen, out beyond the edges of the window, so it closes in on that place in one move.
  // On a jump it sets off for that place as soon as the last project lets go of it. A jump that ends on Now stays with Now's ring.
  parting=lerp(parting,passing?Math.min(LAST-.9,Math.max(8.25,lowest+.08)):LAST-.9,wound_>.001&&wound_<.999?1-Math.exp(-dt*5):1);
  const wound=wound_=NOW?aim.sight||motion.sight?ease((p-AIR)/.12):ease((p-parting)/(LAST-.36-parting)):1,open=1-wound;
  if(NOW&&end===1)motion.next=4;
  b=motion.next;// Then the ring runs out into a line that writes hello, at the pace of a hand. Going back, it follows the page.
  const room=NOW&&p>9&&motion.shut>.995&&!motion.sight&&!dive||p>LAST-.3&&!!dive?clamp((p-LAST+.34)/.3):0;
  if(!dive)written=still?+(room>0):Math.min(room,written+dt/3);
  if(NOW&&p>9&&motion.shut>.995){a=b=written?6:4;mix=written}
  // On Aerial the ring opens on a photo and grows past the edges of the window. On the way to About it comes back in.
  motion.sight=still||Math.abs(aim.sight-motion.sight)<(aim.sight?.0008:.02)?aim.sight:lerp(motion.sight,aim.sight,1-Math.exp(-dt*18));
  moving=motion.shut>.05&&end<.03||between(end)||end>.5&&(between(wound)||between(written))&&!motion.sight||between(motion.sight)||motion.sight&&window.sight.moving;
  tilt=0;about_=end*wound;free=ease(written*1.5);rot=free*(mobile?.13:.035);lie=end*open;
  const [cx,cy,small]=motion.word?.coil||[0,0,1],unit=line.size/7.84,mid=written?.5:.5+cx*unit/width,high=written?line.y:line.y-cy*unit/height,coil=written?line.size:line.size*small;
  if(!written)rot=wound*(motion.word?.aim||0)-(motion.sight?0:Math.sin(wound*Math.PI/2+Math.PI/2)*wound*3); // it rolls there like a wheel
  let rest=lerp(Math.min(.52*width,.93*height),coil,wound),level=lerp(.53,high,wound);
  if(mobile){
   const ring=seated(Math.min(1.02*width,.5*height),.735,seats[1]);
   rest=lerp(ring[0],coil,wound);level=lerp(ring[1],high,wound);
  }
  x=lerp(place.x/width,lerp(mobile?.5:.722,mid,wound),end);y=lerp(place.y/height,level,end);
  size=lerp(place.canvas,rest,end);
  motion.fit=lerp(place.form/place.canvas,1,end);motion.grown=0;motion.fine=Math.max(1-ease(motion.shut*1.6),about_);motion.framed=(1-ease(motion.shut*2.5))*(still?1:swift((t-lit)/900));
  motion.wide=about_>0;motion.thin=+(written>0);
  if(motion.sight){
   const k=motion.sight,pass=window.sight.ring(k,x*width,y*height,size,p>AIR);
   x=pass.x/width;y=pass.y/height;size=pass.size;rot+=pass.turn;lie*=1-ease(k*4);motion.fit=1;motion.wide=!dive;gone=pass.gone;
   // Round a photo the tube takes the form of the frames in the projects.
   if(pass.box){motion.box=pass.box;motion.fine=1;a=5;b=4;mix=roll=pass.wound;rot=roll*2.6;rolled=pass.roll}
  }
 }else{size*=1+fly*3.5;motion.sight=0;motion.wide=false;motion.thin=0;Object.assign(motion,{framed:0,fine:0,fit:1})}
 const loose=p>1.55?ease(motion.shut):0,spin=p>1.55&&!motion.sight&&(p<9||!motion.pair)?motion.turn:0;
 art.classList.toggle('framing',p>1.55&&end<.5||motion.sight>.02);
 art.classList.toggle('ringed',p>.5&&p<=1.55);art.classList.toggle('writing',p>LAST-.6);
 art.style.opacity=gone?0:p<=1.55?1-ease((p-1.34)/.2):land;
 art.style.left=x*width+'px';art.style.top=y*height+'px';
 art.style.width=Math.min(width,height)+'px';
 art.style.transform='scale('+size/Math.min(width,height)+')';
 motion.flow=still?0:p*226.195+rolled;
 Object.assign(motion,{size,a,b,mix,pulse:p>1.55?0:Math.sin(mix*Math.PI),rx:.9*roll+.42*loose*(1-end)+tilt*(.29+.33*Math.sin(s)+dy)+lie*(.012*Math.sin(s*1.7)-motion.light[1]*.035)+free*(.05*Math.sin(s*1.3)-motion.light[1]*.13),ry:.7*roll+spin+tilt*(.26+.44*Math.sin(s*.86)+dx)+lie*(.012*Math.sin(s*1.3)+motion.light[0]*.04)+free*(.1*Math.sin(s*.9)+motion.light[0]*.17),rz:rot,level:motion.sight&&p>AIR?1:lie+about_,show:(p<1.54||p>1.56)&&!gone,demo:p>1.55&&end===0,spot:[((motion.light[0]+1)/2-x)*width*7.84/size,(y-(1-motion.light[1])/2)*height*7.84/size,shine],dip:touch&&!finger&&tilt+about_<.5?0:shine*(lie>.5?.5:1),moving:!still&&!!(moving||dive),at:[x*width,y*height],busy:!!drag||motion.sight&&window.sight.busy||motion.soft?.on||!settled||moved&&!touch||Math.abs(target-progress)>.01});
 if(reading){reading.style.left=x*width+'px';reading.style.top=y*height+'px';reading.style.setProperty('--ring',size+'px');art.classList.toggle('charted',lie>.5)}
 if(dive)warp(dt,x,y,mobile);else if(!still)window.enter?.(p,mobile,dt);
 window.sight?.draw(p,t);
}
function resize(){
 const at=Math.round(progress*1000)/1000,tall=height;
 width=innerWidth;height=stage.offsetHeight;if(tall!==height)scrollTo(0,at*height);
 measure();dirty=true;movedOnce=false}
addEventListener('resize',resize);
// Fonts and the live numbers arrive later and move the text.
if(window.ResizeObserver){const watch=new ResizeObserver(()=>{measure();dirty=true;movedOnce=false});[$('.name'),NOW,about].forEach(el=>el&&watch.observe(el))}
reduced.onchange=()=>{dirty=true;paused=reduced.matches;if(paused)player.pause()};
// The visit begins with the last three hours going by, so the light is already moving when the page appears.
if(sky&&!reduced.matches)progress<.1?sky.glide(-3,0,2900,swift):sky.turn(0);
select(0);measure();tick(performance.now());
addEventListener('load',()=>{
 setTimeout(()=>stage.classList.remove('opening'),2600);
 setTimeout(()=>window.requestIdleCallback?requestIdleCallback(wake,{timeout:1500}):wake(),2200);
});
