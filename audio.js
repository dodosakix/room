// Every sound in the room is synthesized here. Nothing plays until the visitor pulls the lamp chain.
import { Band, TRACKS } from './music.js';
const hz = m => 440 * 2 ** ((m - 69) / 12), clip = v => Math.min(1, Math.max(0, v));

export class Sound {
  constructor() { this.ctx = null; this.on = true; this.playing = false; this.track = new Date().getMonth() === 11 ? 5 : 1; this.tracks = TRACKS; this.ph = false; }

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6;
    this.master.connect(lim).connect(c.destination); this.fx = c.createGain(); this.fx.gain.value = 2.5; this.fx.connect(this.master);   // small sounds sit on their own, louder bus
    // a small dorm-room reverb
    const n = c.sampleRate * 1.6, ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.rev.connect(rg).connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // music bus: a worn tape wobbles a little and loses its top end, a disc does neither
    this.bus = c.createGain(); this.bus.gain.value = 0; const wd = this.wow = c.createDelay(.05), lf = c.createOscillator(), lg = this.wob = c.createGain(); wd.delayTime.value = .012; lf.frequency.value = .62; lg.gain.value = .0007; lf.connect(lg).connect(wd.delayTime); lf.start();
    const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; const hp = this.hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; const mg = this.mg = c.createGain(); mg.gain.value = 1;
    this.bus.connect(wd).connect(lp).connect(hp).connect(mg).connect(this.master); mg.connect(this.rev); this.band = new Band(c, this.bus, this.noise);
    this.an = c.createAnalyser(); this.an.fftSize = 64; mg.connect(this.an);
    this.room();
  }
  mute(on) { this.on = on; if (this.ctx) this.master.gain.setTargetAtTime(on ? .8 : 0, this.ctx.currentTime, .05); }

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

  // ---- one-shots
  chain(on) { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < 5; i++) this.hiss(t + i * .016, .02, .05, 'bandpass', 5200 + i * 300, 6); this.hiss(t + .10, .03, .24, 'bandpass', on ? 2100 : 1500, 3); this.osc(on ? 190 : 150, t + .10, .05, .25, 'triangle'); }
  click(f = 1800) { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .018, .3, 'bandpass', f, 3); this.osc(f / 9, t, .04, .26, 'triangle'); }
  shutter() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .02, .5, 'bandpass', 3000, 2); this.hiss(t + .07, .03, .35, 'bandpass', 2000, 2); for (let i = 0; i < 9; i++) this.hiss(t + .32 + i * .035, .012, .09, 'bandpass', 3600, 8); }
  squeak(b = 620, n = 2) { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < n; i++) { const o = this.osc(b, t + i * .17, .11, .16, 'triangle', .01); o.frequency.exponentialRampToValueAtTime(b * 1.9, t + i * .17 + .05); o.frequency.exponentialRampToValueAtTime(b * 1.1, t + i * .17 + .12); } }
  chirp() { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < 3; i++) { const o = this.osc(2600, t + i * .12, .07, .10, 'sine', .006); o.frequency.exponentialRampToValueAtTime(3900 - i * 240, t + i * .12 + .05); } }
  thud(p = .4) { if (!this.ctx) return; const t = this.ctx.currentTime; const o = this.osc(130, t, .12, p, 'sine'); o.frequency.exponentialRampToValueAtTime(58, t + .1); this.hiss(t, .03, p * .3, 'lowpass', 900); }
  knock() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const [d, p] of [[0, .5], [.17, .42], [.33, .55]]) { const o = this.osc(182, t + d, .07, p, 'sine', .002); o.frequency.exponentialRampToValueAtTime(96, t + d + .06); this.hiss(t + d, .02, p * .5, 'bandpass', 900, 1.5); } }
  ding() { if (!this.ctx) return; const t = this.ctx.currentTime; [2093, 4186, 6279].forEach((f, i) => this.osc(f, t, 1.4 - i * .35, .16 / (i + 1))); }
  hum(d) { if (!this.ctx) return; const t = this.ctx.currentTime; for (const [f, p] of [[100, .10], [200, .05], [301, .025]]) { const o = this.osc(f, t, .1, p, 'sawtooth', .15, this.fx, 0); o.stop(t + d); } this.hiss(t, d, .03, 'bandpass', 700, .7, .2); }
  brew() { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < 22; i++) { const s = t + .25 + i * .15 + Math.random() * .08, o = this.osc(420 + Math.random() * 500, s, .05, .05, 'sine', .004); o.frequency.exponentialRampToValueAtTime(900 + Math.random() * 700, s + .05); } this.hiss(t, 3.4, .03, 'bandpass', 1300, .8, .6); }
  engine() { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.osc(62, t, 1.1, .20, 'sawtooth', .05); o.frequency.linearRampToValueAtTime(140, t + .35); o.frequency.linearRampToValueAtTime(70, t + 1.0); this.hiss(t, 1.0, .06, 'lowpass', 500, 1, .1); }
  wave() { if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t, 2.6, .22, 'bandpass', 380, .6, .9); b.frequency.linearRampToValueAtTime(1500, t + 1.0); b.frequency.linearRampToValueAtTime(300, t + 3.2); }
  whoosh() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, 2.4, .09, 'bandpass', 520, .7, .5); }
  paper() { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < 4; i++) this.hiss(t + i * .05, .05, .07, 'bandpass', 3000 + Math.random() * 2500, 1.2); }
  foot() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .06, .085, 'lowpass', 420 + Math.random() * 160, .8, .006); this.osc(74, t, .06, .11, 'sine', .004, this.fx, 0); }
  horn() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const f of [349, 440]) for (const [o, d] of [[0, .13], [.20, .30]]) { this.osc(f, t + o, d, .06, 'sawtooth', .012, this.fx, 1); this.osc(f * 2.004, t + o, d, .025, 'square', .012, this.fx, 0); } }
  siren() { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.osc(620, t, 1.5, .10, 'triangle', .05); for (let i = 0; i < 3; i++) { o.frequency.linearRampToValueAtTime(1240, t + .25 + i * .5); o.frequency.linearRampToValueAtTime(620, t + .5 + i * .5); } }
  scratch() { if (!this.ctx) return; const t = this.ctx.currentTime; if (t - (this.ls || 0) < .05) return; this.ls = t; this.hiss(t, .05, .025, 'bandpass', 2600 + Math.random() * 900, 2, .008); }
  // the car: a real V8, recorded at five engine speeds' worth (see tex/v8.json), blended by revs
  v8() { return this.vp ??= fetch('tex/v8.json').then(r => r.json()).then(j => ({ rpm: j.rpm, rms: j.rms, b: j.d.map(d => { const q = atob(d), n = q.length, b = this.ctx.createBuffer(1, n, j.rate), o = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = (q.charCodeAt(i) - 128) / 127; o[i] = Math.sign(v) * (256 ** Math.abs(v) - 1) / 255; } return b; }) })); }
  motor(on) {
    if (!this.ctx) return; const c = this.ctx;
    if (on && !this.mo) { const m = this.mo = {}; this.v8().then(v => { if (this.mo !== m) return; const t = c.currentTime, lp = m.lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), out = m.out = c.createGain(), w = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.Q.value = .4; hp.type = 'highpass'; hp.frequency.value = 45; out.gain.value = 0; w.gain.value = .5; m.v = v; m.s = v.b.map(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(lp); s.start(t, Math.random() * b.duration); return { s, g }; }); lp.connect(hp).connect(out).connect(this.master); out.connect(w).connect(this.rev);
      const n = m.n = c.createBufferSource(), q = m.q = c.createGain(); n.buffer = this.noise; n.loop = true; q.gain.value = 0; m.f = [[1040, 13, 1], [1590, 16, .55], [430, 1.2, .16]].map(([f, Q, k]) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q; g.gain.value = k; n.connect(b).connect(g).connect(q); return b; }); n.start(t, Math.random()); q.connect(this.master); q.connect(this.rev); m.ready = true; }).catch(() => { }); }
    else if (!on && this.mo) { const m = this.mo, t = c.currentTime; this.mo = null; if (m.ready) { m.out.gain.setTargetAtTime(0, t, .18); m.q.gain.setTargetAtTime(0, t, .05); for (const { s } of m.s) { s.playbackRate.setTargetAtTime(s.playbackRate.value * .55, t, .25); s.stop(t + 1.2); } m.n.stop(t + .4); } }
  }
  vroom(rpm, load, slip) {   // rpm, how far the pedal is down, how much the tyres slide
    const m = this.mo; if (!m?.ready) return; const t = this.ctx.currentTime, R = m.v.rpm, x = Math.log(rpm), l = R.map(Math.log); m.s.forEach(({ s, g }, i) => { const a = i ? clip((x - l[i - 1]) / (l[i] - l[i - 1])) : 1, b = i < R.length - 1 ? clip((l[i + 1] - x) / (l[i + 1] - l[i])) : 1, k = Math.sin(Math.min(a, b) * Math.PI / 2); s.playbackRate.setTargetAtTime(rpm / R[i], t, .018); g.gain.setTargetAtTime(k * .5 / m.v.rms[i], t, .025); });
    m.lp.frequency.setTargetAtTime(650 + load * 3600 + rpm * .45, t, .05); m.out.gain.setTargetAtTime(.16 + .11 * load + .000012 * rpm, t, .06); m.q.gain.setTargetAtTime(slip > .12 ? 1.6 * slip * slip : 0, t, .05); const w = 1 + .05 * Math.sin(t * 9.1) + .03 * Math.sin(t * 23.7); m.f[0].frequency.setTargetAtTime(1040 * w * (.9 + .2 * slip), t, .03); m.f[1].frequency.setTargetAtTime(1590 * w * (.92 + .16 * slip), t, .03);
  }
  crackle(n = 1) { if (!this.ctx || !this.mo) return; const t = this.ctx.currentTime; for (let i = 0; i < n; i++) { const s = t + i * (.05 + Math.random() * .07), p = .6 - i * .10; this.hiss(s, .05, .20 * p, 'lowpass', 900 + Math.random() * 900, .8, .001); const o = this.osc(150 + Math.random() * 40, s, .06, .30 * p, 'triangle', .001); o.frequency.exponentialRampToValueAtTime(62, s + .05); } }
  bub(t0, n, span, p = .05) { for (let i = 0; i < n; i++) { const s = t0 + Math.random() * span, f = 260 + Math.random() * 620, o = this.osc(f, s, .07, p * (.4 + Math.random() * .8), 'sine', .005); o.frequency.exponentialRampToValueAtTime(f * (1.5 + Math.random() * .8), s + .06); } }
  pour() { if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t, 2.9, .13, 'bandpass', 900, .55, .5); b.frequency.linearRampToValueAtTime(260, t + 2.9); this.bub(t + .1, 26, 2.8, .06); }
  floodOn() { if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t, 10, .16, 'lowpass', 300, .5, 2.2); b.frequency.linearRampToValueAtTime(900, t + 4); b.frequency.linearRampToValueAtTime(240, t + 10); this.bub(t + 2.5, 70, 9, .045); }
  drain() { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.osc(210, t, 2.4, .07, 'sawtooth', .3); o.frequency.linearRampToValueAtTime(70, t + 1.4); o.frequency.linearRampToValueAtTime(150, t + 2.5); this.bub(t, 40, 2.4, .08); this.hiss(t, 2.6, .12, 'bandpass', 520, .8, .4); }
  pop() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .09, .22, 'lowpass', 700, .8, .02); const o = this.osc(92, t + .03, .12, .2, 'sine', .01); o.frequency.exponentialRampToValueAtTime(150, t + .12); if (!this.fr) { const c = this.ctx, a = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); a.type = 'triangle'; a.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; g.gain.setTargetAtTime(.10, t + .1, .4); a.connect(f).connect(g).connect(this.master); a.start(); this.fr = { a, g }; } }
  shut() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t + .22, .07, .13, 'lowpass', 520, .8, .004); const o = this.osc(110, t + .22, .12, .3, 'sine', .003); o.frequency.exponentialRampToValueAtTime(55, t + .33); if (this.fr) { const { a, g } = this.fr; g.gain.setTargetAtTime(0, t + .2, .06); a.stop(t + 1); this.fr = null; } }
  bell(f) { if (!this.ctx) return; const t = this.ctx.currentTime; this.osc(f, t, .9, .12); this.osc(f * 2.76, t, .35, .05); }

  // plucked string (Karplus-Strong), rendered once per pitch
  pluck(m, when = 0, p = .5) {
    if (!this.ctx) return; const c = this.ctx, sr = c.sampleRate; this.ks ??= {};
    if (!this.ks[m]) { const f = hz(m), N = Math.round(sr / f), L = sr * 2.6 | 0, b = c.createBuffer(1, L, sr), d = b.getChannelData(0); let prev = 0; for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev * .45 + r * .55; d[i] = prev; } for (let i = N; i < L; i++) d[i] = (d[i - N] * .5 + d[i - N + (i > N ? -1 : 0) + (i > N ? 0 : 0)] * .5) * .9962; let mx = 0; for (let i = 0; i < L; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] *= .9 / mx * Math.min(1, (L - i) / 4000); this.ks[m] = b; }
    const s = c.createBufferSource(), g = c.createGain(), bq = c.createBiquadFilter(); bq.type = 'peaking'; bq.frequency.value = 210; bq.gain.value = 5; s.buffer = this.ks[m]; g.gain.value = p * .72; s.connect(bq).connect(g).connect(this.master); g.connect(this.rev); s.start(c.currentTime + when);
  }
  key(m) { if (!this.ctx) return; const t = this.ctx.currentTime, f = hz(m); this.osc(f, t, .9, .20, 'triangle', .004); this.osc(f * 2, t, .45, .07, 'sine', .004); this.osc(f * 3.01, t, .16, .04, 'sine', .002); }

  // ---- the boombox (the pieces themselves are in music.js)
  tone() { if (!this.ctx) return; const t = this.ctx.currentTime, cd = this.track > 8, ph = this.ph; this.lp.frequency.setTargetAtTime(ph ? 3600 : cd ? 11000 : 5200, t, .08); this.hp.frequency.setTargetAtTime(ph ? 750 : cd ? 38 : 55, t, .08); this.wob.gain.setTargetAtTime(cd ? 0 : .0007, t, .1); this.mg.gain.setTargetAtTime(ph ? .5 : 1, t, .08); }
  phones(on = !this.ph) { this.ph = on; this.tone(); }
  play(on = !this.playing) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime; this.playing = on; this.tone(); this.bus.gain.cancelScheduledValues(t); this.bus.gain.setTargetAtTime(on ? .95 * this.tracks[this.track].g : 0, t, on ? .03 : .06); this.hiss(t, .03, .3, 'bandpass', 1400, 3);
    if (on) { this.step = 0; this.next = t + .35; this.t0 = t; this.band.last = null; clearInterval(this.iv); this.iv = setInterval(() => this.sched(), 40); if (!this.vin) { const s = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .010; s.buffer = b; s.loop = true; const g = this.air = c.createGain(); s.connect(g).connect(this.bus); s.start(); this.vin = s; } this.air.gain.value = this.track > 8 ? .05 : .55; }
    else setTimeout(() => { if (!this.playing) clearInterval(this.iv); }, 400);
  }
  load(i, on = true) { this.track = (i + this.tracks.length) % this.tracks.length; if (this.ctx) this.play(on); }
  sched() { const c = this.ctx, k = this.tracks[this.track], s16 = 15 / k.bpm; if (this.next < c.currentTime - .5) this.next = c.currentTime + .05; const far = c.currentTime + (document.hidden ? 1.4 : .2); while (this.next < far) { this.band.play(k, this.step, this.next); this.next += s16; this.step++; } }
  roll(out) { if (!this.ctx) return; const t = this.ctx.currentTime, b = this.hiss(t, .55, .10, 'bandpass', out ? 340 : 460, .8, .08); b.frequency.linearRampToValueAtTime(out ? 520 : 300, t + .5); this.osc(out ? 84 : 72, t + (out ? .52 : .50), .09, out ? .12 : .34, 'sine'); this.hiss(t + .52, .04, out ? .05 : .16, 'lowpass', 700, .8); }
  clack(k = 1) { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .022, .30 * k, 'bandpass', 2300, 2.4); this.hiss(t + .035, .03, .18 * k, 'bandpass', 1200, 2); this.osc(210, t + .03, .05, .16 * k, 'triangle'); }
  slide() { if (!this.ctx) return; const t = this.ctx.currentTime; this.hiss(t, .16, .07, 'bandpass', 2900, 1.2, .05); this.hiss(t + .19, .02, .20, 'bandpass', 1900, 3); this.osc(320, t + .19, .04, .10, 'triangle'); }
  level() { if (!this.an || !this.playing) return 0; const a = this.lv ??= new Uint8Array(32); this.an.getByteFrequencyData(a); let s = 0; for (let i = 0; i < 12; i++) s += a[i]; return s / 12 / 255; }
}
