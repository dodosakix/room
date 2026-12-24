// What time it is in the room. The sky, the patch of sun on the floor, the lamp and my roommate all follow the real sun over Amherst.
import * as T from 'three';
import { Sun } from './pipe.js';
import { sunAt } from './wx.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// how strong the light from the sky is (night = 1) for every height of the sun, in red, green and blue. the evening is warmer than the morning
const SKY = [[-17, .42, .58, 1], [-10, .62, .86, 1.55], [-6, 1.9, 2.15, 3.7], [-3, 4.6, 4.5, 6.2], [0, 8.6, 8.4, 9.8], [4, 14, 14.6, 16.6], [10, 20.5, 21.8, 24.6], [30, 25, 27.4, 30.8], [72, 28, 30.5, 34]], WARM = [1.34, .98, .72];
const DAY = 864e5, W = [[1.24, 2.64], [3.87, 4.90]];
export const shift = () => { const h = /[?&]time=([\d.]+)/.exec(location.search), f = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); return h ? (Math.min(24, +h[1]) - f.getHours() - f.getMinutes() / 60) * 36e5 : 0; };   // ?time=20 opens the room at eight in the evening
const HALF = .5;   // where it falls directly the sun is drawn half as strong as it is: a phone does the same, or paper and notes would be plain white
export class Day {
  constructor({ R, scene, U, VIEW, snow, rain, open, quiet }) {
    Object.assign(this, { R, scene, U, VIEW, snow, rain, open }); this.off = shift();
    this.go = null; this.t = Date.now() + this.off; this.name = 'now'; this.alt = -20; this.az = 0; this.q = 0; this.cloud = .15; this.fog = 0; this.dirty = 9; this.base = new T.Vector3(); this.sig = 1e9; this.boost = new T.Vector3(); this.sky = [0, 0];
    const w = quiet ? 1024 : 2048, h = w / 2, dt = new T.DepthTexture(w, h, T.UnsignedIntType); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(w, h, { depthTexture: dt, generateMipmaps: false }); Sun.t.value = dt;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 9); this.cam.layers.set(1); this.cam.matrixAutoUpdate = false; this.mat = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }); this.d = new T.Vector3(-1, 0, 0); { const o = R.getRenderTarget(); R.setRenderTarget(this.rt); R.clear(true, true, false); R.setRenderTarget(o); }   // the shadow picture has to exist before anything is drawn with it
  }
  now() { return new Date(this.t); }
  // ---- other hours of the same day. each one is the next time it happens, counted from the hour shown now
  when(name) {
    const from = this.t + 12e5, at = (al, pm) => { let best = null; for (let m = 0; m < 1440; m += 3) { const d = from + m * 6e4, [a, z] = sunAt(new Date(d)), [b] = sunAt(new Date(d + 18e4)); if ((z > 180) === pm && (a - al) * (b - al) <= 0) { best = d; break; } } return best; };
    if (name === 'now') return Date.now() + Math.ceil((from - Date.now()) / DAY) * DAY; if (name === 'morning') return at(9, false); if (name === 'sun') return at(Math.min(13, sunAt(new Date(this.t - this.t % DAY + 17 * 36e5))[0] * .55), true); if (name === 'dusk') return at(-3.2, true);
    const d = new Date(from), p = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(d); return from + (((23 - p) % 24 + 24) % 24) * 36e5;
  }
  next() { const L = ['morning', 'sun', 'dusk', 'night', 'now'].map(n => [n, this.when(n)]).filter(a => a[1]).sort((a, b) => a[1] - b[1]); return this.to(L[0][0]); }
  to(name, dur) { const to = this.when(name); if (!to) return this.to('now'); const real = Date.now(), k = name === 'now'; this.go = { a: this.t, b: to, k: 0, d: dur || clamp((to - this.t) / 36e5 * .42, 1.8, 4.6), now: k }; this.name = name; return name; }
  weather(w) { this.cloud = w.cloud; this.fog = w.fog; this.sig = 1e9; }

  step(dt) {
    if (this.go) { const g = this.go; g.k = Math.min(1, g.k + dt / g.d); const e = g.k * g.k * (3 - 2 * g.k); this.t = lerp(g.a, g.b, e); if (g.k >= 1) { this.off = g.now ? 0 : g.b - Date.now(); this.go = null; } } else this.t = Date.now() + this.off;
    if (this.go || Math.abs(this.t - this.sig) > 20e3) { this.sig = this.t; this.light(); }
    this.level();
    if (Sun.d.value.w > 0 && this.dirty > 0) { this.dirty--; this.shadow(); }
  }
  light() {
    const [a, z] = sunAt(new Date(this.t)); this.alt = a; this.az = z; const pm = z > 180, c = this.cloud, u = this.VIEW.uniforms; let i = 0; while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++; const p = SKY[i], q = SKY[i + 1], f = clamp((a - p[0]) / (q[0] - p[0]), 0, 1), v = [1, 2, 3].map(k => Math.exp(lerp(Math.log(p[k]), Math.log(q[k]), f)));
    const w = (pm ? 1 : .35) * ss(-9, -1.5, a) * (1 - ss(1, 11, a)) * (1 - .75 * c); for (let k = 0; k < 3; k++) v[k] *= lerp(1, WARM[k], w); const g = v[0] * .3 + v[1] * .55 + v[2] * .15, cs = ss(-8, 3, a) * c; for (let k = 0; k < 3; k++) v[k] = lerp(v[k], g, cs * .7) * (1 - .34 * cs); this.base.set(...v);
    this.sky[0] = ss(-12.5, -4.5, a); this.sky[1] = ss(-1.6, 5.5, a); u.k.value = this.sky[0]; u.dy.value = this.sky[1]; u.fog.value = this.fog; u.cl.value = c; this.snow.uniforms.dy.value = this.rain.uniforms.dy.value = this.sky[1];
    // the sun itself: air takes the blue out of it when it is low
    const r = Math.PI / 180, s = Math.max(Math.sin(a * r), 0), m = 1 / (s + .15 * Math.pow(Math.max(a, 0) + 3.9, -1.25)), k = 10.5 * (1 - c) ** 1.6 * ss(-.4, 2.5, a), dx = Math.sin(z * r) * Math.cos(a * r), dy = Math.cos(z * r) * Math.cos(a * r); this.d.set(dx, Math.sin(a * r), -dy);
    const on = k > .02 && dx < -.045; Sun.c.value.set(Math.exp(-m * .055), Math.exp(-m * .105), Math.exp(-m * .205)).multiplyScalar(k * HALF); Sun.d.value.set(this.d.x, this.d.y, this.d.z, on ? 1 : 0); if (on) this.dirty = Math.max(this.dirty, 1); this.on = on;
  }
  level() {   // what comes through the windows right now, with the blinds where they are
    const o = this.open(), n = this.U.nite.value; let b = 0; if (this.on) { const c = Sun.c.value, x = -this.d.x; b = x * o * .030; n.setRGB(this.base.x + c.x * b * 34 / HALF, this.base.y + c.y * b * 34 / HALF, this.base.z + c.z * b * 34 / HALF); } else n.setRGB(this.base.x, this.base.y, this.base.z); n.multiplyScalar(o); this.q = (n.r * .3 + n.g * .55 + n.b * .15) / 27;
  }
  shadow() {   // the room as the sun sees it, only as much of it as the windows let in
    const { cam, R, scene } = this, c = cam.matrixWorld, z = this.d, up = Math.abs(z.y) > .98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), x = new T.Vector3().crossVectors(up, z).normalize(), y = new T.Vector3().crossVectors(z, x), P = [], v = new T.Vector3(); for (const [a, b] of W) for (const q of [a, b]) for (const h of [.47, 2.29]) for (const e of [0, -.2]) P.push(v.set(e, h, -q).clone());
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { const a = p.dot(x), b = p.dot(y); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } x0 -= .02; x1 += .02; y0 -= .02; y1 += .02; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = new T.Vector3(-.1, 1.4, -3).dot(z) + 1.6;
    c.makeBasis(x, y, z); c.setPosition(x.clone().multiplyScalar(cx).addScaledVector(y, cy).addScaledVector(z, d)); cam.matrixWorldInverse.copy(c).invert(); cam.left = x0 - cx; cam.right = x1 - cx; cam.bottom = y0 - cy; cam.top = y1 - cy; cam.near = 0; cam.far = 8.6; cam.updateProjectionMatrix();
    Sun.m.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); Sun.k.value.set(1 / (x1 - x0), 1 / (y1 - y0));
    const bg = scene.background, au = cam.matrixWorldAutoUpdate, t = R.getRenderTarget(); cam.matrixWorldAutoUpdate = false; scene.background = null; scene.overrideMaterial = this.mat; this.before?.(); R.setRenderTarget(this.rt); R.clear(true, true, false); R.render(scene, cam); R.setRenderTarget(t); scene.overrideMaterial = null; scene.background = bg; cam.matrixWorldAutoUpdate = au;
  }
}
