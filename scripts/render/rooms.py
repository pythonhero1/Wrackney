import bpy,math,sys,time
from mathutils import Vector
SP=int(sys.argv[1]);OUT=sys.argv[2];ROOM=sys.argv[3];JOBS=sys.argv[4].split(',')
import os;os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=SP;c.use_denoising=True;c.max_bounces=8;c.sample_clamp_indirect=5;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
L=lambda v:v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4
hx=lambda h:tuple(L(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(n,h,r=.8,b=0,s=20,w=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=hx(h);p.inputs['Roughness'].default_value=r
    N=t.nodes.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=s;N.inputs['Detail'].default_value=8;C=t.nodes.new('ShaderNodeTexCoord');M=t.nodes.new('ShaderNodeMapping');t.links.new(C.outputs['Object'],M.inputs[0]);t.links.new(M.outputs[0],N.inputs['Vector'])
    if w: M.inputs['Scale'].default_value=(1,.06,1) if w==1 else (.06,1,1)
    if b: B=t.nodes.new('ShaderNodeBump');B.inputs['Strength'].default_value=b;B.inputs['Distance'].default_value=.02;t.links.new(N.outputs['Fac'],B.inputs['Height']);t.links.new(B.outputs['Normal'],p.inputs['Normal'])
    if w:
        R=t.nodes.new('ShaderNodeValToRGB');a=hx(h);R.color_ramp.elements[0].color=tuple(x*.62 for x in a[:3])+(1,);R.color_ramp.elements[1].color=a;R.color_ramp.elements[0].position=.3;R.color_ramp.elements[1].position=.65;t.links.new(N.outputs['Fac'],R.inputs[0]);t.links.new(R.outputs[0],p.inputs['Base Color'])
    return m
def box(x0,x1,y0,y1,z0,z1,m,bev=.008,sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o

chalk=mat('c','F3EDE0',.9,.35,5);wood=mat('w','B08D62',.55,.1,14,1);frame=mat('f','F8F5EC',.5);lin=mat('l','F6F2E9',.95,.5,26);yel=mat('y','F2B90F',.9,.35,60);sea=mat('s','1F6E72',.95,.45,60);oak=mat('o','A47C4E',.5,.1,14,2);oakv=mat('ov','A47C4E',.5,.1,14);dark=mat('d','33464A',.5);brass=mat('br','C99A3C',.28);brass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
blush=mat('bl','E3B99B',.92,.35,5);blue=mat('bu','7FA6A8',.85,.25,6);deep=mat('dp','1B4C55',.75,.2,6);enam=mat('en','F8F6F0',.12);green=mat('gr','1F5C55',.25);jute=mat('ju','D9C6A0',1,.7,120);rope=mat('ro','CDB583',.9,.8,90);glow=mat('gl','FFF1D8',.5)
T=.55
def prism(o2,y0,y1,m,name='p'):
    n=len(o2);v=[(x,y0,z) for x,z in o2]+[(x,y1,z) for x,z in o2];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    e=bpy.data.meshes.new(name);e.from_pydata(v,[],f);e.materials.append(m);o=bpy.data.objects.new(name,e);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return o
def wall(outs,m,x0=-6,x1=6,z0=-.1,z1=4.5,xf=None):
    w=box(x0,x1,0,T,z0,z1,m,.0);w.modifiers.clear()
    for ol in outs:
        c_=prism(ol,-1,T+1,m,'cut');c_.hide_render=True;b=w.modifiers.new('b','BOOLEAN');b.object=c_;b.operation='DIFFERENCE';b.solver='EXACT'
        if xf: c_.parent=w
    b=w.modifiers.new('bv','BEVEL');b.width=.03;b.segments=4;b.limit_method='ANGLE';b.angle_limit=math.radians(50)
    for p in w.data.polygons:p.use_smooth=True
    e=w.modifiers.new('e','EDGE_SPLIT');e.split_angle=math.radians(35);return w
def ring(ol,t_,y0,y1,m):
    cx=sum(p[0] for p in ol)/len(ol);cz=sum(p[1] for p in ol)/len(ol);n=len(ol);inn=[]
    for i in range(n):
        a,b,c_=Vector(ol[i-1]),Vector(ol[i]),Vector(ol[(i+1)%n]);d1=(b-a).normalized();d2=(c_-b).normalized();nn=Vector((-d1.y-d2.y,d1.x+d2.x));nn.normalize()
        if nn.dot(Vector((cx,cz))-b)<0: nn=-nn
        inn.append(tuple(b+nn*t_/max(.5,abs(nn.dot(Vector((-d1.y,d1.x)))))))
    v=[(x,y,z) for y in(y0,y1) for x,z in ol]+[(x,y,z) for y in(y0,y1) for x,z in inn];f=[]
    for i in range(n):
        j=(i+1)%n;f+=[(i,j,2*n+j,2*n+i),(n+i,3*n+i,3*n+j,n+j),(2*n+i,2*n+j,3*n+j,3*n+i),(i,n+i,n+j,j)]
    e=bpy.data.meshes.new('r');e.from_pydata(v,[],f);e.materials.append(m);o=bpy.data.objects.new('r',e);sc.collection.objects.link(o);return o
rect=lambda x0,x1,z0,z1:[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
arch=lambda cx,w,z0,z1:[(cx-w/2,z0),(cx+w/2,z0)]+[(cx+w/2*math.cos(a*math.pi/28),z1-w/2+w/2*math.sin(a*math.pi/28)) for a in range(29)]
circ=lambda cx,cz,r_,n=72:[(cx+r_*math.cos(2*math.pi*i/n),cz+r_*math.sin(2*math.pi*i/n)) for i in range(n)]
fy=T-.14
def floor(m,x0=-6,x1=6,w=.26):
    for i in range(int((x1-x0)/w)): box(x0+i*w,x0+i*w+w-.006,-7.5,.05,-.12,0,m,.004)
def soft(o,st=.035):
    o.modifiers['b'].width=min(o.dimensions)*.42;o.modifiers['b'].segments=8;t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.45;s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=st;d.mid_level=.5;return o
def cyl(r,h,loc,m,r2=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(loc[0],loc[1],loc[2]+(h/2 if rot==(0,0,0) else 0)),rotation=rot);o=bpy.context.object;o.data.materials.append(m);b=o.modifiers.new('b','BEVEL');b.width=.006;b.segments=3;b.limit_method='ANGLE';[setattr(p,'use_smooth',len(p.vertices)==4) for p in o.data.polygons];return o
def lathe(pts,m,loc=(0,0,0),sc_=(1,1,1),n=96):
    k_=len(pts);v=[(r_*math.cos(2*math.pi*i/n),r_*math.sin(2*math.pi*i/n),z) for i in range(n) for r_,z in pts];f=[(i*k_+a,((i+1)%n)*k_+a,((i+1)%n)*k_+a+1,i*k_+a+1) for i in range(n) for a in range(k_-1)]
    e=bpy.data.meshes.new('l');e.from_pydata(v,[],f);e.materials.append(m);[setattr(p,'use_smooth',True) for p in e.polygons];o=bpy.data.objects.new('l',e);sc.collection.objects.link(o);o.location=loc;o.scale=sc_;return o
def tube(P,r_,m):
    c_=bpy.data.curves.new('t','CURVE');c_.dimensions='3D';c_.bevel_depth=r_;c_.bevel_resolution=6;s=c_.splines.new('POLY');s.points.add(len(P)-1)
    for p,q in zip(s.points,P):p.co=(*q,1)
    o=bpy.data.objects.new('t',c_);sc.collection.objects.link(o);c_.materials.append(m);return o
def pillow(x,y,z,w,h,d,m,rx,rz):
    import mathutils
    n=24;v=[];f=[]
    for s in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                u,q=i/n*2-1,j/n*2-1;e=(1-u**4)*(1-q**4);pin=1-.13*(u**4*q**4)-.04*(u*u*q*q)-.06*(1-abs(u)**2)*q**4-.06*(1-q**2)*u**4;v.append((u*w/2*pin,s*d/2*max(0,e)**.55,q*h/2*pin))
    k=(n+1)**2
    for s in(0,1):
        for i in range(n):
            for j in range(n):
                a=s*k+i*(n+1)+j;q=(a,a+1,a+n+2,a+n+1);f.append(q if s else q[::-1])
    me=bpy.data.meshes.new('p');me.from_pydata(v,[],f);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(rx,0,rz);return o

LAMPS=[]
def lamp(x,y,z,m=brass,e=14):
    cyl(.07,.015,(x,y,z),m);cyl(.008,.26,(x,y,z),m);g_=lathe([(.045,.36),(.125,.21)],glow,(x,y,z));LAMPS.append(((x,y,z+.27),e))
def stool(x,y,h=.45):
    cyl(.2,.05,(x,y,h-.03),oakv)
    for a in(0,2.1,4.2): cyl(.018,h,(x+.13*math.cos(a),y+.13*math.sin(a),0),oakv)
def bed(x0,x1,y0,y1,cover,head='r',throw=None):
    box(x0,x1,y0,y1,.12,.32,oak,.02);soft(box(x0+.05,x1-.05,y0+.05,y1-.05,.3,.56,lin));soft(box(x0-.03,x1-.4,y0-.06,y1+.06,.42,.68,cover),.09)
    if throw: soft(box(x0-.05,x0+.75,y0-.08,y1+.08,.6,.71,throw),.05)
    box(x1+.03,x1+.13,y0-.12,y1+.12,0,1.15,oak,.02);ym=(y0+y1)/2
    for q in(-1,1): pillow(x1-.2,ym+q*.48,.92,.8,.5,.2,lin,-.3,-1.57)
CAM=dict(w=((-.35,-5.6,1.45),(.2,0,1.3),32),t=((-.35,-6.6,1.5),(0,0,1.45),30))
if ROOM=='causeway':
    X,Z0,Z1=1.45,.52,2.32;o_=rect(-X,X,Z0,Z1);wall([o_],chalk);floor(wood);ring(o_,.06,fy,fy+.06,frame);box(-.03,.03,fy+.004,fy+.056,Z0,Z1,frame);box(-X,X,fy+.015,fy+.045,1.72,1.75,frame,.004);box(-X-.05,X+.05,-.1,T,Z0-.05,Z0+.004,oak,.012)
    soft(box(-X+.04,X-.04,-.06,.38,Z0,Z0+.11,yel));pillow(-1.12,.1,.86,.52,.46,.17,sea,-.25,1.15);pillow(-.88,.18,.83,.44,.38,.15,lin,-.35,.85);bed(.75,2.95,-3.55,-1.25,lin,throw=sea);stool(-1.95,-.7);cyl(.045,.09,(-1.92,-.67,.47),lin,.055);lamp(-2.05,-.8,.47)
    box(-3.0,-.35,-3.6,-1.15,0,.015,jute,.005);[box(-2.95,-.4,-3.35+i*.6,-3.25+i*.6,.012,.018,sea,.001) for i in range(4)];SIDE=chalk;H_=2.75;BEAM=oak
if ROOM=='pool':
    A=[arch(-.82,1.25,.22,2.5),arch(.82,1.25,.22,2.5)];wall(A,blush);floor(mat('tile','D9CDB8',.45,.1,8),w=.5)
    for i in range(16): box(-6,6,-7.5+i*.5,-7.5+i*.5+.005,-.001,.0012,mat('gt','A89B86',.9),.0005)
    for a_,cx in zip(A,(-.82,.82)): ring(a_,.055,fy,fy+.06,frame);box(cx-.02,cx+.02,fy+.01,fy+.05,.22,2.47,frame,.004);box(cx-.6,cx+.6,fy+.012,fy+.048,1.2,1.235,frame,.004)
    B_=[(0,.12),(.30,.13),(.40,.2),(.46,.36),(.49,.58),(.52,.615),(.545,.60),(.52,.57),(.50,.36),(.44,.16),(.33,.07),(0,.06)];o=lathe(B_[:6],enam,(0,-1.15,0),(1.75,.82,1));o=lathe(B_[5:],green,(0,-1.15,0),(1.75,.82,1));cyl(.9,.012,(0,-1.15,.44),mat('wa','8FC4C0',.05)).scale=(.86,.40,1)
    for a_ in(-1,1):
        for b_ in(-1,1): cyl(.03,.12,(a_*.55,-1.15+b_*.2,0),brass,.05)
    tube([(1.12,-.95,0),(1.12,-.95,.86),(1.10,-.97,.93),(1.0,-1.0,.95),(.86,-1.03,.92),(.84,-1.04,.86)],.02,brass);cyl(.03,.07,(1.12,-.95,.62),brass)
    box(-.5,.5,-1.62,-1.42,.60,.625,oak,.006).location.x=-.35;soft(box(-.95,-.6,-1.66,-1.38,.625,.66,lin));stool(-1.95,-1.35,.5);soft(box(-2.1,-1.8,-1.47,-1.22,.5,.6,lin));soft(box(-2.08,-1.82,-1.45,-1.24,.6,.68,yel))
    lamp(1.95,-.55,.55);cyl(.17,.55,(1.95,-.55,0),oakv,.14);bed(1.9,4.0,-4.6,-2.6,lin,throw=green);box(-1.4,1.4,-2.7,-1.95,0,.02,lin,.008);SIDE=blush;H_=3.0;BEAM=None
if ROOM=='loft':
    o_=circ(0,1.62,1.12);wall([o_],blue,z1=5);floor(wood);ring(o_,.075,fy,fy+.07,frame);box(-.022,.022,fy+.01,fy+.055,.52,2.72,frame,.004);box(-1.1,1.1,fy+.01,fy+.055,1.6,1.644,frame,.004)
    for s_ in(-1,1):
        for i in range(7):
            y=-.6-i*.85;tube([(s_*3.5,y,1.55),(0,y,4.0)],.055,oakv)
        e=prism([(0,4.05),(s_*3.9,1.32),(s_*4.0,1.40),(0,4.2)],-7,.1,frame);box(s_*3.35-.05,s_*3.35+.05,-7,.1,0,1.75,frame)
        for i in range(5): tube([(s_*(.68*i+.35),.0,4.05-.7*(.68*i+.35)-.05),(s_*(.68*i+.35),-6.5,4.05-.7*(.68*i+.35)-.05)],.012,mat('ln','D8D3C6',.8))
    tube([(-3.4,-1.45,2.0),(3.4,-1.45,2.0)],.0,oakv)
    for i in range(48): box(-3.4+i*.142,-3.4+i*.142+.136,-.02,.0,0,.46,deep,.004)
    box(-3.4,3.4,-.05,.0,.46,.5,deep,.006);bed(-.95+1.9,2.95+.2,-3.2,-1.1,lin,throw=yel);stool(.55,-.85);lamp(.55,-.85,.47)
    P=[(-2.3+.62*math.cos(a)*1.0,-1.55,0) for a in(0,)];o=lathe([(0,.18),(.4,.2),(.58,.34),(.62,.5),(.60,.52),(.5,.4),(.36,.3),(0,.27)],rope,(-1.75,-1.35,.0));soft(cyl(.42,.16,(-1.75,-1.35,.33),sea)) if 0 else None;pillow(-1.75,-1.35,.55,.7,.66,.26,sea,-1.1,.3);pillow(-1.68,-1.12,.78,.5,.44,.18,lin,-.4,.35)
    box(-2.9,.35,-3.9,-1.95,0,.02,jute,.008);SIDE=None;H_=None;BEAM=None
if ROOM=='lamp':
    floor(wood);SIDE=None;H_=2.7;BEAM=None;W_=2.5;an=math.radians(33)
    import mathutils
    for k_ in(-1,0,1):
        before=set(sc.objects);o_=rect(-W_/2+.12,W_/2-.12,.72,2.28);wall([o_],chalk,-W_/2-.02,W_/2+.02,z1=3);ring(o_,.05,fy,fy+.05,frame);box(-.018,.018,fy+.005,fy+.045,.72,2.28,frame,.004);box(-W_/2-.02,W_/2+.02,-.13,T-.05,.67,.722,oak,.01)
        for i in range(14): box(-W_/2+i*.18,-W_/2+i*.18+.174,-.02,.01,0,.66,deep,.004)
        new=[o for o in sc.objects if o not in before];bpy.context.view_layer.update()
        if k_:
            M=mathutils.Matrix.Translation((k_*W_/2,0,0))@mathutils.Matrix.Rotation(-k_*an,4,'Z')@mathutils.Matrix.Translation((k_*W_/2,0,0))
            for o in new:o.matrix_world=M@o.matrix_world
    cyl(1.55,.03,(0,-2.3,0),jute);cyl(1.12,.24,(.0,-2.35,.08),oakv);o=lathe([(0,.62),(.9,.62),(1.04,.58),(1.08,.46),(1.04,.32),(0,.30)],lin,(0,-2.35,0));o=lathe([(0,.70),(.88,.70),(1.06,.64),(1.13,.5),(1.11,.36)],yel,(0,-2.35,.0));o.modifiers.new('d','DISPLACE').strength=.0
    pillow(-.42,-2.95,.92,.74,.5,.2,lin,-.45,.12);pillow(.42,-2.95,.92,.74,.5,.2,lin,-.45,-.12);pillow(0,-2.72,.86,.5,.36,.16,sea,-.5,0)
    # telescope
    cx,cy=1.95,-1.35
    for a in(.4,2.5,4.6): tube([(cx+.42*math.cos(a),cy+.42*math.sin(a),0),(cx,cy,1.15)],.018,oakv)
    d_=Vector((-.35,1,.12)).normalized();c0=Vector((cx,cy,1.25))
    for r_,a,b in((.055,-.5,.35),(.068,.3,.62),(.035,-.68,-.5)): tube([tuple(c0+d_*a),tuple(c0+d_*b)],r_,brass)
    stool(-1.75,-1.75);lamp(-1.75,-1.75,.47);CAM=dict(w=((0,-6.3,1.75),(0,0,1.32),30),t=((0,-7.0,1.75),(0,0,1.4),32))
if SIDE:
    box(-3.45,-3.35,-8,.1,-.1,3.4,SIDE);box(3.3,3.4,-8,.1,-.1,3.4,SIDE)
if H_: box(-6,6,-8,.6,H_,H_+.1,chalk)
if BEAM: [box(-3.4,3.4,-.7-i*.8,-.56-i*.8,H_-.15,H_+.01,BEAM,.01) for i in range(8)]
pend=None
def area(n_,loc,rot,sx,sy,e,c_):
    a=bpy.data.lights.new(n_,'AREA');a.shape='RECTANGLE';a.size=sx;a.size_y=sy;a.energy=e;a.color=c_;o=bpy.data.objects.new(n_,a);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.visible_camera=False;return o
s=bpy.data.lights.new('s','SUN');s.energy=6.5;s.color=(1,.88,.70);s.angle=.012;so=bpy.data.objects.new('s',s);sc.collection.objects.link(so);so.rotation_euler=Vector((.62,-1,-.72)).to_track_quat('-Z','Y').to_euler()
day=[so,area('w',(0,1.1,1.45),(-math.pi/2,0,0),4.5 if ROOM=='lamp' else 3.4,2.2,150,(.82,.93,1)),area('f',(0,-6.8,2.3),(math.radians(70),0,0),4,4,60,(1,.95,.88))]
night=[area('m',(0,1.1,1.6),(-math.pi/2,0,0),3.4,2.2,9,(.35,.55,1)),area('nf',(0,-6.5,2.4),(math.radians(65),0,0),3,3,17,(1,.72,.45))]
for p_,e in LAMPS:
    l=bpy.data.lights.new('p','POINT');l.energy=e*1.6;l.color=(1,.66,.34);l.shadow_soft_size=.05;o=bpy.data.objects.new('p',l);sc.collection.objects.link(o);o.location=p_;night.append(o)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];sc.render.film_transparent=True
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
r=sc.render;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';c.max_bounces=6;K=float(os.environ.get('K','1'))
for J in JOBS:
    fm,st=J.split('-');n_=st=='night'
    for o in day:o.hide_render=n_
    for o in night:o.hide_render=not n_
    b=glow.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=hx('FFCB86');b.inputs['Emission Strength'].default_value=4.5 if n_ else 0
    bg.inputs[0].default_value=hx('2A4474' if n_ else 'CFE2EA');bg.inputs[1].default_value=.05 if n_ else .35;sc.view_settings.exposure=1.1 if n_ else .35
    loc,to,lens=CAM[fm];co.location=loc;cam.sensor_fit='HORIZONTAL' if fm=='w' else 'VERTICAL';cam.sensor_width=cam.sensor_height=36;cam.lens=lens;co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    r.resolution_x,r.resolution_y=[int(v*K) for v in((1920,1200) if fm=='w' else (960,1600))];r.filepath=f'{OUT}/{ROOM}-{J}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('ROOM',ROOM,J,round(time.time()-t0,1),flush=True)
