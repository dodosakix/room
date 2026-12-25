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
  carpet: { h: .0014, sh: .25 }, knit: { h: .0020, sh: .5 }, graylinen: { h: .0011, sh: .45 }, blanket: { h: .0014, sh: .55 }, greenplaid: { h: .0012, sh: .45 }, redplaid: { h: .0011, sh: .45 }, check: { h: .0006, sh: .3 }, shirt: { h: .0007, sh: .4 }, gift: { h: .0002 }, orange: { h: .0007, r: .2 }, waveb: { h: .00008 }, spine: { h: .00012 }, goldfr: { h: .0007 }, orn: { h: .00045 }, stone2: { h: .0009 }, leatherc: { h: .00022 }, books3: { h: .00007 }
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
  vec2 gu=X?vWp.zy:Y?vWp.xz:vWp.xy; vec4 gs=texture2D(tDet,gu*(wl?9.:19.))*2.-1.; vec2 s=(wl?gs.rg*.030:gs.ba*.060)*am; vec3 g=X?vec3(0.,s.y,s.x):Y?vec3(s.x,0.,s.y):vec3(s.x,s.y,0.); normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz); }
#endif`;
export const LIGHT = `
#ifndef FRK
#define FRK 4.0
#endif
#if defined( RE_IndirectDiffuse )
  vec3 irrL, irrE;   // irrE: without the sun, whose own shine is worked out apart
  { vec3 mL=cub(texture2D(lightMap,vLightMapUv).rgb)*uS.x*uOn.x, mS=cub(texture2D(tScr,vLightMapUv).rgb)*uS.y*uOn.y*uTint, mN=cub(texture2D(tNite,vLightMapUv).rgb)*uS.z*uOn.z*uNite; float lV=1.;
  #ifdef FRI
    { float k=vWp.x<2.8222&&vWp.y>.556&&vWp.y<.594?max(uFr.x,uFr.y):vWp.y>.5833?uFr.y:uFr.x; if(vWp.x<2.8222){ vec2 q=max(abs(vec2(vWp.z+3.49,vWp.y-.45))-vec2(.215,.400),0.); k=max(k,smoothstep(.0215,.0245,length(q))); } mL*=k; mN*=k; lV=k; mS=cub(texture2D(tScr,vLightMapUv).rgb)*uS.y*uFr.z*vec3(1.,.765,.47)*FRK; }   // the inside of the fridge: worked out with both doors open; its own bulb takes the place of the screens
  #endif
    { vec3 lq=mix(vec3(1.),texture2D(tLeo,vLightMapUv).rgb,uLeo); mL*=lq.r; mS*=lq.g; mN*=lq.b; lV=lq.r; }   // what he takes away while he sits at his desk
  #ifdef FUR
    irrL=(mL+mS+mN+uSc*.50*sunVis(vWp,inverseTransformDirection(nG,viewMatrix)))*mix(.34,1.22,vFh); irrE=irrL;
  #else
    vec3 gW=inverseTransformDirection(nG,viewMatrix), pW=inverseTransformDirection(normal,viewMatrix), V=inverseTransformDirection(geometryViewDir,viewMatrix);
    #if defined(DET) || defined(GRN)
      float al=dot(gW,pW); vec3 tl=(texture2D(tDir,vLightMapUv).rgb-.5)*4.4, sd=normalize(vec3(.755,.875,-3.054)-vWp), nd=normalize(vec3(-.6,1.35,vWp.z<-3.25?-4.40:-1.94)-vWp);
      mL*=clamp(al+dot(pW-gW*al,tl),.12,2.6); mS*=clamp(1.+.9*(dot(pW,sd)-dot(gW,sd))/max(dot(gW,sd),.3),.2,2.); mN*=clamp(1.+.8*(dot(pW,nd)-dot(gW,nd))/max(dot(gW,nd),.3),.2,2.);
    #endif
    #ifdef DIMDAY
      mN=min(mN,uNite*uOn.z*.026);
    #endif
  #ifdef FRI
    irrL=irrE=mL+mS+mN;
  #else
    irrL=irrE=mL+mS+mN+extra(vWp,pW);
  #endif
    float nv=abs(dot(pW,V))+1e-4, sv=0.;
    #ifndef NOSUN
      sv=sunVis(vWp,pW);
    #endif
    if(sv>0.){ irrL+=uSc*sv; vec3 Hs=normalize(uSd.xyz+V); float a=max(material.roughness*material.roughness,.03), aa=a*a, nh=max(dot(pW,Hs),0.), dd=nh*nh*(aa-1.)+1.; vec3 Fs=material.specularColor+(material.specularF90-material.specularColor)*pow(1.-max(dot(V,Hs),0.),5.); reflectedLight.directSpecular+=min(Fs*(aa/(dd*dd)*.25/max(max(dot(V,Hs),0.),.2)),vec3(6.))*uSc*sv; }
    if(uOn.x>.01){   // the lamp's own shine, stretched along the shade
      vec3 Rv=reflect(-V,pW), a0=vec3(1.362,1.23,-2.94)-vWp; float t0=clamp((dot(Rv,a0)*Rv.y-a0.y)/(.30*max(1.-Rv.y*Rv.y,.02)),0.,1.); vec3 Lc=a0+vec3(0.,.30*t0,0.), ce=dot(Lc,Rv)*Rv-Lc; Lc+=ce*clamp(.105*inversesqrt(max(dot(ce,ce),1e-6)),0.,1.);
      float d2=dot(Lc,Lc), dL=sqrt(d2); Lc/=dL; float a=max(material.roughness*material.roughness,.004), a2=clamp(a+.0525/dL,0.,1.), a3=clamp(a+.075/dL,0.,1.); vec3 Hh=normalize(Lc+V); float nl=max(dot(pW,Lc),0.), nh=max(dot(pW,Hh),0.), aa=a*a, dd=nh*nh*(aa-1.)+1.;
      float Dg=aa/(PI*dd*dd)*(a/a2)*(a/a2)*(a/a3), Vg=.5/(nl*sqrt(nv*nv*(1.-aa)+aa)+nv*sqrt(nl*nl*(1.-aa)+aa)+1e-4); vec3 Fr=material.specularColor+(material.specularF90-material.specularColor)*pow(1.-max(dot(V,Hh),0.),5.);
      reflectedLight.directSpecular+=min(Fr*(Dg*Vg*nl*PI*.72/(d2+.012)),vec3(12.))*vec3(1.,.77,.49)*uOn.x*texture2D(tVis,vLightMapUv).r*lV*smoothstep(-.02,.06,dot(gW,normalize(vec3(1.362,1.38,-2.94)-vWp)));
    }
    #ifdef FRI
    if(uFr.z>.01&&vWp.y<.5833){ vec3 l=vec3(3.018,.473,-3.3245)-vWp; float d2=dot(l,l), d=sqrt(d2); l/=d; vec3 h=normalize(l+V); float r=clamp(material.roughness*material.roughness,.02,1.), ar=clamp(r+.034/d,0.,1.), aa=r*r, nh=max(dot(pW,h),0.), q=nh*nh*(aa-1.)+1., nl=max(dot(pW,l),0.), g=.5/(nl*sqrt(nv*nv*(1.-aa)+aa)+nv*sqrt(nl*nl*(1.-aa)+aa)+1e-4);
      vec3 F=material.specularColor+(material.specularF90-material.specularColor)*pow(1.-max(dot(V,h),0.),5.); reflectedLight.directSpecular+=min(F*(aa/(PI*q*q)*(r/ar)*(r/ar)*g*nl*PI*.034/(d2+.0012)),vec3(6.))*vec3(1.,.765,.47)*uFr.z*FRK*smoothstep(.0,.06,dot(gW,l))*smoothstep(.004,.03,mS.r); }
    #endif
    #ifdef SHEEN
      reflectedLight.indirectDiffuse+=irrL*material.diffuseColor*uDet.z*pow(1.-min(nv,1.),2.5);
    #endif
  #endif
  }
  irradiance+=irrL*PI;
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && defined( FRI )
  { vec3 r=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix); float k=vWp.y>.5833?uFr.y:uFr.x; radiance+=mix(irrE*.80,getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*k,smoothstep(.05,.65,-r.x)); }   // white walls all around, the room only through the open door
#elif defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(irrE,vec3(1.2))*uRf+.10,0.,1.)
  #ifdef BACKW
    *(.13+.87*smoothstep(-.20,.40,inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix).x))   // its back stands against the window: what would mirror the sky mirrors the frame itself
  #endif
  ;
#endif`;

