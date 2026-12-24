/* The machines of the cellar. */
import { RM } from '../util.js';
import { el, lg, pa, rr } from './kit.js';
const MACHINES = {
  oghi(c, p, t, lv) {
    const on = p.s == 1;
    c.fillStyle = '#7a5648';
    c.fillRect(-42, -12, 50, 12);
    c.fillStyle = '#5d3b32';
    for (let i = 0; i < 4; i++) c.fillRect(-42 + i * 13, -12, 1.5, 12);
    rr(c, -30, -11, 26, 11, [8, 8, 0, 0], '#3b0a1c');
    if (on)
      for (let i = 0; i < 4; i++) {
        const h = 8 + (RM ? 3 : Math.sin(t * 9 + i * 2) * 3);
        pa(
          c,
          `M${-29 + i * 6} 0Q${-31 + i * 6} ${-h * 0.6} ${-26 + i * 6} ${-h - 3}Q${-21 + i * 6} ${-h * 0.6} ${-23 + i * 6} 0z`,
          i % 2 ? '#ffd23e' : '#ff7a1c',
        );
      }
    const g = lg(c, -44, 0, 10, 0, '#ffb27a', '#e8703a', '#a53d18');
    pa(c, 'M-44 -12Q-48 -46 -30 -52H-4Q14 -46 10 -12z', g);
    pa(c, 'M-30 -52Q-32 -70 -17 -73Q-2 -70 -4 -52z', g);
    pa(c, 'M-38 -20Q-41 -40 -29 -46', '', '#ffe3c4', 3.5);
    c.fillStyle = '#ffc531';
    c.fillRect(-33, -55, 32, 4);
    for (let i = 0; i < Math.min(lv - 1, 4); i++) c.fillRect(-43, -18 - i * 7, 52, 2.2);
    pa(c, 'M-17 -72Q-14 -88 6 -84L27 -58', '', '#a53d18', 8);
    pa(c, 'M-17 -73Q-14 -89 6 -85L27 -59', '', '#ff9a5c', 4.5);
    rr(c, 15, -58, 32, 58, 4, lg(c, 15, 0, 47, 0, '#5fe0dc', '#0a8f96'));
    c.fillStyle = '#04585f';
    c.fillRect(15, -48, 32, 3.5);
    c.fillRect(15, -16, 32, 3.5);
    pa(c, 'M20 -40H42M20 -33H42M20 -26H42', '', '#ffffffa0', 2.5);
    if (on) {
      el(c, 31, -61, 13, 3, '#c9fbff');
      if (!RM) el(c, 50, -6 + ((t * 1.6) % 1) * 6, 1.8, 2.4, '#d9f4ff');
    }
    pa(c, 'M46 -12H51V-8', '', '#ffc531', 3);
  },
  red(c, p, t, lv) {
    const g = lg(c, -38, 0, 38, 0, '#ffb07c', '#e4673a', '#a83a1c');
    pa(c, 'M-13 0Q-44 -26 -40 -54Q-36 -76 -19 -82H19Q36 -76 40 -54Q44 -26 13 0z', g);
    rr(c, -23, -90, 46, 10, 5, '#ffbf8e');
    el(c, 0, -88, 19, 4.5, '#7d0a2c');
    if (p.s) {
      el(c, 0, -88, 17, 3.6, '#e01b4c');
      if (p.s == 1 && !RM)
        for (let i = 0; i < 4; i++) {
          const q = (t * 0.9 + i * 0.27) % 1;
          el(c, -11 + i * 7.5, -89 - q * 7, 2.6 * (1 - q) + 0.8, 2.6 * (1 - q) + 0.8, '#ff5b86');
        }
    }
    c.save();
    c.clip(new Path2D('M-13 0Q-44 -26 -40 -54Q-36 -76 -19 -82H19Q36 -76 40 -54Q44 -26 13 0z'));
    c.fillStyle = '#fff0d6';
    c.fillRect(-50, -60, 100, 20);
    c.strokeStyle = '#b3123f';
    c.lineWidth = 2.6;
    c.beginPath();
    for (let i = -5; i < 6; i++) {
      c.moveTo(i * 9 - 4, -43);
      c.lineTo(i * 9, -57);
      c.lineTo(i * 9 + 4.5, -43);
    }
    c.stroke();
    c.fillStyle = '#0a8f96';
    c.fillRect(-50, -39, 100, 3);
    c.fillRect(-50, -64, 100, 3);
    c.fillStyle = '#ffc531';
    for (let i = 0; i < Math.min(lv - 1, 4); i++) c.fillRect(-50, -31 + i * 6, 100, 2.4);
    c.restore();
    pa(c, 'M-31 -34Q-36 -56 -24 -72', '', '#ffffff90', 3.5);
    for (const s of [-1, 1]) pa(c, `M${s * 20} -80Q${s * 42} -84 ${s * 37} -64`, '', '#a83a1c', 5);
  },
  white(c, p, t, lv) {
    const jar = 'M-9 -92H9V-78Q40 -70 40 -36Q40 0 24 0H-24Q-40 0 -40 -36Q-40 -70 -9 -78z';
    pa(c, jar, '#d9fbf4');
    c.save();
    c.clip(new Path2D(jar));
    const f = p.s == 2 ? 1 : p.s ? 0.35 + 0.65 * p.p : 0.0,
      y = -70 * f;
    if (f) {
      c.fillStyle = lg(c, -40, 0, 40, 0, '#f8f27c', '#b9cb2f');
      c.fillRect(-42, y, 84, -y);
      el(c, 0, y, 40, 3.5, '#fffbb0');
      if (p.s == 1 && !RM)
        for (let i = 0; i < 7; i++) {
          const q = (t * 0.5 + i * 0.143) % 1;
          el(c, -26 + i * 9, -6 + (y + 6) * q, 2.2, 2.2, '#fffde0');
        }
    }
    c.restore();
    pa(c, jar, '', '#0a8f96', 2.6);
    pa(c, 'M-41 -26H41Q40 0 26 0H-26Q-40 0 -41 -26z', lg(c, -40, 0, 40, 0, '#ffcf74', '#c9832a'));
    c.strokeStyle = '#9a5a16';
    c.lineWidth = 1.8;
    for (let i = -4; i < 5; i++) {
      c.beginPath();
      c.moveTo(i * 9, -26);
      c.lineTo(i * 8, 0);
      c.stroke();
    }
    for (const Y of [-19, -10]) pa(c, `M-40 ${Y}H40`, '', '#ffe6ac', 2.6);
    c.fillStyle = '#ffc531';
    for (let i = 0; i < Math.min(lv - 1, 4); i++) c.fillRect(-9, -90 + i * 3.6, 18, 2);
    rr(c, -7, -100, 14, 11, 3, '#c98a4a');
    pa(c, 'M-28 -34Q-30 -58 -14 -68', '', '#ffffff', 4);
  },
  konyak(c, p, t, lv) {
    pa(c, 'M-44 0L-34 -14H34L44 0z', '#7a3510');
    const g = lg(c, 0, -84, 0, -10, '#f0a552', '#c86a24', '#8a3f12');
    rr(c, -46, -84, 92, 74, [26, 26, 26, 26], g);
    c.save();
    c.clip(new Path2D('M-46 -60Q-46 -84 -24 -84H24Q46 -84 46 -60V-34Q46 -10 24 -10H-24Q-46 -10 -46 -34z'));
    c.strokeStyle = '#7a351070';
    c.lineWidth = 1.6;
    for (let i = 1; i < 6; i++) {
      c.beginPath();
      c.moveTo(-46, -84 + i * 12.5);
      c.lineTo(46, -84 + i * 12.5);
      c.stroke();
    }
    const hc = lv > 4 ? '#ffc531' : '#6f7f93';
    for (const x of [-34, -20, 14, 28]) {
      c.fillStyle = hc;
      c.fillRect(x, -86, 6.5, 80);
      c.fillStyle = '#ffffff60';
      c.fillRect(x + 1, -86, 1.8, 80);
    }
    c.restore();
    el(c, 0, -47, 15, 15, '#fff0d6');
    pa(c, 'M0 -57l2.900 6.300 6.900 .8-5.100 4.700 1.400 6.800-6.100-3.400-6.100 3.400 1.400-6.800-5.100-4.700 6.900-.8z', '#b3123f');
    rr(c, -6, -91, 12, 9, 3, '#c98a4a');
    pa(c, 'M0 -14V-7M-6 -14H6', '', '#ffc531', 4.5);
    if (p.s == 1 && !RM) {
      const q = (t * 0.8) % 1;
      el(c, 0, -5 + q * 5, 2, 2.6, '#f08a1c');
    }
    for (let i = 0; i < Math.min(lv - 1, 3); i++) el(c, -36 + i * 36, -5, 3, 3, '#ffc531');
  },
  pom(c, p, t, lv) {
    const body = 'M-15 0Q-46 -18 -42 -50Q-38 -72 -16 -78V-86H16V-78Q38 -72 42 -50Q46 -18 15 0z';
    pa(c, body, lg(c, -42, 0, 42, 0, '#7ff0e6', '#14a3aa', '#04626b'));
    c.save();
    c.clip(new Path2D(body));
    c.fillStyle = '#fff0d6';
    c.fillRect(-50, -56, 100, 26);
    for (let i = -1; i < 2; i++) {
      el(c, i * 25, -42, 9.5, 9.5, '#d3123f');
      pa(c, `M${i * 25 - 5} -50L${i * 25 - 6} -56L${i * 25} -52L${i * 25 + 6} -56L${i * 25 + 5} -50z`, '#d3123f');
      el(c, i * 25 - 3, -45, 2.4, 3.4, '#ff8fa8');
    }
    c.fillStyle = '#ffc531';
    c.fillRect(-50, -59, 100, 3);
    c.fillRect(-50, -30, 100, 3);
    for (let i = 0; i < Math.min(lv - 1, 4); i++) c.fillRect(-50, -23 + i * 5, 100, 2.2);
    c.restore();
    rr(c, -21, -93, 42, 9, 4.5, '#aef7ef');
    el(c, 0, -91, 17, 4, '#04626b');
    if (p.s) {
      el(c, 0, -91, 15, 3.2, '#ff2f63');
      if (p.s == 1 && !RM)
        for (let i = 0; i < 4; i++) {
          const q = (t * 0.8 + i * 0.27) % 1;
          el(c, -10 + i * 7, -92 - q * 8, 2.6 * (1 - q) + 0.8, 2.6 * (1 - q) + 0.8, '#ff8fa8');
        }
    }
    for (const s of [-1, 1]) pa(c, `M${s * 17} -80Q${s * 46} -84 ${s * 39} -62`, '', '#04626b', 5);
    pa(c, 'M-33 -28Q-37 -52 -24 -68', '', '#ffffffa0', 3.5);
    pa(c, 'M0 -14V-7M-6 -14H6', '', '#ffc531', 4.5);
  },
  tut(c, p, t, lv) {
    const on = p.s == 1;
    c.fillStyle = '#5d4a86';
    c.fillRect(-46, -12, 92, 12);
    for (const x of [-37, 13]) {
      rr(c, x, -10, 24, 10, [7, 7, 0, 0], '#2a1740');
      if (on)
        for (let i = 0; i < 3; i++) {
          const h = 8 + (RM ? 3 : Math.sin(t * 9 + i * 2 + x) * 3);
          pa(
            c,
            `M${x + 3 + i * 6} 0Q${x + 1 + i * 6} ${-h * 0.6} ${x + 6 + i * 6} ${-h - 2}Q${x + 11 + i * 6} ${-h * 0.6} ${x + 9 + i * 6} 0z`,
            i % 2 ? '#ffd23e' : '#ff7a1c',
          );
        }
    }
    for (const s of [-1, 1]) {
      const g = lg(c, s * 25 - 21, 0, s * 25 + 21, 0, '#f1ecff', '#a994dd', '#5f4699');
      pa(c, `M${s * 25 - 20} -12Q${s * 25 - 24} -44 ${s * 25 - 9} -50H${s * 25 + 9}Q${s * 25 + 24} -44 ${s * 25 + 20} -12z`, g);
      pa(c, `M${s * 25 - 9} -50Q${s * 25 - 11} -64 ${s * 25} -67Q${s * 25 + 11} -64 ${s * 25 + 9} -50z`, g);
      c.fillStyle = '#ffc531';
      c.fillRect(s * 25 - 11, -53, 22, 3.6);
      for (let i = 0; i < Math.min(lv - 1, 4); i++) c.fillRect(s * 25 - 21, -19 - i * 6, 42, 2);
      pa(c, `M${s * 25 - 14} -20Q${s * 25 - 17} -36 ${s * 25 - 9} -43`, '', '#ffffffb0', 3);
    }
    pa(c, 'M-25 -66Q-25 -88 0 -88T25 -66', '', '#5f4699', 7);
    pa(c, 'M-25 -66Q-25 -88 0 -88T25 -66', '', '#cdbdf3', 3.6);
    rr(c, -8, -96, 16, 40, 5, '#e9fbff');
    c.save();
    c.beginPath();
    c.roundRect(-8, -96, 16, 40, 5);
    c.clip();
    const f = p.s == 2 ? 1 : p.s ? p.p : 0;
    c.fillStyle = '#c9b6ff';
    c.fillRect(-8, -56 - 40 * f, 16, 40 * f);
    c.restore();
    c.strokeStyle = '#5f4699';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-8, -96, 16, 40, 5);
    c.stroke();
    el(c, 0, -34, 7, 9, '#f8f3ff');
    for (const [a, b] of [
      [-3, -38],
      [3, -38],
      [0, -33],
      [-3, -29],
      [3, -29],
    ])
      el(c, a, b, 2.4, 2.4, '#d9cdf5');
    pa(c, 'M0 -43Q4 -49 9 -46Q6 -41 0 -43z', '#4bb04a');
  },
};
/** Draws machine k in a box 100 units wide and tall, standing on y = 0. look: 1 to 5, golden bands added by upgrades. */
export const machine = (c, k, p, t, look) => MACHINES[k](c, p, t, look);
