exec(open('kit.py').read())

def arch(cx,hw,sill,sp,top,e=2.0,n=48):
    P=[(cx+hw,sill),(cx+hw,sp)]
    for i in range(1,n):
        a=math.pi*i/n;c,s=math.cos(a),math.sin(a);P.append((cx+hw*math.copysign(abs(c)**(2/e),c),sp+(top-sp)*abs(s)**(2/e)))
    return P+[(cx-hw,sp),(cx-hw,sill)]
def circ(cx,cz,r,n=96):return[(cx+r*math.cos(2*math.pi*i/n),cz+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def rrect(cx,hw,z0,z1,r,n=12):
    P=[]
    for x,z,a0 in((cx+hw-r,z0+r,-90),(cx+hw-r,z1-r,0),(cx-hw+r,z1-r,90),(cx-hw+r,z0+r,180)):
        for i in range(n+1):a=math.radians(a0+90*i/n);P.append((x+r*math.cos(a),z+r*math.sin(a)))
    return P
def prism(P,y0,y1,m,n='pr'):
    N=len(P);v=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P];f=[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]+[(i,N+i,N+(i+1)%N,(i+1)%N) for i in range(N)];o=mesh(n,v,f,m)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT');return o
def inset(P,k):
    out=[];N=len(P);A=sum(P[i][0]*P[(i+1)%N][1]-P[(i+1)%N][0]*P[i][1] for i in range(N))
    for i in range(N):
        a,b=P[i-1],P[(i+1)%N];dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz) or 1;s=1 if A>0 else -1;out.append((P[i][0]-s*dz/l*k,P[i][1]+s*dx/l*k))
    return out
def wall(holes,m,trim=None,top=4.6):
    w=box(0,.31,top/2-.05,13,.62,top+.1,m,0)
    for P in holes:
        c=prism(P,-.3,1.2,m,'cut');c.hide_render=True;c.hide_viewport=True;q=w.modifiers.new('x','BOOLEAN');q.object=c;q.solver='EXACT'
        a,b=P,inset(P,.05);N=len(a);v=[(x,y,z) for y,Q in((.45,a),(.45,b),(.54,b),(.54,a)) for x,z in Q];f=[]
        for k in range(4):
            for i in range(N):j=(i+1)%N;f.append((k*N+i,k*N+j,((k+1)%4)*N+j,((k+1)%4)*N+i))
        mesh('frame',v,f,bronze)
    q=w.modifiers.new('bv','BEVEL');q.width=.02;q.segments=3;q.limit_method='ANGLE';q.angle_limit=math.radians(50);return w
def bar(x,z0,z1):box(x,.495,(z0+z1)/2,.042,.07,z1-z0,bronze,.006)
def hbar(x0,x1,z):box((x0+x1)/2,.495,z,x1-x0,.07,.042,bronze,.006)
def shell(m,fl,ceil=3.72,X=4.6,beams=True):
    quad([(-7,1,0),(7,1,0),(7,-7,0),(-7,-7,0)],fl)
    for s in(-1,1):quad([(s*X,.1,0),(s*X,-7,0),(s*X,-7,4.6),(s*X,.1,4.6)],m)
    quad([(-7,-7,0),(7,-7,0),(7,-7,4.6),(-7,-7,4.6)],m)
    if ceil:quad([(-7,1,ceil),(7,1,ceil),(7,-7,ceil),(-7,-7,ceil)],m)
    if beams:
        for y in(-.9,-2.3,-3.7,-5.1):box(0,y,ceil-.1,10,.2,.24,wood,.02)
