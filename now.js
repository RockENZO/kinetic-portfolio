(()=>{
// Now: live numbers in the sculpture's own hand. The tube lies open as a ring of 160 ribs, and each rib is one day, the same day
// for all three sources: AI tokens, GitHub and the weather in Adelaide. Pick a day and every row reads that day. Press play and the
// ring is a music box: the days are struck one after another, and the numbers are the notes. Everything is fetched in the visitor's
// browser from public addresses without a key, and only when the visitor comes near this page.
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
.feeds .at{stroke:currentColor;stroke-width:.9;opacity:0;transition:opacity .4s var(--glide)}.sought .feeds .at{opacity:.9}
.feeds b{font-variant-numeric:tabular-nums}
.tune{pointer-events:auto;position:relative;display:grid;place-items:center;width:clamp(44px,calc(var(--ring)*.085),72px);aspect-ratio:1;margin-top:calc(var(--ring)*.026);border-radius:50%;background:var(--hot);color:#f4f3ed;transition:scale .5s var(--glide),opacity .6s var(--glide)}
.tune svg{width:46%;fill:currentColor}.tune path{transition:opacity .3s var(--glide),scale .5s var(--glide);transform-origin:center}
.tune .stop,.tune[aria-pressed=true] .go{opacity:0;scale:.4}.tune[aria-pressed=true] .stop{opacity:1;scale:1}
.tune:focus-visible{outline:2px solid currentColor;outline-color:var(--ink);outline-offset:4px}
@media(hover:hover){.tune:hover{scale:1.08}}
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
NOW.insertAdjacentHTML('beforeend',`<div class="feeds">${[['tokens','AI tokens'],['github','GitHub'],['weather','Weather']].map(([key,name])=>`<button data-feed="${key}" data-name="${name}" aria-pressed="false" disabled><b>–</b><em>${name}</em><span></span><svg viewBox="0 0 120 20" aria-hidden="true"><g><path class="off" d=""/><path class="on" d=""/><path class="at" d=""/></g></svg></button>`).map((row,i)=>i<2?row:`<div>${row}<a class="credit" href="https://open-meteo.com/" target="_blank" rel="noopener"><b>–</b><em>-</em><span><s></s><u>Open-Meteo</u></span></a></div>`).join('')}</div><div class="origin"><a href="https://tokens.ci/u/RockENZO" target="_blank" rel="noopener">tokens.ci ${ARROW}</a><a href="https://github.com/RockENZO" target="_blank" rel="noopener">GitHub ${ARROW}</a></div>`);
$('.reading').innerHTML='<canvas class="wheel" aria-hidden="true"></canvas><small></small><strong></strong><em></em><input type="range" id="rib" min="0" max="159" value="159" aria-label="Day on the ring"><button class="tune" aria-pressed="false" aria-label="Play these days as music" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8 5.2v13.6L19 12z"/><path class="stop" d="M7 7h10v10H7z"/></svg></button>';
rows.push(...all('.feeds>*,.origin'));
const N=160,ZONE='Australia/Adelaide',USER='RockENZO',DAY=864e5;
const reading=$('.reading'),slider=$('#rib'),[when,amount,what]=['small','strong','em'].map(s=>reading.querySelector(s));
const json=url=>fetch(url).then(r=>r.ok?r.json():Promise.reject(new Error(r.status)));
// A source that never answers counts as one that failed.
const within=(ms,job)=>Promise.race([job,new Promise((_,no)=>setTimeout(()=>no(new Error('late')),ms))]);
const day=new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'short',timeZone:'UTC'}),month=new Intl.DateTimeFormat('en-AU',{month:'long',timeZone:'UTC'});
const local=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:ZONE}),dateAt=ms=>local.format(ms); // 2026-12-31, as Adelaide's calendar has it
const daysFrom=(date,n)=>new Date(Date.parse(date)+n*DAY).toISOString().slice(0,10);
const sum=list=>list.reduce((a,b)=>a+b,0);
function short(v){for(const [size,mark] of [[1e9,'B'],[1e6,'M'],[1e3,'K']])if(v>=size)return (v/size).toFixed(v/size<100?1:0)+mark;return String(Math.round(v))}
const whole=v=>Math.round(v).toLocaleString('en-AU'),degrees=v=>v.toFixed(1)+'°';
function ago(date){
 const m=Math.max(0,(Date.now()-new Date(date))/6e4);
 return m<1?'just now':m<60?Math.floor(m)+' min ago':m<1440?Math.floor(m/60)+' h ago':m<2880?'yesterday':Math.floor(m/1440)+' days ago';
}
// The same 160 days for every source, the last one being today in Adelaide. Between the first and the last day a source knows, a day it
// leaves out had nothing in it. Outside of them nobody knows, and that is null, not nought.
function days(known,start,end){
 const today=dateAt(Date.now());
 return Array.from({length:N},(_,i)=>{const date=daysFrom(today,i-N+1);return {v:known.get(date)??(date>=start&&date<=end?0:null),label:i===N-1?'Today':day.format(Date.parse(date))}});
}
// The square root keeps a quiet day visible next to a record.
const height2=list=>{const top=Math.max(1,...list.map(d=>d.v));return list.map(d=>Math.sqrt(d.v/top))};
const skies=[[0,'clear sky'],[1,'mostly clear'],[2,'partly cloudy'],[3,'overcast'],[48,'fog'],[57,'drizzle'],[67,'rain'],[77,'snow'],[82,'showers'],[86,'snow'],[99,'thunderstorms']];
// Each source is asked for the least that is needed (ask), and that answer is what gets read (read) and kept for a bad day.
const feeds={
 tokens:{unit:'tokens',show:short,async ask(){
  const d=await json('https://tokens.ci/api/v1/users/'+USER+'/daily');
  return {start:d.dateRange.start,end:d.dateRange.end,days:d.daily.map(x=>[x.date,x.tokens])};
 },read({start,end,days:all}){
  const list=days(new Map(all),start,end),week=daysFrom(end,-7);
  return {list,levels:height2(list),big:sum(all.filter(([date])=>date>week).map(x=>x[1])),line:'AI tokens, 7 days',note:short(sum(all.map(x=>x[1])))+' since '+month.format(Date.parse(start))};
 },on:date=>['AI tokens',date]},
 github:{unit:'contributions',show:whole,async ask(){
  // GitHub itself only tells the time of the last push without a key. The page is complete without it.
  const [d,repos]=await Promise.all([json('https://github-contributions-api.jogruber.de/v4/'+USER+'?y=last'),within(4000,json('https://api.github.com/users/'+USER+'/repos?sort=pushed&per_page=1')).catch(()=>[])]);
  const all=d.contributions.map(x=>[x.date,x.count]),last=repos[0];
  return {start:all[0][0],end:all.at(-1)[0],days:all,total:d.total?.lastYear??sum(all.map(x=>x[1])),push:last&&[last.pushed_at,last.name]};
 },read({start,end,days:all,total,push}){
  const list=days(new Map(all),start,end);
  return {list,levels:height2(list),big:total,line:'GitHub, past year',note:push?'Last push '+ago(push[0])+', '+push[1]:''};
 },on:date=>['GitHub contributions',date]},
 weather:{unit:'high in Adelaide',soFar:'high so far',show:degrees,async ask(){
  // The sky's own report knows the last week and this minute. The archive knows the days before, and the ring is shorter without it.
  const now=Date.now(),[d,past]=await Promise.all([report(),within(6000,json('https://archive-api.open-meteo.com/v1/archive?latitude=-34.93&longitude=138.6&daily=temperature_2m_max&timezone=Australia%2FAdelaide&start_date='+daysFrom(dateAt(now),1-N)+'&end_date='+daysFrom(dateAt(now),-1))).then(a=>a.daily.time.map((date,i)=>[date,a.daily.temperature_2m_max[i]])).catch(()=>[])]);
  const high={};
  d.hourly.time.forEach((t,i)=>{const v=d.hourly.temperature_2m[i],date=dateAt(t*1000);if(t<=d.current.time&&v!==null)high[date]=Math.max(high[date]??-99,v)});
  const today=dateAt(d.current.time*1000);high[today]=Math.max(high[today]??-99,d.current.temperature_2m);
  for(const [date,v] of past)if(Number.isFinite(v))high[date]=v;
  return {days:Object.entries(high),now:d.current.temperature_2m,code:d.current.weather_code,wind:d.current.wind_speed_10m};
 },read({days:all,now,code,wind}){
  const list=days(new Map(all),'9','0'),known=all.map(x=>x[1]),low=Math.min(...known),high=Math.max(...known);
  return {list,levels:list.map(x=>x.v===null?0:.06+.94*((x.v-low)/(high-low||1))**1.3),big:now,line:'Adelaide, '+(skies.find(([c])=>code<=c)||skies[3])[1],note:'Wind '+Math.round(wind)+' km/h, '};
 },on:date=>['Adelaide, daily high',date+', ']}
};
// The last real answer of each source stays in the visitor's browser. If a source is down it stands in, with its age beside it.
const KEPT='now-answers',OLDEST=14*DAY;let kept={};
try{kept=JSON.parse(localStorage.getItem(KEPT))||{}}catch{}
function digest(name,raw,at){
 const d=feeds[name].read(raw);
 d.last=d.list.findLastIndex?d.list.findLastIndex(x=>x.v!==null):d.list.reduce((a,x,i)=>x.v!==null?i:a,-1);
 if(d.last<0||!Number.isFinite(d.big))throw new Error('nothing in it');
 if(at)d.note='Saved '+ago(at)+(name==='weather'?', ':'');
 return d;
}
function recall(name){
 const k=kept[name];
 if(!k||Date.now()-k.at>OLDEST)return null;
 try{return digest(name,k.raw,k.at)}catch{return null}
}
// Columns of dots, five high: the same days as on the ring, as a strip of which thirty show at a time.
const SHOWN=30;
function dots(svg,levels){
 const on=[],off=[];
 levels.forEach((l,x)=>{const n=l>0?Math.max(1,Math.round(l*5)):0;for(let y=0;y<5;y++)(y<n?on:off).push(`M${x*4+.7} ${18-y*4}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0`)});
 svg.querySelector('.off').setAttribute('d',off.join(''));svg.querySelector('.on').setAttribute('d',on.join(''));
}
let active='tokens',pick=-1,loaded=0,shownValue=0,shownFor='',tween=null,wave=0,dim=true;
const from=new Float32Array(N),goal=new Float32Array(N),cur=new Float32Array(N);
// Time runs clockwise from the top. The shader counts its ribs the other way, from the right.
const slot=i=>(39-i+N*2)%N;
motion.days={levels:new Float32Array(N),pick:0,lit:0,on:0,rev:0};
const row=name=>NOW.querySelector(`[data-feed=${name}]`);
// A row tells its source's own summary, or the day that is picked.
function fill(name){
 const f=feeds[name],r=row(name),d=f.data,x=d&&pick>=0?d.list[pick]:null;
 r.classList.toggle('missing',!d);r.disabled=!d;
 let big='–',line=f.failed?r.dataset.name+': no answer right now':r.dataset.name,note='';
 if(x){big=x.v===null?'–':f.show(x.v);[line,note]=f.on(x.v===null?x.label+', no data':x.label)}
 else if(d){big=f.show(d.big);({line,note}=d)}
 r.querySelector('b').textContent=big;r.querySelector('em').textContent=line;r.querySelector('span').textContent=note;
 if(name==='weather')NOW.querySelector('.credit s').textContent=note;
}
const fillAll=()=>{for(const name in feeds)fill(name)};
function choose(name,keep=-1){
 active=name;pick=keep;
 for(const r of all('[data-feed]'))r.setAttribute('aria-pressed',r.dataset.feed===name);
 const d=feeds[name].data;
 if(!song)from.set(cur);if(d)goal.set(d.levels);else goal.fill(0);
 wave=performance.now();motion.days.stale=true;dim=!d;say(true);
 if(d){pluck(1.5708,22);melt(1.5708,true)}
}
function say(roll){
 fillAll();NOW.classList.toggle('sought',pick>=0);
 const f=feeds[active],d=f.data;reading.classList.toggle('empty',!d);tune.disabled=!d;if(!d)return;
 const i=pick<0?d.last:pick,{v,label}=d.list[i],told=v=>v===null?'–':f.show(v);
 when.textContent=label;what.textContent=i===N-1&&f.soFar||f.unit;
 if(+slider.value!==i)slider.value=i;
 slider.setAttribute('aria-valuetext',label+', '+(v===null?'no data':f.show(v)+' '+f.unit));
 if(roll&&v!==null&&!reduced.matches){tween={start:performance.now(),a:shownFor===active?shownValue:0,b:v};shownFor=active}
 else{tween=null;shownValue=v||0;shownFor=active;amount.textContent=told(v)}
}
function take(name,d){
 const f=feeds[name];f.data=d;f.failed=!d;
 if(d)dots(row(name).querySelector('svg'),d.levels);
 fill(name);
 // If the chosen source does not answer, the first one that did fills the ring, whatever order they come in.
 const spare=!feeds[active].data&&feeds[active].failed&&Object.keys(feeds).find(k=>feeds[k].data);
 if(spare)choose(spare,pick);else if(name===active)choose(name,pick);
 dirty=true;
}
function load(){
 if(Date.now()-loaded<3e5||song)return;
 loaded=Date.now();
 for(const name in feeds){
  const f=feeds[name];
  // A lost connection is often over in a moment, so each source is asked up to three times.
  const ask=(left,wait)=>within(1e4,f.ask()).then(raw=>[raw,digest(name,raw)]).catch(e=>left?new Promise(r=>setTimeout(r,wait)).then(()=>ask(left-1,wait*2.5)):Promise.reject(e));
  // Whoever came before does not wait for a slow answer in front of an empty row.
  const late=f.data?0:setTimeout(()=>{const d=recall(name);if(d)take(name,d)},1800);
  ask(2,1500).then(([raw,d])=>{
   clearTimeout(late);kept[name]={at:Date.now(),raw};
   try{localStorage.setItem(KEPT,JSON.stringify(kept))}catch{}
   take(name,d);
  }).catch(()=>{clearTimeout(late);take(name,recall(name))});
 }
}
for(const r of all('[data-feed]'))r.onclick=()=>{if(feeds[r.dataset.feed].data){own=true;choose(r.dataset.feed,song?pick:-1)}};
// Left alone, the page shows its sources in turn, and the line over a row fills up until the next one. It waits while someone
// reads a day or rests on a row. A row chosen by hand stays until the visitor leaves the page.
const STAY=7000;let own=false,over=false,turn=0,bar=0,clock=0,touched=0;
for(const r of all('[data-feed]')){r.onpointerenter=e=>over=e.pointerType==='mouse';r.onpointerleave=()=>over=false}
function tour(t){
 const dt=Math.min(100,t-clock);clock=t;
 if(Math.abs(progress-9)>.6){own=false;turn=0;return}
 // A finger leaves no hover behind and a mouse can be left lying on the ring, so a day lets go by itself.
 if(song)touched=0;
 if(touched&&t-touched>1e4){touched=0;pick=-1;say(true)}
 const names=Object.keys(feeds).filter(k=>feeds[k].data),held=song||own||over||pick>=0||reduced.matches||names.length<2||!!document.activeElement?.matches?.('#rib,.feeds :focus-visible');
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
 const i=e.target.closest?.('a,.feeds button,.tune')?-1:rib(e);
 // While it plays, a pointer passing over the ring changes nothing, and a press moves the music to that day.
 if(song){if(e.type==='pointerdown'&&i>=0)seek(i);return}
 if(i===pick||e.pointerType!=='mouse'&&i<0)return;
 pick=i;touched=i<0?0:performance.now();say(i<0);
}
addEventListener('pointermove',point,{passive:true});addEventListener('pointerdown',point,{passive:true});
slider.oninput=()=>{if(song)return seek(+slider.value);pick=+slider.value;touched=0;say()};slider.onblur=()=>{if(!song){pick=-1;say(true)}};
// The music box. Every day is one step. AI tokens are a marimba, GitHub is a bell, and every fourth day the warmth of those four days is
// the bass: the more there was, the higher and louder. A day with nothing in it is silent. All notes belong to one scale of five.
const tune=$('.tune'),SCALE=[0,3,5,7,10],beats=new Float32Array(N);
let first=0;
// When each day is struck. The quiet days before the first note run past, then it gathers speed, and it slows down at the end.
function measureOut(){
 const heard=['tokens','github','weather'].map(k=>feeds[k].data).filter(Boolean).slice(0,2).map(d=>d.list.findIndex(x=>x.v>0)).filter(i=>i>=0);
 first=heard.length?Math.min(...heard):0;
 for(let i=1;i<N;i++)beats[i]=beats[i-1]+(i<=first?.04:.116*(1+1.3*Math.exp((first-i)/5)+2*Math.exp((i-N)/4)));
}
const VOICES={ // the lowest note, how many notes up, loudness, then the partials: pitch, strength, seconds
 tokens:[220,10,.2,[[1,1,.34],[3.93,.2,.07]]],github:[659.26,7,.085,[[1,1,.95],[2.76,.32,.4],[5.4,.1,.16]]],weather:[55,5,.3,[[1,1,1.1],[2,.6,.7],[4,.16,.3]]]};
