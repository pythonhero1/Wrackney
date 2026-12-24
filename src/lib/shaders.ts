const VERSION = "#version 300 es\nprecision highp float;precision highp int;\n";
const PROJECT = `
uniform vec3 Cc,Xc,Yc,Zc;uniform vec2 Fc,fit,off;
vec4 project(vec3 p){vec3 q=p-Cc;float w=-dot(q,Zc);
 return vec4((Fc.x*dot(q,Xc)-2.*off.x*w)/fit.x,(Fc.y*dot(q,Yc)+2.*off.y*w)/fit.y,w-.12,w);}`;
// Heights are stored in three overlapping steps, which keeps them exact enough to draw a shoreline.
const HEIGHT = `
vec3 pack(float z){return clamp(vec3((z+3.2)/2.8,(z+.4)/.9,(z-.5)/.9),0.,1.);}
float unpack(vec3 c){return -3.2+c.r*2.8+c.g*.9+c.b*.9;}
bool isSky(vec3 c){return c.b>.5&&c.r<.5;}`;

/** Rebuilds a rendered picture as a 3D surface, seen from wherever the camera is now. */
export const SURFACE_VS = `${VERSION}${PROJECT}
layout(location=0) in float aD;layout(location=1) in float aE;
uniform vec3 C,X,Y,Z;uniform vec2 F;uniform int N;out vec3 P;out float edge;
void main(){vec2 u=vec2(gl_VertexID%N,gl_VertexID/N)/float(N-1);
 vec3 d=normalize(X*((u.x*2.-1.)/F.x)+Y*((1.-u.y*2.)/F.y)-Z);
 P=C+d*.5*exp(aD*6.6846);edge=aE;gl_Position=project(P);}`;
export const SURFACE_FS = `${VERSION}${HEIGHT}
in vec3 P;in float edge;uniform sampler2D T;uniform vec3 C,X,Y,Z;uniform vec2 F;uniform float night,mixin,size,fly;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec3 q=P-C;float w=-dot(q,Z);vec2 u=vec2(F.x*dot(q,X)/w+1.,1.-F.y*dot(q,Y)/w)*.5;
 float e=.75/size;u=clamp(u,e,1.-e);
 vec3 a=texture(T,u*vec2(.5,2./3.)).rgb,b=texture(T,vec2(.5+u.x*.5,u.y*2./3.)).rgb;
 vec3 h=texture(T,vec2(clamp(u.x,2.*e,1.-2.*e)*.25,2./3.+clamp(u.y,2.*e,1.-2.*e)/3.)).rgb;
 // Scraps of a chimney or a tree left on the sky or the sea bed behind it.
 if(fly>.5&&!isSky(h)&&(dot(q,q)>4900.&&P.z>0.||P.z<-.35&&unpack(h)>P.z+.5))discard;
 // The whole-island picture ends somewhere: let its sea bed slope into deep water there.
 if(fly>1.5&&!isSky(h)){float z=unpack(h),b=min(min(u.x,1.-u.x),min(u.y,1.-u.y));h=pack(mix(-3.2,z,max(smoothstep(0.,.2,b),smoothstep(.25,.5,z))));}
 float k=mixin>=1.?1.:mixin*(1.-smoothstep(.10,.34,edge)*(1.-mixin));
 // Light adds up, so dusk is the day fading out while the lamps come on.
 vec3 c=max(mix(a,b,night),b*smoothstep(0.,.35,night));
 o0=vec4(c,k);if(k<.02)discard;o1=vec4(h,k>.5?1.:0.);}`;

/** Small solid things: the rowing boat and the gulls. */
export const SOLID_VS = `${VERSION}${PROJECT}
layout(location=0) in vec3 p;layout(location=1) in vec3 c;layout(location=2) in vec3 n;uniform mat4 M;uniform float flap;out vec3 P,col,nor;
void main(){vec3 q=p;q.z+=abs(p.y)*flap;P=(M*vec4(q,1)).xyz;col=c;nor=mat3(M)*n;gl_Position=project(P);}`;
export const SOLID_FS = `${VERSION}${HEIGHT}
in vec3 P,col,nor;uniform float night,gold;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec3 n=normalize(nor);if(!gl_FrontFacing)n=-n;float l=max(0.,dot(n,normalize(vec3(-.695,.37,.616))));
 vec3 c=col*(vec3(.60,.61,.62)+vec3(.58,.54,.46)*l);c=mix(c,col*vec3(.10,.14,.22),night);o0=vec4(c,1);o1=vec4(pack(P.z),1);}`;

