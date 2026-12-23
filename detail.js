// Surface relief. The slopes are worked out on the graphics card from each picture, so nothing extra is downloaded.
import * as T from 'three';
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); sc.add(quad); quad.frustumCulled = false;
const PASS = new T.ShaderMaterial({
  uniforms: { m: { value: null }, px: { value: new T.Vector2() }, bl: { value: 4 } }, depthTest: false, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D m; uniform vec2 px; uniform float bl;
  float l(vec2 o){ return sqrt(dot(textureLod(m,v+o*px,0.).rgb,vec3(.3,.59,.11))); }
  void main(){ float b=sqrt(dot(textureLod(m,v,bl).rgb,vec3(.3,.59,.11)))+.03, a=l(vec2(-1,-1)),c=l(vec2(0,-1)),d=l(vec2(1,-1)),e=l(vec2(-1,0)),f=l(vec2(1,0)),g=l(vec2(-1,1)),h=l(vec2(0,1)),i=l(vec2(1,1));
    vec2 s=vec2(d+2.*f+i-a-2.*e-g, g+2.*h+i-a-2.*c-d)/8./b; gl_FragColor=vec4(.5+s*2., l(vec2(0))/b*.5, 1.); }`
});
export function relief(R, t, n = 1024, bl = 4) {
  const rt = new T.WebGLRenderTarget(n, n, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8, depthBuffer: false });
  return { t: rt.texture, run() { PASS.uniforms.m.value = t; PASS.uniforms.bl.value = bl; PASS.uniforms.px.value.set(1 / t.image.width, 1 / t.image.height); quad.material = PASS; const o = R.getRenderTarget(); R.setRenderTarget(rt); R.render(sc, oc); R.setRenderTarget(o); } };
}
// rolled wall paint (red, green) and the fine grain of moulded plastic (blue, alpha)
export function grain(n = 256) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - .5;
  const field = (r, k) => { let a = Float32Array.from({ length: n * n }, rnd); for (let p = 0; p < k; p++) for (const h of [1, 0]) { const b = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (let d = -r; d <= r; d++) v += h ? a[y * n + (x + d + n) % n] : a[((y + d + n) % n) * n + x]; b[y * n + x] = v / (2 * r + 1); } a = b; } let q = 0; for (const v of a) q += v * v; q = Math.sqrt(q / a.length); return a.map(v => v / q); };
  const A = field(2, 3), G = field(1, 1), o = new Uint8Array(n * n * 4), at = (f, x, y) => f[((y + n) % n) * n + (x + n) % n], e = v => Math.max(0, Math.min(255, 127.5 + v * 60));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; o[i] = e(at(A, x + 1, y) - at(A, x - 1, y)); o[i + 1] = e(at(A, x, y + 1) - at(A, x, y - 1)); o[i + 2] = e((at(G, x + 1, y) - at(G, x - 1, y)) * .6); o[i + 3] = e((at(G, x, y + 1) - at(G, x, y - 1)) * .6); }
  const t = new T.DataTexture(o, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// how deep each material is (metres of height for one step of brightness), how much its pores roughen it, extra fine detail, soft rim of cloth
export const DET = {
  oakdesk: { h: .00016, r: .34, hi: .20 }, oak: { h: .00022, r: .34, hi: .22 }, wood3: { h: .00018, r: .3, hi: .2 }, barn: { h: .00055, r: .3, hi: .16 }, lam: { h: .00010, r: .22, hi: .12 }, birch: { h: .00008, r: .2 },
  carpet: { h: .0030, sh: .25 }, knit: { h: .0020, sh: .5 }, graylinen: { h: .0011, sh: .45 }, blanket: { h: .0014, sh: .55 }, greenplaid: { h: .0012, sh: .45 }, redplaid: { h: .0011, sh: .45 }, check: { h: .0006, sh: .3 }, shirt: { h: .0007, sh: .4 }, gift: { h: .0002 }, orange: { h: .0007, r: .2 }, waveb: { h: .00008 }, spine: { h: .00012 }
};
export const NORMAL = `vec3 nG = normal;
#ifdef DET
{ vec2 sl = (texture2D(tDet, vMapUv).rg*2.-1.)*uDet.x;
  #ifdef HI
  sl += (texture2D(tDet, vMapUv*vec2(4.7,5.3)+vec2(.37,.11)).rg*2.-1.)*uDet.x*1.5;
  #endif
  vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition), a1=cross(q1,nG), a0=cross(nG,q0); vec2 s0=dFdx(vMapUv), s1=dFdy(vMapUv); vec3 Tn=a1*s0.x+a0*s1.x, Bn=a1*s0.y+a0*s1.y; float dt=max(dot(Tn,Tn),dot(Bn,Bn));
  if(dt>0.) normal=normalize(nG-(Tn*sl.x+Bn*sl.y)*inversesqrt(dt)); }
#endif
#ifdef GRN
{ float rq=vColor.a, am=smoothstep(.24,.5,rq); vec3 wn=inverseTransformDirection(normal,viewMatrix), an=abs(wn); bool wl=rq>.8; bool X=an.x>an.y&&an.x>an.z, Y=!X&&an.y>an.z;
  vec2 gu=X?vWp.zy:Y?vWp.xz:vWp.xy; vec4 gs=texture2D(tDet,gu*(wl?5.6:19.))*2.-1.; vec2 s=(wl?gs.rg*.085:gs.ba*.060)*am; vec3 g=X?vec3(0.,s.y,s.x):Y?vec3(s.x,0.,s.y):vec3(s.x,s.y,0.); normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz); }
