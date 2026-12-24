import * as T from 'three';
import { pipe, Extra, EXTRA, Sun } from './pipe.js';
import { Air } from './air.js';
import { Sound } from './audio.js';
import { screens } from './screens.js';
import { WATER } from './water.js';
import * as I from './intro.js';
import * as OS from './os.js';
import { Ink } from './ink.js';
import { toys } from './play.js';
import { deck } from './deck.js';
import { ALBUMS } from './music.js';
import { weather, moonPhase, sunAt } from './wx.js';
import { Day, shift } from './day.js';
import { roomie, EYE, where } from './leo.js';
import { leoScreens } from './pc.js';
import { goal } from './goal.js';
import { phone } from './phone.js';
import { film } from './film.js';
import { flyer } from './plane.js';
import { Space } from './space.js';
import * as LOAD from './load.js';
import { TV, CAN, homog } from './tv.js';
import { relief, grain, DET, NORMAL, LIGHT, SOFT, LOOK, QH } from './detail.js';

const mark = n => performance.mark(n);
if (/[?&]times/.test(location.search)) { const p = document.createElement('pre'); p.id = 'times'; document.body.append(p); let n = 0; setInterval(() => { const e = performance.getEntriesByType('resource'), g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), sum = f => (e.filter(f).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1e6).toFixed(1), rd = performance.getEntriesByName('ready')[0]?.startTime; p.textContent = performance.getEntriesByType('mark').map(m => (m.startTime / 1000).toFixed(2).padStart(6) + '  ' + m.name).join('\n') + `\n${e.filter(r => /\.(bin|js|json)(\?|$)/.test(r.name) && (!rd || r.responseEnd < rd)).sort((a, b) => a.responseEnd - b.responseEnd).map(r => r.name.split('/').pop().split(/[-?]/)[0].replace('.bin', '') + ' ' + (r.responseEnd / 1000).toFixed(2)).join('  ')}\n${sum(r => !rd || r.responseEnd < rd)} MB before ready, ${sum(() => true)} MB now\n${x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''}\n${innerWidth}x${innerHeight} @${devicePixelRatio}, drawn at ${Math.round((PIC?.scale || 0) * 100)}%, graphics ${(PIC?.gpu || 0).toFixed(1)} ms, programs ${R.info.programs.length}`; }, 500); }   // open the page with ?times and take a screenshot: where the time went on that computer
const $ = s => document.querySelector(s), B = (x, y, z) => new T.Vector3(x, z, -y);   // B() takes the modelling axes: x east, y north, z up
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const snd = new Sound();

// ------------------------------------------------------------------ renderer
const canvas = $('#gl');
const R = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, stencil: false, depth: false, powerPreference: 'high-performance' });
R.info.autoReset = false; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .03, 60); scene.background = new T.Color(0x020205);

// ------------------------------------------------------------------ loading: load.js says what comes first
const { rest, when } = LOAD;
const boots = v => { try { if (v === undefined) return +(sessionStorage.boots || 0); sessionStorage.boots = v; } catch { return 0; } };   // a phone that ran out of memory loads the page again by itself; the second time everything is smaller
const LITE = matchMedia('(hover: none)').matches && Math.min(screen.width, screen.height) < 820, BOOT = LITE ? boots() : 0, TINY = BOOT >= 2; if (LITE) boots(BOOT + 1); if (BOOT >= 4) { boots(0); window.plain?.(true); throw new Error('this phone cannot hold the room, here is the text'); }   // phones get the light and the big cloth pictures at half size, it saves a lot of memory
const tex = (f, srgb = true) => LOAD.picture('tex/' + f, t => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; });

mark('code');
const D = await LOAD.json('pack.json'), M = D.mats, LMI = D.lm, NIGHT = (d => { for (let i = 0; i < 24; i++) { const w = where(new Date(d + i * 36e5)); if (w.at === 'bed') return w.bag ? 'y' : 'z'; } })(Date.now() + shift()), LEO0 = { bed: NIGHT, desk: 's' }[where(new Date(Date.now() + shift())).at], NOW = ['a'], LATER = [...(LEO0 ? [LEO0, 'b'] : ['b', 's']), 'c', ...['s', NIGHT].filter(k => k !== (LEO0 || 's'))];   // packs of shapes: a the room. behind the door: s Leo at his desk, z Leo asleep, y Leo asleep on the floor, b what you cannot see while you come in, c the car
LOAD.plan(D, R, { phone: LITE, half: TINY, gap: () => S.mode === 'tour' ? 70 : S.mode === 'intro' ? 6 : 30, like: u => u === 'tex/v_night.webp' ? (DAY?.alt < 0 ? 4 : .3) : u === 'tex/v_day.webp' ? (DAY?.alt > 0 ? 4 : .3) : u === 'tex/v_dusk.webp' ? (Math.abs(DAY?.alt + 3) < 7 ? 12 : 1) : 1 }, [...NOW.map(k => `geo/${k}.bin`), 'mini.bin']); Promise.all(['geo/a.bin', 'mini.bin'].map(window.first)).then(() => { for (const k of LATER.slice(0, 2)) window.first(`geo/${k}.bin`); window.first('mini2.bin'); }, () => { });   // as soon as the line is free
const lmt = n => LOAD.picture('lm/' + n + '.webp', t => { t.colorSpace = T.NoColorSpace; t.channel = 1; t.anisotropy = 4; });
const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.channel = 1; black.needsUpdate = true;
const flatd = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); flatd.channel = 1; flatd.needsUpdate = true;
const LM = {}; for (const a of 'ABCDEG') { LM[a] = {}; for (const k of ['lamp', 'scr', 'nite', 'dir', 'vis']) LM[a][k] = LMI[a + '_' + k] ? lmt(a + '_' + k) : k === 'dir' ? flatd : black; }

// ------------------------------------------------------------------ light: three baked layers mixed live
const U = { on: { value: new T.Vector3(0, 1.45, 1) }, tint: { value: new T.Color(.30, .46, 1) }, nite: { value: new T.Color(.42, .58, 1) }, t: { value: 0 }, wave: { value: 0 }, rf: { value: 1 } };
const envs = { desk: [], shelf: [], corner: [] }, CUBE = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 3);   // reflections per zone: 0 lamp off, 1 lamp on, 2 day
async function loadEnv(...ks) {
  const P = new T.PMREMGenerator(R), pic = (f, w, h) => { const t = new T.DataTexture(f, w, h, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t; };
  for (const s of ks) for (const z in envs) {
    if (envs[z][s] || !LMI[`env_${z}_${s}`]) continue; const im = await createImageBitmap(await LOAD.blob(`lm/env_${z}_${s}.webp`), { colorSpaceConversion: 'none' }), c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close();
    const d = g.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4), fc = new Float32Array(w * h * 4), k = LMI[`env_${z}_${s}`], top = s === 2 ? 9 : .75; for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4, j = (h - 1 - y) * w * 4; x < w; x++, i += 4, j += 4) { for (let q = 0; q < 3; q++) fc[j + q] = Math.min(f[j + q] = CUBE[d[i + q]] * k, top); f[j + 3] = fc[j + 3] = 1; }
    const a = pic(f, w, h), b = pic(fc, w, h), pm = P.fromEquirectangular(a).texture; await rest(); envs[z][s] = { pm, soft: P.fromEquirectangular(b).texture }; a.dispose(); b.dispose(); await rest();
  }
  P.dispose();
}
const zone = a => a === 'C' ? 'shelf' : a === 'D' ? 'corner' : 'desk';
const GRAIN = grain(), REL = {};   // relief pictures, one per wood or cloth
const slopes = f => REL[f] ??= (() => { const r = relief(R, tex(f), 1024, 4); when(tex(f), r.run); return r.t; })();
const live = [];   // lit materials, so the reflection can follow the lamp switch
function lit(m, a, o = {}) {
  const L = LM[a]; m.lightMap = L.lamp; m.userData.a = a; live.push(m); const hi = m.userData.hi = { value: 0 }, uS = m.userData.uS = { value: new T.Vector3(LMI[a + '_lamp'] || 0, LMI[a + '_scr'] || 0, LMI[a + '_nite'] || 0) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tScr: { value: L.scr }, tNite: { value: L.nite }, uS, uOn: U.on, uTint: U.tint, uNite: U.nite, uHi: hi, uT: U.t, uWave: U.wave, uRf: U.rf, uLen: { value: o.fur || 0 }, uSh: m.userData.sh = { value: 13 }, tDir: { value: L.dir }, tVis: { value: L.vis }, tDet: { value: o.det ? o.det.t : GRAIN }, uDet: { value: o.det ? o.det.u : new T.Vector4() }, uX: Extra.X, uXd: Extra.D, uXc: Extra.C, ...Sun.uniforms() }); if (o.card) Object.assign(s.uniforms, o.card);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + (o.card ? 'uniform vec2 uC0,uC1,uC2; uniform vec4 uCb;' : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix*vec4(transformed,1.)).xyz;' + (o.card ? ' vLightMapUv = uC0+uC1*clamp((-vWp.z-uCb.x)*uCb.y,0.,1.)+uC2*clamp((vWp.y-uCb.z)*uCb.w,0.,1.);' : ''));
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tScr,tNite,tDir,tVis,tDet; uniform vec4 uDet; varying vec3 vWp; uniform vec3 uS,uOn,uTint,uNite; uniform float uHi,uT,uWave,uRf; vec3 cub(vec3 c){return (exp(clamp(c,0.,1.)*6.5525)-1.)/700.;}
${EXTRA}
${o.fur ? 'varying float vFh; varying vec3 vBase; float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}' : ''}`)
      .replace('#include <normal_fragment_maps>', NORMAL).replace('#include <lights_fragment_maps>', LIGHT)
      .replace('#include <opaque_fragment>', 'outgoingLight *= 1. + uHi*.55; outgoingLight += diffuseColor.rgb*uHi*.05; if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b<900.)) outgoingLight=vec3(0.);\n#include <opaque_fragment>');
    if (o.card) f = f.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb*(uNite*uOn.z*.020+uSc*(uSd.w>0.?max(-uSd.x,0.)*.055*texture(tSun,(uSm*vec4(vWp-vec3(.020,0.,0.),1.)).xyz):0.));\n#include <opaque_fragment>');
    if (o.flat) f = f.replace('#include <color_fragment>', 'diffuseColor.rgb *= pow(vColor.rgb, vec3(2.2));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a;');
    if (o.det) f = f.replace('#include <map_fragment>', '#include <map_fragment>\nfloat hD = texture2D(tDet, vMapUv).b*2.;\n#ifdef HI\n{ float h2 = texture2D(tDet, vMapUv*vec2(4.7,5.3)+vec2(.37,.11)).b*2.; vec2 tx = fwidth(vMapUv)*vec2(textureSize(map,0)); diffuseColor.rgb *= mix(1., clamp(h2,.45,1.55), uDet.w*(2.4-1.4*smoothstep(.25,1.1,max(tx.x,tx.y)))); }\n#endif').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness + uDet.y*(1.-hD), .06, 1.);');
    if (o.wave) f = f.replace('#include <map_fragment>', `{ vec2 w=vMapUv; float a=uWave; w.x += a*(.010*sin(w.y*21.+uT*4.2)+.006*sin(w.y*47.-uT*6.)); w.y += a*(.022*sin(w.x*34.-uT*3.6)+.010*sin(w.x*71.+uT*5.)); diffuseColor *= texture2D(map, w); }`);
    if (o.fur) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLen,uSh; varying float vFh; varying vec3 vBase;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFh = float(gl_InstanceID)/uSh; vBase = position; transformed += (objectNormal + vec3(0.,-.55,0.)*vFh)*vFh*uLen;');
      f = f.replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 q=vBase*${(o.den || 560).toFixed(1)}; q+=.55*vec3(sin(q.y*1.31+q.z*.77),sin(q.z*1.17+q.x*.83),sin(q.x*1.23+q.y*.69)); vec3 c=floor(q), r=fract(q)-.5; float rn=h13(c), r2=h13(c+17.3), r3=h13(c+41.7); r-=(vec3(r2,r3,fract(r2*7.+r3))-.5)*.62; float far=smoothstep(.7,1.9,length(fwidth(q))); float w=length(r)*1.25; float aw=clamp(fwidth(w)*1.1,.05,.6), keep=step(vFh, rn*.55+.45)*(1.-smoothstep(1.02-vFh*.78-aw,1.02-vFh*.78+aw,w)); keep=mix(keep, 1.-smoothstep(.45,.85,vFh), far); if(vFh<.02) keep=1.; if(keep<.04) discard; diffuseColor.a=keep; diffuseColor.rgb *= mix(.80,1.06,rn*vFh+.3); }`);
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'lm' + (o.card ? 'c' : '') + (o.flat ? 1 : 0) + (o.wave ? 1 : 0) + (o.fur ? (o.den || 560) : 0) + (o.det ? 'd' : '') + (o.met ? 'm' : '');
  if (o.fur) { m.defines = { ...m.defines, FUR: 1 }; m.alphaToCoverage = true; }
  else if (o.det) m.defines = { ...m.defines, DET: 1, ...(o.det.d.hi ? { HI: 1 } : {}), ...(o.det.d.sh ? { SHEEN: 1 } : {}) };
  else if (o.flat && !o.met) m.defines = { ...m.defines, GRN: 1 };
  return m;
}
const glow = (c, k = 1, map) => { const m = new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false }); if (map) m.map = map; return m; };

