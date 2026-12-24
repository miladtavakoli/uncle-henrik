/* Henrik's Paykan and Keri's courier. */
import { TAU } from '../util.js';
import { el, lg, pa, rr } from './kit.js';
import { SKIN } from './people.js';
export function paykan(c, x, y, s, t) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  el(c, 0, 0, 62, 4, '#3b0a1c50');
  pa(
    c,
    'M-58 -9V-23Q-57 -27 -50 -28L-31 -30L-20 -46Q-18 -48 -14 -48H18Q22 -48 24 -45L35 -29L54 -27Q59 -26 59 -20V-9z',
    lg(c, 0, -48, 0, -8, '#ffa82e', '#f0640c'),
  );
  pa(c, 'M-25 -30L-16 -43H-1V-30zM3 -43H18L27 -30H3z', '#bff3f4');
  pa(c, 'M-15 -30L-8 -43H-4L-11 -30zM9 -30L15 -43H18L13 -30z', '#ffffff90');
  c.fillStyle = '#fff';
  c.fillRect(-58, -19, 117, 2.6);
  c.fillStyle = '#e8edf2';
  rr(c, -62, -12, 11, 5, 2, '#e8edf2');
  rr(c, 52, -12, 11, 5, 2, '#e8edf2');
  el(c, 56, -22, 3.2, 3.2, '#fff7b8');
  c.fillStyle = '#d3123f';
  c.fillRect(-59, -25, 4, 6);
  c.strokeStyle = '#b84a06';
  c.lineWidth = 1.3;
  c.strokeRect(-1, -30, 0.1, 20);
  for (const w of [-35, 36]) {
    el(c, w, -7, 10, 10, '#2b1a24');
    el(c, w, -7, 5.5, 5.5, '#e8edf2');
    el(c, w, -7, 2, 2, '#7e7a96');
  }
  c.restore();
}
export function rider(c, x, y, s, t, moto, dir) {
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  el(c, 0, 0, 30, 3, '#3b0a1c50');
  c.lineCap = 'round';
  for (const w of [-18, 18]) {
    c.strokeStyle = '#2b1a24';
    c.lineWidth = moto ? 5 : 2.6;
    c.beginPath();
    c.arc(w, -10, 9, 0, TAU);
    c.stroke();
    c.lineWidth = 1;
    c.strokeStyle = '#fff';
    for (let i = 0; i < 3; i++) {
      const a = t * 8 + (i * TAU) / 6;
      c.beginPath();
      c.moveTo(w + Math.cos(a) * 7, -10 + Math.sin(a) * 7);
      c.lineTo(w - Math.cos(a) * 7, -10 - Math.sin(a) * 7);
      c.stroke();
    }
  }
  if (moto) {
    pa(c, 'M-20 -14L-14 -26H6L15 -30L18 -12H0z', '#e0213f');
    rr(c, -6, -16, 14, 9, 3, '#c9d3dc');
  } else pa(c, 'M-18 -10L-8 -25H10L18 -10M-8 -25L0 -10L10 -25M0 -10H-18', '', '#e0213f', 3);
  pa(c, 'M10 -28L14 -36H8', '', '#2b1a24', 2.6);
  rr(c, -31, -41, 19, 17, 2, '#ffb21a');
  c.fillStyle = '#a4511f';
  c.fillRect(-31, -35, 19, 2.5);
  pa(c, 'M-5 -30L6 -20L2 -8', '', '#274b6d', 6);
  pa(c, 'M-6 -30Q-6 -50 2 -50Q8 -46 4 -29z', '#0a8f96');
  pa(c, 'M1 -45L11 -36', '', '#0a8f96', 5);
  el(c, 4, -58, 8, 8.5, SKIN);
  pa(c, 'M-5 -58Q-5 -69 5 -69Q13 -68 13 -61H-3z', '#b3123f');
  el(c, 8.5, -58, 1.2, 1.5, '#3b0a1c');
  c.restore();
}
