(()=>{
// Now: live numbers in the sculpture's own hand. The tube lies open as a ring of 160 ribs, and each rib is one day of tokens, one
// day on GitHub or one hour of Adelaide's weather. Everything is fetched in the visitor's browser from public addresses without
// a key, and only when the visitor comes near this page.
if(typeof LINK==='undefined'||LINK!==3||!NOW)return;
// The page itself carries only the title. The rest, looks included, arrives here, after the first screen.
const ARROW='<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 12.5l9-9M5 3.5h7.5V11"/></svg>',look=document.createElement('style');
look.textContent=`
.now a,.now button{pointer-events:auto}
.feeds{border-bottom:1px solid color-mix(in srgb,currentColor 24%,transparent)}
.feeds :is(button,.credit){position:relative;display:grid;grid-template-columns:6.3em 1fr auto;align-items:center;column-gap:1.1vw;width:100%;padding:1.75svh 0;border-top:1px solid color-mix(in srgb,currentColor 24%,transparent);text-align:left;font-size:clamp(13px,1.08vw,22px);letter-spacing:-.02em;transition:opacity .5s var(--glide),color .35s var(--glide)}
.feeds button:active{scale:none}
.feeds button::before{content:"";position:absolute;left:0;top:-1px;width:100%;height:2px;background:var(--hot);transform:scaleX(0);transform-origin:right;transition:transform .7s var(--glide)}
.feeds button[aria-pressed=true]:not(.missing)::before{transform:scaleX(var(--turn,1));transform-origin:left;transition:none}
.feeds b{grid-row:span 2;font:400 clamp(26px,min(2.9vw,5svh),62px)/1 Anton,Impact,sans-serif;letter-spacing:-.01em}
.feeds em,.feeds span{font-style:normal;grid-column:2;line-height:1.35}
.feeds em{font-weight:600;align-self:end;white-space:nowrap}.feeds span{opacity:.62;align-self:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.feeds span:empty{display:none}
/* Open-Meteo asks for a link beside its numbers. It reads on from the wind, as part of the row. */
.feeds>div{display:grid}.feeds>div>*{grid-area:1/1}.feeds .credit{pointer-events:none;border-color:transparent}
.credit :is(b,em,s){visibility:hidden}.credit s{text-decoration:none}.credit u{text-decoration:none;pointer-events:auto;cursor:pointer}
.credit:is(:hover,:focus-visible) u{text-decoration:underline;text-underline-offset:.2em}.leaping .credit,.missing+.credit{visibility:hidden}
.feeds svg{grid-area:1/3/3/4;width:clamp(96px,9.6vw,200px);color:var(--hot)}
.feeds .on{fill:currentColor;transition:fill .7s var(--glide),opacity .7s var(--glide)}.feeds [aria-pressed=false] .on{fill:var(--ink);opacity:.5}.feeds .off{fill:var(--ink);opacity:.16}
.feeds .missing{cursor:default}.feeds .missing b,.feeds .missing em{opacity:.5}.feeds .missing svg{opacity:0}
.leaping .feeds,.leaping .feeds button{border-color:transparent}.leaping .feeds button::before{transform:scaleX(0)!important}
.origin{display:flex;gap:1.6em;margin-top:2.4svh;font:600 clamp(11px,.84vw,17px) 'Courier New',monospace;letter-spacing:.02em}
.reading strong{font:400 calc(var(--ring)*.155)/1.06 Anton,Impact,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.reading em{font:600 clamp(12px,1.1vw,22px) Arial,Helvetica,sans-serif;letter-spacing:-.03em}
.reading.empty>:not(canvas){opacity:0}
.reading small,.reading strong,.reading em{transition:opacity .6s var(--glide)}
#rib{position:absolute;opacity:0;width:60%;bottom:0}
.reading:has(#rib:focus-visible) strong{outline:2px solid var(--hot);outline-offset:6px;border-radius:8px}
.wheel{display:none;opacity:1;max-width:none;position:absolute;left:50%;top:50%;translate:-50% -50%;width:var(--ring);height:var(--ring)}
.still.charted{visibility:hidden}.still.charted~.reading .wheel{display:block}
@media(max-aspect-ratio:9/10){
.feeds :is(button,.credit){grid-template-columns:5em 1fr auto;padding:.95svh 0;column-gap:3vw;font-size:clamp(11px,1.62svh,17px)}
.feeds b{font-size:clamp(20px,3.5svh,40px)}
.feeds svg{width:21vw}
.origin{margin-top:1.2svh;font-size:10px}
}
@media(max-height:620px) and (min-aspect-ratio:9/10){
.feeds :is(button,.credit){padding:1svh 0;font-size:11px}
.origin{margin-top:1.2svh}
}
@media(max-width:820px) and (min-aspect-ratio:9/10){
.feeds :is(button,.credit){grid-template-columns:5.4em 1fr auto}
.feeds svg{width:9vw}
}
`;document.head.append(look);
NOW.insertAdjacentHTML('beforeend',`<div class="feeds">${[['tokens','AI tokens'],['github','GitHub'],['weather','Weather']].map(([key,name])=>`<button data-feed="${key}" data-name="${name}" aria-pressed="false" disabled><b>–</b><em>${name}</em><span></span><svg viewBox="0 0 120 20" aria-hidden="true"><path class="off" d=""/><path class="on" d=""/></svg></button>`).map((row,i)=>i<2?row:`<div>${row}<a class="credit" href="https://open-meteo.com/" target="_blank" rel="noopener"><b>–</b><em>-</em><span><s></s><u>Open-Meteo</u></span></a></div>`).join('')}</div><div class="origin"><a href="https://tokens.ci/u/RockENZO" target="_blank" rel="noopener">tokens.ci ${ARROW}</a><a href="https://github.com/RockENZO" target="_blank" rel="noopener">GitHub ${ARROW}</a></div>`);
$('.reading').innerHTML='<canvas class="wheel" aria-hidden="true"></canvas><small></small><strong></strong><em></em><input type="range" id="rib" min="0" max="159" value="159" aria-label="Day on the ring">';
rows.push(...all('.feeds>*,.origin'));
const N=160,ZONE='Australia/Adelaide',USER='RockENZO',DAY=864e5;
const reading=$('.reading'),slider=$('#rib'),[when,amount,what]=['small','strong','em'].map(s=>reading.querySelector(s));
const get=url=>fetch(url).then(r=>r.ok?r.json():Promise.reject(new Error(r.status)));
const day=new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'short',timeZone:'UTC'}),month=new Intl.DateTimeFormat('en-AU',{month:'long',timeZone:'UTC'});
const hourOf=new Intl.DateTimeFormat('en-AU',{weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:ZONE});
const sum=list=>list.reduce((a,b)=>a+b,0);
function short(v){for(const [size,mark] of [[1e9,'B'],[1e6,'M'],[1e3,'K']])if(v>=size)return (v/size).toFixed(v/size<100?1:0)+mark;return String(Math.round(v))}
const whole=v=>Math.round(v).toLocaleString('en-AU'),degrees=v=>v.toFixed(1)+'°';
function ago(date){
 const m=Math.max(0,(Date.now()-new Date(date))/6e4);
 return m<1?'just now':m<60?Math.floor(m)+' min ago':m<1440?Math.floor(m/60)+' h ago':m<2880?'yesterday':Math.floor(m/1440)+' days ago';
}
// The last 160 days up to the last one known. A day the source leaves out had nothing in it.
function days(list,value,end=list.at(-1).date){
 const known=new Map(list.map(d=>[d.date,value(d)])),last=Date.parse(end);
 return Array.from({length:N},(_,i)=>{const date=new Date(last-(N-1-i)*DAY);return {v:known.get(date.toISOString().slice(0,10))||0,label:day.format(date)}});
}
// The square root keeps a quiet day visible next to a record.
const height2=list=>{const top=Math.max(1,...list.map(d=>d.v));return list.map(d=>Math.sqrt(d.v/top))};
const skies=[[0,'clear sky'],[1,'mostly clear'],[2,'partly cloudy'],[3,'overcast'],[48,'fog'],[57,'drizzle'],[67,'rain'],[77,'snow'],[82,'showers'],[86,'snow'],[99,'thunderstorms']];
const feeds={
 tokens:{unit:'tokens',show:short,async load(){
  const base='https://tokens.ci/api/v1/users/'+USER,d=await get(base+'/daily');
  const list=days(d.daily,x=>x.tokens,d.dateRange.end);
  return {list,levels:height2(list),big:sum(list.slice(-7).map(x=>x.v)),line:'AI tokens, 7 days',note:short(sum(d.daily.map(x=>x.tokens)))+' since '+month.format(new Date(d.dateRange.start))};
 }},
 github:{unit:'contributions',show:whole,async load(){
  // GitHub itself only tells the time of the last push without a key. The page is complete without it.
  const [d,repos]=await Promise.all([get('https://github-contributions-api.jogruber.de/v4/'+USER+'?y=last'),get('https://api.github.com/users/'+USER+'/repos?sort=pushed&per_page=1').catch(()=>[])]);
  const list=days(d.contributions,x=>x.count),last=repos[0];
  return {list,levels:height2(list),big:d.total?.lastYear??sum(d.contributions.map(x=>x.count)),line:'GitHub, past year',note:last?'Last push '+ago(last.pushed_at)+', '+last.name:''};
 }},
 weather:{unit:'in Adelaide',show:degrees,async load(){
  const d=await report();
  const now=d.current,upTo=d.hourly.time.filter(t=>t<=now.time).length,list=d.hourly.time.slice(0,upTo).map((t,i)=>({v:d.hourly.temperature_2m[i],label:hourOf.format(t*1000)})).slice(-N);
  list[N-1]={v:now.temperature_2m,label:'Now'};
  const all=list.map(x=>x.v),low=Math.min(...all),high=Math.max(...all);
  return {list,levels:list.map(x=>.06+.94*((x.v-low)/(high-low||1))**1.3),big:now.temperature_2m,line:'Adelaide, '+(skies.find(([code])=>now.weather_code<=code)||skies[3])[1],note:'Wind '+Math.round(now.wind_speed_10m)+' km/h, '};
 }}
};
// Thirty columns of dots, five high: the latest end of the same data, small.
function dots(svg,levels){
 const on=[],off=[];
 const part=levels.slice(-30),top=Math.max(.001,...part);
 part.forEach((l,x)=>{const v=l/top,n=v>0?Math.max(1,Math.round(v*5)):0;for(let y=0;y<5;y++)(y<n?on:off).push(`M${x*4+.7} ${18-y*4}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0`)});
 const [a,b]=svg.children;a.setAttribute('d',off.join(''));b.setAttribute('d',on.join(''));
}
let active='tokens',pick=-1,loaded=0,shownValue=0,shownFor='',tween=null,wave=0,dim=true;
const from=new Float32Array(N),goal=new Float32Array(N),cur=new Float32Array(N);
// Time runs clockwise from the top. The shader counts its ribs the other way, from the right.
const slot=i=>(39-i+N*2)%N;
motion.days={levels:new Float32Array(N),pick:0,lit:0,on:0,rev:0};
const row=name=>NOW.querySelector(`[data-feed=${name}]`);
function fill(name){
 const f=feeds[name],r=row(name),d=f.data;
 r.classList.toggle('missing',!d);r.disabled=!d;
 r.querySelector('b').textContent=d?f.show(d.big):'–';
 r.querySelector('em').textContent=d?d.line:f.failed?r.dataset.name+': no answer right now':r.dataset.name;
 r.querySelector('span').textContent=d?d.note:'';
 if(name==='weather')NOW.querySelector('.credit s').textContent=d?d.note:'';
 if(d)dots(r.querySelector('svg'),d.levels);
}
function choose(name,keep=-1){
 active=name;pick=keep;
 for(const r of all('[data-feed]'))r.setAttribute('aria-pressed',r.dataset.feed===name);
 const d=feeds[name].data;
 from.set(cur);if(d)goal.set(d.levels);else goal.fill(0);
 wave=performance.now();motion.days.stale=true;dim=!d;say(true);
 if(d){pluck(1.5708,22);melt(1.5708,true)}
}
function say(roll){
 const f=feeds[active],d=f.data;reading.classList.toggle('empty',!d);if(!d)return;
 const i=pick<0?N-1:pick,{v,label}=d.list[i];
 when.textContent=label;what.textContent=f.unit;
 if(+slider.value!==i)slider.value=i;
 slider.setAttribute('aria-valuetext',label+', '+f.show(v)+' '+f.unit);
 if(roll&&!reduced.matches){tween={start:performance.now(),a:shownFor===active?shownValue:0,b:v};shownFor=active}
 else{tween=null;shownValue=v;shownFor=active;amount.textContent=f.show(v)}
}
function load(){
 if(Date.now()-loaded<3e5)return;
 loaded=Date.now();
 for(const name in feeds){
  const f=feeds[name];
  // A lost connection is often over in a moment, so each source is asked up to three times.
  const ask=(left,wait)=>f.load().catch(e=>left?new Promise(r=>setTimeout(r,wait)).then(()=>ask(left-1,wait*2.5)):Promise.reject(e));
  ask(2,1500).then(d=>{f.data=d;f.failed=false},()=>{f.failed=!f.data}).then(()=>{
   fill(name);
   // If the chosen source does not answer, the first one that did fills the ring, whatever order they come in.
   const spare=!feeds[active].data&&feeds[active].failed&&Object.keys(feeds).find(k=>feeds[k].data);
   if(spare)choose(spare);else if(name===active)choose(name,pick);
   dirty=true;
  });
 }
}
for(const r of all('[data-feed]'))r.onclick=()=>{if(feeds[r.dataset.feed].data){own=true;choose(r.dataset.feed)}};
// Left alone, the page shows its sources in turn, and the line over a row fills up until the next one. It waits while someone
// reads a day or rests on a row. A row chosen by hand stays until the visitor leaves the page.
const STAY=7000;let own=false,over=false,turn=0,bar=0,clock=0,touched=0;
for(const r of all('[data-feed]')){r.onpointerenter=e=>over=e.pointerType==='mouse';r.onpointerleave=()=>over=false}
function tour(t){
 const dt=Math.min(100,t-clock);clock=t;
 if(Math.abs(progress-9)>.6){own=false;turn=0;return}
 // A finger leaves no hover behind and a mouse can be left lying on the ring, so a day lets go by itself.
 if(touched&&t-touched>1e4){touched=0;pick=-1;say(true)}
 const names=Object.keys(feeds).filter(k=>feeds[k].data),held=own||over||pick>=0||reduced.matches||names.length<2||!!document.activeElement?.matches?.('#rib,.feeds :focus-visible');
 if(held)turn=0;else if(Math.abs(progress-9)<.02&&!dive&&!document.hidden)turn+=dt/STAY;
 if(turn>=1){turn=bar=0;choose(names[(names.indexOf(active)+1)%names.length])}
 const to=held?1:turn;bar=Math.abs(to-bar)<.002||reduced.matches?to:lerp(bar,to,1-Math.exp(-dt/140));
 const at=bar.toFixed(3);if(row(active).turn!==at){row(active).turn=at;row(active).style.setProperty('--turn',at)}
}
// The rib under the pointer. The hole is the reading's own room, so a pointer there leaves it alone.
function rib(e){
 if(dive||!motion.at||Math.abs(progress-9)>.2)return -1;
 const x=e.clientX-motion.at[0],y=e.clientY-motion.at[1],far=Math.hypot(x,y)/motion.size*7.84;
 return far<1.9||far>4?-1:Math.floor(((Math.atan2(x,-y)/6.28319+1)%1)*N);
}
function point(e){
 const i=e.target.closest?.('a,.feeds button')?-1:rib(e);
 if(i===pick||e.pointerType!=='mouse'&&i<0)return;
 pick=i;touched=i<0?0:performance.now();say(i<0);
}
addEventListener('pointermove',point,{passive:true});addEventListener('pointerdown',point,{passive:true});
slider.oninput=()=>{pick=+slider.value;touched=0;say()};slider.onblur=()=>{pick=-1;say(true)};
// Without WebGL the ring is drawn flat, with the same ribs.
const flat=$('.wheel'),brush=flat.getContext('2d');let painted='';
function drawFlat(){
 const side=flat.offsetWidth,q=Math.min(2,devicePixelRatio),px=Math.round(side*q),key=[px,motion.days.rev,motion.days.pick,sky?.rev].join();
 if(!px||key===painted)return;
 painted=key;flat.width=flat.height=px;brush.translate(px/2,px/2);brush.lineCap='round';brush.lineWidth=px*.009;
 const ink=getComputedStyle(NOW).color;
 for(let i=0;i<N;i++){
  const v=cur[i],a=(i+1)/N*6.28319,x=Math.sin(a),y=-Math.cos(a);
  brush.strokeStyle=v>0?'#fc500b':ink;brush.globalAlpha=v>0?.3+.7*v:.22;
  brush.beginPath();brush.moveTo(x*px*.3,y*px*.3);brush.lineTo(x*px*.42,y*px*.42);brush.stroke();
 }
}
// Called with every frame while this page is in reach.
window.today=(near,t)=>{
 if(near>.01)load();else if(progress<8&&pick>=0)pick=-1;
 tour(t);
 const m=motion.days,age=reduced.matches?1e4:t-wave;
 if(age<1500||m.stale){
  m.stale=age<1500;
  for(let i=0;i<N;i++){cur[i]=lerp(from[i],goal[i],swift((age-i*3.6)/760));m.levels[slot(i)]=cur[i]}
  m.rev++;
 }
 // Until there is something to show the ring stays as orange as ever.
 m.on=reduced.matches?+!dim:lerp(m.on,+!dim,.07);if(m.on<.002)m.on=0;
 const i=pick<0?N-1:pick;
 m.pick=slot(i);m.lit=dim?0:pick<0?.55+(reduced.matches?0:.3*Math.sin(t*.0032)):1;
 if(tween){
  const k=swift((t-tween.start)/780);shownValue=lerp(tween.a,tween.b,k);
  amount.textContent=feeds[active].show(shownValue);if(k>=1)tween=null;
 }
 if(art.classList.contains('still'))drawFlat();
};
for(const name in feeds)fill(name);
choose(active);dirty=true;
})();
