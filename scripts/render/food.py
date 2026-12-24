exec(open('rooms.py').read().split("CAM=dict(")[0].replace("OUT=sys.argv[2];ROOM=sys.argv[3];JOBS=sys.argv[4].split(',')","OUT=sys.argv[2];WHICH=sys.argv[3].split(',');RES=int(sys.argv[4])"))
import numpy as np
rg=np.random.default_rng(4)
tbl=mat('tb','8D6B49',.6,.25,9,2);enb=mat('eb','1D3F52',.25);cream=mat('cr','F5EFE0',.18);navy=mat('nv','1B2F42',.22,.3,30);pearl=mat('pe','D9D3DE',.25);mus=mat('mu','E08A3C',.45,.3,30);lem=mat('le','F4CB2C',.45,.35,70);pith=mat('pi','FBF3CF',.6);pulp=mat('pu','F6DA66',.25,.4,50);herb=mat('he','55803B',.6);bread=mat('ba','B7773A',.85,.8,14);crumb=mat('cu','EED9AE',.95,1,26);steel=mat('ss','C9CCCB',.22);steel.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1;skin=mat('sk','6F8F98',.25,.25,30);belly=mat('be','DCE2E0',.25);pot=mat('po','D9A24A',.6,.4,22);but=mat('bt','F6E08C',.5)
for i in range(9): box(-3,3,-2.4+i*.55,-2.4+i*.55+.543,-.1,0,tbl,.006)
D=set(sc.objects)
def plate(x,y,r_,m,rim): lathe([(0,.02),(r_*.62,.022),(r_*.72,.035),(r_*.98,.085),(r_,.088),(r_*.985,.078),(r_*.7,.018),(r_*.6,0),(0,0)],m,(x,y,0),n=160);tube([(x+r_*.99*math.cos(a*.06283),y+r_*.99*math.sin(a*.06283),.087) for a in range(101)],.011,rim)
def shell(x,y,z,s,rot,op):
    for q in(-1,1):
        v=[];f=[];n=20;k_=9
        for i in range(n):
            a=2*math.pi*i/n
            for j in range(k_):
                t=j/(k_-1);rr=t;px_=math.cos(a)*rr;py_=math.sin(a)*rr;w_=.46*(1-.35*px_);v.append((px_*1.0,py_*w_,q*.30*math.sqrt(max(0,1-rr*rr))*(1-.25*px_)))
        for i in range(n):
            for j in range(k_-1): f.append((i*k_+j,((i+1)%n)*k_+j,((i+1)%n)*k_+j+1,i*k_+j+1))
        e=bpy.data.meshes.new('sh');e.from_pydata(v,[],f);e.materials.append(pearl);e.materials.append(navy);[setattr(p,'use_smooth',True) for p in e.polygons];o=bpy.data.objects.new('sh',e);sc.collection.objects.link(o);so_=o.modifiers.new('s','SOLIDIFY');so_.thickness=-.05*q;so_.material_offset=1
        o.scale=(s,s,s);o.rotation_mode='ZYX';M=mathutils.Matrix.Translation((x,y,z))@mathutils.Matrix.Rotation(rot,4,'Z')@mathutils.Matrix.Translation((-s*.95,0,0))@mathutils.Matrix.Rotation(-(op+.95) if q>0 else .0,4,'Y')@mathutils.Matrix.Translation((s*.95,0,0))@mathutils.Matrix.Scale(s,4);o.matrix_world=M
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=24,ring_count=12);o=bpy.context.object;o.data.materials.append(mus);[setattr(p,'use_smooth',True) for p in o.data.polygons];o.matrix_world=mathutils.Matrix.Translation((x,y,z-s*.03))@mathutils.Matrix.Rotation(rot,4,'Z')@mathutils.Matrix.Diagonal((s*.52,s*.25,s*.17,1))
import mathutils
def lemon(x,y,rot,z=.0):
    o=lathe([(0,0),(.09,.004),(.13,.035),(.146,.085),(.146,.10)],lem,(x,y,z));lathe([(.146,.10),(.128,.101),(0,.101)],pith,(x,y,z))
    for i in range(9):
        a=i*2*math.pi/9+rot;P=[(x+.016*math.cos(a+.35),y+.016*math.sin(a+.35))]+[(x+.118*math.cos(a+.05+j*.6/6),y+.118*math.sin(a+.05+j*.6/6)) for j in range(7)];n=len(P);e=bpy.data.meshes.new('q');e.from_pydata([(p,q,z+.1035) for p,q in P],[],[tuple(range(n))]);e.materials.append(pulp);sc.collection.objects.link(bpy.data.objects.new('q',e))
