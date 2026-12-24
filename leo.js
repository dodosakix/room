// My roommate. He knows he is on here. He goes to class, plays, studies, and is asleep by nine.
import * as T from 'three';
import { inside } from './load.js';
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// his joints while he sits: x is his left, y up, z towards the desk
const N0 = V(0, 1.1246, .1914), H0 = V(0, 1.2080, .2500), S0 = V(.2190, 1.0207, .1890), E0 = V(.2641, .7710, .2552), W0 = V(.1011, .8342, .4552), EAR = V(0, 1.2326, .2573), NEST = V(0, 1.1390, .2390), REST = .14, L1 = S0.distanceTo(E0), L2 = E0.distanceTo(W0);
export const EYE = [.0303, 1.2348, .3200];   // where his eyes turn
const CLASS = { 1: [[9.08, 9.92], [11.25, 12.08], [14.5, 15.75]], 2: [[10, 11.25], [13, 14.25]], 3: [[9.08, 9.92], [11.25, 12.08]], 4: [[10, 11.25], [13, 14.25], [16, 17]], 5: [[9.08, 9.92], [11.25, 12.08]] }, FOOD = [[12.25, 12.9], [17.7, 18.4]];
const SAY = [{ game: 'one second. ranked', code: 'one second. it almost works', study: 'one second. one more page', video: 'one second. it’s the good part' }, 'this is fries', 'what’s up', 'did you move my charger?', 'he’s not here. he’s never here', 'don’t trip on the cables', { game: 'I have an exam. I also have this game', code: 'I have an exam. I also have this bug', study: 'I have an exam. quiz me later', video: 'I have an exam. this is my break' }], DIED = ['I died because of you', 'great. dead again', 'that was lag'], NO = ['he can’t hear you. headphones', 'no answer', 'he did hear you. he’s just busy'], SLEEP = ['five more minutes', 'mmh', 'is it six?', 'no'], LOW = ['it’s warmer down here', 'mmh', 'five more minutes'];
export const DOWN = [.035, -1.085, -.285];   // from his bed to the sleeping bag under it
const week = w => (s => (s - Math.floor(s)) * 7 | 0)(Math.sin(w * 78.233 + 1.48) * 43758.5453);
export const bagNight = n => (n + 3) % 7 === week(Math.floor((n + 3) / 7));   // one night a week he sleeps on the floor. which one is up to the week. n: days since 1970, the evening it starts

