# crossing.py KIND(dry|wet) OUT W H SPP   the whole way over, seen from the water
exec(open('kit.py').read())
import numpy as np
rg=np.random.default_rng(5);WET=KIND=='wet';WL=.98 if WET else .04
def vnn(x,y,s):
    r=np.random.default_rng(s).random((256,256));xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:r[a%256,b%256]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
fb=lambda x,y,s,o=5:sum((vnn(x*2**i,y*2**i,s+i)-.5)*.5**i for i in range(o))
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def ground(x,y):
    main=1.25*ss(13.2,8.6,x+fb(y*.3,x*.1,4)*1.5)*ss(-7.5,-2.5,y+fb(x*.3,y*.2,7)*2)*(1+.10*fb(x*.5,y*.5,9))
    isl=(2.5+1.9*ss(34,38,x))*ss(29.6,33.4,x+fb(y*.5,x*.4,12)*1.6)*ss(-6.5,-1.2,y+fb(x*.45,y*.3,14)*3)*(1+.22*fb(x*.45,y*.45,15))
    sand=-.10+fb(x*.16,y*.12,20)*.55+.02*np.sin(x*7+fb(x,y,22)*5)
    d=np.abs(y-fb(x*.12,x*0,31,2)*1.2);road=.50*ss(1.75,1.15,d)*ss(8,10,x)*ss(36,33,x)
    return np.maximum(np.maximum(main,isl),np.maximum(sand,road))
xs=np.linspace(-8,50,1500);ys=np.linspace(-26,18,560);gx,gy=np.meshgrid(xs,ys);z=ground(gx,gy);z=np.where(gy<-9,np.minimum(z,-.12),z);n1,n2=gx.shape
v=np.stack([gx,gy,z],-1).reshape(-1,3);i=np.arange(n1*n2).reshape(n1,n2);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
land=mat('land',(.075,.058,.045),.8,var=.5,vs=.7,bump=.8,bs=3,coat=.05);me=D.meshes.new('g');me.from_pydata(v.tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(land);link(D.objects.new('g',me))
gz=lambda x,y:float(ground(np.array([float(x)]),np.array([float(y)]))[0]);ry=lambda x:float(fb(np.array([x*.12]),np.array([0.]),31,2)[0]*1.2)
sea=mat('sea',(.006,.020,.026),.05,spec=.6);N=sea.node_tree.nodes;L=sea.node_tree.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,1.8,1);t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.1;t.inputs['Detail'].default_value=7;b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.30;b.inputs['Distance'].default_value=.16;L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],t.inputs['Vector']);L.new(t.outputs[0],b.inputs['Height']);L.new(b.outputs[0],N['Principled BSDF'].inputs['Normal'])
quad([(-260,-58,WL),(300,-58,WL),(300,260,WL),(-260,260,WL)],sea)
# stones and weed along both sides of the road
rk=[mat(f'rk{k}',c,.45,var=.5,vs=2,bump=.8,bs=5,coat=.2) for k,c in enumerate(((.13,.115,.10),(.09,.08,.072),(.035,.05,.02)))]
for k in range(520):
    x=rg.uniform(10.5,33.5);s=-1 if k%5 else 1;r=.10+rg.random()*.20;y=ry(x)+s*(1.35+rg.random()*.75);o=lathe([(.001,-r*.6)]+[(r*(1+.18*math.sin(i*2.3+k))*math.sin(math.pi*i/8),-r*.62*math.cos(math.pi*i/8)) for i in range(1,8)]+[(.001,r*.6)],rk[k%3],(x,y,max(-.1,.46-(abs(y-ry(x))-1.2)*.75)),12,1.25,.9);o.rotation_euler=(rg.normal()*.3,rg.normal()*.3,rg.random()*6)
lampm=emit('pl',(1,.50,.18),62);oakp=mat('oakp',(.09,.055,.035),.7,var=.4,vs=5,bump=.6,bs=20)
def post(x,y,z,h=1.95):
    tube([(x,y,z-.6),(x+.02,y,z+h)],.055,oakp);tube([(x+.02,y,z+h-.03),(x+.12,y,z+h+.16),(x+.30,y,z+h+.12)],.016,bronze,True);c=(x+.30,y,z+h-.12)
    lathe([(.001,.19),(.03,.18),(.10,.11),(.10,.10),(0,.10)],bronze,c,20);lathe([(0,-.15),(.09,-.15),(.09,-.13),(0,-.13)],bronze,c,20)
    o=lathe([(.001,-.10)]+[(.07*math.sin(math.pi*k/8),-.10*math.cos(math.pi*k/8)) for k in range(1,8)]+[(.001,.10)],lampm,c,16);grp(o,'lamps')
