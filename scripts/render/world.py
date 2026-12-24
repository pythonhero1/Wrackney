import bpy,math,sys,time,numpy as np
from mathutils import Vector
import os,json
W=H=int(sys.argv[1]);SP=int(sys.argv[2]);OUT=sys.argv[3];VIEWS=sys.argv[4].split(',');STATES=sys.argv[5].split(',')
os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=SP;c.use_denoising=True;c.max_bounces=4;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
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
NX,NY=(1700,1700);X0,X1,Y0,Y1=-20,20,-15,25
xs=np.linspace(X0,X1,NX);ys=np.linspace(Y0,Y1,NY);gx,gy=np.meshgrid(xs,ys);z,m,dc,du,q=field(gx,gy)
gyz,gxz=np.gradient(z,ys,xs);sl=np.hypot(gyz,gxz)
def zat(x,y): return float(z[int(np.clip((y-Y0)/(Y1-Y0)*(NY-1)+.5,0,NY-1)),int(np.clip((x-X0)/(X1-X0)*(NX-1)+.5,0,NX-1))])
n1=fbm(gx*1.3,gy*1.3,81);n2=fbm(gx*6,gy*6,91)
mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
col=mix(hx('B79E74'),hx('E9D6AE'),ss(-.2,.75,z+n1*.5));col=mix(col,hx('8F8E74'),ss(-.4,-1.6,z)*.7)
rock=mix(hx('7C776C'),hx('CBBFA6'),np.clip(.5+n1*1.1+.4*np.sin(z*15+n1*4),0,1));rock=mix(rock,hx('4F5536'),ss(1.15,.75,z+n2*.4)*.85)
col=mix(col,rock,np.clip(ss(.45,1.0,sl)*ss(-.14,.0,m),0,1))
gr=mix(hx('5F7F3E'),hx('A9B25A'),np.clip(.5+n1*1.5+n2*.35,0,1));gr=mix(gr,hx('C9B871'),ss(.12,.4,n2+n1*.6)*.6)
col=mix(col,gr,ss(.95,.45,sl)*ss(1.25,1.6,z+n2*.25))
ston=mix(hx('A39C8B'),hx('CFC6B1'),np.clip(.5+n2*.8+.22*np.sin(gx*31+gy*9)*np.sin(gy*31-gx*9),0,1));col=mix(col,ston,ss(.33,.27,dc))
col=mix(col,hx('E2D3AE'),ss(.17,.12,du)*ss(.7,.9,z));col=mix(col,ston,ss(.36,.3,q)*ss(-.06,.0,q)*(z>.3));col=mix(col,hx('BFD6C4'),(q<0)*1.)
v=np.stack([gx,gy,z],-1).reshape(-1,3).astype('f4');i=np.arange(NX*NY).reshape(NY,NX);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
me=bpy.data.meshes.new('t');me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',[True]*len(f))
a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([col.reshape(-1,3),np.ones((len(v),1))],1).astype('f4').ravel())
T=bpy.data.objects.new('t',me);sc.collection.objects.link(T)
def mat(n,h=None,r=.8,bump=0,bs=8):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=r
    if h: b.inputs['Base Color'].default_value=(*hx(h),1)
    if bump:
        o=t.nodes.new('ShaderNodeTexCoord');N=t.nodes.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=bs;N.inputs['Detail'].default_value=8;B=t.nodes.new('ShaderNodeBump');B.inputs['Strength'].default_value=bump;B.inputs['Distance'].default_value=.05;t.links.new(o.outputs['Object'],N.inputs['Vector']);t.links.new(N.outputs['Fac'],B.inputs['Height']);t.links.new(B.outputs['Normal'],b.inputs['Normal'])
    return M
