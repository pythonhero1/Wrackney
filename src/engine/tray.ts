import { HEAD } from "./common";
/** The island carved in limestone, in a walnut tray. A lamp swings round it and real water fills the tray. */
export const TRAY = HEAD + `
uniform float lamp;uniform vec4 box;uniform vec2 hr;
float hgt(vec2 u){return hr.x+raw(9,u).r*hr.y;}
vec3 dry(vec2 u){float a=mod(lamp,8.);int i=int(floor(a))%8,j=(i+1)%8;float f=fract(a);f=f*f*(3.-2.*f);
 vec3 c=lay(i,u)*(1.-f)+lay(j,u)*f;vec3 amb=vec3(0);for(int k=0;k<8;k+=2)amb+=lay(k,u);return c*1.5+dot(amb,vec3(.3333))*vec3(.05,.075,.10)+lay(8,u)*1.25;}
void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;vec2 u=offs+s*crop;vec3 d=ray(u);float h=hgt(u);vec3 col=dry(u);
 float ang=lamp/8.*6.28318;vec3 LP=vec3(9.6*cos(ang),-2.3+9.2*sin(ang),5.4);
 float k=(L-C.z)/d.z;vec3 p=C+d*k;
 if(h<L+.05&&p.x>box.x&&p.x<box.y&&p.y>box.z&&p.y<box.w){
  float dep=max(0.,L-h);vec2 w=p.xy*1.5;float e=.06;
  #define W(q) (fb((q)+vec2(t*.10,-t*.13))+.35*fb((q)*2.7+vec2(-t*.16,t*.12)))
  float n0=W(w);vec2 g=vec2(W(w+vec2(e,0.))-n0,W(w+vec2(0.,e))-n0)/e;vec3 n=normalize(vec3(-g*.085,1.));
  vec2 bu=u+g*vec2(.006,-.006)*min(1.,dep*2.);if(hgt(bu)>L)bu=u;vec3 bed=dry(bu);
  vec3 toL=normalize(LP-p);float lam=pow(clamp(9./length(LP-p),0.,2.),2.);
  bed*=1.+caus(p.xy*1.3)*1.1*smoothstep(0.,.25,dep);
  vec3 ab=vec3(3.2,.80,.85);vec3 c=bed*exp(-ab*dep*1.35)+vec3(.004,.085,.092)*(1.-exp(-dep*2.6))*(.35+.65*lam*max(.2,toL.z));
  vec3 r=reflect(d,n);float fr=.03+.97*pow(1.-max(0.,dot(-d,n)),5.);
  c+=vec3(1.,.56,.24)*(pow(max(0.,dot(r,toL)),420.)*9.+pow(max(0.,dot(r,toL)),30.)*.16);c+=vec3(.05,.03,.02)*fr;
  if(r.z>0.){vec2 q=proj(p+r*(1.42-L)/r.z);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c+=lay(8,q)*step(1.,hgt(q))*.55;}
  float edge=smoothstep(.055,.0,abs(L-h-.012));c+=vec3(.30,.42,.36)*edge*lam*.28*(.5+.8*vn(p.xy*9.+t*.3));
  col=mix(col,c,smoothstep(-.012,.012,L-h));}
 show(col*1.18,s);}`;
