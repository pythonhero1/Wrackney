import bpy,math,sys,random,time,os
from mathutils import Vector
# room.py out w h samples [t]   -> multilayer exr with one light group per source
KIND,OUT,W,H,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);TALL=len(sys.argv)>6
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

def quad(v,m):return mesh('q',v,[(0,1,2,3)],m)
def cushion(x,y,z,w,d,h,m,rx=0,rz=0,pw=3.2):
    n=40;v=[];f=[]
    for j in range(n+1):
        a=-math.pi/2+math.pi*j/n
        for i in range(n*2):
            b=2*math.pi*i/(n*2);e=lambda q:math.copysign(abs(q)**(2/pw),q);v.append((w/2*e(math.cos(a))*e(math.cos(b)),d/2*e(math.cos(a))*e(math.sin(b)),h/2*e(math.sin(a))))
    for j in range(n):
        for i in range(n*2):f.append((j*n*2+i,j*n*2+(i+1)%(n*2),(j+1)*n*2+(i+1)%(n*2),(j+1)*n*2+i))
    o=mesh('cu',v,f,m,True,(x,y,z));o.rotation_euler=(rx,0,rz);t=D.textures.new('w','CLOUDS');t.noise_scale=.35;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=.035;q.mid_level=.5;return o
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
fl=emit('fl',(1,.5,.16),170)
gl=D.materials.new('glass');gl.use_nodes=True;p=gl.node_tree.nodes['Principled BSDF'];p.inputs['Transmission Weight'].default_value=1;p.inputs['Roughness'].default_value=.05;p.inputs['Base Color'].default_value=(.55,.8,.72,1);p.inputs['IOR'].default_value=1.3

SILL=.42
ZS=None
def bands():
    edges=[SILL-.3,.92,1.42,1.92,2.45,3.27]
    for i in range(5):
        z0,z1=edges[i],edges[i+1];o=mesh('band',[(-3.6,.86,z0),(3.6,.86,z0),(3.6,.86,z1),(-3.6,.86,z1)],[(0,1,2,3)],emit('band',(1,1,1),3.4));o.visible_camera=False;grp(o,f'band{i}')
def candle(x,y,z,h,r=.03,g='candle'):
    lathe([(0,0),(r,0),(r,h),(.0,h-.006)],wax,(x,y,z));o=lathe([(0.001,0),(.007,.012),(.008,.022),(.004,.042),(.0005,.056)],fl,(x,y,z+h+.006),24);grp(o,g)
def finish(loc,to,lens,extra=None,sensor=36):
    w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0
    cam=D.cameras.new('c');co=link(D.objects.new('c',cam));sc.camera=co;co.location=loc;cam.lens=lens;cam.sensor_width=sensor;cam.sensor_fit='HORIZONTAL'
    to=Vector(to);co.rotation_euler=(to-co.location).to_track_quat('-Z','Y').to_euler()
    r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_adaptive_sampling=False;c.use_denoising=False;c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=4;c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False
    r.film_transparent=True;r.resolution_x,r.resolution_y=W,H;r.resolution_percentage=100;vl.cycles.denoising_store_passes=True
    r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='16';vl.use_pass_position=True
    sc.use_nodes=True;T=sc.node_tree;T.nodes.clear();rl=T.nodes.new('CompositorNodeRLayers');fo=T.nodes.new('CompositorNodeOutputFile');fo.base_path=OUT;fo.format.file_format='OPEN_EXR';fo.format.color_depth='16';fo.file_slots.clear()
    for g in [x.name for x in vl.lightgroups]:
        d=T.nodes.new('CompositorNodeDenoise');T.links.new(rl.outputs[f'Combined_{g}'],d.inputs['Image']);T.links.new(rl.outputs['Denoising Normal'],d.inputs['Normal']);T.links.new(rl.outputs['Denoising Albedo'],d.inputs['Albedo']);fo.file_slots.new(g);T.links.new(d.outputs[0],fo.inputs[g])
    for n,k in(('alpha','Alpha'),('pos','Position')):fo.file_slots.new(n);T.links.new(rl.outputs[k],fo.inputs[n])
    import json;os.makedirs(OUT,exist_ok=True);json.dump(dict(loc=list(loc),to=list(to),lens=lens,**(extra or {})),open(OUT+'/map.json','w'))
    r.filepath=OUT+'/x.exr';t0=time.time();bpy.ops.render.render(write_still=False);print('DONE',KIND,OUT,round(time.time()-t0,1),flush=True)
