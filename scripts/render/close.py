# close.py NAME OUT W H SPP   close-up photographs of things already modelled in the other scenes
import sys
NAME,OUT_,W_,H_,S_=sys.argv[1:6]
SC={ # script kind loc to lens fstop focus | lamp angle, water level
 'place-road':('tray','tray',(-6.35,-8.35,1.75),(-4.1,-3.2,.95),30,.030,(-4.2,-5.0,.9),(3.6,-.12)),
 'place-tidal-pool':('tray','tray',(4.9,-7.0,2.7),(1.75,-2.9,1.0),30,.024,(2.7,-3.8,.8),(5.0,.22)),
 'place-bathing-huts':('tray','tray',(-5.2,-5.4,1.75),(-3.75,-1.9,1.25),36,.026,(-3.4,-2.0,1.2),(4.7,.72)),
 'place-rowing-boat':('tray','tray',(.75,-7.75,1.15),(-1.35,-4.2,1.35),27,.016,(-.5,-5.5,.5),(4.6,.46)),
 'place-lighthouse':('tray','tray',(-1.6,-4.4,5.0),(1.35,1.3,3.75),42,.030,(2.2,1.2,4.2),(2.6,.54)),
 'detail-causeway':('rooms','causeway',(.55,-3.3,1.62),(-.42,-.3,.98),38,.020,(-.45,-.5,.92),None),
 'detail-pool':('rooms','pool',(-.75,-3.3,1.42),(.42,-1.5,.90),50,.028,(.5,-1.75,.85),None),
 'detail-loft':('rooms','loft',(-.75,-4.6,1.55),(-1.95,-1.7,1.02),33,.022,(-1.9,-2.2,.95),None),
 'detail-lamp':('rooms','lamp',(-1.15,-3.6,1.35),(-2.2,-1.3,1.36),44,.026,(-2.3,-1.5,1.42),None),
 'supper-low':('table','table',(-1.05,-2.9,2.35),(-1.40,.02,.16),46,.05,(-1.45,-.05,.35),None),
 'supper-high':('table','table',(1.0,-2.9,2.35),(1.45,.02,.06),45,.05,(1.4,-.1,.15),None),
}
script,kind,LOC_,TO_,LENS_,AP_,FOC_,ex=SC[NAME]
sys.argv=['x',kind,OUT_,W_,H_,S_]
src=open(script+'.py').read().replace("exec(open('kit.py').read())","exec(open('kit.py').read());finish0=finish;finish=lambda *a,**k:None")
src=src.replace('exec(k)\n','exec(k);finish0=finish;finish=lambda *a,**k:None\n')
exec(src)
import bpy,math
from mathutils import Vector
def drop(f):
    for o in list(sc.objects):
        if f(o):bpy.data.objects.remove(o)
if script=='tray':
    lamp,WL=ex
    drop(lambda o:o.lightgroup in [f'l{k}' for k in range(8)])
    a=lamp/8*2*math.pi;r=.5;o=lathe([(.001,-r)]+[(r*math.sin(math.pi*i/12),-r*math.cos(math.pi*i/12)) for i in range(1,12)]+[(.001,r)],emit('key',(1,.58,.27),330),(9.6*math.cos(a),-2.3+9.2*math.sin(a),5.4),24);o.visible_camera=False;grp(o,'key')
    m=D.materials.new('sea');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();ou=N.new('ShaderNodeOutputMaterial');tr=N.new('ShaderNodeBsdfTransparent');gl_=N.new('ShaderNodeBsdfGlossy');gl_.inputs['Roughness'].default_value=.04;fr=N.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.38;mx=N.new('ShaderNodeMixShader');L.new(fr.outputs[0],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(gl_.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],ou.inputs[0])
    tc=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.4;n.inputs['Detail'].default_value=4;L.new(tc.outputs['Object'],n.inputs['Vector']);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.55;b.inputs['Distance'].default_value=.10;L.new(n.outputs[0],b.inputs['Height']);L.new(b.outputs[0],gl_.inputs['Normal']);L.new(b.outputs[0],fr.inputs['Normal'])
    ab=N.new('ShaderNodeVolumeAbsorption');ab.inputs[0].default_value=(.06,.62,.60,1);ab.inputs[1].default_value=2.6;sc_=N.new('ShaderNodeVolumeScatter');sc_.inputs[0].default_value=(.02,.62,.60,1);sc_.inputs[1].default_value=1.5;ad=N.new('ShaderNodeAddShader');L.new(ab.outputs[0],ad.inputs[0]);L.new(sc_.outputs[0],ad.inputs[1]);em_=N.new('ShaderNodeEmission');em_.inputs[0].default_value=(.0,.42,.40,1);em_.inputs[1].default_value=.035;a3=N.new('ShaderNodeAddShader');L.new(ad.outputs[0],a3.inputs[0]);L.new(em_.outputs[0],a3.inputs[1]);L.new(a3.outputs[0],ou.inputs[1])
    box(cx_,cy_,(WL-.62)/2,WX-.004,WY-.004,WL+.62,m,0)
    for o in sc.objects:
        if o.name.startswith('l') and NAME=='place-rowing-boat' and o.location.x==-.5 and abs(o.location.y+5.3)<.01:o.location.z=WL-.05
    if NAME=='place-rowing-boat':
        o=lathe([(.001,-.05),(.035,-.03),(.045,0),(.035,.03),(.001,.05)],emit('bl',(1,.55,.2),60),(-.62,-5.36,WL+.17),20);grp(o,'glow')
    if NAME=='place-tidal-pool':
        m2=m.copy();[setattr(n_.inputs[1],'default_value',.9) for n_ in m2.node_tree.nodes if n_.type=='VOLUME_ABSORPTION'];box(2.75,-3.55,.30,1.93,1.03,.70,m2,0)
        for u in(-.6,0,.6):o=lathe([(.001,-.04),(.04,0),(.001,.04)],emit('pw',(.10,.95,.80),70),(2.75+u,-3.1,.12),14);grp(o,'glow')
    o=quad([(-14,-16,13),(14,-16,13),(14,10,13),(-14,10,13)],emit('fill',(.20,.42,.75),.55));o.visible_camera=False;grp(o,'fill')
if script=='table':
    keep={'supper-low':'l5','supper-high':'l2'}[NAME]
    drop(lambda o:o.lightgroup and o.lightgroup!=keep)
    box(0,6.2,-.06,14,7.4,.1,oakd,0)
    o=quad([(-6,2.5,1.2),(6,2.5,1.2),(6,2.5,4.5),(-6,2.5,4.5)],emit('fill',(.25,.45,.75),.35));o.visible_camera=False;grp(o,'fill')
if NAME=='detail-causeway':
    for o in sc.objects:
        if o.name.startswith('bl'):o.location.z+=.045
class _C:pass
import builtins
def hook(scene,*a):
    c=scene.camera.data;c.dof.use_dof=True;c.dof.aperture_fstop=(c.lens/1000)/(2*AP_);c.dof.focus_distance=(Vector(FOC_)-Vector(LOC_)).length;scene.cycles.volume_bounces=1;scene.cycles.transparent_max_bounces=12
bpy.app.handlers.render_pre.append(hook)
finish0(LOC_,TO_,LENS_,None,36 if int(W_)>int(H_) else 24*int(W_)/int(H_))
sys.stdout.flush();os._exit(0)
