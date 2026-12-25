// What has to be here before you can come in, and what arrives while you already look around.
// First: the shapes, the Leo of this hour and a small copy of every picture, about 4 MB. Then the sharp pictures, the ones you see most first, the car and the other Leo.
import * as T from 'three';
import * as I from './intro.js';
import { shape, trim } from './shape.js';
import { tree } from './pick.js';
const IBO = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, small = {}, texs = {}, info = new Map(), first = [], soon = [], queue = [], waits = [];
let D, R, C = {}, line = Promise.resolve(), running = 0, open = false, left = 0;
let later; export const inside = new Promise(r => later = r), come = () => later();   // for what can wait until the door is open
export const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });   // hands the page back for a moment so the water keeps moving
export const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- files. index.html has already asked for the first ones, before any code was here
export const file = async u => { const b = await window.first(u); window.first.drop(u); return b; };
export const json = async u => JSON.parse(await (await file(u)).text());
export const unpack = async u => new Uint8Array(await new Response((await file(u)).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
export function plan(d, r, o, files) {   // honest progress: every byte you are waiting for lifts the water
  D = d; R = r; C = o; const need = files.reduce((a, f) => a + (D.sz[f] || 0), 0), look = () => { let g = 0; for (const f of files) g += Math.min(window.seen[f] || 0, D.sz[f] || 0); I.progress(Math.min(1, g / need) * .90); }; window.onbytes = look; for (const f of files) window.first(f); look();
}

// ---- more hands: shapes are unfolded and pictures unpacked away from the page's own thread, which has a room to draw sixty times a second. where a browser does not allow it, the page does it itself
const HANDS = [], asked = new Map(); let nr = 0;
const work = async m => { const { id, L, b, o, half } = m.data, all = r => { const s = new Set(), f = x => { if (ArrayBuffer.isView(x)) s.add(x.buffer); else if (Array.isArray(x)) x.forEach(f); else if (x && typeof x === 'object') Object.values(x).forEach(f); }; f(r); return [...s]; };
  try {
    if (L) { const raw = new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); const back = []; for (const [i, e, off, cut] of L) { const r = trim(shape(raw, e), e, off, cut); const big = r.I.length > 3000 && !/^s_leo_\w*(face|eye|skin|chain)$/.test(e.m); if (m.data.trees || big) back.push([i, r.P.slice(), r.I.slice(), r.at.r, big]); postMessage({ id, i, r }, all(r)); }
      const rest = t => new Promise(r => setTimeout(r, t)); await rest(3500); if (m.data.trees) for (const [i, P, I] of back) { const t = tree(P, I); postMessage({ id, i, t }, all(t)); await rest(4); }
      try { if (!self.MeshoptSimplifier) { importScripts(m.data.thin); await MeshoptSimplifier.ready; } const F = ['ErrorAbsolute'], S = MeshoptSimplifier; for (const [i, P, I, r, big] of back) if (big) { const a = S.simplify(new Uint32Array(I), P, 3, 0, 2 * r / 230, F)[0], b = S.simplify(a, P, 3, 0, 2 * r / 80, F)[0], fit = x => P.length > 196600 ? new Uint32Array(x) : new Uint16Array(x), thin = [fit(a), fit(b)]; postMessage({ id, i, thin }, all(thin)); await rest(6); } } catch (e) { postMessage({ id, i: -1, why: String(e?.message || e) }); }   // from afar a shape needs few triangles: two thinner versions of the big ones, never more than a dot off at the size they are used for. not Leo's face: one dot is a lot there
      postMessage({ id }); }
    else { let r = await createImageBitmap(b, o); if (half && r.width > 256) { const w = r.width >> 1, h = r.height >> 1; r.close(); r = await createImageBitmap(b, { ...o, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); } postMessage({ id, r }, [r]); }
  } catch (e) { postMessage({ id, bad: String(e?.message || e) }); } };
try { const n = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 2 : Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)), u = URL.createObjectURL(new Blob([`const shape=${shape};\nconst trim=${trim};\nconst tree=${tree};\nonmessage=${work}`], { type: 'text/javascript' }));
  for (let i = 0; i < n; i++) { const w = new Worker(u), h = { w, n: 0 }; w.onmessage = m => { const d = m.data, a = asked.get(d.id); if (!a) return; if (d.bad) { asked.delete(d.id); h.n--; a.no(new Error(d.bad)); return; } if (d.i === undefined) { asked.delete(d.id); h.n--; } a.f(d); }; w.onerror = e => { e.preventDefault?.(); console.warn('hands', e.message); HANDS.splice(HANDS.indexOf(h), 1); for (const [k, a] of asked) if (a.h === h) { asked.delete(k); a.no(new Error('hand lost')); } }; HANDS.push(h); }
} catch (e) { console.warn('hands', e.message); }
const ask = (m, f, no, h = HANDS.reduce((a, x) => x.n < a.n ? x : a)) => { const id = ++nr; h.n++; asked.set(id, { h, f, no }); h.w.postMessage({ id, ...m }); return id; };
export async function unfold(u, L, onTree, onThin) {   // a pack: a promise for every shape in it. L: [its entry, its turning point, cut into pieces]
  const b = await file(u), out = L.map(() => { let y, n; const p = new Promise((a, c) => { y = a; n = c; }); p.catch(() => { }); return { p, y, n }; }), k = Math.min(HANDS.length, L.length); let raw; const self = async i => trim(shape(await (raw ??= new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(x => new Uint8Array(x))), L[i][0]), ...L[i]);
  if (k) { const G = Array.from({ length: k }, () => ({ n: 0, L: [] })); L.forEach((q, i) => { const g = G.reduce((a, x) => x.n < a.n ? x : a); g.n += q[0].nv + q[0].ni * .4 + 300; g.L.push([i, ...q]); }); const free = [...HANDS].sort((a, c) => a.n - c.n);
    G.forEach((g, j) => { ask({ L: g.L, b, trees: !!onTree, thin: new URL('thin.js', document.baseURI).href }, d => { if (d.t) onTree(d.i, d.t); else if (d.thin) onThin(d.i, d.thin); else if (d.r) out[d.i].y(d.r); else if (d.why) console.warn('thin', d.why); }, () => g.L.forEach(q => out[q[0]].n()), free[j]); }); }
  return L.map((q, i) => () => k ? out[i].p.catch(() => self(i)) : self(i));
}
export const unpic = (b, o, half) => HANDS.length ? new Promise((y, n) => ask({ b, o, half }, d => y(d.r), n)) : Promise.reject();

