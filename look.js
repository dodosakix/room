// One photo over everything. Arrows, arrow keys or a swipe for the next one. The small copy stands in until the large one is here.
const lens = document.createElement('div'); lens.id = 'look'; lens.inert = true; lens.setAttribute('role', 'dialog'); lens.setAttribute('aria-label', 'Photo');
lens.innerHTML = '<img alt=""><p></p><button class="pr" aria-label="Previous photo"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M15 5l-7 7 7 7"/></svg></button><button class="nx" aria-label="Next photo"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M9 5l7 7-7 7"/></svg></button><button class="x" aria-label="Close">×</button>'; document.body.append(lens);
let set = [], at = 0, sx = null; const im = lens.querySelector('img');
const turn = i => {
  at = (i + set.length) % set.length; const n = at, [small, full, alt] = set[n], b = new Image(); im.alt = alt; im.src = small; b.src = full; lens.querySelector('p').textContent = set.length > 1 ? `${n + 1} / ${set.length}` : '';
  b.decode().then(() => { if (at === n && set[n]?.[1] === full) im.src = full; if (set.length > 1) new Image().src = set[(n + 1) % set.length][1]; }).catch(() => { });
};
export const view = (list, i) => { set = list; lens.classList.toggle('one', set.length < 2); lens.classList.add('on'); lens.inert = false; turn(i); lens.querySelector('.x').focus({ preventScroll: true }); };
export const hide = () => { if (!lens.classList.contains('on')) return false; lens.classList.remove('on'); lens.inert = true; return true; };
lens.onclick = e => { if (e.target.closest('.pr')) turn(at - 1); else if (e.target.closest('.nx')) turn(at + 1); else if (e.target.closest('.x') || e.target === lens) hide(); };
lens.addEventListener('pointerdown', e => { sx = [e.clientX, e.clientY]; });
lens.addEventListener('pointerup', e => { if (!sx || e.target.closest('button')) { sx = null; return; } const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (set.length > 1 && Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) turn(at + (dx < 0 ? 1 : -1)); else if (Math.abs(dy) > 90 && Math.abs(dy) > 1.5 * Math.abs(dx)) hide(); });
addEventListener('keydown', e => { if (!lens.classList.contains('on') || e.key === 'Tab') return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && set.length > 1) turn(at + d); else if (e.key === 'Escape') hide(); e.preventDefault(); e.stopImmediatePropagation(); }, true);
