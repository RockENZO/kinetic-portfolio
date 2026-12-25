(()=>{
// The page stands in Adelaide's own light. Where the sun is over the city right now decides the colour of the page, the side the
// sculpture is lit from and how long its shadow falls. This runs in the head, so the first thing painted already has the right light.
const RAD=Math.PI/180,sin=d=>Math.sin(d*RAD),cos=d=>Math.cos(d*RAD),atan=(y,x)=>Math.atan2(y,x)/RAD,LAT=-34.93,LON=138.6;
const clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=v=>(v=clamp(v),v*v*(3-2*v));
const days=ms=>ms/864e5-10957.5; // since noon on 1 January 2000
// Height above the horizon and compass direction of something in the sky, in degrees.
function overhead(ra,dec,d){
 const h=((18.697374558+24.06570982441908*d)%24)*15+LON-ra;
 return [Math.asin(sin(LAT)*sin(dec)+cos(LAT)*cos(dec)*cos(h))/RAD,atan(-cos(dec)*sin(h),sin(dec)*cos(LAT)-cos(dec)*cos(h)*sin(LAT))];
}
const equator=(l,b=0)=>[atan(sin(l)*cos(23.44)-Math.tan(b*RAD)*sin(23.44),cos(l)),Math.asin(sin(b)*cos(23.44)+cos(b)*sin(23.44)*sin(l))/RAD];
const sunLong=d=>{const g=357.529+.98560028*d;return 280.459+.98564736*d+1.915*sin(g)+.02*sin(2*g)};
// Sun height, then the page from top to bottom, the light round the sun, the light on the tube and its shadow.
const day=[
 [-19,'#0b0d18','#10111d','#171420','#2a1c3a','#aab4e6',.5],
 [-12,'#10142e','#1b1a3c','#35264c','#5a2f5e','#a9a8e4',.52],
 [-7,'#26305f','#4a3c72','#8c4a68','#c4543f','#c9a4cf',.62],
 // Between dark writing on a light sky and light writing on a dark one the sky moves on quickly, so both stay easy to read.
 [-4.2,'#46548c','#79588a','#b9605c','#f0703a','#eab0a4',.74],
 [-3.8,'#94a1c8','#cda3ae','#f0a084','#ff8a4c','#ffc0a0',.84],
 [0,'#bcc3d6','#eac6b4','#f8b48a','#ff9a55','#ffc794',.94],
 [6,'#e2e2e0','#f3dfc6','#fad2a4','#ffc078','#ffdcae',1],
 [16,'#eeeeea','#f4ecdc','#f8e6cb','#ffe3b4','#fff0d8',1],
 [32,'#f4f3ed','#f4f3ed','#f4f3ed','#fff6e0','#ffffff',1]
].map(([h,...c])=>[h,...c.map(v=>typeof v==='string'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):[v])]);
function mixed(h){
 let i=0;while(i<day.length-2&&h>day[i+1][0])i++;
 const a=day[i],b=day[i+1],t=clamp((h-a[0])/(b[0]-a[0]));
 return a.slice(1).map((c,k)=>c.map((v,j)=>lerp(v,b[k+1][j],t)));
}
const css=c=>'rgb('+c.map(Math.round)+')',bright=c=>c.reduce((s,v,i)=>s+(v/255)**2.2*[.2126,.7152,.0722][i],0);
const CREAM=[244,243,237],INK=[22,22,19];
// Hours away from now, and how it gets back. The page looks north from the first screen and south from About.
let shift=0,move=null,heading=0,shown='';
// The moon, to about a third of a degree.
const moonAt=d=>{const m=134.963+13.064993*d;return overhead(...equator(218.316+13.176396*d+6.289*sin(m),5.128*sin(93.272+13.22935*d)),d)};
const sky=window.sky={days,moonAt,overhead,equator,sunLong,edge:[CREAM,CREAM],ink:INK,night:0,light:[0,1],warm:[1,1,1],rev:0,
 get now(){return Date.now()+shift*36e5},get shift(){return shift},get live(){return Math.abs(shift)<.004&&!move},get moving(){return !!move},
 // Where a height and direction land on the page, as parts of its width and height. The line above the footer is the horizon.
 place(high,way){let x=((way-heading)%360+540)%360-180;x=Math.max(-90,Math.min(90,x));return [.5+.41*sin(x),(heading?1:innerWidth/innerHeight<=.9?.91:.89)-(high>0?.726*(1-Math.exp(-high/30)):high*.0242),sin(x)]},
 turn(hours){shift=hours;move=null},
 glide(from,to,ms,curve){move={from,to,ms,curve,start:0};shift=from},
 face(way){if(heading!==way){heading=way;sky.paint()}},
 step(t){
  if(move){
   move.start||=t;const u=clamp((t-move.start)/move.ms),{from,to,curve}=move;
   shift=lerp(from,to,curve(u));if(u===1){move=null;shift=to===24?0:to}
  }
  sky.paint();
 },
 paint(){
  const now=sky.now,key=Math.round(now/(Math.abs(shift)>.004||move?6e3:6e4))+'|'+heading+innerWidth+innerHeight;
  if(key===shown)return;shown=key;
  const d=days(now),[ra,dec]=equator(sunLong(d)),[high,way]=overhead(ra,dec,d),[top,mid,low,halo,warm,[dim]]=mixed(high),[x,y,side]=sky.place(high,way);
  const dark=high<-4,root=document.documentElement.style,night=ease((-high-1)/8);
  sky.high=high;sky.sun=[x,y];sky.night=night;sky.edge=[top,low];sky.ink=dark?CREAM:INK;sky.rev++;
  sky.light=[side*cos(Math.max(0,high))*1.15,.3+.95*sin(Math.max(0,high))];sky.warm=warm.map(v=>v/255*dim);sky.low=1-ease(high/34);
  const set={'--sky':css(top),'--bg':css(mid),'--low-sky':css(low),'--ink':css(sky.ink),'--halo':css(halo),'--sun-x':x.toFixed(4),'--sun-y':y.toFixed(4),
   '--glow':(ease((high+15)/10)*(1-ease((high-14)/16))).toFixed(3),'--disc':(1-.2*ease((high-20)/30)).toFixed(3),'--sun':css([255,lerp(98,222,clamp((high+2)/18))+12*ease((high-20)/30),lerp(34,120,clamp((high+2)/22))+66*ease((high-20)/30)]),
   '--mark':high<3&&high>-11?'currentColor':'var(--hot)','--floor':css([lerp(67,252,night),lerp(33,80,night),lerp(18,11,night)]),'--night':night.toFixed(3),'--grain':(1-ease((high-14)/16)).toFixed(3)};
  for(const k in set)root.setProperty(k,set[k]);
 }};
// A visit begins three hours ago and catches up with the present while the tube draws itself, see the end of work.js.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)shift=-3;
sky.paint();
})();
