// The blue water: used full screen while the room loads, then again inside the laptop as the camera pulls back.
export const WATER = `
uniform float t,L,am,sl,asp; uniform float rip[24]; uniform sampler2D txt;
float h1(float n){ n=fract(n*.1031+.017); n*=n+33.33; n*=n+n; return fract(n); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031+.013); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float ripple(float u){ float s=clamp(u,0.,1.)*23., f=fract(s); int i=int(s); f=f*f*(3.-2.*f); float a=0.,b=0.; for(int k=0;k<24;k++){ if(k==i) a=rip[k]; if(k==i+1) b=rip[k]; } return mix(a,b,f); }
float surf(float x,float z){ return L+sl*(x-.5*asp)*(1.-z*.4)+am*(.0100*sin(x*5.3+t*1.55+z*2.1)+.0065*sin(x*9.7-t*2.15+z*3.4)+.0030*sin(x*23.+t*3.4-z*6.)+.0015*sin(x*41.-t*4.6+z*9.))+ripple(x/asp)*(1.-.55*z); }
float web(vec2 p){ p+=.55*vec2(n2(p*1.1+t*.21),n2(p*1.1-t*.17+7.)); float a=1.-abs(2.*n2(p*2.1+vec2(t*.12,-t*.09))-1.), b=1.-abs(2.*n2(p*2.7+vec2(-t*.10,t*.13)+3.)-1.); return pow(a*b,5.); }
vec3 water(vec2 u, out float air){
  float x=u.x*asp, y=u.y, f=surf(x,0.), b=surf(x,1.)+.040;
  vec3 back=mix(vec3(.075,.250,.965),vec3(.030,.130,.800),smoothstep(-.1,1.05,y+.10*(u.x-.5))); back+=.018*(n2(vec2(x*2.,y*2.-t*.05))-.5);
  vec4 q; vec3 c; air=1.;
  if(y>max(f,b)){ q=texture2D(txt,u); c=mix(back,vec3(1.),q.a); }
  else if(y>f){ air=0.; float z=clamp((y-f)/max(b-f,.004),0.,1.), px=(x-.5*asp)/(1.+z*1.4); float g=n2(vec2(px*13.+t*.5,z*4.5-t*.8))*n2(vec2(px*29.-t*.7,z*9.+t*.6)); c=mix(vec3(.38,.68,1.),vec3(.16,.42,1.),z); c+=vec3(.75,.9,1.)*smoothstep(.34,.62,g)*.75; q=texture2D(txt,u+vec2(.004*sin(t*2.+y*60.),0.)); c=mix(c,vec3(1.),q.a*.85); }
  else { air=0.; float d=f-y, k=smoothstep(0.,.06,d); vec2 w=k*vec2(.0026*sin(y*44.+t*2.1)+.0016*sin(y*83.-t*2.9+x*8.),.0022*sin(x*36.-t*1.7)+.0012*sin(x*71.+t*2.6)); q=texture2D(txt,u+w);
    c=mix(vec3(.105,.400,.985),vec3(.010,.055,.430),smoothstep(0.,.95,d*1.05)); float ray=n2(vec2((x+.30*d)*9.-t*.10,t*.16))*n2(vec2((x+.36*d)*21.+t*.12,3.)); c+=vec3(.30,.62,1.)*ray*1.15*exp(-d*2.6); c+=vec3(.42,.78,1.)*web(vec2(x*3.4,y*5.2+x*.3))*(.10+.75*exp(-d*3.));
    for(int i=0;i<3;i++){ float s=7.+float(i)*7.; vec2 p=vec2(x*s+float(i)*3.7,0.); float co=floor(p.x); p.y=y*s-t*(.40+.55*h1(co+float(i)*31.))+h1(co*1.7+float(i)*9.)*20.; vec2 id=floor(p); float r=h2(id+float(i)*17.); if(r>.915){ vec2 o=vec2(.5+.26*sin(t*1.7+r*90.),.5); float l=length(fract(p)-o), R=.05+.13*fract(r*47.); float e=1.2/s*.10; c+=vec3(.55,.8,1.)*(smoothstep(R,R-.03,l)*.10+smoothstep(.035,.0,abs(l-R))*.40+smoothstep(R*.5,0.,length(fract(p)-o-vec2(-R*.35,R*.35)))*.4)*smoothstep(0.,.05,d); } }
    c=mix(c,vec3(.93,.98,1.),q.a); c+=vec3(.6,.85,1.)*exp(-d*70.)*.45; }
  c+=vec3(1.)*(smoothstep(.0032,.0,abs(y-f))*.55+smoothstep(.0026,.0,abs(y-b))*.28); return clamp(c,0.,1.); }
`;
// a string of springs for the surface, so the pointer and every jump of the loading bar make real waves
export class Tank {
  constructor() { this.t = 0; this.L = -.06; this.goal = .02; this.k = 7; this.c = 4.4; this.v = 0; this.am = 1; this.sl = 0; this.sv = 0; this.h = new Float32Array(24); this.hv = new Float32Array(24); }
  poke(u, s) { const i = Math.max(0, Math.min(23, u * 23)); for (let k = 0; k < 24; k++) this.hv[k] += s * Math.exp(-((k - i) ** 2) / 2.2); }
  step(dt) {
    dt = Math.min(dt, .05); this.t += dt; const a = (this.goal - this.L) * this.k - this.v * this.c; this.v += a * dt; this.L += this.v * dt; this.sv += (-this.sl * 16 - this.sv * 1.5) * dt; this.sl += this.sv * dt;
    const { h, hv } = this; for (let n = 0; n < 2; n++) { for (let k = 0; k < 24; k++) { const l = h[k ? k - 1 : 0], r = h[k < 23 ? k + 1 : 23]; hv[k] += ((l + r - 2 * h[k]) * 150 - h[k] * 22 - hv[k] * 1.9) * dt / 2; } for (let k = 0; k < 24; k++) h[k] += hv[k] * dt / 2; }
    this.am += (1 + Math.min(2.2, Math.abs(this.v) * 5) - this.am) * dt * 3;
  }
  put(u) { u.t.value = this.t; u.L.value = this.L; u.am.value = this.am; u.sl.value = this.sl; }
}