// ---- pictures: a small copy at once, the sharp one later
const kind = u => u.endsWith('png') ? 'image/png' : 'image/webp';
const book = async u => { const b = await (await file(u)).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; for (const [f, s, whole] of h) { small[f] = { b: new Blob([new Uint8Array(b, o, s)], { type: kind(f) }), whole }; o += s; } }, tiny = book('mini.bin'); let tiny2 = null;
const has = async u => { await tiny; if (!(u in small) && D?.book2?.includes(u)) await (tiny2 ??= book('mini2.bin')); return small[u]; };   // what only the late things wear comes in a second book
export const blob = async u => { await has(u); return small[u]?.b || await (await window.get(u)).blob(); };
async function decode(b, half) {
  try { return await unpic(b, IBO, half); } catch { }
  try { let im = await createImageBitmap(b, IBO); if (half && im.width > 256) { const w = im.width >> 1, h = im.height >> 1; im.close(); im = await createImageBitmap(b, { ...IBO, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); } return im; }
  catch { const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); URL.revokeObjectURL(im.src); return im; }
}
function show(t, im) {   // onto the graphics chip in one go: for the small copies, behind the water. the copy in the page's memory goes
  const i = info.get(t); if (i.gl) { drop(t, i); } else if (i.up) { t.dispose(); for (const c of i.kids) c.dispose(); } i.up = true; t.flipY = !im.close; t.image = im; t.needsUpdate = true; for (const c of i.kids) { c.flipY = t.flipY; c.version++; } R.initTexture(t); if (im.close) { const { width, height } = im; im.close(); t.image = { width, height }; }
}
// ---- once you are inside a picture travels in thin strips, a few in every frame, into a place of its own. it takes the place of the small copy when the last strip is there. so nobody ever waits for a picture
const up = [], WR = { [T.RepeatWrapping]: 'REPEAT', [T.ClampToEdgeWrapping]: 'CLAMP_TO_EDGE', [T.MirroredRepeatWrapping]: 'MIRRORED_REPEAT' }, FI = { [T.NearestFilter]: 'NEAREST', [T.LinearFilter]: 'LINEAR', [T.LinearMipmapLinearFilter]: 'LINEAR_MIPMAP_LINEAR', [T.LinearMipmapNearestFilter]: 'LINEAR_MIPMAP_NEAREST', [T.NearestMipmapNearestFilter]: 'NEAREST_MIPMAP_NEAREST' };
let G, X, SK = false;   // SK: this browser can take a part of a picture
function bind(g) { const u = G.TEXTURE0 + 9; R.state.activeTexture(u); R.state.bindTexture(G.TEXTURE_2D, g, u); }
export async function learn() {   // does this browser take a part of a picture? asked once, with two dots
  G = R.getContext(); X = G.getExtension('EXT_texture_filter_anisotropic'); try { const im = await createImageBitmap(new ImageData(new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255]), 1, 2), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), g = G.createTexture(), f = G.createFramebuffer(), px = new Uint8Array(4); bind(g); G.texStorage2D(G.TEXTURE_2D, 1, G.RGBA8, 1, 1); raw(im, 0, 1, 1); R.state.bindFramebuffer(G.FRAMEBUFFER, f); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, g, 0); G.readPixels(0, 0, 1, 1, G.RGBA, G.UNSIGNED_BYTE, px); SK = !G.getError() && px[1] > 200 && px[0] < 60; R.state.bindFramebuffer(G.FRAMEBUFFER, null); G.deleteFramebuffer(f); R.state.unbindTexture(); G.deleteTexture(g); im.close(); } catch (e) { console.warn('strips', e.message); }
  return SK;
}
function raw(im, y0, y, h) {   // h rows of im, from row y on, to row y0
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); G.pixelStorei(G.UNPACK_ALIGNMENT, 4); G.pixelStorei(G.UNPACK_COLORSPACE_CONVERSION_WEBGL, G.NONE); G.pixelStorei(G.UNPACK_SKIP_ROWS, y); G.texSubImage2D(G.TEXTURE_2D, 0, 0, y0, im.width, h, G.RGBA, G.UNSIGNED_BYTE, im); G.pixelStorei(G.UNPACK_SKIP_ROWS, 0);
}
function seat(t, w, h) {   // an empty place of the right size
  const g = G.createTexture(), P = (a, b) => G.texParameteri(G.TEXTURE_2D, a, b), mip = t.generateMipmaps && t.minFilter !== T.LinearFilter && t.minFilter !== T.NearestFilter; bind(g); G.texStorage2D(G.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, t.colorSpace === T.SRGBColorSpace ? G.SRGB8_ALPHA8 : G.RGBA8, w, h);
  P(G.TEXTURE_WRAP_S, G[WR[t.wrapS]]); P(G.TEXTURE_WRAP_T, G[WR[t.wrapT]]); P(G.TEXTURE_MIN_FILTER, G[FI[t.minFilter]]); P(G.TEXTURE_MAG_FILTER, G[FI[t.magFilter]]); if (X && t.anisotropy > 1) G.texParameterf(G.TEXTURE_2D, X.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, R.capabilities.getMaxAnisotropy())); return { g, mip };
}
const wear = (c, g) => { const p = R.properties.get(c); p.__webglTexture = g; p.__webglInit = true; p.__version = c.version; };   // three.js finds the finished picture where it looks for it
function drop(t, i) { G.deleteTexture(i.gl); i.gl = null; }
function finish(j) {
  const { t, im } = j, i = info.get(t), old = i.gl; if (i.up && !old) { t.dispose(); for (const c of i.kids) c.dispose(); } i.up = true; i.gl = j.g; t.image = { width: im.width, height: im.height }; for (const c of [t, ...i.kids]) wear(c, j.g); if (old) G.deleteTexture(old); im.close();
}
export const lay = (t, im, pri = 0) => new Promise(r => { if (!im.close || !SK) { turn(() => show(t, im)).then(r); return; } up.push({ t, im, y: 0, r, pri }); up.sort((a, b) => b.pri - a.pri || b.y - a.y); });
const later_ = []; export const slice = () => new Promise(r => later_.push(r));   // other work in small pieces: the next one when its frame comes
export let sent = 0;
export function tick(bytes, work = true) {   // called once in every frame: so many bytes may travel now
  if (work && later_.length) later_.shift()(); let n = 3;
  while (up.length && bytes > 0 && n--) {
    const j = up[0], w = j.im.width, h = j.im.height, row = w * 4; if (!j.g) { Object.assign(j, seat(j.t, w, h)); bytes -= 1 << 17; } else bind(j.g);
    if (j.y < h) { const k = Math.min(h - j.y, Math.max(8, Math.floor(bytes / row))); raw(j.im, j.y, j.y, k); j.y += k; bytes -= k * row; sent += k * row; if (j.y < h) break; if (bytes < 1 << 18) break; }
    if (j.mip) G.generateMipmap(G.TEXTURE_2D); up.shift(); finish(j); j.r(); bytes -= 1 << 19;
  }
  R.state.unbindTexture();
}
export const travelling = () => up.length;
const turn = f => (line = line.then(() => wait(C.gap?.() ?? 12)).then(f).catch(e => console.warn(e.message)));   // one at a time, with room for a frame in between
const done = async t => { const i = info.get(t), q = i.q; i.q = null; for (const f of q || []) { if (open) await slice(); f(); } };
export const when = (t, f) => { const i = info.get(t); i.q ? i.q.push(f) : f(); };   // runs f once the sharp picture is there
export const kid = t => { const v = t.source.version, c = t.clone(); t.source.version = v; c.userData = {}; const i = info.get(t); i?.kids.push(c); if (i?.gl) wear(c, i.gl); return c; };   // the same picture with an offset of its own
export function picture(u, set) {
  return texs[u] ??= (() => { const t = new T.Texture(); info.set(t, { u, q: [], kids: [], up: false, lv: 0, on: [], side: 0 }); set(t); left++;
    const p = (async () => { const s = await has(u); if (s) { const im = await decode(s.b); small[u] = null; info.get(t).side = Math.sqrt(im.width * im.height); if (open) await lay(t, im, 1e9); else show(t, im); if (s.whole) return done(t); } queue.push(t); })().catch(e => console.warn(u, e.message)).then(() => { left--; pump(); }); (open ? soon : first).push(p); return t; })();
}
const score = t => { const u = info.get(t).u; return ((D.see?.[C.phone ? 'phone' : 'desk']?.[u] || 0) + 1) * (C.like?.(u) ?? 1); };
// ---- how sharp does it have to be? as sharp as the screen can show it from where you stand, and not a dot more. what you walk up to grows sharp on the way there
const eyes = [], ev = new T.Vector3(), iv = new T.Matrix4();
export const wears = (t, box, place, k) => info.get(t)?.on.push([box, place, k]);   // who wears it: its box, the thing it moves with, and how many picture widths fit in a metre
function dots(i) { if (!i.on.length || !eyes.length) return Infinity; let n = 0; for (const [p, f] of eyes) for (const [box, place, k] of i.on) { if (!(k > 0)) return Infinity; ev.copy(p); if (place) ev.applyMatrix4(iv.copy(place.matrixWorld).invert()); n = Math.max(n, f / Math.max(.08, box.distanceToPoint(ev)) / k); } return n; }   // so many dots across the screen can show of it
function goal(t) {   // 0: the small copy is all one can see, 1: half the size, 2: all of it
  const i = info.get(t), u = i.u; if (C.all) return D.mob?.[u] && C.phone ? 1 : 2; if (C.idle?.(u)) return 0; const n = dots(i); if (n <= i.side) return 0; if (!D.mob?.[u]) return 2; if (C.phone) return 1; const d = D.dim?.[u]; return !d || n > Math.sqrt(d[0] * d[1]) / 2 ? 2 : 1;
}
const open_ = t => { const g = goal(t); return g > info.get(t).lv ? g : 0; };
export function near(...e) { eyes.length = 0; for (const x of e) if (x) eyes.push(x); pump(); }   // where the visitor is, and where he is flying to: [place, dots per metre at one metre]
const keep = new Map(), path = (u, g) => g === 1 && D.mob?.[u] ? 'm/' + u : u;
let gates = 0; const gate = async () => { while (gates + up.length > 1) await wait(24); gates++; };   // unpacked is only what can travel soon: it needs room, and the hands
async function sharp(t, g) {
  const i = info.get(t), u = path(i.u, g); for (let n = 0; n < 3; n++) try { let b = keep.get(u); if (b) keep.delete(u); else { const r = await window.get(u, { priority: 'low' }); if (!r.ok) throw new Error(r.status); b = await r.blob(); } await gate(); let im; try { im = await decode(b, C.half); } finally { gates--; } await lay(t, im, score(t)); i.lv = g; done(t); return; } catch (e) { console.warn(u, e.message); await wait(1500 << n); } i.lv = g;   // a lost connection is no reason to stay blurred
}
function pump() {
  if (!open) return; while (running < (C.phone ? 3 : 5)) { let b = -1, m = -1, g = 0; for (let k = 0; k < queue.length; k++) { const q = open_(queue[k]); if (!q) continue; const s = score(queue[k]); if (s > m) { m = s; b = k; g = q; } } if (b < 0) break; const t = queue.splice(b, 1)[0]; running++; sharp(t, g).then(() => { running--; if (info.get(t).lv < 2 && D.mob?.[info.get(t).u] && !C.phone) queue.push(t); pump(); }); }
  if (!running && !left) for (const f of waits.splice(0)) f();
}
export async function ahead() {   // everything is there and nobody moves: what may be wanted next is fetched, but not unpacked
  if (C.phone || navigator.connection?.saveData) return; for (const t of [...queue].sort((a, b) => score(b) - score(a))) { const i = info.get(t), u = path(i.u, 2); if (i.lv > 1 || keep.has(u)) continue; try { const r = await window.get(u, { priority: 'low' }); if (r.ok && i.lv < 2) keep.set(u, await r.blob()); } catch { return; } await wait(160); }
}
export const ready = async () => { let n; do { n = first.length; await Promise.all(first); } while (n !== first.length); };   // every small picture is up
export const dressed = () => Promise.all(soon.splice(0));   // the small pictures of what came later are up
export const background = () => { open = true; window.onbytes = null; const p = new Promise(r => waits.push(r)); pump(); return p; };   // the sharp ones start to come. ends when all are here
export const opts = o => Object.assign(C, o);   // for tests
export const count = () => ({ queue: queue.length, open: queue.filter(open_).length, running, left, travelling: up.length, sent: Math.round(sent / 1e6), levels: [...info.values()].reduce((a, i) => (a[i.lv]++, a), [0, 0, 0]) });