M=mat('ground',None,.9,.55,9);at=M.node_tree.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';M.node_tree.links.new(at.outputs['Color'],M.node_tree.nodes['Principled BSDF'].inputs['Base Color']);me.materials.append(M)
chalk=mat('chalk','F4EFE2',.8,.12,30);slate=mat('slate','4E5F63',.6);
_t=slate.node_tree;_o=_t.nodes.new('ShaderNodeTexCoord');_b=_t.nodes.new('ShaderNodeTexBrick');_b.inputs['Scale'].default_value=1;_b.inputs['Brick Width'].default_value=.075;_b.inputs['Row Height'].default_value=.045;_b.inputs['Mortar Size'].default_value=.004;_b.inputs['Color1'].default_value=(*hx('46575C'),1);_b.inputs['Color2'].default_value=(*hx('62757A'),1);_b.inputs['Mortar'].default_value=(*hx('28363A'),1)
_t.links.new(_o.outputs['Object'],_b.inputs['Vector']);_t.links.new(_b.outputs['Color'],_t.nodes['Principled BSDF'].inputs['Base Color'])
yel=mat('yel','F6C21C',.45);glass=mat('glass','20363A',.12);wood=mat('wood','8A6B48',.8);tree=mat('tree','55763F',.9);tree2=mat('tree2','7F964C',.9);lit=mat('lit','FFD79A',.4);lampm=mat('lampm','F6C21C',.4);rk=mat('rk','7F796B',.95,.8,6);whi=mat('whi','FFFFFF',.5)
def mesh(n,v,f,mt,loc=(0,0,0),rot=0):
    e=bpy.data.meshes.new(n);e.from_pydata(v,[],f);e.update();e.materials.append(mt);o=bpy.data.objects.new(n,e);sc.collection.objects.link(o);o.location=loc;o.rotation_euler[2]=rot;return o
def box(sx,sy,sz,loc,mt,rot=0,o=(0,0,0)):
    X,Y,Z=sx/2,sy/2,sz;v=[(a*X+o[0],b*Y+o[1],k*Z+o[2]) for k in(0,1) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    return mesh('b',v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt,loc,rot)
terr=mat('te','B5653F',.8)
def cyl(r,h,loc,mt,n=40,r2=None,at=None):
    r2=r if r2 is None else r2;o=(0,0,0)
    if at: loc,rt,o=at
    else: rt=0
    v=[(o[0]+r*math.cos(2*math.pi*i/n),o[1]+r*math.sin(2*math.pi*i/n),o[2]) for i in range(n)]+[(o[0]+r2*math.cos(2*math.pi*i/n),o[1]+r2*math.sin(2*math.pi*i/n),o[2]+h) for i in range(n)]
    q=mesh('c',v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n))],mt,loc,rt)
    for f_ in q.data.polygons: f_.use_smooth=len(f_.vertices)==4
    return q
ston_=mat('st','B9B09C',.9,.5,18);DOORS=[]
wl=[mat('wl%d'%k,'20363A',.1) for k in range(3)]
def window(p,rot,xx,yy,z,w=.115,h=.165):
    box(w+.035,.022,h+.035,p,whi,rot,(xx,yy-.002,z-.017));box(w,.014,h,p,wl[int(rng.integers(0,3))],rot,(xx,yy-.012,z));box(.009,.012,h,p,whi,rot,(xx,yy-.019,z));box(w,.012,.009,p,whi,rot,(xx,yy-.019,z+h*.52));box(w+.06,.045,.016,p,ston_,rot,(xx,yy-.015,z-.03))
