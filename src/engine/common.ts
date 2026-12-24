// Pieces every scene shares: noise, the evening sky, and the pictures that hold one light each.
export const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
/** Shrinks a sheet of pictures so the engine can see that they arrived. */
export const CHECK = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D T;uniform vec2 res;
void main(){vec2 u=gl_FragCoord.xy/res,e=1./res;float m=0.;for(int y=0;y<6;y++)for(int x=0;x<6;x++)m=max(m,textureLod(T,u+(vec2(x,y)-2.5)/6.*e,0.).r);o=vec4(m,0,0,1);}`;
export const HEAD = `#version 300 es
precision highp float;out vec4 o;
uniform sampler2D T,S;uniform vec2 res,tile,crop,offs;uniform vec3 C,X,Y,Z;uniform vec2 mouse;uniform float t,L,night,tall,fade,mx[12];uniform int cols;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.62,1.22,-1.22,1.62)*p+vec2(17.1,9.2);a*=.5;}return s;}
vec4 raw(int i,vec2 u){vec2 e=.75/(vec2(textureSize(T,0))*tile);u=clamp(u,e,1.-e);return texture(T,(vec2(i%cols,i/cols)+u)*tile);}
vec3 lay(int i,vec2 u){return pow(raw(i,u).rgb,vec3(2.4))*mx[i];}
float caus(vec2 p){float a=vn(p*2.1+vec2(t*.33,t*.21)),b=vn(p*2.3+vec2(-t*.27,t*.3)+4.);return pow(1.-abs(a-b),12.);}
vec2 proj(vec3 q){vec3 v=q-C;float z=-dot(v,Z);return vec2(dot(v,X)/dot(X,X)/z*.5+.5,.5-dot(v,Y)/dot(Y,Y)/z*.5);}
vec3 ray(vec2 u){return normalize(X*(u.x*2.-1.)+Y*(1.-u.y*2.)-Z);}
/* A frosted glass lamp, drawn as a real ball so it stays round at the edge of the view. */
vec3 globe(vec3 col,vec4 b,vec3 d,float on,vec3 around){vec3 v=b.xyz-C;float R=b.w*1.012;vec3 pq=d*dot(v,d)-v;float k=length(pq)/R;if(k>1.06)return col;
 vec3 N=(pq-d*sqrt(max(0.,1.-k*k))*R)/R;vec3 gc=mix(vec3(3.4,1.75,.74),vec3(1.25,.43,.115),pow(clamp(k,0.,1.),2.4))*(1.-.20*N.z);
 return mix(col,mix(vec3(.040,.026,.018)*(.7+.5*N.z)+around,gc,on),smoothstep(1.015,.985,k));}
void show(vec3 col,vec2 s){col*=(1.-.38*pow(length((s-.5)*vec2(1.05,.95)),2.4))*fade;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(1./2.2));o=vec4(col+(hash(gl_FragCoord.xy+fract(t))-.5)/200.,1);}
`;
/** The sky at dusk and at night, with the far shore. */
export const SKY = `
uniform float moon;
vec3 sky(vec3 d){float e=max(0.,d.z);float w=.5+.5*dot(normalize(d.xy),normalize(vec2(-.30,1.)));w=pow(w,6.);
 vec3 hz=mix(vec3(.30,.085,.075),vec3(.84,.22,.045),w),md=mix(vec3(.115,.045,.090),vec3(.34,.082,.075),w),tp=vec3(.016,.022,.070);
 vec3 a=mix(hz,md,smoothstep(0.,.13,e));a=mix(a,tp,smoothstep(.08,.42,e));
 vec3 n=mix(vec3(.020,.060,.090),vec3(.003,.009,.026),smoothstep(0.,.34,e));
 vec2 q=vec2(d.x/d.y*2.2,e*13.);float cl=smoothstep(.46,.78,fb(q+vec2(t*.008,0.)))*smoothstep(.015,.07,e)*(1.-smoothstep(.22,.42,e));
 a=mix(a,mix(vec3(.13,.035,.055),vec3(.95,.20,.065),w*(1.-smoothstep(.02,.2,e))),cl*.8);n=mix(n,vec3(.010,.022,.038),cl*.7);
 return mix(a,n,night);}
vec3 lights(vec3 d){ // sun, moon and stars, not repeated in the soft reflections
 vec3 sd=normalize(vec3(-.30,1.,.035-.10*night)),md=normalize(vec3(moon,1.,.215));float s=dot(d,sd),m=dot(d,md);
 vec3 c=vec3(2.6,1.0,.35)*smoothstep(.99955,.9997,s)*(1.-night)+vec3(1.4,.5,.16)*pow(max(0.,s),90.)*.55*(1.-night);
 c+=(vec3(1.25,1.2,1.05)*smoothstep(.99984,.99990,m)+vec3(.10,.15,.20)*pow(max(0.,m),220.))*night;
 vec2 g=vec2(d.x/d.y,d.z/d.y)*70.;vec2 i=floor(g);float r=hash(i);vec2 f=fract(g)-.5-(vec2(hash(i+3.1),hash(i+7.7))-.5)*.6;c+=vec3(.8,.9,1.)*step(.86,r)*smoothstep(.09,0.,length(f))*(.5+.5*sin(t*(1.+r)+r*50.))*night*night*smoothstep(.02,.1,d.z);return c;}
`;
