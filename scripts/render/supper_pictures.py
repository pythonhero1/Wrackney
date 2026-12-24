# The lit and unlit supper pictures on the home page, added up from the table's packed lights.
import os,json,numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../')
M=json.load(open(R+'src/data/scenes.json'))['table-w'];top=M['max'] if isinstance(M,dict) else M
L=[(np.asarray(Image.open(f'{R}public/scenes/table-w/l{i}.webp').convert('RGB'))/255.)**2.4*top[i] for i in range(12)]
def show(c,name):
    c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);im=Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('uint8'));im.save(f'{R}public/posters/{name}.webp',quality=74);return im
# Leave out the three brightest lights at each point, so no lamp is reflected in the wood.
s=np.sort(np.stack(L),0)[:9].sum(0)
show(s*1.15*np.array([1.,.93,.84]),'table-lit');show(s*np.array([.55,.7,1.])*.11,'table-dark')
