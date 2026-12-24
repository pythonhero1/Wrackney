exec(open('kit.py').read())
import numpy as np
rg=np.random.default_rng(3)
def vnn(x,y,s):
    r=np.random.default_rng(s).random((256,256));xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:r[a%256,b%256]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
fb=lambda x,y,s,o=5:sum((vnn(x*2**i,y*2**i,s+i)-.5)*.5**i for i in range(o))
road=lambda y:.9*math.sin(y*.055+.2)-.18+.0009*y*y   # centre of the road at distance y
rv=np.vectorize(road);HW=1.45
# sand either side, falling away from the road, with ripples and pools
ys=np.concatenate([np.linspace(-7.5,14,420),np.linspace(14.1,90,300)]);xs=np.concatenate([np.linspace(-60,-7,70),np.linspace(-6.9,6.9,520),np.linspace(7,60,70)]);gx,gy=np.meshgrid(xs,ys);d=np.abs(gx-rv(gy))
h=-.16-.30*np.clip((d-HW)/4.5,0,1)+fb(gx*.22,gy*.16,1)*.42+.020*np.sin((gy*1.0+gx*.35+fb(gx*.5,gy*.5,45,3)*2.6)*13)*np.clip((d-HW)/.8,0,1)+fb(gx*2.2,gy*2.2,9,4)*.03
h=np.where(d<HW+.15,-.16,h);v=np.stack([gx,gy,h],-1).reshape(-1,3);NY,NX=gx.shape;i=np.arange(NX*NY).reshape(NY,NX);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
sand=mat('sand',(.17,.115,.075),.34,var=.45,vs=.55,bump=.25,bs=26,coat=.3);me=D.meshes.new('s');me.from_pydata(v.tolist(),[],f.tolist());me.update();me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(sand);link(D.objects.new('s',me))
# hand laid stones: rounded, wet, never quite level
cob=[mat(f'cob{k}',c,.24,var=.4,vs=3,bump=.35,bs=14,coat=.35) for k,c in enumerate(((.15,.125,.105),(.20,.165,.13),(.105,.095,.09)))]
SM=[]
for k in range(5):
    n=9;P=[];F=[]
    for b in range(n+1):
        for a in range(n+1):
            u,w=a/n*2-1,b/n*2-1;e=max(abs(u),abs(w));z=math.sqrt(max(0,1-(abs(u)**5+abs(w)**5)*.96));P.append((u*.5,w*.5,z*.115+.012*math.sin(u*3+k)*math.cos(w*3-k)))
    for b in range(n):
        for a in range(n):q=b*(n+1)+a;F.append((q,q+1,q+n+2,q+n+1))
    for c in range(3):
        m=D.meshes.new('st');m.from_pydata(P,[],F);m.polygons.foreach_set('use_smooth',[True]*len(F));m.materials.append(cob[c]);SM.append(m)
y=-6.8;row=0
while y<46:
    dy=.30+rg.random()*.05;x=-HW+rg.random()*.1
    while x<HW:
        wd=.24+rg.random()*.22;o=link(D.objects.new('c',SM[int(rg.integers(15))]));cx=road(y)+x+wd/2;o.location=(cx,y,-.115+rg.normal()*.009);o.scale=(wd*.985,dy*.97,1);o.rotation_euler=(rg.normal()*.03,rg.normal()*.03,rg.normal()*.035-.05);x+=wd
    y+=dy;row+=1
quad([(-1.6+road(0),-7,-.10),(1.6+road(0),-7,-.10),(1.6+road(0),14,-.10),(-1.6+road(0),14,-.10)],sand) if 0 else None
# kerb rocks with weed
weed=mat('weed',(.035,.05,.018),.45,var=.5,vs=6,bump=.9,bs=30,coat=.3);rk=mat('rk',(.11,.10,.09),.5,var=.5,vs=2,bump=.8,bs=5)
for k in range(150):
    y=-6+52*(k/150)**1.5;s=(-1)**k;r=.10+rg.random()*.17;x=road(y)+s*(HW+.12+rg.random()*.5);n=14
    o=lathe([(.001,-r*.6)]+[(r*(1+.18*math.sin(i*2.3+k))*math.sin(math.pi*i/9),-r*.62*math.cos(math.pi*i/9)) for i in range(1,9)]+[(.001,r*.6)],weed if k%3==0 else rk,(x,y,-.13),n,1.2,.85);o.rotation_euler=(rg.normal()*.3,rg.normal()*.3,rg.random()*6)
# lamp posts down the left side
LP=[];oakp=mat('oakp',(.10,.06,.038),.7,var=.4,vs=5,bump=.7,bs=20);y=1.6
while y<46:
    x=road(y)-HW-.42;lean=rg.normal()*.012;tube([(x,y,-.5),(x+lean,y,1.95)],.062,oakp);tube([(x-.0,y,-.25),(x+lean*.4,y,.35+rg.random()*.15)],.075,weed);tube([(x+lean,y,1.93),(x+lean+.12,y,2.12),(x+lean+.30,y,2.08)],.014,iron_ if 0 else bronze,True)
    c=(x+lean+.30,y,1.86);LP.append(c)
    lathe([(.001,.17),(.03,.165),(.085,.10),(.085,.095),(.0,.095)],bronze,c,24);lathe([(.0,-.135),(.08,-.135),(.08,-.115),(0,-.115)],bronze,c,24)
    for a in range(4):tube([(c[0]+.072*math.cos(a*1.571+.5),y+.072*math.sin(a*1.571+.5),c[2]-.12),(c[0]+.072*math.cos(a*1.571+.5),y+.072*math.sin(a*1.571+.5),c[2]+.1)],.006,bronze)
    o=lathe([(.001,-.075)]+[(.052*math.sin(math.pi*k/10),-.075*math.cos(math.pi*k/10)) for k in range(1,10)]+[(.001,.075)],emit('pl',(1,.52,.20),70),c,20);grp(o,'posts');y+=4.4
