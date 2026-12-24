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
    if name.startswith('place'):Y=np.linspace(0,1,H)[:,None,None];c=c+(1-al)*(np.array([.010,.040,.050])*(1-Y)+np.array([.16,.060,.030])*Y**1.5)
    c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('u1')).save(f'{sys.argv[1]}/{name}.webp',quality=80,method=6)