def house(x,y,L,D,wh,rh,rot=0,storeys=1,door=True,z0=None,chim=True):
    zz=(zat(x,y) if z0 is None else z0)-.03;p=(x,y,zz);X,Y=L/2,D/2
    mesh('h',[(-X,-Y,0),(X,-Y,0),(X,Y,0),(-X,Y,0),(-X,-Y,wh),(X,-Y,wh),(X,Y,wh),(-X,Y,wh),(-X,0,wh+rh),(X,0,wh+rh)],[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7)],chalk,p,rot)
    e=.05;k=rh/Y;t=.045
    for s in(-1,1):
        yy=s*(Y+e);zl=wh-e*k;v=[(-X-e,yy,zl),(X+e,yy,zl),(X+e,0,wh+rh),(-X-e,0,wh+rh)];v+=[(a,b,c+t) for a,b,c in v];mesh('r',v,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],slate,p,rot)
    n=max(2,int(L/.27))
    for fl in range(storeys):
        for j in range(n):
            xx=-X+L*(j+.5)/n;isd=door and fl==0 and j==n//2
            if isd:
                box(.17,.03,.285,p,whi,rot,(xx,-Y-.005,0));box(.125,.02,.25,p,yel,rot,(xx,-Y-.016,.01));box(.05,.01,.05,p,lit,rot,(xx,-Y-.026,.17));box(.26,.13,.035,p,ston_,rot,(xx,-Y-.07,-.01))
                for q in(-1,1): box(.03,.03,.05,p,lampm,rot,(xx+q*.125,-Y-.02,.2))
                DOORS.append((p,rot,xx,-Y-.12,.24))
            else: window(p,rot,xx,-Y,.13+fl*.33)
    for s in(-1,1): box(.02,.165,.225,p,whi,rot,(s*(X+.001),0,wh-.13));box(.02,.13,.19,p,wl[0],rot,(s*(X+.008),0,wh-.115));box(.012,.01,.19,p,whi,rot,(s*(X+.02),0,wh-.115))
    if chim: box(.12,.12,.3,p,chalk,rot,(X*.55,.0,wh+rh-.1));box(.15,.15,.03,p,ston_,rot,(X*.55,0,wh+rh+.19));cyl(.03,.07,(0,0,0),terr,12,.025,(p,rot,(X*.55,0,wh+rh+.21)))
house(1.2,.5,2.5,.72,.78,.42,.06,2);house(2.55,-.05,.66,1.35,.6,.38,.06,1,False,chim=False);house(-.02,.02,.6,1.1,.58,.36,.06,1,False,chim=False)
house(3.7,.6,.85,.5,.38,.3,-.25);house(-1.55,.55,.8,.48,.38,.28,.25);house(-2.55,.75,.6,.42,.32,.25,.45);house(4.45,1.05,.62,.42,.34,.26,-.5)
# look-out tower
tz=zat(2.2,1.35)
def cyl_(r,h,loc,mt,n=40,r2=None):
    r2=r if r2 is None else r2;v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),0) for i in range(n)]+[(r2*math.cos(2*math.pi*i/n),r2*math.sin(2*math.pi*i/n),h) for i in range(n)]
    return mesh('c',v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n))],mt,loc)
cyl(.3,1.75,(2.2,1.35,tz-.1),chalk,r2=.25);cyl(.31,.05,(2.2,1.35,tz+1.65),chalk);cyl(.27,.2,(2.2,1.35,tz+1.94),yel,r2=.02)
for k_ in range(14): cyl(.008,.1,(2.2+.29*math.cos(k_*.4488),1.35+.29*math.sin(k_*.4488),tz+1.7),whi,6)
for k_ in range(8): box(.012,.012,.24,(2.2+.2*math.cos(k_*.785),1.35+.2*math.sin(k_*.785),tz+1.7),whi)
cyl(.305,.14,(2.2,1.35,tz+.72),yel,40,.297);cyl(.1,.16,(2.2,1.35,tz+1.74),lampm,20)
for zz in(.5,1.0,1.4): box(.08,.02,.14,(2.2,1.35-.29+.02*zz,tz+zz),glass)
# marker posts along the causeway
L=0;last=None;POSTS=[]
for a,b in zip(PATH[:-1],PATH[1:]):
    d=np.hypot(*(b-a));t=0
    while L+d-t>=1.15:
        t+=1.15-L;L=0;p=a+(b-a)*t/d;nrm=np.array([-(b-a)[1],(b-a)[0]])/d;pp=p+nrm*.36
        cyl(.03,1.05,(pp[0],pp[1],.4),chalk,10);cyl(.034,.2,(pp[0],pp[1],1.27),yel,10);cyl(.02,.045,(pp[0],pp[1],1.47),lampm,10);POSTS.append((pp[0],pp[1],1.5))
    L+=d-t
