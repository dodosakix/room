// Shapes travel as small differences: every corner is guessed from the triangle before it, only the error is stored (written by pack.py).
export function shape(raw, e) {
  const { nv, ni, w } = e, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), A = new Int32Array(nv).fill(-1), B = new Int32Array(nv).fill(-1), C = new Int32Array(nv).fill(-1); let nx = 0;
  for (let i = 0; i < ni; i++) { let z = 0; for (let k = 0; k < w; k++) z |= raw[e.I + k * ni + i] << (8 * k); I[i] = nx - z; if (!z) nx++; }
  nx = 0; for (let t = 0; t < ni; t += 3) for (let k = 0; k < 3; k++) { const c = I[t + k]; if (c < nx) continue; let x = -1, y = -1; for (let j = 0; j < 3; j++) { const v = I[t + j]; if (j !== k && v < nx) { if (x < 0) x = v; else y = v; } }
    if (y >= 0) for (let s = t - 3, q = 0; s >= 0 && q < 24; s -= 3, q++) { const a = I[s], b = I[s + 1], d = I[s + 2], ha = a === x || a === y, hb = b === x || b === y, hd = d === x || d === y; if (ha + hb + hd === 2) { C[c] = !ha ? a : !hb ? b : d; break; } }
    A[c] = x < 0 ? c - 1 : x; B[c] = y; nx = c + 1; }
  // n numbers per corner. bytes 1 or 2, mean: guess from the middle of the edge instead of across it
  const get = (o, n, bytes, mean, sign) => { const a = new Int32Array(nv * n); for (let s = 0; s < n; s++) { const p = o + s * nv, h = p + n * nv; for (let i = 0; i < nv; i++) { const z = bytes === 1 ? raw[p + i] : raw[p + i] | raw[h + i] << 8, x = A[i], y = B[i], d = C[i]; let v = z & 1 ? -((z + 1) >> 1) : z >> 1; if (y >= 0) v += d >= 0 && !mean ? a[x * n + s] + a[y * n + s] - a[d * n + s] : (a[x * n + s] + a[y * n + s]) >> 1; else if (x >= 0) v += a[x * n + s]; a[i * n + s] = bytes === 2 ? v & 65535 : sign ? v << 24 >> 24 : v & 255; } } return a; };
  const nq = e.nq || 127, turn = a => { const o = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { let x = a[i * 2] / nq, y = a[i * 2 + 1] / nq; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const u = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = u; } const l = 127 / Math.hypot(x, y, z); o[i * 4] = Math.round(x * l); o[i * 4 + 1] = Math.round(y * l); o[i * 4 + 2] = Math.round(z * l); } return o; };   // a direction in two numbers
  const pad = (a, n, from, m, T) => { const o = new T(nv * 4); for (let i = 0; i < nv; i++) for (let k = 0; k < m; k++) o[i * 4 + k] = a[i * n + from + k]; return o; }, has = k => e[k] !== undefined, o = { I };
  { const a = get(e.P, 3, 2), p = o.P = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = a[i * 3 + k] * e.st[k] + e.lo[k]; }
  o.N = turn(get(e.N, 2, 1, 1, 1)); if (has('T')) o.T = turn(get(e.T, 2, 1, 1, 1));
  if (has('U')) { const a = get(e.U, 2, 2), u = o.U = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { u[i * 2] = a[i * 2] * e.us[0] + e.ul[0]; u[i * 2 + 1] = a[i * 2 + 1] * e.us[1] + e.ul[1]; } }
  if (has('W')) { const a = get(e.W, 2, 2), u = o.W = new Uint16Array(nv * 2); for (let i = 0; i < u.length; i++) u[i] = Math.min(65535, a[i] * 8); }
  if (has('L')) { const a = get(e.L, 5, 1, 1), k = e.q ? 255 / e.q : 1; if (e.q) for (let i = 0; i < a.length; i++) a[i] = Math.round(a[i] * k); o.L1 = pad(a, 5, 0, 3, Uint8Array); o.L2 = pad(a, 5, 3, 2, Uint8Array); }
  if (has('C')) o.C = pad(get(e.C, 4, 1, 1), 4, 0, 4, Uint8Array);
  if (has('B')) { const a = get(e.B, 6, 1, 1); o.B0 = pad(a, 6, 0, 3, Uint8Array); o.B1 = pad(a, 6, 3, 3, Uint8Array); }
  if (has('K')) { const a = get(e.K, 12, 1, 1, 1); for (let k = 0; k < 4; k++) o['K' + k] = pad(a, 12, k * 3, 3, Int8Array); }
  return o;
}
// Everything about a shape that takes time and needs no graphics chip: seen from its own turning point, how big it is, how dense its pictures lie on it, and the big ones cut into pieces of the size of a chair.
export function trim(o, e, off, cut) {
  const p = o.P, I = o.I, n = p.length, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { if (off) p[i + k] -= off[k]; const v = p[i + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; }
  const ball = L => { const c = [0, 1, 2].map(k => (L.lo[k] + L.hi[k]) / 2); let r = 0; const J = L.I, m = J ? J.length : n / 3; for (let i = 0; i < m; i++) { const q = (J ? J[i] : i) * 3; r = Math.max(r, (p[q] - c[0]) ** 2 + (p[q + 1] - c[1]) ** 2 + (p[q + 2] - c[2]) ** 2); } L.c = c; L.r = Math.sqrt(r); return L; };
  o.at = ball({ lo: a, hi: b });
  const dens = (u, one) => { let A = 0, U = 0; for (let k = 0, st = Math.max(1, Math.floor(I.length / 720)) * 3; k < I.length; k += st) { const x = I[k] * 3, y = I[k + 1] * 3, z = I[k + 2] * 3, x1 = p[y] - p[x], y1 = p[y + 1] - p[x + 1], z1 = p[y + 2] - p[x + 2], x2 = p[z] - p[x], y2 = p[z + 1] - p[x + 1], z2 = p[z + 2] - p[x + 2], q = I[k] * 2, r = I[k + 1] * 2, s = I[k + 2] * 2; A += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2); U += Math.abs((u[r] - u[q]) * (u[s + 1] - u[q + 1]) - (u[s] - u[q]) * (u[r + 1] - u[q + 1])); } return A > 0 ? Math.sqrt(U / A) / one : 0; };   // how many picture widths fit in a metre
  o.du = o.U ? dens(o.U, 1) : 0; o.dw = o.W ? dens(o.W, 65535) : 0;
  if (cut) {
    const M = new Map(), s = .75; for (let k = 0; k < I.length; k += 3) { const x = I[k] * 3, y = I[k + 1] * 3, z = I[k + 2] * 3, q = Math.floor((p[x] + p[y] + p[z]) / 3 / s) + ',' + Math.floor((p[x + 1] + p[y + 1] + p[z + 1]) / 3 / 1.1) + ',' + Math.floor((p[x + 2] + p[y + 2] + p[z + 2]) / 3 / s); (M.get(q) || M.set(q, []).get(q)).push(I[k], I[k + 1], I[k + 2]); }
    o.cells = [...M.values()].map(L => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of L) for (let k = 0; k < 3; k++) { const v = p[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } return ball({ I: n / 3 > 65535 ? new Uint32Array(L) : new Uint16Array(L), lo, hi }); });
  }
  return o;
}
