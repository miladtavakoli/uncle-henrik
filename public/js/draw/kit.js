/* Canvas helpers and small props. In every draw module c is the 2D context. */
import { TAU } from '../util.js';
export const seed = (n) => {
  let s = n;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
export const lg = (c, x0, y0, x1, y1, ...s) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k));
  return g;
};
export const rr = (c, x, y, w, h, r, f) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
};
export const el = (c, x, y, a, b, f) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, a), Math.max(0, b ?? a), 0, 0, TAU);
  c.fillStyle = f;
  c.fill();
};
export const pa = (c, d, f, s, w) => {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w || 2;
    c.stroke(p);
  }
  return p;
};
export const mix = (a, b, t) => {
  const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    p = h(a),
    q = h(b);
  return (
    '#' +
    p
      .map((v, i) =>
        Math.round(v + (q[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
export function bricks(c, x, y, w, h, bw, bh, cols, mort, rnd) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = mort;
  c.fillRect(x, y, w, h);
  for (let j = 0; j * bh < h; j++)
    for (let i = -1; i * bw < w; i++) {
      c.fillStyle = cols[(rnd() * cols.length) | 0];
      c.fillRect(x + i * bw + (j % 2 ? bw / 2 : 0) + 0.8, y + j * bh + 0.8, bw - 1.6, bh - 1.6);
    }
  c.restore();
}
export function windowAt(c, x, y, w, h, fr = '#fff6e3', gl) {
  rr(c, x - 3, y - 3, w + 6, h + 6, 3, fr);
  c.fillStyle = gl || lg(c, x, y, x + w, y + h, '#bff3f4', '#3fb2c4');
  c.fillRect(x, y, w, h);
  c.fillStyle = '#ffffff70';
  c.beginPath();
  c.moveTo(x + w * 0.15, y + h);
  c.lineTo(x + w * 0.55, y);
  c.lineTo(x + w * 0.8, y);
  c.lineTo(x + w * 0.4, y + h);
  c.fill();
  c.fillStyle = fr;
  c.fillRect(x + w / 2 - 1.5, y, 3, h);
  c.fillRect(x - 6, y + h + 2, w + 12, 4);
}
export function tree(c, x, gy, h) {
  c.fillStyle = '#8a6a4c';
  c.beginPath();
  c.moveTo(x - h * 0.045, gy);
  c.quadraticCurveTo(x - h * 0.02, gy - h * 0.4, x - h * 0.12, gy - h * 0.62);
  c.lineTo(x, gy - h * 0.5);
  c.lineTo(x + h * 0.12, gy - h * 0.66);
  c.quadraticCurveTo(x + h * 0.03, gy - h * 0.4, x + h * 0.05, gy);
  c.fill();
  for (const [a, b, r, k] of [
    [-0.17, 0.62, 0.17, '#2f8f45'],
    [0.17, 0.64, 0.17, '#2f8f45'],
    [0, 0.6, 0.17, '#2f8f45'],
    [-0.1, 0.76, 0.17, '#4bb04a'],
    [0.12, 0.78, 0.16, '#4bb04a'],
    [-0.03, 0.86, 0.13, '#86d04f'],
    [-0.17, 0.7, 0.07, '#86d04f'],
  ])
    el(c, x + a * h, gy - b * h, r * h, r * h * 0.88, k);
}
