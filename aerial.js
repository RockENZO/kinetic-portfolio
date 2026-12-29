(()=>{
// Aerial: photographs from the air, held by the sculpture. The ring from Now closes round a photo, takes its proportions and a
// colour out of it, and stretches into the next one. The list and the pictures are brought over from Pinterest by tools/aerial.py.
if(typeof LINK==='undefined'||LINK!==2||!AERIAL)return;
const arrow=d=>`<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`,look=document.createElement('style');
look.textContent=`
.glass .screen{cursor:zoom-in;opacity:0;touch-action:pan-y}
.layer{position:absolute;inset:0;background-position:center;background-size:cover;transition:opacity .75s var(--glide)}
.layer img{transition:opacity .5s var(--glide),scale 1.5s var(--rise);border-radius:0}
.layer.fresh{opacity:0}.layer.fresh img{scale:1.07}.layer img.waiting{opacity:0}
.browse{display:flex;align-items:center;justify-content:space-between}
.browse div{display:flex;align-items:center;gap:1em}
.browse button{width:40px;height:40px}.browse #older{margin-left:-11px}.browse #whole{margin-right:-10px}
.browse .arrow{display:block;margin:auto;width:.95em;height:.95em;stroke-width:1.5;font-size:22px}
.browse,.words>p{font:600 clamp(11px,.94vw,19px) 'Courier New',monospace;letter-spacing:.035em}
.words>p{margin-bottom:1.4svh}.words>p:empty{display:none}
.browse .arrow{font-size:19px}
.browse span{min-width:7ch;text-align:center;font-variant-numeric:tabular-nums}
#whole svg{width:20px;height:20px;display:block;margin:auto;fill:none;stroke:currentColor;stroke-width:2}
.sheet{display:grid;grid-template-columns:repeat(var(--cols,8),1fr);gap:clamp(4px,.42vw,9px);margin-top:1svh}
.sheet button{position:relative;aspect-ratio:1;border-radius:clamp(4px,.45vw,9px);opacity:.68;outline:2px solid transparent;outline-offset:0;transition:opacity .6s var(--glide),outline-color .5s var(--glide),outline-offset .6s var(--glide),scale .45s var(--glide)}
.sheet button::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #8884}
.sheet button[aria-current=true]{opacity:1;outline-color:var(--hot);outline-offset:2px}
@media(hover:hover){.sheet button:hover{opacity:1;scale:1.12;z-index:1}}
.aerial .links a:first-child{background:none;color:inherit;padding:0;border-radius:0}
.aerial .links a:hover{color:var(--hot);opacity:1}
dialog.full{width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;border-radius:0;padding:0;background:#10100f;cursor:zoom-out;overflow:hidden;touch-action:none}
dialog.full img{object-fit:contain;border-radius:0}
@media(max-aspect-ratio:9/10){
.glass{order:1}.words>:is(p,.browse,.sheet,.links){order:2}
.words>p{margin:0 0 .4svh}
.sheet{margin-top:.6svh;gap:5px}
.aerial .links{margin-top:1.4svh}
}
@media(max-height:620px) and (min-aspect-ratio:9/10){.aerial .links{margin-top:1.4svh}.browse button{height:28px}}
`;document.head.append(look);
const words=$('.words'),glass=$('.glass');
words.insertAdjacentHTML('beforeend',`<p></p><div class="browse"><div><button id="older" aria-label="Previous photo">${arrow('M13.5 8h-11M7 3.5L2.5 8 7 12.5')}</button><span aria-live="off"></span><button id="newer" aria-label="Next photo">${arrow('M2.5 8h11M9 3.5L13.5 8 9 12.5')}</button></div><button id="whole" aria-label="Fill the window"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></div><div class="sheet"></div><div class="links"><a href="https://www.pinterest.com/RockENZO88/" target="_blank" rel="noopener">Pinterest ${arrow('M3.5 12.5l9-9M5 3.5h7.5V11')}</a></div>`);
glass.innerHTML='<div class="screen"></div>';
const screen=glass.firstChild,sheet=$('.sheet'),text=words.querySelector('p'),count=words.querySelector('.browse span'),browse=$('.browse');
views=[...words.children];browse.style.visibility='hidden';
const full=document.createElement('dialog');full.className='full';full.setAttribute('aria-label','Photo');full.innerHTML='<img alt="">';document.body.append(full);
const sight=window.sight={ready:false,pair:null,place:{x:0,y:0,canvas:1},box:[1,1,.5,.1],played:0,touring:0,busy:false,step};
let photos=[],at=-1,want=-1,asked=0,cur=null,room=null,key='',since=0;
const file=(p,size='')=>media(`media/aerial/${size}${p.id}.webp`),name=(p,i)=>p.text||`Aerial photo ${i+1} of ${photos.length}`;
const px=p=>{const k=1920/Math.max(p.w,p.h);return [Math.round(Math.min(1920,p.w*Math.min(1,k))),Math.round(960/Math.max(p.w,p.h)*p.w)]};
function picture(p,sizes){
 const img=new Image();
 if(packed)img.src=file(p,'small/');
 else{const [big,small]=px(p);img.sizes=sizes;img.srcset=`${file(p)} ${big}w, ${file(p,'small/')} ${small}w`;img.src=file(p,'small/')}
 return img;
}
function load(){
 if(photos.length||Date.now()-asked<8000)return;
 asked=Date.now();
 (packed?Promise.resolve(assets['media/aerial/list.json']):fetch('media/aerial/list.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status))).then(list=>{
  if(!list.length)return;
  photos=list;
  sheet.style.setProperty('--cols',list.length<=16?8:list.length<=30?10:12);
  sheet.replaceChildren(...list.map((p,i)=>{
   const b=document.createElement('button'),img=new Image();img.src=file(p,'mini/');img.alt='';b.append(img);b.setAttribute('aria-label',name(p,i));b.onclick=()=>{own=true;turnTo(i)};return b;
  }));
  browse.style.visibility='';measureRoom();turnTo(0,true);
 }).catch(()=>{});
}
// The largest frame with the photo's proportions that the room beside the text allows.
function measureRoom(){
 const mobile=width/height<=.9,tube=mobile?Math.max(10,width*.028):Math.max(13,Math.min(30,width*.0145));
 let x=0,y=0;for(let el=glass;el&&el!==stage;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop}
 const W=glass.offsetWidth-tube*4.2,H=glass.offsetHeight-tube*(mobile?5.4:4.4)-(mobile?0:height*.05);
 room={W,H,tube,round:tube*1.25,gap:tube*.94};key=[width,height,glass.offsetHeight].join();
 sight.place={x:x+glass.offsetWidth/2,y:y+glass.offsetHeight/2,canvas:Math.max(W,H)*1.06+tube*5};
}
function goal(){const p=photos[at],w=Math.min(room.W,room.H*p.w/p.h);return [w,w*p.h/p.w]}
const paler=hex=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(hex.slice(i,i+2),16),255,.25)).toString(16).padStart(2,'0')).join('');
function turnTo(i,first){
 i=(i+photos.length)%photos.length;if(i===want)return;
 want=i;const p=photos[i],[w,h]=[Math.min(room.W,room.H*p.w/p.h),0],img=picture(p,Math.ceil(w)+'px');
 img.alt=name(p,i);img.draggable=false;
 let here=false;const done=img.decode().then(()=>{here=true},()=>{});
 // The frame waits a moment for the picture. If that takes longer it goes ahead, and the small copy holds the place.
 Promise.race([done,new Promise(r=>setTimeout(r,first?0:350))]).then(()=>{
  if(want!==i)return;
  const old=[...screen.children],layer=document.createElement('div');
  layer.className='layer'+(first||reduced.matches?'':' fresh');layer.style.backgroundImage=`url("${file(p,'mini/')}")`;
  if(!here){img.classList.add('waiting');done.then(()=>img.classList.remove('waiting'))}
  layer.append(img);screen.append(layer);layer.offsetWidth;layer.classList.remove('fresh');
  setTimeout(()=>old.forEach(el=>el.remove()),reduced.matches?0:800);
  at=i;since=performance.now();sight.played=turn=0;
  sight.pair=[paler(p.tube),p.tube];sight.ready=true;dirty=true;movedOnce=false;
  count.textContent=num(i)+' / '+num(photos.length-1);text.textContent=p.text||'';
  [...sheet.children].forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
  if(first||reduced.matches)cur=null;else pluck(1.5708,22);
  if(full.open)enlarge();
  // The next one is ready before it is asked for.
  if(!first)ahead();
 });
}
let fetched=-1;
function ahead(){
 const i=(at+1)%photos.length;if(fetched===i||navigator.connection?.saveData)return;
 fetched=i;const p=photos[i];picture(p,Math.ceil(Math.min(room.W,room.H*p.w/p.h))+'px');
}
// Left alone, the photos follow one another, and the light round the frame shows how long this one stays, as it does for the
// recordings. It waits while a mouse rests on the photo. A photo chosen by hand stays until the visitor leaves the page.
const STAY=7000;let own=false,over=false,turn=0;
glass.onpointerenter=e=>over=e.pointerType==='mouse';glass.onpointerleave=()=>over=false;
const by=d=>{if(photos.length){own=true;turnTo(want+d)}};
$('#older').onclick=()=>by(-1);$('#newer').onclick=()=>by(1);
function enlarge(){
 const p=photos[at],img=picture(p,`min(100vw, ${Math.round(100*p.w/p.h)}vh)`);img.alt=name(p,at);
 full.replaceChildren(img);if(!full.open)full.showModal();
}
$('#whole').onclick=()=>{own=true;enlarge()};
// A swipe across the photo turns to the next one, a press fills the window with it.
function swipe(el,tap){
 let from=null;
 el.addEventListener('pointerdown',e=>{if(!e.button)from=[e.clientX,e.clientY]});
 el.addEventListener('pointercancel',()=>from=null);
 el.addEventListener('pointerup',e=>{
  if(!from)return;
  const x=e.clientX-from[0],y=e.clientY-from[1];from=null;
  if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.3)by(x<0?1:-1);else if(Math.hypot(x,y)<8)tap();
 });
}
swipe(screen,()=>{if(at>=0){own=true;enlarge()}});swipe(full,()=>full.close());
for(const type of ['wheel','touchmove'])full.addEventListener(type,e=>{if(e.cancelable&&!(e.touches?.length>1)&&!e.ctrlKey)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{
 if(Math.abs(progress-AIR)>.3||dive||e.target.matches?.('input')||$('dialog').open)return;
 if(e.key==='ArrowRight')by(1);if(e.key==='ArrowLeft')by(-1);
});
// Called with every frame while this page is in reach.
function step(p,t,dt){
 load();
 if(at<0)return;
 const near=Math.abs(p-AIR),still=reduced.matches;
 if([width,height,glass.offsetHeight].join()!==key){measureRoom();cur=null;movedOnce=false}
 if(near<.6)ahead();else{own=false;turn=0}
 const hold=own||still||photos.length<2||!!navigator.connection?.saveData;
 if(!hold&&!over&&near<.02&&!dive&&!document.hidden&&!full.open)turn+=Math.min(100,dt*1000)/STAY;
 if(turn>=1){turn=.9999;turnTo(at+1)}
 sight.played=hold?0:Math.floor(turn*320)/320;
 sight.touring=still?0:lerp(sight.touring,hold?0:swift((t-since)/900),1-Math.exp(-dt*7));
 // The frame is a spring too: it stretches to the next photo, a touch too far, and settles.
 const [w,h]=goal();
 if(!cur||still)cur=[w,h,0,0];
 else for(let n=0;n<4;n++){const d=dt/4;for(const k of [0,1]){cur[k+2]+=(([w,h][k]-cur[k])*92-cur[k+2]*15.5)*d;cur[k]+=cur[k+2]*d}}
 sight.busy=Math.abs(cur[0]-w)+Math.abs(cur[1]-h)+Math.abs(cur[2])*.02+Math.abs(cur[3])*.02>.2;
 if(!sight.busy)cur=[w,h,0,0];
 const {tube,gap,round}=room,unit=7.84/sight.place.canvas;
 sight.box=[(cur[0]/2+gap)*unit,(cur[1]/2+gap)*unit,(round+gap)*unit,tube*unit];
 const hidden=Math.max(ease((near-.08)/.17),ease((1-motion.sight)/.17));
 const s=[cur[0].toFixed(1),cur[1].toFixed(1),hidden.toFixed(3)].join();
 if(s===painted)return;painted=s;
 Object.assign(screen.style,{width:cur[0]+'px',height:cur[1]+'px',marginLeft:-cur[0]/2+'px',marginTop:-cur[1]/2+'px',borderRadius:round+'px',opacity:1-hidden,scale:1-.08*hidden});
}
let painted='';
dirty=true;
})();
