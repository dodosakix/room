// What has to be here before you can come in, and what arrives while you already look around.
// First: the shapes, the Leo of this hour and a small copy of every picture, about 4 MB. Then the sharp pictures, the ones you see most first, the car and the other Leo.
import * as T from 'three';
import * as I from './intro.js';
export { shape } from './shape.js';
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

// ---- pictures: a small copy at once, the sharp one later
const kind = u => u.endsWith('png') ? 'image/png' : 'image/webp';
const book = async u => { const b = await (await file(u)).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; for (const [f, s, whole] of h) { small[f] = { b: new Blob([new Uint8Array(b, o, s)], { type: kind(f) }), whole }; o += s; } }, tiny = book('mini.bin'); let tiny2 = null;
const has = async u => { await tiny; if (!(u in small) && D?.book2?.includes(u)) await (tiny2 ??= book('mini2.bin')); return small[u]; };   // what only the late things wear comes in a second book
export const blob = async u => { await has(u); return small[u]?.b || await (await window.get(u)).blob(); };
async function decode(b, half) {   // away from the page's own thread, so nothing stutters
  try { let im = await createImageBitmap(b, IBO); if (half && im.width > 256) { const w = im.width >> 1, h = im.height >> 1; im.close(); im = await createImageBitmap(b, { ...IBO, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); } return im; }
  catch { const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); URL.revokeObjectURL(im.src); return im; }
}
function show(t, im) {   // onto the graphics chip. the copy in the page's memory goes
  const i = info.get(t); if (i.up) { t.dispose(); for (const c of i.kids) c.dispose(); } i.up = true; t.flipY = !im.close; t.image = im; t.needsUpdate = true; for (const c of i.kids) { c.flipY = t.flipY; c.version++; } R.initTexture(t); if (im.close) { const { width, height } = im; im.close(); t.image = { width, height }; }
}
const turn = f => (line = line.then(() => wait(C.gap?.() ?? 12)).then(f).catch(e => console.warn(e.message)));   // one at a time, with room for a frame in between
const done = t => { const i = info.get(t), q = i.q; i.q = null; for (const f of q || []) f(); };
export const when = (t, f) => { const i = info.get(t); i.q ? i.q.push(f) : f(); };   // runs f once the sharp picture is there
export const kid = t => { const v = t.source.version, c = t.clone(); t.source.version = v; c.userData = {}; info.get(t)?.kids.push(c); return c; };   // the same picture with an offset of its own
export function picture(u, set) {
  return texs[u] ??= (() => { const t = new T.Texture(); info.set(t, { u, q: [], kids: [], up: false }); set(t); left++;
    const p = (async () => { const s = await has(u); if (s) { const im = await decode(s.b); small[u] = null; show(t, im); if (s.whole) return done(t); } queue.push(t); })().catch(e => console.warn(u, e.message)).then(() => { left--; pump(); }); (open ? soon : first).push(p); return t; })();
}
const score = t => { const u = info.get(t).u; return ((D.see?.[C.phone ? 'phone' : 'desk']?.[u] || 0) + 1) * (C.like?.(u) ?? 1); };
async function sharp(t) {
  const u = info.get(t).u; for (let n = 0; n < 3; n++) try { const r = await window.get(C.phone && D.mob?.[u] ? 'm/' + u : u, { priority: 'low' }); if (!r.ok) throw new Error(r.status); const im = await decode(await r.blob(), C.half); await turn(() => { show(t, im); done(t); }); return; } catch (e) { console.warn(u, e.message); await wait(1500 << n); }   // a lost connection is no reason to stay blurred
}
function pump() {
  if (!open) return; while (running < (C.phone ? 3 : 6) && queue.length) { let b = 0; for (let i = 1; i < queue.length; i++) if (score(queue[i]) > score(queue[b])) b = i; const t = queue.splice(b, 1)[0]; running++; sharp(t).then(() => { running--; pump(); }); }
  if (!running && !queue.length && !left) for (const f of waits.splice(0)) f();
}
export const ready = async () => { let n; do { n = first.length; await Promise.all(first); } while (n !== first.length); };   // every small picture is up
export const dressed = () => Promise.all(soon.splice(0));   // the small pictures of what came later are up
export const background = () => { open = true; window.onbytes = null; const p = new Promise(r => waits.push(r)); pump(); return p; };   // the sharp ones start to come. ends when all are here
export const count = () => ({ queue: queue.length, running, left });