export const QUAD_VS = `${VERSION}void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
/** The sea and the sky, drawn over the finished surface. A point lower than the sea is under water. */
export const SEA_FS = `${VERSION}${HEIGHT}
uniform sampler2D A,H;uniform vec2 res,fit,off,Fc;uniform vec3 Cc,Xc,Yc,Zc,lamp;uniform float h,t,day,gold,debug;uniform vec4 boat;out vec4 outc;
vec3 pic(vec2 s){return texture(A,s).rgb;}
vec3 code(vec2 s){return texture(H,s).rgb;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.3+vn(p*4.3+1.7)*.15;}
float swell(vec2 p){return fb(p*vec2(1.1,2.1)+vec2(t*.10,-t*.16))+.5*fb(p*vec2(2.7,4.3)+vec2(-t*.15,-t*.12));}
vec3 sky(vec3 d){float e=max(0.,d.z);
 vec3 dy=mix(vec3(.88,.93,.92),vec3(.42,.68,.82),smoothstep(0.,.42,e));
 float west=.5+.5*dot(normalize(d.xy+1e-5),normalize(vec2(-.9,.35)));
 vec3 gd=mix(mix(vec3(.98,.80,.60),vec3(.99,.62,.38),west),vec3(.44,.56,.70),smoothstep(0.,.36,e));
 vec3 nt=mix(vec3(.10,.17,.28),vec3(.015,.035,.085),smoothstep(0.,.5,e));
 vec3 c=mix(nt,mix(dy,gd,gold*.9),day);
 float cl=smoothstep(.52,.85,fb(vec2(atan(d.y,d.x)*4.,e*14.)+vec2(t*.006,0)))*smoothstep(.02,.12,e)*(1.-smoothstep(.3,.6,e));
 return mix(c,mix(vec3(.12,.17,.26),mix(vec3(.97,.98,.97),vec3(1.,.78,.62),gold),day),cl*.55);}
vec3 stars(vec3 d){vec2 g=vec2(atan(d.y,d.x)*46.,d.z*62.);vec2 i=floor(g),f=fract(g)-.5;float r=hash(i);vec2 o=(vec2(hash(i+3.1),hash(i+7.7))-.5)*.7;
 float s=step(.82,r)*smoothstep(.10,.0,length(f-o))*(.45+.55*sin(t*(1.+r*2.)+r*40.));vec3 m=normalize(vec3(-.42,.80,.40));float a=dot(d,m);
 return vec3(.85,.92,1.)*s*smoothstep(.03,.16,d.z)+vec3(.95,.96,.90)*smoothstep(.99935,.9995,a)+vec3(.25,.33,.45)*pow(max(0.,a),180.)*.7;}