const FLOOR = /[?&]bag\b/.test(globalThis.location?.search || '');
// where he is at a given moment
export function where(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric', hourCycle: 'h23' }).formatToParts(d).map(k => [k.type, k.value])), x = +p.hour + p.minute / 60, wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hm = v => `${((v | 0) + 11) % 12 + 1}:${String(Math.round(v % 1 * 60)).padStart(2, '0')}`;
  const n = Date.UTC(+p.year, p.month - 1, +p.day) / 864e5 - (x < 6 ? 1 : 0), bag = FLOOR || bagNight(n); if (x >= 21 || x < 6) return { at: 'bed', act: 'sleep', bag }; for (const [u, v] of CLASS[wd] || []) if (x >= u && x < v) return { at: 'class', back: hm(v + .15) }; for (const [u, v] of FOOD) if (x >= u && x < v) return { at: 'food', back: hm(v) };
  const s = Math.sin((+p.day * 37.7 + wd * 11.3 + (x * 1.34 | 0)) * 12.9898) * 43758.5453, r = s - Math.floor(s), late = x > 18.4 || wd % 6 === 0; return { at: 'desk', act: x < 7.5 ? 'video' : late ? (r < .72 ? 'game' : r < .88 ? 'video' : 'code') : r < .34 ? 'code' : r < .66 ? 'study' : r < .9 ? 'game' : 'video' };
}
export function roomie(X) {
  const { S, DAY, B, BONE, groups, snd, cam, bubble, hint, find, calm, scr, once } = X, g = groups.leo, ph = groups.lphones, me = { at: '', act: 'game', screen: null, bag: false }; let bed = groups.leos; if (!g) return { step() { }, click() { }, sleepy() { }, react() { }, at: 'desk', status: () => ({ at: 'desk' }) };
  const P0 = g.position.clone(), NP = ph.userData.p.clone().sub(P0), q = () => new T.Quaternion(), Qn = q(), Qd = q(), Qu = q(), Ql = q(), Qh = q(), qa = q(), qb = q(), e = new T.Euler(), H = V(), E = V(), W = V(), tg = V(), a = V(), b = V(), dir = V(), pole = V(), one = V(1, 1, 1), I = q(), M = BONE.m.value, HP = { p: V(), q: q() }, GZ = { y: 0, p: 0, ty: 0, tp: 0, w: 0 }, gm = new T.Matrix4(), ev = V();
  let seq = null, yaw = 0, pit = 0, rol = 0, mouth = 0, bl = 0, nb = 2, last = null, n = 0, T0 = 0, look = 0, gl = 0, chill = 0, smile = 0;
  const QT = (() => { const fr = (f, n) => { f.normalize(); n.addScaledVector(f, -n.dot(f)).normalize(); return new T.Matrix4().makeBasis(f, n, V().crossVectors(f, n)); }, r = fr(V(-.623, -.507, .595), V(-.195, .783, .59)), t = fr(V(-.16, .90, -.34), V(.96, .16, .16)); return q().setFromRotationMatrix(t.multiply(r.transpose())); })();   // how the hand lies on the ear cup, against how it lies on the keys
  const put = (m, p0, p1, Q) => m.compose(a.copy(p0).applyQuaternion(Q).negate().add(p1), Q, one), F = BONE.f.value;

  // ---- the note on his monitor when he is out
  const nc = document.createElement('canvas'); nc.width = nc.height = 256; const nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; nt.anisotropy = 8; const nm = new T.Mesh(new T.PlaneGeometry(.082, .082, 1, 6), new T.MeshBasicMaterial({ map: nt, side: T.DoubleSide })); { const p = nm.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = .5 - p.getY(i) / .082; p.setZ(i, .0008 + .010 * k * k); } } nm.rotation.y = Math.PI; nm.position.copy(B(.865, 3.3505, 1.150)); nm.visible = false; nm.layers.enable(1); X.scene.add(nm);
  function note(l) { const c = nc.getContext('2d'); c.fillStyle = '#ffe36e'; c.fillRect(0, 0, 256, 256); const s = c.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, 'rgba(140,100,0,.16)'); s.addColorStop(.2, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,.18)'); c.fillStyle = s; c.fillRect(0, 0, 256, 256); c.fillStyle = '#26232c'; c.textAlign = 'center'; c.font = '400 58px Hand, cursive'; const f = 58 * Math.min(1, 224 / Math.max(...l.map(t => c.measureText(t).width))); c.font = `400 ${f}px Hand, cursive`; l.forEach((t, i) => c.fillText(t, 128, 82 + i * 58)); nt.needsUpdate = true; }

  const status = (d = DAY.now()) => where(d);
  const head = () => V().copy(P0).add(V(0, 1.44, .25)), say = s => bubble(head(), s);
  // ---- taking the headphones off, talking, putting them back on. all of it is one clock, so hand and headphones stay together
  const LEN = { talk: 6.6, died: 4.2, shirt: 7.2, no: 2.4 };
  function play(kind, text) { seq = { kind, t: 0, text, said: 0, T: LEN[kind] }; }
  function click() {
    find('mate'); if (me.at !== 'desk') return; if (seq) return; n++; const r = n % 5; if (r === 3) { play('no', NO[(n / 5 | 0) % NO.length]); return; } if (r === 0 && me.act === 'game') { play('died', DIED[(n / 5 | 0) % DIED.length]); me.screen?.die?.(); return; }
    const w = SAY[(click.i = (click.i ?? -1) + 1) % SAY.length], s = w[me.act] || w.game || w; play(s.includes('fries') ? 'shirt' : 'talk', s);
  }
  function react(text) { if (me.at === 'desk') { if (!seq || seq.kind === 'no') play('talk', text); return true; } return false; }
  function sleepy() { find('mate'); if (!once(me.bag ? 'leob' : 'leos', 2.8, t => { const k = Math.sin(t * Math.PI); bed.rotation.z = -.035 * k * Math.sin(t * 9); bed.position.y = bed.userData.p.y + .006 * k; }, () => { bed.rotation.set(0, 0, 0); bed.position.copy(bed.userData.p); })) return; snd.play1(sleepy.n % 2 ? 'yawn' : 'cloth', { at: bed.position, p: .8 }); const w = V().copy(bed.userData.p).add(V(.02, me.bag ? .30 : .42, .12)), L = me.bag ? LOW : SLEEP; sleepy.n = (sleepy.n ?? -1) + 1; bubble(w, L[sleepy.n % L.length]); }

  function arm(k, tx, Qt) {   // two bones and a target: k says how far the hand has left the keyboard
    W.lerpVectors(W0, tx, k); W.y += Math.sin(k * Math.PI) * .03; W.x += Math.sin(k * Math.PI) * .05; dir.copy(W).sub(S0); let d = dir.length(); const mx = (L1 + L2) * .995; if (d > mx) { dir.multiplyScalar(mx / d); d = mx; W.copy(S0).add(dir); } dir.normalize(); const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
    b.copy(E0).sub(S0); pole.copy(b).addScaledVector(a.copy(W0).sub(S0).normalize(), -b.dot(a)).normalize().lerp(V(.80, -.55, -.05).normalize(), k); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); E.copy(S0).addScaledVector(dir, x).addScaledVector(pole, h);
    Qu.setFromUnitVectors(a.copy(E0).sub(S0).normalize(), b.copy(E).sub(S0).normalize()); a.copy(W0).sub(E0).applyQuaternion(Qu).normalize(); Ql.setFromUnitVectors(a, b.copy(W).sub(E).normalize()).multiply(Qu); Qh.copy(Ql).slerp(Qt, k * .85);
  }
  let hung = false;
  function step(dt, t) {
    if (!me.k || (me.k -= dt) <= 0) { me.k = DAY.go ? .05 : 1; const s = status(), low = s.at === 'bed' && groups.leob?.children.length > 0 && (s.bag || !groups.leos.children.length); if (s.at !== me.at || low !== me.bag) { me.at = s.at; me.bag = low; bed = low ? groups.leob : groups.leos; g.visible = s.at === 'desk'; groups.leos.visible = s.at === 'bed' && !low; if (groups.leob) groups.leob.visible = low; if (groups.bage) groups.bage.visible = !low; seq = null; hung = s.at !== 'desk'; if (hung) { ph.position.copy(ph.userData.p).add(V(...X.HANG.p)); ph.rotation.set(...X.HANG.r); } if (s.back) { const l = [s.at === 'class' ? 'Leo: in class' : 'Leo: eating', 'back ' + s.back, 'don’t touch']; note(l); inside.then(() => document.fonts?.load('400 58px Hand')).then(() => note(l)); } nm.visible = !!s.back; me.loud = 0; DAY.dirty = Math.max(DAY.dirty, 2); } me.act = s.act; me.back = s.back; }
    ph.visible = !(hung && S.at === 'leopc' && S.mode === 'stop' && S.k > .7);   // whoever plays on his computer wears them
    if (nm.visible) { const o = X.U.on.value.x, d = DAY.q; nm.material.color.setRGB(.10 * o + .24 * d + .004, .08 * o + .26 * d + .005, .055 * o + .28 * d + .010); }
    if (me.at === 'bed') { if (snd.playing && !snd.ph && S.entered) { me.loud += dt; if (me.loud > 22 && !me.told) { me.told = 1; bubble(V().copy(bed.userData.p).add(V(.02, me.bag ? .30 : .42, .12)), 'earbuds. please'); hint('Leo is trying to sleep. the earbuds are on my desk', 6); } } const w = Math.sin(t * 1.35); bed.scale.set(1 + .002 * w, 1 + .008 * w, 1 + .003 * w); }
    snd.loop?.('breath', me.at === 'bed' && !calm, { at: bed.position, p: .55 }); if (me.at !== 'desk') { snd.loop?.('typing', false); return; }
    // what his body is doing
    const near = cam.position.distanceTo(a.set(P0.x, 1.25, P0.z + .25)); let hand = 0, down = 0, Y = 0, Pt = 0, R = 0, mo = 0, sm = 0, eye = 0; const hx = P0.x, hz = P0.z + .25, cy = Math.atan2(cam.position.x - hx, cam.position.z - hz), cp = Math.atan2(cam.position.y - 1.235, Math.hypot(cam.position.x - hx, cam.position.z - hz)), cY = clamp(cy, -1.22, 1.22), cP = clamp(-cp, -.42, .35);
    if (seq) {
      const s = seq; s.t += dt; const x = s.t, off = s.kind === 'talk' || s.kind === 'shirt'; if (off) { const Z = s.T - 2.0; hand = ss(0, .55, x) - ss(1.15, 1.75, x) + ss(Z, Z + .55, x) - ss(Z + 1.15, Z + 1.75, x); down = ss(.55, 1.12, x) - ss(Z + .55, Z + 1.12, x); const f = ss(.35, 1.05, x) * (1 - ss(Z + .1, Z + .9, x)); Y = cY * f; Pt = (cP - REST) * f; eye = f; { const e0 = 1.5 + s.text.length * .062; sm = s.kind === 'shirt' ? .25 * f + .40 * ss(3.2, 3.7, x) * (1 - ss(Z + .2, Z + 1, x)) : .15 * f + .30 * ss(e0, e0 + .45, x) * (1 - ss(Z + .1, Z + .9, x)); } if (s.kind === 'shirt') { const l = ss(1.6, 2.1, x) * (1 - ss(2.9, 3.4, x)); Pt = lerp(Pt, .42, l); Y = lerp(Y, 0, l * .8); } if (x > 1.2 && !s.said) { s.said = 1; say(s.text); } mo = s.said ? ss(1.2, 1.4, x) * (1 - ss(1.4 + s.text.length * .062, 1.7 + s.text.length * .062, x)) : 0; if (x > .55 && !s.c1) { s.c1 = 1; snd.play1('cloth', { at: P0, p: .5 }); } }
      if (s.kind === 'died') { const f = ss(0, .35, x) * (1 - ss(1.4, 2.0, x)); Pt = -.34 * f; Y = .16 * Math.sin(x * 7.5) * f; const l = ss(1.6, 2.2, x) * (1 - ss(3.2, 4, x)); Y += cY * .8 * l; Pt += (cP - REST) * l; eye = l; if (x > .5 && !s.said) { s.said = 1; say(s.text); snd.play1('sigh', { at: P0, p: .8 }); } mo = ss(.5, .7, x) * (1 - ss(1.7, 2.1, x)); }
      if (s.kind === 'no') { if (x > 1.1 && !s.said) { s.said = 1; hint(s.text, 3.4); } }
      if (x >= s.T) seq = null;
    } else { // on his own: small moves with the game, now and then a look at whoever stands next to him
      if ((look -= dt) < 0) { look = 5 + Math.random() * 9; gl = near < 1.7 && Math.random() < .55 ? 1.5 : 0; } gl = Math.max(0, gl - dt); const f = gl > 0 ? .8 : 0; eye = gl > 0 ? 1 : 0; sm = gl > 0 ? .45 : me.act === 'video' ? .18 + .30 * ss(.75, .95, Math.sin(t * .11)) : 0; Y = cY * f + .05 * Math.sin(t * .43) + .03 * Math.sin(t * 1.27); Pt = (cP - REST) * f + .03 * Math.sin(t * .31 + 1); R = .03 * Math.sin(t * .27 + 2);
    }
    if (chill > 0) { chill -= dt; Pt += .10; Y += .02 * Math.sin(t * 40); }
    const r = 1 - Math.exp(-dt * 7); yaw = lerp(yaw, Y, r); pit = lerp(pit, Pt, r); rol = lerp(rol, R - yaw * .10, r); mouth = lerp(mouth, mo * clamp(.18 + .55 * Math.abs(Math.sin(t * 9.3)) * (.6 + .4 * Math.sin(t * 5.1)) + .2 * Math.sin(t * 23), 0, .8), 1 - Math.exp(-dt * 26)); if ((nb -= dt) < 0) { nb = Math.random() < .15 ? .22 : 2 + Math.random() * 3.6; bl = 1; } bl = Math.max(0, bl - dt / .21); const lid = clamp(GZ.p * (GZ.p > 0 ? 1.05 : .55) + .03, -.10, .36), wink = bl <= 0 ? 0 : bl > .65 ? Math.sin((1 - bl) / .35 * 1.5708) : Math.sin(bl / .65 * 1.5708); F.set(lerp(lid, 1, wink) * (1 - .19 * smile), mouth * .62, .0012 * (1 + Math.sin(t * 1.9)), ss(.05, .8, hand));
    Qn.setFromEuler(e.set(pit * .38, yaw * .40, rol * .4, 'YXZ')); Qd.setFromEuler(e.set(pit, yaw, rol, 'YXZ')); M[0].identity(); put(M[1], N0, N0, Qn); H.copy(H0).sub(N0).applyQuaternion(Qn).add(N0); put(M[2], H0, H, Qd);
    // his eyes: on you when he looks at you, otherwise here and there over the screen. they get there before the head does
    if (eye > .3) { b.set(0, EYE[1], EYE[2]).applyMatrix4(M[2]); ev.copy(cam.position).sub(P0).sub(b).applyQuaternion(qa.copy(Qd).invert()); GZ.ty = clamp(Math.atan2(ev.x, ev.z), -.55, .55); GZ.tp = clamp(-Math.atan2(ev.y, Math.hypot(ev.x, ev.z)) - REST, -.42, .30); }
    else if ((GZ.w -= dt) < 0) { GZ.w = .25 + Math.random() * (me.act === 'video' ? 2.6 : 1.3); GZ.ty = (Math.random() - .5) * .30; GZ.tp = -.10 + (Math.random() - .5) * .16; }
    { const k = 1 - Math.exp(-dt * 26); GZ.y = lerp(GZ.y, GZ.ty, k); GZ.p = lerp(GZ.p, GZ.tp, k); BONE.g.value.setFromMatrix4(gm.makeRotationFromEuler(e.set(GZ.p, GZ.y, 0, 'YXZ'))); }
    smile = lerp(smile, sm * (1 - .55 * Math.min(1, mouth * 1.6)), 1 - Math.exp(-dt * 6)); BONE.s.value = smile;
    // headphones follow the head, or slide down to the neck with the hand
    const hp = a.copy(NP).sub(H0).applyQuaternion(Qd).add(H).clone(); qa.setFromEuler(e.set(-1.30, yaw * .3, 0, 'YXZ')); HP.q.copy(Qd).slerp(qa, down); const ear0 = b.copy(EAR).sub(NP).applyQuaternion(Qd).add(hp).clone(), ear = V().lerpVectors(ear0, NEST, down); ear.z -= Math.sin(down * Math.PI) * .012; HP.p.copy(ear).sub(b.copy(EAR).sub(NP).applyQuaternion(HP.q)); ph.position.copy(P0).add(HP.p); ph.quaternion.copy(HP.q); ph.scale.setScalar(1 + Math.sin(down * Math.PI) * .10);
    // the left hand: on the keys, or at the left ear cup
    const type = seq ? 0 : me.act === 'video' ? 0 : .5 + .5 * Math.sin(t * .7) > .35 ? 1 : 0; tg.copy(b.copy(V(.112, 1.2326, .2573)).sub(NP).applyQuaternion(HP.q).add(HP.p)).add(V(.044, -.080, .034)); arm(hand, tg, QT); W.y += type * (1 - hand) * .003 * Math.max(0, Math.sin(t * 19) * Math.sin(t * 7.3)); if (hand < .02) Qh.multiply(qa.setFromEuler(e.set(type * .05 * Math.sin(t * 17) * Math.sin(t * 5.7), 0, type * .03 * Math.sin(t * 11)))); put(M[3], S0, S0, Qu); put(M[4], E0, E, Ql); put(M[5], W0, W, Qh);
    snd.loop?.('typing', !!type && near < 3.4, { at: P0, p: .32 });
  }
  return { step, click, react, sleepy, status, cold() { if (me.at === 'desk') { chill = 1.6; react('it’s december. close it'); } else if (me.at === 'bed') sleepy(); }, get at() { return me.at; }, get bag() { return me.bag; }, get act() { return me.act; }, get back() { return me.back; }, me, get busy() { return !!seq; }, seqAt(kind, text, x) { play(kind, text); seq.t = x; } };
}
