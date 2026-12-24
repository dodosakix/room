// Everything shown on a screen in the room is drawn here: side screens, clock, phone, displays.
import * as T from 'three';
import { Typist } from './code.js';
export function screens() {
  const F = '"Instrument Sans", system-ui, sans-serif', S = { m: {}, s: {}, now: '', at: () => new Date(), hole: null };
  const surf = (n, w, h, k) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(k); m.userData.k = k; S.m[n] = m; return S.s[n] = { c, g, t, w, h, m }; };
  const L = surf('scrL', 800, 500, 1.15), Rr = surf('scrR', 800, 500, 1.15), K = surf('clock', 384, 128, 1.9), P = surf('lcd', 512, 112, .55), N = surf('lcd2', 256, 188, .5), W = surf('mwdisp', 256, 256, 1.5), Ph = surf('scrF', 330, 706, 1.1); surf('scrM', 900, 530, 1.05); surf('scrP', 640, 410, 1.0);
  const FM = {}, zone = (z, o) => (FM[z + (o ? JSON.stringify(Object.keys(o)) : '')] ??= new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', ...o })).format(S.at()), NY = 'America/New_York', IS = 'Europe/Istanbul';

  // ---- left screen: here and home, the sun's way across the day, and what is playing
  let last = -1; S.leo = ''; S.sun = [0, 0];
  function clocks(l) {
    const { g, w, h } = L, X = 52; const gr = g.createLinearGradient(0, 0, w * .4, h); gr.addColorStop(0, '#0b1228'); gr.addColorStop(1, '#1a2850'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'left';
    [['Amherst', NY, S.wx?.a], ['Istanbul', IS, S.wx?.i]].forEach(([n, z, o], i) => { const x = X + i * 372; g.fillStyle = '#8fa6e2'; g.font = `500 30px ${F}`; g.fillText(n, x, 76); g.fillStyle = '#fff'; g.font = `600 118px ${F}`; g.fillText(zone(z), x - 6, 190); g.fillStyle = '#c6d4f8'; g.font = `500 27px ${F}`; g.fillText(o ? (i ? `${o.c}°C, ${o.word}` : `${o.f}°F, ${o.word}`) : zone(z, { weekday: 'long', hour: undefined, minute: undefined }), x, 236); });
    const d = S.at(), p = zone(NY).split(':'), u = (+p[0] + p[1] / 60) / 24, y = 300, W_ = w - X * 2; const bg = g.createLinearGradient(X, 0, X + W_, 0), [r, s] = S.sun; for (const [k, c] of [[0, '#101a3c'], [r - .04, '#101a3c'], [r + .02, '#d98a5a'], [r + .09, '#8fb8e8'], [s - .09, '#8fb8e8'], [s - .02, '#d98a5a'], [s + .04, '#101a3c'], [1, '#101a3c']]) bg.addColorStop(Math.min(1, Math.max(0, k)), c); g.fillStyle = bg; g.beginPath(); g.roundRect(X, y - 5, W_, 10, 5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X + W_ * u, y, 11, 0, 7); g.fill(); void d;
    for (let i = 0; i < 44; i++) { const v = l ? Math.abs(Math.sin(i * 1.7 + performance.now() * .006) * Math.sin(i * .37 + performance.now() * .0023)) * l * 118 + 3 : 3; g.fillStyle = l ? '#f2b53a' : '#33477f'; g.fillRect(X + i * 15.9, 424 - v, 9.5, v); }
    g.fillStyle = l ? '#ffe2a6' : '#8fa6e2'; g.font = `500 25px ${F}`; g.fillText(S.now || S.leo || 'nothing playing', X, 466, W_); L.t.needsUpdate = true;
  }

  // ---- right screen: this site being written, the list of things to find when one is found, and now and then the vlog (a hole that the player shows through)
  let F_ = [], fo = new Set(), show = 0; const ty = new Typist(['water.js', 'leo.js', 'day.js', 'car.js', 'code.js', 'wx.js'], 62), ASK = ['the orange looks like a planet', 'the bear is not mine. keep the bear', 'the chair is a bit crooked. leave it crooked', 'no brands you made up', 'the water should be the loading bar', 'Leo should look like Leo', 'can the car drift'];
  function list() {
    const { g, w, h } = Rr; g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 34px ${F}`; g.fillText(`${fo.size} of ${F_.length} things found`, 44, 64); g.font = `500 22px ${F}`;
    F_.forEach(([k, s], i) => { const n = Math.ceil(F_.length / 2), x = 44 + (i / n | 0) * 372, y = 108 + (i % n) * (370 / n), on = fo.has(k); g.strokeStyle = on ? '#f2b53a' : '#53619a'; g.lineWidth = 2.4; g.strokeRect(x, y - 15, 17, 17); if (on) { g.beginPath(); g.moveTo(x + 3, y - 7); g.lineTo(x + 8, y - 2); g.lineTo(x + 18, y - 18); g.lineWidth = 3.6; g.stroke(); } g.fillStyle = on ? '#f2b53a' : '#cfd7f5'; g.fillText(s, x + 30, y); });
  }
  function code(dt) {
    const { g, w, h } = Rr; ty.step(dt); g.fillStyle = '#141826'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2033'; g.fillRect(0, 0, w, 40); g.fillStyle = '#e7a27f'; g.font = `600 19px ${F}`; g.textAlign = 'left'; g.fillText('Claude', 20, 27); g.fillStyle = '#8c97b8'; g.font = `500 17px ${F}`; g.fillText('is writing ' + (ty.name || 'this site'), 90, 27);
    const s = ASK[(S.t * .06 | 0) % ASK.length]; g.font = `500 18px ${F}`; const tw = g.measureText(s).width + 30; g.fillStyle = '#2b3554'; g.beginPath(); g.roundRect(w - tw - 18, 54, tw, 34, 11); g.fill(); g.fillStyle = '#eef1fb'; g.fillText(s, w - tw - 3, 77); ty.draw(g, 16, 122, h - 130, 17.5, 25);
  }
  S.list = (a, b) => { if (b.size > fo.size && fo.size + b.size) show = 7; F_ = a; fo = new Set(b); if (show) { list(); Rr.t.needsUpdate = true; } };
  S.t = 0; let ck = 0; S.seenR = true; S.right = dt => { S.t += dt; if (S.hole) return; if (show > 0) { show -= dt; if (show > 0) return; } if ((ck -= dt) > 0) return; ck = S.seenR ? .11 : 1; code(ck); Rr.t.needsUpdate = true; };
  S.holeR = on => { if (!!S.hole === on) return; S.hole = on; const { g, w, h, m, t } = Rr; if (on) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); t.needsUpdate = true; m.color.setRGB(0, 0, -64); } else { m.color.setScalar(m.userData.k); ck = 0; } };

  // ---- small displays
  S.time = () => `${zone(NY)} in Amherst`;
  function clock() { const { g, w, h } = K; g.fillStyle = '#04070b'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9d8ff'; g.textAlign = 'center'; g.font = `600 104px ${F}`; g.fillText(zone(NY), w / 2, 100); K.t.needsUpdate = true; }
  S.phone = () => { const { g, w, h } = Ph, a = g.createLinearGradient(0, 0, w, h); a.addColorStop(0, '#3a2c55'); a.addColorStop(.5, '#8b5a78'); a.addColorStop(1, '#e8a77d'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = '#0a0a0e'; g.beginPath(); g.roundRect(w / 2 - 46, 14, 92, 27, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.94)'; g.textAlign = 'center'; g.font = `600 21px ${F}`; g.fillText(zone(NY, { weekday: 'long', day: 'numeric', month: 'long', hour: undefined, minute: undefined }), w / 2, 92); g.font = `600 98px ${F}`; g.fillText(zone(NY), w / 2, 182); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(18, h - 170, w - 36, 78, 20); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 19px ${F}`; g.fillText('You', 38, h - 138); g.font = `500 18px ${F}`; g.fillText('write me something', 38, h - 113); g.fillRect(w / 2 - 55, h - 15, 110, 5); g.fillStyle = '#050507'; g.beginPath(); g.rect(-2, -2, w + 4, h + 4); g.roundRect(1, 1, w - 2, h - 2, 43); g.fill('evenodd'); Ph.t.needsUpdate = true; };
  let sx = 0, lt = '';
  S.lcd = s => {   // the boombox: a number and a name, long names slide by
    const { g, w, h } = P, k = s.kind, on = s.playing; g.fillStyle = on ? '#bfd9ab' : '#a7afa0'; g.fillRect(0, 0, w, h); g.fillStyle = '#17210f'; g.textAlign = 'left'; const a = !on ? (s.track < 0 ? 'RADIO' : 'STOP') : k === 'radio' ? 'FM' : k === 'cd' ? 'CD' : 'TAPE', t = on ? s.title || (k === 'radio' ? 'tuning' : '. . .') : s.track < 0 ? 'press play' : s.name(); g.font = `700 24px ${F}`; g.fillText(a, 18, 34); g.textAlign = 'right'; if (on && k !== 'radio' && s.title) { const e = Math.max(0, (s.ctx.currentTime - s.t0) | 0); g.fillText(`${s.song + 1}   0:${String(Math.min(59, e)).padStart(2, '0')}`, w - 18, 34); } else if (k === 'radio' && on) g.fillText(s.freq || '', w - 18, 34);
    g.textAlign = 'left'; g.font = `600 45px ${F}`; const tw = g.measureText(t).width; if (t !== lt) { lt = t; sx = -40; } if (tw > w - 34) { sx = (sx + 5) % (tw + 80); const o = Math.max(0, sx); g.fillText(t, 18 - o, 90); g.fillText(t, 18 - o + tw + 80, 90); } else g.fillText(t, 18, 90); P.t.needsUpdate = true; S.now = on ? (s.title ? (k === 'radio' ? s.title : `${s.title}, ${s.artist?.() || ''}`) : S.now) : '';
  };
  const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  S.note = m => { const { g, w, h } = N; g.fillStyle = '#a19a68'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1c10'; g.textAlign = 'center'; g.font = `600 ${m ? 104 : 66}px ${F}`; g.fillText(m ? NN[m % 12] : 'ready', w / 2, m ? 132 : 116); N.t.needsUpdate = true; };
  S.count = n => { const { g, w, h } = W; g.fillStyle = '#04080a'; g.fillRect(0, 0, w, h); g.fillStyle = n === null ? '#3f7f6c' : '#8ff5cf'; g.textAlign = 'center'; g.font = `600 78px ${F}`; g.fillText(n === null ? zone(NY) : '0:0' + n, w / 2, 154); W.t.needsUpdate = true; S.cooking = n !== null; };

  S.all = Object.values(S.m);
  let sec = -1, ln = 0, chk = -9; S.tick = (t, s) => { let mn; if (last === -1 || t < chk || t - chk > .25) { chk = t; mn = zone(NY); } if (mn && mn !== last) { last = mn; clocks(0); clock(); S.phone(); { const e = document.querySelector('#osclock'); if (e) e.textContent = mn; } if (!S.cooking) S.count(null); } if (s.playing && t - sec > .09) { sec = t; clocks(s.level()); if (++ln % 3 === 0) S.lcd(s); } else if (!s.playing && S.now) { S.lcd(s); clocks(0); } };
  S.lcd({ playing: false, track: -1 }); S.note(0); S.count(null); S.redo = () => { last = -1; };
  document.fonts?.load(`600 30px ${F}`).then(() => { last = -1; S.lcd({ playing: false, track: -1 }); S.note(0); });
  return S;
}