def boards(col,rough=.5,sc_=5.5,vert=True):
    m=mat('boards',col,rough,var=.3,vs=2.2,bump=.12,bs=22,coat=.1);N=m.node_tree.nodes;L=m.node_tree.links;p=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],s.inputs[0])
    a=N.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=sc_;L.new(s.outputs['X' if vert else 'Z'],a.inputs[0]);fr=N.new('ShaderNodeMath');fr.operation='PINGPONG';fr.inputs[1].default_value=.5;L.new(a.outputs[0],fr.inputs[0]);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.0;r.color_ramp.elements[1].position=.035;L.new(fr.outputs[0],r.inputs[0])
    old=p.inputs['Base Color'].links[0].from_socket;mx=N.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.9;L.new(old,mx.inputs[1]);L.new(r.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],p.inputs['Base Color']);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.6;b.inputs['Distance'].default_value=.02;L.new(r.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal']);return m
def tiles(c1,c2,s=.13):
    m=mat('tiles',c1,.12,coat=.6);N=m.node_tree.nodes;L=m.node_tree.links;p=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');co=N.new('ShaderNodeCombineXYZ');L.new(g.outputs['Position'],sp.inputs[0]);ad=N.new('ShaderNodeMath');L.new(sp.outputs['X'],ad.inputs[0]);L.new(sp.outputs['Y'],ad.inputs[1]);L.new(ad.outputs[0],co.inputs[0]);L.new(sp.outputs['Z'],co.inputs[1])
    b=N.new('ShaderNodeTexBrick');b.offset=0;b.inputs['Scale'].default_value=1;b.inputs['Brick Width'].default_value=s;b.inputs['Row Height'].default_value=s;b.inputs['Mortar Size'].default_value=.0035;b.inputs['Color1'].default_value=(*c1,1);b.inputs['Color2'].default_value=(*c2,1);b.inputs['Mortar'].default_value=(.02,.03,.025,1);L.new(co.outputs[0],b.inputs['Vector']);L.new(b.outputs['Color'],p.inputs['Base Color'])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;L.new(g.outputs['Position'],n.inputs['Vector']);mx=N.new('ShaderNodeMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=-1.2;L.new(b.outputs['Fac'],mx.inputs[0]);L.new(n.outputs['Fac'],mx.inputs[2]);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.5;bu.inputs['Distance'].default_value=.012;L.new(mx.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],p.inputs['Normal']);return m
def blanket(x,y,z,w,d,m,rot=0,fold=.05,drop=0,edge=None):
    n=70;v=[];f=[]
    for j in range(n+1):
        for i in range(n+1):
            u,t=i/n-.5,j/n-.5;px,py=u*w,t*d;h=.018*math.sin(u*23+t*7)+.014*math.sin(t*31-u*9)+fold*.3*math.sin(u*9+1)*math.cos(t*6);e=max(abs(u),abs(t))*2;zz=h+.03
            if drop and edge is not None:
                o=max(0,abs(px)-edge[0]);q=max(0,-py-edge[1]);zz-=min(drop,o*3)+min(drop,q*3);px=math.copysign(min(abs(px),edge[0]+.05+.02*math.sin(t*40)),px) if o else px;py=max(py,-edge[1]-.05-.03*math.sin(u*38)) if q else py
            c,s=math.cos(rot),math.sin(rot);v.append((x+px*c-py*s,y+px*s+py*c,z+zz))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    o=mesh('bl',v,f,m,True);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.02;return o
def book(x,y,z,r,m):box(x,y,z+.016,.15,.21,.03,m,.004,r)
def cup(x,y,z):lathe([(0,0),(.03,0),(.042,.03),(.045,.075),(.042,.075),(.038,.03),(0,.01)],tubm,(x,y,z))
def stool(x,y,h=.42):lathe([(0,.0),(.13,0),(.135,.02),(.115,h*.43),(.12,h*.7),(.165,h*.95),(.17,h),(0,h+.005)],wood,(x,y,0))
def towels(x,y,z,ms):
    for i,m in enumerate(ms):
        w=.27-.014*i;o=box(x+.01*i,y,z+.027+i*.056,w,w*.8,.052,m,.024,.3+.12*i);o.modifiers.new('s','SUBSURF').render_levels=2
teal=mat('teal',(.03,.13,.13),.9,bump=.5,bs=90,sheen=.5);mustard=mat('mus',(.52,.27,.05),.93,bump=.5,bs=90,sheen=.5);navy=mat('navy',(.022,.045,.09),.93,bump=.5,bs=90,sheen=.5);iron=mat('iron',(.02,.02,.022),.45,.6,var=.3,vs=8,bump=.1)
floorw=boards((.12,.06,.034),.32,5.2);G=[];EX={}
if KIND=='causeway':
    pl=mat('pl',(.46,.27,.10),.84,bump=.5,bs=3.2,var=.2,vs=1.3);P=rrect(-.35,2.0,.92,2.86,.42);wall([P],pl);bar(-1.02,.92,2.86);bar(.32,.92,2.86);shell(pl,floorw)
    # window seat with panelled front
    box(-.35,-.16,.38,4.3,1.35,.76,wood,.02)
    for i in range(5):box(-.35-1.68+i*.84,-.842,.38,.74,.02,.56,wood,.012)
    cushion(-.35,-.18,.82,4.2,1.28,.20,linen,0,0,7)
    for x,z,m,rx,rz,s in((-2.12,1.10,rust,1.25,.55,.56),(-1.78,1.04,mustard,1.18,.25,.46),(1.42,1.10,navy,1.25,-.5,.56),(1.10,1.04,rust,1.15,-.22,.44)):cushion(x,.05,z,s,s,.19,m,rx,rz,3.0)
    blanket(.28,-.42,.90,.95,1.15,rust,.12,.06,.42,(.9,.38));book(-.62,-.35,.915,.4,navy);book(-.60,-.34,.945,.15,mustard);cup(-.95,-.42,.915)
    # stove on the right, burning
    sx,sy=2.62,-.95;box(sx,sy,.55,.62,.5,.78,iron,.04);box(sx,sy,.97,.70,.58,.05,iron,.015);tube([(sx,sy,.98),(sx,sy,3.7)],.075,iron)
    for a in(-1,1):
        for b in(-1,1):tube([(sx+a*.24,sy+b*.18,.17),(sx+a*.28,sy+b*.2,0)],.022,iron)
    box(sx,sy-.256,.56,.40,.012,.36,mat('fg',(.01,.006,.004),.05),.02)
    for i in range(9):
        x=sx-.15+.0375*i;h=.10+.15*abs(math.sin(i*1.9+.6));o=lathe([(.001,0),(.030,h*.22),(.026,h*.5),(.010,h*.82),(.001,h)],emit('fire',(1,.30,.05),16),(x,sy-.275-.004*(i%2),.42),16,1,.35);grp(o,'candle')
    box(sx,sy-.266,.36,.44,.03,.02,brass,0);
    for z in(.36,.76):box(sx,sy-.268,z,.46,.02,.03,iron,.004)
    for x in(-.22,.22):box(sx+x,sy-.268,.56,.03,.02,.42,iron,.004)
    for i in range(9):lathe([(0,-.17),(.052,-.17),(.056,0),(.052,.17),(0,.17)],wood,(sx+.62+.12*(i%3)+(.06 if i//3==1 else 0),sy-.1,.06+.105*(i//3)),14).rotation_euler=(math.pi/2,0,0)
    G=[(-2.75,-1.35,2.2,.18),(-2.15,-1.0,2.68,.12),(1.95,-1.25,2.35,.14)]
    if TALL:G=[(-1.05,-1.2,2.55,.13),(9,0,2,.1),(1.30,-1.2,2.2,.15)]
    cam=((.45,-5.35,1.42),(-.05,0,1.40),28.5) if not TALL else((.35,-5.9,1.45),(.55,0,1.32),29)
if KIND=='pool':
    tl=tiles((.03,.20,.135),(.06,.31,.20));Ps=[arch(-1.38,1.02,.46,1.95,3.0),arch(1.38,1.02,.46,1.95,3.0)];wall(Ps,tl);bar(-1.38,.46,3.0);bar(1.38,.46,3.0);shell(tl,tiles((.30,.26,.20),(.38,.32,.24),.32),3.72)
    for s in(-1.38,1.38):box(s,.22,.44,2.2,.86,.05,tubm,.015)
    green=mat('green',(.012,.09,.062),.16,coat=.8,var=.1);cr=mat('cream',(.75,.68,.56),.14,coat=.7)
    bx,by=.15,-1.55;SX,SY=1.18,.60
    lathe([(.0,.17),(.40,.17),(.60,.24),(.70,.40),(.76,.62),(.80,.73),(.835,.755),(.84,.775),(.82,.79)],green,(bx,by,0),128,SX,SY,'bath',2);lathe([(.82,.79),(.785,.775),(.75,.66),(.68,.44),(.5,.30),(0,.28)],cr,(bx,by,0),128,SX,SY,'in',2);lathe([(0,.66),(.75,.66)],soap,(bx,by,0),128,SX,SY)
    for a in(-1,1):
        for b in(-1,1):
            o=lathe([(0,0),(.05,0),(.055,.03),(.03,.07),(.035,.13),(.07,.2),(0,.23)],brass,(bx+a*.52,by+b*.22,0),24)
    tx,ty=bx-.0,by+.62;tube([(tx-.09,ty,0),(tx-.09,ty,.95)],.014,brass);tube([(tx+.09,ty,0),(tx+.09,ty,.95)],.014,brass);tube([(tx-.13,ty,.95),(tx+.13,ty,.95)],.02,brass);tube([(tx,ty,.95),(tx,ty-.05,1.12),(tx,ty-.17,1.16),(tx,ty-.26,1.09),(tx,ty-.27,1.02)],.017,brass,True)
    box(bx+.45,by,.803,.19,1.02,.026,wood,.006);candle(bx+.45,by-.28,.816,.10);candle(bx+.43,by-.17,.816,.055);cup(bx+.46,by+.12,.816)
    stool(-1.62,-1.75);towels(-1.62,-1.75,.425,(linen,linen,mustard));stool(1.95,-1.35,.36);lathe([(0,0),(.075,0),(.1,.05),(.085,.16),(.035,.22),(.03,.3),(.04,.31)],tubm,(1.95,-1.35,.365))
    for i in range(7):
        a=i*.9;tube([(1.95,-1.35,.65),(1.95+.10*math.cos(a),-1.35+.10*math.sin(a),.95),(1.95+.26*math.cos(a),-1.35+.2*math.sin(a),1.12+.05*(i%3))],.004,mat('st',(.35,.24,.1),.8),True);cushion(1.95+.26*math.cos(a),-1.35+.2*math.sin(a),1.15+.05*(i%3),.035,.035,.14,mat('gr',(.55,.40,.2),.9),0,0,2)
    G=[(0,-.55,2.46,.17),(-2.95,-1.1,2.25,.15),(3.0,-1.1,2.25,.15)]
    if TALL:G=[(-.02,-.7,2.55,.15),(9,0,2,.1),(-1.25,-1.6,2.3,.12)]
    cam=((-.75,-5.5,1.45),(.08,0,1.44),29) if not TALL else((-.35,-5.9,1.45),(.42,0,1.36),29)
if KIND=='loft':
    bl=boards((.05,.125,.19),.5,5.0);P=circ(.0,1.92,1.12);wall([P],bl,top=5);bar(0,.8,3.04);hbar(-1.12,1.12,1.92);shell(bl,floorw,None,4.6,False)
    # sloping roof and rafters
    ap,ev,hx_=3.75,1.35,3.9
    for s in(-1,1):
        quad([(0,1,ap),(s*hx_,1,ev),(s*hx_,-7,ev),(0,-7,ap)],boards((.055,.13,.19),.55,5.0,False))
        L_=math.hypot(hx_,ap-ev);an=math.atan2(ap-ev,hx_)
        for y in(-.35,-1.55,-2.75,-3.95,-5.1):
            o=box(s*hx_/2,y,(ap+ev)/2-.1,L_,.11,.2,wood,.015);o.rotation_euler=(0,s*an,0)
    box(0,-3,ap-.12,.16,9,.24,wood,.02)
    for y in(-1.55,):box(0,y,2.98+.12,2.3,.1,.16,wood,.015)
    # bed under the window
    box(.25,-1.45,.20,2.0,2.3,.28,wood,.03);cushion(.25,-1.45,.44,1.95,2.25,.30,linen,0,0,8);blanket(.25,-1.85,.625,2.16,1.55,mustard,0,.05,.40,(1.0,.76))
    for x,m,z in((-.28,linen,.72),(.78,linen,.72),(.02,navy,.70),(.52,rust,.68)):cushion(x,-.52 if m==linen else -.72,z,.68 if m==linen else .46,.44 if m==linen else .40,.18,m,.95,0,2.8)
    # rope nest hanging from the rafters
    rope=mat('rope',(.48,.33,.17),.95,bump=.9,bs=60);nx,ny=-2.05,-1.75
    for j in range(9):
        r=.30+.24*math.sin(min(1,j/7)*math.pi/2);z=.42+j*.062;tube([(nx+r*math.cos(a*.0628)*(1+.02*math.sin(a*.7+j)),ny+r*.86*math.sin(a*.0628),z+.006*math.sin(a*1.3+j)) for a in range(101)],.034,rope)
    for a in(.5,2.6,3.7,5.7):tube([(nx+.54*math.cos(a),ny+.46*math.sin(a),.92),(nx+.2*math.cos(a),ny+.18*math.sin(a),1.8),(nx,ny,2.6)],.013,rope,True)
    tube([(nx,ny,2.6),(nx,ny,3.4)],.018,rope);cushion(nx,ny,.86,.78,.66,.24,rust,0,.2,2.6);cushion(nx+.12,ny+.18,1.02,.42,.36,.15,linen,.9,.2,2.6)
    stool(1.72,-1.0);candle(1.66,-1.03,.425,.09);book(1.80,-1.0,.425,.5,rust)
    G=[(2.05,-1.35,1.85,.17),(1.55,-.8,2.3,.10),(-1.35,-.75,2.2,.12)]
    if TALL:G=[(1.12,-1.0,2.35,.13),(9,0,2,.1),(-.95,-.85,2.62,.10)]
    cam=((-.45,-5.6,1.45),(-.05,0,1.52),29) if not TALL else((.05,-6.1,1.5),(.0,0,1.42),30)
if KIND=='lamp':
    rd=mat('red',(.36,.062,.038),.78,bump=.45,bs=3.2,var=.22,vs=1.3);Ps=[arch(x,.88,.72,2.0,2.9) for x in(-2.12,0,2.12)];wall(Ps,rd);shell(rd,floorw,3.72)
    for x in(-2.12,0,2.12):hbar(x-.88,x+.88,2.0)
    box(0,.2,.70,6.6,.84,.055,wood,.015)
    # round bed
    bx,by=.15,-2.05;lathe([(0,.0),(1.22,0),(1.26,.04),(1.26,.26),(1.22,.30),(0,.30)],wood,(bx,by,0),128);lathe([(0,.30),(1.17,.30),(1.21,.36),(1.21,.50),(1.15,.57),(.9,.585),(0,.59)],linen,(bx,by,0),128,sub=1)
    n=90;v=[];f=[]
    for j in range(31):
        r=.02+1.27*j/30
        for i in range(n+1):
            a=math.pi*(1.0+1.0*i/n)-.12;q=max(0,r-1.16);z=.625+.02*math.sin(a*11+r*6)+.016*math.sin(r*17-a*5)-min(.42,q*3.4);rr=min(r,1.235+.018*math.sin(a*26));v.append((bx+rr*math.cos(a),by+rr*math.sin(a)-.05,z))
    for j in range(30):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    mesh('cover',v,f,teal,True).modifiers.new('s','SOLIDIFY').thickness=.03
    for x,y,m,s,rz in((-.42,.72,linen,.66,.35),(.42,.74,linen,.66,-.35),(-.14,.52,rust,.48,.15),(.32,.48,mustard,.42,-.2)):cushion(bx+x,by+y,.80,s,s*.66,.19,m,.85,rz,2.8)
    # telescope
    tx,ty=-2.35,-1.45;top_=(tx,ty,1.36)
    for a in(.4,2.5,4.6):tube([top_,(tx+.42*math.cos(a),ty+.42*math.sin(a),0)],.018,wood);
    lathe([(0,-.06),(.05,-.06),(.055,.05),(.03,.09),(0,.1)],brass,top_)
    d=Vector((.42,.75,.36)).normalized();c0=Vector((tx,ty,1.47))
    for a,b,r in((-.62,-.44,.032),(-.46,-.12,.045),(-.14,.42,.058),(.40,.62,.07)):
        o=lathe([(r*.7,a),(r,a),(r,b),(r*.75,b)],brass,tuple(c0),48);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    for a,r in((-.44,.05),(-.12,.063),(.40,.074),(.62,.078)):
        o=lathe([(r*.7,a-.012),(r,a-.012),(r,a+.012),(r*.7,a+.012)],brass,tuple(c0),48);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    stool(1.75,-1.75,.46);candle(1.69,-1.78,.465,.10);cup(1.83,-1.76,.465);book(-1.1,.12,.73,.3,mustard);book(-1.09,.12,.76,.6,navy)
    G=[(-1.06,-.7,2.5,.15),(2.95,-1.5,2.05,.17),(1.06,-.7,2.5,.15)]
    if TALL:G=[(-1.06,-.6,2.55,.14),(9,0,2,.1),(1.02,-1.1,2.3,.15)]
    cam=((-.25,-6.0,1.62),(.02,0,1.38),29) if not TALL else((-.12,-6.3,1.7),(.03,0,1.32),30)
if KIND!='loft' :pass
for i,g in enumerate(G):pendant(*g,'lampa' if i<2 else 'lampb')
bands()
fo_=mesh('fill',[(-3.2,-5.9,3.3),(1.2,-5.9,3.3),(1.2,-4.6,3.68),(-3.2,-4.6,3.68)],[(0,1,2,3)],emit('fill',(1,.56,.26),.55));fo_.visible_camera=False;fo_.visible_glossy=False;grp(fo_,'lampb')
if KIND in('pool',) and TALL:pass
finish(*cam,dict(G=[list(g) for g in G]),36 if not TALL else 24*W/H)
