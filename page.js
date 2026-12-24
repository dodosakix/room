// The light pages (…/laptop/cv and the others) need no code. Only the photos open large with it.
import { view } from './look.js';
const A = [...document.querySelectorAll('.shots a')], L = A.map(a => [a.firstElementChild.src, a.href, a.firstElementChild.alt]);
A.forEach((a, i) => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); view(L, i); }));
