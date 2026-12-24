# packall.py out name:dir ...  -> webp per light + scenes.json
import sys,glob,json,os,math,numpy as np,bpy
from PIL import Image
out=sys.argv[1];J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/data/scenes.json');A=json.load(open(J)) if os.path.exists(J) else {}
WIN=['band0','band1','band2','band3','band4','lampa','lampb','candle'];HOME={'w':dict(loc=[-.25,-5.55,1.32],to=[-.02,0,1.44],lens=27,G=[[-2.62,-.95,2.06,.19],[-1.98,-1.35,2.52,.13],[2.36,-1.5,1.98,.16]]),'t':dict(loc=[.72,-5.95,1.35],to=[.74,0,1.22],lens=28,G=[[-.42,-1.3,2.62,.12],[9,-1.3,2.5,.1],[1.62,-1.25,2.3,.15]])}
def rd(d,n):
    i=bpy.data.images.load(os.path.abspath(sorted(glob.glob(f'{d}/{n}0*.exr'))[-1]));i.colorspace_settings.name='Non-Color';a=np.array(i.pixels,dtype='f4').reshape(i.size[1],i.size[0],-1)[::-1];bpy.data.images.remove(i);return a
for a in sys.argv[2:]:
    name,d=a.split(':');s,sh=name.rsplit('-',1);k=[f'l{i}' for i in range(8)]+['glow'] if s=='island' else [f'l{i}' for i in range(12)] if s=='table' else ['sky','dusk','posts']+[f'l{i}' for i in range(6)] if s=='road' else WIN
    o=f'{out}/{name}';os.makedirs(o,exist_ok=True);M=[];m=HOME[sh] if s=='home' else json.load(open(d+'/map.json'))
    for n in k:
        x=np.maximum(0,rd(d,n)[...,:3]);lim=1.2 if n=='candle' else 2.2 if n in('glow','posts') else .7 if s in('home','pool','loft','lamp','causeway') else 1.4
        mm=float(min(lim,max(np.percentile(x,99.8)*1.25,.05)));mm=lim if n in('candle','glow','posts') else mm;x=x/np.maximum(1,x.max(-1,keepdims=True)/mm);M.append(round(mm,4));Image.fromarray((np.clip(x/mm,0,1)**(1/2.4)*255+.5).astype('u1')).save(f'{o}/{n}.webp',quality=80,method=6)
    H,W=x.shape[:2];e=dict(size=[W,H],loc=[round(v,4) for v in m['loc']],to=[round(v,4) for v in m['to']],max=M,tx=round((18 if sh=='w' else 12*W/H)/m['lens'],5))
    if s!='table' and s!='island':Image.fromarray((np.clip(rd(d,'alpha')[...,0],0,1)*255+.5).astype('u1')).convert('RGB').save(f'{o}/alpha.webp',quality=88,method=6)
    if s in('island','road'):
        z=rd(d,'pos')[...,2];lo,hi=(-.5,1.5) if s=='island' else (-.6,.9);e['hr']=[lo,hi-lo];Image.fromarray((np.clip((z-lo)/(hi-lo),0,1)*255+.5).astype('u1')).convert('RGB').save(f'{o}/h.webp',quality=92,method=6)
    if 'G' in m:e['G']=m['G']
    if s=='road':p=[[round(v,3) for v in q] for q in m['posts']];p=(p+[p[-1]]*11)[:11];e['posts']=p+[[round(m['IX']+7.4,3),60,13.5]];e['lan']=[[round(v,3) for v in q] for q in m['lan']]
    A[name]=e;json.dump(A,open(J,'w'));print(name,M,flush=True)
