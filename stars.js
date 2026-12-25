(()=>{
// Adelaide's night: the stars above the city at this minute and the moon with its real phase. It looks north from the first screen
// and south from About. Drawn once a minute, or as often as the hour changes under someone's hand.
// Every star brighter than magnitude 4.3, six letters each: right ascension, declination, brightness, colour.
const packed=`='H8%2;f6K08XtY}8^ZC2I9Kk&ea927Vi8:N7JLK<1@FS*?A*'45?,9zT1?hX12^B*oXTtD:R01>D)5(X_EjUiJ|G*c0CIHu@i_CIU{0AqI7SK2}J*rehtJ5ZC2ILRIYVHL/=sB3N+@,b;O3RI4;Olg->1P*8,S]P*82_]P-F4.&P48kOvQ,x+9<Q09)OSQ+B:9,R-Spn2R10[k0RCj8?PR1M%q&RW>NCKSIW0jsS/C(3*S]gB;9S@:7heT5dA.DTg<WXYT2DI5KT4qh4KT.-E~[UH;^GZU*G*L7Uf+r],UZJ?Z?UY&cGYVVl1COV-X@>QVU#R_sV1(?d-Vk9OKeV,['w1Vgz69@Vlg5VdV7/[fhV2+_gIVdOnWdW5'PpQW0S)8=X1At<eX)FI34X9^i^dX3Er;%XnUbm^X4qSfGXJ&PnKX[hSkzXi8RPBX,#VogY?Va6)Y,aBE?Y.dI?TYZZP9)Y-Z-;_Z-LvnDZ3Zc^tZTvYUEZig_=5Z,%[;W[XP.m'[4ebHf[4{Q_E[n?KB#[/u%qJ[;Fg5>]-s%c=]V{WX%]2/;RQ^mc[K<^3W]9.^,M_Z^^6a_Fd^08VGb^9Q#7I^.QMGo^.lZAf^4]aKr_0_CSa_[++Zk_88~?^_.:8du_/R[Dx_Q)>p<_8WWYXaF[R;3a,6CbuahK|8)aRRl.@a,fy>(a,?%>1amj'Ahado?Ugaib6NaakbmpvaRKg0_a*S*Oka?8fMVb+UN>Bb4[(HVb7gfRhb[7&M}b8c5[.bSeyWZb[QJ3Lb+fwlCbS^l<0b*8=F8bNctb.bI%X*>bHcTBTb+jMCxbV#nX#c+B/DNcBa&10c=2Mb:c;fY5'chg#7pc-2)]Hc/TAUwcSvjHRc8+B2(c<o8hmc2;a[[cm]l.Tc2xe2dce/%<Vc6m(F,c??]TXc/S{eKc.a:CWc,2df<d+b]Cpd<unMgdO/IlzdKH=0@d<z8aJdP=A7Md]RBHAd2wxPAdT2eInel8sZze-H6]:eNi,ALeTUEE'eRg|<_eDlkWBe2,#cle7MFhOeZ]vv#e4dS=be+w5>%e/1kj.e.;PA]e,>0Dee/Q.E?eb6_h2eESC.of,YueJf9nB_@fXqLI4fN<{]wfdJLg#flm8szfUio>@fkE+SJgTL0HOg^N~1Bg0rN9.gU9c>ngZE@j9g:dz4ngje{]jg5[V;bg+FacPgjG>4>gje{dcgf<W;0g.GGl'gCeWr}g.kVC1g.6yfth-ZS0Eh;5wSyhC6tEJhgduU/h[h.>4h]taaJhU}exshV]y<Gh*bLN3hTj)O)hSu]uEh+=81sh:prP+h0?i;+hiX?C>hX[sC~holFb_h02'+lil&Jahi_fGD0i+zzHai47BHNi.Ix-si/^2o^i[4x5=i/K)1~i/;2[[ilfY4[i-(+9GiQ/KeciiQKnci5ek;.iAhbK_iUltBni[3f1ZjRMaX.j2A#D6j^+*q|j-8(O?j*=(VsjBCSpQjPn&R'j=^%:Gj+DUSajJVBP5j68eUHj,J/23jjSxR3jkx9o;jk4YXBk8)M;*kj2sVak/W;;tk*]E6gkRr{q)kRz0Uqk/*}a.kCaA=Qk+gv_5kLry/jk8F(3Bk+J-]*k=lpN+k/J0gek3''o*kG(9KLk[AM6>k,]Wb{kT.,R,l5W;;Pl,ISXkl1c|eglR*JHZlK>)BblqMxbrle[gfMlSjH9jl,zW7/l5=A@Il.?5[Dl?z^s7lWp+Z/lkza]_lS1lKalRGwUFlDHt5Rl0kpb}l2l?F)lZx6SUl54YY|lUBbU'lhNo@hmS_bNmm1gCHtm;3y?km.9KI2m6Y-9fm,j'vLmCpc/jmL%5L/m],J7&m.M}I4mYdU=dm+@d]UmSEXimm2YtaQma]{>Vmj?*Xam6q<J>mQ*(jSma7[M-m.9=EGmCOwQDmDQn2]me)5LKmW=Qc=m6D16Am,G;<Om?^vBXmdf{2Om..P^|n/0_T{nQIgJFnUTB-.n]gr0Pn[)_X+nT22]Fn0@h=fnpdd;Une{GgIn/OY/Pn8rNWenA4(X7nTG@qan?_NX.n5i17fn.yCPOn@^B_tn=_#Ajn,X4r@n0sT3Yn_5~S;o-DC@+o,oEY_ob{rF&o]&=m0o++26}oP6cfmoZH21XoUO]j.o[vBH:o=0AEgolhY_zoS|BR.oR64Qdo,:&IOo>A4<JoU_iReo7i5U7o8osS_oP12KnoQ1u]Ho.:7mAoUt3h6ol0mU?o/ZjQJo2hBnZo[vJ*8oUzoLhom*uKFoZbbY{o<tke>o@E[96p[g~Qpp48Z1YpH9eF3pT<&M%p.lgEhpUn=l*p7yQkCp3.Tn/po1wgTpA4:Y2pT8yO6p+C:/lpZD39JpIdG3?pkrZXDp0uQEHpUx#^&pA>P-^pU?T_9pVHRobp<LF3GpSZLW=p4s-Kmp2/ehapTLEcHpVMwb+pG/sB2pE@CC9p,^jUdp;mQltpSp~iYp_5&AFpSJm3Lp=_;^Pp3}YiMpT+TQrp3FSdcp4Nftjplc9QNp3gNi9p,JcH3qgWm;bq*Zs)Iqf1r0LqZ1rbLq34YXFqSE)2Qq.K-U,q-KF8_q<RP,pq-i6_eq1iXF+q9oIu8qQ3d;XqX9M7:q8;Z?{qPI~;aq4RVt~q.Ro8Pq4a-X9qCj6[:q[jwLIqb'QeRq754IIqX8M>{qZb<1#qYcF)OqRhQdwqcxwOmq01{]Tq0DQ9gq3Wo:Bq+ZVMdq?a/B(q+ocP~qH#W9tqU+%Z&q0H]^Cq^]C8Gq1{w:/qU.vL,qX=XDSqqF;Q]q0QfP2q3oxcpqVGpOxrbN+5Ur-V.=%r]3&SLr3C:NVr2R87_r+[y98r-^nI4rUbTiFr-e(akr1mlGar:tqS+rE%[:vr8)]88rT.jlWrM5*Npr+@T,YrVM@3Br^ahF<r0hkQyr3(854r.@PKjrV@_B3r8DIYMrXscfqr3+[v>r2<QF|rV3Dj+r1:5;ArZEHg1rBF*1cr,mq:Qr/mx<Hr.q.j+rg|dFUrX4@?bsg9feqsZ>~.usMD0?'sSQ76Ys-_j?ss0p5,Ks1yE:~sVzK]0sW2jd4s3u{i'sQ+IF*sj;2MFsbJX+us?Uimbs8|C3ds@ER/as7N;UdsAb)Fss5*HkUs/5^Nts->6ZasQ>sC;s-ZP=ns-aKoKsDbU7dsXkG-4sZq|aQs@DkBlsaQ%D;s>lIWzsXlUM_sX,Oc8s36hpEsRDT_esUSs48s,i+QgsPr6V+s.~zStsA3VM.t=O[SftiYMl/tCyiPJt//bk%tGBm*Mt@DH;HtQN,SNt0W;X?tiY4=jt1Z:8)t-z]Ijtk6@W3t[@3^ltjN@Ght:QW.utlQ]0qt,ZZ?-tce#66tgXvMRtD]2:-t,]d3It5yEoEtM&x]OtX,i.Tt3-rP_t+/<Dnt8=YJTtfGP36t2LjGKtXl2h7tet8G|t2u8Z=tY8nU+tS_]YMtm)}f{tE.1jptD@~9Vt,jR88tUm*=(t[-x<luU>4Hju.C~;9u6HUI1uRK<)]ukO_2:uQ^t/eu[m'=iu3{A6HuT-r.hu03hjJuS:GU;u8PnTnuTor;luWsDC4umyH:suk8%L]uS<'ZOu._zH7uUs#D#uAzI(;u9}hS<uD1&VuuY1}]Au0C~S?u2Pw0Tu>^_a~u.a3^ku^v[^3uAxUe1ug>cP:u2fPdru2}khHu0:P[~uO?ib6u=aXJsuBfaDTu<&'qYu723>YuRxZL^uTXdKHvbXxi<v5cW?)vjxPncv<z+C/v.W:?MvikVZ_vC8KSJv-AME4vKJmd^vRcJgNv2zLVQvD{&@HvS0wp/vA4G[Qv7d2{(vQq}q]v9uP03vC.TeKv>2%E#vAA:8ev-ag>>v,b~GDv:j&uiv/k_N1vXk|1hv-l-dgvkr}abvWtye|v5|2MPvj%90IvF@]_jvYTy_<vFW&@2v@X%Q:v6ashev0c}*3vWlq>3vDvUoUv~vijsv.(:}0v]-+8wv-.0I^v.Q[)=v.RWfyvGc;?Bv,gXJ/v5|;L#vY(b.KvC39kFv25'URv85,fuv[7-L2v+C*gqvjSl<]v:YZwwvfvapevC(>iqw2*QU%wS0C;5wK16Emw.3o7'w=63s>w2E<VCw7g>=GwXhp[3w@wmrKw?'uTGwS.5UPw=3lTuw054Vbw65K[qw.T]7ow,]i8ow/mt:Bw>s'XMwV}#S^wW4L[jw;G_zdwhJiA0wfffAfw@p}nLw6u9H3wQx4buwB{d:}wA1GPcwF7hI}w*KQ5#wVP(?gw/_Bxzw3c:H=wRw|I]w/yR@Pw2}]gtw/`;
const {sky}=window,canvas=document.querySelector('.stars'),face=document.querySelector('.moon canvas');
if(!sky||!canvas||!face)return;
const RAD=Math.PI/180,sin=d=>Math.sin(d*RAD),cos=d=>Math.cos(d*RAD),pen=canvas.getContext('2d');
const letters=[...Array(92)].map((v,i)=>String.fromCharCode(35+i)).filter(c=>!'\\\\`$'.includes(c)),B=letters.length,at=Object.fromEntries(letters.map((c,i)=>[c,i]));
const stars=[];
for(let i=0;i<packed.length;i+=6){
 const [a,b,c,d,m,v]=[...packed.slice(i,i+6)].map(k=>at[k]),hue=v/35-.4;
 // From blue-white to orange, by the measured colour of each star.
 stars.push([(a*B+b)/(B*B-1)*360,(c*B+d)/(B*B-1)*180-90,m/14-1.5,hue<.2?'#cfdcff':hue<.8?'#fbf6ea':hue<1.3?'#ffe3bd':'#ffc592']);
}
const TILT=35;
let drawn='';
window.stars=(heading,show)=>{
 // A moon that is being carried stays in the hand, by day as well.
 const dark=(sky.high<-3||sky.carried)&&show,key=dark?sky.rev+'|'+heading+sky.carried:'';
 if(key===drawn)return;
 drawn=key;canvas.style.visibility=dark?'visible':'hidden';
 if(!dark){face.style.opacity=0;sky.moon=null;return}
 const q=Math.min(2,devicePixelRatio||1),w=Math.round(width*q),h=Math.round(height*q),d=sky.days(sky.now);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}else pen.clearRect(0,0,w,h);
 const tall=width/height<=.9,ground=(heading?1:tall?.91:.89)*h,scale=Math.max(w/2.5,h/2.2),middle=ground-scale*2*Math.tan(TILT/2*RAD),base=Math.max(.62,Math.min(w,h)/q/1250)*q;
 for(const [ra,dec,m,colour] of stars){
  const [high,way]=sky.overhead(ra,dec,d);if(high<1)continue;
  // The brightest come out first, and all of them fade towards the horizon.
  const seen=Math.min(1,Math.max(0,(-sky.high-4.5-m*1.5)/4))*Math.min(1,high/14);if(!seen)continue;
  const k=2/(1+sin(TILT)*sin(high)+cos(TILT)*cos(high)*cos(way-heading)),x=w/2+scale*k*cos(high)*sin(way-heading),y=middle-scale*k*(cos(TILT)*sin(high)-sin(TILT)*cos(high)*cos(way-heading));
  if(k<0||x<0||x>w||y<h*(tall?.08:.1)||y>ground)continue;
  const r=base*(.6+.6*Math.max(0,4.4-m)**.85);
  pen.globalAlpha=seen*Math.min(1,.42+.16*(4.3-m));pen.fillStyle=colour;pen.beginPath();pen.arc(x,y,r,0,7);pen.fill();
 }
 pen.globalAlpha=1;moon(d,q,heading);
};
// The moon has a small canvas of its own, so it can lean towards a hand without the sky being drawn again.
function moon(d,q,heading){
 const m=134.963+13.064993*d,long=218.316+13.176396*d+6.289*sin(m),flat=5.128*sin(93.272+13.22935*d);
 const [high,way]=sky.overhead(...sky.equator(long,flat),d),turn=((way-heading)%360+540)%360-180,up=sky.carried||high>-4&&Math.abs(turn)<100;
 face.style.opacity=up?1:0;sky.moon=null;if(!up)return;
 const [x,y]=sky.place(high,way),r=Math.min(width,height)*.042*q,side=Math.ceil(r*12),c=face.getContext('2d');
 if(high>0||sky.carried)sky.moon=[x,y];
 Object.assign(face.style,{left:x*100+'%',top:y*100+'%',width:side/q+'px',height:side/q+'px'});
 if(face.width!==side)face.width=face.height=side;else c.clearRect(0,0,side,side);
 // How much of it is lit, and on which side: always the one facing the sun, even when the sun is below the horizon.
 const sun=sky.sunLong(d),[sh,sw]=sky.overhead(...sky.equator(sun),d),lit=(1-cos(long-sun)*cos(flat))/2;
 const lean=Math.atan2(cos(sh)*sin(sw-way),cos(high)*sin(sh)-sin(high)*cos(sh)*cos(sw-way));
 c.save();c.globalAlpha=Math.max(sky.carried?.85:0,Math.min(1,(-sky.high-3)/5));c.translate(side/2,side/2);
 const halo=c.createRadialGradient(0,0,r*.9,0,0,r*6);
 halo.addColorStop(0,'rgba(222,226,255,'+.2*lit+')');halo.addColorStop(.35,'rgba(200,206,255,'+.06*lit+')');halo.addColorStop(1,'rgba(200,206,255,0)');
 c.fillStyle=halo;c.fillRect(-side/2,-side/2,side,side);
 c.rotate(lean);
 c.fillStyle='#2b2c40';c.beginPath();c.arc(0,0,r,0,7);c.fill();
 c.fillStyle='#f4efe0';c.beginPath();c.arc(0,0,r,Math.PI,0);
 c.ellipse(0,0,r,Math.abs(1-2*lit)*r,0,0,Math.PI,lit<.5);c.fill();
 c.restore();
}
})();
