// Everything shown on a screen in the room is drawn here: laptop, side screens, clock, displays.
export function screens(T) {
  const F = '"Instrument Sans", system-ui, sans-serif', S = { m: {} };
  const surf = (n, w, h, k, flip) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(k); S.m[n] = m; return { c, g, t, w, h }; };
  const C = surf('scrC', 1200, 776, .92), L = surf('scrL', 800, 500, 1.15), Rr = surf('scrR', 800, 500, 1.15), K = surf('clock', 384, 128, 1.9), P = surf('lcd', 384, 132, .55), N = surf('lcd2', 256, 88, .5), W = surf('mwdisp', 256, 256, 1.5);
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  // ---- laptop: wallpaper, a dock of folders (the clickable copy is real page elements, laid on top when you sit down)
  const wall = new Image(); wall.onload = laptop; wall.src = 'tex/wall.webp';
  function laptop() {
    const { g, w, h } = C; g.drawImage(wall, 0, 0, w, h);
    const it = [['UniMind', '#f2b53a'], ['Town vlog', '#ea6a4b'], ['About me', '#e9e4d8'], ['Say hi', '#7fc4b2']];
    it.forEach(([n, c], i) => { const x = 64, y = 58 + i * 158; g.fillStyle = c; rr(g, x, y + 10, 100, 74, 9); g.fill(); rr(g, x, y, 46, 24, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, x, y + 24, 100, 60, 9); g.fill(); g.fillStyle = '#fff'; g.font = `600 25px ${F}`; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,20,.8)'; g.shadowBlur = 8; g.fillText(n, x + 50, y + 118); g.shadowBlur = 0; });
    C.t.needsUpdate = true;
  }

  // ---- left screen: here and home
  let last = -1; const zone = (z, o) => new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', ...o }).format(new Date());
  function clocks(l) {
    const { g, w, h } = L; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1838'); gr.addColorStop(1, '#22376e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    [['Amherst', 'America/New_York'], ['Istanbul', 'Europe/Istanbul']].forEach(([n, z], i) => { const x = 60 + i * 370; g.textAlign = 'left'; g.fillStyle = '#9fb7f2'; g.font = `500 32px ${F}`; g.fillText(n, x, 128); g.fillStyle = '#fff'; g.font = `600 112px ${F}`; g.fillText(zone(z), x - 5, 236); const w = S.wx?.[i ? 'i' : 'a']; if (w) { g.fillStyle = '#cfe0ff'; g.font = `500 32px ${F}`; g.fillText(i ? `${w.c}°C ${w.word}` : `${w.f}°F ${w.word}`, x, 296); } });
    for (let i = 0; i < 46; i++) { const v = l ? Math.abs(Math.sin(i * 1.7 + performance.now() * .006) * Math.sin(i * .37 + performance.now() * .0023)) * l * 190 + 3 : 3; g.fillStyle = l ? '#f2b53a' : '#3c559a'; g.fillRect(60 + i * 15, 420 - v, 9, v); }
    g.fillStyle = '#9fb7f2'; g.font = `500 25px ${F}`; g.fillText(S.now || 'nothing playing', 60, 462); L.t.needsUpdate = true;
  }

  // ---- right screen: what there is to find
  S.list = (F_, found) => {
    const { g, w, h } = Rr; g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 38px ${F}`; g.fillText(F_.length ? 'Things to try in here' : 'It is a bit dark in here', 48, 72);
    g.font = `500 23.5px ${F}`; if (!F_.length) { g.fillStyle = '#a9b6e4'; g.fillText('The lamp has a chain.', 48, 116); }
    F_.forEach(([k, s], i) => { const x = 48 + (i / 11 | 0) * 372, y = 118 + (i % 11) * 33.6, on = found.has(k); g.strokeStyle = on ? '#f2b53a' : '#53619a'; g.lineWidth = 2.6; g.strokeRect(x, y - 17, 19, 19); if (on) { g.beginPath(); g.moveTo(x + 4, y - 8); g.lineTo(x + 9, y - 2); g.lineTo(x + 20, y - 20); g.lineWidth = 4; g.stroke(); } g.fillStyle = on ? '#f2b53a' : '#cfd7f5'; g.fillText(s, x + 34, y); });
    Rr.t.needsUpdate = true;
  };

  // ---- small displays
  S.time = () => `${zone('America/New_York')} in Amherst`;
  function clock() { const { g, w, h } = K; g.fillStyle = '#04070b'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9d8ff'; g.textAlign = 'center'; g.font = `600 104px ${F}`; g.fillText(zone('America/New_York'), w / 2, 100); K.t.needsUpdate = true; }
  S.lcd = s => { const { g, w, h } = P; g.fillStyle = s.playing ? '#b9d8a4' : '#8c9a84'; g.fillRect(0, 0, w, h); g.fillStyle = '#17210f'; g.textAlign = 'left'; if (s.playing) { const e = Math.max(0, (s.ctx.currentTime - s.t0) | 0); g.font = `600 46px ${F}`; g.fillText(`${s.track + 1}  ${s.tracks[s.track].n}`, 18, 56); g.font = `500 42px ${F}`; g.fillText(`${e / 60 | 0}:${String(e % 60).padStart(2, '0')}`, 18, 108); } else { g.font = `600 46px ${F}`; g.fillText('press play', 18, 82); } P.t.needsUpdate = true; S.now = s.playing ? s.tracks[s.track].n : ''; };
  const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  S.note = m => { const { g, w, h } = N; g.fillStyle = '#a6b898'; g.fillRect(0, 0, w, h); g.fillStyle = '#17210f'; g.textAlign = 'center'; g.font = `600 58px ${F}`; g.fillText(m ? NN[m % 12] : 'ready', w / 2, 64); N.t.needsUpdate = true; };
  S.count = n => { const { g, w, h } = W; g.fillStyle = '#04080a'; g.fillRect(0, 0, w, h); g.fillStyle = n === null ? '#3f7f6c' : '#8ff5cf'; g.textAlign = 'center'; g.font = `600 78px ${F}`; g.fillText(n === null ? zone('America/New_York') : '0:0' + n, w / 2, 154); W.t.needsUpdate = true; };

  S.all = Object.values(S.m);
  let sec = -1; S.tick = (t, s) => { const mn = new Date().getMinutes(); if (mn !== last) { last = mn; clocks(0); clock(); S.count(null); } if (s.playing && t - sec > .09) { sec = t; clocks(s.level()); if ((t * 4 | 0) % 4 === 0) S.lcd(s); } else if (!s.playing && S.now) { S.lcd(s); clocks(0); } };
  S.lcd({ playing: false }); S.note(0); S.count(null);
  document.fonts?.load(`600 30px ${F}`).then(() => { last = -1; if (wall.complete) laptop(); S.lcd({ playing: false }); S.note(0); });
  return S;
}
