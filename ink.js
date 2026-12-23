// Small labels in my handwriting. Every letter is kept as the pen strokes it was made of, so a label can write itself.
export class Ink {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.all = []; this.clean = true; this.F = null; }
  size(w, h, d) { this.w = w; this.h = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d; this.f = w < 760 ? 21 : 23; for (const l of this.all) l.P = null; }
  add(n, text, d, at) { const l = { n, text, d, at, a: 0, w: 0, wait: 0, b: (n.length % 2 ? 1 : -1) * (.16 + (text.length % 5) * .03) }; this.all.push(l); return l; }
  font(j) { this.F = j; for (const l of this.all) l.P = null; }
  lay(l) {   // turns the text into strokes, in pixels, with a running length so it can be drawn part by part
    const F = this.F, s = this.f / 1000, S = []; let x = 0, len = 0, p = ''; for (const ch of l.text.replace(/’/g, "'")) { const g = F.g[ch] || F.g[ch.toLowerCase()] || F.g[' ']; x += (F.k[p + ch] || 0); for (const q of g[1]) { const P = []; let L = 0; for (let i = 0; i < q.length; i += 2) { const a = (x + q[i]) * s, b = -q[i + 1] * s; if (i) L += Math.hypot(a - P[P.length - 2], b - P[P.length - 1]); P.push(a, b); } S.push({ P, L, o: len }); len += L + 5; } x += g[0]; p = ch; }
    const full = new Path2D(); for (const q of S) { full.moveTo(q.P[0], q.P[1]); if (q.P.length < 4) full.lineTo(q.P[0] + .1, q.P[1]); for (let i = 2; i < q.P.length; i += 2) full.lineTo(q.P[i], q.P[i + 1]); } l.P = S; l.L = len; l.full = full; l.tw = x * s;
  }
  part(l, u) { const T = l.L * u, p = new Path2D(); for (const q of l.P) { let r = T - q.o; if (r <= 0) break; p.moveTo(q.P[0], q.P[1]); if (q.P.length < 4) p.lineTo(q.P[0] + .1, q.P[1]); for (let i = 2; i < q.P.length; i += 2) { const dx = q.P[i] - q.P[i - 2], dy = q.P[i + 1] - q.P[i - 1], d = Math.hypot(dx, dy); if (d > r) { p.lineTo(q.P[i - 2] + dx * r / d, q.P[i - 1] + dy * r / d); break; } p.lineTo(q.P[i], q.P[i + 1]); r -= d; } } return p; }
  // want(label) says how strongly a label should show right now: 0 hidden, 1 shown
  draw(dt, cam, V, want) {
    const g = this.g, on = [], boxes = []; if (!this.F) return; for (const l of this.all) { l.v = want(l); if (l.v > 0 || l.a > .01) on.push(l); } if (!on.length) { if (!this.clean) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); this.clean = true; } return; }
    this.clean = false; const d = this.d, k = this.w < 760 ? .72 : 1; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.w, this.h); g.lineCap = g.lineJoin = 'round'; on.sort((a, b) => b.v - a.v);
    for (const l of on) {
      if (l.tip) {   // the name of what you point at: right by the cursor, at once
        if (l.v <= 0) { l.a = 0; continue; } if (!l.P) this.lay(l); const x0 = Math.max(10, Math.min(this.w - l.tw - 10, l.touch ? l.sx - l.tw / 2 : l.sx + 17 + l.tw > this.w - 10 ? l.sx - l.tw - 12 : l.sx + 17)), yb = Math.max(74, l.touch ? l.sy - 44 : l.sy - 9), pw = Math.max(1.55, this.f * .068); l.a = 1; g.globalAlpha = 1; g.setTransform(d, 0, 0, d, x0 * d, yb * d);
        for (const [c, e] of [['rgba(6,6,14,.20)', 7], ['rgba(6,6,14,.42)', 3.4], ['#fff', 0]]) { g.strokeStyle = c; g.lineWidth = pw + e; g.stroke(l.full); } g.setTransform(d, 0, 0, d, 0, 0); continue;
      }
      if (!l.P) this.lay(l); V.copy(l.at()).project(cam); const x = (V.x + 1) / 2 * this.w, y = (1 - V.y) / 2 * this.h, tw = l.tw; let dx = l.d[0] * k * .72, dy = l.d[1] * k * .72; const vis = V.z < 1 && x > 10 && x < this.w - 10 && y > 10 && y < this.h - 10;
      if (x + dx + (dx > 0 ? tw : 0) > this.w - 16 || (dx < 0 && x + dx - tw < 16)) dx = -dx; if (y + dy < 84) dy = Math.abs(dy); if (y + dy > this.h - 70) dy = -Math.abs(dy);
      const ty = y + dy, x0 = Math.max(12, Math.min(this.w - tw - 12, dx > 0 ? x + dx : x + dx - tw)), tx = dx > 0 ? x0 : x0 + tw, box = [x0 - 6, ty - 19, x0 + tw + 6, ty + 17]; let ok = l.v > 0 && vis; if (ok) for (const b of boxes) if (box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]) { ok = false; break; } if (ok) boxes.push(box);
      if (l.wait > 0 && ok) { l.wait -= dt; continue; } l.a += ((ok ? Math.min(1, l.v) : 0) - l.a) * (1 - Math.exp(-dt * (ok ? 12 : 7))); if (ok) l.w = Math.min(1, l.w + dt / (.22 + l.text.length * .012)); else if (l.a < .02) { l.a = 0; l.w = 0; continue; }
      const ex = dx > 0 ? tx - 9 : tx + 9, ey = ty + 2, len = Math.hypot(x - ex, y - ey) || 1, ux = (x - ex) / len, uy = (y - ey) / len, mx = (ex + x) / 2 - uy * len * l.b, my = (ey + y) / 2 + ux * len * l.b, qx = x - ux * 11, qy = y - uy * 11, lw = Math.max(0, Math.min(1, (l.w - .70) / .30)), pw = Math.max(1.55, this.f * .068);
      const path = l.w >= .72 ? l.full : this.part(l, Math.min(1, l.w / .72)), yb = ty + this.f * .24;
      g.globalAlpha = l.a; for (const [c, e] of [['rgba(6,6,14,.16)', 7.5], ['rgba(6,6,14,.34)', 3.6], ['#fff', 0]]) {
        g.strokeStyle = c; g.lineWidth = pw * .92 + e; if (lw > 0) { g.setLineDash([len * 1.15 * lw, 9999]); g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(mx, my, qx, qy); g.stroke(); g.setLineDash([]); }
        g.lineWidth = pw + e; g.setTransform(d, 0, 0, d, x0 * d, yb * d); g.stroke(path); g.setTransform(d, 0, 0, d, 0, 0);
      }
      if (lw >= 1) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,10,.6)'; g.shadowBlur = 7; g.fill(); g.shadowBlur = 0; }
    }
    g.globalAlpha = 1;
  }
}
