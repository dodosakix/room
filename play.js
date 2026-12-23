// The toys: walking around, driving the little car, drawing on the red toy, songs for the keyboard, and the flood.
import { WATER, Tank } from './water.js';
import { carToy } from './car.js';

const WALLS = [[0, 1.33, .10, 2.65], [.15, 1.47, .45, 1.97], [0, 1.90, .50, 2.60], [0, 2.62, 1.24, 3.83], [.88, 1.49, 1.47, 2.06], [1.22, 2.80, 1.51, 3.08], [1.27, 3.06, 1.90, 3.84], [1.53, 2.64, 1.78, 3.06], [0, .49, 2.24, 1.49], [2.40, .49, 3.3, 1.12], [2.56, 1.10, 3.3, 1.94], [0, 4.66, 2.24, 5.68], [1.36, 4.16, 2.06, 4.70], [2.30, 4.64, 3.3, 5.68], [2.14, 4.44, 2.50, 4.80], [.54, 3.83, 1.14, 4.44], [0, 3.83, .48, 4.70], [2.72, 3.23, 3.3, 3.75], [2.77, 3.09, 3.3, 3.24], [2.85, 2.68, 3.3, 3.07], [2.85, 2.22, 3.3, 2.67]];   // what you cannot walk through: x0 y0 x1 y1
const FLOOR = [[.17, 1.48, .43, 1.96], [0, 1.88, .53, 2.60], [.02, 2.62, .47, 3.80], [1.20, 2.62, 1.24, 3.83], [.94, 1.54, 1.40, 1.98], [1.23, 2.81, 1.50, 3.07], [1.27, 3.07, 1.89, 3.83], [1.54, 2.65, 1.77, 3.05], [1.20, .64, 2.02, 1.39], [.05, .56, 1.0, 1.35], [2.17, 1.39, 2.23, 1.46], [2.36, 1.14, 3.26, 2.10], [1.18, 3.98, 2.12, 4.92], [.40, 4.86, 2.2, 5.6], [.58, 3.86, 1.10, 4.40], [0, 3.86, .47, 4.32], [2.17, 4.69, 2.23, 4.76], [0, 4.69, .06, 4.76], [2.40, .49, 3.3, 1.12], [2.34, 4.70, 3.3, 5.68], [2.75, 3.24, 3.3, 3.74], [2.77, 3.10, 3.27, 3.23], [2.87, 2.70, 3.17, 3.05], [2.87, 2.25, 3.3, 2.64]];   // the same for something five centimetres tall
const SONGS = [['Ode to Joy', [16, 16, 17, 19, 19, 17, 16, 14, 12, 12, 14, 16, 16, 14, 14, 16, 16, 17, 19, 19, 17, 16, 14, 12, 12, 14, 16, 14, 12, 12]], ['Jingle Bells', [16, 16, 16, 16, 16, 16, 16, 19, 12, 14, 16, 17, 17, 17, 17, 17, 16, 16, 16, 16, 14, 14, 16, 14, 19]], ['Happy Birthday', [7, 7, 9, 7, 12, 11, 7, 7, 9, 7, 14, 12, 7, 7, 19, 16, 12, 11, 9, 17, 17, 16, 12, 14, 12]]];
for (const s of SONGS) s[1] = s[1].map(k => k - 5);   // the lowest key is an F

