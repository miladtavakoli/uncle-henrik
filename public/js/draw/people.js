/* People. The figure is drawn in a box 100 units tall. */
import { P } from '../config.js';
import { RM, TAU } from '../util.js';
import { el, mix, pa, rr } from './kit.js';
export const SKIN = '#f7c398',
  SK2 = '#e79f72';

/** Draws a person h pixels tall with the feet at x,y. o: looks from config, q: pose. */
export function person(c, x, y, h, o, t, q = {}) {
  const b = RM ? 0 : Math.sin(t * 2.6 + (q.ph || 0)) * 1.1,
    wk = q.walk && !RM ? Math.sin(t * 11) : 0;
  c.save();
  c.translate(x, y);
  c.scale((h / 100) * (q.flip ? -1 : 1), h / 100);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  el(c, 0, 0, 19, 3.4, '#3b0a1c40');
  const bw = o.big ? 17 : 13;
  if (o.f) {
    c.strokeStyle = SKIN;
    c.lineWidth = 5;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * 4, -22);
      c.lineTo(s * 4 + wk * s * 4, -4);
      c.stroke();
      el(c, s * 4 + wk * s * 4 + 1.5, -2.5, 5, 3, o.pants);
    }
  } else
    for (const s of [-1, 1]) {
      c.strokeStyle = o.pants;
      c.lineWidth = o.big ? 11 : 9;
      c.beginPath();
      c.moveTo(s * 5.5, -34);
      c.lineTo(s * 6 + wk * s * 5, -7);
      c.stroke();
      rr(c, s * 6 + wk * s * 5 - 5, -6, 12, 6, [4, 4, 1, 1], '#3b1a14');
    }
  c.translate(0, b * 0.6);
  const arm = (s, a) => {
    c.strokeStyle = o.coat;
    c.lineWidth = o.big ? 9 : 7.5;
    c.beginPath();
    c.moveTo(s * (bw - 3), -59);
    const ex = s * (bw + 5),
      ey = a ? -66 : -46;
    c.quadraticCurveTo(s * (bw + 7), -54, ex, ey);
    c.stroke();
    const hx = a ? s * (bw + 7) : s * (bw + 1),
      hy = a ? -82 : -35;
    c.strokeStyle = o.vest ? SKIN : o.coat;
    c.lineWidth = o.big ? 7 : 6;
    c.beginPath();
    c.moveTo(ex, ey);
    c.lineTo(hx, hy);
    c.stroke();
    el(c, hx, hy, 4.6, 4.6, SKIN);
    return [hx, hy];
  };
  arm(-1, 0);
  const body = o.f
    ? `M${-bw + 3} -62Q0 -69 ${bw - 3} -62Q${bw - 1} -48 ${bw - 3} -44L${bw + 4} -19Q0 -13 ${-bw - 4} -19L${-bw + 3} -44Q${-bw + 1} -48 ${-bw + 3} -62z`
    : o.belly
      ? `M${-bw + 2} -63Q0 -70 ${bw - 2} -63Q${bw + 7} -42 ${bw - 1} -29Q0 -24 ${-bw + 1} -29Q${-bw - 7} -42 ${-bw + 2} -63z`
      : `M${-bw} -62Q0 -70 ${bw} -62L${bw} -30Q0 -26 ${-bw} -30z`;
  const B = pa(c, body, o.coat);
  c.save();
  c.clip(B);
  if (o.vest) {
    pa(c, `M-24 -72H-5L0 -44L5 -72H24V-20H-24z`, o.vest);
    c.fillStyle = '#7d0a2c';
    c.fillRect(8, -72, 20, 60);
    el(c, 0, -40, 1.5, 1.5, '#ffc531');
    el(c, 0, -33, 1.5, 1.5, '#ffc531');
  } else if (o.jacket) {
    pa(c, 'M-7 -72L0 -34L7 -72z', o.shirt);
    pa(c, 'M-7 -70L-11 -52L0 -34zM7 -70L11 -52L0 -34z', '#41414e');
    c.fillStyle = '#fff3';
    c.fillRect(-bw, -60, 3, 30);
  } else {
    c.fillStyle = '#0000001f';
    c.fillRect(bw * 0.35, -74, 30, 64);
    pa(c, 'M-5 -70L0 -58L5 -70z', '#fff6e3');
    c.fillStyle = '#ffffff90';
    if (!o.f) for (const Y of [-52, -44, -36]) el(c, 0, Y, 1.3, 1.3, '#fff6e3');
  }
  c.restore();
  if (o.chain) {
    c.strokeStyle = '#ffc531';
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(0, -65, 6, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  if (o.bag) {
    rr(c, -bw - 9, -37, 13, 13, 3, o.bag);
    c.strokeStyle = o.bag;
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(-bw - 3, -37, 4, Math.PI, 0);
    c.stroke();
  }
  const hd = arm(1, q.wave || q.hold);
  if (q.hold) {
    c.save();
    c.translate(hd[0], hd[1] - 2);
    miniBottle(c, q.hold);
    c.restore();
  }
  /* head */
  c.translate(0, b * 0.5);
  c.fillStyle = SK2;
  c.fillRect(-4, -69, 8, 8);
  if (o.f) {
    el(c, 0, -83, 16.5, 17, o.hair);
    for (const s of [-1, 1]) el(c, s * 12.5, -70, 5.5, 11, o.hair);
  }
  el(c, -13.5, -80, 3, 4, SK2);
  el(c, 13.5, -80, 3, 4, SK2);
  rr(c, -13.5, -97, 27, 31, [13, 13, 12, 12], SKIN);
  el(c, -8, -76, 3.4, 2.4, '#ff8f7a80');
  el(c, 8, -76, 3.4, 2.4, '#ff8f7a80');
  if (o.beard) pa(c, 'M-13.500 -80Q-13 -62 0 -61Q13 -62 13.500 -80Q9 -74 0 -75Q-9 -74 -13.500 -80z', o.hair);
  if (o.f) {
    pa(c, 'M-15 -78Q-17 -99 0 -99Q17 -99 15 -78Q12 -91 1 -91Q-10 -91 -15 -78z', o.hair);
    if (o.scarf) {
      pa(c, 'M-17 -76Q-19 -102 0 -102Q19 -102 17 -76Q13 -93 0 -93Q-13 -93 -17 -76z', o.scarf);
      pa(c, 'M-16 -78Q-14 -62 -4 -62L-12 -54zM16 -78Q14 -62 4 -62L12 -54z', o.scarf);
    }
    el(c, -14.5, -73, 1.5, 1.5, '#ffc531');
    el(c, 14.5, -73, 1.5, 1.5, '#ffc531');
  } else if (!o.hat && !o.cap) pa(c, 'M-14.500 -82Q-17 -101 1 -101Q17 -101 14.500 -82Q12 -90 8 -91Q-4 -89 -10 -92Q-13 -88 -14.500 -82z', o.hair);
  else {
    c.fillStyle = o.hair;
    c.fillRect(-14.5, -86, 3.5, 8);
    c.fillRect(11, -86, 3.5, 8);
    const k = o.hat || o.cap;
    pa(c, 'M-15 -88Q-16 -103 0 -103Q16 -103 15 -88z', k);
    pa(c, o.hat === '#0a5b66' ? 'M-22 -88Q0 -94 22 -88Q0 -83 -22 -88z' : 'M-15 -89Q4 -92 22 -86Q8 -84 -15 -86z', mix(k, '#000000', 0.22));
  }
  const bl = (t * 0.4 + (q.ph || 0)) % 2 < 0.06;
  if (o.sh) {
    pa(c, 'M-12 -86H-1V-81Q-2 -78 -6.500 -78T-12 -81zM1 -86H12V-81Q11 -78 6.500 -78T1 -81z', '#0b5b66');
    c.fillStyle = '#8ff0ea';
    c.fillRect(-10, -84.5, 4, 1.8);
    c.fillRect(3, -84.5, 4, 1.8);
  } else {
    for (const s of [-5.5, 5.5]) {
      if (bl) c.fillRect(s - 2, -83, 4, 1);
      else {
        el(c, s, -83, 2.9, 3.3, '#fff');
        el(c, s + 0.7, -82.7, 1.8, 2.2, '#3b0a1c');
      }
    }
    c.strokeStyle = o.hair;
    c.lineWidth = 2;
    const m = q.mad ? 2.4 : 0;
    c.beginPath();
    c.moveTo(-8.5, -88.5 - m);
    c.lineTo(-3, -88.5 + m);
    c.moveTo(8.5, -88.5 - m);
    c.lineTo(3, -88.5 + m);
    c.stroke();
  }
  if (o.gl) {
    c.strokeStyle = '#3b0a1c';
    c.lineWidth = 1.3;
    for (const s of [-5.5, 5.5]) {
      c.beginPath();
      c.arc(s, -83, 4.6, 0, TAU);
      c.stroke();
    }
  }
  pa(c, 'M-1 -82Q-5 -75 0 -74.500Q5 -75 1.500 -81z', SK2);
  if (o.st) pa(c, `M0 -74Q-6 -77 -12 -71Q-6 -68.500 0 -71Q6 -68.500 12 -71Q6 -77 0 -74z`, o.st, mix(o.st, '#3b0a1c', 0.35), 0.8);
  if (q.mad) {
    c.strokeStyle = '#8a2a1c';
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(0, -65.5, 3.5, Math.PI + 0.4, -0.4);
    c.stroke();
  } else pa(c, o.f ? 'M-4.500 -71Q0 -65.500 4.500 -71z' : 'M-4 -69.500Q0 -65 4 -69.500z', o.f ? '#d3123f' : '#8a2a1c');
  c.restore();
}

/** A bottle (or a glass of tea) in somebody's hand. */
export function miniBottle(c, k) {
  if (k == 'tea') {
    pa(c, 'M-4.500 -9H4.500Q2.500 -4 4 0Q4 4 0 4T-4 0Q-2.500 -4 -4.500 -9z', '#d9601a', '#fff', 1.4);
    pa(c, 'M-6 5.500H6', '', '#fff', 2);
    return;
  }
  const p = P[k];
  pa(c, 'M-1.700 -17H1.700V-11Q4.500 -9 4.500 -5V5H-4.500V-5Q-4.500 -9 -1.700 -11z', p.c, '#3b0a1c', 1);
  c.fillStyle = '#fff6e3';
  c.fillRect(-3, -3, 6, 5);
}
