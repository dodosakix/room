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