# pool deck details
px,py,pa,pb=POOL

# bathing huts in the cove
for k in range(4):
    x,y=-3.75+k*.33,-1.75-.13*k;z0=1.14;[box(.022,.022,1.1,(x,y,z0-1.1),wood,.35,(a_*.09,b_*.09,0)) for a_ in(-1,1) for b_ in(-1,1)];box(.3,.36,.025,(x,y,z0-.01),wood,.35,(0,-.05,0));box(.18,.012,.02,(x,y,z0-.55),wood,.35,(0,-.09,0));house(x,y,.22,.24,.24,.12,.35,0,False,z0+.02,False);box(.09,.02,.17,(x+.035,y-.115,z0+.02),yel if k%2 else glass,.35)
def ico(name,mt,seed,rough):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1);o=bpy.context.object;e=o.data;p=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',p);p=p.reshape(-1,3);s=1+rough*(fbm(p[:,0]*1.6+p[:,2]*2+20,p[:,1]*1.6-p[:,2]+20,seed,4));p*=s[:,None];e.vertices.foreach_set('co',p.ravel());e.materials.append(mt);e.polygons.foreach_set('use_smooth',[True]*len(e.polygons));o.hide_render=True;return e
R=[ico('r',rk,s,1.4) for s in(3,4,5)]
def leaves(mt,seed,n=1500):
    g=np.random.default_rng(seed);d=g.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];d[:,2]=np.abs(d[:,2])*1.05-.25
    lump=1+.32*np.sin(d[:,0]*5+seed)*np.cos(d[:,1]*4.3)+.16*np.sin(d[:,2]*9);p=d*(g.uniform(.72,1,n)**.5*lump)[:,None]
    a=g.normal(size=(n,3));a-=d*(a*d).sum(1)[:,None]*.55;a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(d,a);b/=np.linalg.norm(b,axis=1)[:,None]+1e-6;s0=g.uniform(.06,.115,n)[:,None]
    v=np.stack([p-a*s0,p+b*s0*.55+d*s0*.2,p+a*s0,p-b*s0*.55+d*s0*.2],1).reshape(-1,3);f=np.arange(n*4).reshape(-1,4)
    e=bpy.data.meshes.new('lf');e.from_pydata(v.tolist(),[],f.tolist());e.materials.append(mt);return e
B=[leaves(mt,s) for mt,s in((tree,6),(tree2,7),(tree,8))]
def tuft(mt,seed,n=26):
    g=np.random.default_rng(seed);v=[];f=[]
    for k in range(n):
        x,y=g.normal(size=2)*.45;an=g.random()*6.28;h=g.uniform(.6,1.2);lx,ly=g.normal(size=2)*.35;c,q=math.cos(an)*.07,math.sin(an)*.07;i=len(v);v+=[(x-c,y-q,0),(x+c,y+q,0),(x+lx*.4+c*.6,y+ly*.4+q*.6,h*.6),(x+lx*.4-c*.6,y+ly*.4-q*.6,h*.6),(x+lx,y+ly,h)];f+=[(i,i+1,i+2,i+3),(i+3,i+2,i+4)]
    e=bpy.data.meshes.new('tf');e.from_pydata(v,[],f);e.materials.append(mt);return e
gm=[mat('g1','7F9B49',.95),mat('g2','A3AA55',.95),mat('g3','C7B671',.95)];G=[tuft(m_,k) for k,m_ in enumerate(gm)]
def put(e,x,y,zz,s): o=bpy.data.objects.new('i',e);sc.collection.objects.link(o);o.location=(x,y,zz);o.scale=s;o.rotation_euler=(rng.random()*.6,rng.random()*.6,rng.random()*6)
bld=lambda x,y:(abs(x-1.2)<1.9 and -.9<y<1.15) or any(np.hypot(x-a,y-b)<.62 for a,b in((3.7,.6),(-1.55,.55),(-2.55,.75),(4.45,1.05),(2.2,1.35)))
g=lambda A,x,y:A[int((y-Y0)/(Y1-Y0)*(NY-1)),int((x-X0)/(X1-X0)*(NX-1))]
n=0
while n<330:
    x,y=rng.uniform(-6,7),rng.uniform(-5,5)
    if -.14<g(m,x,y)<.05 and g(dc,x,y)>.5 and g(q,x,y)>.35 and g(du,x,y)>.35: s=min(.26,rng.lognormal(-2.35,.55));put(R[n%3],x,y,g(z,x,y),(s,s*.8,s*.7));n+=1
