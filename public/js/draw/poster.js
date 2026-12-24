/* Keri between two of his machines, on the start dialog. */
import { KERI } from '../config.js';
import { el } from './kit.js';
import { machine } from './machines.js';
import { person } from './people.js';

export function drawPoster(host) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 300;
  canvas.setAttribute('aria-hidden', 'true');
  host.replaceChildren(canvas);
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  el(c, 160, 150, 120, 120, '#ffb21a');
  el(c, 160, 150, 92, 92, '#ffd15c');
  person(c, 160, 232, 205, KERI, 1, { hold: 'red' });
  for (const [k, x, s, pot, t] of [
    ['oghi', 62, 0.9, { s: 0, p: 0 }, 0],
    ['red', 262, 0.86, { s: 1, p: 0.5 }, 0.3],
  ]) {
    c.save();
    c.translate(x, 150);
    c.scale(s, s);
    machine(c, k, pot, t, 2);
    c.restore();
  }
}
