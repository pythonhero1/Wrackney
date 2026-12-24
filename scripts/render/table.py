import sys
AV=list(sys.argv);sys.argv=['x',AV[5],'/tmp/none','x','x']
src=open('food_kit.py').read()
exec(src);parts=open('food_parts.py').read()
exec(parts)
def shift(b4,dx,dy):
    bpy.context.view_layer.update()
    for o in set(sc.objects)-b4:
        if o.parent is None:o.matrix_world=mathutils.Matrix.Translation((dx,dy,0))@o.matrix_world
for o in D:bpy.data.objects.remove(o)
b=set();low();shift(b,-1.42,.12);b=set(sc.objects);high();shift(b,1.42,.05)
b=set(sc.objects);knife(-1.10,-.25,.0,True);knife(1.10,-.28,.0,False);shift(b,1.42,.0);b=set(sc.objects);knife(-1.02,-.35,.06,True);shift(b,-1.42,0)
glass_(-.05,1.22);glass_(.42,1.05)
old=set(sc.objects)
sys.argv=AV
k=open('kit.py').read();k=k.replace("bpy.ops.wm.read_factory_settings(use_empty=True);","");exec(k)
for m in D.materials:
    if m.name=='sk':q_=m.node_tree.nodes['Principled BSDF'];q_.inputs['Base Color'].default_value=(.07,.11,.13,1);q_.inputs['Metallic'].default_value=.55;q_.inputs['Roughness'].default_value=.3
    if m.name in('pe','nv'):m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.6
oakd=mat('oakd',(.15,.072,.036),.36,var=.45,vs=1.1,bump=.12,bs=9,coat=.22)
N=oakd.node_tree.nodes
for n in N:
    if n.type=='TEX_NOISE':
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.22,3.2,1);l=n.inputs['Vector'].links[0];s=l.from_socket;oakd.node_tree.links.new(s,mp.inputs[0]);oakd.node_tree.links.new(mp.outputs[0],n.inputs['Vector'])
for i in range(9):box(.13*(i%3)-.1,-2.5+i*.62,-.05,9,.612,.1,oakd,.008)
# linen runner, napkin, wine, custard, tart
def cloth(x,y,w,d,m,rot=0,amp=.007,z=.012):
    n=90;v=[];f=[]
    for j in range(n+1):
        for i in range(n+1):
            u,t=i/n-.5,j/n-.5;px,py=u*w,t*d;h=amp*(math.sin(u*17+t*9)+math.sin(t*23-u*6)*.7+math.sin((u+t)*31)*.35);c,s=math.cos(rot),math.sin(rot);v.append((x+px*c-py*s,y+px*s+py*c,z+max(-.006,h)))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    o=mesh('cl',v,f,m,True);o.modifiers.new('s','SOLIDIFY').thickness=.012;return o
nap=mat('nap',(.045,.12,.14),.95,bump=.4,bs=110,sheen=.4);cloth(-2.42,-.50,.62,.95,nap,.12);cloth(.02,-1.28,.8,.52,nap,-.18)
wine=mat('wine',(.45,.30,.08),.04,spec=.6)
for x,y in((-.05,1.22),(.42,1.05)):lathe([(0,.22),(.182,.22)],wine,(x,y,0),48)
cream2=mat('cream2',(.80,.72,.58),.2,coat=.6);burnt=mat('burnt',(.42,.16,.035),.12,var=.7,vs=7,coat=.9)
x,y=-2.35,-1.12;lathe([(0,.01),(.25,.01),(.30,.03),(.325,.16),(.335,.165),(.345,.155),(.32,.0),(0,0)],cream2,(x,y,.02),96);lathe([(0,.135),(.31,.135)],burnt,(x,y,.02),64)
x,y=2.42,-1.10;crust=mat('crust',(.50,.25,.075),.65,var=.4,vs=9,bump=.4,bs=30);goo=mat('goo',(.36,.36,.05),.12,var=.5,vs=9,coat=1)
P=[(0,0),(.50,0),(.545,.13),(.555,.15),(.53,.155),(.50,.12),(0,.115)];v=[];f=[];seg=160
for r,z in P:
    for i in range(seg):a=2*math.pi*i/seg;q=r*(1+.022*math.sin(a*26)*(r>.49));v.append((q*math.cos(a),q*math.sin(a),z))
for j in range(len(P)-1):
    for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
mesh('tart',v,f,crust,True,(x,y,.01));lathe([(0,.128),(.495,.128)],goo,(x,y,.01),96)
for i in range(46):
    a=i*2.4;r=.46*math.sqrt((i+.5)/46);R=.042;lathe([(.001,-R)]+[(R*math.sin(math.pi*k/8),-R*1.15*math.cos(math.pi*k/8)) for k in range(1,8)]+[(.001,R*1.15)],mat('gb',(.30,.38,.07),.2,coat=.8) if i==0 else D.materials['gb'],(x+r*math.cos(a),y+r*math.sin(a),.155),16)
# sprigs of herbs already on plates. one lamp group for each of 4 x 3 places over the table
GX=[-2.25,-.75,.75,2.25];GY=[1.25,0,-1.25]
for j,y in enumerate(GY):
    for i,x in enumerate(GX):
        r=.11;o=lathe([(.001,-r)]+[(r*math.sin(math.pi*k/12),-r*math.cos(math.pi*k/12)) for k in range(1,12)]+[(.001,r)],emit('l',(1,.52,.20),150),(x,y,.98),24);o.visible_camera=False;grp(o,f'l{j*4+i}')
finish((0,-1.55,7.2),(0,-.03,0),46.5)