n=0
while n<620:
    x,y=rng.uniform(-6,7),rng.uniform(-4,5)
    if g(z,x,y)>1.7 and g(sl,x,y)<.6 and g(du,x,y)>.3 and not bld(x,y) and np.hypot(x-.75,y+1.4)>.85 and np.hypot(x+.55,y+.7)>.6 and fbm(np.array(x*.8),np.array(y*.8),101)>.02: s=rng.uniform(.05,.17);put(B[n%3],x,y,g(z,x,y)+s*.4,(s*1.2,s,s*.9));n+=1
n=0;tr=0
while n<9000 and tr<90000:
    tr+=1;x,y=rng.uniform(-6,7),rng.uniform(-4,5)
    if g(z,x,y)>1.55 and g(sl,x,y)<1.1 and g(du,x,y)>.17 and not bld(x,y): s=rng.uniform(.028,.06);k=int(rng.choice(3,p=(.5,.3,.2)));o=bpy.data.objects.new('t',G[k]);sc.collection.objects.link(o);o.location=(x,y,g(z,x,y)-.004);o.scale=(s,s,s);o.rotation_euler=(0,0,rng.random()*6);n+=1
def flower(x,y): 
    s=.02;put(ico_y,x,y,g(z,x,y)+.05,(s,s,s))
ico_y=ico('fy',yel,3,.2);ico_w=ico('fw',whi,3,.2)
for k in range(420):
    x,y=rng.uniform(-4,6),rng.uniform(-3,3)
    if g(z,x,y)>1.7 and g(sl,x,y)<.6 and not bld(x,y) and g(du,x,y)>.17 and fbm(np.array(x*1.3),np.array(y*1.3),131)>.08: put(ico_y if rng.random()<.6 else ico_w,x,y,g(z,x,y)+.045,(.013,.013,.013))
def bench(x,y,rot):
    p=(x,y,zat(x,y))
    for k in range(3): box(.34,.03,.012,p,wood,rot,(0,-.04+k*.036,.09))
    for k in range(2): box(.34,.012,.03,p,wood,rot,(0,.065,.12+k*.04))
    for q in(-1,1): box(.015,.11,.09,p,wood,rot,(q*.14,0,0));box(.015,.015,.19,p,wood,rot,(q*.14,.06,0))
for a_ in((-.55,-.35,.35),(-.55,-1.0,.9),(3.55,-.35,-.2),(-2.3,.1,.5)): bench(*a_)
for a_,b_ in zip(UP[:-1],UP[1:]):
    d_=b_-a_;l_=np.hypot(*d_);
    for q in(-1,1):
        w_=a_+np.array([-d_[1],d_[0]])/l_*q*.2
        if w_[0]>-1.9: s=rng.uniform(.035,.055);put(R[int(rng.integers(3))],w_[0],w_[1],zat(*w_)+.01,(s,s,s*.7))
for q in(0,1): cyl(.008,.34,(px-pa+.16+q*.1,py+pb-.02,.55),whi,8)
for k in range(4): box(.1,.012,.012,(px-pa+.21,py+pb-.02,.58+k*.07),whi)
for x,y,s in((-.75,1.15,.34),(-.3,1.5,.42),(.35,1.6,.36),(3.1,1.6,.38),(-3.3,.2,.3),(5.0,.2,.28),(2.95,1.15,.3)):
    zz=zat(x,y);cyl(.04,.4,(x,y,zz-.05),wood,10)
    for k in range(8): put(B[k%3],x+rng.normal()*s*.5+.08,y+rng.normal()*s*.45,zz+.42+rng.random()*s*.75,(s*.5,s*.46,s*.36))