def sprig(x,y,rot,L_,z=.05,n=9):
    d=(math.cos(rot),math.sin(rot));tube([(x,y,z),(x+d[0]*L_/2,y+d[1]*L_/2,z+.04),(x+d[0]*L_,y+d[1]*L_,z+.02)],.011,herb)
    for i in range(1,n):
        t=i/n;s_=1 if i%2 else -1;a=rot+s_*.75;l=L_*.3*(1-t*.5);b=(x+d[0]*L_*t,y+d[1]*L_*t,z+.04*math.sin(t*3));tube([b,(b[0]+math.cos(a)*l*.6,b[1]+math.sin(a)*l*.6,b[2]+.03),(b[0]+math.cos(a-.4*s_)*l,b[1]+math.sin(a-.4*s_)*l,b[2]+.035)],.0095,herb)
def knife(x,y,rot,fork):
    M=mathutils.Matrix.Translation((x,y,.012))@mathutils.Matrix.Rotation(rot,4,'Z');b4=set(sc.objects)
    box(-.032,.032,-.75,-.02,0,.02,steel,.008)
    if fork:
        box(-.055,.055,.0,.14,0,.016,steel,.02);box(-.02,.02,-.06,.02,0,.018,steel,.006)
        for k in range(4): box(-.052+k*.030,-.038+k*.030,.12,.36,0,.013,steel,.005)
    else:
        e=prism([(-.035,-.03),(.035,-.03),(.04,.35),(.015,.5),(-.035,.5)],0,.01,steel);e.rotation_euler=(math.pi/2,0,0);e.location=(0,0,.014)
    bpy.context.view_layer.update()
    for o in set(sc.objects)-b4:o.matrix_world=M@o.matrix_world
def slice_(x,y,z,rot,s=.3):
    o2=[(s*math.cos(a)*(1.0 if math.sin(a)<0 else 1.08),s*.72*math.sin(a)) for a in np.linspace(0,2*math.pi,40,endpoint=False)]
    for k_,m_,z0,h in((1,bread,z,.07),(.89,crumb,z+.008,.068)):
        e=prism([(a*k_,b*k_) for a,b in o2],0,h,m_);e.rotation_euler=(math.pi/2,0,rot);e.location=(x,y,z0);b=e.modifiers.new('b','BEVEL');b.width=.012;b.segments=3
def glass_(x,y):
    g_=bpy.data.materials.new('gg');g_.use_nodes=True;p=g_.node_tree.nodes['Principled BSDF'];p.inputs['Transmission Weight'].default_value=1;p.inputs['Roughness'].default_value=.02;p.inputs['Base Color'].default_value=hx('E6F4F0');lathe([(0,0),(.17,.0),(.18,.02),(.2,.42),(.192,.42),(.172,.04),(0,.035)],g_,(x,y,0))
def low():
    lathe([(0,.03),(.42,.035),(.62,.12),(.72,.27),(.74,.28),(.755,.27),(.66,.1),(.45,0),(0,0)],enb,(-.1,.05,0),n=160)
    for i in range(34):
        a=i*2.4;r_=.56*math.sqrt((i+.5)/34);shell(-.1+r_*math.cos(a),.05+r_*math.sin(a),.24+.13*(1-r_/.56)+rg.random()*.05,rg.uniform(.125,.16),rg.random()*6.3,rg.uniform(.35,.75))
    for k in range(5): sprig(-.1+rg.normal()*.2,.05+rg.normal()*.2,rg.random()*6.3,.36,.42)
    lemon(.98,.62,.2);lemon(1.17,.30,1.2);slice_(-1.12,.70,0,.5);slice_(-1.0,.55,.075,.1)
