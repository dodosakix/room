// What the room sounds like. Real recordings (all free to use, from freesound.org) wherever there is one, a few small synthesized ones where there is not.
// Nothing plays until the visitor does something.
import { ALBUMS, STATIONS, songs, stationURL } from './music.js';
const hz = m => 440 * 2 ** ((m - 69) / 12), clip = v => Math.min(1, Math.max(0, v)), rnd = (a, b) => a + Math.random() * (b - a);

const hiss = n => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return d; };
export class Sound {
  constructor() { this.white = hiss(96000); this.calm = ms => new Promise(r => setTimeout(r, ms)); this.ctx = null; this.on = true; this.playing = false; this.track = -1; this.song = 0; this.station = 0; this.ph = false; this.pack = null; this.buf = {}; this.loops = {}; this.ear = { p: [0, 0, 0], r: [1, 0, 0] }; this.say = () => { }; this.changed = () => { }; }

  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6;
    this.master.connect(lim).connect(c.destination); this.fx = c.createGain(); this.fx.gain.value = 2.5; this.fx.connect(this.master);   // small sounds sit on their own, louder bus
    this.sm = c.createGain(); this.sm.gain.value = 1.15; this.sm.connect(this.master);
    // a small dorm-room reverb
    const n = c.sampleRate * 1.6 | 0, part = ch => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; return d; };
    this.rev = c.createConvolver(); (async () => { await this.calm(3200); const a = part(); await this.calm(0); const b = part(); await this.calm(0); const ir = c.createBuffer(2, n, c.sampleRate); ir.copyToChannel(a, 0); ir.copyToChannel(b, 1); this.rev.buffer = ir; })(); const rg = c.createGain(); rg.gain.value = .22; this.rev.connect(rg).connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const w = this.white ||= hiss(96000), d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i += w.length) d.set(w.subarray(0, Math.min(w.length, d.length - i)), i); }
    // music bus: a worn tape wobbles a little and loses its top end, a disc does neither, a radio is narrower
    this.bus = c.createGain(); this.bus.gain.value = 0; const wd = this.wow = c.createDelay(.05), lf = c.createOscillator(), lg = this.wob = c.createGain(); wd.delayTime.value = .012; lf.frequency.value = .62; lg.gain.value = .0005; lf.connect(lg).connect(wd.delayTime); lf.start();
    const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200; const hp = this.hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; const mg = this.mg = c.createGain(); mg.gain.value = 1; this.mp = c.createStereoPanner();
    this.bus.connect(wd).connect(lp).connect(hp).connect(mg).connect(this.mp).connect(this.master); mg.connect(this.rev);
    this.an = c.createAnalyser(); this.an.fftSize = 64; mg.connect(this.an);
    this.calm(700).then(() => this.room()); this.calm(1800).then(() => this.fetchPack());   // the door is opening: everything that is not heard yet can wait a moment
  }
  mute(on) { this.on = on; if (this.ctx) this.master.gain.setTargetAtTime(on ? .8 : 0, this.ctx.currentTime, .05); this.quiet?.(!on); }

  // ---- the recordings
  fetchPack() { return this.pk ??= fetch('tex/snd.json').then(r => r.json()).then(j => this.pack = j).catch(() => { }); }
  need(n) {
    const e = this.pack?.[n]; if (!e || !this.ctx) return null; if (this.buf[n]) return this.buf[n]; const q = atob(e[2]), u = new Uint8Array(q.length); for (let i = 0; i < u.length; i++) u[i] = q.charCodeAt(i);
    return this.buf[n] = this.ctx.decodeAudioData(u.buffer).then(b => { if (!e[1]) return this.buf[n] = b; const sr = b.sampleRate, x = Math.min(sr * .25 | 0, b.length >> 2), L = b.length - x, o = this.ctx.createBuffer(1, L, sr), s = b.getChannelData(0), d = o.getChannelData(0); for (let i = 0; i < L; i++) { const k = i < x ? i / x : 1; d[i] = i < x ? s[i] * Math.sqrt(k) + s[L + i] * Math.sqrt(1 - k) : s[i]; } return this.buf[n] = o; });   // loops are joined at the ends
  }
  spot(at) { if (!at) return [0, 1]; const v = [at.x - this.ear.p[0], at.y - this.ear.p[1], at.z - this.ear.p[2]], d = Math.hypot(...v) || 1e-3; return [clip((v[0] * this.ear.r[0] + v[1] * this.ear.r[1] + v[2] * this.ear.r[2]) / d * .5 + .5) * 1.5 - .75, 1.25 / (1 + (d / 1.9) ** 2)]; }
  play1(n, o = {}) {   // one recording once. p loudness, r speed, at a place in the room, when seconds from now, from and dur a part of it
    if (!this.ctx) return false; const b = this.need(n); if (!b) return false; if (b.then) { b.then(() => this.play1(n, o)); return true; }
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), [pan, near] = this.spot(o.at), t = c.currentTime + (o.when || 0); s.buffer = b; s.playbackRate.value = (o.r || 1) * (o.exact ? 1 : rnd(.97, 1.03)); g.gain.value = (o.p ?? 1) * this.pack[n][0] * near; p.pan.value = pan; s.connect(g).connect(p).connect(this.sm); g.connect(this.rev); s.start(t, o.from || 0, o.dur ? o.dur : undefined); if (o.dur) { g.gain.setValueAtTime(g.gain.value, t + o.dur * .7); g.gain.linearRampToValueAtTime(0, t + o.dur); } return s;
  }
  loop(n, on, o = {}) {   // something that goes on: the fan, Leo typing, the air outside
    const k = o.id || n; let l = this.loops[k]; if (!on) { if (l) { delete this.loops[k]; const t = this.ctx.currentTime; l.g?.gain.setTargetAtTime(0, t, (o.fade || .4) / 3); l.s?.stop(t + (o.fade || .4) * 2); l.off = 1; } return; }
    if (l) { Object.assign(l.o, o); return; } if (!this.ctx) return; const b = this.need(n); if (!b) return; l = this.loops[k] = { o: { ...o }, n }; const go = b => { if (l.off) return; const c = this.ctx, s = l.s = c.createBufferSource(), g = l.g = c.createGain(), p = l.p = c.createStereoPanner(); s.buffer = b; s.loop = true; s.playbackRate.value = l.o.r || 1; g.gain.value = 0; s.connect(g).connect(p).connect(this.sm); if (l.o.wet !== 0) g.connect(this.rev); s.start(0, Math.random() * b.duration); }; b.then ? b.then(go) : go(b);
  }
  hear(cam) {            // called every frame: where the ears are, so things sound from where they stand
    const e = cam.matrixWorld.elements, m = this.ear; m.p[0] = e[12]; m.p[1] = e[13]; m.p[2] = e[14]; m.r[0] = e[0]; m.r[1] = e[1]; m.r[2] = e[2]; if (!this.ctx) return; const t = this.ctx.currentTime; if (t - (this.ht || 0) < .05) return; this.ht = t;
    for (const k in this.loops) { const l = this.loops[k]; if (!l.g) continue; const [pan, near] = this.spot(l.o.at); l.g.gain.setTargetAtTime((l.o.p ?? 1) * this.pack[l.n][0] * near, t, .12); l.p.pan.setTargetAtTime(pan, t, .08); if (l.o.r) l.s.playbackRate.setTargetAtTime(l.o.r, t, .1); }
    if (this.box) { const [pan, near] = this.ph ? [0, 1] : this.spot(this.box); this.mp.pan.setTargetAtTime(pan * .6, t, .1); this.mg.gain.setTargetAtTime((this.ph ? .55 : .35 + .75 * Math.min(near, 1)) * (this.duck || 1), t, .15); }
  }

  // ---- building blocks
  env(g, t, a, p, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  osc(f, t, d, p = .2, type = 'sine', a = .004, out = this.fx, wet = 1) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); this.env(g, t, a, p, d); o.connect(g).connect(out); if (wet && out === this.fx) g.connect(this.rev); o.start(t); o.stop(t + a + d + .05); return o;
  }
  hiss(t, d, p, type, f, q = 1, a = .002, out = this.fx) {
    if (out === this.fx) p *= d < .06 ? 3.4 : d < .2 ? 2.2 : 1.35;   // short filtered noise loses most of its energy
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; this.env(g, t, a, p, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + a + d + .05); return b;
  }
  room() { // very quiet air, so silence is not digital
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = 240; g.gain.value = .012; s.connect(b).connect(g).connect(this.master); s.start();
  }

  // ---- one-shots. every thing in the room has a recording of its own
  chain(on) { this.play1('chain', { r: on ? 1 : .92 }) || this.blip(1800); }
  blip(f = 1800) { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .018, .3, 'bandpass', f, 3); this.osc(f / 9, t, .04, .26, 'triangle'); }
  click(f = 1800) { this.play1('mouse', { r: clip((f - 900) / 1800) * .5 + .8, p: .7 }) || this.blip(f); }
  shutter() { this.play1('shutter'); }
  thud(p = .4) { this.play1('thump', { p: Math.min(1, p * 1.7), r: rnd(.9, 1.15) }); }
  knock() { this.play1('knock'); }
  paper() { this.play1(Math.random() < .6 ? 'paper' : 'crinkle', { r: rnd(.9, 1.15), p: .8 }); }
  brew(at) { this.play1('coffee', { at, p: 1.1 }); }
  wave() { this.play1('spoon', { p: .8 }); if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t + .2, 2.6, .12, 'bandpass', 380, .6, .9); b.frequency.linearRampToValueAtTime(1500, t + 1.0); b.frequency.linearRampToValueAtTime(300, t + 3.2); }
  air(v) {   // paper in the wind
    if (!this.ctx || !v && !this.aw) return; const c = this.ctx, t = c.currentTime; if (!this.aw) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = .8; g.gain.value = 0; s.connect(b).connect(g).connect(this.fx); s.start(); this.aw = { b, g }; }
    this.aw.g.gain.setTargetAtTime(v ? Math.min(.06, .006 + .011 * v * v) : 0, t, .08); this.aw.b.frequency.setTargetAtTime(380 + v * 430, t, .1);
  }
  whoosh() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, 1.4, .07, 'bandpass', 520, .7, .3); }
  foot() { const k = this.fk = ((this.fk || 0) + 1) % 4; k % 2 ? this.play1('step', { r: rnd(.88, 1.1), p: .55 }) : this.play1('foot', { from: k ? .05 : .72, dur: .5, r: rnd(.9, 1.1), p: .55 }); }
  horn() { this.play1('horn', { exact: 1, p: .9 }); }
  siren(at) { this.play1('siren', { r: 1.3, p: .8, at }); }
  scratch() { if (!this.ctx) return; const t = this.ctx.currentTime; if (t - (this.ls || 0) < .07) return; this.ls = t; this.play1('scribble', { from: rnd(.05, 1), dur: .11, p: .5 }); }
  // the car: a real Dodge V8 at six engine speeds (see tex/v8.json), blended by revs, and the way it starts
  v8() { return this.vp ??= fetch('tex/v8.json').then(r => r.json()).then(async j => ({ rpm: j.rpm, rms: j.rms, start: j.start && await this.ctx.decodeAudioData(Uint8Array.from(atob(j.start), c => c.charCodeAt(0)).buffer).catch(() => null), b: j.d.map(d => { const q = atob(d), n = q.length, b = this.ctx.createBuffer(1, n, j.rate), o = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = (q.charCodeAt(i) - 128) / 127; o[i] = Math.sign(v) * (256 ** Math.abs(v) - 1) / 255; } return b; }) })); }
  motor(on) {
    if (!this.ctx) return; const c = this.ctx;
    if (on && !this.mo) { const m = this.mo = {}; this.v8().then(v => { if (this.mo !== m) return; const t = c.currentTime, lp = m.lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), out = m.out = c.createGain(), w = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.Q.value = .4; hp.type = 'highpass'; hp.frequency.value = 45; out.gain.value = 0; w.gain.value = .5; m.v = v; m.s = v.b.map(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(lp); s.start(t, Math.random() * b.duration); return { s, g }; }); lp.connect(hp).connect(out).connect(this.master); out.connect(w).connect(this.rev); m.t0 = t; if (v.start) { const s = c.createBufferSource(), g = m.st = c.createGain(); s.buffer = v.start; g.gain.value = .62; s.connect(g).connect(this.master); g.connect(w); s.start(t); m.t0 = t + .95; }
      const q = m.q = c.createGain(); q.gain.value = 0; q.connect(this.master); q.connect(this.rev); Promise.resolve(this.need('screech')).then(b => { if (!b || this.mo !== m) return; const n = m.n = c.createBufferSource(); n.buffer = b; n.loop = true; n.connect(q); n.start(0, Math.random()); }); m.ready = true; }).catch(() => { }); }
    else if (!on && this.mo) { const m = this.mo, t = c.currentTime; this.mo = null; if (m.ready) { m.st?.gain.setTargetAtTime(0, t, .1); m.out.gain.setTargetAtTime(0, t, .18); m.q.gain.setTargetAtTime(0, t, .05); for (const { s } of m.s) { s.playbackRate.setTargetAtTime(s.playbackRate.value * .55, t, .25); s.stop(t + 1.2); } m.n?.stop(t + .4); } }
  }
  vroom(rpm, load, slip) {   // rpm, how far the pedal is down, how much the tyres slide
    const m = this.mo; if (!m?.ready) return; const t = this.ctx.currentTime, R = m.v.rpm, x = Math.log(rpm), l = R.map(Math.log); m.s.forEach(({ s, g }, i) => { const a = i ? clip((x - l[i - 1]) / (l[i] - l[i - 1])) : 1, b = i < R.length - 1 ? clip((l[i + 1] - x) / (l[i + 1] - l[i])) : 1, k = Math.sin(Math.min(a, b) * Math.PI / 2); s.playbackRate.setTargetAtTime(rpm / R[i], t, .018); g.gain.setTargetAtTime(k * .5 / m.v.rms[i], t, .025); });
    m.lp.frequency.setTargetAtTime(650 + load * 3600 + rpm * .45, t, .05); { const up = Math.max(clip((t - m.t0) / 1.1), load > .5 ? clip((t - m.t0 + .6) / .4) : 0); m.out.gain.setTargetAtTime((.16 + .11 * load + .000012 * rpm) * up, t, .06); if (m.st && load > .5 && up > .3) { m.st.gain.setTargetAtTime(0, t, .12); m.st = null; } }   // first the starter, then the engine is yours m.q.gain.setTargetAtTime(slip > .14 ? .55 * slip * slip : 0, t, .06); m.n?.playbackRate.setTargetAtTime(.92 + .22 * slip + .03 * Math.sin(t * 7.1), t, .05);
  }
  crackle(n = 1) { if (!this.ctx || !this.mo) return; const t = this.ctx.currentTime; for (let i = 0; i < n; i++) { const s = t + i * (.05 + Math.random() * .07), p = .6 - i * .10; this.hiss(s, .05, .20 * p, 'lowpass', 900 + Math.random() * 900, .8, .001); const o = this.osc(150 + Math.random() * 40, s, .06, .30 * p, 'triangle', .001); o.frequency.exponentialRampToValueAtTime(62, s + .05); } }
  bub(t0, n, span, p = .05) { for (let i = 0; i < n; i++) { const s = t0 + Math.random() * span, f = 260 + Math.random() * 620, o = this.osc(f, s, .07, p * (.4 + Math.random() * .8), 'sine', .005); o.frequency.exponentialRampToValueAtTime(f * (1.5 + Math.random() * .8), s + .06); } }
  pour() { if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t, 2.9, .13, 'bandpass', 900, .55, .5); b.frequency.linearRampToValueAtTime(260, t + 2.9); this.bub(t + .1, 26, 2.8, .06); }
  floodOn() { if (!this.ctx) return; this.play1('slurpfill', { p: 1.4 }); const t = this.ctx.currentTime, b = this.hiss(t, 10, .12, 'lowpass', 300, .5, 2.2); b.frequency.linearRampToValueAtTime(900, t + 4); b.frequency.linearRampToValueAtTime(240, t + 10); setTimeout(() => this.loop('under', true, { p: 1.2 }), 4600); }
  drain() { this.loop('under', false, { fade: 1.6 }); this.play1('drain', { p: 1.4 }); }
  pop() { this.play1('fropen'); }
  shut() { this.play1('frshut'); }
  bell(f = 1180) { this.play1('bell', { r: f / 1180, p: .7 }); }

  // plucked string (Karplus-Strong), rendered once per pitch
  pluck(m, when = 0, p = .5) {
    if (!this.ctx) return; const c = this.ctx, sr = c.sampleRate; this.ks ??= {};
    if (!this.ks[m]) { const f = hz(m), N = Math.round(sr / f), L = sr * 2.6 | 0, b = c.createBuffer(1, L, sr), d = b.getChannelData(0); let prev = 0; for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev * .45 + r * .55; d[i] = prev; } for (let i = N; i < L; i++) d[i] = (d[i - N] * .5 + d[i - N + (i > N ? -1 : 0) + (i > N ? 0 : 0)] * .5) * .9962; let mx = 0; for (let i = 0; i < L; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] *= .9 / mx * Math.min(1, (L - i) / 4000); this.ks[m] = b; }
    const s = c.createBufferSource(), g = c.createGain(), bq = c.createBiquadFilter(); bq.type = 'peaking'; bq.frequency.value = 210; bq.gain.value = 5; s.buffer = this.ks[m]; g.gain.value = p * .72; s.connect(bq).connect(g).connect(this.master); g.connect(this.rev); s.start(c.currentTime + when);
  }
  strum(st) { return this.play1('strum', { r: 2 ** (st / 12), exact: 1, p: 1 }); }
  key(m) { if (this.play1('toypiano', { r: 2 ** ((m - 60) / 12), exact: 1, p: .9 })) return; if (!this.ctx) return; const t = this.ctx.currentTime, f = hz(m); this.osc(f, t, .9, .20, 'triangle', .004); this.osc(f * 2, t, .45, .07, 'sine', .004); }

  // ---- the boombox. a tape or a disc plays half a minute of every song on it, one after the other, from Apple's official previews. with nothing in it, it is a radio
  get kind() { return this.track < 0 ? 'radio' : this.track > 8 ? 'cd' : 'tape'; }
  tone() { if (!this.ctx) return; const t = this.ctx.currentTime, k = this.kind, ph = this.ph; this.lp.frequency.setTargetAtTime(ph ? 9000 : k === 'cd' ? 15000 : k === 'tape' ? 7000 : 8200, t, .08); this.hp.frequency.setTargetAtTime(ph ? 300 : k === 'cd' ? 45 : k === 'tape' ? 70 : 110, t, .08); this.wob.gain.setTargetAtTime(k === 'tape' ? .00055 : 0, t, .1); }
  phones(on = !this.ph) { this.ph = on; this.tone(); }
  player(url, { live, onend, onfail }) {
    this.halt(); const a = this.el = new Audio(); a.crossOrigin = 'anonymous'; a.preload = 'auto'; a.src = url; const n = this.ctx.createMediaElementSource(a); n.connect(this.bus); this.src = n; a.onended = () => { if (this.el === a) onend?.(); }; a.onerror = () => { if (this.el === a) onfail?.(); };
    a.play().catch(() => { if (this.el === a) onfail?.(); }); return a;
  }
  halt() { const a = this.el; if (!a) return; this.el = null; a.onended = a.onerror = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch { } this.src?.disconnect(); this.src = null; }
  play(on = !this.playing) {
    if (!this.ctx) return; const t = this.ctx.currentTime, tk = this.token = (this.token || 0) + 1; this.playing = on; this.tone(); this.bus.gain.cancelScheduledValues(t); this.bus.gain.setTargetAtTime(on ? .95 : 0, t, on ? .03 : .06);
    if (!on) { this.halt(); this.loop('hiss', false, { fade: .3 }); this.loop('static', false, { fade: .2 }); this.title = ''; this.changed(); return; }
    this.t0 = t; if (this.kind !== 'tape') this.loop('hiss', false, { fade: .3 }); if (this.kind !== 'radio') this.loop('static', false, { fade: .2 }); this.kind === 'radio' ? this.tune(this.station) : this.album(tk);
  }
  async album(tk) {
    const i = this.track, tape = i < 9; if (tape) this.loop('hiss', true, { p: .55, at: this.box }); this.title = ''; this.changed(); let l = null; try { l = await songs(i); } catch { } if (tk !== this.token) return; if (!l?.length) { this.say('nomusic'); this.title = 'no signal'; this.changed(); return; }
    this.list = l; this.song = (this.song % l.length + l.length) % l.length; const next = () => { if (tk !== this.token) return; const s = l[this.song]; this.title = s.n; this.t0 = this.ctx.currentTime; this.changed(); let bad = 0; this.player(s.u, { onend: () => { this.song = (this.song + 1) % l.length; this.title = ''; if (tape) this.loop('hiss', true, { p: 1 }); setTimeout(() => { if (tape) this.loop('hiss', true, { p: .55 }); next(); }, tape ? 1500 : 700); }, onfail: () => { if (bad++) return; this.song = (this.song + 1) % l.length; if ((this.fails = (this.fails || 0) + 1) > 3) { this.fails = 0; this.say('nomusic'); return; } setTimeout(next, 300); } }); };
    next();
  }
  skip(d) { if (!this.playing) return; if (this.kind === 'radio') return this.tune(this.station + d, 1); this.song += d; this.play1(this.kind === 'tape' ? 'rewind' : 'card', { p: .7, dur: 1, at: this.box }); this.halt(); const tk = ++this.token; this.title = ''; this.changed(); setTimeout(() => tk === this.token && this.album(tk), this.kind === 'tape' ? 950 : 150); }
  tune(i, noisy) {      // a real station, live
    i = this.station = (i + STATIONS.length) % STATIONS.length; const st = STATIONS[i], tk = this.token = (this.token || 0) + 1; this.halt(); this.title = 'tuning'; this.changed(); this.loop('static', true, { p: .5, at: this.box }); this.t0 = this.ctx.currentTime;
    const urls = [...st.u], go = async () => { if (tk !== this.token) return; let u = urls.shift(); if (!u && st.id && !st.asked) { st.asked = 1; u = await stationURL(st.id).catch(() => null); if (tk !== this.token) return; } if (!u) { this.loop('static', false, { fade: .3 }); this.title = 'no signal'; this.changed(); this.say('noradio'); return; } let ok = false; const a = this.player(u, { live: 1, onfail: () => { if (!ok) go(); }, onend: go }); a.onplaying = () => { if (tk !== this.token) return; ok = true; this.loop('static', false, { fade: .7 }); this.title = st.n; this.changed(); }; setTimeout(() => { if (!ok && this.el === a) go(); }, 9000); };
    setTimeout(go, noisy ? 350 : 80);
  }
  load(i, on = true) { if (i !== this.track) this.song = 0; this.track = i; if (this.ctx) this.play(on); }
  name() { return this.kind === 'radio' ? STATIONS[this.station].n : ALBUMS[this.track].t; }
  artist() { return this.kind === 'radio' ? '' : ALBUMS[this.track].not ? 'Harry Belafonte' : ALBUMS[this.track].a; }
  get freq() { return this.kind === 'radio' ? STATIONS[this.station].f.toFixed(1) : ''; }
  drawer(out) { this.play1(out ? 'dropen' : 'drshut'); }
  roll(up) { this.play1(up ? 'blup' : 'bldown', { dur: up ? 0 : 1.7, p: .8 }); }
  clack(k = 1) { this.play1(k > .9 ? 'deck' : 'press', { p: Math.min(1, k), dur: k > .9 ? 0 : .35, at: this.box }); }
  slide() { this.play1('tapein', { dur: .7, at: this.box }); }
  level() { if (!this.an || !this.playing) return 0; const a = this.lv ??= new Uint8Array(32); this.an.getByteFrequencyData(a); let s = 0; for (let i = 0; i < 12; i++) s += a[i]; return s / 12 / 255; }
}
