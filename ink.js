// Small labels in my handwriting, on a torn piece of tape. Every letter is kept as the pen strokes it was made of, and it comes out a little different every time.
const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }, rng = s => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; let t = Math.imul(s ^ s >>> 13, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
const COLOR = ['#efe3c2', '#e9dcc0', '#f2e8cf', '#e6d7b2'];
export class Ink {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.all = []; this.clean = true; this.F = null; this.n = 0; }
  size(w, h, d) { this.w = w; this.h = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d; this.f = w < 760 ? 20 : 22; for (const l of this.all) l.P = null; this.clean = true; }
  add(n, text, d, at) { const l = { n, text, d, at, a: 0, w: 0, wait: 0, b: (n.length % 2 ? 1 : -1) * (.16 + (text.length % 5) * .03) }; this.all.push(l); return l; }
  font(j) { this.F = j; for (const l of this.all) l.P = null; }
  lay(l) {   // turns the text into strokes, in pixels, with a running length so it can be drawn part by part
    const F = this.F, s = this.f / 1000, S = [], R = rng(seedOf(l.text) + (l.tip ? 0 : ++this.n)), z = v => (R() - .5) * 2 * v; let x = 0, len = 0, p = '', dr = 0;
    for (const ch of l.text.replace(/’/g, "'")) {
      const g = F.g[ch] || F.g[ch.toLowerCase()] || F.g[' ']; x += (F.k[p + ch] || 0); dr += z(9) - dr * .3; const k = 1 + z(.055), kx = k * (1 + z(.05)), sl = z(.07), ro = z(.035), c = Math.cos(ro), n = Math.sin(ro), w = [z(9), z(9), R() * 6, R() * 6, .006 + R() * .006];   // a slightly different size, slant and hand for each letter
      for (const q of g[1]) { const P = []; let L = 0; for (let i = 0; i < q.length; i += 2) { let u = q[i] * kx + q[i + 1] * sl, v = q[i + 1] * k; u += w[0] * Math.sin(v * w[4] + w[2]); v += w[1] * Math.sin(q[i] * w[4] * 1.2 + w[3]); const a = (x + u * c - v * n) * s, b = -(v * c + u * n + dr) * s; if (i) L += Math.hypot(a - P[P.length - 2], b - P[P.length - 1]); P.push(a, b); } S.push({ P, L, o: len }); len += L + 5; }
      x += g[0] * kx + z(5); p = ch;
    }
    const full = new Path2D(); for (const q of S) this.path(full, q.P); l.P = S; l.L = len; l.full = full; l.tw = x * s;
    // the tape: straight along its sides, torn at both ends
    const f = this.f, H = f * 1.52, a0 = -f * .62, a1 = l.tw + f * .66, y0 = -f * 1.02, t = new Path2D(), N = 9; l.col = COLOR[R() * COLOR.length | 0]; l.rot = z(.022); t.moveTo(a0, y0); t.lineTo(a1, y0 + z(.6)); for (let i = 1; i <= N; i++) t.lineTo(a1 + (i % 2 ? -1 : 1) * R() * f * .11, y0 + H * i / N); t.lineTo(a0, y0 + H + z(.6)); for (let i = N - 1; i > 0; i--) t.lineTo(a0 + (i % 2 ? 1 : -1) * R() * f * .11, y0 + H * i / N); t.closePath(); l.tape = t; l.box = [a0, y0, a1 - a0, H];
  }
  path(p, q) { const n = q.length; p.moveTo(q[0], q[1]); if (n < 4) { p.lineTo(q[0] + .1, q[1]); return; } for (let i = 2; i < n - 2; i += 2) p.quadraticCurveTo(q[i], q[i + 1], (q[i] + q[i + 2]) / 2, (q[i + 1] + q[i + 3]) / 2); p.lineTo(q[n - 2], q[n - 1]); }
  part(l, u) { const T = l.L * u, p = new Path2D(); for (const q of l.P) { let r = T - q.o; if (r <= 0) break; if (r >= q.L) { this.path(p, q.P); continue; } p.moveTo(q.P[0], q.P[1]); for (let i = 2; i < q.P.length; i += 2) { const dx = q.P[i] - q.P[i - 2], dy = q.P[i + 1] - q.P[i - 1], d = Math.hypot(dx, dy); if (d > r) { p.lineTo(q.P[i - 2] + dx * r / d, q.P[i - 1] + dy * r / d); break; } p.lineTo(q.P[i], q.P[i + 1]); r -= d; } } return p; }
  strip(l, x, y, u, a) {   // one label at x, y (left end of the writing), drawn up to u of its length
    const g = this.g, d = this.d, c = Math.cos(l.rot) * d, s = Math.sin(l.rot) * d, [bx, by, bw, bh] = l.box; g.setTransform(c, s, -s, c, x * d, y * d); g.globalAlpha = a; const e = Math.min(1, u * 2.4); if (e < 1) { g.save(); g.beginPath(); g.rect(bx - 6, by - 14, (bw + 12) * e, bh + 34); g.clip(); }
    g.shadowColor = 'rgba(0,0,8,.55)'; g.shadowBlur = 9 * d; g.shadowOffsetY = 3 * d; g.fillStyle = l.col; g.fill(l.tape); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(bx, by, bw, bh * .16); g.fillStyle = 'rgba(120,92,40,.10)'; g.fillRect(bx, by + bh * .82, bw, bh * .18); if (e < 1) g.restore();
    g.strokeStyle = '#23212b'; g.lineWidth = Math.max(1.5, this.f * .078); const v = Math.max(0, Math.min(1, (u - .18) / .82)); if (v > 0) g.stroke(v >= 1 ? l.full : this.part(l, v)); g.globalAlpha = 1; g.setTransform(d, 0, 0, d, 0, 0);
  }
  // want(label) says how strongly a label should show right now: 0 hidden, 1 shown
  draw(dt, cam, V, want) {
    const g = this.g, on = [], boxes = []; if (!this.F) return; for (const l of this.all) { l.v = want(l); if (l.v > 0 || l.a > .01) on.push(l); } if (!on.length) { if (!this.clean) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); this.clean = true; } return; }
    this.clean = false; const d = this.d, k = this.w < 760 ? .72 : 1; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.w, this.h); g.lineCap = g.lineJoin = 'round'; on.sort((a, b) => b.v - a.v); const f = this.f;
    for (const l of on) {
      if (l.tip) {   // the name of what you point at: right by the cursor, at once
        if (l.v <= 0) { l.a = 0; l.w = 0; continue; } if (!l.P) { this.lay(l); l.w = .45; } l.w = Math.min(1, (l.w || .45) + dt / .22); const full = l.tw + f * 1.4, x0 = Math.max(16, Math.min(this.w - full - 4, l.touch ? l.sx - l.tw / 2 : l.sx + 28 + full > this.w - 8 ? l.sx - full - 8 : l.sx + 30)), y0 = Math.max(80, l.touch ? l.sy - 46 : l.sy - 10); l.a = 1; this.strip(l, x0, y0, l.w, 1); continue;
      }
      if (!l.P) this.lay(l); V.copy(l.at()).project(cam); const x = (V.x + 1) / 2 * this.w, y = (1 - V.y) / 2 * this.h, tw = l.tw; let dx = l.d[0] * k * .8, dy = l.d[1] * k * .8; const vis = V.z < 1 && x > 10 && x < this.w - 10 && y > 10 && y < this.h - 10;
      if (x + dx + (dx > 0 ? tw : 0) > this.w - 26 || (dx < 0 && x + dx - tw < 26)) dx = -dx; if (y + dy < 90) dy = Math.abs(dy); if (y + dy > this.h - 76) dy = -Math.abs(dy);
      const ty = y + dy, x0 = Math.max(24, Math.min(this.w - tw - 24, dx > 0 ? x + dx : x + dx - tw)), box = [x0 - 18, ty - 24, x0 + tw + 18, ty + 20]; let ok = l.v > 0 && vis; if (ok) for (const b of boxes) if (box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]) { ok = false; break; } if (ok) boxes.push(box);
      if (l.wait > 0 && ok) { l.wait -= dt; continue; } l.a += ((ok ? Math.min(1, l.v) : 0) - l.a) * (1 - Math.exp(-dt * (ok ? 12 : 7))); if (ok) l.w = Math.min(1, l.w + dt / (.25 + l.text.length * .014)); else if (l.a < .02) { l.a = 0; l.w = 0; continue; }
      if (l === this.arrow || l.arrow) { const ex = dx > 0 ? x0 - f * .5 : x0 + tw + f * .5, ey = ty + 4, len = Math.hypot(x - ex, y - ey) || 1, ux = (x - ex) / len, uy = (y - ey) / len, mx = (ex + x) / 2 - uy * len * l.b * 1.6, my = (ey + y) / 2 + ux * len * l.b * 1.6, lw = Math.max(0, Math.min(1, (l.w - .6) / .4)); g.globalAlpha = l.a; for (const [c, e] of [['rgba(6,6,14,.4)', 4], ['#fff', 0]]) { g.strokeStyle = c; g.lineWidth = 2.2 + e; g.setLineDash([len * 1.25 * lw, 9999]); g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(mx, my, x, y); g.stroke(); g.setLineDash([]); if (lw >= 1) { const an = Math.atan2(y - my, x - mx); g.beginPath(); for (const q of [-.5, .5]) { g.moveTo(x, y); g.lineTo(x - Math.cos(an + q) * 11, y - Math.sin(an + q) * 11); } g.stroke(); } } g.globalAlpha = 1; }
      this.strip(l, x0, ty + f * .22, l.w, l.a);
    }
  }
}
