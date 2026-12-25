import * as T from 'three';
// What does the mouse point at? Every shape gets a tree of boxes over its triangles, grown away from the page's own thread. Without it one question went through every triangle in sight, which took up to 23 ms.
export function tree(P, I) {
  const n = I.length / 3, C = new Float32Array(n * 3), B = new Float32Array(n * 6), O = new Uint32Array(n), N = [], K = [];
  for (let t = 0; t < n; t++) { O[t] = t; const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3; for (let k = 0; k < 3; k++) { const x = P[a + k], y = P[b + k], z = P[c + k], lo = Math.min(x, y, z), hi = Math.max(x, y, z); B[t * 6 + k] = lo; B[t * 6 + 3 + k] = hi; C[t * 3 + k] = (lo + hi) / 2; } }
  const grow = (s, e) => { const at = K.length / 2; K.push(0, 0); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9]; for (let i = s; i < e; i++) { const t = O[i]; for (let k = 0; k < 3; k++) { const l = B[t * 6 + k], h = B[t * 6 + 3 + k], c = C[t * 3 + k]; if (l < lo[k]) lo[k] = l; if (h > hi[k]) hi[k] = h; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; } }
    N.push(lo[0] - 1e-5, lo[1] - 1e-5, lo[2] - 1e-5, hi[0] + 1e-5, hi[1] + 1e-5, hi[2] + 1e-5); if (e - s <= 6) { K[at * 2] = s; K[at * 2 + 1] = -(e - s); return at; }
    const d = [0, 1, 2].map(k => ch[k] - cl[k]), k = d[0] > d[1] ? d[0] > d[2] ? 0 : 2 : d[1] > d[2] ? 1 : 2, m = (cl[k] + ch[k]) / 2; let i = s, j = e - 1; while (i <= j) { if (C[O[i] * 3 + k] < m) i++; else { const q = O[i]; O[i] = O[j]; O[j--] = q; } } if (i === s || i === e) i = (s + e) >> 1;
    grow(s, i); K[at * 2] = at + 1; K[at * 2 + 1] = grow(i, e); return at; };
  if (n) grow(0, n); return { N: new Float32Array(N), K: new Int32Array(K), O };
}

const inv = new T.Matrix4(), ry = new T.Ray(), sp = new T.Sphere(), st = new Int32Array(128), pt = new T.Vector3();
export function cast(r, out) {   // stands in for three.js's own raycast: the nearest triangle of this shape, or nothing
  const g = this.geometry, t = g.tree; if (!t) return T.Mesh.prototype.raycast.call(this, r, out); if (!this.material) return;
  sp.copy(g.boundingSphere).applyMatrix4(this.matrixWorld); if (r.ray.origin.distanceTo(sp.center) - sp.radius > r.far || !r.ray.intersectsSphere(sp)) return;
  inv.copy(this.matrixWorld).invert(); ry.copy(r.ray); const o = ry.origin.applyMatrix4(inv), e = pt.copy(r.ray.origin).add(r.ray.direction).applyMatrix4(inv).sub(o), dx = e.x, dy = e.y, dz = e.z, ox = o.x, oy = o.y, oz = o.z, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz, { N, K, O } = t, P = g.attributes.position.array, I = (g.lod ? g.lod[0] : g.index).array, side = this.material.side;   // the direction keeps its length, so a step along it is a metre of the room whatever the size of the shape
  let best = r.far, hit = -1, bu = 0, bv = 0, n = 0; st[n++] = 0;
  while (n) { const q = st[--n], a = q * 6, x0 = (N[a] - ox) * ix, x1 = (N[a + 3] - ox) * ix, y0 = (N[a + 1] - oy) * iy, y1 = (N[a + 4] - oy) * iy, z0 = (N[a + 2] - oz) * iz, z1 = (N[a + 5] - oz) * iz, lo = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), hi = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)); if (!(hi >= Math.max(lo, r.near)) || lo > best) continue;
    const c = K[q * 2 + 1]; if (c > 0) { st[n++] = K[q * 2]; st[n++] = c; continue; }
    for (let i = K[q * 2], m = i - c; i < m; i++) { const k = O[i] * 3, A = I[k] * 3, Bb = I[k + 1] * 3, Cc = I[k + 2] * 3, ax = P[A], ay = P[A + 1], az = P[A + 2], e1x = P[Bb] - ax, e1y = P[Bb + 1] - ay, e1z = P[Bb + 2] - az, e2x = P[Cc] - ax, e2y = P[Cc + 1] - ay, e2z = P[Cc + 2] - az, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (side === T.FrontSide ? det <= 0 : side === T.BackSide ? det >= 0 : det === 0) continue;
      const f = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) continue; const s = f * (e2x * qx + e2y * qy + e2z * qz); if (s > r.near && s < best) { best = s; hit = O[i]; bu = u; bv = v; } } }
  if (hit < 0) return; const k = hit * 3, a = I[k], b = I[k + 1], c = I[k + 2], U = g.attributes.uv, h = { distance: best, point: r.ray.at(best, new T.Vector3()), object: this, faceIndex: hit, face: { a, b, c, normal: new T.Vector3(P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]).cross(new T.Vector3(P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2])).normalize(), materialIndex: 0 } };
  if (U) h.uv = new T.Vector2(U.getX(a) * (1 - bu - bv) + U.getX(b) * bu + U.getX(c) * bv, U.getY(a) * (1 - bu - bv) + U.getY(b) * bu + U.getY(c) * bv); out.push(h);
}