box(400,400,.01,(0,0,-3.23),M)
def sun(rot,e,cx,ang): l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=cx;l.angle=ang;o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=rot

sun((math.radians(52),0,math.radians(-62)),4.2,(1,.93,.80),.012);DAY=[bpy.data.objects[-1]] if 0 else [o for o in sc.objects if o.type=='LIGHT']
def pt(x,y,z_,e,r=.03,c_=(1,.62,.28)):
    l=bpy.data.lights.new('n','POINT');l.energy=e;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('n',l);sc.collection.objects.link(o);o.location=(x,y,z_);return o
sun((math.radians(48),0,math.radians(38)),.34,(.55,.72,1),.03)
NIGHT=[o for o in sc.objects if o.type=='LIGHT' and o not in DAY]
for p,rot,x,y,z_ in DOORS: c_,q=math.cos(rot),math.sin(rot);NIGHT.append(pt(p[0]+c_*x-q*y,p[1]+q*x+c_*y,p[2]+z_+.1,2.4))
for x,y,z_ in POSTS: NIGHT.append(pt(x,y,z_+.05,1.3))
NIGHT.append(pt(2.2,1.35,tz+2.05,5,.1,(1,.8,.5)))
for x,y,z_,e in((1.2,-.95,3.0,4),(-.6,-.9,2.5,4),(3.4,-.1,3.2,4),(-1.9,.05,2.6,3),(px,py,.35,5),(-3.2,-2.3,1.7,2.5)): NIGHT.append(pt(x,y,z_,e*.8,.12))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
def emi(m_,h_,e): b=m_.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*hx(h_),1);b.inputs['Emission Strength'].default_value=e
def state(st):
    n_=st=='night'
    for o in DAY:o.hide_render=n_
    for o in NIGHT:o.hide_render=not n_
    bg.inputs[0].default_value=(*hx('24406E' if n_ else 'BFD9EA'),1);bg.inputs[1].default_value=.17 if n_ else .85
    for k,m_ in enumerate(wl): emi(m_,'FFB45C',(3.2,5.5,.25)[k] if n_ else 0)
    emi(lit,'FFC46B',5 if n_ else 0);emi(lampm,'FFC04D',16 if n_ else 0);sc.view_settings.exposure=1.0 if n_ else .25
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.clip_end=900
r=sc.render;r.resolution_x=W;r.resolution_y=H;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';r.use_persistent_data=True
vl=sc.view_layers[0];vl.use_pass_z=True;vl.use_pass_position=True;sc.use_nodes=True;t=sc.node_tree;rl=t.nodes.get('Render Layers') or t.nodes.new('CompositorNodeRLayers');fo=t.nodes.new('CompositorNodeOutputFile');fo.format.file_format='OPEN_EXR';fo.format.color_depth='32';t.links.new(rl.outputs['Position'],fo.inputs[0])
cp=t.nodes.get('Composite') or t.nodes.new('CompositorNodeComposite');t.links.new(rl.outputs['Image'],cp.inputs['Image']);r.image_settings.file_format='PNG'
V=json.load(open('views.json'))
for vn_ in VIEWS:
    loc,to,lens=V[vn_]['loc'],V[vn_]['to'],V[vn_]['lens'];co.location=loc;cam.lens=lens;co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
    json.dump(dict(m=[list(q)[:3] for q in co.matrix_world][:3],loc=loc,lens=lens),open(f'{OUT}/{vn_}.json','w'))
    for st in STATES:
        state(st);fo.base_path=f'{OUT}/{vn_}_pos';fo.mute=st!='day';c.samples=SP if st=='day' else int(SP*1.5);r.filepath=f'{OUT}/{vn_}-{st}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('VIEW',vn_,st,round(time.time()-t0,1),flush=True)
