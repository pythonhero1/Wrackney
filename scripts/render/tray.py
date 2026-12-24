exec(open('kit.py').read())
import numpy as np
exec(open('terrain.py').read())
NX,NY=900,900;X0,X1,Y0,Y1=-6.6,6.6,-8.6,4.0
xs=np.linspace(X0,X1,NX);ys=np.linspace(Y0,Y1,NY);gx,gy=np.meshgrid(xs,ys);z,m_,dc,du,q=field(gx,gy)
# cut in layers, like an architect's model
S=.15;t=z/S;fl_=np.floor(t);fr=t-fl_;zz=(fl_+ss(.80,.98,fr))*S;zz=np.where((dc<.34)&(z<.9),.66,zz);zz=np.where(q<0,-.02,zz);zz=np.maximum(zz,-.45)
v=np.stack([gx,gy,zz],-1).reshape(-1,3);i=np.arange(NX*NY).reshape(NY,NX);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
lime=mat('lime',(.66,.55,.41),.72,bump=.25,bs=5,var=.16,vs=.8);me=D.meshes.new('t');me.from_pydata(v.tolist(),[],f.tolist());me.update();me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(lime);link(D.objects.new('t',me))
def zat(x,y):return float(zz[int(np.clip((y-Y0)/(Y1-Y0)*(NY-1),0,NY-1)),int(np.clip((x-X0)/(X1-X0)*(NX-1),0,NX-1))])
wal=mat('wal',(.115,.052,.026),.3,var=.4,vs=.9,bump=.06,bs=14,coat=.35);desk=mat('desk',(.05,.026,.016),.32,var=.5,vs=.5,bump=.05,bs=6,coat=.3)
cx_,cy_=(X0+X1)/2,(Y0+Y1)/2;WX,WY=X1-X0,Y1-Y0
for s in(-1,1):
    box(cx_+s*(WX/2+.17),cy_,.1,.34,WY+.68,1.5,wal,.05);box(cx_,cy_+s*(WY/2+.17),.1,WX+.68,.34,1.5,wal,.05)
    box(cx_+s*(WX/2+.012),cy_,.845,.03,WY,.02,brass,0);box(cx_,cy_+s*(WY/2+.012),.845,WX,.03,.02,brass,0)
quad([(-60,-60,-.66),(60,-60,-.66),(60,60,-.66),(-60,60,-.66)],desk)
glow=emit('glow',(1,.50,.18),9);hw=mat('hw',(.80,.72,.58),.6);rf=mat('rf',(.10,.045,.03),.5)
def house(x,y,L,W_,h,rh,rot=0):
    Z=zat(x,y)-.02;P=[(-L/2,-W_/2,0),(L/2,-W_/2,0),(L/2,W_/2,0),(-L/2,W_/2,0),(-L/2,-W_/2,h),(L/2,-W_/2,h),(L/2,W_/2,h),(-L/2,W_/2,h),(-L/2,0,h+rh),(L/2,0,h+rh)]
    o=mesh('h',P,[(0,1,5,4),(1,2,6,9,5),(2,3,7,6),(3,0,4,8,7),(0,3,2,1)],hw,loc=(x,y,Z));o.rotation_euler[2]=rot
    e=.05;P=[(-L/2-e,-W_/2-e,h-.06),(L/2+e,-W_/2-e,h-.06),(L/2+e,0,h+rh+.03),(-L/2-e,0,h+rh+.03),(L/2+e,W_/2+e,h-.06),(-L/2-e,W_/2+e,h-.06)]
    o=mesh('r',P,[(0,1,2,3),(3,2,4,5)],rf,loc=(x,y,Z));o.rotation_euler[2]=rot;o.modifiers.new('s','SOLIDIFY').thickness=.035
    n=max(1,int(L/.24))
    for j in range(n):
        for l in range(1 if h<.6 else 2):
            u=-L/2+L*(j+.5)/n;c,s=math.cos(rot),math.sin(rot);d=-W_/2-.006;o=box(x+u*c-d*s,y+u*s+d*c,Z+.17+l*.34,.10,.012,.15,glow,0,rot);grp(o,'glow')
