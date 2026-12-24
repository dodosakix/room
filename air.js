// Free air: how far every spot of the room is from the nearest thing, on a grid of five centimetres that was worked out from the real shapes while the site was built. With it the view never goes into anything: it slides along things, and from one place to another it flies around them.
export class Air {
  constructor(b, h) { const [nx, ny, nz] = this.n = h.n, d = this.d = new Uint8Array(b.length); this.o = h.o; this.c = h.c; this.q = h.q; let i = 0; for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { let s = 0; for (let z = 0; z < nz; z++, i++) { s += b[i]; d[i] = y ? s + d[i - nz] : s; } } }   // only the changes were stored
  at(x, y, z) {   // metres to the nearest thing, .30 at most
    const { n, o, c, d } = this, u = Math.min(n[0] - 1.001, Math.max(0, (x - o[0]) / c - .5)), v = Math.min(n[1] - 1.001, Math.max(0, (y - o[1]) / c - .5)), w = Math.min(n[2] - 1.001, Math.max(0, (z - o[2]) / c - .5)), i = u | 0, j = v | 0, k = w | 0, f = u - i, g = v - j, h = w - k, Y = n[2], X = Y * n[1], p = i * X + j * Y + k, L = q => d[q] * (1 - h) + d[q + 1] * h;
    return ((L(p) * (1 - g) + L(p + Y) * g) * (1 - f) + (L(p + X) * (1 - g) + L(p + X + Y) * g) * f) * this.q;
  }
  of(p) { return this.at(p.x, -p.z, p.y); }   // the page's own axes: y up, z towards you
  push(p, r) {   // out of whatever it is too close to, the shortest way
    for (let k = 0; k < 5; k++) { const x = p.x, y = -p.z, z = p.y, s = this.at(x, y, z); if (s >= r - .001) return true; const e = .03, a = this.at(x + e, y, z) - this.at(x - e, y, z), b = this.at(x, y + e, z) - this.at(x, y - e, z), c = this.at(x, y, z + e) - this.at(x, y, z - e), l = Math.hypot(a, b, c); if (l < 1e-5) return false; const m = Math.min(r - s, .03) / l; p.x += a * m; p.z -= b * m; p.y += c * m; } return this.of(p) >= r - .012;
  }
  slide(p, t, r) {   // p goes to t in small steps and gives way to things. true when it got there
for (let i = Math.min(90, Math.ceil(p.distanceTo(t) / .02)); i > 0; i--) { const d = p.distanceTo(t); if (d < 1e-5) break; const k = Math.min(1, .02 / d); p.x += (t.x - p.x) * k; p.y += (t.y - p.y) * k; p.z += (t.z - p.z) * k; this.push(p, r); } return p.distanceTo(t) < .006;
  }
  clear(a, b, r, up = 0, ends = 0) {   // is the straight way free (with a little arc). near both ends less room is enough
    const n = Math.max(2, Math.ceil(a.distanceTo(b) / .03)); for (let i = 0; i <= n; i++) { const e = i / n, s = Math.min(e, 1 - e) * n * .03; if (this.at(a.x + (b.x - a.x) * e, -(a.z + (b.z - a.z) * e), a.y + (b.y - a.y) * e + Math.sin(e * Math.PI) * up) < (s < ends ? Math.min(r, .03 + .5 * s) : r)) return false; } return true;
  }
  way(a, b, V) {   // a way around things: first cell by cell (ten centimetres), then pulled straight, then made round. gives points, or null when straight ahead is free
    const up = .05 * a.distanceTo(b); if (this.clear(a, b, .085, up, .25)) return null;
    const { o, n, c } = this, C = c * 2, N = n.map(v => v >> 1), Y = N[2], X = Y * N[1], S = X * N[0], P = i => [o[0] + ((i / X | 0) + .5) * C, o[1] + ((i % X / Y | 0) + .5) * C, o[2] + (i % Y + .5) * C], I = p => { const q = [p.x, -p.z, p.y].map((v, k) => Math.min(N[k] - 1, Math.max(0, (v - o[k]) / C | 0))); return q[0] * X + q[1] * Y + q[2]; };
    const s = I(a), g = I(b), G = P(g), A = P(s), cost = new Float32Array(S).fill(1e9), from = new Int32Array(S).fill(-1), heap = [], F = [], put = (i, f) => { let k = heap.length; heap.push(i); F.push(f); while (k) { const q = (k - 1) >> 1; if (F[q] <= f) break; heap[k] = heap[q]; F[k] = F[q]; k = q; } heap[k] = i; F[k] = f; }, get = () => { const r = heap[0], i = heap.pop(), f = F.pop(), m = heap.length; if (m) { let k = 0; for (;;) { let q = 2 * k + 1; if (q >= m) break; if (q + 1 < m && F[q + 1] < F[q]) q++; if (F[q] >= f) break; heap[k] = heap[q]; F[k] = F[q]; k = q; } heap[k] = i; F[k] = f; } return r; };
    const far = i => { const p = P(i); return Math.hypot(p[0] - G[0], p[1] - G[1], p[2] - G[2]); }; cost[s] = 0; put(s, far(s)); const done = new Uint8Array(S);
    while (heap.length) {
      const i = get(); if (done[i]) continue; done[i] = 1; if (i === g) break; const p = P(i), x = i / X | 0, y = i % X / Y | 0, z = i % Y;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) { if (!dx && !dy && !dz || x + dx < 0 || y + dy < 0 || z + dz < 0 || x + dx >= N[0] || y + dy >= N[1] || z + dz >= N[2]) continue; const j = i + dx * X + dy * Y + dz; if (done[j]) continue; const q = P(j), w = this.at(...q), near = Math.min(Math.hypot(q[0] - G[0], q[1] - G[1], q[2] - G[2]), Math.hypot(q[0] - A[0], q[1] - A[1], q[2] - A[2])); if (w < .075 && near > .22) continue; const m = this.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); if (m < .05 && near > .22) continue; const t = cost[i] + Math.hypot(dx, dy, dz) * C * (1 + 14 * Math.max(0, .20 - w)); if (t < cost[j]) { cost[j] = t; from[j] = i; put(j, t + far(j)); } }
    }
    if (from[g] < 0 && g !== s) return null; let L = []; for (let i = g; i >= 0; i = from[i]) { const p = P(i); L.push(new V(p[0], p[2], -p[1])); if (i === s) break; } L.reverse(); L[0] = a.clone(); L[L.length - 1] = b.clone();
    const T = [L[0]]; for (let i = 0; i < L.length - 1;) { let j = L.length - 1; while (j > i + 1 && !this.clear(L[i], L[j], .10, 0, i === 0 || j === L.length - 1 ? .25 : 0)) j--; T.push(L[j]); i = j; }   // pulled straight
    let R = [T[0]]; for (let i = 1; i < T.length; i++) { const m = Math.max(1, Math.ceil(T[i].distanceTo(T[i - 1]) / .06)); for (let k = 1; k <= m; k++) R.push(T[i - 1].clone().lerp(T[i], k / m)); }
    for (let q = 0; q < 26; q++) { const O = R.map(p => p.clone()); for (let i = 1; i < R.length - 1; i++) { R[i].copy(O[i - 1]).add(O[i + 1]).multiplyScalar(.25).addScaledVector(O[i], .5); if (q % 3 === 2) this.push(R[i], Math.min(.10, .03 + .5 * .06 * Math.min(i, R.length - 1 - i))); } } return R;   // and round
  }
}
