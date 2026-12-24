// Where you can walk and where the car can drive. Both come from the real shapes in the room: every triangle at that height is drawn into a map of the floor, then every spot learns how far it is from the nearest thing.
const X0 = 0, Y0 = .49, XW = 3.3, YW = 5.19, sx0 = 2.1, sy0 = 2.42;
class Map2 {
  constructor(c, a, b) { this.c = c; this.a = a; this.b = b; this.nx = Math.ceil(XW / c); this.ny = Math.ceil(YW / c); this.m = new Uint8Array(this.nx * this.ny); }
  dot(x, y) { const i = (x - X0) / this.c | 0, j = (y - Y0) / this.c | 0; if (x >= X0 && y >= Y0 && i < this.nx && j < this.ny) this.m[j * this.nx + i] = 1; }
  tri(p) {   // x y z of three corners, z up
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = p; if (Math.min(az, bz, cz) > this.b || Math.max(az, bz, cz) < this.a) return; const P = clip([[ax, ay, az], [bx, by, bz], [cx, cy, cz]], this.a, this.b); if (P.length < 2) return; const c = this.c; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let k = 0; k < P.length; k++) { const q = P[k], r = P[(k + 1) % P.length], n = Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / c * 1.5) || 1; for (let i = 0; i <= n; i++) this.dot(q[0] + (r[0] - q[0]) * i / n, q[1] + (r[1] - q[1]) * i / n); } if (x1 - x0 < c * 1.5 || y1 - y0 < c * 1.5) return;
    for (let j = Math.max(0, (y0 - Y0) / c | 0); j <= Math.min(this.ny - 1, (y1 - Y0) / c | 0); j++) { const y = Y0 + (j + .5) * c, xs = []; for (let k = 0; k < P.length; k++) { const q = P[k], r = P[(k + 1) % P.length]; if ((q[1] > y) !== (r[1] > y)) xs.push(q[0] + (r[0] - q[0]) * (y - q[1]) / (r[1] - q[1])); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, (xs[k] - X0) / c | 0); i <= Math.min(this.nx - 1, (xs[k + 1] - X0) / c | 0); i++) this.m[j * this.nx + i] = 1; }
  }
  done(sx, sy) {   // distance to the nearest thing: positive outside, negative inside. what cannot be reached from the middle of the room (the inside of a box) counts as full
    const { nx, ny, c } = this, m = this.m; { const seen = new Uint8Array(nx * ny), st = [((sy - Y0) / c | 0) * nx + ((sx - X0) / c | 0)]; seen[st[0]] = 1; while (st.length) { const k = st.pop(), i = k % nx; for (const q of [i > 0 ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx]) if (q >= 0 && q < seen.length && !seen[q] && !m[q]) { seen[q] = 1; st.push(q); } } for (let k = 0; k < m.length; k++) if (!seen[k]) m[k] = 1; } for (let i = 0; i < nx; i++) m[i] = m[(ny - 1) * nx + i] = 1; for (let j = 0; j < ny; j++) m[j * nx] = m[j * nx + nx - 1] = 1; const A = edt(m, nx, ny, 1), B = edt(m, nx, ny, 0), d = this.d = new Float32Array(nx * ny); for (let i = 0; i < d.length; i++) d[i] = (Math.sqrt(A[i]) - Math.sqrt(B[i])) * c; this.m = null; return this;
  }
  at(x, y) { const { nx, ny, c, d } = this, u = Math.min(nx - 1.001, Math.max(0, (x - X0) / c - .5)), v = Math.min(ny - 1.001, Math.max(0, (y - Y0) / c - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + nx] * (1 - a) + d[k + nx + 1] * a) * b; }
  room(r, sx, sy) {   // the floor a round person can really get to: far enough from everything, and in one piece with the middle of the room
    const { nx, ny, c, d } = this, f = this.f = new Uint8Array(nx * ny), st = [((sy - Y0) / c | 0) * nx + ((sx - X0) / c | 0)]; this.r = r; f[st[0]] = 1; while (st.length) { const k = st.pop(), i = k % nx; for (const q of [i > 0 ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx]) if (q >= 0 && q < f.length && !f[q] && d[q] >= r) { f[q] = 1; st.push(q); } }
  }
  ok(x, y) { const i = (x - X0) / this.c | 0, j = (y - Y0) / this.c | 0; return x > X0 && y > Y0 && i < this.nx && j < this.ny && this.f[j * this.nx + i] === 1 && this.at(x, y) >= this.r - .006; }
  near(x, y) { const { nx, ny, c, f } = this; let b = 1e9, o = null; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (f[j * nx + i]) { const u = X0 + (i + .5) * c, v = Y0 + (j + .5) * c, q = (u - x) ** 2 + (v - y) ** 2; if (q < b) { b = q; o = { x: u, y: v }; } } return o || { x: sx0, y: sy0 }; }
  step(o, x, y) {   // one step of a walk. what is in the way turns it aside, and where it would only shake it stands still. true when something was touched
    if (this.ok(x, y)) { o.x = x; o.y = y; return false; } const p = { x, y }; this.push(p, this.r + .002, 3); if (this.ok(p.x, p.y) && Math.hypot(p.x - o.x, p.y - o.y) < 1.5 * Math.hypot(x - o.x, y - o.y) + .002 && (p.x - o.x) * (x - o.x) + (p.y - o.y) * (y - o.y) >= 0) { o.x = p.x; o.y = p.y; } else if (this.ok(x, o.y)) o.x = x; else if (this.ok(o.x, y)) o.y = y; return true;
  }
  push(o, r, n = 4, most = .10) {   // moves a round thing out of whatever it touches, the shortest way
    let hit = false; for (let k = 0; k < n; k++) { const s = this.at(o.x, o.y); if (s >= r) break; hit = true; const e = this.c * .75; let gx = this.at(o.x + e, o.y) - this.at(o.x - e, o.y), gy = this.at(o.x, o.y + e) - this.at(o.x, o.y - e), l = Math.hypot(gx, gy); if (l < 1e-6) { gx = 1.6 - o.x; gy = 2.6 - o.y; l = Math.hypot(gx, gy) || 1; } const q = Math.min(r - s, most); o.x += gx / l * q; o.y += gy / l * q; } return hit;
  }
}
function clip(P, a, b) { for (const [s, k] of [[1, a], [-1, -b]]) { const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = p[2] * s - k, v = q[2] * s - k; if (u >= 0) o.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } } P = o; if (!P.length) break; } return P; }
function edt(m, nx, ny, w) {   // squared distance, in cells, to the nearest cell that is w
  const INF = 1e8, f = new Float64Array(nx * ny); for (let i = 0; i < f.length; i++) f[i] = m[i] === w ? 0 : INF; const N = Math.max(nx, ny), v = new Int32Array(N), z = new Float64Array(N + 1), g = new Float64Array(N);
  const line = (o, st, n) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < n; q++) g[q] = f[o + q * st]; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; f[o + q * st] = (q - p) * (q - p) + g[p]; } };
  for (let i = 0; i < nx; i++) line(i, nx, ny); for (let j = 0; j < ny; j++) line(j * nx, 1, nx); return f;
}
export class Space {
  constructor() { this.walk = new Map2(.02, .16, 1.62); this.car = new Map2(.01, .0135, .060); }
  add(p, off, I, heap) {   // a heap of clothes is only a skin: it fills everything under it
    const top = heap ? .55 : .060; const t = new Array(9); for (let k = 0; k < I.length; k += 3) { let lo = 9, hi = -9; for (let c = 0; c < 3; c++) { const i = I[k + c] * 3, h = p[i + 1] + off[1]; t[c * 3] = p[i] + off[0]; t[c * 3 + 1] = -(p[i + 2] + off[2]); t[c * 3 + 2] = h; if (h < lo) lo = h; if (h > hi) hi = h; } if (lo < 1.62 && hi > .16) this.walk.tri(t); if (lo < top && hi > .0135) { if (heap) for (let c = 2; c < 9; c += 3) t[c] = Math.max(.02, Math.min(.05, t[c])); this.car.tri(t); } } }
  load(b) { let o = 0; for (const M of [this.walk, this.car]) { for (let i = 0; i < M.m.length; i++) M.m[i] = b[o + (i >> 3)] >> (i & 7) & 1; o += Math.ceil(M.m.length / 8); } this.done(); }   // the same map, worked out while the site was built
  done() { this.walk.done(sx0, sy0); this.walk.room(.170, sx0, sy0); this.car.done(2.08, 2.42); }
}
export const LOOSE = /^(car|cw\d|glass|sash|shade\d|pull\d|blcard\d|cass|leos|leob|chain|lphones|phone|note\d)$/;   // things that are not in anybody's way