let song=null,audio=null;
function instrument(){
 try{
  if(!audio){
   const c=new (window.AudioContext||window.webkitAudioContext)(),out=c.createDynamicsCompressor(),room=c.createConvolver(),wet=c.createGain(),air=c.createBuffer(2,c.sampleRate*1.5,c.sampleRate);
   for(const k of [0,1]){const d=air.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2}
   room.buffer=air;wet.gain.value=.22;room.connect(wet);wet.connect(out);out.connect(c.destination);audio={c,out,room};
  }
  clearTimeout(audio.sleep);audio.c.resume();
  const bus=audio.c.createGain();bus.connect(audio.out);bus.connect(audio.room);return bus;
 }catch{return null} // no sound here: the ring still plays for the eye
}
function strike(bus,when,name,level,turn){
 const c=audio.c,[root,span,loud,partials]=VOICES[name],step=Math.round(level*span),f=root*2**((SCALE[step%5]+12*Math.floor(step/5))/12);
 let to=bus;
 if(c.createStereoPanner){to=c.createStereoPanner();to.pan.value=.55*Math.sin(turn*6.28319);to.connect(bus)}
 for(const [ratio,strength,length] of partials){
  const o=c.createOscillator(),g=c.createGain(),peak=loud*strength*(.35+.65*level);
  o.frequency.value=f*ratio;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(peak,when+.004);g.gain.setTargetAtTime(0,when+.004,length/3);
  o.connect(g);g.connect(to);o.start(when);o.stop(when+length*2.2);
 }
}
function notes(bus,when,i){
 if(i<first)return;
 for(const name of ['tokens','github']){const d=feeds[name].data;if(d&&d.list[i].v>0)strike(bus,when,name,d.levels[i],i/N)}
 const w=feeds.weather.data;
 if(w&&(i-first)%4===0){const four=[0,1,2,3].filter(k=>w.list[i+k]?.v!=null).map(k=>w.levels[i+k]);if(four.length)strike(bus,when,'weather',sum(four)/four.length,0)}
}
function begin(){
 measureOut();
 const t=performance.now();
 song={start:t+650,began:t,at:-1,next:0,base:null,bus:instrument()};pick=-1;touched=0;tween=null;
 // With reduced motion a jump lands far from here at once, where this page gets no more frames.
 song.watch=setInterval(()=>{if(away())hush()},200);
 from.set(cur);tune.setAttribute('aria-pressed','true');tune.setAttribute('aria-label','Stop the music');melt(1.5708,true);
}
function hush(){
 if(!song)return;
 const {bus,watch}=song;song=null;clearInterval(watch);
 tune.setAttribute('aria-pressed','false');tune.setAttribute('aria-label','Play these days as music');
 if(bus){bus.gain.setTargetAtTime(0,audio.c.currentTime,.09);audio.sleep=setTimeout(()=>{bus.disconnect();if(!song)audio.c.suspend()},1500)}
 choose(active);
}
function seek(i){song.start=performance.now()-beats[i]*1000;song.at=i-1;song.next=i;song.base=null}
const away=()=>Math.abs(progress-9)>.35||!!dive||document.hidden;
function play_(t){
 if(away())return hush();
 const s=song,past=(t-s.start)/1000,c=s.bus&&audio.c;
 if(c&&c.state==='running'){
  // The sound keeps its own time once it runs, so a late frame never makes a late note.
  if(s.base===null||Math.abs(c.currentTime-past-s.base)>.08)s.base=c.currentTime-past+.03;
  for(;s.next<N&&beats[s.next]<past+.25;s.next++)if(beats[s.next]>past-.05)notes(s.bus,Math.max(c.currentTime,s.base+beats[s.next]),s.next);
 }
 const was=s.at;while(s.at+1<N&&beats[s.at+1]<=past)s.at++;
 if(s.at!==was){
  pick=s.at;say();
  if(s.at%4===0)pluck(slot(s.at)/N*6.28319,7+13*(feeds[active].data?.levels[s.at]||0));
 }
 if(past>beats[N-1]+1.1)hush();
}
tune.onclick=()=>song?hush():begin();
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
// The strips follow the picked day like punched paper through the box.
let strip=-(N-SHOWN)*4,passed=0,shownStrip='';
function roll(t){
 const dt=Math.min(100,t-passed),to=-4*(pick<0?N-SHOWN:Math.max(0,Math.min(N-SHOWN,pick-SHOWN/2)));passed=t;
 strip=Math.abs(to-strip)<.05||reduced.matches?to:lerp(strip,to,1-Math.exp(-dt/110));
 const key=strip.toFixed(1)+'|'+pick;if(key===shownStrip)return;shownStrip=key;
 for(const g of all('.feeds svg g')){g.setAttribute('transform','translate('+strip.toFixed(1)+')');if(pick>=0)g.lastChild.setAttribute('d','M'+(pick*4+2)+' 0V20')}
}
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
 if(song)play_(t);
 tour(t);roll(t);
 const m=motion.days,age=reduced.matches?1e4:t-wave;
 if(song){
  // The ring empties, and every day comes back as its note is struck.
  const gone=1-swift((t-song.began)/620),past=(t-song.start)/1000;
  for(let i=0;i<N;i++){
   const since=past-beats[i],here=since<0?0:reduced.matches?1:swift(since/.34)+.45*Math.exp(-since*4);
   cur[i]=Math.max(Math.min(1,goal[i]*here),from[i]*gone);m.levels[slot(i)]=cur[i];
  }
  m.stale=true;m.rev++;
 }else if(age<1500||m.stale){
  m.stale=age<1500;
  for(let i=0;i<N;i++){cur[i]=lerp(from[i],goal[i],swift((age-i*3.6)/760));m.levels[slot(i)]=cur[i]}
  m.rev++;
 }
 // Until there is something to show the ring stays as orange as ever.
 m.on=reduced.matches?+!dim:lerp(m.on,+!dim,.07);if(m.on<.002)m.on=0;
 const i=pick<0?feeds[active].data?.last??N-1:pick;
 m.pick=slot(i);m.lit=dim?0:pick<0?.55+(reduced.matches?0:.3*Math.sin(t*.0032)):1;
 if(tween){
  const k=swift((t-tween.start)/780);shownValue=lerp(tween.a,tween.b,k);
  amount.textContent=feeds[active].show(shownValue);if(k>=1)tween=null;
 }
 if(art.classList.contains('still'))drawFlat();
};
choose(active);dirty=true;
})();
