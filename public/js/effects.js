/* Feedback: toasts, flying icons and canvas particles. */
import { L } from './layout.js';
import { G } from './state.js';
import { $, RM, TAU, pick, rand } from './util.js';

let toastTimer;
export function toast(text, ms = 2300) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}

/** Icons that fly from one element to another. */
export function fly(html, from, to, n = 1) {
  if (RM || !from || !to) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  for (let i = 0; i < Math.min(n, 5); i++) {
    const el = document.createElement('div');
    el.className = 'fly';
    el.innerHTML = html;
    document.body.append(el);
    const x = a.left + a.width / 2 + (rand() - 0.5) * 30;
    const y = a.top + a.height / 2;
    const X = b.left + b.width / 2;
    const Y = b.top + b.height / 2 - 10;
    const remove = () => el.remove();
    el.animate(
      [
        { transform: `translate(${x}px,${y}px) scale(1)` },
        { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 50}px) scale(1.3)`, offset: 0.5 },
        { transform: `translate(${X}px,${Y}px) scale(.7)` },
      ],
      { duration: 560, delay: i * 70, easing: 'ease-in-out', fill: 'both' },
    ).finished.then(remove, remove);
  }
}

export function burst(k, color) {
  const q = L.cells[k];
  if (RM || !q) return;
  for (let i = 0; i < 16; i++) {
    const a = rand() * TAU;
    const v = 60 + rand() * 110;
    G.parts.push({
      x: q.px,
      y: q.py - q.s * 0.5,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      g: 260,
      t: 0,
      l: 0.7,
      c: rand() < 0.4 ? '#fff' : color,
      r: 2 + rand() * 3.5,
    });
  }
}
export function confetti() {
  if (RM) return;
  for (let i = 0; i < 90; i++) {
    G.parts.push({
      x: rand() * L.W,
      y: -10 - rand() * 80,
      vx: (rand() - 0.5) * 50,
      vy: 90 + rand() * 120,
      g: 40,
      t: 0,
      l: 3,
      c: pick(['#e0213f', '#1f4fd0', '#ffb21a', '#ffffff', '#35cfc6']),
      r: 3 + rand() * 3,
      sq: 1,
    });
  }
}
/** Text that rises over a customer's head. */
export function floatText(text, c) {
  G.parts.push({ x: Math.max(60, c.x), y: L.slot(c.slot).y - L.ch - 10, vx: 0, vy: RM ? 0 : -34, t: 0, l: 1.3, c: '#fff', txt: text });
}
export function moveParticles(dt) {
  for (const p of G.parts) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.g || 0) * dt;
  }
  G.parts = G.parts.filter((p) => p.t < p.l);
}