x=12.6
while x<33:post(x,ry(x)+1.35,.42);x+=2.5
wallm=mat('wm',(.50,.42,.33),.85,bump=.6,bs=5,var=.2);roof=mat('roof',(.045,.038,.042),.7,bump=.4,bs=14);win=emit('win',(1,.50,.17),8)
def house(x,y,L_,W_,h,rh,n,fl,z=None,ph=.95,wd=.42,wh=.72):
    z=gz(x,y)-.1 if z is None else z;P=[(-L_/2,-W_/2,-1.2),(L_/2,-W_/2,-1.2),(L_/2,W_/2,-1.2),(-L_/2,W_/2,-1.2),(-L_/2,-W_/2,h),(L_/2,-W_/2,h),(L_/2,W_/2,h),(-L_/2,W_/2,h),(-L_/2,0,h+rh),(L_/2,0,h+rh)];mesh('h',P,[(0,1,5,4),(1,2,6,9,5),(2,3,7,6),(3,0,4,8,7)],wallm,loc=(x,y,z));e=.14
    o=mesh('r',[(-L_/2-e,-W_/2-e,h-.12),(L_/2+e,-W_/2-e,h-.12),(L_/2+e,0,h+rh+.04),(-L_/2-e,0,h+rh+.04),(L_/2+e,W_/2+e,h-.12),(-L_/2-e,W_/2+e,h-.12)],[(0,1,2,3),(3,2,4,5)],roof,loc=(x,y,z));o.modifiers.new('s','SOLIDIFY').thickness=.08
    for l in range(fl):
        for j in range(n):o=box(x-L_/2+L_*(j+.5)/n,y-W_/2-.02,z+ph+l*1.45,wd,.03,wh,win,0);grp(o,'lamps')
    return z
# mainland: chapel, car, gate, board and bell
z0=house(2.6,1.0,3.6,2.2,1.75,1.45,3,1,None,.95,.26,.85);box(.35,1.0,z0+1.4,1.15,1.15,3.6,wallm,.02);mesh('sp',[(-.68,-.68,0),(.68,-.68,0),(.68,.68,0),(-.68,.68,0),(0,0,2.0)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],roof,loc=(.35,1.0,z0+3.2));o=box(.35,.41,z0+2.55,.26,.03,.6,win,0);grp(o,'lamps');box(.35,1,z0+5.45,.05,.05,.5,brass,0);box(.35,1,z0+5.52,.26,.05,.05,brass,0)
cx,cy=6.7,-1.3;cz=gz(cx,cy)-.02;red=mat('car',(.33,.045,.02),.22,coat=1,spec=.6);dark=mat('dk',(.012,.012,.014),.25,coat=.6)
o=box(cx,cy,cz+.50,2.5,1.15,.46,red,.17);o.modifiers['b'].segments=6;o=box(cx+.12,cy,cz+.86,1.35,1.0,.46,red,.17);o.modifiers['b'].segments=6;o=box(cx+.12,cy-.012,cz+.88,1.10,1.0,.25,dark,.06);box(cx+.12,cy-.515,cz+.88,.05,.03,.28,red,0)
for a in(-.78,.78):
    for b in(-.52,.52):
        o=lathe([(0,-.08),(.25,-.08),(.27,-.05),(.27,.05),(.25,.08),(0,.08)],dark,(cx+a,cy+b,cz+.27),28);o.rotation_euler=(math.pi/2,0,0);o=lathe([(0,0),(.13,0),(.12,.03),(0,.04)],brass,(cx+a,cy+b-.085,cz+.27),24);o.rotation_euler=(math.pi/2,0,0)
