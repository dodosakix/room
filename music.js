// Twelve small pieces, one for every tape and disc in the drawer. They were all written for this room:
// chords, a pattern for each instrument and a tune, played by a handful of oscillators and some noise.
const hz = m => 440 * 2 ** ((m - 69) / 12), MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11], HIC = [0, 1, 4, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10];

export const ALBUMS = [   // what is written on the cases, and the colour of the tape inside
  { t: 'Happier Than Ever', a: 'Billie Eilish', c: '#5d4630' }, { t: 'Submarine', a: 'The Marías', c: '#16278f' }, { t: 'Dudu', a: 'Tarkan', c: '#2b2e31' }, { t: 'Ölürüm Sana', a: 'Tarkan', c: '#8b9092' }, { t: 'I Barely Know Her', a: 'sombr', c: '#c4202b' }, { t: 'The Tradition of Christmas', a: '1991', c: '#e4dccb' },
  { t: 'Man’s Best Friend', a: 'Sabrina Carpenter', c: '#93c6de' }, { t: '3', a: 'Kenan Doğulu', c: '#6f6b62' }, { t: 'Greatest Hits', a: 'Queen', c: '#202126' }, { t: 'Songs About Jane', a: 'Maroon 5', c: '#e0a08c' }, { t: 'Aacayipsin', a: 'Tarkan', c: '#9fdcd8' }, { t: 'MTV Unplugged in New York', a: 'Nirvana', c: '#e6d7a4' }];