# the island at the far end, with the hotel lit
isl=mat('isl',(.035,.045,.035),.95,bump=.6,bs=2,var=.4,vs=.5);IX=road(50)+1.5
gx,gy=np.meshgrid(np.linspace(-34,34,260),np.linspace(-11,14,100));r=np.hypot(gx/27,gy/11)+fb(gx*.12+5,gy*.2,60)*.5;hh=5.2*np.clip(1-r,0,1)**.55*(1+.35*fb(gx*.11,gy*.1,70)+.25*np.clip(gx/20,-1,1))+fb(gx*.6,gy*.6,80)*.7-.35;v=np.stack([gx+IX+4,gy+62,hh],-1).reshape(-1,3);n1,n2=gx.shape;i=np.arange(n1*n2).reshape(n1,n2);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);me=D.meshes.new('i');me.from_pydata(v.tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(isl);link(D.objects.new('i',me))
hw=mat('hw',(.62,.52,.40),.8);rf=mat('rf',(.06,.06,.07),.7);win=emit('win',(1,.50,.17),9)
def hs(x,y,z,L,W_,h,rh,n,fl):
    P=[(-L/2,-W_/2,-1),(L/2,-W_/2,-1),(L/2,W_/2,-1),(-L/2,W_/2,-1),(-L/2,-W_/2,h),(L/2,-W_/2,h),(L/2,W_/2,h),(-L/2,W_/2,h),(-L/2,0,h+rh),(L/2,0,h+rh)];mesh('h',P,[(0,1,5,4),(1,2,6,9,5),(2,3,7,6),(3,0,4,8,7)],hw,loc=(x,y,z));e=.25
    mesh('r',[(-L/2-e,-W_/2-e,h-.2),(L/2+e,-W_/2-e,h-.2),(L/2+e,0,h+rh),(-L/2-e,0,h+rh)],[(0,1,2,3)],rf,loc=(x,y,z-.0))
    box(x+L*.32,y,z+h+rh,.55,.5,1.3,hw,.0)
    for l in range(fl):
        for j in range(n):
            o=box(x-L/2+L*(j+.5)/n,y-W_/2-.03,z+.95+l*1.75,.5,.03,.85,win,0);grp(o,'posts')
hs(IX+3.2,57,3.7,9.5,3.4,3.9,1.9,7,2);hs(IX-3.4,57.5,3.3,3.6,3.2,2.5,1.5,3,1);hs(IX+9.6,57.5,3.8,3.2,3,2.3,1.4,2,1);hs(IX-10,59,2.4,3,2.6,1.9,1.2,2,1)
lathe([(1.15,-1),(.85,8.2),(1.12,8.3),(1.12,8.6),(0,8.6)],hw,(IX+7.4,60,4.4),40);o=lathe([(0,0),(.6,0),(.6,1.0),(0,1.0)],emit('lh',(1,.62,.28),40),(IX+7.4,60,13.0),24);grp(o,'posts');lathe([(.95,0),(.05,.9),(0,.9)],rf,(IX+7.4,60,14.0),32)
# light: warm afterglow low behind the island, blue from above, a carried lantern at six places
o=mesh('dusk',[(-70,96,-2),(45,96,-2),(45,96,15),(-70,96,15)],[(0,1,2,3)],emit('dusk',(1,.36,.13),2.2));o.visible_camera=False;grp(o,'dusk')
o=mesh('sky',[(-80,-30,38),(80,-30,38),(80,95,38),(-80,95,38)],[(0,1,2,3)],emit('sky',(.35,.55,1),.62));o.visible_camera=False;grp(o,'sky')
LY=[.4,3.2,7.0,12.5,20.5,33.0]
for k,y in enumerate(LY):
    r=.10;o=lathe([(.001,-r)]+[(r*math.sin(math.pi*i/10),-r*math.cos(math.pi*i/10)) for i in range(1,10)]+[(.001,r)],emit('hl',(1,.52,.20),110 if k<3 else 150),(road(y)+.25,y,.78),20);o.visible_camera=False;grp(o,f'l{k}')
EX=dict(LY=LY,lan=[[road(y)+.25,y,.78] for y in LY],posts=[list(p) for p in LP],cen=[road(y) for y in range(0,50)],IX=IX)
if not TALL:finish((road(-5)+.35,-5.2,1.55),(road(9)-.35,9,1.42),27,EX)
else:finish((road(-5)+.25,-5.2,1.62),(road(9)+.05,9,1.25),30,EX,24*W/H)
