# Small modelling helpers for the food. Used by table.py.
import bpy,math,sys,time
from mathutils import Vector
SP=int(sys.argv[1]);OUT=sys.argv[2];ROOM=sys.argv[3];JOBS=sys.argv[4].split(',')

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
