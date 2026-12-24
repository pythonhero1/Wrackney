import bpy,math,sys,random,time,os
from mathutils import Vector
# room.py out w h samples [t]   -> multilayer exr with one light group per source
OUT,W,H,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);TALL=len(sys.argv)>5
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data;C=bpy.context
def link(o):sc.collection.objects.link(o);return o
def mat(n,col,rough=.6,metal=0,bump=0,bs=8,var=0,vs=2.,coat=0,spec=.5,sheen=0,trans=0,det=8):
    m=D.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=N['Principled BSDF']
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Specular IOR Level'].default_value=spec;p.inputs['Sheen Weight'].default_value=sheen;p.inputs['Subsurface Weight'].default_value=trans
    tc=N.new('ShaderNodeTexCoord')
    if var:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=vs;t.inputs['Detail'].default_value=det;t.inputs['Roughness'].default_value=.62;L.new(tc.outputs['Object'],t.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB');a=tuple(c*(1-var) for c in col);b=tuple(min(1,c*(1+var)) for c in col);r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].color=(*b,1);L.new(t.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],p.inputs['Base Color'])
        q=N.new('ShaderNodeMapRange');q.inputs['To Min'].default_value=max(0.03,rough*(1-var));q.inputs['To Max'].default_value=min(1,rough*(1+var));L.new(t.outputs['Fac'],q.inputs['Value']);L.new(q.outputs['Result'],p.inputs['Roughness'])
    if bump:
        t2=N.new('ShaderNodeTexNoise');t2.inputs['Scale'].default_value=bs;t2.inputs['Detail'].default_value=10;L.new(tc.outputs['Object'],t2.inputs['Vector']);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.03;L.new(t2.outputs['Fac'],b.inputs['Height']);L.new(b.outputs['Normal'],p.inputs['Normal'])
    return m
def mesh(n,v,f,m,smooth=False,loc=(0,0,0)):
    d=D.meshes.new(n);d.from_pydata(v,[],f);d.update();o=link(D.objects.new(n,d));o.location=loc;d.materials.append(m)
    if smooth:
        for p in d.polygons:p.use_smooth=True
    return o
def box(x,y,z,w,d,h,m,bev=.01,rot=0,n='b'):
    a,b,c=w/2,d/2,h/2;v=[(i*a,j*b,k*c) for i in(-1,1) for j in(-1,1) for k in(-1,1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mesh(n,v,f,m,loc=(x,y,z));o.rotation_euler[2]=rot
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
def lathe(prof,m,loc,seg=96,sx=1,sy=1,n='l',sub=0):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg):a=2*math.pi*i/seg;v.append((r*math.cos(a)*sx,r*math.sin(a)*sy,z))
    for j in range(len(prof)-1):
        for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    o=mesh(n,v,f,m,True,loc)
    if sub:o.modifiers.new('s','SUBSURF').render_levels=sub
    return o
def tube(P,r,m,bez=False,n='t'):
    c=D.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=24;s=c.splines.new('BEZIER' if bez else 'POLY')
    if bez:
        s.bezier_points.add(len(P)-1)
        for b,p in zip(s.bezier_points,P):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    else:
        s.points.add(len(P)-1)
        for b,p in zip(s.points,P):b.co=(*p,1)
    o=link(D.objects.new(n,c));c.materials.append(m);return o
def emit(n,col,s):
    m=D.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;o=N.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0]);return m

plaster=mat('plaster',(.34,.255,.21),.82,bump=.5,bs=3.2,var=.22,vs=1.3)
stone=mat('floor',(.10,.092,.09),.13,var=.55,vs=2.6,bump=.05,bs=5,coat=.25)
tubm=mat('tub',(.55,.50,.44),.42,bump=.12,bs=16,var=.16,vs=5,coat=.15)
tubin=tubm
bronze=mat('bronze',(.20,.125,.07),.34,1,var=.25,vs=9)
brass=mat('brass',(.80,.52,.22),.2,1,var=.15,vs=14)
wood=mat('wood',(.17,.085,.045),.38,var=.35,vs=3,bump=.08,bs=30,coat=.2)
linen=mat('linen',(.72,.66,.57),.95,bump=.4,bs=120,sheen=.4)
rust=mat('rust',(.42,.12,.045),.95,bump=.5,bs=90,sheen=.5)
wax=mat('wax',(.85,.75,.6),.5,trans=.5)
soap=mat('water',(.02,.05,.05),.03,spec=.6)