#endif`;
export const LIGHT = `
#if defined( RE_IndirectDiffuse )
  vec3 irrL, irrE;   // irrE: without the sun, whose own shine is worked out apart
  { vec3 mL=cub(texture2D(lightMap,vLightMapUv).rgb)*uS.x*uOn.x, mS=cub(texture2D(tScr,vLightMapUv).rgb)*uS.y*uOn.y*uTint, mN=cub(texture2D(tNite,vLightMapUv).rgb)*uS.z*uOn.z*uNite;
  #ifdef FUR
    irrL=(mL+mS+mN+uSc*.50*sunVis(vWp,inverseTransformDirection(nG,viewMatrix)))*mix(.34,1.22,vFh); irrE=irrL;
  #else
    vec3 gW=inverseTransformDirection(nG,viewMatrix), pW=inverseTransformDirection(normal,viewMatrix), V=inverseTransformDirection(geometryViewDir,viewMatrix);
    #if defined(DET) || defined(GRN)
      float al=dot(gW,pW); vec3 tl=(texture2D(tDir,vLightMapUv).rgb-.5)*4.4, sd=normalize(vec3(.755,.875,-3.054)-vWp), nd=normalize(vec3(-.6,1.35,vWp.z<-3.25?-4.40:-1.94)-vWp);
      mL*=clamp(al+dot(pW-gW*al,tl),.12,2.6); mS*=clamp(1.+.9*(dot(pW,sd)-dot(gW,sd))/max(dot(gW,sd),.3),.2,2.); mN*=clamp(1.+.8*(dot(pW,nd)-dot(gW,nd))/max(dot(gW,nd),.3),.2,2.);
    #endif
    #ifdef NOSUN
      mN=min(mN,uNite*uOn.z*.026);
    #endif
    irrL=irrE=mL+mS+mN+extra(vWp,pW);
    float nv=abs(dot(pW,V))+1e-4, sv=0.;
    #ifndef NOSUN
      sv=sunVis(vWp,pW);
    #endif
    if(sv>0.){ irrL+=uSc*sv; vec3 Hs=normalize(uSd.xyz+V); float a=max(material.roughness*material.roughness,.03), aa=a*a, nh=max(dot(pW,Hs),0.), dd=nh*nh*(aa-1.)+1.; vec3 Fs=material.specularColor+(material.specularF90-material.specularColor)*pow(1.-max(dot(V,Hs),0.),5.); reflectedLight.directSpecular+=min(Fs*(aa/(dd*dd)*.25/max(max(dot(V,Hs),0.),.2)),vec3(6.))*uSc*sv; }
    if(uOn.x>.01){   // the lamp's own shine, stretched along the shade
      vec3 Rv=reflect(-V,pW), a0=vec3(1.362,1.23,-2.94)-vWp; float t0=clamp((dot(Rv,a0)*Rv.y-a0.y)/(.30*max(1.-Rv.y*Rv.y,.02)),0.,1.); vec3 Lc=a0+vec3(0.,.30*t0,0.), ce=dot(Lc,Rv)*Rv-Lc; Lc+=ce*clamp(.105*inversesqrt(max(dot(ce,ce),1e-6)),0.,1.);
      float d2=dot(Lc,Lc), dL=sqrt(d2); Lc/=dL; float a=max(material.roughness*material.roughness,.004), a2=clamp(a+.0525/dL,0.,1.), a3=clamp(a+.075/dL,0.,1.); vec3 Hh=normalize(Lc+V); float nl=max(dot(pW,Lc),0.), nh=max(dot(pW,Hh),0.), aa=a*a, dd=nh*nh*(aa-1.)+1.;
      float Dg=aa/(PI*dd*dd)*(a/a2)*(a/a2)*(a/a3), Vg=.5/(nl*sqrt(nv*nv*(1.-aa)+aa)+nv*sqrt(nl*nl*(1.-aa)+aa)+1e-4); vec3 Fr=material.specularColor+(material.specularF90-material.specularColor)*pow(1.-max(dot(V,Hh),0.),5.);
      reflectedLight.directSpecular+=min(Fr*(Dg*Vg*nl*PI*.72/(d2+.012)),vec3(12.))*vec3(1.,.77,.49)*uOn.x*texture2D(tVis,vLightMapUv).r*smoothstep(-.02,.06,dot(gW,normalize(vec3(1.362,1.38,-2.94)-vWp)));
    }
    #ifdef SHEEN
      reflectedLight.indirectDiffuse+=irrL*material.diffuseColor*uDet.z*pow(1.-min(nv,1.),2.5);
    #endif
  #endif
  }
  irradiance+=irrL*PI;
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(irrE,vec3(1.2))*uRf+.10,0.,1.);
#endif`;

