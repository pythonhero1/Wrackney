import { HEAD, SKY } from "./common";
/** A lamplit room with the live sea outside its window. The surface can stand anywhere on the glass. */
export const WINDOW = HEAD + SKY + `
uniform vec2 tn;uniform vec3 lit,mir[3];uniform float vel,name,asp;uniform vec3 bc[5];uniform vec4 steam,ball[3];uniform vec3 globe2[3];
float hill(float a){return .012+.030*smoothstep(-.9,.2,a)*(.6+.8*vn(vec2(a*3.,2.)))+.006*vn(vec2(a*21.,5.));}
vec3 far(vec3 d){float a=d.x/d.y;float h=hill(a);vec3 c=sky(d)+lights(d);
 float k=smoothstep(h+.0016,h-.0004,d.z/d.y);vec3 land=mix(vec3(.040,.014,.022),vec3(.004,.010,.017),night);
 vec2 g=vec2(a*46.,d.z/d.y*150.);vec2 i=floor(g);float r=hash(i+9.);land+=vec3(1.3,.65,.22)*step(.80,r)*smoothstep(.34,.0,length(fract(g)-.5))*step(-.1,a)*(.35+.65*night)*step(.0,d.z);
 return mix(c,land,k);}
float gz(vec2 p){return .07-.030*max(0.,p.y-1.)+.09*(vn(p*vec2(.42,.6))-.5)+.03*(vn(p*1.7)-.5);}
const float SY=4.4;
float sign_(vec3 p){if(name<.5)return 0.;vec2 u=vec2((p.x-(tall>.5?.80:0.))/tn.x+.5,(tn.y+(tall>.5?.66:.42)-p.z)/tn.y);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return textureLod(S,u,max(0.,log2(2048./(res.x*(tall>.5?.80:.57))))).r;}
vec3 signCol(vec3 p){float lift=clamp((p.z-.4)/2.,0.,1.);return mix(vec3(1.35,.80,.40),vec3(1.05,.74,.42),night)*(.72+.4*lift);}
vec3 lampPos(int i){float f=float(i);return vec3((tall>.5?1.9:2.35)-1.0*f+.055*f*f,2.4+1.75*f,1.02);}
vec3 posts(vec3 G,vec3 d,float smax,vec3 ab,float under){vec3 c=vec3(0);for(int i=0;i<8;i++){vec3 P=lampPos(i);float s=(P.y-G.y)/d.y;vec3 q=G+d*s;float r=length(q-P),on=step(s,smax);float at=exp(-s*.02);
  vec3 tr=exp(-ab*s);float wide=under>.5?.010:.0022;c+=tr*at*vec3(1.9,.92,.30)*(wide/(r*r+wide*.12))*.23*mix(.35,1.,max(night,under))*max(on,under*.8);}return c;}
float postMask(vec3 G,vec3 d,float smax){float m=0.;for(int i=0;i<8;i++){vec3 P=lampPos(i);float s=(P.y-G.y)/d.y;vec3 q=G+d*s;if(s<smax)m=max(m,smoothstep(.030,.022,abs(q.x-P.x))*step(q.z,P.z-.02));}return m;}
float wave(float x){return .016*sin(x*2.7+t*1.25)+.010*sin(x*6.3-t*1.8)+.020*(vn(vec2(x*1.3+t*.35,t*.2))-.5)+vel*.05*sin(x*4.+t*6.);}
float fish(vec2 p,float f){p.y+=.09*p.x*p.x*sin(f);float b=length(p/vec2(1.,.27+.06*p.x))-1.;vec2 q=p-vec2(-1.22,0.);q.y-=.16*sin(f)*(-q.x);float w=abs(q.y)-(.05-.62*q.x)*.6;float tl=max(w,max(q.x-.32,-q.x-.38));return min(b*.3,tl);}
vec3 above(vec3 G,vec3 d){
 float g0=.04;float lv=max(L,-.4);vec3 col;float smax=200.;
 if(d.z<-.0004){float s=(lv-G.z)/d.z;vec3 p=G+d*s;float dep=lv-gz(p.xy);
  if(dep<0.){float s2=(gz(p.xy)-G.z)/d.z;p=G+d*max(.02,s2);s=s2;}
  smax=s;float fp=s*.0011/max(.02,-d.z);vec2 e=vec2(.05+s*.004,0.);
  vec2 w=p.xy*vec2(.8,1.5);float t1=t*.32;
  #define SW(q) (fb((q)*vec2(1.,1.)+vec2(t1*.6,-t1))+.45*fb((q)*2.9+vec2(-t1,-t1*1.4)))
  float h0=SW(w);vec2 n=vec2(SW(w+e.xy)-h0,SW(w+e.yx)-h0)/e.x;n/=1.+s*.03+fp*fp*600.;
  bool sea=dep>=0.;vec3 nn=normalize(vec3(-n*(sea?.16:.018),1.));vec3 r=reflect(d,nn);r.z=abs(r.z)+.004;float fr=.03+.97*pow(1.-max(0.,dot(-d,nn)),5.);
  vec3 sr=sky(r);vec3 sd=normalize(vec3(-.30,1.,.05));sr+=vec3(2.6,.95,.30)*pow(max(0.,dot(r,sd)),260.)*1.3*(1.-night)+vec3(.9,.95,.9)*pow(max(0.,dot(r,normalize(vec3(moon,1.,.215)))),500.)*3.*night;
  float ss=(SY-p.y)/r.y;if(ss>0.&&p.y<SY){vec3 q=p+r*ss;sr=mix(sr,signCol(q)*.8,sign_(q));}
  for(int i=0;i<8;i++){vec3 P=lampPos(i);if(P.z<lv||P.y<p.y)continue;float k=(P.y-p.y)/r.y;vec3 q=p+r*k;float dd=length((q-P)*vec3(1.,1.,.30));sr+=vec3(1.7,.8,.25)*.0040/(dd*dd+.0016)*mix(.35,1.,night);}
  vec3 deep=mix(vec3(.008,.030,.036),vec3(.0015,.012,.017),night),shal=mix(vec3(.045,.065,.055),vec3(.005,.030,.034),night);
  vec3 body=mix(shal,deep,1.-exp(-max(0.,dep)*3.));
  vec3 sand=mix(vec3(.075,.032,.026),vec3(.007,.011,.015),night)*(.75+.5*fb(p.xy*vec2(1.2,4.5)));
  float wet=smoothstep(-.12,.0,dep);
  col=sea?mix(mix(sand*.7,body,smoothstep(0.,.10,dep)),sr,clamp(fr*1.15+.05,0.,1.)):mix(sand,sr,clamp(fr*(.35+.65*wet)+.10*wet,0.,1.));
  float foam=sea?smoothstep(.028,.0,abs(dep-.018-.012*sin(p.x*2.+t*.8)))*smoothstep(.35,.7,vn(p.xy*7.+t*.2)):0.;col+=foam*mix(vec3(.26,.12,.09),vec3(.03,.06,.075),night)*exp(-s*.05);
  col=mix(col,sky(vec3(d.xy,.012)),smoothstep(40.,170.,s)*.9);
 }else col=far(d);
 float s=(SY-G.y)/d.y;if(s<smax){vec3 q=G+d*s;float a=sign_(q);col=mix(col,signCol(q),a);}
 col=mix(col,mix(vec3(.05,.02,.02),vec3(.004,.008,.012),night),postMask(G,d,smax)*.85);
 col+=posts(G,d,smax,vec3(0),0.);return col;}
vec3 below(vec3 G,vec3 d,float wl){
 d=normalize(vec3(d.xy/vec2(1.12,1.),d.z/1.12));vec2 wob=vec2(vn(G.xz*2.4+vec2(t*.3,t*.22)),vn(G.xz*2.4+vec2(9.-t*.26,t*.3)))-.5;d=normalize(d+vec3(wob.x,0.,wob.y)*.016);
 vec3 ab=vec3(.40,.095,.105);float sg=d.z<0.?(gz(G.xy+d.xy*3.)-.05-G.z)/d.z:1e3,su=d.z>0.?(L-G.z)/d.z:1e3;float s=min(min(max(0.,sg),su),60.);vec3 p=G+d*s;
 float sun=mix(1.,.62,night);
 float lift=clamp(1.-(L-G.z)*.42,0.,1.);vec3 fog=mix(vec3(.0015,.022,.032),vec3(.005,.105,.112),lift*lift)*sun;fog+=vec3(.20,.045,.012)*pow(lift,5.)*(1.-night)*.8;
 vec3 b;if(su<sg){float k=vn(p.xy*1.7+vec2(t*.5,t*.3))-vn(p.xy*2.3-vec2(t*.4,t*.36));float snell=smoothstep(.35,.75,d.z);b=mix(vec3(.006,.11,.115),mix(vec3(.85,.30,.12),vec3(.06,.22,.25),night),clamp(snell+k*1.1,0.,1.))*(1.+1.4*pow(1.-abs(k),9.))*sun;}
 else{b=vec3(.11,.095,.07)*(.6+.7*fb(p.xy*vec2(1.5,5.)))*vec3(.35,1.,.95)*sun*(.55+2.2*caus(p.xy*1.1)*exp(-(L-0.)*.25));}
 vec3 tr=exp(-ab*s);vec3 c=b*tr+fog*(1.-exp(-ab.yyy*s*1.7));
 float a=(SY-G.y)/d.y;if(a<s+.6){vec3 q=G+d*a;q.xz+=wob*.07;float m=sign_(q);vec3 sc=signCol(q)*vec3(.62,1.04,.92)*(1.+.7*caus(q.xz*1.3));c=mix(c,sc*exp(-ab*a*.62)+fog*.25,m*.96);}
 c+=posts(G,d,s,ab*.6,1.)*.8;
 float ang=G.x*1.1+G.z*.35;float ray=pow(fb(vec2(ang*2.3+t*.05,t*.09)),2.2)*2.6;c+=mix(vec3(.26,.16,.07),vec3(.015,.15,.165),.35+.65*night)*ray*exp(-(L-G.z)*.95)*.42*sun;
 for(int i=0;i<16;i++){float f=float(i),r=hash(vec2(f,3.)),yy=1.5+2.6*hash(vec2(f,8.));float span=9.,x=mod(t*(.20+.05*r)+f*.31+r*1.6,span*1.7)-span*.75;vec3 q=G+d*((yy-G.y)/d.y);float z=.75+.38*sin(f*1.7)+.12*sin(t*.4+f)+(hash(vec2(f,1.))-.5)*.5;z=min(z,L-.22);vec2 u=(q.xz-vec2(x,z))/(.10+.045*r);float k=smoothstep(.05,-.05,fish(u,t*7.+f*2.));float sh=smoothstep(-.35,.3,u.y);vec3 fc=mix(vec3(.050,.085,.082),vec3(.003,.013,.017),sh)*(.7+.5*sun)+vec3(.24,.10,.03)*(1.-sh)*lit.x;c=mix(c,fc*exp(-ab*yy*.4)+fog*.35,k*.95);}
 {float cyc=mod(t,34.);float x=-5.8+cyc*.62;float yy=1.9;vec3 q=G+d*((yy-G.y)/d.y);float z=min((tall>.5?1.66:.86)+.08*sin(t*.5),L-.40);vec2 u=(q.xz-vec2(x,z))/(tall>.5?.52:.80);u.y-=.075*sin(u.x*2.4-t*2.2)*(1.-u.x*.7);
  float ta=clamp((u.x+1.)/1.75,0.,1.);float th=.035+.225*pow(sin(3.14159*pow(ta,.82)),.8);float bd=(abs(u.y)-th*smoothstep(-1.02,-.9,u.x)*smoothstep(.78,.60,u.x));bd=max(bd,max(-1.-u.x,u.x-.78));
  float hd=(length((u-vec2(.74,.045))/vec2(.185,.140))-1.)*.14,sn=(length((u-vec2(.90,.015))/vec2(.085,.066))-1.)*.066;
  vec2 a1=mat2(.80,.60,-.60,.80)*(u-vec2(.22,-.24));float fl=(length(a1/vec2(.075,.21))-1.)*.075;
  float t1=(length((mat2(.94,-.34,.34,.94)*(u-vec2(-1.10,.045)))/vec2(.17,.045))-1.)*.045,t2=(length((mat2(.94,.34,-.34,.94)*(u-vec2(-1.10,-.05)))/vec2(.17,.045))-1.)*.045;
  float sd=min(min(bd,min(hd,sn)),min(fl,min(t1,t2)));float h=clamp(.5+.5*(hd-bd)/.09,0.,1.);sd=min(sd,mix(hd,bd,h)-.09*h*(1.-h));
  float k=smoothstep(.007,-.007,sd)*smoothstep(1.35,1.7,L);float top=smoothstep(-.02,.16,u.y+.02)*smoothstep(-.11,-.0,sd);
  vec3 sc=vec3(.0035,.010,.012)+vec3(.020,.115,.115)*top*(.7+1.1*caus(u*2.6))*sun+vec3(.10,.045,.014)*lit.x*smoothstep(.02,-.2,u.y)*.30;c=mix(c,sc+fog*.12,k*.97);c=mix(c,vec3(.0),smoothstep(.020,.012,length(u-vec2(.80,.075)))*k*.8);}
 for(int i=0;i<3;i++){float f=float(i);vec2 u=(G.xz+mouse*.05*f)*(5.+f*5.)+vec2(t*(.10+.05*f),-t*.05+f*7.);vec2 id=floor(u);float r=hash(id+f*31.);vec2 q=fract(u)-.5-(vec2(hash(id+1.),hash(id+2.))-.5)*.7;c+=vec3(.20,.36,.30)*step(.62,r)*smoothstep(.07,.0,length(q))*(.10+.25*lift+.14*lit.x);}
 return c;}
void main(){
 vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;vec2 iu=offs+s*crop;
 vec3 d0=ray(iu);vec3 G=C+d0*((.54-C.y)/d0.y);vec3 d=normalize(G-(C+vec3(mouse.x*.16,0.,-mouse.y*.07)));
 float A=lay(8,iu).r;vec3 room=vec3(0);float up=smoothstep(.5,2.4,L);
 vec2 cp=vec2(iu.x*5.,iu.y*3.6);float cz=caus(cp*.9)*1.5+caus(cp*.55+3.)*.9;
 float floor_=smoothstep(.70,.80,iu.y);
 for(int i=0;i<5;i++){room+=lay(i,iu)*bc[i]*(1.+cz*up*(1.-floor_*.75)*.95);}
 float fk=.86+.14*vn(vec2(t*5.,1.))+.06*sin(t*17.);
 room+=lay(5,iu)*lit.x+lay(6,iu)*lit.y+lay(7,iu)*lit.z*fk;
 for(int i=0;i<3;i++)room=globe(room,ball[i],d0,i<2?lit.x:lit.y,bc[3]*.05+(lit.x+lit.y)*vec3(.03,.014,.005));
 vec3 col=room;
 if(A<.995){float wl=L+wave(G.x);float under=smoothstep(.006,-.006,G.z-wl);vec3 c;
  vec3 d1=d;
  if(under<.5)c=above(G,d1);else c=below(G,d,wl);
  float g=G.z-wl;c+=mix(vec3(1.05,.42,.18),vec3(.16,.50,.50),night)*exp(-pow((g+.004)/.0065,2.))*.75;c*=1.-.45*exp(-pow((g+.028)/.020,2.));c+=vec3(.02,.12,.12)*smoothstep(-.20,0.,g)*under*.45;
  // the room, faintly, in the glass
  for(int i=0;i<3;i++){vec2 q=iu-mir[i].xy;q.y*=asp;float r=mir[i].z,k=length(q);float on=i<2?lit.x:lit.y;c+=vec3(1.,.55,.24)*on*(smoothstep(r*1.25,r*.3,k)*.05+.00035/(k*k+.0025));}
  col=c*(1.-A)+room;}
 // steam from the bath
 vec2 q=(iu-steam.xy)/steam.zw;if(steam.z>0.&&abs(q.x)<1.&&q.y<0.&&q.y>-1.){float y=-q.y;float n=fb(vec2(q.x*2.2+sin(y*4.+t*.3)*.25,y*3.-t*.22)+3.);float k=smoothstep(.42,.80,n)*(1.-abs(q.x))*smoothstep(0.,.12,y)*pow(1.-y,1.6);col+=k*(vec3(.17,.085,.04)*(lit.y*.8+lit.z*.4)+bc[2]*.10);}
 for(int i=0;i<3;i++){vec2 q=iu-globe2[i].xy;q.y*=asp;float on=i<2?lit.x:lit.y;float k=length(q);col+=vec3(1.,.50,.20)*on*.0007/(k*k+.0035);}
 show(col,s);}`;