def high():
    plate(0,.05,.92,cream,enb);prof=[(-.62,.0),(-.58,.045),(-.45,.10),(-.2,.15),(.05,.155),(.3,.11),(.5,.055),(.6,.035)]
    for (fx_,fyy,ro) in((-.06,.17,.32),(-.0,-.12,.32)):
        o=lathe([(r_,x_) for x_,r_ in prof],skin,n=48);M=mathutils.Matrix.Translation((fx_,fyy,.135))@mathutils.Matrix.Rotation(ro,4,'Z')@mathutils.Matrix.Diagonal((1,1,.62,1))@mathutils.Matrix.Rotation(math.pi/2,4,'Y');o.matrix_world=M
        N=mathutils.Matrix.Translation((fx_,fyy,.115))@mathutils.Matrix.Rotation(ro,4,'Z')
        t_=prism([(.57,-.02),(.80,-.15),(.72,0),(.80,.15),(.57,.02)],0,.012,skin);t_.matrix_world=N@mathutils.Matrix.Rotation(math.pi/2,4,'X')
        for j in range(8): u_=-.33+j*.10;h=.13*(1-abs(u_)*.7);tube([tuple(N@Vector((u_-.03,-h,.055))),tuple(N@Vector((u_+.015,-h*.3,.105))),tuple(N@Vector((u_+.01,h*.5,.098)))],.0085,enb)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.018,location=N@Vector((-.5,-.02,.075)));bpy.context.object.data.materials.append(navy)
    for i in range(9):
        a=2.3+i*.23;bpy.ops.mesh.primitive_uv_sphere_add(radius=rg.uniform(.07,.095),location=(.66*math.cos(a)*.85,.05+.62*math.sin(a),.12));o=bpy.context.object;o.scale=(1.2,.95,.85);o.rotation_euler[2]=rg.random()*3;o.data.materials.append(pot);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    for k in range(6): sprig(.05+k*.07,-.38-.02*k,.3+rg.normal()*.25,.36,.06)
    lemon(.52,.40,.3,.04);lathe([(0,.01),(.2,.012),(.24,.07),(.25,.07),(.21,0),(0,0)],cream,(1.12,.68,0));cyl(.13,.06,(1.12,.68,.015),but)
def area(n_,loc,rot,sx,sy,e,c_):
    a=bpy.data.lights.new(n_,'AREA');a.shape='RECTANGLE';a.size=sx;a.size_y=sy;a.energy=e;a.color=c_;o=bpy.data.objects.new(n_,a);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=rot
area('w',(-3.2,2.6,2.6),Vector((3.2,-2.6,-2.5)).to_track_quat('-Z','Y').to_euler(),1.1,1.5,230,(1,.93,.82));area('f',(2.5,-2.5,3.5),Vector((-2.5,2.5,-3.5)).to_track_quat('-Z','Y').to_euler(),4,4,34,(.8,.92,1))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=hx('CFE2EA');w.node_tree.nodes['Background'].inputs[1].default_value=.25
knife(-1.16,-.25,.0,True);knife(1.18,-.28,.0,False);lathe([(0,0),(.15,0),(.16,.02),(.2,.36),(.205,.37),(.195,.37),(.15,.04),(0,.035)],cream,(1.02,1.12,0));tube([(1.02+.2*math.cos(a*.06283),1.12+.2*math.sin(a*.06283),.37) for a in range(101)],.009,enb);cyl(.185,.004,(1.02,1.12,.29),mat('wt','A9CFCB',.03));soft(box(-1.62,-.98,-1.08,.36,.0,.012,lin),.0) if 0 else None
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.location=(0,-.9,5.2);cam.lens=62;co.rotation_euler=(Vector((0,.12,0))-co.location).to_track_quat('-Z','Y').to_euler()
r=sc.render;r.resolution_x=r.resolution_y=RES;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5;r.image_settings.file_format='PNG';base=set(sc.objects)
for W_ in WHICH:
    dict(low=low,high=high)[W_]();r.filepath=f'{OUT}/plate-{W_}.png';bpy.ops.render.render(write_still=True);print('FOOD',W_,flush=True)
    for o in set(sc.objects)-base:bpy.data.objects.remove(o)