// ch: one chord per bar, lowest note first. a pattern has one sign per sixteenth. tunes count in eighths: a number is a step of the scale, - holds it, . is a rest
export const TRACKS = [
  { n: 'late bus home', bpm: 69, m: 12, ch: [[36, 55, 60, 64], [40, 55, 59, 64], [33, 57, 60, 64], [41, 57, 60, 65], [36, 55, 60, 64], [43, 55, 59, 62], [41, 57, 60, 65], [41, 56, 60, 65]], arp: ['gt', '0.1.2.3.2.1.', .85], b: ['sub', 'R.....5.....', .5], dr: { s: '......x.....', h: 'x.x.x.x.x.x.' }, dv: .45, from: 8,
    le: ['cl', 60, MAJ, .55, '5 - 3 - 2 3|5 - - - - .|6 - 5 - 3 5|4 - - - - .|3 - 4 - 5 8|7 - - - 5 .|6 - 5 - 4 3|1 - - - - .'] },
  { n: 'underwater lamp', bpm: 80, m: 16, sw: .16, ch: [[40, 55, 59, 62, 66], [45, 55, 59, 61, 66], [38, 54, 57, 61, 64], [35, 54, 57, 59, 62]], k: ['ep', 'x.....x...x.....', 1], pad: .5, b: ['sub', 'R.....R...5.R...', 1], dr: { k: 'x.....x...x.....', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, dv: .8, from: 2,
    le: ['hn', 62, MAJ, .8, '. . 5 - 6 - 5 3|2 - - - . . 1 2|3 - - 5 - - 7 -|6 - - - - . . .|. . 5 - 6 - 8 7|6 - 5 - 3 - 2 -|3 - - - 2 - 1 -|1 - - - . . . .'] },
  { n: 'kordon', bpm: 100, m: 16, ch: [[45, 57, 61, 64], [43, 58, 62, 67], [45, 57, 61, 64], [46, 58, 62, 65], [38, 57, 62, 65], [43, 55, 58, 62], [45, 57, 61, 64], [45, 57, 61, 64]], arp: ['gt', '..1...2...3.2.1.', .55], pad: .35, b: ['pk', 'R...R.5.R...8.5.', .9], dr: { d: 'x.......x.......', t: '..x...x.....x...', u: '...x......x...x.', c: '....x.......x...' }, dv: 1, from: 2,
    le: ['st', 69, HIC, .75, '5 - 5 4 3 - 4 5|4 - - 3 2 - - .|3 - 3 4 5 - 6 5|4 - 3 - 2 - - .|8 - 7 6 5 - 6 4|7 - 6 5 4 - - .|5 4 3 4 3 2 3 2|1 - - - - . . .'] },
  { n: 'kalbim dolmuşta kaldı', bpm: 112, m: 16, ch: [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]], k: ['br', 'x..x..x.....x...', .7], b: ['pk', 'R..R..R.5..5..8.', 1], dr: { k: 'x...x...x...x...', c: '....x.......x...', t: '..x..x..x.x...x.', o: '..x...x...x...x.' }, dv: .9, from: 2,
    le: ['cl', 69, HAR, .8, '1 2 3 - 2 1 2 -|3 4 5 - 6 - 5 -|4 - 6 - 5 4 3 -|2 - 0 - 2 - - .|5 - 5 4 3 - 1 -|6 - 6 5 4 - 3 -|4 3 4 5 6 - 4 -|5 - 4 - 2 - 0 -'] },
  { n: 'third coffee', bpm: 90, m: 16, ch: [[43, 55, 59, 62, 67], [40, 55, 59, 64, 67], [48, 55, 60, 62, 67], [48, 55, 60, 63, 67]], k: ['str', 'x...x.xx..xx.xx.', .8], b: ['pk', 'R...R.R.R...R.5.', .9], dr: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, dv: .85, from: 4,
    le: ['eg', 67, MAJ, .8, '3 - 2 1 - 1 2 3|5 - - 3 - - - .|2 - 1 2 - 3 5 -|1 - - 2 - 1 - .|3 - 2 1 - 1 2 3|6 - - 5 - - 3 -|2 - - 3 - 2 1 -|1 - - - . . . .'] },
  { n: 'first snow', bpm: 108, m: 12, ch: [[41, 57, 60, 64], [38, 57, 60, 65], [43, 58, 62, 65], [36, 58, 60, 64], [45, 55, 60, 64], [38, 54, 57, 60], [43, 58, 62, 65], [36, 58, 60, 64]], k: ['pn', '....x...x...', .7], b: ['sub', 'R...........', .9], dr: { j: 'x.x.x.x.x.x.', h: '....x...x...' }, dv: .6, from: 2,
    le: ['be', 65, MAJ, .8, '5 - - 6 5 -|3 - - - 2 1|2 - - 4 3 -|5 - - - - .|7 - - 8 7 -|6 - - 5 6 -|4 - 3 - 2 -|2 - - 3 2 -'] },
  { n: 'good boy', bpm: 112, m: 16, ch: [[38, 54, 57, 61], [40, 56, 59, 64], [37, 56, 59, 64], [42, 57, 61, 64]], k: ['sy', '..x..x....x..x..', .8], b: ['pk', 'R.8.R.8.R.8.R.8.', .9], dr: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.' }, dv: .9, from: 2,
    le: ['wh', 69, MAJ, .7, '5 - 6 - 5 3 - 1|2 - - 3 2 - . .|3 - 3 5 - 3 2 -|1 - - - . . . .|5 - 6 - 8 - 6 5|7 - - 5 - - . .|3 5 - 3 2 - 1 -|1 - - - . . . .'] },
  { n: 'üç', bpm: 98, m: 16, ch: [[40, 55, 59, 62], [45, 55, 59, 61], [40, 55, 59, 62], [47, 57, 63, 66]], k: ['cv', 'x..xx..x..x.x.x.', .7], b: ['sl', 'R..R..8...R.7.8.', 1], dr: { k: 'x..x......x.....', s: '....x.......x...', g: '.......x.x.....x', h: 'xxxxxxxxxxxxxxxx' }, dv: .9, from: 1,
    le: ['br', 64, DOR, .8, '. . . 5 7 8 . .|. . . . . . . .|. . . 8 7 5 . .|. . 3 4 5 - . .|. . . 5 7 8 . .|. . . . 8 9 10 .|. . . 8 7 5 . .|3 - 2 - 1 - . .'] },
  { n: 'encore for one', bpm: 72, m: 16, ch: [[46, 58, 62, 65], [45, 57, 60, 65], [43, 58, 62, 67], [39, 55, 58, 63], [48, 58, 60, 63], [41, 57, 60, 63], [46, 58, 62, 65], [41, 57, 60, 65]], k: ['pn', 'x...x...x...x...', .9], b: ['sub', 'R.......R.....5.', 1], dr: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x...x...x...x...' }, dv: .9, from: 4,
    le: ['lg', 70, MAJ, .75, '5 - - - 3 - 4 -|5 - - 4 3 - 2 -|1 - 2 - 3 - - -|4 - - 3 4 - - .|6 - - 5 4 - 3 -|2 - 3 - 4 - 2 -|3 - - - - - 2 1|2 - - - - . . .'] },
  { n: 'third floor groove', bpm: 92, m: 16, sw: .10, ch: [[36, 55, 58, 63], [41, 56, 60, 63], [44, 55, 60, 63], [43, 53, 59, 65]], k: ['ep', 'x..x..x...x.....', .9], arp: ['mu', '..33..3...33..3.', .6], b: ['sl', 'R..R.R....8.R.5.', .9], dr: { k: 'x.......xx......', s: '....x.......x...', g: '...............x', h: 'x.x.x.xxx.x.x.x.' }, dv: .95, from: 2,
    le: ['be', 72, MIN, .6, '1 - 3 - 2 1 - .|. 4 - 3 - 1 - .|5 - 4 3 - 1 - .|2 - - - - . . .|1 - 3 - 4 5 - .|. 6 - 5 - 4 - .|5 - 4 3 - 1 - .|2 - 0 - 2 - . .'] },
  { n: 'vapur', bpm: 118, m: 16, ch: [[38, 57, 62, 65], [36, 55, 60, 64], [46, 58, 62, 65], [45, 57, 61, 64]], arp: ['sy', '1.2.3.2.1.2.3.2.', .55], pad: .4, b: ['pk', '..R...R...R...R.', 1], dr: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', u: '...x..x.x..x..x.' }, dv: .9, from: 2,
    le: ['fl', 74, MIN, .7, '1 - - 5 - 4 3 4|3 - 2 - 3 - - .|1 - - 4 - 3 2 3|2 - 1 - 2 - - .|5 - - 8 - 7 5 -|5 - 4 - 2 - - .|4 - 3 - 1 - 3 -|2 - - - - . . .'] },
  { n: 'quiet hours', bpm: 84, m: 16, ch: [[40, 55, 59, 64, 67], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67], [42, 57, 62, 66, 69]], k: ['str', 'x...x.x...x.x.x.', .95], b: ['sub', 'R.......R.....5.', .9], dr: { r: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' }, dv: .45, from: 4,
    le: ['vc', 52, MIN, .9, '1 - - - 3 - 2 1|3 - - - 4 - 3 -|5 - - - 4 - 3 2|2 - - - 0 - 2 -|5 - - - 8 - 7 5|6 - - - 5 - 3 -|4 - 3 - 2 - 3 -|2 - - - - - - .'] },
];
const LOUD = [1.1, 1.05, 1.35, .9, .85, 1.9, 1.4, 1.75, 1.45, 1.4, 1.45, .72];   // brings them to the same loudness
TRACKS.forEach((k, i) => { k.g = LOUD[i]; });
for (const k of TRACKS) { const E = k.m / 2, [ins, root, sc, v, s] = k.le, L = s.split('|').map(b => b.trim().split(/\s+/)).flat(); k.tune = []; L.forEach((x, i) => { if (x === '-' || x === '.') return; let n = 1; while (L[i + n] === '-') n++; const d = +x - 1, o = Math.floor(d / 7); k.tune[i] = [root + 12 * o + sc[d - 7 * o], n, d]; }); k.bars = L.length / E; k.dg = d => root + 12 * Math.floor(d / 7) + sc[d - 7 * Math.floor(d / 7)]; }