box(cx-1.28,cy,cz+.36,.07,1.1,.08,brass,.02);box(cx+1.28,cy,cz+.36,.07,1.1,.08,brass,.02)
for b in(-.4,.4):lathe([(0,0),(.11,0),(.10,.05),(0,.06)],wax,(cx-1.27,cy+b,cz+.56),20).rotation_euler=(0,-math.pi/2,0)
bx,by=10.35,-1.35;bz=gz(bx,by)-.05
for a in(-.72,.72):box(bx+a,by,bz+1.0,.11,.11,2.2,oakp,.01)
box(bx,by-.03,bz+1.45,1.62,.08,1.0,mat('bd',(.05,.13,.13),.6,var=.2),.02);box(bx,by-.03,bz+2.02,1.85,.22,.07,oakp,.01)
def text(s,x,y,z,size,m):
    c=D.curves.new('t','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.extrude=.004;ff='young.ttf'
    if os.path.exists(ff):c.font=D.fonts.load(ff)
    o=link(D.objects.new('t',c));o.location=(x,y,z);o.rotation_euler=(math.pi/2,0,0);c.materials.append(m);return o
wt=emit('wt',(1,.80,.52),1.5)
for s,z_,q in(('ROAD UNDER' if WET else 'ROAD OPEN',1.60,.25),('ring the bell' if WET else 'until midnight',1.24,.19)):grp(text(s,bx,by-.08,bz+z_,q,wt),'lamps')
o=lathe([(.001,-.05),(.05,0),(.001,.05)],emit('sl',(1,.55,.22),75),(bx,by-.42,bz+2.12),16);grp(o,'lamps');tube([(bx,by,bz+2.05),(bx,by-.2,bz+2.32),(bx,by-.42,bz+2.18)],.014,bronze,True)
qx=12.0;qz=gz(qx,-1.2);tube([(qx,-1.2,qz-.4),(qx,-1.2,qz+2.0)],.06,oakp);tube([(qx-.05,-1.2,qz+1.95),(qx+.45,-1.2,qz+1.95)],.04,oakp);lathe([(.001,.20),(.06,.19),(.10,.10),(.12,.02),(.18,-.08),(.175,-.09),(.0,-.06)],brass,(qx+.38,-1.2,qz+1.70),40);tube([(qx+.38,-1.2,qz+1.62),(qx+.38,-1.2,qz+1.2)],.01,rust)
for k in range(9):
    x=8.0+k*.26;tube([(x,.9,gz(x,.9)-.2),(x,.9,gz(x,.9)+.75)],.035,oakp)
for q in(.3,.62):tube([(7.9,.9,gz(8,.9)+q),(10.2,.9,gz(10,.9)+q)],.025,oakp)
# trees bent by the wind
tm=mat('tm',(.022,.035,.018),.95,bump=1,bs=9,var=.5)
for x,y,s in((-2.4,2,1.5),(5.0,3.6,1.1),(-4.6,.6,1.2),(8.6,3.4,.8),(36.5,4.4,1.1),(44.6,2.5,1.0)):
    g=gz(x,y);tube([(x,y,g-.2),(x+.15*s,y,g+.8*s),(x+.45*s,y,g+1.3*s)],.07*s,oakp,True)
    for k in range(5):cushion(x+.45*s+rg.normal()*.38*s,y+rg.normal()*.3*s,g+(1.5+rg.random()*.55)*s,1.3*s,1.1*s,.85*s,tm,0,rg.random()*3,2.2)
# the hotel and the lighthouse
house(38.4,.4,6.2,2.6,3.05,1.5,6,2);house(34.3,.7,2.4,2.1,1.9,1.1,3,1);house(42.6,.8,2.2,2.2,2.0,1.1,2,1)
lz=gz(44.6,1.6);lathe([(.78,-1),(.56,4.3),(.76,4.38),(.76,4.55),(0,4.55)],wallm,(44.6,1.6,lz),40);o=lathe([(0,0),(.42,0),(.42,.62),(0,.62)],emit('lh',(1,.62,.28),40),(44.6,1.6,lz+4.55),24);grp(o,'lamps');lathe([(.64,0),(.04,.6),(0,.6)],roof,(44.6,1.6,lz+5.17),32)
for k in range(7):post(31.6+k*.55,-1.1-.06*k,gz(31.6+k*.55,-1.1)-.0,1.0) if k%2==0 else None
if WET:
    x,y=24.6,-4.2;h_=mat('hull',(.36,.07,.025),.35,coat=.6,var=.2);n=40;V=[];F=[];S=((0,-.02),(.45,0),(.8,.12),(.97,.30),(1.0,.42),(.95,.42),(.88,.28),(.70,.12),(.0,.06))
    for r,zz in S:
        for i in range(n):a=2*math.pi*i/n;cx_,sy=math.cos(a),math.sin(a);V.append((r*1.45*math.copysign(abs(cx_)**.9,cx_),r*.52*sy,zz+.16*abs(cx_)**3*r))
    for j in range(len(S)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    mesh('boat',V,F,h_,True,(x,y,WL-.10))
    for a in(-.5,.35):box(x+a,y,WL+.18,.2,.9,.04,wood,.01)
    # a rower in a yellow coat
    coat=mat('coat',(.62,.33,.03),.6,coat=.2);cushion(x+.30,y,WL+.52,.36,.44,.72,coat,0,0,2.4);cushion(x+.27,y,WL+1.0,.25,.25,.29,coat,0,0,2.1);tube([(x+.2,y-.2,WL+.62),(x-.05,y-.42,WL+.52),(x-.18,y-.5,WL+.46)],.06,coat,True);tube([(x-.1,y-.35,WL+.52),(x-.75,y-1.35,WL-.05)],.022,wood);tube([(x-.1,y+.35,WL+.52),(x-.75,y+1.35,WL-.05)],.022,wood)
    tube([(x-1.3,y,WL+.3),(x-1.3,y,WL+1.05)],.02,bronze);o=lathe([(.001,-.11),(.08,-.04),(.08,.04),(.001,.11)],emit('bl',(1,.55,.2),80),(x-1.3,y,WL+1.16),20);grp(o,'lamps')
# evening sky, a cool sky above, and a low glow
sk=D.materials.new('sk');sk.use_nodes=True;N=sk.node_tree.nodes;L=sk.node_tree.links;N.clear();ou=N.new('ShaderNodeOutputMaterial');em=N.new('ShaderNodeEmission');g=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=2;mr.inputs['From Max'].default_value=26;cr=N.new('ShaderNodeValToRGB');E=cr.color_ramp.elements
R=[(0,(.95,.30,.075)),(.10,(.78,.17,.075)),(.26,(.36,.075,.10)),(.50,(.10,.038,.11)),(1,(.014,.018,.062))] if not WET else [(0,(.045,.12,.16)),(.10,(.030,.085,.125)),(.26,(.017,.050,.090)),(.50,(.009,.026,.058)),(1,(.004,.010,.030))]
E[0].position=R[0][0];E[0].color=(*R[0][1],1);E[1].position=1;E[1].color=(*R[-1][1],1)
for p,c in R[1:-1]:e=E.new(p);e.color=(*c,1)
nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.05;nz.inputs['Detail'].default_value=6;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,1,3.2);L.new(g.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],nz.inputs['Vector']);ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=9;ad.inputs[2].default_value=-4.5;L.new(nz.outputs[0],ad.inputs[0]);a2=N.new('ShaderNodeMath');L.new(g.outputs['Position'],sp.inputs[0]);L.new(sp.outputs[2],a2.inputs[0]);L.new(ad.outputs[0],a2.inputs[1]);L.new(a2.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],em.inputs[0]);em.inputs[1].default_value=1.15;L.new(em.outputs[0],ou.inputs[0])
o=quad([(-300,150,-3),(340,150,-3),(340,150,120),(-300,150,120)],sk);grp(o,'sky')
o=quad([(-60,-60,40),(110,-60,40),(110,60,40),(-60,60,40)],emit('top',(.30,.42,.85),.75 if not WET else .45));o.visible_camera=False;o.visible_glossy=False;grp(o,'sky')
o=quad([(-20,-45,14),(60,-45,14),(60,-30,24),(-20,-30,24)],emit('front',(1,.46,.30) if not WET else (.3,.5,.75),.95 if not WET else .42));o.visible_camera=False;o.visible_glossy=False;grp(o,'sky')
sc.cycles.use_light_tree=True
cam_h=2.5
def hook(s,*a):s.camera.data.shift_y=.0365;s.camera.data.clip_end=1000
bpy.app.handlers.render_pre.append(hook)
finish((22.4,-60,cam_h),(22.4,0,cam_h),36*60/51.5,None)
import os;sys.stdout.flush();os._exit(0)
