# Works out the handwriting of the word on About: the smoothest (minimum-jerk) path a hand can take through a few points.
# Run it and put the numbers from pen.txt into `pen` in sculpture.js; pen.png shows the line. Needs numpy and Pillow.
import numpy as np
from PIL import Image, ImageDraw
V=[ # x, y ; x-height 1, before slant
(-1.05,.22),(-.45,.10),(.12,.62),(.55,1.62),(.64,2.24),(.37,2.52),(.09,2.05),(-.04,1.0),(-.10,.22),(.08,-.06),(.30,.28),
(.56,1.0),(.86,.94),(.90,.45),(.96,.08),(1.22,.03),
(1.62,.45),(1.92,.86),(1.66,1.06),(1.36,.55),(1.68,.0),(2.20,.30),
(2.76,1.45),(2.90,2.20),(2.63,2.52),(2.34,2.02),(2.26,.95),(2.50,.02),(2.95,.32),
(3.47,1.38),(3.61,2.08),(3.35,2.40),(3.07,1.90),(2.99,.92),(3.24,.0),(3.68,.28),
(4.10,.64),(4.38,.98),(4.20,1.15),(3.95,.92),(3.88,.48),(4.20,-.02),(4.78,.36),(4.80,.94),(4.45,1.07),(4.58,.74),(5.10,.62),(6.10,1.0)]
SL=.20
def solve(V,N=720,w=60.,pw=.62):
    V=np.array(V,float);V[:,0]+=SL*V[:,1]
    d=np.hypot(*np.diff(V,axis=0).T)**pw;t=np.r_[0,np.cumsum(d)];t/=t[-1]
    D=np.diff(np.eye(N),3,axis=0)*(N/60.)**2.5
    A=np.zeros((len(V),N));
    for k,s in enumerate(t*(N-1)):
        i=min(N-2,int(s));A[k,i]=1-(s-i);A[k,i+1]=s-i
    M=D.T@D+w*A.T@A
    return np.linalg.solve(M,w*A.T@V),V
def draw(P,V,f,r,S=180):
    X=lambda p:((p[0]+1.4)*S,(2.95-p[1])*S);W=int(8.6*S);H=int(3.4*S)
    im=Image.new('RGB',(W,H),'white');dr=ImageDraw.Draw(im)
    q=[X(p) for p in P]
    n=len(q)
    for i,(x,y) in enumerate(q):
        c=(255-int(20*i/n),110+int(70*i/n),60);R=r*S;dr.ellipse([x-R,y-R,x+R,y+R],fill=c)
    dr.line(q,fill='black',width=2)
    for i,v in enumerate(V):
        x,y=X(v);dr.text((x,y),str(i),fill='blue')
    im.save(f)

def depth(P,r):
    """Later strokes pass in front, just far enough to clear the earlier ones, as softly as the hand allows."""
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];M=320
    s=np.linspace(0,L[-1],M);Q=np.c_[np.interp(s,L,P[:,0]),np.interp(s,L,P[:,1])];ds=s[1]
    D=np.diff(np.eye(M),2,axis=0)/ds**2
    z=np.zeros(M);full=2.12*r;pairs=[(i,j) for i in range(M) for j in range(i+int(3.2*r*3.14/ds),M) if np.hypot(*(Q[i]-Q[j]))<full]
    base=D.T@D*ds*.02+np.eye(M)*.02*ds
    for _ in range(40):
        A=base.copy();b=np.zeros(M)
        for i,j in pairs:
            want=(full**2-np.sum((Q[i]-Q[j])**2))**.5
            if z[j]-z[i]<want*1.001:
                w=4.;A[i,i]+=w;A[j,j]+=w;A[i,j]-=w;A[j,i]-=w;b[j]+=w*want;b[i]-=w*want
        n=np.linalg.solve(A,b);
        if abs(n-z).max()<1e-4:break
        z=.5*z+.5*n
    miss=max([(full**2-np.sum((Q[i]-Q[j])**2))**.5-(z[j]-z[i]) for i,j in pairs])
    k=np.gradient(np.unwrap(np.arctan2(np.gradient(Q[:,1]),np.gradient(Q[:,0]))))/ds
    print('length',L[-1],'z',z.min(),z.max(),'worst overlap',miss,'tightest bend radius',1/abs(k[3:-3]).max(),'tube',r)
    return np.interp(L,s,z)
if __name__=='__main__':
    r=.118
    P,W=solve(V);draw(P,W,'pen.png',r);z=depth(P,r)
    i=np.linspace(0,len(P)-1,150)
    T=np.c_[[np.interp(i,range(len(P)),c) for c in (P[:,0],P[:,1],z)]].T
    T=np.round(T*100).astype(int);E=np.diff(T,axis=0,prepend=0*T[:1])
    open('pen.txt','w').write(','.join(map(str,E.ravel())));print(len(open('pen.txt').read()),T.min(0),T.max(0))
