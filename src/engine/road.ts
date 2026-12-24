import { HEAD, SKY } from "./common";
/** The stone road to the island at dusk. The tide comes over it, and a carried lantern lights the way. */
export const ROAD = HEAD + SKY + `
uniform float walk,hand;uniform vec2 hr;uniform vec3 posts[11],lan[6],house;
float hgt(vec2 u){return hr.x+raw(9,u).r*hr.y;}
vec3 dry(vec2 u){float w=clamp(walk,0.,4.999);int i=int(w);float f=fract(w);f=f*f*(3.-2.*f);vec3 l=mix(lay(3+i,u),lay(4+i,u),f);
 return lay(0,u)*mix(vec3(1.25,.72,.62),vec3(.42,.62,.80),night)+lay(1,u)*mix(vec3(1.25),vec3(.05,.035,.06),night)+lay(2,u)*mix(.55,1.25,night)+l*hand*(.92+.1*vn(vec2(t*5.,2.)));}
vec3 up(vec3 d){return sky(d)+lights(d);}
void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;vec2 u=offs+s*crop;vec3 d=ray(u);float A=raw(10,u).r,h=A<.5?-9.:hgt(u);
 vec3 col=dry(u)+(1.-A)*up(d);vec3 H=mix(lan[int(min(walk,4.999))],lan[int(min(walk,4.999))+1],fract(min(walk,4.999)));
 if(d.z<-.0003&&h<L+.03){float k=(L-C.z)/d.z;vec3 p=C+d*k;float dep=clamp(L-h,0.,3.);
  float fp=k*.0011/max(.02,-d.z);vec2 w=p.xy*vec2(1.1,1.7);float e=.05+k*.004;float t1=t*.34;
  #define W(q) (fb((q)+vec2(t1*.6,-t1))+.45*fb((q)*2.9+vec2(-t1,-t1*1.4)))
  float n0=W(w);vec2 g=vec2(W(w+vec2(e,0.))-n0,W(w+vec2(0.,e))-n0)/e;g/=1.+k*.02+fp*fp*500.;float calm=smoothstep(0.,.18,dep);
  vec3 n=normalize(vec3(-g*mix(.03,.115,calm),1.));vec3 r=reflect(d,n);r.z=abs(r.z)+.003;float fr=.03+.97*pow(1.-max(0.,dot(-d,n)),5.);
  vec3 sr=sky(r);vec3 sd=normalize(vec3(-.30,1.,.05));sr+=vec3(2.6,.95,.30)*pow(max(0.,dot(r,sd)),260.)*1.2*(1.-night)+vec3(.9,.95,.9)*pow(max(0.,dot(r,normalize(vec3(moon,1.,.215)))),420.)*3.*night;
  float si=(58.-p.y)/r.y;if(si>0.&&p.y<56.){vec3 q=p+r*si;vec2 qu=proj(q);if(q.z<13.&&qu.x>0.&&qu.x<1.&&qu.y>0.){float qa=raw(10,qu).r*smoothstep(.2,.9,q.z);sr=mix(sr,lay(0,qu)*.6+lay(1,qu)*(1.-night)+lay(2,qu)*mix(.55,1.25,night),qa);}}
  for(int i=0;i<12;i++){vec3 P=i<11?posts[i]:H;if(P.y<p.y)continue;float kk=(P.y-p.y)/r.y;vec3 q=p+r*kk;float dd=length((q-P)*vec3(1.,1.,.32));sr+=vec3(1.7,.76,.25)*.0046/(dd*dd+.0018)*(i<11?mix(.4,1.,night):hand);}
  vec3 bed=dry(clamp(u+g*vec2(.004,.004)*calm,0.,1.));vec3 ab=vec3(2.6,.9,.85);
  vec3 body=bed*exp(-ab*dep*2.2)+mix(vec3(.030,.045,.040),vec3(.003,.020,.026),night)*(1.-exp(-dep*4.));
  vec3 c=mix(body,sr,clamp(fr*1.1+.04,0.,1.));
  float foam=smoothstep(.035,.0,abs(dep-.018-.012*sin(p.x*2.+t*.8)))*smoothstep(.35,.7,vn(p.xy*7.+t*.2));c+=foam*mix(vec3(.30,.16,.12),vec3(.05,.08,.10),night)*exp(-k*.05);
  c=mix(c,sky(vec3(d.xy,.012)),smoothstep(60.,240.,k)*.85);col=mix(col,c,smoothstep(-.02,.02,L-h));}
 // the lighthouse beam goes round
 float ba=t*.42;vec3 bd=vec3(cos(ba),sin(ba),-.012);vec3 w0=C-house;float b=dot(d,bd),dd=dot(d,w0),ee=dot(bd,w0),den=1.-b*b;float sc=(b*ee-dd)/den,tc=(ee-b*dd)/den;
 if(sc>0.&&tc>0.&&(sc<62.||A<.5)){float ds=length(C+d*sc-house-bd*tc);col+=vec3(1.,.72,.42)*exp(-ds*ds/(.10+tc*tc*.0016))*exp(-tc*.030)*.20*mix(.15,1.,night)*step(1e-4,den);}
 float fl=pow(max(0.,dot(bd,normalize(C-house))),60.);vec2 q=(u-proj(house))*vec2(1.,crop.x/crop.y*res.y/res.x);col+=vec3(1.,.66,.34)*(.00016+.0016*fl)*mix(.3,1.,night)/(dot(q,q)+.0004);
 vec3 hv=H-C;vec2 hp=(u-proj(H))*vec2(1.,crop.x/crop.y*res.y/res.x);float hs=1./length(hv);col+=vec3(1.,.52,.20)*hand*(.0010*hs*hs/(dot(hp,hp)+.0010*hs*hs)*3.+smoothstep(.055*hs,.03*hs,length(hp*vec2(1.25,1.)))*3.);
 show(col*1.25,s);}`;