// ------------------------------------------------------------------ special surfaces
const scr = screens();                        // the drawn screens
const VIEW = new T.ShaderMaterial({   // three pictures of the same courtyard. v runs 0..1 over the part you see from the bed, the pictures reach further on every side
  uniforms: { n: { value: null }, d: { value: null }, y: { value: null }, k: { value: 0 }, dy: { value: 0 }, e: { value: 1 }, t: U.t, fog: { value: 0 }, cl: { value: 0 }, mo: { value: new T.Vector4(.405, .715, moonPhase(), 1) }, wz: { value: new T.Vector2(-3.2, 0) } }, side: T.DoubleSide,
  vertexShader: 'varying vec2 v; varying vec3 vw; void main(){ v=uv; vw=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D n,d,y; uniform float k,dy,t,e,fog,cl; uniform vec4 mo; uniform vec2 wz; varying vec2 v; varying vec3 vw; float hh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031+.013); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
  vec3 px(sampler2D s,vec2 w,float b){ return texture2D(s,w,b).rgb; }
  void main(){ float zc=mix(cameraPosition.z,vw.z,(cameraPosition.x+.19)/(cameraPosition.x-vw.x)); if(zc<wz.x||zc>wz.y) discard; vec2 w=vec2((v.x+.12)/1.32,(v.y+.30)/1.30); float hi=max(0.,w.y-.992), lo=max(0.,.008-w.y), sd=max(max(0.,-.004-w.x),max(0.,w.x-1.004)), bi=clamp((hi+lo*.7+sd)*30.,0.,5.); w.y=min(w.y<.008?.016-w.y:w.y,.992);
    vec3 a=px(n,w,bi), b=px(d,w,bi), c=dy>0.?px(y,w,bi):vec3(0.); float l=dot(a,vec3(.33)); a=pow(a,vec3(1.28))*1.75; a+=pow(l,2.)*a*5.*(.96+.04*sin(t*2.+v.x*90.)); b=b*1.35+pow(dot(b,vec3(.33)),3.)*b*1.2; c*=1.5; c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*.86,cl*.6);
    vec2 q=(v-mo.xy)*vec2(17.,12.75)/.27; float r2=dot(q,q); if(r2<60.){ float ph=mo.z*6.28318, il=.5-.5*cos(ph); vec3 m=vec3(0.); float edge=1.-smoothstep(.93,1.03,sqrt(r2)); if(r2<1.1){ vec3 N=vec3(q,sqrt(max(0.,1.-r2))); vec3 L=vec3(sin(ph),.12,-cos(ph)); float g=smoothstep(-.04,.14,dot(N,normalize(L))); float cr=.72+.34*nn(q*2.1+4.)-.22*smoothstep(.5,.75,nn(q*3.4+9.)); m=vec3(1.,.94,.82)*(g*cr*.98+.010)*edge; } a=mix(a,m+a*.25,edge*.96)+vec3(.55,.62,.85)*il*.055*exp(-sqrt(r2)*.85)*(1.-edge); b+=m*.35; }
    vec3 o=mix(mix(a,b,k)*e,c*(.55+.45*e),dy); gl_FragColor=vec4(mix(o,mix(vec3(.05,.055,.07)*e,vec3(1.05,1.08,1.12),dy),fog*.78),1.); }`
});
const LAMP = B(1.362, 2.94, 1.38), wtex = new T.CanvasTexture(I.text); wtex.generateMipmaps = true; wtex.minFilter = T.LinearMipmapLinearFilter; wtex.colorSpace = T.NoColorSpace;
const LAP = new T.ShaderMaterial({
  uniforms: { t: { value: 0 }, L: { value: .8 }, am: { value: 1 }, sl: { value: 0 }, asp: { value: I.ASP }, rip: { value: I.tank.h }, txt: { value: wtex }, desk: { value: null }, wet: { value: 1 }, dry: { value: 0 }, k: { value: 1 }, tv: { value: new T.Vector4() } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D desk; uniform float wet,dry,k; uniform vec4 tv; ${WATER} void main(){ if(tv.z>0.&&v.x>tv.x&&v.y>tv.y&&v.x<tv.x+tv.z&&v.y<tv.y+tv.w){ gl_FragColor=vec4(0.,0.,-64.,1.); return; } vec3 c=texture2D(desk,v).rgb; if(wet>0.){ float a; vec3 w=water(v,a); c=mix(pow(w,vec3(2.2)),c,a*dry); } gl_FragColor=vec4(c*k,1.); }`
});
const GLASS = new T.ShaderMaterial({   // a dark window at night: mostly a mirror of the room (drawn by mirror() below), once per pane of the double glazing
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { rt: { value: null }, tm: { value: new T.Matrix4() }, px: { value: new T.Vector2(.001, .001) }, k: { value: 0 } },
  vertexShader: 'uniform mat4 tm; varying vec3 w; varying vec4 r; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; r=tm*p; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `uniform sampler2D rt; uniform vec2 px; uniform float k; varying vec3 w; varying vec4 r;
  vec3 tap(vec2 u,float s){ vec2 p=px*s; return min((texture2D(rt,u+p*vec2(.7,.3)).rgb+texture2D(rt,u+p*vec2(-.3,.7)).rgb+texture2D(rt,u+p*vec2(-.7,-.3)).rgb+texture2D(rt,u+p*vec2(.3,-.7)).rgb)*.25,vec3(3.)); }
  void main(){ float c=abs(normalize(w-cameraPosition).x), f=.05+.95*pow(1.-c,5.); f=1.-pow(1.-f,2.6); vec2 u=r.xy/r.w; gl_FragColor=vec4((tap(u,1.1)*.60+tap(u+vec2(.0042,.0016),2.2)*.40)*f*k,1.); }`
});
const SHADE = new T.ShaderMaterial({
  uniforms: { m: { value: null }, on: U.on, tint: U.tint, nite: U.nite, hi: { value: 0 } }, side: T.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D m; uniform vec3 on,tint,nite; uniform float hi; varying vec2 v; void main(){ vec3 c=mix(vec3(.90,.84,.74),texture2D(m,v*vec2(1.5,2.6)).rgb,.42); vec2 p=(v-vec2(.5,.52))*vec2(1.,1.25); float g=exp(-dot(p,p)*3.4), edge=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); vec3 lit=c*mix(vec3(1.,.62,.27),vec3(1.,.80,.50),g)*(.55+2.25*g)*mix(.55,1.,edge); gl_FragColor=vec4(mix(c*c*(tint*.011+.0035), lit, on.x)+c*max(nite-1.2,0.)*.0150*(1.+hi*.3)*mix(.80,1.,g),1.); }`
});
const DISC = new T.ShaderMaterial({   // a disc: the printed label, and the rainbow that turns with the light
  uniforms: { m: { value: null }, c: { value: new T.Color(1, 1, 1) }, on: U.on, nite: U.nite }, side: T.DoubleSide, vertexShader: 'varying vec2 v; varying vec3 w,n; void main(){ v=uv; n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `uniform sampler2D m; uniform vec3 c,on,nite; varying vec2 v; varying vec3 w,n; void main(){ vec3 N=normalize(n), V=normalize(cameraPosition-w), L=normalize(vec3(1.362,1.40,-2.94)-w); if(dot(N,V)<0.) N=-N; vec2 q=v-.5; float r=length(q)*2.; vec3 T=normalize(cross(N,vec3(q.x,0.,-q.y)+1e-4)); float d=dot(normalize(L+V),T); vec3 rb=.5+.5*cos(6.2832*(abs(d)*3.2+vec3(0.,.33,.67))+r*2.); float sp=exp(-d*d*26.);
    vec3 li=vec3(1.,.77,.50)*on.x*(.16+.42*max(dot(N,L),0.))+nite*.012+vec3(.02,.03,.06)*on.y*.3; vec3 k=texture2D(m,v).rgb*c*.62; float rim=smoothstep(.95,.99,r)+smoothstep(.31,.28,r); k=mix(k,vec3(.42,.44,.48),clamp(rim,0.,1.)); gl_FragColor=vec4(k*li+rb*li*(.10+.55*sp)*(.35+.65*rim),1.); }`
});
const BLIND = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1024; const g = c.getContext('2d'); g.clearRect(0, 0, 4, 1024); for (let y = 0; y < 1024; y += 8) { g.fillStyle = 'rgba(178,190,196,.62)'; g.fillRect(0, y, 4, 3); g.fillStyle = 'rgba(20,24,30,.55)'; g.fillRect(0, y + 3, 4, 1); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; return t; })();

// ------------------------------------------------------------------ build the meshes
mark('list');
const SPACE = new Space(), groups = {}, piv = D.piv, hits = [], here = new Set(), hope = {}, late = (k, f) => here.has(k) ? f() : (hope[k] ||= []).push(f); piv.chain.p = [1.390, 1.262, -2.880];   // the chain swings from its top. late() runs f when that pack of shapes is in the room
function group(n) { if (groups[n]) return groups[n]; const g = new T.Group(), p = piv[n]; g.position.set(...p.p); g.userData = { n, p: new T.Vector3(...p.p), r: p.r }; scene.add(g); return groups[n] = g; }
const marks = [], teas = [], CARD = {}; for (const n of '12') CARD['shade' + n] = { uC0: { value: new T.Vector2() }, uC1: { value: new T.Vector2() }, uC2: { value: new T.Vector2() }, uCb: { value: new T.Vector4() } };
const bulbs = [], rim = new T.MeshBasicMaterial({ color: 0x000000 });
function makeMat(e, dens = 0) {
  const bare = e.m[0] === '~', n = bare ? e.m.slice(1) : e.m, d = M[n] || {}, a = e.a, flat = n === 'flat' || n === 'flatM';
  if (n === 'linen') { SHADE.uniforms.m.value = tex('shade.webp'); return SHADE; }
  if (n === 'pane') return GLASS; if (n === 'cdface') { DISC.uniforms.m.value = tex(d.t); return DISC; }
  if (n === 'blind') return new T.MeshBasicMaterial({ map: BLIND, transparent: true, depthWrite: false, color: 0x59616a, opacity: .5, side: T.DoubleSide });
  if (n === 'scrC') { LAP.uniforms.desk.value = tex('desk.webp'); return LAP; }
  if (d.scan) return soft(d, e); if (scr.m[n]) return scr.m[n];
  if (n === 'carafe') { const m = new T.MeshBasicMaterial({ map: tex(d.t), alphaTest: .4, side: T.DoubleSide, color: 0x000000 }); marks.push(m); return m; }
  if (n === 'bulb') return new T.MeshBasicMaterial({ color: 0x111111 });
  if (n === 'rim') return rim;
  if (n === 'fbulb') { const m = new T.MeshBasicMaterial({ color: 0x0a0a0a }); bulbs.push(m); return m; }
  if (n === 'fairy') return glow('#ffc070', 0); if (n === 'led') return glow('#dfeaff', .12); if (n === 'ringled') return glow('#3f63ff', 1.6); if (n === 'teal2') return glow('#8ff0e2', .8); if (n === 'mwin') return glow('#ffb060', .0);
  if (n === 'tailr') return glow('#ff2418', .10);
  if (n === 'carwin') { const m = new T.MeshStandardMaterial({ color: 0x050607, roughness: .04, transparent: true, opacity: .76, depthWrite: false, side: T.DoubleSide }); m.userData.a = 'B'; live.push(m); m.envMapIntensity = 1; return m; }
  if (n === 'glass' || n === 'clear' || n === 'dome' || n === 'lens') { const m = new T.MeshStandardMaterial({ color: 0xbfd0d8, roughness: .04, metalness: 0, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }); m.userData.a = a || 'B'; live.push(m); m.envMapIntensity = .9; return m; }
  if (n === 'coffeeL') { const m = new T.MeshStandardMaterial({ color: 0x120602, roughness: .08, transparent: true, opacity: .92 }); m.userData.a = 'B'; live.push(m); m.envMapIntensity = .35; return m; }
  if (flat && !a && e.i === 'mug') { const m = new T.MeshStandardMaterial({ color: 0x050201, roughness: .04, emissive: 0xffffff }); m.userData.a = 'B'; live.push(m); teas.push(m);
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTea;').replace('#include <project_vertex>', '#include <project_vertex>\nvTea=(modelMatrix*vec4(transformed,1.)).xz-vec2(.432,-2.700);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vTea;').replace('#include <emissivemap_fragment>', 'float rt=clamp(length(vTea)/.0424,0.,1.); totalEmissiveRadiance*=vec3(1.,.62+.38*rt*rt,.5+.5*rt)*mix(.42,1.,rt*rt*rt)*(1.-.45*smoothstep(.93,1.,rt));'); }; return m; }   // tea: light comes back out of it, deep red
  const m = new T.MeshStandardMaterial({ color: flat || d.t ? 0xffffff : '#' + d.c, roughness: flat ? .5 : d.r, metalness: n === 'flatM' ? 1 : flat ? 0 : d.m });
  if (d.t) { const t = tex(d.t); m.map = t; if (n === 'oak') m.color.setRGB(.98, 1.05, 1.24); if (n === 'oakdesk') m.color.setRGB(1, 1.02, 1.10); }
  if (/^(car|cw\d)$/.test(e.i) || n === 'notes') m.side = T.DoubleSide; if (d.a === 'mask') { m.alphaTest = .45; m.alphaToCoverage = true; m.side = T.DoubleSide; }
  if (flat) m.vertexColors = true;
  if (['blanket', 'greenplaid', 'check', 'graylinen', 'redplaid', 'ribbon', 'keys', 'shell', 'tissue', 'paperl', 'cablek', 'leafg', 'towel', 'red', 'dark', 'grillg', 'pages2', 'packm', 'paperw', 'napk', 'derg', 'notey', 'pokep'].includes(n)) m.side = T.DoubleSide;
  const fur = { plush: .0062, plushred: .0070, plushbrown: .0085, plushblue: .0050, plushw: .0046 }[bare ? '' : n];
  const dt = !fur && d.t && DET[n], det = dt && { t: slopes(d.t), d: dt, u: new T.Vector4() };
  if (/^(car|cw\d)$/.test(e.i)) m.userData.zn = 'corner';
  if (a) lit(m, a, { flat, met: n === 'flatM', wave: n === 'mug', fur, den: n === 'plush' ? 620 : 640, det, card: CARD[e.i] });
  if (n === 'pokep') { m.defines = { ...m.defines, NOSUN: 1 }; m.roughness = .9; m.userData.ek = .12; m.envMapIntensity = .12; }   // its front looks into the room, only the steep rim of the bubble caught the sun
  if (det) when(tex(d.t), () => det.u.set(dt.h * dens * .25 * tex(d.t).image.width, dt.r || 0, dt.sh || 0, dt.hi || 0));   // the relief comes with the sharp picture
  return m;
}
const BONE = { m: { value: Array.from({ length: 6 }, () => new T.Matrix4()) }, f: { value: new T.Vector4() }, a: { value: new T.Vector3(.7, .66, .6) }, b: { value: new T.Vector2(.5, .4) }, s: { value: 0 }, g: { value: new T.Matrix3() } };   // my roommate's joints, and his face: blink, mouth, breath
function soft(d, e) {   // cloth and clutter from the scan, and the roommate: their own picture, light per corner, a little weave when you come close
  const bones = e.B !== undefined, face = /face/.test(e.m), skin = face || /skin/.test(e.m), quilt = /coat/.test(e.m), hair = /hair/.test(e.m), eyes = bones && /eye/.test(e.m), smooth = quilt || d.r < .9, m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: quilt ? .56 : smooth ? d.r : .95, metalness: d.m, side: T.DoubleSide, map: tex(d.t) }); m.userData.a = 'A'; if (d.a === 'mask') { m.alphaTest = .42; m.alphaToCoverage = true; } if (/chain/.test(e.m)) { m.metalness = .55; m.roughness = .30; } if (smooth) { live.push(m); m.userData.ek = skin ? .55 : hair ? .12 : eyes ? .035 : 1; }
  m.defines = { ...m.defines, ...(bones ? { BONES: 1 } : {}), ...(skin ? { SKIN: 1 } : {}), ...(face ? { FACE: 1 } : {}), ...(quilt ? { QUILT: 1 } : {}), ...(smooth ? { SMOOTH: 1 } : {}), ...(hair ? { HAIR: 1 } : {}), ...(eyes ? { EYES: 1 } : {}) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uS: { value: new T.Vector3(...(D.vl || [1, 1, 1])).multiply(new T.Vector3(1, bones ? .22 : 1, 1)) }, uOn: U.on, uTint: U.tint, uNite: U.nite, uRf: U.rf, uX: Extra.X, uXd: Extra.D, uXc: Extra.C, ...Sun.uniforms() }, bones ? { uB: BONE.m, uF: BONE.f, uA: BONE.a, uA2: BONE.b, uJoy: BONE.s, uGaze: BONE.g } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 l1; attribute vec2 l2; varying vec3 vWp,vL1; varying vec2 vL2;${bones ? 'attribute vec3 b0,b1; uniform mat4 uB[6]; uniform vec4 uF; uniform vec3 uA; uniform vec2 uA2; varying vec3 vNr;' + (e.K !== undefined ? 'attribute vec3 k0,k1,k2,k3; uniform float uJoy;' : '') + (eyes ? 'uniform mat3 uGaze; varying vec3 vEy; varying float vSd;' : '') : ''}${e.T !== undefined ? 'attribute vec3 tg; varying vec3 vTg;' : ''}`).replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz; vL1=l1; vL2=l2;' + (e.T !== undefined ? 'vTg=mat3(modelMatrix)*' + (bones ? 'mat3(sk)*' : '') + 'tg;' : '') + (bones ? ' { float aw=uF.w*min(1.,b1.z+.62*(b1.x+b1.y)); vL1=mix(vL1,uA,aw); vL2=mix(vL2,uA2,aw); }' : ''));
    if (bones) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat4 sk=uB[0]*b0.x+uB[1]*b0.y+uB[2]*b0.z+uB[3]*b1.x+uB[4]*b1.y+uB[5]*b1.z; sk/=max(b0.x+b0.y+b0.z+b1.x+b1.y+b1.z,.01); ' + (e.K !== undefined ? 'objectNormal=normalize(objectNormal+k3*uJoy);' : '') + (skin && e.K !== undefined ? '{ float lw=smoothstep(.0008,.003,length(k0)*.0100)*clamp(uF.x*1.6,0.,1.); vec3 ec=vec3(sign(position.x)*' + EYE.map(v => v.toFixed(5)).join(',') + '); objectNormal=normalize(mix(objectNormal,normalize(position+k0*uF.x*.0100-ec),lw)); }' : '') + (eyes ? 'objectNormal=uGaze*objectNormal;' : '') + 'vNr=objectNormal; objectNormal=mat3(sk)*objectNormal;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${e.K !== undefined ? `transformed+=k0*uF.x*${hair ? '.0160' : '.0100'}+k1*uF.y*.0250+k2*uJoy*.0125;` : ''} ${/shirt/.test(e.m) ? 'transformed+=vNr*uF.z*smoothstep(.70,.98,position.y)*(1.-smoothstep(1.06,1.16,position.y))*b0.x;' : ''} ${eyes ? '{ vec3 ec=vec3(sign(position.x)*' + EYE[0].toFixed(5) + ',' + EYE[1].toFixed(5) + ',' + EYE[2].toFixed(5) + '); transformed=ec+uGaze*(transformed-ec); vEy=transformed-ec; vSd=sign(position.x); }' : ''} transformed=(sk*vec4(transformed,1.)).xyz;`);
    if (hair) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 a=dFdx(vMapUv)*1024., b=dFdy(vMapUv)*1024.; float la=step(.876,vMapUv.x); diffuseColor.a*=1.+mix(.30,.23,la)*max(0.,.5*log2(max(max(dot(a,a),dot(b,b)),1.))); diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.45,1.-vMapUv.y)); diffuseColor.rgb+=la*vec3(.020,.013,.009); }');   // thin hairs stay when he is far away; darker near the skin
    if (skin) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=min(diffuseColor.rgb*vec3(1.02,1.,.98),vec3(.86));');
    if (eyes) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', LOOK);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vL1; varying vec2 vL2; uniform float uRf; uniform vec3 uS,uOn,uTint,uNite; vec3 cub(vec3 c){return (exp(clamp(c,0.,1.)*6.5525)-1.)/700.;}\n' + (hair ? 'float hMax=9.;\n' : '') + (quilt ? QH : '') + (bones ? 'varying vec3 vNr;\n' : '') + (eyes ? 'uniform vec4 uF; uniform float uJoy; uniform mat3 uGaze; uniform mat4 uB[6]; varying vec3 vEy; varying float vSd; vec3 eN; vec2 eQ; float eI;\n' : '') + (e.T !== undefined ? 'varying vec3 vTg;\n' : '') + (eyes ? 'vec3 ax(vec3 v,float c,float s){ return vec3(v.x,c*v.y+s*v.z,c*v.z-s*v.y); }   // his head leans forward a little\nfloat box(vec3 o,vec3 r,vec3 c,vec3 u,vec3 v,float s){ vec3 n=cross(u,v); float t=dot(c-o,n)/dot(r,n); if(!(t>0.)) return 0.; vec3 d=o+r*t-c; return (1.-smoothstep(1.-s,1.+s,abs(dot(d,u)/dot(u,u))))*(1.-smoothstep(1.-s,1.+s,abs(dot(d,v)/dot(v,v)))); }\n' : '') + EXTRA).replace('#include <lights_fragment_maps>', SOFT).replace('#include <opaque_fragment>', 'if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b<900.)) outgoingLight=vec3(0.);\n' + (hair ? 'outgoingLight=min(outgoingLight,vec3(hMax));\n' : '') + '#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'soft' + (face ? 'f' : '') + (bones ? 'b' : '') + (e.K !== undefined ? 'k' : '') + (skin ? 's' : '') + (quilt ? 'q' : '') + (smooth ? 'm' : '') + (hair ? 'h' : '') + (eyes ? 'e' : ''); return m;
}
function density(g) {   // how many picture widths fit in a metre
  const p = g.attributes.position.array, u = g.attributes.uv.array, ix = g.index.array; let A = 0, U = 0; for (let k = 0, st = Math.max(1, Math.floor(ix.length / 3 / 240)) * 3; k < ix.length; k += st) { const [a, b, c] = [ix[k], ix[k + 1], ix[k + 2]], x1 = p[b * 3] - p[a * 3], y1 = p[b * 3 + 1] - p[a * 3 + 1], z1 = p[b * 3 + 2] - p[a * 3 + 2], x2 = p[c * 3] - p[a * 3], y2 = p[c * 3 + 1] - p[a * 3 + 1], z2 = p[c * 3 + 2] - p[a * 3 + 2]; A += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2); U += Math.abs((u[b * 2] - u[a * 2]) * (u[c * 2 + 1] - u[a * 2 + 1]) - (u[c * 2] - u[a * 2]) * (u[b * 2 + 1] - u[a * 2 + 1])); } return A > 0 ? Math.sqrt(U / A) : 0; }
const CUL = [], STAT = [], cc = new T.Vector3();
function cells(g, s = .75) {   // the walls and furniture are one big mesh: in pieces, only the ones in view cost anything
  const P = g.attributes.position.array, I = g.index.array, M = new Map(); for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, q = Math.floor((P[a] + P[b] + P[c]) / 3 / s) + ',' + Math.floor((P[a + 1] + P[b + 1] + P[c + 1]) / 3 / 1.1) + ',' + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / s); (M.get(q) || M.set(q, []).get(q)).push(I[k], I[k + 1], I[k + 2]); }
  return [...M.values()].map(L => { const n = new T.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(new T.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(L) : new Uint16Array(L), 1)); const b = new T.Box3(), v = new T.Vector3(); for (const i of L) b.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); let r = 0; n.boundingBox = b; const c = b.getCenter(new T.Vector3()); for (const i of L) r = Math.max(r, c.distanceToSquared(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]))); n.boundingSphere = new T.Sphere(c, Math.sqrt(r)); return n; });
}
function build(e, raw) {   // one shape of a pack, with its material, into the room
  const g = new T.BufferGeometry(), o = LOAD.shape(raw, e), p = o.P, nv = e.nv, off = e.i ? piv[e.i].p : [0, 0, 0], set = (n, a, k = 4, norm = true) => a && g.setAttribute(n, new T.BufferAttribute(a, k, norm)); if (e.i) for (let i = 0; i < p.length; i++) p[i] -= off[i % 3];
  set('position', p, 3, false); set('normal', o.N); set('uv', o.U, 2, false); set('uv1', o.W, 2); set('color', o.C); set('l1', o.L1); set('l2', o.L2); set('b0', o.B0); set('b1', o.B1); set('tg', o.T); for (let k = 0; k < 4; k++) set('k' + k, o['K' + k]);
  if (o.K0 && o.B1) { const w = o.B1, a = o.L1, b = o.L2; let c = 0; const s = [0, 0, 0, 0, 0]; for (let i = 0; i < nv; i++) if (w[i * 4 + 1] > 235) { c++; for (let k = 0; k < 3; k++) s[k] += a[i * 4 + k]; s[3] += b[i * 4]; s[4] += b[i * 4 + 1]; } if (c) { BONE.a.value.set(s[0], s[1], s[2]).multiplyScalar(1 / c / 255).addScalar(.125); BONE.b.value.set(s[3], s[4]).multiplyScalar(1 / c / 255).addScalar(.05); } }   // a hand that leaves the keyboard also leaves the shadow it was in
  g.setIndex(new T.BufferAttribute(o.I, 1)); g.computeBoundingSphere(); const home = e.i ? group(e.i).userData.into || group(e.i) : scene, x = e.x || 0;
  if (/^blcard/.test(e.i)) { const c = CARD['shade' + e.i.slice(-1)], w = g.attributes.uv1, v = [0, 1, 2, 3].map(i => [-(p[i * 3 + 2] + off[2]), p[i * 3 + 1] + off[1], w.getX(i), w.getY(i)]), y0 = Math.min(...v.map(q => q[0])), y1 = Math.max(...v.map(q => q[0])), z0 = Math.min(...v.map(q => q[1])), z1 = Math.max(...v.map(q => q[1])), at = (y, z) => v.find(q => Math.abs(q[0] - y) < .01 && Math.abs(q[1] - z) < .01), a = at(y0, z0), b = at(y1, z0), t = at(y0, z1); c.uC0.value.set(a[2], a[3]); c.uC1.value.set(b[2] - a[2], b[3] - a[3]); c.uC2.value.set(t[2] - a[2], t[3] - a[3]); c.uCb.value.set(y0, 1 / (y1 - y0), z0, 1 / (z1 - z0)); return; }
  const m = makeMat(e, e.U !== undefined && DET[e.m] ? density(g) : 0), fur = m.defines?.FUR; let me;
  if (fur) { const pl = makeMat({ m: '~' + e.m, a: e.a }), b = new T.Mesh(g, pl); b.layers.set(1); home.add(b); me = new T.InstancedMesh(g, m, 14); const I = new T.Matrix4(); for (let i = 0; i < 14; i++) me.setMatrixAt(i, I); me.raycast = () => { }; if (e.i) { const px = new T.Mesh(g, new T.MeshBasicMaterial({ visible: false })); home.add(px); hits.push(px); } }
  else { me = new T.Mesh(g, m); if (e.i) hits.push(me); }
  if (!e.i && !fur && e.ni > 30000 && !m.transparent) { for (const q of cells(g)) { const c = new T.Mesh(q, m); c.userData.m = e.m; c.userData.a = e.a; c.layers.enable(1); c.matrixAutoUpdate = false; scene.add(c); STAT.push(c); CUL.push({ o: c, c: q.boundingSphere.center, r: q.boundingSphere.radius, x }); } return; }
  if (!e.i && !fur && !m.transparent && !/^(blind|clear|glass|lens)$/.test(e.m)) { g.computeBoundingBox(); STAT.push(me); }
  if (/^s_leo_sit(hair|eye|chain)|^s_leo_slphair/.test(e.m)) me.raycast = () => { };
  if (!e.i) me.matrixAutoUpdate = false; CUL.push({ o: me, c: g.boundingSphere.center, r: g.boundingSphere.radius, g: e.i ? group(e.i) : null, f: fur ? (m.userData.sh ||= { value: 13 }) : null, x }); if (e.B !== undefined) g.boundingSphere.radius += .45;   // he moves: without this his eyes vanish when you come close
  me.userData.m = e.m; me.userData.a = e.a; if (!fur && !m.transparent && e.m !== 'mwin') me.layers.enable(1); if (m.transparent) me.renderOrder = e.m === 'pane' ? 5 : 3;
  home.add(me);
  if (e.m === 'glass' || e.m === 'pane' || e.m === 'clear' || e.m === 'dome') me.raycast = e.m === 'pane' ? me.raycast : () => { };
}
for (const e of D.meshes) if (e.i) group(e.i);   // the places of all things are there from the start, some stay empty for a moment
async function bring(k) {   // a whole pack
  const raw = await LOAD.unpack(`geo/${k}.bin`); let t = performance.now(); for (const e of D.meshes) if (e.k === k) { build(e, raw); if (performance.now() - t > 9) { await rest(); t = performance.now(); } } here.add(k); for (const f of hope[k] || []) f();
}
const hr = new Date(new Date(Date.now() + shift()).toLocaleString('en-US', { timeZone: 'America/New_York' })).getHours(), envy = loadEnv(hr > 7 && hr < 16 ? 2 : 0); for (const k of NOW) await bring(k); await envy;
mark('things built');
const VS = 1.26, view = new T.Mesh(new T.PlaneGeometry(34 * VS, 12.75 * VS * 2.2), VIEW); { const u = view.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 - .5, u.getY(i) * 2.2 - .6); } view.rotation.y = Math.PI / 2; view.position.set(-20, 1.64, -10); scene.add(view);
const VIEW2 = VIEW.clone(); VIEW.uniforms.n.value = tex('v_night.webp'); VIEW.uniforms.d.value = tex('v_dusk.webp'); VIEW.uniforms.y.value = tex('v_day.webp'); for (const k of 'ndy') VIEW.uniforms[k].value.wrapS = VIEW.uniforms[k].value.wrapT = T.MirroredRepeatWrapping;
{ const u = VIEW2.uniforms; for (const k of ['k', 'dy', 'e', 't']) u[k] = VIEW.uniforms[k]; u.wz.value = new T.Vector2(-6, -3.2); u.mo.value = new T.Vector4(-9, -9, 0, 1); for (const [k, f] of [['n', 'v_night'], ['d', 'v_dusk'], ['y', 'v_day']]) u[k].value = tex(f + '.webp'); }
const view2 = new T.Mesh(view.geometry, VIEW2); view2.rotation.y = Math.PI / 2; view2.position.set(-20, 1.64, -4); scene.add(view2);
const lampHit = new T.Mesh(new T.SphereGeometry(.055), new T.MeshBasicMaterial({ visible: false })); lampHit.position.y = -.12; group('chain').add(lampHit); hits.push(lampHit);
const flash = new Extra(0xffffff, 6), cold = new Extra(0xffd793, 1.7), cold2 = new Extra(0xffd9a8, 1.2), spot = new Extra(0xffd9a0, 1.9, .55), bead = new T.Mesh(new T.SphereGeometry(.017, 16, 12), new T.MeshBasicMaterial({ color: 0x1a1a1c }));
cold.position.copy(B(2.845, 3.40, .52)); cold2.position.copy(B(2.46, 3.46, 1.02)); spot.position.copy(B(.390, 3.462, 1.000)); spot.target.position.copy(B(.52, 3.80, .74)); bead.position.copy(B(.384, 3.446, 1.004)); scene.add(bead);

// ------------------------------------------------------------------ air: snow outside, dust by the lamp, steam
function points(n, box, size, col, fn) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = lerp(box[0][k], box[1][k], Math.random()); s[i] = Math.random(); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.t, a: { value: 1 }, px: { value: 1 }, on: U.on, k: VIEW.uniforms.k, dy: { value: 0 } }, vertexShader: `attribute float s; uniform float t,px; varying float f; void main(){ vec3 p=position; ${fn} vec4 q=modelViewMatrix*vec4(p,1.); f=s; gl_Position=projectionMatrix*q; gl_PointSize=max(1.1,${size.toFixed(4)}*(.5+s)*px/-q.z); }`, fragmentShader: `uniform float a; uniform vec3 on; uniform float k,dy; varying float f; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(${col},1.)*smoothstep(.5,.1,d)*a; }` });
  const o = new T.Points(g, m); o.frustumCulled = false; scene.add(o); return m;
}
const snow = points(900, [[-9, -4, -8], [-.5, 5, 3]], .020, 'mix(vec3(.30,.34,.44),vec3(.62,.50,.44),k)*(.4+f)*(1.+dy*2.2)', 'p.y=mod(p.y-t*(.34+s*.30)+4.,9.)-4.; p.x+=sin(t*.5+s*40.)*.25; p.z+=sin(t*.4+s*70.)*.3+mod(t*.12,1.)*0.;');
const rain = points(700, [[-7, -4, -8], [-.4, 5, 3]], .010, 'vec3(.34,.40,.52)*(.3+f*.6)', 'p.y=mod(p.y-t*(5.5+s*2.5)+4.,9.)-4.;'); rain.uniforms.a.value = snow.uniforms.a.value = 0;
// ---- life outside: now and then a few birds, and at night a plane on its way to Boston. they hang on the picture of the courtyard, so they keep their place in the window
{ const n = 8, g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(i < 7 ? [i, (i ? (i % 2 ? 1 : -1) * (.32 + .30 * (i + 1 >> 1)) : 0) + Math.sin(i * 7.1) * .10, .30 * (i + 1 >> 1) + Math.sin(i * 3.7) * .12] : [7, 0, 0], i * 3); g.setAttribute('position', new T.BufferAttribute(a, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.t, px: snow.uniforms.px, dy: VIEW.uniforms.dy, k: VIEW.uniforms.k, e: VIEW.uniforms.e, cl: VIEW.uniforms.cl }, vertexShader: `uniform float t,px,dy,k; varying float i,s,b,w1; void main(){ i=position.x; float n=i<6.5?0.:1., P=mix(64.,150.,n), c=floor(t/P+.62), u=fract(t/P+.62), r=fract(sin(c*12.9898)*43758.5), d=r>.5?1.:-1.; vec3 p;
    if(n<.5){ float v=u*64.*1.05; p=vec3((v-22.-position.z)*d+0., 2.0+r*1.2+position.y*.8+.18*sin(t*.35+i)+v*.012, .4); b=dy*step(v,46.)*step(.5,fract(r*7.)+.35); s=.42; } else { float v=u*150.*.22; p=vec3((v-14.)*-d, 3.0+r*1.1, .4); b=(1.-dy)*step(.5,1.-k*.2)*(1.-smoothstep(.3,1.,dy)); s=.42; }
    vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=b>.02?max(3.,s*px/-q.z):0.; w1=.020+.42/max(gl_PointSize,1.); }`,
    fragmentShader: `uniform float t,e,cl; varying float i,s,b,w1; float seg(vec2 p, vec2 a, vec2 c){ vec2 q=p-a, r=c-a; return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.)); }
    void main(){ if(b<.02) discard; vec2 p=gl_PointCoord-.5; p.y=-p.y; if(i<6.5){ float gl=smoothstep(-.2,.5,sin(t*.55+i*1.7)), f=mix(.10,sin(t*(8.5+i*.4)+i*2.1),gl); vec2 a=vec2(abs(p.x),p.y); float d=min(seg(a,vec2(0.,-.02*f),vec2(.20,.13*f+.02)),seg(a,vec2(.20,.13*f+.02),vec2(.40,.20*f-.05))); gl_FragColor=vec4(vec3(.050,.052,.060)*e,b*(1.-smoothstep(w1*.5,w1*1.5,d))*.9); }
    else { float d=length(p)*2., w=step(.93,fract(t*.78))+step(.93,fract(t*.78-.14)), r=smoothstep(.55,1.,sin(t*3.3)); vec3 c=vec3(1.,.97,.9)*(1.1+5.*w)+vec3(1.,.10,.05)*3.*r; float g=(exp(-d*d*26.)*1.2+exp(-d*d*6.)*.12*(w+r*.6))*(1.-smoothstep(.55,1.,d)); gl_FragColor=vec4(c*g*b*(1.-cl*.6),min(g,1.)); } }` });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = -1; view.add(o); U.sky = m; }
const steamMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.t, a: { value: 0 }, on: U.on, tint: U.tint, nite: U.nite, sd: { value: 0 } }, side: T.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; vec3 p=position; vec4 c=modelViewMatrix*vec4(0.,p.y,0.,1.); c.x+=p.x; gl_Position=projectionMatrix*c; }',
  fragmentShader: `uniform float t,a,sd; uniform vec3 on,tint,nite; varying vec2 v; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float wisp(vec2 p, float k){ float y=p.y, u=t*.31+k*13.; float c=(.17*sin(y*4.1-u*2.3+k*5.+1.4*sin(u*.37))+.07*sin(y*9.7-u*4.6+k*2.))*pow(y,.85)*(.6+.8*n(vec2(u*.4,k*9.))); float w=mix(.055,.27,pow(y,.9)); vec2 q=vec2((p.x-c)/w, y*3.1-u*2.05+k*7.); float a1=n(q*vec2(.9,1.)+3.1), a2=n(q*vec2(.9,1.)+vec2(17.3,9.2)); q+=(vec2(a1,a2)-.5)*vec2(1.5,1.1)*smoothstep(0.,.35,y); float r=1.-abs(2.*n(q*vec2(1.25,.95))-1.), r2=1.-abs(2.*n(q*vec2(2.7,1.9)+5.)-1.); float f=pow(r,3.2)*(.55+.6*r2); return exp(-pow((p.x-c)/w,2.)*1.25)*(f+.10)*smoothstep(0.,.05,y)*pow(1.-y,1.45); }
  void main(){ vec2 p=vec2(v.x-.5,v.y); float d=wisp(p-vec2(-.035,0.),.13)+.75*wisp(p-vec2(.045,0.),.61); d*=smoothstep(.5,.3,abs(p.x)); vec3 c=vec3(1.,.82,.62)*on.x*.30+nite*.024+tint*.012; gl_FragColor=vec4(c, clamp(d*a*.46,0.,.75)); }` });
const steam = (at, w = .13, h = .24) => { const m = steamMat.clone(); Object.assign(m.uniforms, { t: U.t, on: U.on, tint: U.tint, nite: U.nite }); const g = new T.PlaneGeometry(w, h, 1, 8); g.translate(0, h / 2, 0); const o = new T.Mesh(g, m); o.position.copy(at); o.renderOrder = 6; o.frustumCulled = false; scene.add(o); return m; };
const steamScent = steam(B(3.0, 3.592, 1.25)), steamMug = steam(B(.432, 2.700, .838), .13, .22), steamPot = steam(B(.140, 2.740, 1.02), .15, .26); steamMug.uniforms.a.value = .8;

// ------------------------------------------------------------------ what is too small to see is not drawn, and far fur gets fewer layers
function cull(eye, k, px) { for (const c of CUL) { cc.copy(c.c); if (c.g) cc.applyMatrix4(c.g.matrixWorld); const z = 2 * c.r * k / Math.max(.02, cc.distanceTo(eye) - c.r); c.o.visible = !c.x && z > px; if (c.f) { const n = z > 620 ? 14 : z > 300 ? 11 : z > 130 ? 8 : 5; c.o.count = n; c.f.value = n - 1; } } }

// ------------------------------------------------------------------ the room, mirrored in the two windows
const MX = -.187, RT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), vc = new T.PerspectiveCamera(); vc.layers.set(1); GLASS.uniforms.rt.value = RT.texture;
const panes = [new T.Box3(new T.Vector3(-.19, .47, -2.64), new T.Vector3(-.18, 2.29, -1.24)), new T.Box3(new T.Vector3(-.19, .47, -4.90), new T.Vector3(-.18, 2.29, -3.87))], fru = new T.Frustum(), m4 = new T.Matrix4(), pl = new T.Plane(), cl = new T.Vector4(), qv = new T.Vector4(), vd = new T.Vector3();
let mf = 99; const mp = new T.Vector3(), md = new T.Vector3();
function mirror() {
  fru.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const on = panes.some(b => fru.intersectsBox(b)); GLASS.uniforms.k.value = on ? 1.2 * (1 - (S.skyV?.[1] || 0) * .55) : 0; if (!on) { mf = 99; return; }
  cam.getWorldDirection(vd); const mv = mp.distanceTo(cam.position) + md.distanceTo(vd) * .6; if (++mf < (mv > .02 ? 1 : mv > .0012 ? 2 : 10)) return; mf = 0; mp.copy(cam.position); md.copy(vd); vd.x *= -1; vc.position.copy(cam.position); vc.position.x = 2 * MX - cam.position.x; vc.up.set(0, 1, 0); vc.lookAt(vd.add(vc.position)); vc.updateMatrixWorld(); const P = vc.projectionMatrix.copy(cam.projectionMatrix), E = P.elements;
  GLASS.uniforms.tm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(P).multiply(vc.matrixWorldInverse);
  pl.setComponents(1, 0, 0, -MX - .012).applyMatrix4(vc.matrixWorldInverse); cl.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);   // cut away everything outside the glass
  qv.set((Math.sign(cl.x) + E[8]) / E[0], (Math.sign(cl.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); cl.multiplyScalar(2 / cl.dot(qv)); E[2] = cl.x; E[6] = cl.y; E[10] = cl.z + 1; E[14] = cl.w; vc.projectionMatrixInverse.copy(P).invert();
  cull(vc.position, P.elements[5] * RT.height / 2, 7); R.setRenderTarget(RT); R.clear(); R.render(scene, vc); R.setRenderTarget(null);
}

// ------------------------------------------------------------------ picture finish
const PIC = pipe(R), grade = PIC.grade;
function size() { fit(); document.body.classList.toggle('ph', innerWidth < 760 || innerHeight < 480); const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, LITE ? 2 : 1.6); PIC.size(w, h, d); RT.setSize(Math.round(w * d * .36), Math.round(h * d * .36)); mf = 99; GLASS.uniforms.px.value.set(1 / RT.width, 1 / RT.height); cam.aspect = w / h; cam.updateProjectionMatrix(); grade.uniforms.asp.value = w / h; snow.uniforms.px.value = rain.uniforms.px.value = h * d * 1.1 * PIC.scale; ink.size(w, h, Math.min(2, devicePixelRatio || 1)); }

// ------------------------------------------------------------------ places to stand
const stop = (p, t, f, yaw = [-.45, .45], pit = [-.22, .20], o = {}) => ({ p: B(...p), t: B(...t), f, yaw, pit, ...o });
const cs = [[.6035, .7822, -3.0272], [.9065, .7822, -3.0272], [.9065, .9680, -3.0805], [.6035, .9680, -3.0805]].map(c => new T.Vector3(...c));   // corners of the laptop screen
const SC = cs[0].clone().add(cs[2]).multiplyScalar(.5), SN = cs[1].clone().sub(cs[0]).cross(cs[3].clone().sub(cs[0])).normalize(), SH = cs[3].distanceTo(cs[0]);
const STOPS = {
  home: stop([1.56, .98, 1.62], [.66, 2.74, .99], 48, [-.30, .34], [-.20, .14], { hf: 77, ex: 1.12, wb: .46, tall: { p: B(1.02, .92, 1.52), t: B(.80, 2.90, 1.02), f: 60, yaw: [-.42, .42] } }),
  laptop: { p: SC.clone().addScaledVector(SN, .43), t: SC.clone(), f: 32, yaw: [-.2, .2], pit: [-.12, .12] },
  desk: stop([.74, 1.76, 1.50], [.68, 3.02, .85], 46, [-.42, .42], [-.2, .16], { hf: 58, wb: .42 }),
  shelf: stop([1.22, 2.02, 1.18], [-.06, 1.99, .74], 42, [-.42, .42], [-.2, .2], { hf: 58, ex: 1.42, dx: 1.4, wb: .62 }),
  photo: stop([.62, 1.56, 1.11], [-.11, 1.49, 1.03], 34, [-.35, .35], undefined, { ex: 1.6, dx: 2.5, wb: .62 }),
  drawing: stop([.36, 2.10, 1.12], [-.03, 2.030, .950], 25, [-.2, .2], [-.1, .1], { ex: 1.5, wb: .6, hf: 30 }),
  music: stop([.31, 2.86, 1.22], [.268, 3.10, .84], 50, [-.3, .3], [-.12, .12], { ex: 1.4, wb: .42, hf: 52 }),
  keys: stop([.92, 1.70, 1.02], [.36, 1.72, .22], 38, [-.25, .25], [-.12, .15], { ex: 1.7, wb: .7, hf: 50 }),
  corner: stop([1.45, 1.95, 1.36], [3.16, 2.92, .97], 56, [-.40, .35], [-.2, .2], { hf: 72, ex: 2.1, wb: 1 }),
  window: stop([1.12, 1.80, 1.46], [-1.2, 1.94, 1.28], 48, [-.30, .30], [-.10, .14], { ex: 1.25, dx: .8, wb: .5 }),
  lamp: stop([1.02, 1.92, 1.16], [1.36, 2.92, .92], 38, [-.5, .5], undefined, { wb: .25 }),
  drawer: stop([.27, 2.00, 1.03], [.235, 2.375, .47], 44, [-.25, .25], [-.12, .16], { ex: 1.35, wb: .5, hf: 52 }),
  sketch: stop([.42, 2.33, .640], [.01, 2.352, .520], 23, [-.1, .1], [-.08, .08], { ex: 1.4, wb: .6, hf: 25 }),
  fridge: stop([1.96, 3.66, .455], [3.02, 3.49, .325], 42, [-.22, .2], [-.12, .15], { ex: 1.25, wb: .55, hf: 52 }),
  beds: stop([2.40, 2.75, 1.55], [.95, 5.00, 1.02], 48, [-.35, .4], [-.15, .2], { hf: 60, ex: 1.5, dx: 2.1, wb: .8 }),
  mate: stop([1.78, 3.98, 1.47], [.80, 3.55, 1.0], 48, [-.55, .35], [-.2, .2], { hf: 62, ex: 1.35, wb: .5 }),
  leopc: stop([.80, 3.86, 1.17], [.80, 3.34, 1.050], 42, [-.08, .08], [-.05, .05], { hf: 68, ex: 1.15, wb: .5 }),
  sleep: stop([.95, 3.95, 1.65], [.42, 5.0, 1.2], 46, [-.25, .3], [-.12, .15], { hf: 58, ex: 1.6, wb: .8 }),
  bag: stop([.44, 4.30, .62], [.78, 5.34, .14], 56, [-.22, .30], [-.10, .16], { hf: 60, ex: 2.7, wb: .8 }),
  load: stop([.56, 2.12, 1.56], [.25, 2.76, .72], 52, [-.2, .2], [-.1, .1], { ex: 1.35, wb: .45, hf: 52, tall: { p: B(.52, 2.10, 1.72), t: B(.255, 2.76, .74), f: 58 } }),
  win2: stop([1.36, 4.36, 1.50], [-1.2, 4.36, 1.22], 46, [-.28, .28], [-.10, .14], { ex: 1.35, dx: .9, wb: .5 }),
  freezer: stop([1.92, 3.62, 1.02], [3.02, 3.50, .70], 40, [-.22, .2], [-.12, .15], { ex: 1.35, wb: .55, hf: 50 }),
  mybed: stop([2.55, 2.45, 1.75], [1.05, .95, .85], 48, [-.4, .4], [-.15, .2], { hf: 62, ex: 1.5, wb: .7 }),
  closet: stop([2.16, 3.46, 1.58], [2.82, 5.30, 1.10], 50, [-.35, .35], [-.15, .2], { hf: 60, ex: 1.6, dx: 2.6, wb: .8 }),
};
for (const n in STOPS) if (STOPS[n].tall) STOPS[n].wide = { ...STOPS[n] };
const fit = () => { for (const n in STOPS) { const s = STOPS[n]; if (s.tall) Object.assign(s, innerWidth / innerHeight < .85 ? { hf: 0, room: undefined, ...s.tall } : { room: undefined, p: s.wide.p, t: s.wide.t, f: s.wide.f, hf: s.wide.hf, yaw: s.wide.yaw }); } };   // upright phones stand somewhere else
const EXP = { off: 4.4, on: 1.86 }; let DAY = null, LEO = null, GOAL = null, FONE = null, FILM = null, DECK = null, FLY = null;
const S = { mode: 'intro', ex: 5, at: 'home', k: 1, dur: 1, yaw: 0, pit: 0, vy: 0, vp: 0, zoom: 1, zt: 1, mx: 0, my: 0, sx: 0, sy: 0, cx: -999, cy: -999, lamp: false, entered: false, dusk: 0, since: 0, touch: matchMedia('(hover: none)').matches, glow: 1 };
const fovFor = s => { const a = cam.aspect; let v = s.f; if (s.hf) v = Math.max(v, 2 * Math.atan(Math.tan(s.hf * Math.PI / 360) / a) * 180 / Math.PI); if (s === STOPS.laptop) v = a < 1.5 ? 2 * Math.atan(.1535 * 1.02 / .43 / a) * 180 / Math.PI : 31; return Math.min(v, 74); };
let AIR = null;   // free air, comes right after the door (air.js)
const along = (L, l, u, o) => { const s = u * l.at(-1); let i = 1; while (i < l.length - 1 && l[i] < s) i++; return o.lerpVectors(L[i - 1], L[i], clamp((s - l[i - 1]) / Math.max(1e-5, l[i] - l[i - 1]), 0, 1)); };
const cur = { p: STOPS.home.p.clone(), t: STOPS.home.t.clone(), f: 40 }, off = new T.Vector3(), sph = new T.Spherical();
function pose(s, yaw, pit, zoom, out) { off.copy(s.p).sub(s.t); sph.setFromVector3(off); sph.theta += yaw; sph.phi = clamp(sph.phi + pit, .15, 2.6); sph.radius *= zoom; off.setFromSpherical(sph); out.p.copy(s.t).add(off); out.p.x = clamp(out.p.x, .16, 3.16); out.p.y = clamp(out.p.y, .16, 2.2); out.p.z = clamp(out.p.z, -5.5, -.64); out.t.copy(s.t); out.f = fovFor(s); return out; }
const A0 = { p: new T.Vector3(), t: new T.Vector3(), f: 40 }, A1 = { p: new T.Vector3(), t: new T.Vector3(), f: 40 };
const show = (sel, on) => { $(sel).hidden = !on; };
export function go(n, instant) {
  if (!STOPS[n]) return; if (n === S.at && S.mode === 'stop' && S.k >= 1 && !instant) { S.since = 0; return; }
  TOY.leave(); FLY?.leave(); FILM?.keep(); if (S.at !== n) { hint(''); FONE?.close(); } for (const l of ink.all) if (l.say) l.say = Math.min(l.say, .2); A0.p.copy(cur.p); A0.t.copy(cur.t); A0.f = cur.f; S.mode = 'stop'; S.at = n; S.k = instant || calm ? 1 : 0; if (S.k) S.held = 0; S.dur = clamp(A0.p.distanceTo(STOPS[n].p) * .5 + .8, .95, 2.1); S.yaw = S.pit = S.vy = S.vp = 0; S.zoom = S.zt = 1; S.y0 = S.p0 = 0; S.z0 = 1; S.way = AIR && S.k < 1 && S.entered ? AIR.way(cur.p, STOPS[n].p, T.Vector3) : null; if (S.way) { S.wl = [0]; for (let i = 1; i < S.way.length; i++) S.wl.push(S.wl[i - 1] + S.way[i].distanceTo(S.way[i - 1])); S.dur = clamp(S.wl.at(-1) * .5 + .85, S.dur, 2.8); } S.since = -S.dur * (instant ? 0 : .8); if (!instant) for (const l of ink.all) l.wait = 0;
  ui(); if (n !== 'laptop') { if (OS.nowWatching() && !go.tv) { go.tv = 1; hint('it keeps playing on the laptop. close its window to stop it', 6); } OS.closeApps(true); os.classList.remove('on'); } 
}
function ui() { const n = S.at, st = S.mode === 'stop'; document.body.dataset.at = st ? n : S.mode; show('#back', S.entered && (!(st && n === 'home') || FONE?.on || FILM?.on)); $('#walk').setAttribute('aria-pressed', S.mode === 'walk'); show('#pad', S.touch && (S.mode === 'walk' || S.mode === 'drive')); }
let hintT = 0; function hint(s, d = 5) { const h = $('#hint'); if (!s) { h.classList.remove('on'); return; } h.textContent = s; h.classList.add('on'); hintT = d; }

// ------------------------------------------------------------------ little animation helpers
const jobs = new Set(); const anim = (d, f, end) => { const j = { t: 0, d, f, end }; jobs.add(j); return j; };
const busy = {}; const once = (k, d, f, end) => { if (busy[k]) return false; busy[k] = 1; anim(d, f, () => { busy[k] = 0; end?.(); }); return true; };
const swing = {}; const kick = (n, v) => { (swing[n] ??= { a: 0, v: 0 }).v += v; };
const each = (n, f) => groups[n]?.traverse(o => o.isMesh && f(o));

// ------------------------------------------------------------------ what everything does
const FIND = [['laptop', 'use the laptop'], ['music', 'press play'], ['drawer', 'open the drawer'], ['tapes', 'put a tape on'], ['mug', 'stir up the tea'], ['fridge', 'open the fridge'], ['window', 'look outside'], ['photo', 'the gold frame'], ['camera', 'take a picture'], ['dog', 'pet the dog'], ['bear', 'the masked bear'], ['otter', 'the otter'], ['bird', 'the red bird'], ['keys', 'play a song'], ['count', 'count to 11 on the keys'], ['guitar', 'strum the guitar'], ['car', 'drive the car'], ['plane', 'fly the paper plane'], ['sketch', 'draw something'], ['microwave', 'heat something up'], ['freezer', 'open the freezer'], ['blinds', 'pull the blinds'], ['air', 'let some air in'], ['mate', 'say hi to Leo'], ['heart', 'the stethoscope'], ['goal', 'score a penalty'], ['phone', 'text me'], ['radio', 'find a station'], ['coffee', 'make coffee'], ['fan', 'turn on the fan'], ['flood', 'do not open']];
const found = new Set(); function find(k) { if (found.has(k) || !FIND.some(f => f[0] === k)) return; found.add(k); scr.list(FIND, found); $('#found').textContent = `${found.size} of ${FIND.length} things found`; if (found.size === FIND.length) hint('that was everything. go outside, it’s nice out there', 9); }
function bubble(o, s) { const v = typeof o === 'string' ? group(o).userData.p.clone().add(new T.Vector3(0, .13, 0)) : o; ink.all = ink.all.filter(l => !l.say); const l = { n: '!', text: s, d: [34, -46], at: () => v, a: 0, w: 0, wait: 0, b: .2, say: 2.2 + s.length * .035, at_: '' }; ink.all.push(l); }
let envk = -1; function setEnv(k = S.lamp ? 1 : DAY?.q > .16 ? 2 : 0) { envk = k; S.envf = k === 2 ? DAY.q * 27 : 1; U.rf.value = k === 2 ? 5 : 1; for (const m of live) { { const e = envs[m.userData.zn || zone(m.userData.a)]; m.envMap = (e[k] || e[0] || e[2] || e[1])[m.lightMap ? 'soft' : 'pm']; } m.userData.ek ??= m.envMapIntensity; m.envMapIntensity = m.userData.ek * (k === 2 ? DAY.q * 27 : 1); } }
export function lamp(on = !S.lamp, quiet) {
  S.lamp = on; if (!quiet) { snd.chain(on); const g = group('chain'); kick('chain', 2.2); once('pull', .42, t => { g.position.y = g.userData.p.y - .020 * Math.sin(Math.min(1, t * 1.25) * Math.PI); }); }
  const sw = () => { U.on.value.x = on ? 1 : 0; groups.shade.traverse(o => { if (o.userData.m === 'bulb') o.material.color.setScalar(on ? 6 : .06); }); setEnv(); }; quiet || calm ? sw() : setTimeout(sw, 110);
}
let fairyOn = false; function fairy(on = !fairyOn) { fairyOn = on; each('fairy', o => o.material.color.set('#ffc070').multiplyScalar(on ? 5 : .05)); }
const GCH = [[40, 47, 52, 55, 62, 64], [43, 47, 50, 55, 62, 67], [45, 52, 57, 62, 64, 67], [38, 45, 50, 57, 62, 66]]; let gch = 0;
function str(i, m, w = 0) { snd.pluck(m, w, .42); setTimeout(() => { const g = groups['gs' + i]; if (!g) return; anim(.9, t => { g.position.x = g.userData.p.x + Math.sin(t * 190) * .0022 * (1 - t) ** 2; g.position.z = g.userData.p.z + Math.sin(t * 190) * .0005 * (1 - t) ** 2; }, () => g.position.copy(g.userData.p)); }, w * 1000); }
const NUM = [4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21]; let cnt = 0;   // the keys he numbered, 1 to 11
function party() { find('count'); hint('eleven. you can count', 6); const F = [72, 76, 79, 84, 79, 84, 88]; F.forEach((m, i) => setTimeout(() => snd.key(m), 160 + i * 130)); ['otter', 'dog', 'bear', 'bird', 'jay', 'robot', 'penguin'].forEach((n, i) => setTimeout(() => hop(n, .03, .7), 200 + i * 120)); const was = fairyOn; anim(3.2, t => { each('fairy', o => o.material.color.set(['#ffc070', '#ff7f6a', '#8fd0ff', '#b8f0a0'][(t * 16 | 0) % 4]).multiplyScalar((t * 16 | 0) % 2 ? 6 : 1)); for (let i = 0; i < 32; i++) each('k' + String(i).padStart(2, '0'), o => { if (o.material.userData.hi) o.material.userData.hi.value = Math.max(0, Math.sin(t * 22 - i * .45)) * (1 - t) * 2; }); }, () => { fairy(was); for (let i = 0; i < 32; i++) each('k' + String(i).padStart(2, '0'), o => { if (o.material.userData.hi) o.material.userData.hi.value = 0; }); }); }
function count(id) { cnt = id === NUM[cnt] ? cnt + 1 : id === NUM[0] ? 1 : 0; if (cnt > 1) bubble('k' + String(id).padStart(2, '0'), String(cnt)); if (cnt === 11) { cnt = 0; setTimeout(party, 350); } }
function keyDown(semi) { const g = groups['k' + String(semi).padStart(2, '0')]; if (!g) return; snd.key(53 + semi); find('keys'); scr.note(53 + semi); count(semi); once('k' + semi, .24, t => { g.position.y = g.userData.p.y - .0022 * Math.sin(t * Math.PI); }, () => g.position.copy(g.userData.p)); TOY.song(semi); }
let pic = 0; const pics = ['sultanf.webp', 'photo0.webp', 'photo1.webp', 'photo2.webp', 'photo3.webp']; pics.forEach(p => tex(p)); each('frame', o => { const u = o.geometry.attributes.uv; if (o.userData.m !== 'photo') return; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) > .25 ? 1 : 0); u.needsUpdate = true; o.material.map = tex(pics[0]); }); function nextPic() { pic = (pic + 1) % pics.length; each('frame', o => { o.material.map = tex(pics[pic]); }); }
const hop = (n, h = .018, d = .45) => { const g = group(n), y = g.userData.p.y; return once(n, d, t => { g.position.y = y + Math.abs(Math.sin(t * Math.PI * 2)) * h * (1 - t); g.scale.y = 1 - .07 * Math.sin(t * Math.PI * 4) * (1 - t); g.scale.x = g.scale.z = 1 + .04 * Math.sin(t * Math.PI * 4) * (1 - t); }, () => { g.position.y = y; g.scale.set(1, 1, 1); }); };
const COP = ['license and registration', 'do you know how fast that toy was going', 'case closed. it was the otter']; let cpn = 0; function cop() { if (!once('siren', 1.7, t => { const a = Math.sin(t * 40), g = groups.cop; each('cop', o => { if (o.userData.m === 'sirenb') o.material.emissive.setRGB(a > 0 ? 3 : 0, 0, a > 0 ? .2 : 6); }); g.position.x = g.userData.p.x + Math.sin(t * Math.PI) * .012 * Math.cos(g.userData.r); }, () => { groups.cop.position.copy(groups.cop.userData.p); each('cop', o => { if (o.userData.m === 'sirenb') o.material.emissive.setRGB(0, 0, 0); }); })) return; snd.siren(); bubble('cop', COP[cpn++ % COP.length]); }
const DOG = ['woof', 'he knows about the creatine', 'good boy. best boy', 'he has never left this shelf']; let dn = 0;
const ACT = {
  chain: ['pull the chain', () => { lamp(); find('lamp'); }], shade: ['pull the chain', () => { lamp(); find('lamp'); }],
  laptop: ['open the laptop', () => openOS()], screenL: ['Amherst and Istanbul', () => { bubble('screenL', scr.time()); }], screenR: ['my other screen', () => go('desk')],
  mug: ['stir the tea', () => { find('mug'); if (once('wave', 4.2, t => { U.wave.value = Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .8; })) { snd.wave(); } }],
  coffee: ['make coffee', () => brew()], brew: ['make coffee', () => brew()], bottle: ['tap it', () => { if (hop('bottle', .012)) { snd.play1('bottle', { at: groups.bottle.position }); bubble('bottle', 'just water. promise'); } }], speaker: ['what time is it?', () => { bubble('speaker', scr.time() + (S.wx ? `, ${S.wx.a.f}° and ${S.wx.a.word}` : '')); snd.play1('hello', { at: groups.speaker.position }); }], clock: ['what time is it?', () => ACT.speaker[1]()],
  robot: ['say hi', () => robo()], robothead: ['say hi', () => robo()], car: ['drive it', () => TOY.drive()], cop: ['wee woo', () => cop()],
  star: ['fairy lights', () => { fairy(); snd.play1('sparkle', { p: .6 }); }], fairy: ['fairy lights', () => ACT.star[1]()],
  drawing: ['my drawing', () => { if (S.at !== 'drawing' || S.mode !== 'stop') { go('drawing'); snd.paper(); } }],
  frame: ['next photo', () => { find('photo'); if (S.at !== 'photo' || S.mode !== 'stop') go('photo'); else { nextPic(); snd.paper(); } }],
  camera: ['take a picture', () => { find('camera'); snd.shutter(); flash.position.copy(group('camera').userData.p).add(new T.Vector3(.12, .08, 0)); anim(.55, t => { grade.uniforms.fl.value = Math.max(0, 1 - t * 3.2) * .8; flash.intensity = Math.max(0, 1 - t * 4) * 9; }, () => { grade.uniforms.fl.value = 0; flash.intensity = 0; }); setTimeout(nextPic, 120); }],
  otter: ['pet the otter', () => otter()], otterhead: ['pet the otter', () => otter()], ball: ['still in its pack', () => { if (hop('ball', .02, .6)) { snd.play1('pack', { at: groups.ball.position }); bubble('ball', ['never opened. never will be', 'worth more like this, probably'][bn++ % 2]); } }], card: ['my card', () => { if (hop('card', .02, .5)) snd.play1('card', { at: groups.card.position }); }], scent: ['smells like clean laundry', () => { if (once('puff', 4, t => { steamScent.uniforms.a.value = Math.sin(t * Math.PI) * .7; }, () => { steamScent.uniforms.a.value = 0; })) snd.play1('fzopen', { p: .5, r: 1.4, at: groups.scent.position }); }],
  dog: ['pet the dog', () => dog()], doghead: ['pet the dog', () => dog()], bear: ['who is that?', () => bear()], bearhead: ['who is that?', () => bear()],
  bird: ['poke it', () => { if (hop('bird', .03, .6)) { snd.play1('cardinal', { at: groups.bird.position }); bubble('bird', 'a cardinal. state bird of seven states'); find('bird'); } }], jay: ['poke it', () => { if (hop('jay', .02)) { snd.play1('jay', { at: groups.jay.position }); bubble('jay', 'this one is louder'); } }],
  lucky: ['flick it', () => { kick('lucky', 5); snd.play1('strum', { r: 1.9, p: .35, dur: .8, at: groups.lucky.position }); }], sketch: ['draw on it', () => TOY.sketch()], knobL: ['draw on it', () => TOY.sketch()], knobR: ['draw on it', () => TOY.sketch()],
  synthlcd: ['play the keys', () => { S.at === 'keys' ? TOY.nextSong() : go('keys'); }], glass: ['look outside', () => outside()],
  fan: ['turn on the fan', () => fan()], fanhead: ['turn on the fan', () => fan()], ring: ['air purifier', () => { airOn = !airOn; snd.click(1200); snd.loop('purifier', airOn, { at: B(1.655, 2.85, .5), p: .8 }); }],
  mwwin: ['heat something up', () => micro()], mwglow: ['heat something up', () => micro()], mwknob: ['heat something up', () => micro()], mwdisp: ['heat something up', () => micro()],
  door: ['knock', () => { snd.knock(); bubble(B(3.20, 4.33, 1.50), KNOCK[kn++ % KNOCK.length]); }], fdoor: ['open the fridge', () => door()], penguin: ['hello?', () => { if (hop('penguin', .012)) { snd.play1('penguin', { at: groups.penguin.position }); bubble('penguin', PEN[pn++ % PEN.length]); } }], goose: ['desk lamp', () => goose()],
  shade1: ['pull the blind', () => blind(1)], pull1: ['pull the blind', () => blind(1)], shade2: ['pull the blind', () => blind(2)], pull2: ['pull the blind', () => blind(2)],
  fdoorT: ['open the freezer', () => door2()], snowman: ['hello?', () => { if (hop('snowman', .012)) { snd.play1('snow', { at: groups.fdoorT.position }); bubble('snowman', SNOW[sn_++ % SNOW.length]); } }],
  leo: ['Leo, my roommate', () => mate()], lphones: ['Leo, my roommate', () => mate()], leos: ['Leo, asleep', () => mate()], leob: ['Leo, asleep', () => mate()], bage: ['Leo’s sleeping bag', () => bag()], lmon: ['Leo’s computer', () => leoPC()], llap: ['Leo’s laptop', () => leoPC(1)],
  stetho: ['the stethoscope', () => heart()], flask: ['Leo’s water', () => { if (hop('flask', .010)) { snd.play1('flask', { at: groups.flask.position }); bubble('flask', 'eight glasses a day. allegedly'); } }], budsc: ['one earbud in', () => { snd.start(); snd.phones(); snd.play1(snd.ph ? 'budopen' : 'budshut'); bubble('budsc', snd.ph ? 'one earbud in' : 'out loud again'); }],
  phone: ['text me', () => FONE.open()], sash: ['open the window', () => air()], note2: ['read it', () => peek('note2')], note3: ['read it', () => peek('note3')],
  mag5: ['wiggle', () => mag('mag5')], mag1: ['wiggle', () => mag('mag1')], mag2: ['wiggle', () => mag('mag2')], mag3: ['wiggle', () => mag('mag3')],
};
for (let i = 0; i < 4; i++) ACT['cw' + i] = ACT.car;
for (let i = 0; i < 6; i++) ACT['gs' + i] = ['strum', () => { const c = GCH[gch++ % 4]; c.forEach((m, j) => str(j, m, j * .035)); find('guitar'); }];
for (let i = 0; i < 32; i++) ACT['k' + String(i).padStart(2, '0')] = ['play', () => { if (S.at !== 'keys' || S.mode !== 'stop') go('keys'); keyDown(i); }];
function brew() { const g = group('brew'); find('coffee'); if (once('brew', 5, t => { g.scale.y = lerp(.35, 1.35, ease(clamp(t * 1.2, 0, 1))); steamPot.uniforms.a.value = Math.sin(t * Math.PI) * .8; each('coffee', o => o.material.userData.hi && (o.material.userData.hi.value = t < .95 ? 3 : 0)); }, () => { steamPot.uniforms.a.value = 0; })) { snd.click(1500); snd.brew(groups.coffee.position); setTimeout(() => snd.play1('pour', { p: .5, at: groups.coffee.position }), 2600); } }
function robo() { const g = group('robothead'); if (once('robothead', 1.3, t => { g.rotation.y = Math.sin(t * Math.PI * 3) * .5 * (1 - t); g.position.y = g.userData.p.y + Math.abs(Math.sin(t * Math.PI * 3)) * .008 * (1 - t); }, () => { g.rotation.y = 0; g.position.copy(g.userData.p); })) { hop('robot', .008); snd.play1('robot', { at: groups.robot.position }); bubble('robothead', ['hello. I am mostly tape', 'beep, respectfully', 'I run on two AA batteries and spite'][rb++ % 3]); } }
function dog() { const g = group('doghead'); if (once('doghead', 1.5, t => { const e = Math.sin(Math.min(1, t * 1.3) * Math.PI); g.rotation.x = e * .10; g.rotation.z = 0; g.rotation.order = 'YXZ'; g.rotation.y = Math.sin(t * Math.PI * 4) * .16 * (1 - t); }, () => g.rotation.set(0, 0, 0))) { hop('dog', .006, .7); snd.play1('dog', { at: groups.dog.position }); bubble('doghead', DOG[dn++ % DOG.length]); find('dog'); } }
const OT = ['floats on its back all day', 'sea otters hold hands when they sleep', 'keeps a favourite rock, like everyone']; let on_ = 0;
function otter() { const g = group('otterhead'); if (once('otterhead', 1.4, t => { g.rotation.y = Math.sin(t * Math.PI * 2) * .28; g.position.y = g.userData.p.y + Math.sin(t * Math.PI) * .008; }, () => { g.rotation.set(0, 0, 0); g.position.copy(g.userData.p); })) { hop('otter', .006, .7); snd.play1('otter', { at: groups.otter.position }); bubble('otterhead', OT[on_++ % OT.length]); find('otter'); } }
function bear() { const g = group('bearhead'); if (once('bearhead', 1.2, t => { g.rotation.y = Math.sin(t * Math.PI * 2) * .5; g.position.y = g.userData.p.y + Math.sin(t * Math.PI) * .012; }, () => { g.rotation.set(0, 0, 0); g.position.copy(g.userData.p); })) { hop('bear', .01); snd.play1('squeak', { at: groups.bear.position }); bubble('bearhead', 'you saw nothing'); find('bear'); } }
function mag(n) { kick(n, 7); snd.play1('magnet', { at: B(2.77, 3.5, .78) }); }
let fanV = 0, fanOn = false, airOn = false, bn = 0, rb = 0; function fan() { fanOn = !fanOn; snd.play1('fansw', { at: groups.fan.position }); snd.loop('fanloop', fanOn, { at: groups.fan.position, p: .8, fade: 1.6 }); find('fan'); }
function micro() { find('microwave'); if (once('mw', 5.2, t => { const on = t < .88; groups.mwglow.traverse(o => o.isMesh && o.material.color.set('#ffb060').multiplyScalar(on ? 1.25 : 0)); scr.count(on ? Math.ceil((.88 - t) * 5.7) : null); }, () => { scr.count(null); bubble('mwwin', 'still frozen in the middle'); })) { const at = groups.mwwin.position; snd.play1('mwdoor', { at }); snd.loop('mwhum', true, { at, p: .8 }); setTimeout(() => { snd.loop('mwhum', false, { fade: .2 }); snd.play1('mwding', { at }); }, 4600); } }
const KNOCK = ['who is it?', 'it’s open. it’s always open', 'there is no hallway yet, sorry', 'if it’s about the music, I’ll turn it down']; let kn = 0;
const PEN = ['close the door, please', 'I live here now', 'it’s nicer than Istanbul in August', 'who ate the other half?']; let pn = 0, dOpen = false, dA = 0, dT = 0;
const SNOW = ['you’re letting the heat in', 'I moved in last December', 'the one downstairs is loud', 'is it March yet?']; let sn_ = 0, tOpen = false, tA = 0;
function door2(on = !tOpen) { if (on === tOpen) return; tOpen = on; if (on) { find('freezer'); snd.play1('fzopen'); go('freezer'); setTimeout(() => tOpen && bubble('snowman', SNOW[0]), 2400); sn_ = 1; } else snd.play1('fzshut'); }
const RUSTLE = ['still warm', 'one night a week, no warning', 'he has a bed. it’s right there']; let rn = 0;
function bag() {   // nobody in it
  if (S.at !== 'bag' && S.mode !== 'walk') { go('bag'); hint('Leo’s sleeping bag. some nights he’s in it', 5); return; } const g = groups.bage; if (once('bage', .8, t => { const k = Math.sin(t * Math.PI); g.scale.set(1 + .006 * k * Math.sin(t * 22), 1 + .10 * k * Math.sin(t * 15), 1 + .010 * k); }, () => g.scale.set(1, 1, 1))) { snd.play1('cloth', { at: g.position, p: 1 }); bubble(B(.62, 5.18, .30), RUSTLE[rn++ % RUSTLE.length]); } }
function mate() { const at = LEO.at, low = LEO.bag; if (at === 'bed' && low) { S.at === 'bag' && S.mode === 'stop' || S.mode === 'walk' ? LEO.sleepy() : (go('bag'), hint('Leo is asleep. under his bed. don’t ask', 5)); return; } if (at === 'bed') { S.at === 'sleep' && S.mode === 'stop' || S.mode === 'walk' ? LEO.sleepy() : (go('sleep'), hint('Leo is asleep. keep it down', 4)); return; } if (!(S.at === 'mate' && S.mode === 'stop') && S.mode !== 'walk') { go('mate'); setTimeout(() => LEO.click(), S.dur * 700); } else LEO.click(); }
function leoPC(lap) {   // his computer: his while he sits there, yours while he sleeps
  if (LEO.at === 'desk') { if (!(S.at === 'mate' && S.mode === 'stop') && S.mode !== 'walk') go('mate'); else bubble(lap ? 'llap' : 'lmon', { game: 'he’s mid-game. I wouldn’t', code: 'he lets Claude do the hard parts', study: 'exam on Friday', video: 'ten more minutes of this' }[LEO.act]); return; }
  if (S.at === 'leopc' && S.mode === 'stop') return GOAL.down(); go('leopc'); GOAL.wake(); if (LEO.at !== 'bed') hint('Leo is out. he won’t know', 4); }
function heart() { find('heart'); kick('stetho', 1.6); if (LEO.react('that’s mine. it’s cold, too')) return; if (once('heart', 4.4, () => { })) { snd.play1('heart', { p: 1.2 }); bubble('stetho', LEO.at === 'bed' ? 'his is slower. he’s asleep' : 'still there'); } }
function peek(n) { const g = group(n), a = g.userData.r, d = new T.Vector3(Math.sin(a + Math.PI), 0, Math.cos(a + Math.PI)), c = mid(n); snd.play1('paper', { p: .6 }); STOPS.peek = { p: c.clone().addScaledVector(d.negate(), .42).add(new T.Vector3(0, .03, 0)), t: c, f: 34, yaw: [-.2, .2], pit: [-.12, .12], ex: 1.7, wb: .7 }; S.at = S.at === 'peek' ? 'home' : S.at; go('peek'); }
function door(on = !dOpen) { if (on === dOpen) return; dOpen = on; dT = 0; if (on) { find('fridge'); snd.play1('fropen'); go('fridge'); setTimeout(() => dOpen && bubble('penguin', PEN[0]), 2600); pn = 1; } else snd.shut(); }
let gOn = false; function goose() { gOn = !gOn; snd.play1('lampsw', { at: groups.goose.position }); spot.intensity = gOn ? 1.9 : 0; bead.material.color.set(gOn ? 0xffe9c4 : 0x1a1a1c).multiplyScalar(gOn ? 3 : 1); }
// ---- the hour outside, and the part of the window that opens
const HOUR = { morning: 'this morning, before my first class', sun: 'around three, when the sun comes in', dusk: 'the sunset I get for free', night: 'eleven at night', now: 'this is what it looks like out there right now' };
function outside() { find('window'); if (S.at !== 'window' || S.mode !== 'stop') { go('window'); if (!outside.told) { outside.told = 1; setTimeout(() => S.at === 'window' && hint(`it’s ${scr.time()}${S.wx ? ', ' + S.wx.a.word : ''}. click the glass and the day goes on`, 7), 1900); } return; } if (DAY.go) return; hint(HOUR[DAY.next()], 5); snd.whoosh(); }
let sashT = 0, sashA = 0; function air() {
  if (S.at !== 'window' && S.mode !== 'walk') { go('window'); setTimeout(air, S.dur * 800); return; } sashT = sashT ? 0 : 1; snd.play1('latch', { at: groups.sash.position, r: sashT ? 1 : .9 }); if (sashT) { find('air'); if (BL[0].d > .06) { BL[0].goal = .045; snd.roll(true); } setTimeout(() => sashT && LEO.cold(), 2600); hint(S.wx ? `${S.wx.a.f}°F out there` : 'fresh air. it’s not warm', 4); } snd.loop('outday', !!sashT && DAY.alt > -2, { at: groups.sash.position, p: 1, fade: 1.2 }); snd.loop('outnight', !!sashT && DAY.alt <= -2, { at: groups.sash.position, p: 1, fade: 1.2 });
}
function airStep(dt) { if (sashA === sashT && !sashA) return; const w = sashT ? 1 : 0; sashA = Math.abs(sashA - w) < .001 ? w : lerp(sashA, w, 1 - Math.exp(-dt * 2.6)); const gust = Math.max(0, Math.sin(T0 * .9) * Math.sin(T0 * .37 + 1)) * sashA; groups.sash.rotation.y = sashA * 1.05 + gust * .03; DAY.dirty = 2; S.gust = gust; if (sashA > .3 && Math.random() < dt * .5 * gust) { kick('mag1', 1.2); kick('lucky', 1.5); if (Math.random() < .4) snd.play1('paper', { p: .35, at: group('drawing').position }); } }

// ------------------------------------------------------------------ the two grey blinds: drag them, or click to send them up or down
const BL = [['1', .125, .589, .74], ['2', .476, .816, .26]].map(([n, d, max, w]) => ({ n, d, goal: d, max, w, d0: d, L: 1.765 }));
const openness = () => BL.reduce((a, b) => a + b.w * (1 - .90 * b.d), 0), OPEN0 = openness();
function hang(b) { const y = (1 - b.d) * b.L; for (const k of ['shade', 'pull']) { const g = groups[k + b.n]; if (g) { g.position.y = g.userData.p.y + (k === 'shade' ? y : (b.d - b.d0) * .06); if (k === 'shade') g.position.x = g.userData.p.x + .012 * Math.min(1, Math.max(0, (b.d - .2) * 6)); } } }   // lowered, it hangs clear of the window handles
function blind(n) { const b = BL[+n - 1]; b.goal = b.d > b.max * .55 ? .045 : b.max; snd.roll(true); find('blinds'); }
function blindStep(dt) { for (const b of BL) if (b.d !== b.goal) { b.d = Math.abs(b.d - b.goal) < .002 ? b.goal : lerp(b.d, b.goal, 1 - Math.exp(-dt * (b.held ? 22 : 3.4))); hang(b); DAY.dirty = 2; } }
for (const b of BL) hang(b);

// ------------------------------------------------------------------ handwritten labels
const ink = new Ink($('#ink')), box = new T.Box3(); const mid = n => { box.makeEmpty(); groups[n]?.traverse(o => { if (o.isMesh && o.geometry.boundingBox === null) o.geometry.computeBoundingBox(); }); groups[n] && box.expandByObject(groups[n]); return box.getCenter(new T.Vector3()); };
const NAME = {}, LABEL = (n, text) => (NAME[n] = text, {});   // what a thing is called when you point at it
LABEL('laptop', 'everything about me', [-8, -168], 'home desk'); LABEL('frame', 'my photos', [-46, -88], 'home shelf'); LABEL('doghead', 'pet him', [54, -62], 'home shelf photo'); LABEL('lcd', 'press play', [-92, -104], 'home desk music'); LABEL('glass', 'outside', [58, -52], 'home', [-.10, 1.72, 1.84]);
LABEL('drawer', 'my tapes', [-60, 58], 'home desk'); LABEL('otterhead', 'pet me too', [58, -58], 'shelf photo'); LABEL('ball', 'still in its pack'); LABEL('tapedoor', 'open it', [-86, 40], 'music'); LABEL('cdlid', 'this one too', [70, -70], 'music'); LABEL('player', 'still works', [-20, 90], 'drawer').open = 1;
ALBUMS.forEach((a, i) => { LABEL(i < 9 ? 'tape' + i : 'cd' + (i - 9), `${a.t}, ${a.a}`, [i % 4 < 2 ? 46 : -46, i < 4 ? 74 : -70], '').open = 1; });
LABEL('car', 'drive it', [74, 56], 'home lamp desk'); LABEL('synthlcd', 'play me', [72, -34], 'home keys'); LABEL('chain', 'lamp', [70, -24], 'home lamp desk', [1.390, 2.88, 1.10]); LABEL('sketch', 'draw something', [66, 48], 'shelf');
LABEL('knobR', 'click the red part to erase'); LABEL('mug', 'my tea', [-40, 74], 'desk music'); LABEL('coffee', 'coffee?', [-62, -40], 'desk music', [.13, 2.80, 1.02]); LABEL('bottle', 'water', [62, -46], 'desk lamp'); LABEL('robothead', 'say hi', [44, -58], 'desk music'); LABEL('speaker', 'what time is it?', [-64, -66], 'desk music');
LABEL('drawing', 'my drawing', [56, -60], 'home shelf photo'); LABEL('bearhead', 'who is this', [-52, -62], 'shelf photo'); LABEL('bird', 'poke it', [50, -50], 'shelf'); LABEL('camera', 'say cheese', [64, -44], 'shelf'); LABEL('lucky', 'good luck', [58, 50], 'shelf'); LABEL('jay', 'this one is blue', [-60, 46], 'shelf'); LABEL('star', 'fairy lights', [68, 30], 'home desk');
LABEL('mwwin', 'heat something up', [-70, -84], 'corner'); LABEL('gs2', 'strum it', [84, -40], 'corner', [2.98, 2.44, .62]); LABEL('mag3', 'magnets', [-88, -20], 'corner'); LABEL('fdoor', 'open it', [-96, 44], 'corner', [2.78, 3.49, .36]); LABEL('goose', 'desk lamp', [-70, -40], 'desk music', [.42, 3.44, 1.03]); LABEL('fanhead', 'fan', [60, -40], 'lamp beds'); LABEL('shade1', 'my blind. drag it'); LABEL('shade2', 'Leo’s blind. drag it'); LABEL('leo', 'Leo, my roommate'); LABEL('leos', 'Leo, asleep'); LABEL('leob', 'Leo, asleep'); LABEL('bage', 'Leo’s sleeping bag'); LABEL('lphones', 'Leo’s headphones'); LABEL('stetho', 'the stethoscope'); LABEL('phone', 'text me'); LABEL('sash', 'let some air in'); LABEL('card', 'my card'); LABEL('lmon', 'Leo’s computer'); LABEL('llap', 'Leo’s laptop'); LABEL('fdoorT', 'freezer'); LABEL('dart', 'for Leo'); LABEL('snowman', 'hello?'); LABEL('flask', 'Leo’s water'); LABEL('budsc', 'earbuds'); LABEL('cass', 'drag it out, or pick another');
const nv = new T.Vector3();
const tip = ink.add('tip', '', [0, 0], () => nv); tip.tip = true;
const start = ink.add('start', 'start here', [22, -84], () => LAPC); start.at_ = 'home'; start.arrow = 1; const LAPC = SC.clone().add(new T.Vector3(-.02, .085, -.02));
function want(l) {
  if (l.tip) { const t = S.mode === 'intro' || S.mode === 'tour' || S.mode === 'drive' || S.mode === 'fly' || S.flood > 0 || FONE?.on || FILM?.on || down && moved > 6 ? '' : hov ? (/^k\d/.test(hov) ? '' : NAME[hov] || NAME[pair[hov]] || ACT[hov]?.[0] || '') : zoneHov ? ZONES[zoneHov].name : ''; if (!t) return 0; if (l.text !== t) { l.text = t; l.P = null; } l.sx = S.cx; l.sy = S.cy; l.touch = S.touch; return 3; }
  if (l.say) { l.say -= 1 / 60; return l.say < 0 ? 0 : 3; } if (l === start) return S.at === 'home' && S.mode === 'stop' && S.k >= 1 && S.since > .4 && !S.begun ? 1 : 0; return 0;
}
// ------------------------------------------------------------------ the parts of the room: click one and the camera goes there
const ZONES = { desk: { name: 'my desk', b: [0, 2.62, .60, 1.23, 3.00, 1.16] }, shelf: { name: 'window shelf', b: [-.2, 1.24, .40, .16, 2.62, 1.24] }, lamp: { name: 'lamp shelves', b: [1.20, 2.79, 0, 1.53, 3.10, 1.72] }, mate: { name: 'Leo’s desk', b: [0, 3.24, .60, 1.95, 3.86, 1.16] }, beds: { name: 'Leo’s bed', b: [0, 4.66, .74, 2.24, 5.68, 1.7] }, bag: { name: 'under Leo’s bed', b: [.05, 4.55, 0, 2.2, 5.68, .74] }, mybed: { name: 'my bed', b: [0, .49, 0, 2.24, 1.49, 1.42] }, closet: { name: 'closet', b: [2.34, 5.03, 0, 3.3, 5.68, 2.4] }, corner: { name: 'fridge and guitar', b: [2.70, 2.2, 0, 3.3, 3.75, 1.65] }, keys: { name: 'keyboard', b: [.05, 1.36, 0, .62, 2.05, .46] }, drawer: { name: 'my tapes', b: [0, 2.5, 0, .48, 3.1, .60] } };
for (const n in ZONES) { const [x0, y0, z0, x1, y1, z1] = ZONES[n].b; ZONES[n].box = new T.Box3(new T.Vector3(x0, z0, -y1), new T.Vector3(x1, z1, -y0)); }
let zoneHov = null; const zp = new T.Vector3(); function zoneAt(x, y) { if (S.mode !== 'stop' && S.mode !== 'walk') return null; ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); let best = null, bd = 1e9; for (const n in ZONES) { const h = ray.ray.intersectBox(ZONES[n].box, zp); const bx = ZONES[n].box; if (!h || cam.position.x > bx.min.x && cam.position.x < bx.max.x && cam.position.z > bx.min.z && cam.position.z < bx.max.z) continue; const d = h.distanceTo(cam.position); if (d < bd) { bd = d; best = n; } } return best && STOPS[best] && !(S.mode === 'stop' && (S.at === best || NEAR[S.at] === best)) ? best : null; }
const NEAR = { drawing: 'shelf', load: 'desk', freezer: 'corner', win2: 'mate', leopc: 'mate', sleep: 'beds', music: 'desk', drawer: 'desk', photo: 'shelf', sketch: 'shelf', window: 'shelf', fridge: 'corner', laptop: 'desk' };

// ------------------------------------------------------------------ the laptop, as real page elements laid over the screen
const os = $('#os');
export function openOS(app) { find('laptop'); go('laptop'); snd.start(); snd.click(2200); if (app) setTimeout(() => S.at === 'laptop' && OS.openApp(app), calm ? 0 : Math.max(350, S.dur * 800)); }
const pv = new T.Vector3(); function placeOS() { const p = []; for (const c of [cs[3], cs[2], cs[1], cs[0]]) { pv.copy(c).project(cam); p.push((pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight); } os.style.transform = homog(960, 612, p); }
addEventListener('room', e => { const [k, v] = e.detail; if (k === 'click' || k === 'open') snd.click(2200); else if (k === 'read') snd.paper(); else if (k === 'drive') TOY.drive(); else if (k === 'sketch') TOY.sketch(); else if (k === 'keys') go('keys'); else if (k === 'penalty') { if (LEO.at === 'desk') { go('mate'); hint('he’s on it right now. he sleeps at nine', 5); } else leoPC(); } else if (k === 'phone') { go('desk'); setTimeout(() => FONE.open(), calm ? 0 : 900); } else if (k === 'tv') { snd.click(2200); VID.play(v); } else if (k === 'tvstop') VID.stop(); else if (k === 'tvphone') { if (v && S.was === undefined) { S.was = snd.on; snd.mute(false); } else if (!v && S.was !== undefined) { snd.mute(S.was); S.was = undefined; } } else if (k === 'flood') { OS.closeApps(); TOY.flood(); } });

// ------------------------------------------------------------------ pointer
const ray = new T.Raycaster(), ndc = new T.Vector2(); let hov = null, down = null, moved = 0, pickT = 0, pickL = false, still = 1; const BLD = /^(shade|pull)([12])$/;
function hit(x, y, list) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); return ray.intersectObjects(list, false); }
const hb = []; function behind(d) { ray.far = d - .015; let r = false; for (const o of STAT) { hb.length = 0; o.raycast(ray, hb); if (hb.length) { r = true; break; } } ray.far = Infinity; return r; }   // is something that cannot be clicked standing in front?
function pick(x, y) { for (const i of hit(x, y, hits)) { let o = i.object, v = true; while (o && !o.userData.n) { v &&= o.visible; o = o.parent; } const n = o?.userData.n; if (!v || o && !o.visible || BLD.test(n) && i.point.y > 2.26) continue; if (n && ACT[n]) return i.distance > .5 && behind(i.distance) ? null : n; } return null; }
function point() {   // what is under the cursor. at most twenty times a second, however fast the mouse is
  const t = performance.now(); if (!pickL || t - pickT < 45 && !window.__still) return; pickT = t; pickL = false; if (S.cx < 0 || down) return; const n = pick(S.cx, S.cy), play = n === 'lmon' && S.at === 'leopc' && S.mode === 'stop'; hover(play ? null : n); zoneHov = hov || play ? null : zoneAt(S.cx, S.cy); if (zoneHov || play) canvas.style.cursor = 'pointer';
}
const pair = { otter: 'otterhead', otterhead: 'otter', dog: 'doghead', doghead: 'dog', bear: 'bearhead', bearhead: 'bear', robot: 'robothead', robothead: 'robot', fan: 'fanhead', fanhead: 'fan', leo: 'lphones', lphones: 'leo', chain: 'shade', shade: 'chain', mwknob: 'mwwin', mwglow: 'mwwin', mwdisp: 'mwwin', clock: 'speaker', brew: 'coffee', knobL: 'sketch', knobR: 'sketch', fairy: 'star', gs0: 'gs2', gs1: 'gs2', gs3: 'gs2', gs4: 'gs2', gs5: 'gs2', mag1: 'mag3', mag2: 'mag3', mag5: 'mag3', pull1: 'shade1', shade1: 'pull1', pull2: 'shade2', shade2: 'pull2' };
function hover(n) { if (n === hov) return; for (const k of [hov, pair[hov]]) if (k) each(k, o => o.material.userData?.hi && (o.material.userData.hi.value = 0)); hov = n; for (const k of [n, pair[n]]) if (k && k !== DECK?.out && !/^(k\d|gs|mag)/.test(k)) each(k, o => o.material.userData?.hi && (o.material.userData.hi.value = 1)); canvas.style.cursor = n ? 'pointer' : S.at === 'sketch' && S.mode === 'stop' ? 'crosshair' : 'grab'; }
// two fingers on the room bring it closer. the page itself never grows, there would be no way back
const pts = new Map(); let pin = null;
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => { if (!document.body.classList.contains('text')) e.preventDefault(); }, { passive: false });
canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size < 2) { pin = null; return; } e.stopImmediatePropagation(); if (down?.toy || S.mode === 'intro' || S.mode === 'tour') return; if (down?.blind) down.blind.held = 0; if (DECK.carry) DECK.drop(true); down = null; const [a, b] = [...pts.values()]; pin = { d: Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])), z: S.zt }; hover(null); });
canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (!pin) return; e.stopImmediatePropagation(); if (pts.size > 1) { const [a, b] = [...pts.values()]; S.zt = clamp(pin.z * pin.d / Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])), .42, 1.18); } });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (!pts.delete(e.pointerId)) return; if (pin) { e.stopImmediatePropagation(); if (!pts.size) pin = null; } });
canvas.addEventListener('pointerdown', e => { if (idx.classList.contains('on')) return openIndex(false); if (S.mode === 'intro' || S.mode === 'tour') return; S.cx = e.clientX; S.cy = e.clientY; down = { x: e.clientX, y: e.clientY, id: e.pointerId, x1: e.clientX, y1: e.clientY, t1: performance.now() }; moved = 0; canvas.setPointerCapture(e.pointerId); snd.start(); S.touch = e.pointerType !== 'mouse'; ui(); if (FONE.on) { FONE.close(); down.dead = 1; return; } if (FILM.on) { down.film = 1; return; } if (S.mode === 'fly') { down.toy = FLY; FLY.down(e); return; } if (TOY.down(e)) { down.toy = TOY; return; } if (GOAL.press(e)) { down.toy = GOAL; return; } const n = pick(e.clientX, e.clientY), b = n && BLD.exec(n); if (b) { down.blind = BL[+b[2] - 1]; down.d0 = down.blind.d; down.y0 = e.clientY; const g = groups['shade' + b[2]]; down.pm = innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(.4, cam.position.distanceTo(nv.set(-.1, 1.6, g.userData.p.z)))); } else if (DECK.can(n)) down.deck = n; });
canvas.addEventListener('pointermove', e => {
  S.mx = e.clientX / innerWidth * 2 - 1; S.my = e.clientY / innerHeight * 2 - 1; S.cx = e.clientX; S.cy = e.clientY;
  if (down && e.pointerId === down.id) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY; if (down.toy) { down.toy.move(e); return; } if (moved > 6 && down.blind) { const b = down.blind; if (!b.held) { b.held = 1; hover(null); snd.roll(true); find('blinds'); } b.goal = clamp(down.d0 + (e.clientY - down.y0) / down.pm / b.L, .045, b.max); canvas.style.cursor = 'grabbing'; return; } if (moved > 6 && down.deck) { if (!DECK.carry) { hover(null); DECK.grab(down.deck); } canvas.style.cursor = 'grabbing'; return; } if (moved > 6) { S.vy = -dx * .0030; S.vp = -dy * .0022; if (S.mode === 'walk') TOY.look(-dx * .0036, dy * .0028); else { S.yaw += S.vy; S.pit += S.vp; } hover(null); canvas.style.cursor = 'grabbing'; } } else if (e.pointerType === 'mouse' && S.mode !== 'intro' && S.mode !== 'tour' && !FILM.on && !FONE.on) { if (GOAL.hover(e)) { hover(null); zoneHov = null; canvas.style.cursor = 'none'; return; } pickL = true; }
});
const up = e => { if (!down) return; const m = moved > 6 && performance.now() - down.t1 < 450 && Math.hypot(e.clientX - down.x1, e.clientY - down.y1) < 13 ? 6 : moved, toy = down.toy, bd = down.blind, dead = down.dead, fi = down.film; down = null; canvas.style.cursor = 'grab'; if (dead) return; if (fi) { if (m <= 6) FILM.shoot(); return; } if (toy) { toy.up(e); return; } if (bd?.held) { bd.held = 0; return; } if (DECK.carry) { DECK.drop(); return; } if (m <= 6) { const n = pick(e.clientX, e.clientY); S.begun = true; if (!n) { const z = zoneAt(e.clientX, e.clientY); if (z) { snd.click(1500); if (e.pointerType !== 'mouse') { S.cx = e.clientX; S.cy = e.clientY; zoneHov = z; setTimeout(() => { zoneHov = null; }, 900); } else zoneHov = null; go(z); } } if (n) { hint(''); ACT[n][1](); if (e.pointerType !== 'mouse') { hover(n); setTimeout(() => hover(null), 900); } } } }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { if (down?.blind) down.blind.held = 0; down?.toy?.up(e); if (DECK.carry) DECK.drop(true); down = null; }); canvas.addEventListener('pointerleave', () => { pickL = false; hover(null); zoneHov = null; S.cx = S.cy = -999; });
canvas.addEventListener('wheel', e => { e.preventDefault(); S.zt = clamp(S.zt * Math.exp(e.deltaY * .0009), .55, 1.18); }, { passive: false });
const idx = $('#index'), openIndex = on => { if (on) { FILM?.close(); FONE?.close(); } idx.classList.toggle('on', on); document.body.classList.toggle('ix', on); idx.inert = !on; if (on) idx.querySelector('.x').focus({ preventScroll: true }); };
$('#more').onclick = () => { snd.start(); openIndex(!idx.classList.contains('on')); }; idx.querySelector('.x').onclick = () => openIndex(false);
idx.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.app) { openIndex(false); if (!S.lamp) lamp(true, true); openOS(d.app); } else if (d.go) { openIndex(false); go(d.go); } else if (d.act) { if (d.act === 'lamp') return lamp(); openIndex(false); const wait = f => setTimeout(f, calm ? 0 : Math.max(200, S.dur * 750)); ({ sky() { DAY.next(); go('window'); }, car() { TOY.drive(); }, plane() { go('shelf'); wait(() => S.at === 'shelf' && FLY.open()); }, goal() { if (LEO.at === 'desk') { go('mate'); hint('he’s on it right now. he sleeps at nine', 5); } else leoPC(); }, film() { if (S.mode !== 'stop') go('home'); FILM.open(); }, air() { air(); }, phone() { go('desk'); wait(() => S.at === 'desk' && FONE.open()); } })[d.act]?.(); } });
$('#totext').onclick = () => { openIndex(false); plain(true); }; $('#name').onclick = () => { OS.closeSheet(); go('home'); }; $('#back').onclick = () => { if (FONE.on) return FONE.close(); if (FILM.on) return FILM.close(); go('home'); };
$('#walk').onclick = () => { snd.start(); S.mode === 'walk' ? go('home') : (FLY.leave(), TOY.walk()); };
$('#mute').onclick = e => { snd.start(); snd.mute(!snd.on); e.currentTarget.setAttribute('aria-pressed', snd.on); };
const oneBack = () => { if (FONE.on) FONE.close(); else if (FILM.on) FILM.close(); else if (OS.closeSheet()); else if (idx.classList.contains('on')) openIndex(false); else if (S.mode === 'stop' && S.at === 'laptop' && OS.anyOpen()) OS.closeApps(); else if (S.entered && S.mode !== 'tour' && (S.at !== 'home' || S.mode !== 'stop')) go('home'); else return false; return true; };
// ---- the address bar follows what is open (.../laptop/cv has a light page of its own, see pages.mjs), and the browser's back button takes one step back in here before it leaves
const ROOT = new URL('.', document.baseURI).pathname, WEB = location.protocol.startsWith('http') && !/claude/.test(location.hostname) && top === self, PAGE = /^(about|cv|projects|vlog|photos|likes|how|hi|writing(\/\w+)?)$/; let addr = null, guard = false;
function sync() {
  if (!WEB || !S.entered) return; const x = OS.address(), lap = S.mode === 'stop' && S.at === 'laptop', a = lap || OS.reading() ? 'laptop' + (PAGE.test(x) ? '/' + x : '') : '';
  try { if (!guard && (a || S.mode !== 'stop' || S.at !== 'home' || FONE.on || FILM.on || idx.classList.contains('on'))) { history.pushState(null, ''); guard = true; addr = null; } if (a !== addr) { addr = a; history.replaceState(null, '', ROOT + a + location.search); } } catch { guard = true; }
}
addEventListener('popstate', () => { if (!WEB || !S.entered || !guard) return; guard = false; addr = null; if (oneBack()) sync(); else history.back(); });
const KEY = 'awsedftgyhujkolp;', held = new Set(), DIR = { shift: 'shift', arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd', w: 'w', a: 'a', s: 's', d: 'd' };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.body.classList.contains('text')) return; const k = e.key.toLowerCase();
  if (e.key === 'Escape') { oneBack(); return; }
  if (S.mode === 'intro') { if (e.key === 'Enter' || e.key === ' ') enter(); return; } if (FONE.on || S.mode === 'tour' || idx.classList.contains('on') || $('#reader').classList.contains('on')) return;
  if (S.at === 'keys' && S.mode === 'stop' && k.length === 1) { const i = KEY.indexOf(k); if (i >= 0 && !e.repeat) { snd.start(); keyDown(i + 7); } return; }
  if (k === ' ' && S.mode === 'fly') { e.preventDefault(); if (!e.repeat) FLY.again(); return; }
  if (k === ' ' && FILM.on) { e.preventDefault(); if (!e.repeat) FILM.shoot(); return; } if (k === ' ' && S.at === 'leopc' && S.mode === 'stop') { e.preventDefault(); if (!e.repeat) GOAL.down(); return; }
  if (k === 'shift') { if (S.mode === 'drive' || S.mode === 'walk') held.add(k); return; }
  if (DIR[k]) { if (S.at === 'laptop' && S.mode === 'stop' && k.length === 1) return; e.preventDefault(); held.add(DIR[k]); if (S.mode === 'stop') TOY.walk(); } if (k === ' ' && S.mode === 'drive') { e.preventDefault(); snd.horn(); }
});
addEventListener('keyup', e => { if (e.key === ' ' && S.at === 'leopc') GOAL.up(); const k = DIR[e.key.toLowerCase()]; if (k) held.delete(k); }); addEventListener('blur', () => held.clear());
const drb = $('#pad .dr'), stk = $('#pad .st'), stick = { x: 0, y: 0, id: null };   // thumbs: a round stick to walk and steer, a button to drift
drb.addEventListener('pointerdown', e => { e.preventDefault(); held.add('shift'); drb.setPointerCapture(e.pointerId); }); for (const n of ['pointerup', 'pointercancel']) drb.addEventListener(n, () => held.delete('shift'));
const push = e => { const r = stk.getBoundingClientRect(), R = r.width * .36; let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stk.firstChild.style.transform = `translate(${(x * R).toFixed(1)}px,${(y * R).toFixed(1)}px)`; const z = Math.hypot(x, y) < .14; stick.x = z ? 0 : x; stick.y = z ? 0 : -y; const drive = S.mode === 'drive'; for (const [k, on] of [['w', stick.y > .22], ['s', stick.y < -.30], ['a', stick.x < -.26], ['d', stick.x > .26]]) drive && on ? held.add(k) : held.delete(k); };
const loose = () => { stick.id = null; stick.x = stick.y = 0; stk.firstChild.style.transform = ''; stk.classList.remove('on'); for (const k of 'wasd') held.delete(k); };
stk.addEventListener('pointerdown', e => { e.preventDefault(); snd.start(); stick.id = e.pointerId; stk.classList.add('on'); stk.setPointerCapture(e.pointerId); push(e); }); stk.addEventListener('pointermove', e => { if (e.pointerId === stick.id) push(e); }); for (const n of ['pointerup', 'pointercancel']) stk.addEventListener(n, loose);
addEventListener('resize', size); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!document.body.classList.contains('text')) (document.hidden ? document.addEventListener('visibilitychange', () => location.reload(), { once: true }) : location.reload()); });

// ------------------------------------------------------------------ the opening: out of the laptop, into the room
const D0 = () => { const v = I.frame(); return v.fy * SH / 2 / Math.tan(40 * Math.PI / 360); };
const path = new T.CatmullRomCurve3([SC, SC, B(.84, 2.12, 1.10), B(1.55, 1.82, 1.36), STOPS.home.p], false, 'centripetal');
function enter() {
  if (S.mode !== 'intro' || !document.body.classList.contains('ready')) return; S.mode = 'tour'; S.tour = 0; snd.start(); snd.pour?.(); $('#intro').remove(); fit(); const d = D0(); path.points = [SC.clone().addScaledVector(SN, d), SC.clone().addScaledVector(SN, d + .30), B(.90, 2.10, 1.16), B(1.22, 1.52, 1.42), STOPS.home.p.clone()]; path.updateArcLengths(); I.tank.sv = 1.1; I.tank.goal = .9; if (calm) S.tour = 1;
  step(.001); draw(); requestAnimationFrame(() => requestAnimationFrame(() => I.stop()));   // the room is on the screen before the water leaves it
}
function tour(dt) {
  S.tour = Math.min(1, S.tour + dt / 5.4); const u = S.tour, e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, sec = u * 5.4; path.getPointAt(clamp(e, 0, 1), cur.p); cur.t.lerpVectors(SC, STOPS.home.t, ease(clamp((u - .18) / .74, 0, 1))); cur.f = lerp(40, fovFor(STOPS.home), ease(clamp((u - .1) / .85, 0, 1)));
  grade.uniforms.raw.value = 1 - clamp(sec / 1.1, 0, 1); if (sec > .5) LAP.uniforms.dry.value = Math.min(1, LAP.uniforms.dry.value + dt * 2.5); if (sec > .9) I.tank.goal = -.25;
  if (sec > 2.35 && !S.lamp && DAY.alt < 1.5) { lamp(true); setTimeout(() => fairy(true), 420); } if (u >= 1) { S.mode = 'stop'; S.at = 'home'; S.k = 1; S.entered = true; S.since = .01; LAP.uniforms.wet.value = 0; document.body.classList.add('in');  scr.list(FIND, found); ui(); setTimeout(() => S.begun || hint(S.touch ? 'tap anything, drag to look around' : 'click anything, drag to look around, arrow keys to walk', 7), 3200); }
}
$('#come').addEventListener('click', enter); $('#sea').addEventListener('click', enter);

// ------------------------------------------------------------------ frame
let T0 = 0; { SPACE.load(await LOAD.unpack('geo/floor.bin')); for (const n of '12') groups['blcard' + n] && (groups['blcard' + n].visible = false); snd.box = groups.lcd.userData.p; }
DAY = new Day({ R, scene, U, VIEW, snow, rain, open: openness, quiet: LITE }); scr.at = () => DAY.now();
const TOY = toys({ air: () => AIR, along, stick, SPACE, DAY, R, B, S, cam, cur, scene, groups, group, hits, hit, anim, once, snd, held, clamp, lerp, ease, hint, find, bubble, ui, go, grade, U, scr, D, LMI, lit, keyDown, each, swing, kick, $, calm, I, pass: p => PIC.passes.push(p), Extra, late });
function copy(n) { const s = groups[n], g = new T.Group(); g.userData = { ...s.userData }; for (const o of s.children) { const m = makeMat({ m: o.userData.m, a: o.userData.a }), c = new T.Mesh(o.geometry, m); c.userData = { ...o.userData }; c.layers.mask = o.layers.mask; g.add(c); } g.visible = false; scene.add(g); return g; }
for (const n of ['mag1', 'mag2', 'mag3', 'mag4', 'mag5']) if (groups[n] && groups.fdoorT) { groups.fdoorT.updateMatrixWorld(true); groups.fdoorT.attach(groups[n]); }
DECK = deck({ S, cam, cur, groups, group, anim, snd, clamp, lerp, ease, hint, find, bubble, go, each, calm, scr, $, hop, copy, tex, kid: LOAD.kid }); Object.assign(ACT, DECK.acts);
const mates = { scene, U, B, S, DAY, BONE, groups, group, snd, cam, bubble, hint, find, calm, scr, once, HANG: { p: [.065, -.120, .576], r: [0, 1.5708, 0] } }; LEO = roomie(mates); LEO.me && (LEO.me.screen = leoScreens(scr));
snd.changed = () => scr.lcd(snd); snd.say = k => hint({ nomusic: 'the music can’t get in here. it plays on the real site', noradio: 'nothing on this frequency tonight. try the next one' }[k], 6);
GOAL = goal({ S, scr, snd, find, hint, LEO, groups, hit }); FONE = phone({ S, groups, cam, snd, find, ease, scr, B, calm }); FILM = film({ S, groups, snd, find, hint, U, DAY, canvas, hits, ui }); ACT.camera = ['take pictures', () => FILM.open()];
const PLACE = { lamp: 'the lamp', desk: 'my desk', mate: 'Leo’s desk', beds: 'Leo’s bed', bag: 'under Leo’s bed', mybed: 'my bed', closet: 'the closet', corner: 'the fridge corner', shelf: 'the window shelf' }; FLY = flyer({ air: () => AIR, S, U, DAY, LEO, snd, hint, find, held, cam, cur, scene, hits, STAT, groups, ease, ui, Extra, view: VIEW.uniforms, fan: () => fanOn, open: () => sashT > 0 && sashA > .5, zone: (x, y, z) => { for (const n in PLACE) { const b = ZONES[n].b; if (x > b[0] - .12 && x < b[3] + .12 && y > b[1] - .12 && y < b[4] + .12 && z < b[5] + .12) return PLACE[n]; } } }); ACT.dart = ['for Leo', () => FLY.open()]; if (innerWidth) FILM.place();
// ---- video in the room: my vlog, on the laptop if you started it there, quietly on the right-hand screen otherwise
const TVL = new TV(cs), rc = (() => { const c = []; each('screenR', o => { if (o.userData.m !== 'scrR') return; o.updateWorldMatrix(true, false); const a = o.geometry.attributes; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { let b = 0, bd = 9; for (let i = 0; i < a.uv.count; i++) { const d = Math.hypot(a.uv.getX(i) - s, a.uv.getY(i) - t); if (d < bd) { bd = d; b = i; } } c.push(new T.Vector3().fromBufferAttribute(a.position, b).applyMatrix4(o.matrixWorld)); } }); return c; })(), TVR = rc.length === 4 ? new TV(rc) : null; let calmT = 0;
const VID = {
  play(id) { if (!CAN) return false; snd.playing && snd.play(false); scr.lcd(snd); TVR?.stop(); TVL.play(id, { w: 960, h: 540, rect: OS.hole() || [0, 0, 1, 1] }); return true; }, stop() { TVL.stop(); },
  step(dt) {
    if (TVL.on) { const h = S.at === 'laptop' && S.mode === 'stop' ? OS.hole() : null; if (h || S.at !== 'laptop') { const r = h || [0, 0, 1, 1]; if (!VID.r || VID.r.some((v, i) => Math.abs(v - r[i]) > 1e-4)) { VID.r = r; h && S.k >= 1 && !VID.far ? (TVL.rect = [...r], TVL.goal = null) : TVL.to(r); } } const far = !(S.at === 'laptop'); if (far !== VID.far) { VID.far = far; TVL.say('setVolume', far ? 45 : 100); } }
    OS.cut(TVL.on && S.at === 'laptop' && os.classList.contains('on') ? OS.hole() : null); TVL.step(dt, cam, innerWidth, innerHeight); const u = LAP.uniforms.tv.value; TVL.on && TVL.vis ? u.set(TVL.rect[0], 1 - TVL.rect[1] - TVL.rect[3], TVL.rect[2], TVL.rect[3]) : u.set(0, 0, 0, 0);
    if (!TVR || !CAN) return; const sit = S.entered && S.mode === 'stop' && (S.at === 'desk' || S.at === 'home') && S.k >= 1 && !TVL.on && !LITE && !calm; calmT = sit ? calmT + dt : 0; const turn = (T0 * .0111 | 0) % 2 === 1 || S.at === 'desk'; if (!TVR.on && calmT > 9 && turn && PIC.scale > .6 && !navigator.connection?.saveData) TVR.play(OS.VLOG[0].id, { w: 800, h: 500, mute: true, start: 24 }); if (TVR.on) { if (TVL.on || LITE) TVR.stop(); else { TVR.step(dt, cam, innerWidth, innerHeight); TVR.age = (TVR.age || 0) + dt; scr.holeR(TVR.vis && TVR.age > 2.6); if (!TVR.vis) { TVR.gone = (TVR.gone || 0) + dt; if (TVR.gone > 25) TVR.stop(); } else TVR.gone = 0; } } if (!TVR.on) { TVR.age = 0; scr.holeR(false); }
  },
};
addEventListener('pointermove', e => { const on = S.at === 'laptop' && TVL.on && TVL.has(e.clientX, e.clientY) && OS.hole(); canvas.style.pointerEvents = on ? 'none' : ''; }, { passive: true });
const sunDay = () => { let r = .3, s = .7; const d = new Date(DAY.t), f = new Date(d.toLocaleString('en-US', { timeZone: 'America/New_York' })), m0 = DAY.t - (f.getHours() * 60 + f.getMinutes()) * 6e4; let was = null; for (let m = 0; m < 1440; m += 5) { const up = sunAt(new Date(m0 + m * 6e4))[0] > -.8; if (was === false && up) r = m / 1440; if (was === true && !up) s = m / 1440; was = up; } return [r, s]; }; scr.sun = sunDay();
let lampAuto = 0; function dusk() {   // the lamp comes on by itself when it gets dark, and goes off in the morning
  const dark = DAY.alt < .6 ? 1 : DAY.alt > 3 ? -1 : 0; if (!dark || dark === lampAuto) return; const first = !lampAuto; lampAuto = dark; if (first || !S.entered) return; if (dark > 0 && !S.lamp) { lamp(true); if (!fairyOn) setTimeout(() => fairy(true), 500); } else if (dark < 0 && S.lamp) lamp(false);
}
export function step(dt) {
  T0 += dt; U.t.value = T0; grade.uniforms.t.value = T0 % 97; S.since += dt; if (hintT > 0 && (hintT -= dt) <= 0) hint('');
  const mv = S.mode === 'stop' ? S.k < 1 : S.mode === 'drive' || S.mode === 'fly' || S.mode === 'walk' && held.size > 0; if (mv) { still = 0; if (hov || zoneHov) { hover(null); zoneHov = null; } } else if (still < .18 && (still += dt) >= .18 && !S.touch && !FONE?.on && !FILM?.on) pickL = true; if (pickL && !mv) point();   // on the move nothing is pointed at. once you stand still it looks again
  for (const j of [...jobs]) { j.t = Math.min(1, j.t + dt / j.d); j.f(j.t); if (j.t >= 1) { jobs.delete(j); j.end?.(); } }
  for (const n in swing) { const s = swing[n], g = groups[n]; s.v += (-s.a * (n[0] === 'm' ? 420 : 62) - s.v * (n[0] === 'm' ? 7 : 1.5)) * dt; s.a += s.v * dt; if (n === 'chain') { g.rotation.x = s.a * .5; g.rotation.z = s.a * .4; } else if (n === 'lucky') { g.rotation.x = s.a * .55; g.rotation.z = Math.max(0, s.a * .25); } else g.rotation.x = s.a * .55; if (Math.abs(s.a) + Math.abs(s.v) < .0008) { delete swing[n]; g.rotation.set(0, 0, 0); } }
  if (dOpen || dA > .001) { dT += dt; if (dOpen && !(S.at === 'fridge' && S.mode === 'stop') && S.mode !== 'walk') door(false); dA = lerp(dA, dOpen ? 1 : 0, 1 - Math.exp(-dt * (dOpen ? 3.2 : 6))); if (groups.fdoor) groups.fdoor.rotation.y = dA * 1.95; cold.intensity = clamp(dA * 5 - .25, 0, 1) * (S.lamp ? .12 : .06); each('fdoor', () => 0); rim.color.setRGB(.80, .70, .52).multiplyScalar(S.lamp ? .085 : .012); for (const m of bulbs) m.color.setRGB(1, .80, .50).multiplyScalar(clamp(dA * 5 - .25, 0, 1) * 4 + .04); }
  if (tOpen || tA > .001) { if (tOpen && !(S.at === 'freezer' && S.mode === 'stop') && S.mode !== 'walk') door2(false); tA = lerp(tA, tOpen ? 1 : 0, 1 - Math.exp(-dt * (tOpen ? 3.2 : 6))); if (groups.fdoorT) groups.fdoorT.rotation.y = tA * 1.95; cold2.intensity = clamp(tA * 3 - .3, 0, 1) * (S.lamp ? .11 : .02); }
  fanV = lerp(fanV, fanOn ? 1 : 0, 1 - Math.exp(-dt * 1.4)); if (groups.fanhead) groups.fanhead.rotation.y = Math.sin(T0 * .7) * .55 * fanV;
  if ((S.sy_ = (S.sy_ || 0) - dt) < 0) { S.sy_ = .3; sync(); }
  DAY.step(dt); S.skyV = DAY.sky; dusk(); { const q = DAY.q; if (envk === 2 || (!S.lamp && q > .16)) { if (Math.abs(q - (S.eq || 0)) > .004 * (1 + q * 4) || S.lamp !== (envk === 1)) { S.eq = q; setEnv(); } } const mk = .085 * U.on.value.x + .30 * Math.min(q, 1.4) + .003; for (const m of marks) m.color.setScalar(mk); for (const m of teas) m.emissive.setRGB(.30 * mk, .040 * mk, .0045 * mk); }
  blindStep(dt); airStep(dt);
  if (LAP.uniforms.wet.value > 0) { if (S.mode !== 'intro' || window.__still) I.tank.step(dt); I.tank.put(LAP.uniforms); S.glow = lerp(S.glow, S.mode === 'tour' ? 2.6 - 1.6 * clamp(S.tour * 1.5 - .4, 0, 1) : 1, 1 - Math.exp(-dt * 6)); } else S.glow = lerp(S.glow, 1, 1 - Math.exp(-dt * 3)); U.on.value.y = S.glow * 1.4 * (1 - .8 * (S.skyV?.[1] || 0));
  const s = STOPS[S.at];
  if (S.mode === 'intro') { cur.p.copy(SC).addScaledVector(SN, D0()); cur.t.copy(SC); cur.f = 40; } else if (S.mode === 'tour') tour(dt); else if (S.mode === 'stop') {
    if (!down) { S.yaw += S.vy; S.pit += S.vp; const k = Math.exp(-dt * 5); S.vy *= k; S.vp *= k; }
    const soft = (v, [a, b]) => v < a ? lerp(v, a, 1 - Math.exp(-dt * 9)) : v > b ? lerp(v, b, 1 - Math.exp(-dt * 9)) : v; S.yaw = soft(clamp(S.yaw, s.yaw[0] - .12, s.yaw[1] + .12), s.yaw); S.pit = soft(clamp(S.pit, s.pit[0] - .06, s.pit[1] + .06), s.pit); S.zoom = lerp(S.zoom, S.zt, 1 - Math.exp(-dt * 7));
    const dr = calm || down ? 0 : 1; S.sx = lerp(S.sx, S.mx * dr, 1 - Math.exp(-dt * 2.2)); S.sy = lerp(S.sy, S.my * dr, 1 - Math.exp(-dt * 2.2)); const am = S.at === 'laptop' ? .006 : S.at === 'sketch' ? .004 : .030;
    pose(s, S.yaw + S.sx * am + (calm ? 0 : Math.sin(T0 * .16) * am * .35), S.pit - S.sy * am * .5, S.zoom, A1);
    if (S.k < 1) { S.k = Math.min(1, S.k + dt / S.dur); const e = ease(S.k); if (S.way) along(S.way, S.wl, e, cur.p).addScaledVector(nv.copy(A1.p).sub(s.p), e); else { cur.p.lerpVectors(A0.p, A1.p, e); cur.p.y += Math.sin(e * Math.PI) * .05 * A0.p.distanceTo(A1.p); } cur.t.lerpVectors(A0.t, A1.t, e); cur.f = lerp(A0.f, A1.f, e); S.held = 1; }
    else { if (!AIR || S.at === 'laptop' || !S.held) cur.p.copy(A1.p); else if (AIR.slide(cur.p, A1.p, s.room ??= Math.min(.10, AIR.of(s.p) * .85))) { S.y0 = S.yaw; S.p0 = S.pit; S.z0 = S.zoom; } else { const k = 1 - Math.exp(-dt * 10); S.yaw = lerp(S.yaw, S.y0 ?? 0, k); S.pit = lerp(S.pit, S.p0 ?? 0, k); S.zoom = lerp(S.zoom, S.z0 ?? 1, k); if (S.zt < S.zoom) S.zt = S.zoom; } S.held = 1; cur.t.copy(A1.t); cur.f = A1.f; }
  } else if (S.mode === 'fly') FLY.camera(dt); else if (S.mode === 'walk' || S.mode === 'drive') TOY.camera(dt);
  TOY.step(dt, T0); FLY.step(dt);   cam.position.copy(cur.p); cam.up.set(0, 1, 0); cam.lookAt(cur.t); if (cam.fov !== cur.f) { cam.fov = cur.f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); DECK.step(dt, T0);
  // the view outside keeps its place in the window as you walk around
  const cx = Math.max(cam.position.x, 1.05), by = -cam.position.z; view.position.z = -(by + (1.72 - by) * (20 + cx) / cx + 17 * .08); view.position.y = cam.position.y + .1; view2.position.z = -(by + (4.30 - by) * (20 + cx) / cx + 17 * .02); view2.position.y = view.position.y;
  const lap = S.at === 'laptop' && S.mode === 'stop' && S.k > .84; os.classList.toggle('on', lap); if (S.at === 'laptop') placeOS();
  const w1 = S.lamp ? 1 : 0, em = S.mode === 'stop' ? s.ex || 1 : S.mode === 'tour' ? 1 : S.mode === 'fly' ? FLY.ex() : TOY.ex(); S.ex = lerp(S.ex, 1 / (1 / (S.lamp ? EXP.on * em : EXP.off) + .43 * DAY.q / (s?.dx && S.mode === 'stop' ? s.dx : lerp(1, em, .55))), 1 - Math.exp(-dt * (S.lamp ? (S.k < 1 ? 3 : 6) : 1.3))); grade.uniforms.toneMappingExposure.value = S.ex; grade.uniforms.bl.value = .17 * (1 - .55 * Math.min(1, DAY.q)); grade.uniforms.wb.value = lerp(grade.uniforms.wb.value, (S.mode === 'stop' ? s.wb || 0 : .4) * w1 * (1 - .75 * Math.min(1, DAY.q * 1.6)), 1 - Math.exp(-dt * 3)); VIEW.uniforms.e.value = 1.9 / S.ex + .22;
  const sk = 1.25 / S.ex + .42; for (const m of scr.all) if (m.color.b >= 0) m.color.setScalar(m.userData.k * sk); { const at = S.at === 'leopc' && S.mode === 'stop'; S.near = lerp(S.near || 0, at ? 1 : 0, 1 - Math.exp(-dt * 3)); scr.s.scrM.m.color.multiplyScalar(1 - .42 * S.near); } LAP.uniforms.k.value = lerp(sk * .74, 1, grade.uniforms.raw.value);
  scr.seenR = S.mode === 'stop' ? /^(home|desk|laptop|music|load|lamp)$/.test(S.at) : cam.position.distanceTo(SC) < 2.2; scr.right(dt); LEO.step(dt, T0); LEO.me?.screen?.step(dt, LEO.at === 'desk' ? LEO.act : LEO.at === 'bed' ? 'sleep' : 'away', /^(mate|leopc|sleep|bag)$/.test(S.at) || S.mode === 'walk' && cam.position.distanceTo(nv.set(.84, 1.1, -3.7)) < 2.4); if (S.at === 'leopc' && S.mode === 'stop' && LEO.at === 'desk') { go('mate'); hint('he’s back. up, up, up', 5); } GOAL.step(dt, T0); FONE.step(dt); FILM.step(dt); snd.hear(cam); VID.step(dt);
  scr.leo = { bed: LEO.bag ? 'Leo is asleep. on the floor' : 'Leo is asleep', desk: 'Leo is at his desk', class: 'Leo is in class', food: 'Leo is out eating' }[LEO.at] || ''; scr.tick(T0, snd); if (S.entered) ink.draw(dt, cam, nv, want);
}
export function draw() { R.info.reset(); Extra.sync(); PIC.begin(); if (S.mode !== 'intro') mirror(); cull(cam.position, cam.projectionMatrix.elements[5] * PIC.main.height / 2, 1.5); PIC.draw(scene, cam); PIC.end(); if (FILM?.want) FILM.grab(); }
let last = 0, hist = [], upAt = 0, bad = 0;   // slow computers get a softer picture instead of a slow one. what counts is whether frames arrive in time
function adapt(raw, t) {
  if (DAY.go || S.k < 1 && S.mode === 'stop') { hist = []; return; }   // moving between places or hours says little about how fast this computer is
  hist.push(raw); if (hist.length < 40) return; const h = hist.sort((a, b) => a - b), med = h[20], avg = h.reduce((a, b) => a + b, 0) / 40, g = PIC.gpu < 200 ? PIC.gpu : 0; hist = []; let s = PIC.scale;
  if (med > .0195 || avg > .0215) { if (g && g < 9.5 && s < .8) return; s *= g ? clamp(11 / g, .70, .92) : .87; if (t < bad) upAt = t + 30000; bad = t + 6000; } else if (s < 1 && t > upAt && (!g || g < 10.5)) { s *= g && g < 6.5 ? 1.16 : 1.07; upAt = t + 1800; bad = t + 6000; } else return;
  s = clamp(s, .44, 1); if (Math.abs(s - PIC.scale) < .02) return; PIC.scale = s; PIC.gpu = 0; PIC.fit(); snow.uniforms.px.value = rain.uniforms.px.value = PIC.main.height * 1.1;
}
const reader = $('#reader'); function loop(t) { requestAnimationFrame(loop); if (document.hidden || document.body.classList.contains('text') || LITE && reader.classList.contains('on')) { last = t; return; } const raw = (t - last) / 1000 || .016, dt = Math.min(S.mode === 'tour' ? .16 : .06, raw); last = t; try { step(dt); } catch (e) { if (!loop.told) { loop.told = 1; console.error(e); } TOY.leave(); if (S.mode !== 'stop' && S.entered) go('home'); } if (S.mode === 'intro') return; draw(); if (S.mode !== 'tour') adapt(raw, t); }

weather().then(w => { if (!w) return; snow.uniforms.a.value = w.a.snow; rain.uniforms.a.value = w.a.rain; scr.wx = w; scr.redo(); DAY.weather(w.a); $('#wx').textContent = `${w.a.f}°F ${w.a.word}`; S.wx = w; });
ink.font(await LOAD.json('font/derin-hand.json')); if (S.touch) $('#come span').textContent = 'tap to come in anyway'; DAY.light(); DAY.level(); DAY.step(0); setEnv(); size(); { const x = R.getContext().getExtension('WEBGL_debug_renderer_info'), n = x ? R.getContext().getParameter(x.UNMASKED_RENDERER_WEBGL) : '', strong = /NVIDIA|GeForce|RTX|Radeon (RX|Pro)|Apple M\d/.test(n); PIC.scale = Math.min(1, Math.sqrt((strong ? 2.9e6 : TINY ? .6e6 : LITE ? 1.15e6 : 1.55e6) / (PIC.W * PIC.H))); PIC.fit(); } lamp(false, true); each('fairy', o => o.material.color.setScalar(.03)); scr.list([], found); group('brew').scale.y = .35; document.body.dataset.at = 'intro'; ui();
mark('toys ready');
await LOAD.ready(); I.progress(.93);
mark('pictures in');
// ---- everything is shown to the graphics chip once before it is needed, a few things at a time, so nothing stutters later. first what you see when you come in
const eye = new T.PerspectiveCamera(170, 1, .01, 90), spotRT = new T.WebGLRenderTarget(32, 32, { type: T.HalfFloatType, samples: 4, depthBuffer: true }); eye.layers.set(5); eye.position.set(1.6, 1.2, -2.8);
async function warm(L, n, tell) {
  const some = L.map(c => c.o || c); try { await Promise.race([R.compileAsync({ traverse: f => some.forEach(f), traverseVisible() { } }, cam, scene), LOAD.wait(9000)]); } catch (e) { console.warn(e.message); } tell?.(.6); if (tell) mark('programs');
  for (let i = 0; i < some.length; i += n) {
    const b = some.slice(i, i + n), was = []; for (const o of b) { o.layers.enable(5); was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; for (let p = o.parent; p; p = p.parent) if (!p.visible) { was.push([p, false, p.frustumCulled]); p.visible = true; } }
    const bg = scene.background, to = R.getRenderTarget(); scene.background = null; R.setRenderTarget(spotRT); R.render(scene, eye); R.setRenderTarget(to); scene.background = bg; for (const [o, v, f] of was.reverse()) { o.visible = v; o.frustumCulled = f; } for (const o of b) o.layers.disable(5); for (const c of L.slice(i, i + n)) if (c.o) c.x = 0; tell?.(.6 + .4 * Math.min(1, (i + n) / some.length)); await (S.mode === 'intro' ? rest() : LOAD.wait(S.mode === 'tour' ? 60 : 24));
  }
}
wtex.needsUpdate = true; addEventListener('resize', () => { if (S.mode === 'intro') wtex.needsUpdate = true; }); step(.016);
{ const known = new Set(CUL.map(c => c.o)), rest = []; scene.traverse(o => { if ((o.isMesh || o.isPoints) && !known.has(o) && o.visible && o.material.visible !== false) rest.push(o); }); await warm([...CUL.filter(c => !c.x), ...rest], 24, k => I.progress(.93 + .06 * k)); }
mark('compiled');
step(.016); draw(); await rest(); draw(); I.progress(1);
async function after() {   // the visitor reads, or is already inside
  LOAD.unpack('geo/air.bin').then(b => { AIR = new Air(b, D.air); }).catch(e => console.warn('air', e.message)); const sharp = LOAD.background(), rest = CUL.filter(c => c.x && !c.late), more = async k => { try { const n = CUL.length; await bring(k); await LOAD.dressed(); const L = CUL.slice(n); for (const c of L) c.x = 1; setEnv(); await warm(L, k === 's' || k === 'z' || k === 'y' ? 99 : 3); if (LEO.me) LEO.me.k = 0; DAY.dirty = Math.max(DAY.dirty, 2); mark('pack ' + k); } catch (e) { console.warn(k, e.message); } };
  OS.icons(); LOAD.come(); document.fonts?.load('28px Hand'); await loadEnv(DAY.alt < 1 ? 1 : 2, 0, 1, 2); setEnv(); await more(LATER.shift()); await warm(rest, 6); mark('rest shown'); for (const k of LATER) await more(k);
  await sharp; DAY.dirty = Math.max(DAY.dirty, 2); mark('all here'); window.tidy?.(); if (LITE) setTimeout(() => boots(0), 15000);
}
let all; if (window.__still) { all = after(); await all; draw(); }
await I.full(); document.body.classList.add('ready'); mark('ready'); I.ready(); all ??= after().catch(e => console.warn(e.message));
window.room = { get AIR() { return AIR; }, all, LOAD, CUL, FLY, uvAt(x, y) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); const i = ray.intersectObjects([...STAT, ...hits], false)[0]; return i && [i.object.userData.m, i.object.material.map?.image?.currentSrc || i.object.material.map?.name || '', i.uv && [i.uv.x, i.uv.y], i.face && i.face.normal.dot(ray.ray.direction) < 0]; }, scan(x, y) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); const r = []; for (const [k, L] of [['stat', STAT], ['hits', hits]]) for (const o of L) for (const i of ray.intersectObject(o, false)) r.push([k, o.userData.m, o.userData.a, o.parent?.userData?.n, +i.distance.toFixed(3)]); return r.sort((a, b) => a[4] - b[4]).slice(0, 6); }, BL, blind, mate, door, door2, view2, go, lamp, step, draw, S, STOPS, scene, cam, R, U, grade, PIC, Extra, ACT, pick, openOS, party, DECK, VIEW, groups, snd, enter, TOY, ink, I, OS, LAP, held, cur, DAY, LEO, GOAL, FONE, FILM, VID, SPACE, scr, air, Sun, BONE, setEnv };
if (!window.__still) requestAnimationFrame(loop);
