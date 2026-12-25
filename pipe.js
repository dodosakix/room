// The picture itself. The room is drawn at a size the graphics chip can keep up with, then glow and colour, then a sharp enlargement to the real screen.
import * as T from 'three';
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const EYE = 'varying vec2 v; varying float ex; uniform sampler2D eye; uniform vec3 ek; void main(){ v=uv; float l=texture2D(eye,vec2(.5)).r; ex=l>0.?clamp(pow(ek.x/l,ek.y),1.,ek.z):1.; gl_Position=vec4(position.xy,0.,1.); }';   // the eye opens a little where it is dark, like a camera does
export function pipe(R) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const rg = new T.Vector2(1, 1), quad = new T.Mesh(g), sc = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; sc.add(quad); sc.matrixWorldAutoUpdate = false;
  const run = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, oc); }, mat = (u, f, vs = VS) => new T.ShaderMaterial({ uniforms: { ...u, rg: { value: rg } }, vertexShader: vs, fragmentShader: 'varying vec2 v; uniform vec2 rg;\n#define TX(m,u) texture2D(m,min((u)*rg,rg-.5/vec2(textureSize(m,0))))\n#define TL(m,u) textureLod(m,min((u)*rg,rg-.5/vec2(textureSize(m,0))),0.)\n' + f, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
  const hdr = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o });
  const main = hdr({ samples: 4, depthBuffer: true }), extra = hdr(), ldr = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), ldr2 = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), B = [0, 1, 2, 3].map(() => [hdr(), hdr()]);
  const down = mat({ m: { value: null }, px: { value: new T.Vector2() }, th: { value: 1 } }, `uniform sampler2D m; uniform vec2 px; uniform float th; vec3 s(vec2 o){ return clamp(TX(m,v+o*px).rgb,0.,30.); } void main(){ vec3 c=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.25; if(th>0.){ float l=dot(c,vec3(.299,.587,.114)); c*=smoothstep(.85,1.25,l)/(1.+.05*l); } gl_FragColor=vec4(c,1.); }`);
  const blur = mat({ m: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D m; uniform vec2 d; void main(){ vec3 c=TX(m,v).rgb*.196; c+=(TX(m,v+d*1.411).rgb+TX(m,v-d*1.411).rgb)*.2969; c+=(TX(m,v+d*3.294).rgb+TX(m,v-d*3.294).rgb)*.0945; c+=(TX(m,v+d*5.176).rgb+TX(m,v-d*5.176).rgb)*.0104; gl_FragColor=vec4(c,1.); }');
  const grade = mat({ tDiffuse: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, bl: { value: .17 }, toneMappingExposure: { value: 1.9 }, t: { value: 0 }, fl: { value: 0 }, asp: { value: 1 }, wb: { value: 0 }, raw: { value: 1 }, eye: { value: null }, ek: { value: new T.Vector3(.10, .5, 1.7) } }, `varying float ex; uniform sampler2D tDiffuse,b0,b1,b2,b3; uniform float t,fl,asp,wb,raw,bl;
#include <tonemapping_pars_fragment>
  float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
  void main(){ float r2=dot((v-.5)*vec2(min(asp,1.8)/1.4,1.),(v-.5)*vec2(min(asp,1.8)/1.4,1.)); vec2 o=(v-.5)*r2*.0009; vec4 mid=TX(tDiffuse,v); vec3 q=vec3(TX(tDiffuse,v+o).r,mid.g,TX(tDiffuse,v-o).b);
    float hole=clamp(-mid.b/64.,0.,1.); if(hole>0.) q=vec3(mid.rg,mid.b+64.*hole)/max(1.-hole,.02); q=max(q,0.);
    q+=bl*(TX(b0,v).rgb*1.14+TX(b1,v).rgb*.60+TX(b2,v).rgb*.62+TX(b3,v).rgb*.64);
    q*=(1.-.44*smoothstep(.14,.80,r2))*mix(vec3(1.),vec3(.90,1.,1.34),wb); q=q*ex+fl*vec3(1.,.98,.95)*.9; q=AgXToneMapping(q); q=mix(q*12.92,1.055*pow(max(q,vec3(0.)),vec3(.41666))-.055,step(.0031308,q));
    q=clamp(q,0.,1.); q=mix(q,q*q*(3.-2.*q),.42); float l=dot(q,vec3(.3,.59,.11)); q=mix(vec3(l),q,1.26); q+=(h(v*1.7+fract(t*.37))-.5)*.016; if(raw>0.) q=mix(q,pow(max(mid.rgb,vec3(0.)),vec3(1./2.2)),raw); gl_FragColor=vec4(clamp(q,0.,1.),1.-hole); }`, EYE);
  const seen = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })), see = mat({ m: { value: null }, p: { value: null }, k: { value: 1 } }, `uniform sampler2D m,p; uniform float k;
  void main(){ float s=0., w=0.; for(int y=0;y<14;y++) for(int x=0;x<18;x++){ vec2 u=(vec2(x,y)+.5)/vec2(18.,14.), q=u-.5; float a=1.-1.4*dot(q,q); s+=a*log(dot(clamp(TL(m,u).rgb,0.,4.),vec3(.2126,.7152,.0722))+.003); w+=a; } float l=exp(s/w), o=texture2D(p,vec2(.5)).r; gl_FragColor=vec4(o>0.&&o<9.?mix(o,l,k):l); }`); let eyeT = -9;
  const out = mat({ m: { value: null }, sz: { value: new T.Vector2() }, k: { value: .3 } }, `uniform sampler2D m; uniform vec2 sz; uniform float k;
  void main(){ vec2 p=v*sz, c=floor(p-.5)+.5, f=p-c, f2=f*f, f3=f2*f, w0=-.5*f3+f2-.5*f, w1=1.5*f3-2.5*f2+1., w2=-1.5*f3+2.*f2+.5*f, w3=.5*f3-.5*f2, w12=w1+w2, t0=(c-1.)/sz, t3=(c+2.)/sz, t12=(c+w2/w12)/sz;
    vec4 n=TX(m,vec2(t12.x,t0.y)), w=TX(m,vec2(t0.x,t12.y)), o=TX(m,t12), e=TX(m,vec2(t3.x,t12.y)), s=TX(m,vec2(t12.x,t3.y)); float a=w12.x*w0.y, b=w0.x*w12.y, d=w12.x*w12.y, g=w3.x*w12.y, h=w12.x*w3.y;
    vec4 r=(n*a+w*b+o*d+e*g+s*h)/(a+b+d+g+h), lo=min(min(n,w),min(o,min(e,s))), hi=max(max(n,w),max(o,max(e,s))); r.rgb=clamp(r.rgb+(r.rgb-(n.rgb+w.rgb+e.rgb+s.rgb)*.25)*k,max(lo.rgb-.03,0.),min(hi.rgb+.03,1.)); r.a=clamp(o.a,0.,1.); gl_FragColor=vec4(r.rgb*r.a,r.a); }`);
  // edges of things that are far brighter than white (a window frame in the sun, the lampshade at night) come out of the four samples with steps, because a quarter of ten times white is still white. so they are smoothed here, after the eye: which way does the edge run, where does it end on both sides, how far is this dot from the middle of its step
  const aa = mat({ m: { value: null }, px: { value: new T.Vector2() } }, `uniform sampler2D m; uniform vec2 px; float L(vec2 u){ return dot(TL(m,u).rgb,vec3(.299,.587,.114)); }
  void main(){ vec4 C=TL(m,v); gl_FragColor=C; float c=dot(C.rgb,vec3(.299,.587,.114)), n=L(v+vec2(0.,px.y)), s=L(v-vec2(0.,px.y)), e=L(v+vec2(px.x,0.)), w=L(v-vec2(px.x,0.)), hi=max(c,max(max(n,s),max(e,w))), lo=min(c,min(min(n,s),min(e,w))), r=hi-lo;
    if(r<.10||r<hi*.14||(hi<.74&&r<.30)) return;
    float ne=L(v+px), sw=L(v-px), nw=L(v+vec2(-px.x,px.y)), se=L(v+vec2(px.x,-px.y)); bool h=abs(nw+ne-2.*n)+2.*abs(w+e-2.*c)+abs(sw+se-2.*s)>=abs(nw+sw-2.*w)+2.*abs(n+s-2.*c)+abs(ne+se-2.*e);
    float a=h?s:w, b=h?n:e, ga=abs(a-c), gb=abs(b-c), g=.25*max(ga,gb), d=h?px.y:px.x, mid; if(ga>=gb){ d=-d; mid=.5*(a+c); } else mid=.5*(b+c);
    vec2 u=v+(h?vec2(0.,d*.5):vec2(d*.5,0.)), o=h?vec2(px.x,0.):vec2(0.,px.y), p=u-o, q=u+o; float x=L(p)-mid, y=L(q)-mid; bool px_=abs(x)>=g, qx=abs(y)>=g;
    for(int i=0;i<9;i++){ if(px_&&qx) break; float k=i<3?1.:i<6?2.:4.; if(!px_){ p-=o*k; x=L(p)-mid; px_=abs(x)>=g; } if(!qx){ q+=o*k; y=L(q)-mid; qx=abs(y)>=g; } }
    float dp=h?v.x-p.x:v.y-p.y, dq=h?q.x-v.x:q.y-v.y; bool near=dp<dq; float t=((near?x:y)<0.)!=(c<mid)?.5-min(dp,dq)/(dp+dq):0.;
    float sub=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-c)/r,0.,1.); sub=sub*sub*(3.-2.*sub); t=max(t,sub*sub*.38); gl_FragColor=TL(m,v+(h?vec2(0.,t*d):vec2(t*d,0.))); }`);
  // how long the graphics chip needs, where the browser is willing to tell
  let broke = false; try { broke = Date.now() - (sessionStorage.lost || '0 0').split(' ')[1] < 9e5; } catch { }
  const gl = R.getContext(), ext = broke ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2'), qs = []; let open = null;   // after the driver has let go once, the frame is not timed any more
  // the picture has a place that is large enough, and every frame says how much of it is used. so on the move it can be a little softer and sharp again the moment you stand still, without anything being built anew
  const r32 = x => Math.max(64, Math.round(x / 32) * 32);
  const P = { tick: 0, aa: true, main, grade, seen, passes: [], scale: 1, mot: 1, cap: 0, gpu: 0, W: 4, H: 4, w: 0, h: 0,
    size(w, h, d) { P.W = Math.round(w * d); P.H = Math.round(h * d); R.setPixelRatio(d); R.setSize(w, h, false); P.cap = 0; P.fit(); },
    fit() { if (P.scale <= P.cap + .001 && P.scale > P.cap * .5) return; P.cap = [.4, .52, .66, .82, 1].find(s => s >= P.scale - .001) || 1; const w = r32(P.W * P.cap), h = r32(P.H * P.cap); if (main.width !== w || main.height !== h) { for (const t of [main, extra, ldr, ldr2]) t.setSize(w, h); B.forEach((b, i) => b.forEach(t => t.setSize(w >> (i + 2), h >> (i + 2)))); } P.w = 0; P.part(P.scale); },
    part(k) { const w = Math.min(main.width, r32(P.W * k)), h = Math.min(main.height, r32(P.H * k)); if (w === P.w && h === P.h) return; P.w = w; P.h = h; rg.set(w / main.width, h / main.height); for (const t of [main, extra, ldr, ldr2]) { t.viewport.set(0, 0, w, h); t.scissor.set(0, 0, w, h); t.scissorTest = w < main.width || h < main.height; } B.forEach((b, i) => b.forEach(t => t.viewport.set(0, 0, w >> (i + 2), h >> (i + 2)))); aa.uniforms.px.value.set(1 / w, 1 / h); out.uniforms.sz.value.set(w, h); },
    begin() { if (ext && !open && !qs.length && P.tick++ % 6 === 0) { open = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, open); } },
    end() { if (open) { gl.endQuery(ext.TIME_ELAPSED_EXT); qs.push(open); open = null; } while (qs.length && gl.getQueryParameter(qs[0], gl.QUERY_RESULT_AVAILABLE)) { const x = qs.shift(), ms = gl.getQueryParameter(x, gl.QUERY_RESULT) / 1e6; if (ms < 400 && !(P.gpu && ms > P.gpu * 4)) P.gpu = P.gpu ? P.gpu * .85 + ms * .15 : ms; gl.deleteQuery(x); } },
    draw(scene, cam, now = 0) {
      R.setRenderTarget(main); R.render(scene, cam); let src = main; for (const p of P.passes) if (p.enabled) { p.uniforms.tDiffuse.value = src.texture; run(p.material, extra); src = extra; }
      let from = src.texture, fw = P.w, fh = P.h; B.forEach((b, i) => { down.uniforms.m.value = from; down.uniforms.th.value = i ? 0 : 1; down.uniforms.px.value.set(1 / fw, 1 / fh); run(down, b[0]); const w = P.w >> (i + 2), h = P.h >> (i + 2); blur.uniforms.m.value = b[0].texture; blur.uniforms.d.value.set(1.15 / w, 0); run(blur, b[1]); blur.uniforms.m.value = b[1].texture; blur.uniforms.d.value.set(0, 1.15 / h); run(blur, b[0]); from = b[0].texture; fw = w; fh = h; grade.uniforms['b' + i].value = from; });
      { see.uniforms.m.value = src.texture; see.uniforms.p.value = seen[1].texture; see.uniforms.k.value = 1 - Math.exp(-Math.min(5, Math.max(0, now - eyeT)) * 2.8); eyeT = now; run(see, seen[0]); seen.reverse(); grade.uniforms.eye.value = seen[1].texture; }
      grade.uniforms.tDiffuse.value = src.texture; run(grade, ldr); let last = ldr; if (P.aa) { aa.uniforms.m.value = ldr.texture; run(aa, ldr2); last = ldr2; } out.uniforms.m.value = last.texture; out.uniforms.k.value = P.w > P.W * .97 ? .22 : .42; run(out, null);
    } };
  return P;
}
// extra lamps that are only lit now and then (desk lamp, fridge, headlights, flash). three at a time, nothing to pay while they are off
export class Extra {
  static all = []; static X = { value: [0, 1, 2].map(() => new T.Vector4()) }; static D = { value: [0, 1, 2].map(() => new T.Vector4(0, -1, 0, -2)) }; static C = { value: [0, 1, 2].map(() => new T.Vector4()) }; static U = Object.fromEntries([0, 1, 2].flatMap(i => [['uX' + i, { value: Extra.X.value[i] }], ['uXd' + i, { value: Extra.D.value[i] }], ['uXc' + i, { value: Extra.C.value[i] }]]));
  constructor(c, range, cos = -2) { this.color = new T.Color(c); this.range = range; this.cos = cos; this.intensity = 0; this.position = new T.Vector3(); this.target = { position: new T.Vector3() }; Extra.all.push(this); }
  static sync() { const on = Extra.all.filter(l => l.intensity > .0005).sort((a, b) => b.intensity - a.intensity), v = new T.Vector3(); for (let i = 0; i < 3; i++) { const l = on[i]; if (!l) { Extra.X.value[i].w = 0; continue; } Extra.X.value[i].set(l.position.x, l.position.y, l.position.z, l.intensity / Math.PI); v.copy(l.target.position).sub(l.position).normalize(); Extra.D.value[i].set(v.x, v.y, v.z, l.cos); Extra.C.value[i].set(l.color.r, l.color.g, l.color.b, 1 / l.range); } }
}
// the sun through the two windows: a direction, a colour, and a picture of what stands in its way (drawn by day.js, only when something moved)
export const Sun = { d: { value: new T.Vector4(-1, 0, 0, 0) }, c: { value: new T.Vector3() }, m: { value: new T.Matrix4() }, k: { value: new T.Vector2(.001, .001) }, t: { value: null }, uniforms() { return { uSd: Sun.d, uSc: Sun.c, uSm: Sun.m, uSk: Sun.k, tSun: Sun.t }; } };
export const EXTRA = `uniform vec4 uSd; uniform vec3 uSc; uniform mat4 uSm; uniform vec2 uSk; uniform highp sampler2DShadow tSun;
float band(float x, float a, float b, float s){ return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x)); }
float sunVis(vec3 p, vec3 n){ if(uSd.w<=0.) return 0.; float c=dot(n,uSd.xyz); if(c<=0.) return 0.;
  float t=max(0.,(-.19-p.x)/uSd.x), s=.002+t*.0046, y=p.y+uSd.y*t, q=-(p.z+uSd.z*t), w=band(y,.47,2.29,s)*(band(q,1.24,2.64,s)+band(q,3.87,4.90,s)); if(w<.004) return 0.;
  vec3 h=(uSm*vec4(p+n*(.0065+t*.0018)+uSd.xyz*.006,1.)).xyz; vec2 r=uSk*(.0064+t*.0040);   // the sun is not a point: the further the edge, the softer
  float g=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), v=0., m=0.; vec2 o=vec2(cos(g),sin(g));
  for(int i=0;i<8;i++){ float q=(float(i)+.1667)*.125, l=texture(tSun,h+vec3(o*r*sqrt(q),0.)); v+=(1.-q)*l; m+=l; o=vec2(-.7373688*o.x-.6754903*o.y,.6754903*o.x-.7373688*o.y); }
  if(m*(8.-m)+abs(dFdx(m))+abs(dFdy(m))<.02) return m>4.?c*w:0.;   // eight looks agree, and the pixels beside it too: no edge here. otherwise sixteen more, so the edge is smooth and has no steps
  for(int i=0;i<16;i++){ float q=(float(i)+.5)*.0625; v+=(1.-q)*texture(tSun,h+vec3(o*r*sqrt(q),0.)); o=vec2(-.7373688*o.x-.6754903*o.y,.6754903*o.x-.7373688*o.y); }
  return c*w*v/12.3333; }
uniform vec4 uX0,uX1,uX2,uXd0,uXd1,uXd2,uXc0,uXc1,uXc2;
vec3 extra1(vec3 p, vec3 n, vec4 X, vec4 D, vec4 C){ if(X.w<=0.) return vec3(0.); vec3 l=X.xyz-p; float d2=dot(l,l), d=sqrt(d2); l/=d; float w=clamp(1.-pow(d*C.w,4.),0.,1.), c=D.w>-1.5?smoothstep(D.w,mix(D.w,1.,.6),dot(-l,D.xyz)):1.; return C.rgb*(X.w*w*w*c*max(dot(n,l),0.)/(pow(d2,.7)+.004)); }
vec3 extra(vec3 p, vec3 n){ return extra1(p,n,uX0,uXd0,uXc0)+extra1(p,n,uX1,uXd1,uXc1)+extra1(p,n,uX2,uXd2,uXc2); }`;