// the same lights for the pieces cut out of the scan and for my roommate, read from their corners. up close a fine weave stands in for what the scanner could not see
export const SOFT = `
#if defined( RE_IndirectDiffuse )
  vec3 irrL, sunL, nQ=geometryNormal;
  { vec3 wo=inverseTransformDirection(normal,viewMatrix), mL=cub(vL1)*uS.x*uOn.x;
  #ifdef HAIR
    wo*=faceDirection; nQ*=faceDirection;   // both sides of a lock look outwards
  #endif
  #ifdef QUILT
    vec3 nr=wo; float uq=(vWp.x-2.27)*nr.z-(vWp.z+4.60)*nr.x, sq=(vWp.y+.0065*sin(vWp.x*37.+vWp.z*23.+2.*sin(vWp.y*5.))+.0085*sin(vWp.z*19.-vWp.y*8.3+vWp.x*11.)+.0022*sin(uq*47.+vWp.y*31.)+.16*nr.x*(vWp.x-2.25))/.038, cq=floor(sq), fq=sq-cq-.5, near=1.-smoothstep(.22,.80,fwidth(sq)), eq=smoothstep(.12,.5,abs(fq));   // a down jacket: tubes of feathers between puckered lines of stitches
    vec3 up=normalize(vec3(0.,1.,0.)-wo*wo.y+1e-4), sd1=cross(up,wo); float pk=sin(uq*(190.+30.*sin(cq*7.3))+cq*2.4+3.*sin(uq*41.+cq))*.55+sin(uq*83.-cq*4.1)*.45, amp=.72+.28*sin(cq*12.99+uq*9.);
    wo=normalize(wo+near*(up*amp*clamp(1.25*fq/sqrt(max(1.-3.7*fq*fq,.10)),-1.3,1.3)+sd1*pk*eq*.30)); nQ=normalize((viewMatrix*vec4(wo,0.)).xyz); mL*=mix(.86,mix(.46,1.05,smoothstep(.5,.36,abs(fq)+.014*pk)),near);
  #endif
  #if defined(BONES)||defined(QUILT)
    #ifdef BONES
    vec3 nr=normalize(vNr);
    #endif
    vec3 ld=normalize(vec3(1.362,1.34,-2.94)-vWp), sd=normalize(vec3(.80,1.046,-3.349)-vWp), nd=normalize(vec3(-.05,1.35,-4.38)-vWp); mL*=clamp(1.+1.1*(dot(wo,ld)-dot(nr,ld)),.25,1.9);   // he turns, the lights stay where they are
    float mS=clamp(1.+1.2*(dot(wo,sd)-dot(nr,sd)),.12,1.9), mN=clamp(1.+.8*(dot(wo,nd)-dot(nr,nd)),.3,1.8);
  #else
    const float mS=1., mN=1.;
  #endif
    sunL=uSc*sunVis(vWp,wo);
  #ifdef HAIR
    sunL*=.55;
  #endif
    irrL=mL+cub(vec3(vL2.x))*uS.y*uOn.y*uTint*mS+cub(vec3(vL2.y))*uS.z*uOn.z*uNite*mN+extra(vWp,wo)+sunL;
  #ifndef SMOOTH
    vec3 wn=abs(wo); vec2 c=(wn.y>wn.x&&wn.y>wn.z?vWp.xz:wn.x>wn.z?vWp.zy:vWp.xy)*2600.; float fw=max(length(dFdx(c)),length(dFdy(c))), k=1.-smoothstep(.7,2.6,fw); irrL*=1.+k*.22*(sin(c.x)*sin(c.y)*.6+.4*sin(c.x+c.y));
    float nv=abs(dot(normal,geometryViewDir)); irrL*=1.+.35*pow(1.-min(nv,1.),3.);
  #endif
  #ifdef HAIR
    irrL=mix(irrL,vec3(dot(irrL,vec3(.33))),.82)*mix(2.1,1.08,uOn.x);
    { vec3 th=normalize(vTg), vd=normalize(cameraPosition-vWp); float lk=floor(vMapUv.x*340.), sh=(fract(lk*.61803)-.5+.35*(fract(lk*.1373)-.5))*(1.-.85*smoothstep(.25,1.3,fwidth(vMapUv.x*340.)));   // light runs along the hair, a little shifted from strand to strand
      vec3 t1=normalize(th+wo*(.10+.40*sh)), t2=normalize(th-wo*(.16-.34*sh)); float up=smoothstep(.0,.5,1.-vMapUv.y)*(.35+1.3*fract(lk*.7548));
      #define KK(L) { vec3 h=normalize(L+vd); float a=dot(t1,h), b=dot(t2,h); kk=vec3(.082,.080,.078)*pow(max(1.-a*a,0.),34.)+vec3(.040,.030,.024)*pow(max(1.-b*b,0.),9.); }
      vec3 kk, sp; KK(normalize(vec3(1.362,1.34,-2.94)-vWp)) sp=mL*kk; KK(normalize(vec3(.80,1.046,-3.349)-vWp)) sp+=cub(vec3(vL2.x))*uS.y*uOn.y*uTint*kk; KK(normalize(vec3(-.05,1.45,-4.10)-vWp)) sp+=(cub(vec3(vL2.y))*uS.z*uOn.z*uNite+extra(vWp,wo)+sunL*.22)*kk;
      reflectedLight.directSpecular+=sp*up*mix(.80,.46,uOn.x); hMax=.03+.35*dot(irrL,vec3(.33)); }   // dark hair never flashes
  #endif
  #ifdef EYES
    irrL=mix(irrL,vec3(dot(irrL,vec3(.33))),mix(.94,.80,uOn.x))*mix(vec3(1.15,1.,.90)*2.05,vec3(1.10,1.,.95)*1.12,uOn.x)*(1.-.40*smoothstep(-.12,.24,vEy.y/.0105))*(1.-.72*smoothstep(.12,.30,vEy.y/.0105))*(1.-.42*smoothstep(.45,.90,abs(vEy.x)/.0105));   // the lid and its lashes shade the ball
    { vec3 rf=reflect(-normalize(cameraPosition-vWp),wo); float g=pow(max(dot(rf,normalize(vec3(-.05,1.72,-4.25)-vWp)),0.),900.)+pow(max(dot(rf,normalize(vec3(1.362,1.42,-2.94)-vWp)),0.),1400.)*uOn.x; reflectedLight.directSpecular+=vec3(1.,.98,.94)*g*min(3.2*dot(irrL,vec3(.33))+.02,.9); }   // one small glint each
  #endif
  #ifdef SKIN
    { float th=step(.544,vMapUv.x)*step(vMapUv.x,.98)*step(vMapUv.y,.232)*step(.13,vMapUv.y); irrL=mix(irrL,vec3(dot(irrL,vec3(.33)))*vec3(1.04,1.,.95),.75*th); }   // teeth stay warm in the light of his screen
    { float sl=dot(irrL,vec3(.32,.52,.16)), sk1=clamp(sl/mix(.16,.42,uOn.x),.05,1.); irrL=mix(irrL,vec3(sl),.52)*vec3(1.055,.968,.868)*pow(vec3(sk1),vec3(-.06,.04,.09))*mix(1.16,.68,uOn.x); }   // shade on skin is warm, never blue
  #endif
    irradiance+=irrL*PI; }
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  #ifdef SKIN
  float shn=min(sampledDiffuseColor.a/.6,1.65)*mix(.10,1.,smoothstep(.06,.55,abs(dot(nQ,geometryViewDir))));   // the fourth channel of his picture: folds and stubble are matte, lips are not. what lies behind an edge is him, not the window
  #else
  const float shn=1.;
  #endif
  radiance+=getIBLRadiance(geometryViewDir,nQ,material.roughness)*clamp(dot(max(irrL-sunL,0.),vec3(1.2))*uRf+.06,0.,1.)*shn;
#endif`;