// the same lights for the pieces cut out of the scan and for my roommate, read from their corners. up close a fine weave stands in for what the scanner could not see
export const SOFT = `
#if defined( RE_IndirectDiffuse )
  vec3 irrL, sunL, nQ=geometryNormal;
  { vec3 wo=inverseTransformDirection(normal,viewMatrix), mL=cub(vL1)*uS.x*uOn.x;
  #ifdef FACE
    vec3 wf=wo; { vec2 ux=dFdx(vMapUv), uy=dFdy(vMapUv); float k=1.-smoothstep(1.6,3.6,sqrt(max(dot(ux,ux),dot(uy,uy)))*2048.);   // up close the pores are little dents
      if(k>0.){ float h=sampledDiffuseColor.a; vec2 dh=vec2(texture2D(map,vMapUv+ux).a-h,texture2D(map,vMapUv+uy).a-h)*1.05e-4*k; vec3 Px=dFdx(vWp), Py=dFdy(vWp), r1=cross(Py,wo), r2=cross(wo,Px); float de=dot(Px,r1); wf=normalize(abs(de)*wo-sign(de)*(dh.x*r1+dh.y*r2)); nQ=normalize((viewMatrix*vec4(wf,0.)).xyz); } }
  #else
    #define wf wo
  #endif
  #ifdef HAIR
    wo*=faceDirection; nQ*=faceDirection;   // both sides of a lock look outwards
  #endif
  #ifdef QUILT
    vec3 nr=wo; { vec2 ux=dFdx(vMapUv), uy=dFdy(vMapUv); float k=1.-smoothstep(.35,1.4,max(length(ux),length(uy))*256.);   // nylon puckers along every seam. the tubes themselves are real
      if(k>0.){ float h=qh(vMapUv); vec2 dh=vec2(qh(vMapUv+ux)-h,qh(vMapUv+uy)-h)*k; vec3 Px=dFdx(vWp), Py=dFdy(vWp), r1=cross(Py,wo), r2=cross(wo,Px); float de=dot(Px,r1); wo=normalize(abs(de)*wo-sign(de)*(dh.x*r1+dh.y*r2)); nQ=normalize((viewMatrix*vec4(wo,0.)).xyz); } }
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
    { vec3 th=normalize(vTg), vd=normalize(cameraPosition-vWp); float lk=floor(vMapUv.x*340.), sh=.72*(fract(lk*.61803)-.5+.35*(fract(lk*.1373)-.5))*(1.-.85*smoothstep(.25,1.3,fwidth(vMapUv.x*340.)));   // light runs along the hair, a little shifted from strand to strand
      vec3 t1=normalize(th+wo*(.10+.40*sh)), t2=normalize(th-wo*(.16-.34*sh)); float up=smoothstep(.0,.5,1.-vMapUv.y)*(.62+.76*fract(lk*.7548));
      #define KK(L) { vec3 h=normalize(L+vd); float a=dot(t1,h), b=dot(t2,h); kk=vec3(.082,.080,.078)*pow(max(1.-a*a,0.),34.)+vec3(.040,.030,.024)*pow(max(1.-b*b,0.),9.); }
      vec3 kk, sp; KK(normalize(vec3(1.362,1.34,-2.94)-vWp)) sp=mL*kk; KK(normalize(vec3(.80,1.046,-3.349)-vWp)) sp+=cub(vec3(vL2.x))*uS.y*uOn.y*uTint*kk; KK(normalize(vec3(-.05,1.45,-4.10)-vWp)) sp+=(cub(vec3(vL2.y))*uS.z*uOn.z*uNite+extra(vWp,wo)+sunL*.22)*kk;
      KK(normalize(wo+vec3(0.,.7,0.))) sp+=irrL*vec3(.68,.56,.46)*(1.-smoothstep(.12,.75,dot(irrL,vec3(.33))))*kk;   // the room around him, so the dark side keeps its strands
      reflectedLight.directSpecular+=sp*up*mix(.80,.40,uOn.x); float hl=dot(irrL,vec3(.33)); hMax=.0015+.0285*smoothstep(.0,.05,hl)+.35*hl; }   // dark hair never flashes
  #endif
  #ifdef EYES
    { vec3 hd=ax(vEy,.99027,.13914); float x=vSd*hd.x*100., z=hd.y*1000., x2=x*x, U=mix(3.077-.289*x-4.034*x2-.110*x2*x+.847*x2*x2,2.462-.185*x-3.587*x2-.131*x2*x+.803*x2*x2,uJoy), L=mix(-5.175+.422*x+2.693*x2-.051*x2*x-.238*x2*x2,-4.232+.279*x+2.072*x2-.035*x2*x-.204*x2*x2,uJoy), g=U-L; U-=uF.x*.85*g; L+=uF.x*.15*g; float du=U-z, dl=z-L;   // where the lids stand right now, in millimetres. they and the lashes shade the ball
      float sh=mix(.20,1.,smoothstep(-.3,4.4,du))*mix(.62,1.,smoothstep(-.1,1.5,dl))*mix(.55,1.,smoothstep(.2,3.2,du+dl)); irrL=mix(irrL,vec3(dot(irrL,vec3(.33))),mix(.90,.62,uOn.x))*mix(vec3(1.10,1.,.93)*2.05,vec3(1.05,1.,.95)*.90,uOn.x)*mix(vec3(sh),pow(vec3(sh),vec3(.80,1.05,1.15)),.7);
      vec3 V=normalize(cameraPosition-vWp), N=normalize(mat3(uB[2])*(uGaze*ax(eN,.98481,-.17365))), R=reflect(-V,N); float F=min(.026+.974*pow(1.-max(dot(N,V),0.),5.),.45), open=smoothstep(.1,1.5,du)*smoothstep(-.1,.3,dl), e=dot(irrL,vec3(.33));
      vec3 re=cub(vec3(vL2.x))*uS.y*uOn.y*vec3(.80,.87,1.)*4.2*box(vWp,R,vec3(.80,1.10,-3.349),vec3(.170,0.,0.),vec3(0.,.105,0.),.22);   // what they mirror: his screen, the window, the lamp
      re+=uNite*uOn.z*(.36*box(vWp,R,vec3(-.10,1.38,-4.38),vec3(0.,0.,.46),vec3(0.,.86,0.),.07)+.50*box(vWp,R,vec3(-.10,1.42,-1.76),vec3(0.,0.,.46),vec3(0.,.52,0.),.06))+vec3(1.,.80,.55)*uOn.x*2.6*box(vWp,R,vec3(1.362,1.38,-2.94),normalize(cross(vec3(0.,1.,0.),vec3(1.362,1.38,-2.94)-vWp))*.105,vec3(0.,.15,0.),.25);
      reflectedLight.directSpecular+=min(re*F*open,vec3(1.6))+e*open*(.075*smoothstep(.25,.40,dl)*(1.-smoothstep(.46,.68,dl))+.05*pow(max(dot(R,normalize(vec3(-.2,.75,.6))),0.),24.)); irrL*=1.+eI*(1.-uOn.x)*1.1; irrL*=1.+eI*.55*smoothstep(-.35,1.,dot(normalize(eQ+1e-4),normalize(vec2(-vSd*.25,-1.))))*smoothstep(.16,.42,length(eQ)); }   // the wet line on the lower lid; light that falls into the iris comes out on its far side
  #endif
  #ifdef SKIN
    { float th=step(.544,vMapUv.x)*step(vMapUv.x,.98)*step(vMapUv.y,.232)*step(.13,vMapUv.y); irrL=mix(irrL,vec3(dot(irrL,vec3(.33)))*vec3(1.04,1.,.95),.75*th); }   // teeth stay warm in the light of his screen
    { float sl=dot(irrL,vec3(.32,.52,.16)), sk1=clamp(sl/mix(.16,.42,uOn.x),.05,1.); 
    #ifdef BONES
      irrL=mix(irrL,vec3(sl),.52)*vec3(1.055,.968,.868)*pow(vec3(sk1),vec3(-.06,.04,.09))*mix(1.16,.68,uOn.x);
    #else
      irrL=mix(irrL,vec3(sl),.66)*vec3(1.03,.98,.92)*pow(vec3(sk1),vec3(-.02,.015,.03))*mix(1.16,.80,uOn.x);
    #endif
    }   // shade on skin is warm, never blue
    #ifdef BONES
    { vec3 V=normalize(cameraPosition-vWp); float nv=max(dot(wf,V),.06), k=min(sampledDiffuseColor.a/.6,1.8);
      #define SK(E,P,n) { vec3 l=normalize(P-vWp), h=normalize(l+V); float nl=max(dot(wf,l),0.), nh=max(dot(wf,h),0.), t=nh*nh, a=.0676, b=.0196, da=t*(a-1.)+1., db=t*(b-1.)+1.; sp+=(E)*((.72*a/(da*da)+.28*b/(db*db))*(.028+.972*pow(1.-max(dot(V,h),0.),5.))*.25*smoothstep(0.,.25,nl)/max(max(nl,nv),.22))*n; }   // a broad and a narrow gloss
      vec3 sp=vec3(0.); SK(mL,vec3(1.362,1.34,-2.94),.55) SK(cub(vec3(vL2.x))*uS.y*uOn.y*vec3(.30,.31,.36),vec3(.80,1.046,-3.349),.55) SK(cub(vec3(vL2.y))*uS.z*uOn.z*uNite,vec3(-.05,1.45,-4.38),.8) reflectedLight.directSpecular+=sp*k; }
    #endif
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

// how high the cloth of the jacket stands: left half of its picture is quilted, the right half is the plain outer cloth
export const QH = `float qh(vec2 u){ if(u.x>.5) return .0005*sin(u.x*170.+5.*sin(u.y*23.))*sin(u.y*61.+3.*sin(u.x*31.)); float s=(1.-u.y)*32., f=abs(fract(s)-.5)*2., x=u.x/1.05, c=floor(s), e=smoothstep(.30,.92,f)*(1.-smoothstep(.95,1.,f)); return e*.00060*(sin(x*430.+c*2.4+2.*sin(x*97.+c))+.6*sin(x*247.-c*4.1))-.0009*smoothstep(.90,1.,f)+.00020*sin(x*160.+c*7.)*sin(s*9.); }\n`;

// his eyes: the iris lies three millimetres behind a clear, rounder front
export const LOOK = `vec4 sampledDiffuseColor;
{ vec3 p=ax(vEy*uGaze,.98481,.17365)/.01275, w=ax(normalize((cameraPosition-vWp)*mat3(uB[2]))*uGaze,.98481,.17365); float r=length(p.xy); eN=normalize(p-vec3(0.,0.,.44*(1.-smoothstep(.42,.56,r)))); eQ=p.xy;
  if(r<.62&&p.z>0.){ vec3 t=refract(-w,eN,.75); vec2 q=p.xy+t.xy*max(p.z-.80,0.)/max(-t.z,.25); q*=min(1.,.497/max(length(q),1e-3)); eQ=mix(q,p.xy,smoothstep(.475,.525,r)); }
  eI=1.-smoothstep(.46,.52,length(eQ)); sampledDiffuseColor=texture2D(map,.5+.5*eQ); float in_=-vSd*vEy.x*1000.; sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(.42,.13,.10),.75*smoothstep(8.4,12.,in_)); diffuseColor*=sampledDiffuseColor; }`;