export function toys(X) {
  const { T, B, S, cam, cur, scene, groups, group, hits, hit, anim, once, snd, held, clamp, lerp, ease, hint, find, bubble, ui, go, U, each, calm } = X;
  const push = (o, r, list, x0, x1, y0, y1) => { let bump = false; for (let n = 0; n < 2; n++) for (const [a, b, c, d] of list) { const px = clamp(o.x, a, c), py = clamp(o.y, b, d), dx = o.x - px, dy = o.y - py, l = Math.hypot(dx, dy); if (l < r) { bump = true; if (l > 1e-5) { o.x = px + dx / l * r; o.y = py + dy / l * r; } else { const m = [o.x - a, c - o.x, o.y - b, d - o.y], k = m.indexOf(Math.min(...m)); if (k === 0) o.x = a - r; else if (k === 1) o.x = c + r; else if (k === 2) o.y = b - r; else o.y = d + r; } } } if (o.x < x0 || o.x > x1 || o.y < y0 || o.y > y1) bump = true; o.x = clamp(o.x, x0, x1); o.y = clamp(o.y, y0, y1); return bump; };
  const dir = new T.Vector3();

  // ---------------------------------------------------------------- walking
  const W = { x: 0, y: 0, h: 1.5, yaw: 0, pit: 0, vx: 0, vy: 0, bob: 0, f: 60, d: 0, amp: 0 };
  function walk() {
    if (S.mode === 'walk') return; const from = S.mode; if (from === 'drive') park(); dir.copy(cur.t).sub(cur.p).normalize(); W.x = cur.p.x; W.y = -cur.p.z; W.h = cur.p.y; W.yaw = Math.atan2(dir.x, -dir.z); W.pit = Math.asin(clamp(dir.y, -.9, .9)); W.f = cur.f; W.vx = W.vy = 0; W.gx = W.x; W.gy = W.y; const o = { x: W.x, y: W.y }; push(o, .19, WALLS, .25, 3.05, .74, 5.43); push(o, .19, WALLS, .25, 3.05, .74, 5.43); W.ox = o.x; W.oy = o.y; W.in = 0; S.mode = 'walk'; ui(); X.OSoff?.(); document.querySelector('#os').classList.remove('on'); hint(S.touch ? 'drag to look, buttons to walk' : 'arrow keys to walk, shift to hurry, drag to look. click things on the way', 6);
  }
  function walkCam(dt) {
    W.in = Math.min(1, W.in + dt / .7); const e = ease(W.in); if (W.in < 1) { W.x = lerp(W.gx, W.ox, e); W.y = lerp(W.gy, W.oy, e); } W.h = lerp(W.h, 1.52, 1 - Math.exp(-dt * 3.2));
    const fw = (held.has('w') ? 1 : 0) - (held.has('s') ? 1 : 0), sd = (held.has('d') ? 1 : 0) - (held.has('a') ? 1 : 0), l = Math.hypot(fw, sd) || 1, sp = held.has('shift') ? 2.5 : 1.45, tx = (Math.sin(W.yaw) * fw + Math.cos(W.yaw) * sd) / l * sp, ty = (Math.cos(W.yaw) * fw - Math.sin(W.yaw) * sd) / l * sp, k = 1 - Math.exp(-dt * 9); W.vx = lerp(W.vx, tx, k); W.vy = lerp(W.vy, ty, k); const v = Math.hypot(W.vx, W.vy);
    if (W.in >= 1) { W.x += W.vx * dt; W.y += W.vy * dt; push(W, .18, WALLS, .25, 3.05, .74, 5.43); } W.amp = lerp(W.amp, v / sp, 1 - Math.exp(-dt * 6)); W.bob += v * dt * 5.4; W.d += v * dt; if (W.d > .62) { W.d = 0; snd.foot(); }
    W.f = lerp(W.f, cam.aspect < 1 ? 72 : 58, 1 - Math.exp(-dt * 4)); cur.f = W.f; cur.p.set(W.x, W.h + (calm ? 0 : Math.sin(W.bob * 2) * .011 * W.amp), -W.y); dir.set(Math.sin(W.yaw) * Math.cos(W.pit), Math.sin(W.pit), -Math.cos(W.yaw) * Math.cos(W.pit)); cur.t.copy(cur.p).add(dir);
  }
  const look = (a, b) => { W.yaw += a; W.pit = clamp(W.pit + b, -1.15, 1); };

  // ---------------------------------------------------------------- the car
  const CAR = carToy({ ...X, push, FLOOR }), C = CAR.C, park = CAR.park;

  // ---------------------------------------------------------------- the red drawing toy
  const sk = document.createElement('canvas'); sk.width = 780; sk.height = 516; const sg = sk.getContext('2d'); let skm = null, pen = null, skt = null, kx = 0, ky = 0;
  function blank(a = 1) { sg.globalAlpha = a; sg.fillStyle = '#b3b6ab'; sg.fillRect(0, 0, 780, 516); sg.globalAlpha = 1; if (a === 1) for (let i = 0; i < 2600; i++) { sg.fillStyle = `rgba(${Math.random() < .5 ? '90,92,84' : '225,228,218'},.10)`; sg.fillRect(Math.random() * 780, Math.random() * 516, 2, 2); } if (skt) skt.needsUpdate = true; }
  function skReady() { if (skm) return; groups.sketch?.traverse(o => { if (o.userData.m === 'skscr') skm = o; }); if (!skm) return; skt = new T.CanvasTexture(sk); skt.colorSpace = T.SRGBColorSpace; skt.anisotropy = 8; blank(); sg.strokeStyle = 'rgba(52,54,50,.9)'; sg.lineWidth = 3.4; sg.lineCap = sg.lineJoin = 'round'; const g = [[120, 390], [120, 210], [250, 110], [380, 210], [380, 390], [120, 390], [215, 390], [215, 290], [285, 290], [285, 390], [470, 390], [520, 300], [470, 230], [540, 230], [570, 160], [600, 230], [670, 230], [620, 300], [665, 385]]; sg.beginPath(); g.forEach(([x, y], i) => i ? sg.lineTo(x, y) : sg.moveTo(x, y)); sg.stroke(); pen = { x: 665, y: 385 }; skt.needsUpdate = true; skm.material.map = skt; }
  function sketch() { find('sketch'); if (S.at !== 'sketch' || S.mode !== 'stop') { go('sketch'); hint('drag on the grey screen. there is only one line, sorry', 7); } else shake(); }
  function shake() { const g = group('sketch'); if (once('shake', .8, t => { const e = 1 - t; g.rotation.z = Math.sin(t * 46) * .09 * e; g.position.y = g.userData.p.y + Math.abs(Math.sin(t * 23)) * .012 * e; for (const k of ['knobL', 'knobR']) { groups[k].position.copy(groups[k].userData.p); groups[k].position.y += Math.abs(Math.sin(t * 23)) * .012 * e; } if (t < .9) blank(.14); }, () => { g.rotation.z = 0; g.position.copy(g.userData.p); blank(); })) { snd.paper(); setTimeout(() => snd.paper(), 260); } }
  const uvAt = e => skm && hit(e.clientX, e.clientY, [skm])[0]?.uv;
  function draw(e) { const u = uvAt(e); if (!u) return; const x = clamp(u.x, .01, .99) * 780, y = (1 - clamp(u.y, .01, .99)) * 516; if (pen) { sg.strokeStyle = 'rgba(52,54,50,.92)'; sg.lineWidth = 3.4; sg.beginPath(); sg.moveTo(pen.x, pen.y); sg.lineTo(x, y); sg.stroke(); kx += (x - pen.x) * .02; ky += (y - pen.y) * .02; groups.knobL.rotation.x = kx; groups.knobR.rotation.x = ky; if (Math.hypot(x - pen.x, y - pen.y) > 5) snd.scratch(); } pen = { x, y }; skt.needsUpdate = true; }

  // ---------------------------------------------------------------- songs on the little keyboard
  let sn = -1, si = 0, lit = null; const glow = (n, v) => { if (n !== null) each('k' + String(n).padStart(2, '0'), o => o.material.userData.hi && (o.material.userData.hi.value = v)); };
  function point() { glow(lit, 0); lit = sn >= 0 && S.at === 'keys' && S.mode === 'stop' ? SONGS[sn][1][si] : null; }
  function nextSong() { sn = (sn + 1) % SONGS.length; si = 0; hint(`${SONGS[sn][0]}. follow the glowing keys`, 6); point(); }
  function song(k) { if (sn < 0 || lit === null) return; if (k === lit) { si++; if (si >= SONGS[sn][1].length) { si = 0; glow(lit, 0); hint(['standing ovation', 'the dog loved it', 'okay, you can actually play'][sn], 5); setTimeout(() => S.at === 'keys' && S.mode === 'stop' && nextSong(), 3600); lit = null; } else point(); } }

  // ---------------------------------------------------------------- the flood
  const ft = new Tank(), FP = { enabled: false, material: new T.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, L: { value: -.2 }, am: { value: 1 }, sl: { value: 0 }, asp: { value: 1.6 }, rip: { value: ft.h }, txt: { value: null } }, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; ${WATER} void main(){ float x=v.x*asp,y=v.y,f=surf(x,0.),b=surf(x,1.)+.055; vec3 c;
    if(y>max(f,b)) c=texture2D(tDiffuse,v).rgb;
    else if(y>f){ float z=clamp((y-f)/max(b-f,.004),0.,1.),px=(x-.5*asp)/(1.+z*1.4),g=n2(vec2(px*13.+t*.5,z*4.5-t*.8))*n2(vec2(px*29.-t*.7,z*9.+t*.6)); vec3 r=texture2D(tDiffuse,vec2(v.x+.012*sin(z*20.+t*2.+x*30.),min(.99,b+(1.-z)*.22+.01*sin(x*40.+t*3.)))).rgb; c=mix(r,vec3(.22,.52,.86),.40+.15*z)+vec3(.8,.93,1.)*smoothstep(.36,.62,g)*.6; }
    else { float d=f-y,k=smoothstep(0.,.06,d); vec2 w=k*vec2(.0048*sin(y*31.+t*1.9)+.0026*sin(y*67.-t*2.7+x*7.),.0040*sin(x*27.-t*1.6)); c=texture2D(tDiffuse,v+w).rgb; float l=dot(c,vec3(.3,.6,.1)); c=mix(c,c*vec3(.34,.76,1.06)+vec3(0.,.035,.11),.9); c=mix(c,vec3(.015,.17,.46),(1.-exp(-d*.7))*.62); c+=vec3(.45,.85,1.)*web(vec2(x*3.1,y*4.6+x*.3))*(.10+l*.9); float ray=n2(vec2((x+.3*d)*7.-t*.1,t*.16))*n2(vec2((x+.36*d)*17.+t*.12,3.)); c+=vec3(.25,.6,.9)*ray*.55*exp(-d*1.6);
      for(int i=0;i<3;i++){ float s=6.+float(i)*6.; vec2 p=vec2(x*s+float(i)*3.7,0.); float co=floor(p.x); p.y=y*s-t*(.7+.8*h1(co+float(i)*31.))+h1(co*1.7+float(i)*9.)*20.; vec2 id=floor(p); float r=h2(id+float(i)*17.); if(r>.86){ vec2 o=vec2(.5+.26*sin(t*1.7+r*90.),.5); float e=length(fract(p)-o),R=.05+.12*fract(r*47.); c+=vec3(.6,.85,1.)*(smoothstep(.035,0.,abs(e-R))*.35+smoothstep(R*.5,0.,length(fract(p)-o-vec2(-R*.35,R*.35)))*.4); } }
      c+=vec3(.6,.88,1.)*exp(-d*60.)*.35; }
    c+=vec3(1.)*(smoothstep(.0030,.0,abs(y-f))*.5+smoothstep(.0024,.0,abs(y-b))*.22); gl_FragColor=vec4(c,1.); }` }) }; FP.uniforms = FP.material.uniforms; FP.uniforms.rip.value = ft.h; FP.enabled = false; X.pass?.(FP); S.flood = 0;
  const FLOAT = [['orange', .30], ['mug', .16], ['bottle', .24], ['dog', .34, 'doghead'], ['bear', .26, 'bearhead'], ['otter', .22, 'otterhead'], ['ball', .33], ['bird', .30], ['jay', .10], ['camera', .05], ['robot', .20, 'robothead'], ['car', .22]];
  function flood() {
    if (S.flood) return; find('flood'); go('home'); S.flood = .001; ft.L = -.12; ft.goal = -.05; ft.h.fill(0); FP.enabled = true; snd.floodOn(); hint('oh no', 3); let end = false;
    anim(17, t => { const s = t * 17; S.flood = 1; ft.goal = s < 1 ? -.06 : s < 11.5 ? Math.min(1.25, -.06 + (s - 1) * .26) : lerp(1.25, -.35, clamp((s - 11.5) / 3.4, 0, 1)); if (s > 4.6 && s < 4.7) hint('I told you not to open it', 5); if (s > 12.6 && !end) { end = true; snd.drain(); hint('it does that', 4); }
      const lift = clamp((s - 3.2) / 2.6, 0, 1) * clamp((14.6 - s) / 1.9, 0, 1); FLOAT.forEach(([n, h, m], i) => { for (const k of [n, m]) { const g = groups[k]; if (!g || (n === 'car' && C.on)) continue; const e = ease(lift); g.position.y = g.userData.p.y + e * (h + Math.sin(s * 1.25 + i * 1.9) * .022); g.position.x = g.userData.p.x + e * Math.sin(s * .55 + i) * .045 + e * .05; g.rotation.x = e * Math.sin(s * .8 + i * 2.1) * .3; g.rotation.z = e * Math.sin(s * .7 + i * 1.3) * .35; } }); },
      () => { S.flood = 0; FP.enabled = false; for (const [n, , m] of FLOAT) for (const k of [n, m]) if (groups[k] && !(n === 'car' && C.on)) { groups[k].position.copy(groups[k].userData.p); groups[k].rotation.set(0, 0, 0); } snd.thud(.35); });
  }

  let was = '';
  return {
    car: C, walk, look, drive: CAR.drive, sketch, flood, song, nextSong, FP,
    leave() { if (C.on) park(); held.clear(); }, camera(dt) { S.mode === 'walk' ? walkCam(dt) : CAR.camera(dt); },
    ex: () => S.mode === 'drive' ? 1.45 : clamp(.85 + Math.hypot(cur.p.x + Math.sin(W.yaw) * 1.2 - 1.362, -cur.p.z + Math.cos(W.yaw) * 1.2 - 2.94) * .33, 1, 1.7),
    down(e) { if (S.at !== 'sketch' || S.mode !== 'stop' || S.k < .9) return false; skReady(); if (uvAt(e)) { draw(e); return true; } return false; }, move: draw, up() { },
    step(dt, t) {
      CAR.step(dt); if (S.flood) { ft.step(dt); const u = FP.uniforms; u.t.value = ft.t; u.L.value = ft.L; u.am.value = ft.am * 1.25; u.sl.value = ft.sl; u.asp.value = Math.max(.9, cam.aspect); }
      const at = S.mode + S.at; if (at !== was) { was = at; if (S.at === 'keys' && S.mode === 'stop') { if (sn < 0) setTimeout(() => S.at === 'keys' && sn < 0 && nextSong(), 1600); else point(); } else point(); if (S.at === 'shelf' || S.at === 'home' || S.at === 'sketch') skReady(); } if (lit !== null) glow(lit, .75 + .45 * Math.sin(t * 5));
    },
  };
}
