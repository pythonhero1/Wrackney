# closepack.py outdir name:dir ...  develops the close-ups
import sys,glob,os,numpy as np,bpy
from PIL import Image
def rd(d,n):
    i=bpy.data.images.load(os.path.abspath(sorted(glob.glob(f'{d}/{n}0*.exr'))[-1]));i.colorspace_settings.name='Non-Color';a=np.array(i.pixels,dtype='f4').reshape(i.size[1],i.size[0],-1)[::-1];bpy.data.images.remove(i);return a
SEA=np.array([[.004,.10,.11],[.005,.13,.14],[.008,.17,.18],[.010,.20,.21],[.02,.12,.2]])
for a in sys.argv[2:]:
    name,d=a.split(':');G=sorted({os.path.basename(f)[:-8] for f in glob.glob(d+'/*0001.exr')}-{'alpha','pos'});c=0
    for g in G:
        x=rd(d,g)[...,:3];w=1.
        if g.startswith('band'):w=SEA[int(g[4])]*.8
        if name.startswith('detail') and g=='candle':w=1.3
        c=c+x*w
    al=np.clip(rd(d,'alpha')[...,:1],0,1);H=c.shape[0]
    k=np.percentile(c.max(-1)[al[...,0]>.9],92);c=c+(1-al)*np.linspace(.55,1.2,H)[:,None,None]*np.array([.004,.085,.095])*k*(name.startswith('detail'));e=(.62 if name.startswith('place') else .5)/k;e={'cross-dry':.72,'cross-wet':1.7}.get(name,e);c=c*e;print(name,G,round(float(e),2),flush=True)
    # night behind the model fades out before it meets the dark table; the sea in the windows gets soft, far-off lights
    W=c.shape[1];Y,X=np.mgrid[0:H,0:W]/H;Y=Y[...,None];X=X[...,None];r=np.random.default_rng(len(name)+3)
    if name.startswith('place'):
        E={'place-bathing-huts':.36,'place-lighthouse':.27,'place-road':.36,'place-tidal-pool':.13,'place-rowing-boat':.60}[name];c=c+(1-al)*np.array([.016,.075,.090])*np.clip(1-Y/E,0,1)**1.4
    if name.startswith('detail'):
        o=0
        for _ in range(46):
            x,y,q=r.random()*W/H,r.random()*.8,r.uniform(.006,.030);d=np.sqrt((X-x)**2+(Y-y)**2)/q;o=o+np.clip((1.08-d)*9,0,1)*(.55+.45*np.clip(d,0,1)**4)*r.uniform(.03,.22)*np.array([(.25,1,.75),(.6,1,.8),(1,.8,.4)][r.integers(3)])
        ray=np.clip(np.sin((X+Y*.35)*9+1)*.5+np.sin((X+Y*.35)*23)*.3,0,1)*np.clip(1-Y*1.3,0,1);c=c+(1-al)*(o*.55+ray*np.array([.01,.11,.11]))
    c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('u1')).save(f'{sys.argv[1]}/{name}.webp',quality=80,method=6)
