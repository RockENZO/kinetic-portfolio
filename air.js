(()=>{
// Adelaide's weather in Adelaide's sky: clouds of plain lines that cross the sun, rain, and the wind that moves them, for the hour the
// page shows. The International Space Station is up there too: as a bright point whenever it really passes over the city at night,
// and for anyone who finds the crosses round the sculpture. Drawn only where the sky is in view and there is something in it.
if(typeof LINK==='undefined'||LINK!==3||!sky)return;
const canvas=document.createElement('canvas'),pen=canvas.getContext('2d'),RAD=Math.PI/180;canvas.ariaHidden='true';
canvas.className='air';$('.sky').append(canvas);
const look=document.createElement('style');look.textContent=`.station{position:absolute;left:0;top:0;z-index:3;opacity:0;pointer-events:none;white-space:nowrap;font:600 clamp(11px,.94vw,19px) 'Courier New',monospace;letter-spacing:.035em}
.cross.near{rotate:90deg;scale:1.35}.cross.calling{rotate:450deg;color:var(--hot)}`;document.head.append(look);
const label=document.createElement('div');label.className='station';stage.append(label); // stays in front of the sculpture
let hours=null,cover=0,rain=0,wind=0,fetched=0,empty=true,last=0,drift=0;
const seed=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function load(){
 fetched=Date.now();
 report().then(d=>{hours=d;hours.at=Date.now()},()=>{});
}
// What the sky holds at the hour the page stands in. The present is measured, other hours are the record or the forecast.
function weather(){
 if(!hours)return null;
 const h=hours.hourly,c=hours.current,to=(speed,from)=>-Math.sin(from*RAD)*speed; // how fast the air moves towards the east
 if(Math.abs(sky.shift)<.02)return [c.cloud_cover/100,c.precipitation*4,to(c.wind_speed_10m,c.wind_direction_10m)];
 const at=(sky.now/1000-h.time[0])/3600,i=Math.floor(at),k=at-i;
 if(i<0)return null;
 if(i+1>=h.time.length)return [.92,1.7,9]; // beyond the forecast nobody knows, so it rains
 const mix=list=>lerp(list[i],list[i+1],k);
 return [mix(h.cloud_cover)/100,mix(h.precipitation),lerp(to(h.wind_speed_10m[i],h.wind_direction_10m[i]),to(h.wind_speed_10m[i+1],h.wind_direction_10m[i+1]),k)];
}
// A cloud is a few round heaps on a flat base, drawn the way an engraver would: only level lines, as close together as ribs.
const CLOUDS=Array.from({length:11},(_,i)=>({x:(i*.618+.13)%1,y:.2+.36*seed(i+3),size:.6+.75*seed(i+9),pace:.65+.6*seed(i+21),
 heaps:[[0,.2],[-.34-.1*seed(i+5),.12+.05*seed(i+6)],[.3+.1*seed(i+7),.13+.06*seed(i+8)],[.62+.08*seed(i+15),.08],[-.68,.07]]}));
function clouds(t,south){
 const side=Math.min(width,height),pitch=Math.max(5,side*.0098),wide=Math.max(width*.13,side*.21),span=width+wide*3.4,[top]=sky.edge;
 pen.lineWidth=pitch*.46;pen.lineCap='round';
 pen.strokeStyle='rgb('+top.map((v,i)=>Math.round(lerp(v,sky.ink[i],sky.night>.5?.2:.17)))+')';
 pen.beginPath();
 CLOUDS.forEach((c,i)=>{
  const grown=ease(cover*CLOUDS.length-i);if(!grown)return;
  const x=((c.x*span+(south?-1:1)*drift*c.pace*c.size)%span+span)%span-wide*1.7,big=wide*c.size,y=c.y*height-(motion.rise||0)*.16*c.size; // big clouds are near and rise faster
  // The lines grow out of their middle, one after the other from the base, and never lie quite still.
  for(let k=0;k*pitch<big*.62;k++){
   const h=(k+.5)*pitch/big;let a=1,b=-1;
   for(const [m,r] of c.heaps){const up=h/1.9,w=r*r-up*up*(r>.15?.42:.8);if(w>0){const half=Math.sqrt(w)*1.65;a=Math.min(a,m-half);b=Math.max(b,m+half)}}
   if(b<=a)break;
   const line=ease(grown*1.7-k*.045),mid=(a+b)/2,half=(b-a)/2*line,sway=.028*Math.sin(t*.0005+k*.9+i*2);
   if(half<.02)continue;
   pen.moveTo(x+(mid-half+sway)*big,y-k*pitch);pen.lineTo(x+(mid+half+sway*.6)*big,y-k*pitch);
  }
 });
 pen.stroke();
}
function drops(t,south){
 const n=Math.round(Math.min(170,26+rain*46)*Math.min(1,rain*5)*Math.min(1,.45+width/1800)),slant=Math.max(-.5,Math.min(.5,wind/55))*(south?-1:1);
 pen.strokeStyle='rgb('+sky.ink+')';pen.lineWidth=1.2;pen.globalAlpha=sky.night>.5?.3:.24;
 pen.beginPath();
 for(let i=0;i<n;i++){
  const near=.55+.45*seed(i+50),long=height*.045*near,y=((seed(i)+t*.00085*near)%1)*(height+long*2)-long,x=((seed(i+400)*1.3+slant*y/width*1)%1.3+1.3)%1.3*width-width*.15;
  pen.moveTo(x,y);pen.lineTo(x-slant*long,y-long);
 }
 pen.stroke();pen.globalAlpha=1;
}
// The station. Its place over the ground becomes a height and a direction seen from Adelaide.
const station={at:-1e9,from:null,to:null,flight:null,busy:false};
const locate=()=>fetch('https://api.wheretheiss.at/v1/satellites/25544').then(r=>r.ok?r.json():Promise.reject()).then(d=>{
 const a=-34.93*RAD,b=d.latitude*RAD,l=(d.longitude-138.6)*RAD,c=Math.acos(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(l)),r=6371/(6371+d.altitude);
 return {high:Math.atan2(Math.cos(c)-r,Math.sin(c))/RAD,way:Math.atan2(Math.sin(l)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(l))/RAD,far:Math.sqrt(6371**2+(6371+d.altitude)**2-2*6371*(6371+d.altitude)*Math.cos(c)),lit:d.visibility==='daylight',t:performance.now()};
});
function follow(t){
 // Asked once a minute on a dark sky, and every four seconds while it is overhead.
 if(sky.night<.4||Math.abs(sky.shift)>.02||document.hidden){station.to=null;return}
 if(station.busy||t-station.at<(station.to?.high>0?4000:60000))return;
 station.at=t;station.busy=true;
 locate().then(p=>{station.from=station.to&&p.t-station.to.t<12000?station.to:null;station.to=p},()=>{}).then(()=>station.busy=false);
}
function dot(x,y,r,glow){
 pen.fillStyle=sky.night>.5?'#fff':'#fc500b';pen.beginPath();pen.arc(x,y,r,0,7);pen.fill();
 if(glow){pen.globalAlpha=.16;pen.beginPath();pen.arc(x,y,r*3.4,0,7);pen.fill();pen.globalAlpha=1}
}
function overhead(t,south){
 const {from,to}=station;if(!from||!to||to.high<4||!to.lit)return false;
 // Drawn one question behind, so it glides between two known places.
 const k=clamp((t-to.t)/4000),turn=((to.way-from.way+540)%360)-180,way=from.way+turn*k,high=lerp(from.high,to.high,k),side=((way-(south?180:0)+540)%360)-180;
 if(Math.abs(side)>88||high<4)return false;
 const [x,y]=sky.place(high,way);window.award?.('iss',x*width,y*height);dot(x*width,y*height,Math.max(2,Math.min(width,height)*.0032),true);
 return true;
}
function flight(t){
 const f=station.flight;if(!f)return false;
 const u=(t-f.start)/7600;if(u>=1){station.flight=null;label.style.opacity=0;return false}
 const small=width/height<=.9,spot=v=>[lerp(-.04,1.04,v)*width,(lerp(.34,small?.105:.135,Math.sin(Math.PI*clamp(v*.9+.08))**.8))*height],v=u+.055*Math.sin(u*6.28319);
 pen.lineWidth=1;pen.strokeStyle=sky.night>.5?'#fff':'#fc500b';
 for(let i=0;i<24;i++){pen.globalAlpha=.55*(1-i/24)**2;pen.beginPath();pen.moveTo(...spot(v-i*.009));pen.lineTo(...spot(v-(i+1)*.009));pen.stroke()}
 pen.globalAlpha=1;
 const [x,y]=spot(v);if(u>.3)window.award?.('iss',x,y);dot(x,y,Math.max(2.6,Math.min(width,height)*.0042),true);
 const wide=label.offsetWidth,left=x+18+wide>width-14;
 label.style.transform=`translate(${(left?x-18-wide:x+18).toFixed(1)}px,${(y+10).toFixed(1)}px)`;label.style.opacity=ease(u*9)*(1-ease((u-.88)*9));
 return true;
}
// The four crosses round the sculpture turn when a pointer comes close. A press calls the station by.
const crosses=all('.cross'),cross=e=>progress<.08&&!dive&&!e.target.closest?.('a,button:not(#grab),dialog')?crosses.find(c=>{const r=c.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<(e.pointerType==='mouse'?20:26)}):null;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons&&progress<.08){const at=cross(e);for(const c of crosses)c.classList.toggle('near',c===at);grab.style.cursor=at?'pointer':''}},{passive:true});
addEventListener('pointerdown',e=>{
 const at=cross(e);if(!at)return;
 e.stopPropagation(); // the sculpture behind it stays as it is
 if(station.flight||station.called)return;
 station.called=true;at.classList.add('calling');
 locate().then(p=>{label.textContent='ISS, '+Math.round(p.far).toLocaleString('en-AU')+' km away';station.flight={start:performance.now()}},()=>{}).then(()=>{station.called=false;setTimeout(()=>at.classList.remove('calling'),600)});
},true);
window.air=(t,p)=>{
 const view=p<1||p>8.2;
 if(!view||dive||motion.covered){if(!empty&&!dive){empty=true;station.flight=null;label.style.opacity=0;canvas.style.visibility='hidden'}return}
 if(Date.now()-fetched>9e5&&!document.hidden)load();
 if(t-last<30)return;
 const dt=Math.min(.1,(t-last)/1000),still=reduced.matches,k=still?1:1-Math.exp(-dt*2.2),w=weather()||[0,0,0],south=p>5;last=t;
 cover=lerp(cover,w[0]<.04?0:w[0],k);rain=lerp(rain,w[1]<.05?0:w[1],k);wind=lerp(wind,w[2],k);
 if(!still){drift+=dt*(wind+Math.sign(wind||1)*2)*.55*Math.max(.6,width/1440);follow(t)}
 const some=cover>.02||rain>.02||station.flight||station.to?.high>0;
 if(!some){if(!empty){empty=true;canvas.style.visibility='hidden'}return}
 const key=still?[cover,rain,sky.rev,width,height].join():'';if(still&&key===canvas.key&&!empty)return;canvas.key=key;
 const q=Math.min(1.75,devicePixelRatio||1),W=Math.round(width*q),H=Math.round(height*q);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 canvas.style.opacity=1-.6*(motion.chart||0); // Now has its own things to say
 pen.setTransform(q,0,0,q,0,0);pen.clearRect(0,0,width,height);
 if(empty){empty=false;canvas.style.visibility='visible'}
 if(sky.night>.5)overhead(t,south);
 if(cover>.02)clouds(still?0:t,south);
 if(rain>.3&&rest===null&&!sky.moving)window.award?.('rain');
 if(rain>.02)drops(still?400:t,south);
 flight(t);
};
})();
