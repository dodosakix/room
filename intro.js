// The first thing a visitor sees: a blue screen, some honest advice, and water that rises as the room loads.
import { WATER, Tank } from './water.js';
import { email } from './content.js';
export const ASP = 1.5686;                       // shape of the laptop screen everything here is drawn on
export const tank = new Tank();
export const text = document.createElement('canvas');   // the words, in laptop screen space (the 3D laptop shows this same canvas later)
const pct = document.querySelector('#pct'), cv = document.querySelector('#sea'), go = document.querySelector('#come'), mail = document.querySelector('#mailhit'), note = document.querySelector('#note'); if (email) mail.href = 'mailto:' + email;
export const view = { fx: 1, fy: 1 };            // how much of the laptop screen fills the window at the start
export function frame() { const a = innerWidth / innerHeight; if (a > ASP) { view.fx = .97; view.fy = .97 * ASP / a; } else { view.fy = .97; view.fx = .97 * a / ASP; } return view; }
const SANS = '"Instrument Sans", system-ui, sans-serif';
export function write() {
  frame(); const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, kx = d / view.fx, w = Math.min(4096, Math.round(W * kx)), k = w / (W / view.fx), h = Math.round(H / view.fy * k); text.width = w; text.height = h; const g = text.getContext('2d');
  g.setTransform(k, 0, 0, k, w / 2 - W / 2 * k, h / 2 - H / 2 * k); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; const s = Math.min(W / 21, H / 9.6, 74), big = Math.max(38, s), sm = Math.max(18, Math.min(27, s * .40)), left = Math.max(26, Math.min(W * .13, W / 2 - big * 6.6)); let y = H * .37;
  g.font = `650 ${big}px ${SANS}`; g.letterSpacing = `${-big * .035}px`; for (const l of wrap(g, "Hi, I'm Derin.", W - left * 2)) { g.fillText(l, left - big * .05, y); y += big * 1.02; }
  g.letterSpacing = `${-sm * .012}px`; g.font = `500 ${sm}px ${SANS}`; y += sm * .35; const lines = [['This is my unconventional website.'], ["If you want to learn about me, I'd advise you to just ", 'send an email', ' instead of going through this mess of a room.']];
  const maxw = Math.min(W - left * 2, sm * 27); for (const p of lines) { let x = left; for (let n = 0; n < p.length; n++) for (const word of p[n].split(/(?<= )/)) { const m = g.measureText(word.trimEnd()).width; if (x + m > left + maxw) { x = left; y += sm * 1.42; } g.fillText(word, x, y); if (n === 1) { g.fillRect(x, y + sm * .19, g.measureText(word.trim() === 'email' ? 'email' : word).width - (word.startsWith('an') && x + g.measureText('an email').width > left + maxw ? g.measureText(' ').width : 0), Math.max(1.5, sm * .07)); if (word.startsWith('send')) { mail.style.cssText += `;left:${x}px;top:${y - sm}px;width:${sm * 6.6}px;height:${sm * 1.5}px`; } } x += g.measureText(word).width; } y += sm * 1.75; }
  go.style.left = left + 'px'; go.style.top = Math.min(H - 96, y + sm * .7) + 'px'; note.style.left = left + 'px'; note.style.top = go.style.top; dirty = true;
}
function wrap(g, s, w) { const o = []; let l = ''; for (const a of s.split(' ')) { if (l && g.measureText(l + ' ' + a).width > w) { o.push(l); l = a; } else l = l ? l + ' ' + a : a; } o.push(l); return o; }
let dirty = true, gl, U = {}, tx, alive = true, last = 0, done = false;
function setup() {
  gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return; const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p; uniform vec2 f; varying vec2 u; void main(){ u=.5+p*.5*f; gl_Position=vec4(p,0.,1.); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float; varying vec2 u; ' + WATER + ' void main(){ float a; gl_FragColor=vec4(water(u,a),1.); }')); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['t', 'L', 'am', 'sl', 'asp', 'f', 'txt']) U[n] = gl.getUniformLocation(p, n); U.rip = gl.getUniformLocation(p, 'rip[0]'); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
}
export function paint() {
  if (!gl) return; const d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
  if (dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text); dirty = false; } gl.uniform1f(U.t, tank.t); gl.uniform1f(U.L, tank.L); gl.uniform1f(U.am, tank.am); gl.uniform1f(U.sl, tank.sl); gl.uniform1f(U.asp, ASP); gl.uniform2f(U.f, view.fx, view.fy); gl.uniform1fv(U.rip, tank.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const SAY = [[0, 'moving the clothes off the chair'], [.18, 'pretending I made the bed'], [.36, 'feeding the plushies'], [.55, 'finding the light switch'], [.74, 'turning the music down'], [.9, 'okay, almost']];
// the water stands exactly as high as the page has loaded: 0 is the bottom edge of the window, 100 the top. the number is read off the water itself
let P = 0, shown = -1; const low = () => .5 - view.fy / 2, part = () => Math.max(0, Math.min(1, (tank.L - low()) / view.fy)); tank.k = 30; tank.c = 10.5; tank.L = tank.goal = low();
export function progress(p) { P = Math.max(P, p); if (P >= 1) { tank.k = 140; tank.c = 24; } tank.goal = low() + P * view.fy; note.textContent = SAY.filter(s => P >= s[0]).pop()[1] + (P < 1 ? '…' : ''); }
export const full = () => new Promise(r => { const t = performance.now(), w = () => part() > .985 || window.__still || performance.now() - t > 3000 ? r() : setTimeout(w, 30); w(); });
export function ready() { done = true; tank.k = 7; tank.c = 4.4; tank.goal = low() + view.fy * 1.03; note.classList.add('off'); pct.classList.add('off'); go.hidden = false; requestAnimationFrame(() => go.classList.add('on')); }
function gauge() { if (done) return; const f = part(), n = Math.round(f * 100), i = 21, y = innerHeight * (1 - f - tank.h[i] / view.fy); if (n !== shown) { shown = n; pct.textContent = n + '%'; } pct.style.transform = `translate3d(0,${(f > .86 ? y + 12 : y - pct.offsetHeight - 4).toFixed(1)}px,0) rotate(${(-tank.sl * 20 - 2).toFixed(1)}deg)`; }
export function stop() { alive = false; pct.remove(); cv.remove(); note.remove(); mail.remove(); go.remove(); }
export function empty() { if (!gl) return; gl.deleteTexture(tx); cv.width = cv.height = 1; gl = null; }   // the water's own piece of the graphics chip. never with loseContext(): that stopped the page for a tenth of a second
function tick(n) { if (!alive) return; requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; tank.step(dt); paint(); gauge(); }
let px = null; const mv = e => { if (!alive) return; const u = .5 + (e.clientX / innerWidth - .5) * view.fx; if (px !== null) tank.poke(u, Math.max(-.5, Math.min(.5, (u - px) * 3.2)) * (e.clientY / innerHeight > 1 - (.5 + (tank.L - .5) / view.fy) - .22 ? 1 : .35)); px = u; }; addEventListener('pointermove', mv);
mail.addEventListener('click', e => { e.stopPropagation(); mail.dataset.said = 1; if (email) return; e.preventDefault(); note.textContent = '(the email address goes here)'; note.classList.remove('off'); });
addEventListener('resize', () => { if (alive) { write(); tank.goal = low() + (done ? 1.03 : P) * view.fy; } });
setup(); write(); document.fonts?.load(`650 40px "Instrument Sans"`).then(() => alive && write()); document.fonts?.load(`500 20px "Instrument Sans"`).then(() => alive && write()); if (!window.__still) requestAnimationFrame(tick);