void main(){
 vec2 s=gl_FragCoord.xy/res,n0=(s*2.-1.);n0=vec2(n0.x*fit.x+2.*off.x,n0.y*fit.y-2.*off.y);
 vec3 d=normalize(Xc*(n0.x/Fc.x)+Yc*(n0.y/Fc.y)-Zc);vec3 k=code(s),bed=pic(s);
 vec3 warm=mix(vec3(1),vec3(1.13,.93,.74),gold*day);
 float ph=t*.42,open=1.-day;vec3 col;float reach=400.;
 if(isSky(k)&&d.z>-.0005){col=sky(d)+stars(d)*open;}
 else{
  float z=isSky(k)?-3.2:unpack(k),lv=h+.012*sin(t*.7);vec3 p=Cc+d*((lv-Cc.z)/min(d.z,-1e-4));
  bool below=d.z<-1e-4;if(!below)p=Cc+d*30.;
  vec2 q=abs(p.xy-vec2(2.75,-3.55))-vec2(.95,.5);float inp=step(max(q.x,q.y),.3);
  if(below&&lv<.6){vec3 p2=Cc+d*((.6-Cc.z)/d.z);vec2 q2=abs(p2.xy-vec2(2.75,-3.55))-vec2(.95,.5);if(max(q2.x,q2.y)<.14&&z<.6){lv=.6;p=p2;}}
  vec3 land=below?Cc+d*((z-Cc.z)/d.z):p;
  float level=smoothstep(.02,.12,-d.z),cloud=smoothstep(.52,.78,fb(land.xy*.11+vec2(t*.018,t*.007)))*day*level;
  float damp=smoothstep(.34,0.,z-lv)*step(z,1.25);bed*=mix(vec3(1),vec3(.74,.73,.76),damp*.8)*warm;
  vec2 bq=(Cc+d*((boat.z-Cc.z)/min(d.z,-1e-4))).xy-boat.xy;bq=vec2(cos(.5)*bq.x+sin(.5)*bq.y,-sin(.5)*bq.x+cos(.5)*bq.y);
  float sh=below&&level>.5?smoothstep(1.2,.6,length(bq/vec2(.80,.36)-vec2(.10,-.12))):0.;
  float wet=below&&debug<.5?smoothstep(-.004,.012,lv-z):0.;col=bed;reach=length((wet>.5?p:land)-Cc);
  if(wet>0.){
   float far=length(p-Cc),e=.06+far*.0012;float s0=swell(p.xy);vec2 n=vec2(swell(p.xy+vec2(e,0))-s0,swell(p.xy+vec2(0,e))-s0)/e;float px=far*2.*fit.y/(Fc.y*res.y)/max(.02,-d.z);n*=1./(1.+far*.012+px*px*900.);
   float dep=lv-z;vec2 s2=s+n*.0045*min(1.,dep*2.5)*vec2(1,-1);vec3 k2=code(s2);float z2=unpack(k2);if(z2>lv||isSky(k2)){s2=s;z2=z;}
   dep=(lv-z2)/max(.3,-d.z);vec3 b=pic(s2)*warm;
   float k1=vn(p.xy*3.1+vec2(t*.35,t*.2)),kk=vn(p.xy*3.3+vec2(-t*.3,t*.26)+5.);float ca=pow(1.-abs(k1-kk),14.)*day;
   b+=ca*.20*exp(-dep*1.5)*smoothstep(0.,.12,dep);
   vec3 clear=b*exp(-dep*vec3(1.75,.42,.50));
   vec3 deep=mix(vec3(.13,.55,.56),vec3(.015,.24,.32),smoothstep(.2,3.4,dep));deep*=mix(vec3(.10,.15,.24),mix(vec3(1),vec3(.98,.84,.80),gold),day);
   vec3 w=mix(clear,deep,1.-exp(-dep*.95));
   vec3 nn=normalize(vec3(-n*.25,1.)),r=reflect(d,nn);r.z=abs(r.z)*.8+.02;float fr=.03+.72*pow(1.-max(0.,dot(-d,nn)),4.);
   w=mix(w,sky(r),fr);
   vec3 sun=normalize(vec3(-.42,.62,.66)),low=normalize(vec3(-.72,.62,.16)),moon=normalize(vec3(-.42,.80,.40));
   w+=vec3(1.,.95,.82)*pow(max(0.,dot(r,sun)),150.)*.34*(1.-cloud)*day*(1.-gold)+vec3(1.,.66,.36)*pow(max(0.,dot(r,low)),60.)*.6*gold*day+vec3(.62,.72,.85)*pow(max(0.,dot(r,moon)),110.)*.5*open;
   float g=fb(p.xy*5.+vec2(t*.1,-t*.07)),g2=vn(p.xy*17.-t*.12);
   float edge=smoothstep(.05,.0,dep-.035*g)*.9,ln=smoothstep(.86,1.,sin(dep*13.+t*.55+g*2.6))*exp(-dep*4.5)*smoothstep(.42,.62,g);
   float fo=clamp((edge+ln*.85)*(.55+.6*g2)*(1.-inp*.8),0.,.95)/(1.+far*.02);
   w=mix(w,mix(vec3(.20,.27,.36),mix(vec3(.98,.99,.97),vec3(1.,.90,.80),gold),day),fo);col=mix(bed,w,wet);
   if(z<=lv)col=mix(col,sky(vec3(d.xy,.01)),smoothstep(45.,260.,far)*.92);
  }
  col*=1.-sh*.34*step(z,boat.z+.35);col*=1.-cloud*.17;
  // Lighthouse beam where it lands.
  vec3 g0=(wet>.5?p:land);vec2 v=g0.xy-lamp.xy;float rr=length(v),an=atan(v.y,v.x)-ph,w1=cos(an);
  col+=vec3(1.,.80,.50)*open*exp(-pow(sin(an)/.085,2.))*step(0.,w1)*smoothstep(2.6,5.,rr)*exp(-rr*.05)*(.10+.5*dot(col,vec3(.4)))*step(z,1.8);
 }
 // The beam in the air, and the glow around the lamp.
 if(open>.01){vec3 bd=normalize(vec3(cos(ph),sin(ph),-.035)),w0=Cc-lamp;float b=dot(d,bd),dd=dot(d,w0),e=dot(bd,w0),den=max(1e-4,1.-b*b),sc=(b*e-dd)/den,tc=(e-b*dd)/den;
  if(tc>0.&&sc>0.&&sc<reach){float gap=length(w0+d*sc-bd*tc),wd=.05+.085*tc;col+=vec3(1.,.82,.54)*open*.30*exp(-pow(gap/wd,2.))*exp(-tc*.09);}
  float s1=-dot(d,w0),gl=length(w0+d*s1);if(s1>0.)col+=vec3(1.,.76,.42)*open*(.010/(gl*gl+.012)*.22);}
 if(debug>.5&&debug<1.5&&!isSky(k))col=bed;
 if(debug>1.5){float z=isSky(k)?3.:unpack(k);float f=clamp((z+1.)/2.4,0.,1.);col=mix(vec3(.04,.23,.28),vec3(.99,.96,.88),f);col=mix(col,vec3(1.,.79,.09),1.-smoothstep(0.,.05,abs(fract(z*5.)-.5)*.4)*1.);if(z<h)col=mix(col,vec3(.12,.50,.50),.65);}
 outc=vec4(col,1);}`;