# ---- window wall with a wide arch, 0.55 deep
AW,SP,SILL,TOP=2.62,1.35,.42,3.02   # half width, spring height, sill, crown
def arch(k,n=72):  # outline from right sill up and over to left sill; k grows it
    P=[(AW+k,SILL-k),(AW+k,SP)]
    for i in range(1,n):
        a=math.pi*i/n;e=2.25;c,s=math.cos(a),math.sin(a);P.append(((AW+k)*math.copysign(abs(c)**(2/e),c),SP+(TOP+k-SP)*abs(s)**(2/e)))
    return P+[(-AW-k,SP),(-AW-k,SILL-k)]
def ring(k0,y0,k1,y1,m,n='ring',closed=True):
    a,b=arch(k0),arch(k1);N=len(a);v=[(x,y0,z) for x,z in a]+[(x,y1,z) for x,z in b];f=[]
    for i in range(N if closed else N-1):j=(i+1)%N;f.append((i,j,N+j,N+i))
    return mesh(n,v,f,m,True)
def wall():
    a=arch(0);N=len(a);X,Z0,Z1=5.2,-.02,4.2
    def out(x,z):  # push to rectangle border
        cx,cz=0,1.5;dx,dz=x-cx,z-cz;t=min(X/abs(dx) if dx else 1e9,((Z1-cz)/dz if dz>0 else (Z0-cz)/dz) if dz else 1e9);return cx+dx*t,cz+dz*t
    b=[out(*p) for p in a];v=[];f=[];K=26
    for k in range(K+1):
        t=(k/K)**1.6
        for (x,z),(u,w) in zip(a,b):v.append((x+(u-x)*t,0,z+(w-z)*t))
    for k in range(K):
        for i in range(N):j=(i+1)%N;f.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i))
    # corners of the rectangle
    c=len(v);v+=[(-X,0,Z0),(X,0,Z0),(X,0,Z1),(-X,0,Z1)]
    f+=[]
    mesh('wall',v,f,plaster)
    for s in(-1,1):mesh('c',[(s*X*.6,.004,Z1-1.6),(s*X,.004,Z1-1.6),(s*X,.004,Z1),(s*X*.6,.004,Z1)],[(0,1,2,3)],plaster)
wall();ring(0,0,0,.62,plaster,'reveal')
box(0,.24,SILL-.035,AW*2+.16,.86,.075,wood,.018)   # deep sill
# frame
FY=.50
ring(0,FY-.05,-.055,FY-.05,bronze);ring(-.055,FY-.05,-.055,FY+.04,bronze);ring(0,FY+.04,-.055,FY+.04,bronze)
def topz(x):
    e=2.25;return SP+(TOP-SP)*max(0,1-(abs(x)/AW)**e)**(1/e)
for x in(-.88,.88):box(x,FY,(SILL+topz(x))/2,.045,.07,topz(x)-SILL,bronze,.008)
# ---- room shell
def quad(v,m):return mesh('q',v,[(0,1,2,3)],m)
X=4.3;Y=-6.2
quad([(-6,1,0),(6,1,0),(6,Y,0),(-6,Y,0)],stone)
quad([(-X,.1,0),(-X,Y,0),(-X,Y,4.2),(-X,.1,4.2)],plaster);quad([(X,.1,0),(X,Y,0),(X,Y,4.2),(X,.1,4.2)],plaster)
quad([(-6,Y,0),(6,Y,0),(6,Y,4.2),(-6,Y,4.2)],plaster);quad([(-6,1,3.72),(6,1,3.72),(6,Y,3.72),(-6,Y,3.72)],plaster)
for y in(-.9,-2.3,-3.7,-5.1):box(0,y,3.62,9,.2,.24,wood,.02)
# floor joints: big slabs
j=mat('joint',(.03,.028,.028),.6)
for i in range(-4,5):box(i*1.1+.3,-2.6,.0005,.006,7.2,.003,j,0)
for i in range(6):box(0,.6-i*1.1,.0005,10,.006,.003,j,0)

# ---- stone bath, slightly turned
bx,by=.98,-1.62
def bath():
    prof=[(.0,.02),(.60,.02),(.66,.04),(.735,.14),(.80,.34),(.845,.56),(.862,.612),(.86,.632),(.845,.642),(.822,.638),(.802,.62),(.775,.5),(.72,.28),(.62,.15),(.4,.12),(0,.115)]
    o=lathe(prof,tubm,(bx,by,0),128,1.13,.58,'bath',2);o.rotation_euler[2]=math.radians(-9)
    w=lathe([(0,.50),(.772,.50)],soap,(bx,by,0),128,1.13,.58,'bw');w.rotation_euler[2]=math.radians(-9)