for a in((1.2,.5,2.5,.72,.78,.42,.06),(2.55,-.05,.66,1.35,.6,.38,.06),(-.02,.02,.6,1.1,.58,.36,.06),(3.7,.6,.85,.5,.38,.3,-.25),(-1.55,.55,.8,.48,.38,.28,.25),(-2.55,.75,.6,.42,.32,.25,.45)):house(*a)
tz=zat(2.2,1.45);lathe([(.34,0),(.27,1.9),(.33,1.92),(.33,1.98),(0,1.98)],hw,(2.2,1.45,tz-.05),48);lathe([(.28,.0),(.03,.26),(0,.27)],brass,(2.2,1.45,tz+2.2),48)
o=lathe([(0,0),(.16,0),(.16,.24),(0,.24)],emit('lh',(1,.62,.28),40),(2.2,1.45,tz+1.94),32);grp(o,'glow')
for k in range(8):tube([(2.2+.26*math.cos(k*.785),1.45+.26*math.sin(k*.785),tz+1.93),(2.2+.26*math.cos(k*.785),1.45+.26*math.sin(k*.785),tz+2.2)],.012,brass)
# lamp posts along the road, bathing huts, boat, pool ladder
L=0;pts=[]
for a,b in zip(PATH[:-1],PATH[1:]):
    d=np.hypot(*(b-a));t=0
    while L+d-t>=.95:
        t+=.95-L;L=0;p=a+(b-a)*t/d;n=np.array([-(b-a)[1],(b-a)[0]])/d;pts.append(p+n*.42)
    L+=d-t
for p in pts:
    if X0+.2<p[0]<X1 and Y0+.2<p[1]:
        tube([(p[0],p[1],.2),(p[0],p[1],1.35)],.022,brass);o=lathe([(.001,-.055),(.045,-.03),(.055,0),(.045,.03),(.001,.055)],emit('pl',(1,.55,.2),22),(p[0],p[1],1.40),16);grp(o,'glow')
for k in range(4):
    x,y=-3.95+k*.46,-1.75-.16*k;Z=1.12
    for a in(-1,1):
        for b in(-1,1):tube([(x+a*.12,y+b*.12,0),(x+a*.12,y+b*.12,Z)],.014,wal)
    box(x,y,Z+.15,.32,.32,.3,(rust,hw,mustard_)[k%3] if 0 else (rf if k%2 else hw),.0,.3);o=mesh('rr',[(-.2,-.2,0),(.2,-.2,0),(.2,.2,0),(-.2,.2,0),(0,-.2,.18),(0,.2,.18)],[(0,1,4),(2,3,5),(1,2,5,4),(3,0,4,5)],rf,loc=(x,y,Z+.3));o.rotation_euler[2]=.3
    o=box(x+.05,y-.165,Z+.14,.09,.012,.16,glow,0,.3);grp(o,'glow')
bo=lathe([(.001,0),(.10,.015),(.17,.07),(.20,.15),(.185,.15),(.15,.08),(.001,.05)],wal,(-.5,-5.3,zat(-.5,-5.3)+.0),40,2.0,.95);bo.rotation_euler[2]=.5
# round trees in dark felt
for x,y,s in((-.75,1.25,.34),(-.2,1.6,.44),(.5,1.7,.38),(3.2,1.7,.40),(-3.3,.3,.3),(5.0,.4,.28),(3.0,1.35,.3),(-1.9,1.3,.3),(4.3,1.3,.32)):
    lathe([(.001,-s*.5)]+[(s*.55*math.sin(math.pi*i/12),-s*.5*math.cos(math.pi*i/12)) for i in range(1,12)]+[(.001,s*.5)],mat('fe',(.05,.085,.05),.95,bump=.6,bs=40,sheen=.4),(x,y,zat(x,y)+s*.55),24)
for k in range(8):
    a=2*math.pi*k/8;P=(9.6*math.cos(a),-2.3+9.2*math.sin(a),5.4);r=.55;o=lathe([(.001,-r)]+[(r*math.sin(math.pi*i/12),-r*math.cos(math.pi*i/12)) for i in range(1,12)]+[(.001,r)],emit('l',(1,.60,.29),190),P,24);o.visible_camera=False;grp(o,f'l{k}')
if not TALL:finish((-1.2,-17.0,12.2),(-.05,-1.75,.25),31)
else:finish((-.6,-20.5,18.0),(.1,-2.3,.2),30,None,24*W/H)
