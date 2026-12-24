import { HEAD } from "./common";
/** Supper for two in the dark. One lamp hangs over the table and goes where you move it. */
export const TABLE = HEAD + `
uniform vec3 at;uniform vec4 grid;
void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;vec2 u=offs+s*crop;vec3 d=ray(u);
 vec2 g=vec2(clamp((at.x-grid.x)/grid.y,0.,2.999),clamp((grid.z-at.y)/grid.w,0.,1.999));ivec2 i=ivec2(g);vec2 f=fract(g);f=mix(f,f*f*(3.-2.*f),.6);
 int a=i.y*4+i.x;vec3 col=mix(mix(lay(a,u),lay(a+1,u),f.x),mix(lay(a+4,u),lay(a+5,u),f.x),f.y);
 vec3 p=C+d*(-C.z/d.z);float r=length(p.xy-at.xy);
 vec3 amb=lay(1,u)+lay(4,u)+lay(7,u)+lay(10,u);col=col*(1.12+.5*exp(-r*r*.9))*(.97+.05*vn(vec2(t*4.,1.)))+dot(amb,vec3(.333))*vec3(.030,.046,.062);
 col=globe(col,vec4(at,.10),d,1.,vec3(0));vec2 q=(u-proj(at))*vec2(1.,crop.x/crop.y*res.y/res.x);col+=vec3(1.,.50,.20)*.0012/(dot(q,q)+.004);
 show(col*1.45,s);}`;