bath()
# floor tap
tx,ty=bx+.62,by+.62
tube([(tx,ty,0),(tx,ty,.93)],.017,brass);tube([(tx,ty,.93),(tx-.02,ty-.02,1.02),(tx-.1,ty-.13,1.06),(tx-.19,ty-.25,1.01),(tx-.2,ty-.27,.95)],.017,brass,True)
lathe([(0,0),(.07,0),(.07,.012),(.02,.02)],brass,(tx,ty,0));tube([(tx-.07,ty,.80),(tx+.07,ty,.80)],.012,brass);tube([(tx-.05,ty-.03,.74),(tx-.14,ty-.12,.62),(tx-.1,ty-.1,.40),(tx-.02,ty-.02,.52)],.006,brass,True)
# board across the bath: candle, book, glass
br=math.radians(-9)
def on(px,py):return bx+px*math.cos(br)-py*math.sin(br),by+px*math.sin(br)+py*math.cos(br)
x_,y_=on(-.42,0);box(x_,y_,.664,.2,1.06,.026,wood,.006,br)
x_,y_=on(-.42,.12);box(x_,y_,.688,.13,.19,.022,rust,.003,br+.2)
# folded towel over the edge
# ---- stool with towels
sx,sy=-.72,-1.5
lathe([(0,.0),(.13,0),(.135,.02),(.115,.18),(.12,.3),(.165,.4),(.17,.42),(0,.425)],wood,(sx,sy,0))
for i,(w,m) in enumerate([(.27,linen),(.255,linen),(.24,rust)]):
    o=box(sx+.01*i,sy,.452+i*.056,w,w*.8,.052,m,.024,.3+.12*i);o.modifiers.new('s','SUBSURF').render_levels=2
# ---- lounge chair at the left, back to us
def cushion(x,y,z,w,d,h,m,rx=0,rz=0,pw=3.2):
    n=40;v=[];f=[]
    for j in range(n+1):
        a=-math.pi/2+math.pi*j/n
        for i in range(n*2):
            b=2*math.pi*i/(n*2);e=lambda q:math.copysign(abs(q)**(2/pw),q);v.append((w/2*e(math.cos(a))*e(math.cos(b)),d/2*e(math.cos(a))*e(math.sin(b)),h/2*e(math.sin(a))))
    for j in range(n):
        for i in range(n*2):f.append((j*n*2+i,j*n*2+(i+1)%(n*2),(j+1)*n*2+(i+1)%(n*2),(j+1)*n*2+i))
    o=mesh('cu',v,f,m,True,(x,y,z));o.rotation_euler=(rx,0,rz);t=D.textures.new('w','CLOUDS');t.noise_scale=.35;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=.035;q.mid_level=.5;return o
cx,cy,cr=-2.35,-1.75,math.radians(-28)
def ch(px,py):return cx+px*math.cos(cr)-py*math.sin(cr),cy+px*math.sin(cr)+py*math.cos(cr)
a=ch(0,0);cushion(a[0],a[1],.36,.82,.80,.24,rust,0,cr)
a=ch(0,-.40);cushion(a[0],a[1],.68,.84,.24,.72,rust,math.radians(14),cr)
for s in(-1,1):
    a=ch(s*.45,-.05);cushion(a[0],a[1],.44,.17,.82,.36,rust,0,cr)
    for t in(-.32,.32):a=ch(s*.38,t);tube([(a[0],a[1],0),(a[0],a[1],.26)],.02,wood)
a=ch(.08,-.2);cushion(a[0],a[1],.60,.44,.17,.40,linen,math.radians(20),cr+.15,2.6)
# ---- sill things: shells, bottle, books
gl=D.materials.new('glass');gl.use_nodes=True;p=gl.node_tree.nodes['Principled BSDF'];p.inputs['Transmission Weight'].default_value=1;p.inputs['Roughness'].default_value=.05;p.inputs['Base Color'].default_value=(.55,.8,.72,1);p.inputs['IOR'].default_value=1.3
lathe([(0,0),(.055,0),(.06,.02),(.06,.13),(.05,.17),(.018,.2),(.018,.27),(.024,.28)],gl,(-1.65,.16,SILL+.003))
for i,(w,m) in enumerate([(.24,rust),(.22,wood),(.2,linen)]):box(1.72+.01*i,.12,SILL+.018+i*.03,w,.16,.027,m,.004,.2*i-.2)
lathe([(0,0),(.05,.0),(.075,.03),(.08,.07),(.06,.11),(.035,.125),(.04,.13)],tubm,(1.74,.12,SILL+.095))

# ---- lights. each one belongs to a light group
vl=sc.view_layers[0]
def grp(o,g):
    if g not in [x.name for x in vl.lightgroups]:
        bpy.ops.scene.view_layer_add_lightgroup(name=g)
    o.lightgroup=g
