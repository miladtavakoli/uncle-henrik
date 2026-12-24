/* The order bubble and the refuse button over each customer. */
import { P } from './config.js';
import { TEA, bottle } from './icons.js';
import { L } from './layout.js';
import { S, guestsCome, inStock } from './state.js';
import { $, cls, fa, setHTML } from './util.js';

const itemsText = (c) => c.items.map(([k, q]) => fa(q) + ' ' + P[k].n).join('، ');
const label = (c) => `${c.known ? c.name : 'مشتری ناشناس، اسمش را بپرس'}${c.hurry ? ' (عجله دارد)' : ''}: ${itemsText(c)}`;

export function mountOrder(c, onServe, onRefuse) {
  const el = document.createElement('button');
  el.className = 'ord' + (c.hurry ? ' hurry' : '');
  const items = c.items.map(([k, q]) => `<span data-k="${k}">${bottle(k, 32)}${fa(q)}</span>`).join('');
  el.innerHTML = `<div class="its">${items}</div><small class="nm"></small><small class="st"></small><div class="bar"><i></i></div>`;
  el.setAttribute('aria-label', label(c));
  el.onclick = () => onServe(c);
  c.el = el;
  $('ords').append(el);
  if (guestsCome()) {
    const no = document.createElement('button');
    no.className = 'no';
    no.innerHTML = TEA + 'رد کن';
    no.setAttribute('aria-label', 'به این مشتری نفروش و چای تعارف کن');
    no.onclick = () => onRefuse(c);
    c.no = no;
    $('ords').append(no);
  }
  placeOrder(c);
}
export function unmountOrder(c) {
  c.el?.remove();
  c.no?.remove();
}
export function placeOrder(c) {
  if (!c.el) return;
  const { x, y } = L.slot(c.slot);
  c.el.style.left = Math.max(2, Math.min(L.W - L.bubble - 2, x - L.bubble / 2)) + 'px';
  c.el.style.bottom = L.H - (y - L.ch - (L.twoRows ? 9 : 14)) + 'px';
  if (c.no) {
    c.no.style.left = x - L.refuseW / 2 + 'px';
    c.no.style.top = y - L.refuseY + 'px';
  }
}
export function nameOrder(c) {
  c.el.setAttribute('aria-label', label(c));
}
export function shakeOrder(c) {
  c.el.classList.remove('shake');
  void c.el.offsetWidth;
  c.el.classList.add('shake');
}

function status(c, ready) {
  if (!c.known) return 'بپرس';
  if (ready) return c.hurry ? 'زود باش!' : 'تحویل بده';
  return c.hurry ? 'عجله دارد' : 'منتظر';
}
export function updateOrder(c) {
  const { el } = c;
  const ready = inStock(c.items);
  const left = c.wait / c.waitMax;
  cls(el, 'ok', ready && c.known);
  cls(el, 'who', !c.known);
  cls(el, 'mad', left < 0.3);
  cls(el, 'hint', ready && S.st.serve < 3);
  const short = L.bubble < 100;
  setHTML(el.querySelector('.nm'), c.known ? (short ? c.name.split(' ').pop() : c.name) : short ? 'ناشناس' : 'اسمش چیست؟');
  setHTML(el.querySelector('.st'), status(c, ready));
  el.querySelector('i').style.width = left * 100 + '%';
  el.querySelectorAll('[data-k]').forEach((s, i) => cls(s, 'miss', S.stock[c.items[i][0]] < c.items[i][1]));
}
