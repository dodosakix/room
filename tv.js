// A real YouTube player inside the room. It lies behind the picture, and the screen it belongs to is cut out of the picture, so whatever stands in front of the screen stays in front of it.
import * as T from 'three';
const box = document.querySelector('#tv');
export function homog(w, h, p) { // maps the w x h box onto four screen points
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, k = (dx1 * dy3 - dx3 * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => v.toFixed(9)).join(',')})`;
}
const v = new T.Vector3(), n = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3();
export class TV {   // c: the screen's corners in the room, lower left, lower right, upper right, upper left
  constructor(c) { this.c = c; this.f = null; this.rect = [0, 0, 1, 1]; this.goal = null; this.k = 1; this.id = null; n.copy(e1.copy(c[1]).sub(c[0])).cross(e2.copy(c[3]).sub(c[0])).normalize(); this.n = n.clone(); this.px = []; }
  play(id, { w = 960, h = 540, mute = false, start = 0, rect } = {}) {
    this.stop(); this.id = id; this.w = w; this.h = h; if (rect) { this.rect = [...rect]; this.goal = null; } const f = this.f = document.createElement('iframe'); f.width = w; f.height = h; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'My vlog on YouTube'; if (mute) f.tabIndex = -1; f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${mute ? `&mute=1&controls=0&loop=1&playlist=${id}&disablekb=1` : ''}${start ? '&start=' + start : ''}`; f.style.visibility = 'hidden'; box.append(f); this.on = true;
  }
  say(func, ...args) { try { this.f?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); } catch { } }
  stop() { this.f?.remove(); this.f = null; this.on = false; this.id = null; }
  to(rect) { this.goal = [...rect]; }   // the part of the screen it fills: left, top, width, height from 0 to 1
  step(dt, cam, W, H) {
    if (!this.f) return; if (this.goal) { let d = 0; for (let i = 0; i < 4; i++) { this.rect[i] += (this.goal[i] - this.rect[i]) * (1 - Math.exp(-dt * 7)); d += Math.abs(this.goal[i] - this.rect[i]); } if (d < .002) { this.rect = [...this.goal]; this.goal = null; } }
    const [x, y, w, h] = this.rect, C = this.c, p = this.px; let ok = v.copy(cam.position).sub(C[0]).dot(this.n) > .01; [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(([a, b], i) => { v.copy(C[3]).addScaledVector(e1.copy(C[2]).sub(C[3]), a).addScaledVector(e2.copy(C[0]).sub(C[3]), b).applyMatrix4(cam.matrixWorldInverse); if (v.z > -.02) ok = false; v.applyMatrix4(cam.projectionMatrix); p[i * 2] = (v.x + 1) / 2 * W; p[i * 2 + 1] = (1 - v.y) / 2 * H; });
    if (ok) { const x0 = Math.min(p[0], p[2], p[4], p[6]), x1 = Math.max(p[0], p[2], p[4], p[6]), y0 = Math.min(p[1], p[3], p[5], p[7]), y1 = Math.max(p[1], p[3], p[5], p[7]); if (x1 < 0 || x0 > W || y1 < 0 || y0 > H) ok = false; } this.vis = ok; const s = ok ? 'visible' : 'hidden'; if (this.f.style.visibility !== s) this.f.style.visibility = s; if (ok) this.f.style.transform = homog(this.w, this.h, p);
  }
  has(x, y) { if (!this.f || !this.vis) return false; const p = this.px; let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const a = p[i * 2], b = p[i * 2 + 1], d = p[j * 2], e = p[j * 2 + 1]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }
}
export { CAN } from './content.js';
