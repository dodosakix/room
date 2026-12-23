// The drawer of tapes under the desk, and the boombox that plays them.
import { ALBUMS, STATIONS, apple, spotify } from './music.js';

export const names = [...Array(9).keys()].map(i => 'tape' + i).concat('cd0', 'cd1', 'cd2');
export function deck(X) {
  const { T, S, cam, cur, groups, group, anim, snd, clamp, lerp, ease, hint, find, bubble, go, each, calm, scr, $, hop, copy, tex } = X;
  const V = () => new T.Vector3(), Q = () => new T.Quaternion(), ax = new T.Vector3(1, 0, 0), up = new T.Vector3(0, 1, 0), OUT = .350, inside = ['drawer', 'player', ...names];
  const D = { k: 0, goal: 0 }, H = { n: null, i: -1, k: 0, goal: 0 }, door = { a: 0, goal: 0 }, lid = { a: 0, goal: 0 }, key = {}; let inn = -1, busy = false, spin = 0, drop = null, rec = 0, told = false;
  const box = $('#album'), RY = Q(), RX = Q(), IY = Q(), q1 = Q(), q2 = Q(), v1 = V(), v2 = V(), v3 = V(), R0 = group('tapedoor').userData.r, nrm = new T.Vector3(Math.sin(R0) * .56, .83, Math.cos(R0) * .56), front = new T.Vector3(Math.sin(R0), 0, Math.cos(R0));
  RY.setFromAxisAngle(up, R0); IY.copy(RY).invert(); const cass = group('cass'); cass.visible = false; const old = copy('cass');
  // every tape has its own shell: a colour, and one of the nine printed faces
  const dress = (g, i) => { g.userData.i = i; g.traverse(o => { if (!o.isMesh) return; if (o.userData.m === 'cassb') o.material.color.set(ALBUMS[i].c); if (o.userData.m === 'cassl') { if (!o.material.userData.own) { o.material.map = o.material.map.clone(); o.material.userData.own = 1; } o.material.map.offset.set((i % 3) / 3, -Math.floor(i / 3) / 3); o.material.map.needsUpdate = true; } }); };
  const tint = i => dress(cass, i);
  const rest = n => v1.copy(groups[n].userData.p).setZ(groups[n].userData.p.z - OUT * (1 - ease(D.k)));
  const place = () => { for (const n of inside) if (n !== H.n) groups[n].position.copy(rest(n)); }; place();

  // ---- the drawer
  const pull = on => { if (D.goal === +on) return; D.goal = +on; snd.drawer(on); if (on) { find('drawer'); if (!pull.told) { pull.told = 1; setTimeout(() => S.at === 'drawer' && !C.on && hint(S.touch ? 'drag a tape up to the boombox. or tap one to look at it' : 'drag a tape up to the boombox. or click one to look at it', 8), 1500); } } else put(); };
  // ---- the case in your hand
  function take(n) {
    if (S.at !== 'drawer' || S.mode !== 'stop') { go('drawer'); return; } if (!told && !C.hinted) { C.hinted = 1; } if (H.n === n) return H.goal ? put() : (H.goal = 1, card(true)); if (H.n) { const o = H.n; H.n = null; H.k = 0; groups[o].quaternion.identity(); groups[o].position.copy(rest(o)); }
    H.n = n; H.i = names.indexOf(n); H.k = 0; H.goal = 1; snd.play1(H.i > 8 ? 'cdcase' : 'card', { p: .8 }); each(n, o => o.userData.m && (o.renderOrder = 4)); card(true); }
  function put() { if (!H.n) return; H.goal = 0; card(false); }
  function card(on) {
    box.classList.toggle('on', on); box.inert = !on; if (!on) return; const a = ALBUMS[H.i]; box.querySelector('h3').textContent = a.t; box.querySelector('p').textContent = a.not || a.a; box.querySelector('.am').href = apple(a); box.querySelector('.sp').href = spotify(a); }
  box.addEventListener('click', e => { const b = e.target.closest('button,a'); if (!b) return; if (b.dataset.a === 'play') play(H.i); else if (b.dataset.a === 'back') { snd.clack(.5); put(); } });

  // ---- the boombox. a tape goes in the door at the front, a disc under the lid on top
  const wait = (s, f) => anim(s, () => { }, f);
  function play(i) {
    if (busy) return; busy = true; card(false); H.goal = 0; find('music'); find('tapes'); go('music'); const cd = i > 8, t0 = calm ? .1 : Math.max(.5, S.dur * .72);
    wait(t0, () => { if (snd.playing) snd.play(false); cd ? disc(i) : tape(i); });
  }
  function tape(i) {
    door.goal = 1; snd.clack(); const had = inn >= 0 && inn < 9; const go1 = () => { tint(i); inn = i; drop = { k: 0, dir: 1 }; cass.visible = true; anim(1.05, t => { drop.k = t; }, () => { drop = null; snd.slide(); wait(.12, () => { door.goal = 0; wait(.42, () => { snd.clack(1.2); wait(.35, () => { busy = false; start(i); }); }); }); }); };
    wait(.5, () => had ? (snd.slide(), anim(.6, t => { drop = { k: 1 - t, dir: -1 }; }, go1)) : go1());
  }
  function disc(i) {
    const g = group('disc'); lid.goal = 1; snd.clack(.8); wait(.6, () => { anim(.55, t => { lift(1 - (1 - t) ** 2); }, () => { each('disc', o => o.material.uniforms.c.value.set(ALBUMS[i].c).lerp(new T.Color(1, 1, 1), .35)); inn = i; anim(.75, t => { lift(1 - ease(t)); }, () => { g.position.copy(g.userData.p); snd.clack(.7); wait(.15, () => { lid.goal = 0; wait(.5, () => { snd.clack(1.1); wait(.3, () => { busy = false; start(i); }); }); }); }); }); });
  }
  const lift = u => { const g = group('disc'); g.position.copy(g.userData.p).addScaledVector(up, u * .26).addScaledVector(front, u * .30); g.rotation.x = u * .9; };
  function start(i) { snd.load(i); scr.lcd(snd); if (ALBUMS[i].not) hint(ALBUMS[i].not, 7); else if (!told) hint('half a minute of every song, one after the other. the double arrows skip', 6); told = true; }

  // ---- carrying one over by hand: it follows the pointer from the drawer up to the boombox
  const C = { on: false, i: -1, k: 0, near: null, mode: '' }, cp = V(), cq = Q(), tp = V(), tq = Q(), s0 = V(), s1 = V(), A = V(), Bv = V(), dirn = V(), nor = V(), ray = V(), e1 = new T.Euler(), fromP = V(), fromQ = Q();
  const slotTape = () => s0.copy(groups.tapedoor.userData.p).addScaledVector(up, .038).addScaledVector(front, .012), slotDisc = () => s0.copy(groups.disc.userData.p).addScaledVector(up, .02), px = (v, out) => { out.copy(v).project(cam); return out.set((out.x + 1) / 2 * innerWidth, (1 - out.y) / 2 * innerHeight, 0); };
  const disc_ = () => C.i > 8, thing = () => disc_() ? groups.disc : cass;
  const can = n => S.mode === 'stop' && !busy && !C.on && (S.at === 'drawer' && names.includes(n) && D.k > .9 && !H.n || S.at === 'music' && (n === 'cass' && door.a > .6 || n === 'disc' && lid.a > .6 && inn > 8));
  function grab(n) {
    const out = n === 'cass' || n === 'disc'; C.i = out ? inn : names.indexOf(n); C.on = true; C.near = null; C.mode = 'carry'; C.k = 0; C.told = 0; snd.clack(.7); if (snd.playing && out) { snd.play(false); scr.lcd(snd); }
    if (out) { cp.copy(thing().position); cq.copy(thing().quaternion); inn = -1; drop = null; } else { cp.copy(groups[n].position); cp.y += .02; cq.copy(cam.quaternion); if (disc_()) cq.multiply(RX.setFromAxisAngle(ax, Math.PI / 2)); }
    if (disc_()) { each('disc', o => o.material.uniforms?.c.value.set(ALBUMS[C.i].c).lerp(new T.Color(1, 1, 1), .35)); if (inn > 8) inn = -1; } else { dress(cass, C.i); cass.visible = true; if (inn >= 0 && inn < 9) { dress(old, inn); old.visible = door.a > 0; } }
    if (S.at === 'drawer') go('load'); hint(disc_() ? 'under the lid on top' : 'into the door at the front, or into the pocket player', 6);
  }
  function aim() {      // where the pointer is, on a slope that runs from the drawer to the boombox
    A.set(.24, .56, -2.33); Bv.copy(slotTape()).addScaledVector(front, .10); dirn.copy(Bv).sub(A); const L = dirn.length(); dirn.normalize(); nor.copy(ax).cross(dirn).normalize(); ray.set(S.cx / innerWidth * 2 - 1, 1 - S.cy / innerHeight * 2, .5).unproject(cam).sub(cam.position).normalize();
    const den = ray.dot(nor), d = Math.abs(den) > 1e-4 ? s1.copy(A).sub(cam.position).dot(nor) / den : 1; tp.copy(cam.position).addScaledVector(ray, clamp(d, .3, 1.7)); const u = clamp(s1.copy(tp).sub(A).dot(dirn) / L, 0, 1); tp.lerp(cam.position, .26 * (1 - u * u)); return u;
  }
  function find_() {    // is it close to a place where it fits?
    const x = S.cx, y = S.cy, R_ = Math.max(46, innerHeight * .085); px(disc_() ? slotDisc() : slotTape(), s1); if (Math.hypot(s1.x - x, s1.y - y) < R_ * (disc_() ? 1.5 : 1.15)) return 'deck';
    if (!disc_() && D.k > .5) { px(s0.copy(groups.player.position).addScaledVector(up, .03), s1); if (Math.hypot(s1.x - x, s1.y - y) < R_ * .8) return 'player'; } return null;
  }
  function drop_(cancel) {
    if (!C.on || C.mode !== 'carry') return; fromP.copy(cp); fromQ.copy(cq); const i = C.i, where = cancel ? null : C.near; C.k = 0; each('player', o => o.material.userData.hi && (o.material.userData.hi.value = 0));
    if (where === 'deck') {
      busy = true; C.mode = 'in'; find('music'); find('tapes'); if (snd.playing) snd.play(false); if (old.visible && !disc_()) { C.out = 0; snd.slide(); }
    } else if (where === 'player') { C.mode = 'player'; busy = true; } else { C.mode = 'back'; door.goal = lid.goal = 0; snd.whoosh?.(); }
  }
  function carried(dt) {
    const cd = disc_(), g = thing();
    if (C.mode === 'carry') {
      const u = aim(), n = S.k < .35 && S.at === 'load' ? null : find_(); if (n !== C.near) { C.near = n; if (n) snd.click(1900); if (n === 'deck') { (cd ? lid : door).goal = 1; snd.clack(.7); if (!cd && inn >= 0 && inn < 9) { dress(old, inn); old.visible = true; } } else if (!n) { door.goal = lid.goal = 0; } each('player', o => o.material.userData.hi && (o.material.userData.hi.value = n === 'player' ? 1.6 : 0)); }
      const f = 1 - Math.exp(-dt * 17); s1.copy(tp).sub(cp); cp.lerp(tp, f); const w = clamp(u * u * (C.near === 'deck' ? 1 : .55), 0, 1); tq.copy(cam.quaternion).multiply(q2.setFromEuler(e1.set(clamp(-s1.y * 2.2, -.5, .5) - .12, clamp(s1.x * 2.4, -.6, .6), clamp(-s1.x * 1.6, -.4, .4)))); if (cd) tq.multiply(RX.setFromAxisAngle(ax, Math.PI / 2)); q1.copy(RY); if (!cd) q1.multiply(RX.setFromAxisAngle(ax, .34)); tq.slerp(q1, w); cq.slerp(tq, 1 - Math.exp(-dt * 13));
    } else if (C.mode === 'in') {
      C.k = Math.min(1, C.k + dt / (cd ? .62 : .58)); const wait_ = old.visible && !cd ? clamp(C.k * 2.2, 0, 1) : 1, k = old.visible && !cd ? clamp((C.k - .35) / .65, 0, 1) : C.k, e = ease(k); if (old.visible && !cd) { C.out = wait_; }
      if (cd) { s0.copy(groups.disc.userData.p); s0.y += (1 - e) * .10; q1.identity(); } else { q1.copy(RY).multiply(RX.setFromAxisAngle(ax, door.a * .62)); s0.set(0, .0135, -.0088).applyQuaternion(q1).add(groups.tapedoor.userData.p); v2.set(0, 1, 0).applyQuaternion(q1); s0.addScaledVector(v2, (1 - e) * .085); }
      cp.lerpVectors(fromP, s0, ease(clamp(k * 1.35, 0, 1))); cq.copy(fromQ).slerp(q1, ease(clamp(k * 1.5, 0, 1)));
      if (C.k >= 1) { C.on = false; old.visible = false; inn = C.i; const i = inn; snd.slide(); if (cd) { groups.disc.position.copy(groups.disc.userData.p); groups.disc.quaternion.identity(); snd.clack(.7); } anim(.16, () => { }, () => { door.goal = lid.goal = 0; anim(.42, () => { }, () => { snd.clack(1.2); go('music'); anim(.35, () => { }, () => { busy = false; start(i); }); }); }); return; }
    } else if (C.mode === 'player') {
      C.k = Math.min(1, C.k + dt / .5); const e = ease(C.k); s0.copy(groups.player.position).addScaledVector(up, .036 + (1 - e) * .05); q1.setFromAxisAngle(ax, -Math.PI / 2).premultiply(q2.setFromAxisAngle(up, groups.player.userData.r)); cp.lerpVectors(fromP, s0, e); cq.copy(fromQ).slerp(q1, e); g.scale.setScalar(C.k > .8 ? 1 - (C.k - .8) * 2.5 : 1);
      if (C.k >= 1) { C.on = false; cass.visible = false; g.scale.setScalar(1); busy = false; hop('player', .006, .3); snd.slide(); snd.clack(1.1); find('tapes'); find('music'); if (!snd.ph) snd.phones(); snd.load(C.i); scr.lcd(snd); bubble('player', ALBUMS[C.i].t); hint('through the earphones now. tap the player to hear it out loud', 6); go('drawer'); return; }
    } else {
      C.k = Math.min(1, C.k + dt / .55); const e = ease(C.k), h = groups[names[C.i]]; rest(names[C.i]); s0.copy(v1); s0.y += .012 + Math.sin(e * Math.PI) * .08; q1.setFromAxisAngle(ax, cd ? 0 : -Math.PI / 2).premultiply(q2.setFromAxisAngle(up, h.userData.r + (cd ? 0 : Math.PI / 2))); cp.lerpVectors(fromP, s0, e); cq.copy(fromQ).slerp(q1, e); g.scale.setScalar(1 - .25 * clamp(C.k * 5 - 4, 0, 1));
      if (C.k >= 1) { C.on = false; old.visible = false; g.scale.setScalar(1); if (cd) { g.position.copy(g.userData.p); g.quaternion.identity(); } else cass.visible = false; snd.clack(.5); if (S.at === 'load') go('drawer'); return; }
    }
    g.position.copy(cp); g.quaternion.copy(cq);
  }
  // ---- its buttons
  const press = (n, d = .22) => { key[n] = 1; wait(d, () => { key[n] = 0; }); };
  const radio = () => { snd.load(-1); find('radio'); find('music'); scr.lcd(snd); const s = STATIONS[snd.station]; bubble('lcd', s.n); hint(`${s.n}. ${s.w}. live, right now`, 5); };
  const turn = d => { if (busy) return; if (!snd.playing) return B.play(); snd.skip(d); scr.lcd(snd); if (snd.kind === 'radio') { find('radio'); const s = STATIONS[snd.station]; bubble('lcd', s.n); hint(`${s.n}. ${s.w}`, 4); } };
  const B = {
    play() { if (busy) return; find('music'); if (snd.playing) snd.play(false); else { door.goal = lid.goal = 0; if (inn < 0) radio(); else snd.load(inn); } scr.lcd(snd); },
    eject() { if (busy) return; if (snd.playing && snd.kind !== 'radio') { snd.play(false); scr.lcd(snd); } const o = inn > 8 ? lid : door; o.goal = o.goal ? 0 : 1; snd.clack(o.goal ? 1 : 1.2); if (o === door && inn >= 0 && inn < 9) cass.visible = true; },
    lid() { if (busy) return; if (snd.playing && inn > 8) { snd.play(false); scr.lcd(snd); } lid.goal = lid.goal ? 0 : 1; snd.clack(); },
    rec() { rec = rec ? 0 : 1; snd.clack(.8); bubble('bk5', rec ? 'recording. say something nice' : 'saved over somebody’s wedding'); },
  };
  const acts = {
    drawer: ['my tapes', () => { snd.start(); if (S.at !== 'drawer' || S.mode !== 'stop') go('drawer'); else go('desk'); }],
    player: ['my pocket player', () => { snd.start(); if (S.at !== 'drawer') return go('drawer'); hop('player', .006, .3); snd.click(1700); snd.phones(); if (!snd.playing) snd.load(inn); bubble('player', snd.ph ? 'one earbud in' : 'out loud again'); }],
    tapedoor: ['open it', () => { snd.start(); S.at === 'music' ? B.eject() : go('music'); }], cdlid: ['open it', () => { snd.start(); S.at === 'music' ? B.lid() : go('music'); }], disc: ['spin it', () => { spin = 9; snd.play1('disc', { p: .7, at: snd.box }); }], cass: ['pick another one', () => go('drawer')],
    lcd: ['play or pause', () => { snd.start(); B.play(); }], bk0: ['pause', () => { press('bk0'); snd.clack(.6); if (snd.playing) { snd.play(false); scr.lcd(snd); } }], bk1: ['stop, open', () => { press('bk1'); B.eject(); }], bk2: ['next', () => { press('bk2'); turn(1); }], bk3: ['back', () => { press('bk3'); turn(-1); }], bk4: ['play', () => { snd.start(); press('bk4'); snd.click(1300); if (!snd.playing) B.play(); }], bk5: ['record', () => { snd.start(); press('bk5'); B.rec(); }],
  };
  names.forEach((n, i) => { acts[n] = [ALBUMS[i].t, () => { snd.start(); take(n); }]; });

  // ---- every frame
  const hinge = (n, a) => { const g = groups[n]; g.quaternion.copy(RY).multiply(RX.setFromAxisAngle(ax, a)).multiply(IY); };
  let off = 0;
  return {
    acts, names, pull, play, take, can, grab, drop: drop_, C, get carry() { return C.on; }, dress, get open() { return D.k > .9; }, get out() { return H.n; }, D, H, stop: B, get inn() { return inn; },
    step(dt, t) {
      const at = S.mode === 'stop' && (S.at === 'drawer' || S.at === 'load'); if (at && S.k > .35 && !D.goal) pull(true); if (!at && D.goal) { off += dt; if (off > .15) pull(false); } else off = 0;
      if (D.k !== D.goal) { D.k = clamp(D.k + Math.sign(D.goal - D.k) * dt / .75, 0, 1); place(); }
      if (H.n) {
        H.k = clamp(H.k + (H.goal ? 1 : -1) * dt / .62, 0, 1); const g = groups[H.n], e = ease(H.k), cd = H.i > 8, dist = (cam.aspect < 1 ? .46 : .36) * (cd ? 1.12 : 1); rest(H.n);
        v2.set(0, cd ? .030 : .026, -dist).applyQuaternion(cam.quaternion).add(cam.position); g.position.lerpVectors(v1, v2, e); g.position.y += Math.sin(e * Math.PI) * .05;
        q1.copy(cam.quaternion).multiply(RX.setFromAxisAngle(ax, Math.PI / 2 - S.my * .16 - .10)).multiply(q2.setFromAxisAngle(v3.set(0, 0, 1), S.mx * .34 + (calm ? 0 : Math.sin(t * .8) * .05))).multiply(q2.setFromAxisAngle(up, -g.userData.r)); g.quaternion.identity().slerp(q1, e); each(H.n, o => o.material.userData.hi && (o.material.userData.hi.value = e * 1.1));
        if (H.k <= 0 && !H.goal) { g.quaternion.identity(); each(H.n, o => { o.renderOrder = 0; o.material.userData.hi && (o.material.userData.hi.value = 0); }); H.n = null; place(); }
      }
      for (const [o, n, m] of [[door, 'tapedoor', .62], [lid, 'cdlid', -1.12]]) { if (o.a !== o.goal || o.a) { o.a = lerp(o.a, o.goal, 1 - Math.exp(-dt * 9)); if (Math.abs(o.a - o.goal) < .003) o.a = o.goal; hinge(n, o.a * m); } }
      if (C.on) carried(dt); if (S.at === 'load' && !C.on && !busy && S.k >= 1) go('drawer');
      if (old.visible) { q1.copy(RY).multiply(RX.setFromAxisAngle(ax, door.a * .62)); old.position.set(0, .0135, -.0088).applyQuaternion(q1).add(groups.tapedoor.userData.p); const o_ = C.mode === 'in' ? ease(C.out || 0) : 0; v2.set(0, 1, 0).applyQuaternion(q1); old.position.addScaledVector(v2, o_ * .16).addScaledVector(front, o_ * o_ * .22); old.quaternion.copy(q1); old.scale.setScalar(1 - .9 * clamp(o_ * 4 - 3, 0, 1)); if (!C.on && door.a === 0) old.visible = false; }
      if (cass.visible && !C.on) {   // the tape rides in the pocket of the door
        const a = door.a * .62; q1.copy(RY).multiply(RX.setFromAxisAngle(ax, a)); cass.position.set(0, .0135, -.0088).applyQuaternion(q1).add(groups.tapedoor.userData.p); if (drop) { const e = 1 - ease(clamp(drop.k, 0, 1)); v2.set(0, 1, 0).applyQuaternion(q1); cass.position.addScaledVector(v2, Math.min(e, .4) * .22 + Math.max(0, e - .4) * .10).addScaledVector(front, Math.max(0, e - .4) * .34); cass.position.x -= Math.max(0, e - .4) * .10; q1.multiply(RX.setFromAxisAngle(ax, -Math.max(0, e - .4) * .8)); } cass.quaternion.copy(q1); if (!drop && door.a === 0) cass.visible = false; }
      const sp = snd.playing && inn > 8 ? 7 : 0; spin = lerp(spin, sp, 1 - Math.exp(-dt * (sp ? 3 : .7))); if (lid.a > .01 && spin > .01 && !busy) groups.disc.rotation.y -= spin * dt;
      key.bk4p = snd.playing ? .8 : 0; for (let i = 0; i < 6; i++) { const n = 'bk' + i, w = Math.max(key[n] || 0, i === 4 ? key.bk4p : 0, i === 5 && rec ? .8 : 0), g = groups[n]; g.userData.w = lerp(g.userData.w || 0, w, 1 - Math.exp(-dt * 22)); if (g.userData.w > .001 || w) g.position.copy(g.userData.p).addScaledVector(nrm, -.0030 * g.userData.w); }
    },
  };
}