export class Band {
  constructor(c, out, noise) { this.c = c; this.out = out; this.no = noise; this.ks = {}; this.last = null; }
  tone(type, f, t, a, d, v, o = {}) {   // one oscillator with an envelope. lp = filter, vib = vibrato, from = the note it slides in from, hold = seconds at full level
    const c = this.c, s = c.createOscillator(), g = c.createGain(), h = o.hold || 0, end = t + a + h + d; s.type = type; if (o.det) s.detune.value = o.det; if (o.from) { s.frequency.setValueAtTime(o.from, t); s.frequency.exponentialRampToValueAtTime(f, t + (o.gl || .06)); } else s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.dt || .1));
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (h) g.gain.setValueAtTime(v * (o.sus || .8), t + a + h); g.gain.exponentialRampToValueAtTime(.0001, end); let n = s;
    if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = o.q || .7; b.frequency.setValueAtTime(o.lp, t); if (o.lp2) b.frequency.exponentialRampToValueAtTime(o.lp2, t + (o.lt || .15)); n.connect(b); n = b; } if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * o.vib, t + .35); l.connect(lg).connect(s.frequency); l.start(t); l.stop(end + .05); }
    n.connect(g).connect(this.out); s.start(t); s.stop(end + .05);
  }
  hiss(t, d, v, type, f, q = 1, a = .001) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.no; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + a + d + .03); }
  pluck(m, t, v, len = 2.4, lp = 5200) {   // a plucked string, worked out once per note
    const c = this.c, sr = c.sampleRate; let b = this.ks[m]; if (!b) { const N = Math.round(sr / hz(m)), L = sr * 2.6 | 0, d = (b = this.ks[m] = c.createBuffer(1, L, sr)).getChannelData(0); let p = 0, mx = 0; for (let i = 0; i < N; i++) { p = p * .5 + (Math.random() * 2 - 1) * .5; d[i] = p; } for (let i = N; i < L; i++) d[i] = (d[i - N] + d[i - N + (i > N ? -1 : 0)]) * .4982; for (let i = 0; i < L; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] *= .8 / mx * Math.min(1, (L - i) / 4000); }
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = lp; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + len + .05);
  }
  note(i, m, t, d, v, from) {   // i = instrument, m = pitch, d = length in seconds
    if (i !== 'sub' && i !== 'pk' && i !== 'sl') v *= 1.75; const f = hz(m), T = (...a) => this.tone(...a); switch (i) {
      case 'gt': this.pluck(m, t, v * .30, 2.2); break; case 'mu': this.pluck(m + 12, t, v * .26, .10, 2600); break; case 'eg': this.pluck(m, t, v * .34, Math.max(.8, d + .5), 3600); this.pluck(m, t + .011, v * .16, Math.max(.8, d + .5), 2400); break;
      case 'ep': T('sine', f, t, .008, 2.2, v * .052); T('sine', f * 2.002, t, .006, .8, v * .018); T('sine', f * 7, t, .002, .09, v * .010); break;
      case 'pn': T('triangle', f, t, .004, 1.5, v * .060, { lp: 3200, lp2: 900, lt: .5 }); T('sine', f * 2.001, t, .003, .8, v * .020); T('sine', f * 3.004, t, .002, .35, v * .009); this.hiss(t, .02, v * .012, 'bandpass', 2400, 1); break;
      case 'br': T('sawtooth', f, t, .018, .12, v * .050, { lp: 700, lp2: 2600, lt: .06, hold: Math.min(d, .5) * .7 }); T('sawtooth', f, t, .022, .12, v * .034, { det: 9, lp: 1800, hold: Math.min(d, .5) * .7 }); break;
      case 'sy': T('sawtooth', f, t, .004, .22, v * .046, { lp: 3000, lp2: 600, lt: .14, q: 3 }); T('square', f, t, .004, .16, v * .018, { det: -7, lp: 2200 }); break;
      case 'cv': T('square', f, t, .002, .10, v * .052, { lp: 500, lp2: 2600, lt: .05, q: 6 }); break;
      case 'st': for (const [x, k] of [[-6, 1], [7, .8]]) T('sawtooth', f, t, .05, .16, v * .034 * k, { det: x, lp: 2600, vib: .006, from, gl: .05, hold: Math.max(.05, d - .1) }); T('sawtooth', f / 2, t, .06, .16, v * .018, { lp: 1500, vib: .005, hold: Math.max(.05, d - .1) }); break;
      case 'cl': T('square', f, t, .035, .12, v * .040, { lp: 1500, vib: .007, from, gl: .07, hold: Math.max(.04, d - .08) }); T('sine', f, t, .03, .12, v * .040, { vib: .007, from, gl: .07, hold: Math.max(.04, d - .08) }); break;
      case 'hn': T('sawtooth', f, t, .06, .18, v * .034, { lp: 600, lp2: 1700, lt: .16, vib: .008, hold: Math.max(.05, d - .1) }); T('triangle', f, t, .05, .18, v * .050, { vib: .008, hold: Math.max(.05, d - .1) }); break;
      case 'wh': T('sine', f * 2, t, .03, .10, v * .050, { vib: .010, from: from && from * 2, gl: .06, hold: Math.max(.04, d - .07) }); this.hiss(t, d, v * .004, 'bandpass', f * 2, 12, .03); break;
      case 'fl': T('triangle', f, t, .045, .12, v * .066, { vib: .008, hold: Math.max(.04, d - .08) }); T('sine', f * 2, t, .05, .10, v * .012, { hold: Math.max(.04, d - .08) }); this.hiss(t, .10, v * .020, 'bandpass', f * 2, 3, .01); break;
      case 'vc': T('sawtooth', f, t, .11, .30, v * .058, { lp: 1000, vib: .006, from, gl: .09, hold: Math.max(.05, d - .16) }); T('sawtooth', f, t, .13, .30, v * .034, { det: 8, lp: 760, hold: Math.max(.05, d - .16) }); break;
      case 'lg': T('sawtooth', f, t, .02, .22, v * .040, { lp: 2300, q: 1.6, vib: .009, from, gl: .08, hold: Math.max(.05, d - .06) }); T('square', f, t, .02, .22, v * .018, { lp: 1500, vib: .009, from, gl: .08, hold: Math.max(.05, d - .06) }); break;
      case 'be': T('sine', f * 2, t, .003, 1.5, v * .050); T('sine', f * 5.42, t, .002, .30, v * .016); T('sine', f, t, .004, .8, v * .026); break;
      case 'pad': for (const x of [-8, 7]) T('sawtooth', f, t, .5, .7, v * .013, { det: x, lp: 850, hold: Math.max(.1, d - .5) }); break;
      case 'sub': T('sine', f, t, .012, .22, v * .105, { hold: Math.min(.5, d * .7) }); T('triangle', f * 2, t, .008, .28, v * .060); break;
      case 'pk': T('triangle', f, t, .006, .10, v * .105, { lp: 1100, hold: Math.min(.22, d * .75) }); T('sawtooth', f, t, .004, .16, v * .070, { lp: 1500, lp2: 420, lt: .2, hold: .08 }); break;
      case 'sl': T('triangle', f, t, .004, .12, v * .115, { lp: 1200, hold: Math.min(.18, d * .6) }); T('sawtooth', f, t, .002, .10, v * .080, { lp: 3400, lp2: 260, lt: .09, q: 4 }); break;
    }
  }
  drum(i, t, v) {
    const T = (...a) => this.tone(...a), N = (...a) => this.hiss(...a); switch (i) {
      case 'k': T('sine', 128, t, .002, .16, v * .30, { to: 44, dt: .10 }); N(t, .008, v * .05, 'highpass', 2500); break; case 's': N(t, .13, v * .22, 'bandpass', 1800, .7); T('triangle', 205, t, .002, .07, v * .10, { to: 160 }); break; case 'g': N(t, .06, v * .06, 'bandpass', 1900, .8); break;
      case 'r': N(t, .02, v * .22, 'bandpass', 2100, 5); T('triangle', 820, t, .001, .03, v * .07); break; case 'h': N(t, .026, v * .055, 'highpass', 7600, .7); break; case 'o': N(t, .15, v * .060, 'highpass', 7000, .7); break;
      case 'c': for (const x of [0, .011, .024]) N(t + x, x ? .10 : .012, v * .20, 'bandpass', 1250, 1.2); break; case 'd': T('sine', 124, t, .002, .26, v * .26, { to: 84, dt: .14 }); N(t, .03, v * .10, 'lowpass', 600, .8); break;
      case 't': N(t, .035, v * .26, 'bandpass', 3600, 2.2); T('triangle', 760, t, .001, .05, v * .07, { to: 640 }); break; case 'u': N(t, .025, v * .11, 'bandpass', 3000, 2.4); break; case 'j': N(t, .05, v * .050, 'highpass', 6200, 2); T('sine', 5600 + Math.random() * 500, t, .001, .06, v * .008); break;
    }
  }
  play(k, step, t0) {   // everything that happens on one sixteenth
    const s16 = 15 / k.bpm, i = step % k.m, bar = step / k.m | 0, ch = k.ch[bar % k.ch.length], rnd = () => .92 + Math.random() * .16, t = t0 + (k.sw && i % 2 ? s16 * k.sw : 0), top = ch.slice(1), last = bar % 8 === 7;
    if (k.k && k.k[1][i] === 'x') { const [ins, p, v] = k.k; if (ins === 'str') { const up = i % 4 !== 0, L = up ? [...top].reverse() : ch; L.forEach((m, j) => this.note('gt', m, t + j * (up ? .009 : .013), 1, v * (up ? .42 : .62) * rnd())); } else { const nx = p.indexOf('x', i + 1), d = ((nx < 0 ? k.m : nx) - i) * s16; top.forEach((m, j) => this.note(ins, m, t + j * (ins === 'ep' || ins === 'pn' ? .010 : .002) + Math.random() * .004, d * .9, v * rnd() * (i ? .72 : 1))); } }
    if (k.arp && k.arp[1][i] !== '.') { const j = +k.arp[1][i]; this.note(k.arp[0], ch[j] ?? ch[ch.length - 1], t, s16 * 2, k.arp[2] * rnd() * (i ? .8 : 1)); }
    if (k.pad && i === 0) top.forEach(m => this.note('pad', m, t, s16 * k.m, k.pad));
    if (k.b && bar >= 1 && k.b[1][i] !== '.') { const x = k.b[1][i], m = ch[0] + { R: 0, 5: 7, 7: 10, 8: 12 }[x]; let n = 1; while (i + n < k.m && k.b[1][i + n] === '.') n++; this.note(k.b[0], m > 47 ? m - 12 : m, t, n * s16, k.b[2] * rnd() * (i ? .86 : 1)); }
    if (bar >= (k.from > 4 ? 4 : 1)) for (const d in k.dr) { const p = k.dr[d]; if (p[i] === 'x' && !(last && i >= k.m - 4 && d === 'k')) this.drum(d, t + Math.random() * .003, k.dv * rnd() * (d === 'h' || d === 'j' ? (i % 4 === 0 ? 1 : i % 2 ? .55 : .78) : 1)); }
    if (last && i >= k.m - 4 && bar >= k.from && k.dr.s) this.drum(i % 2 ? 'g' : 's', t, k.dv * (.45 + (i - k.m + 4) * .14));   // a little fill
    if (i % 2 === 0 && bar >= k.from) { const b = bar - k.from, u = b % (k.bars * 2), n = b < k.bars * 3 && u >= k.bars ? null : k.tune[(b % k.bars) * k.m / 2 + i / 2]; if (n) { const ins = k.le[0], v = k.le[3] * rnd(), d = n[1] * s16 * 2; this.note(ins, n[0], t, d, v, this.last && Math.abs(this.last - n[0]) < 5 ? hz(this.last) : undefined); if (ins === 'lg') this.note(ins, k.dg(n[2] + 2), t + .012, d, v * .6); this.last = n[0]; } else if (n === undefined) this.last = null; }
  }
}