globe=emit('globe',(1,.56,.24),1);LG=[]
def pendant(x,y,z,r,g):
    o=lathe([(0.001,-r)]+[(r*math.sin(math.pi*i/24),-r*math.cos(math.pi*i/24)) for i in range(1,24)]+[(0.001,r)],globe.copy(),(x,y,z),64,n='globe');o.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value=13*(.17/r)**1.2;grp(o,g)
    lathe([(0,0),(.05,0),(.052,.05),(.02,.075),(.008,.08)],brass,(x,y,z+r-.012));tube([(x,y,z+r),(x,y,3.7)],.005,bronze);return o
G=[(-2.62,-.95,2.06,.19),(-1.98,-1.35,2.52,.13),(2.36,-1.5,1.98,.16)]
if TALL:G=[(-.42,-1.3,2.62,.12),(9,-1.3,2.5,.1),(1.62,-1.25,2.3,.15)]
pendant(*G[0],'lampa');pendant(*G[1],'lampa');pendant(*G[2],'lampb')
# candle flames on the bath board
fl=emit('fl',(1,.5,.16),170)
for (px,py,h) in[(-.42,-.30,.10),(-.45,-.19,.06)]:
    x_,y_=on(px,py);lathe([(0,0),(.03,0),(.03,h),(.0,h-.006)],wax,(x_,y_,.678));o=lathe([(0.001,0),(.007,.012),(.008,.022),(.004,.042),(.0005,.056)],fl,(x_,y_,.678+h+.006),24);grp(o,'candle')
# the view: five horizontal bands of light just outside the glass, hidden from the camera
edges=[SILL-.3,.92,1.42,1.92,2.45,TOP+.25]
for i in range(5):
    z0,z1=edges[i],edges[i+1];o=mesh('band',[(-3.3,.86,z0),(3.3,.86,z0),(3.3,.86,z1),(-3.3,.86,z1)],[(0,1,2,3)],emit('band',(1,1,1),3.4));o.visible_camera=False;grp(o,f'band{i}')
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0
cam=D.cameras.new('c');co=link(D.objects.new('c',cam));sc.camera=co
co.location=(-.25,-5.55,1.32) if not TALL else (.72,-5.95,1.35)
cam.lens=27 if not TALL else 28;cam.sensor_width=36;cam.sensor_fit='HORIZONTAL' if not TALL else 'VERTICAL'
to=Vector((-.02,0,1.44)) if not TALL else Vector((.74,0,1.22));co.rotation_euler=(to-co.location).to_track_quat('-Z','Y').to_euler()
r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_adaptive_sampling=False;c.use_denoising=False;c.max_bounces=7;c.diffuse_bounces=4;c.glossy_bounces=4;c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False
r.film_transparent=True;r.resolution_x,r.resolution_y=W,H;r.resolution_percentage=100;r.threads_mode='FIXED';r.threads=4
vl.cycles.denoising_store_passes=True
r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='16'
# denoise every light group
sc.use_nodes=True;T=sc.node_tree;T.nodes.clear();rl=T.nodes.new('CompositorNodeRLayers');fo=T.nodes.new('CompositorNodeOutputFile');fo.base_path=OUT;fo.format.file_format='OPEN_EXR';fo.format.color_depth='16';fo.file_slots.clear()
for g in [x.name for x in vl.lightgroups]:
    d=T.nodes.new('CompositorNodeDenoise');T.links.new(rl.outputs[f'Combined_{g}'],d.inputs['Image']);T.links.new(rl.outputs['Denoising Normal'],d.inputs['Normal']);T.links.new(rl.outputs['Denoising Albedo'],d.inputs['Albedo']);fo.file_slots.new(g);T.links.new(d.outputs[0],fo.inputs[g])
fo.file_slots.new('alpha');T.links.new(rl.outputs['Alpha'],fo.inputs['alpha'])
r.filepath=OUT+'/x.exr';t0=time.time();bpy.ops.render.render(write_still=False);print('DONE',round(time.time()-t0,1))
import json
from bpy_extras.object_utils import world_to_camera_view as wv
def scr(p):q=wv(sc,co,Vector(p));return [round(q.x,4),round(1-q.y,4),round(q.z,3)]
C.view_layer.update()
json.dump(dict(globes=[scr(g[:3])+[round(abs(scr((g[0]+g[3],g[1],g[2]))[0]-scr(g[:3])[0]),4)] for g in G],candle=scr((*on(-.42,-.3),.82)),sill=scr((0,FY,SILL)),top=scr((0,FY,TOP)),left=scr((-AW,FY,SP)),right=scr((AW,FY,SP)),bath=scr((bx,by,.62))),open(OUT+'/map.json','w'));print(open(OUT+'/map.json').read())
