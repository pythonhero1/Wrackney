# The shape of the island as a height for every point. Used by tray.py.
import numpy as np
lin=lambda v:v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4
hx=lambda h:np.array([lin(int(h[i:i+2],16)/255) for i in(0,2,4)])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def vn(x,y,s):
    r=np.random.default_rng(s).random((256,256));xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
    g=lambda a,b:r[a%256,b%256]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
def fbm(x,y,s,o=5): return sum((vn(x*2**i+7*i,y*2**i,s+i)-.5)*.5**i for i in range(o))
PATH=np.array([(-15,-13.5),(-11,-9.6),(-8.2,-7.6),(-6.2,-6.6),(-4.4,-5.4),(-3.2,-3.9),(-2.4,-2.5)]);UP=np.array([(-2.4,-2.5),(-1.7,-1.75),(-.7,-1.35),(.3,-.9),(.9,-.2)])
def smooth(P,n=3):
    for _ in range(n): P=np.vstack([P[:1]]+[np.array([.75*a+.25*b,.25*a+.75*b]) for a,b in zip(P[:-1],P[1:])]+[P[-1:]])
    return P
PATH=smooth(PATH);UP=smooth(UP)
def dist(x,y,P):
    d=np.full(x.shape,1e9)
    for a,b in zip(P[:-1],P[1:]):
        v=b-a;t=np.clip(((x-a[0])*v[0]+(y-a[1])*v[1])/(v@v),0,1);d=np.minimum(d,np.hypot(x-a[0]-t*v[0],y-a[1]-t*v[1]))
    return d
POOL=(2.75,-3.55,.95,.5) # centre, half size
def field(x,y):
    wx=x+fbm(x*.35,y*.35,11)*1.6;wy=y+fbm(x*.35+9,y*.35,21)*1.6
    flat=.40-.055*np.maximum(0,y+6)-.10*np.maximum(0,x-3)-.22*np.maximum(0,y-1)+fbm(x*.16,y*.26,31,3)*.62+.05*fbm(x*1.2,y*1.6,41,3)+.011*np.sin((y*1.0+x*.35+fbm(x*.5,y*.5,45,3)*2.6)*17)
    ch=np.abs(fbm(x*.17+3,y*.21,51,3));flat-=.26*np.exp(-(ch/.035)**2)*ss(3,-1,y)
    flat=np.maximum(flat,-3.2)
    r=np.hypot((wx-.6)/4.9,(wy-.2)/3.05);cove=np.exp(-(((x+2.3)/1.5)**2+((y+2.6)/1.25)**2))
    m=1-r-cove*.33
    top=2.15+.75*ss(-3,4,x)+fbm(x*.45,y*.45,61)*.75+.4*ss(-1,2.5,y)
    e=ss(0,.17,m);st=e*5;e2=(np.floor(st)+ss(.25,.85,st-np.floor(st)))/5;e=.25*e+.75*e2
    skirt=ss(-.2,.04,m)*.5
    isl=flat+skirt*(1-e)*.8+e*(top-flat)+ (fbm(x*1.7,y*1.7,71)*.5)*e*(1-e)*4
    du=dist(x,y,UP);g=np.interp(np.clip((x+2.4)/3.3,0,1),[0,.25,1],[.72,1.35,2.35]);k=ss(.75,.16,du);isl=isl*(1-k)+g*k
    # flat ground for the houses
    for hx0,hy0,rr,z in((1.35,.35,1.7,2.4),(3.6,.55,.7,2.75),(-1.5,.55,.6,2.1)):
        k=ss(1.35*rr,.8*rr,np.hypot(x-hx0,(y-hy0)*1.35));isl=isl*(1-k)+z*k
    dc=dist(x,y,PATH);cz=.66;k=ss(.62,.2,dc);isl=np.where(isl<cz,isl*(1-k)+cz*k,isl)
    px,py,a,b=POOL;q=np.maximum(np.abs(x-px)-a,np.abs(y-py)-b);k=ss(.5,.17,q);isl=isl*(1-k)+.80*k;isl=np.where(q<0,-.05,isl)
    return isl,m,dc,du,q
