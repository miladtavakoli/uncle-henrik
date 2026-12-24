/* The whole picture, drawn every frame: sky, painted background, people, vehicles, machines and particles. */
import { ANI, HENRIK, KERI, NAREK, SUREN } from '../cast.js';
import { DAY } from '../config.js';
import { L } from '../layout.js';
import { G, S, fest, henrikStay, inStock, working } from '../state.js';
import { $, RM, clamp } from '../util.js';
import { drawMachines, paintCellar } from './cellar.js';
import { el, lg, mix, rr, seed } from './kit.js';
import { person } from './people.js';
import { drawSign, lights, paintStreet } from './street.js';
import { paykan, rider } from './vehicles.js';

const canvas = $('cv');
const screen = canvas.getContext('2d');
const background = document.createElement('canvas');
let density = 1;
let time = 0;
let lastDraw = 0;

export function paintBackground() {
  const c = background.getContext('2d');
  c.setTransform(density, 0, 0, density, 0, 0);
  c.clearRect(0, 0, L.W, L.H);
  paintStreet(c);
  paintCellar(c);
}
export function resizeScene() {
  density = Math.min(2, devicePixelRatio || 1);
  for (const cv of [canvas, background]) {
    cv.width = L.W * density;
    cv.height = L.H * density;
  }
  paintBackground();
}
/** The camera steps back after the neighbourhood has grown. */
export function zoomOut(from, name) {
  const banner = $('zoomBan');
  banner.textContent = name;
  banner.classList.add('on');
  setTimeout(() => banner.classList.remove('on'), 1800);
  if (!RM) canvas.animate([{ transform: `scale(${from * 1.15})` }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.3,0,.2,1)' });
}

const SKY = [
  [0, '#ffd9b0', '#7fd6e6'],
  [0.2, '#d9f7f2', '#35b9dc'],
  [0.6, '#e2f8ee', '#2fb4da'],
  [0.8, '#ffc36b', '#5a8fd8'],
  [0.92, '#ff8a6b', '#6a4bb0'],
  [1, '#e0587f', '#43308c'],
];
function drawSky(c, day) {
  const { W, gy, sh, nar } = L;
  let i = 0;
  while (i < SKY.length - 2 && day > SKY[i + 1][0]) i++;
  const [from, to] = [SKY[i], SKY[i + 1]];
  const mixed = clamp((day - from[0]) / (to[0] - from[0]), 0, 1);
  c.fillStyle = lg(c, 0, 0, 0, gy, mix(from[2], to[2], mixed), mix(from[1], to[1], mixed));
  c.fillRect(0, 0, W, sh);
  if (day < 0.95) {
    const x = W * (0.05 + day * 0.8);
    const y = gy * (0.5 - Math.sin(clamp(day / 0.92, 0, 1) * Math.PI) * 0.38);
    const s = nar ? 17 : 27;
    el(c, x, y, s * 1.5, s * 1.5, '#fff3b050');
    el(c, x, y, s, s, day > 0.75 ? '#ffd23e' : '#fff3a0');
  }
  if (day > 0.82) {
    const g = seed(9);
    c.fillStyle = '#fff';
    for (let n = 0; n < 26; n++) {
      c.globalAlpha = clamp((day - 0.82) * 7, 0, 1) * (0.5 + 0.5 * Math.sin(time * 2 + n));
      const size = g() < 0.3 ? 2.6 : 1.7;
      c.fillRect(g() * W, g() * gy * 0.42, size, size);
    }
  }
  c.globalAlpha = 0.9;
  const s = nar ? 0.6 : 1;
  for (let n = 0; n < 4; n++) {
    const x = (((n * 0.31 + time * 0.006) % 1.3) - 0.15) * W;
    const y = gy * (0.1 + (n % 3) * 0.09);
    el(c, x, y, 34 * s, 9 * s, '#fff');
    el(c, x - 10 * s, y - 7 * s, 15 * s, 11 * s, '#fff');
    el(c, x + 10 * s, y - 5 * s, 12 * s, 8 * s, '#fff');
  }
  c.globalAlpha = 1;
}
function drawNight(c, night) {
  if (!night) return;
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = mix('#ffffff', '#c3b2ff', night);
  c.fillRect(0, 0, L.W, L.sh);
  c.restore();
  c.globalAlpha = night * 0.92;
  for (const [x, y, w, h, when] of lights) {
    if (when >= night * 0.8) continue;
    c.fillStyle = '#ffd75e';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#a0640a';
    c.fillRect(x + w / 2 - 1, y, 2, h);
  }
  c.globalAlpha = night;
  drawSign(c, L.sign, true);
  c.globalAlpha = 1;
}
/** Garland: grows with the lamp upgrade; flags across the whole street on feast days. */
function drawGarland(c, night) {
  const { W, gy, hw, nar } = L;
  const feast = fest();
  const lamps = S.up.lamp / 20;
  if (!lamps && !feast) return;
  const right = W - hw * 0.02;
  const left = feast ? 0 : (W - hw) * (1 - 0.55 * Math.max(0.3, lamps));
  const y0 = gy * (nar ? 0.31 : 0.25);
  const n = Math.round((right - left) / (nar ? 20 : 30));
  const points = Array.from({ length: n + 1 }, (_, i) => [left + ((right - left) * i) / n, y0 + Math.sin((((i / n) * 3) % 1) * Math.PI) * gy * 0.07]);
  c.strokeStyle = '#3b0a1c';
  c.lineWidth = 1.5;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
  points.forEach(([x, y], i) => {
    const color = ['#ff4f6d', '#ffc531', '#25c9c0', '#ffffff'][i % 4];
    if (feast) {
      c.fillStyle = color;
      c.beginPath();
      for (const [a, b] of [
        [-6, 0],
        [6, 0],
        [0, 13],
      ])
        c.lineTo(x + a, y + b);
      c.fill();
      return;
    }
    if (night) el(c, x, y + 5, 9, 9, color + '50');
    el(c, x, y + 5, nar ? 3.5 : 5, nar ? 4 : 6, color);
  });
}

const heldBy = (c) => (c.s === 2 && c.happy ? (c.tea ? 'tea' : c.items[0][0]) : 0);
function drawPeople(c) {
  const { W, gy, ch, hw, nar } = L;
  const home = W - hw;
  const helped = S.hen.on > 0;
  const next = G.cust.find((q) => q.s === 1 && q.known && !q.guest && inStock(q.items));
  person(c, home + hw * (nar ? (helped ? 0.7 : 0.34) : 0.45), gy + 4, ch * 1.12, KERI, time, { wave: helped, hold: next ? next.items[0][0] : 0, flip: 1 });
  const crew = [
    [S.up.boy, NAREK, nar ? 0.94 : 0.91, 0.7],
    [S.up.clerk, ANI, nar ? 0.66 : 0.72, 0.9],
    [S.up.door, SUREN, nar ? 0.08 : 0.2, 0.96],
  ];
  crew.forEach(([hired, look, at, size], i) => {
    if (hired && !(helped && nar && i === 1)) person(c, home + hw * at, gy + 5, ch * size, look, time, { ph: i + 2, flip: 1 });
  });
  const queue = [...G.cust].sort((a, b) => L.slot(a.slot).y - L.slot(b.slot).y);
  for (const q of queue) {
    person(c, q.x, L.slot(q.slot).y + 5, ch, q.who, time, {
      ph: q.ph,
      walk: q.s !== 1,
      flip: q.s === 2,
      mad: q.s === 2 ? !q.happy : q.wait / q.waitMax < 0.3,
      hold: heldBy(q),
    });
  }
}
function drawVehicles(c) {
  const { W, gy, gy2, sh, ch, hw, nar, zoom, twoRows } = L;
  const home = W - hw;
  const y = twoRows ? gy + (gy2 - gy) * 0.5 : sh - 7;
  const s = (nar ? 0.65 : 1.2) * (0.35 + 0.65 * zoom);
  const { on } = S.hen;
  if (on > 0) {
    const since = henrikStay() - on;
    const park = W * (nar ? 0.42 : 0.56);
    let x = park;
    if (since < 1.2) x = -80 + (park + 80) * (1 - (1 - since / 1.2) ** 2);
    else if (on < 1.2) x = park + (W + 80 - park) * (1 - on / 1.2) ** 2;
    paykan(c, x, y, s, time);
    if (since > 1 && on > 1) {
      const pots = working();
      person(c, home - (nar ? -2 : 34), gy + 8, ch * 1.2, HENRIK, time * 1.5, { wave: 1, hold: pots[((time * 1.2) | 0) % pots.length] });
    }
  }
  const t = S.tel;
  if (t.s !== 3) return;
  const trip = 1 - t.t / t.T; // leaves in the first 18% and returns in the last
  const out = trip < 0.18;
  if (!out && trip <= 0.82) return;
  const from = home + hw * 0.4;
  rider(c, from - ((from + 50) * (out ? trip : 1 - trip)) / 0.18, y, s, time, S.up.bike >= 5, out ? -1 : 1);
}
function drawParticles(c) {
  for (const p of G.parts) {
    c.globalAlpha = clamp((p.l - p.t) * 3, 0, 1);
    if (p.txt) {
      c.font = `400 ${L.nar ? 20 : 26}px Lalezar,Vazirmatn,sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.direction = 'rtl';
      c.lineWidth = 5;
      c.lineJoin = 'round';
      c.strokeStyle = '#7d0a2c';
      c.strokeText(p.txt, p.x, p.y);
      c.fillStyle = '#fff';
      c.fillText(p.txt, p.x, p.y);
    } else if (p.sq) rr(c, p.x, p.y, p.r * 2, p.r * (1 + Math.sin(p.t * 9 + p.x)), 0, p.c);
    else el(c, p.x, p.y, p.r, p.r, p.c);
  }
  c.globalAlpha = 1;
}

export function drawScene() {
  const now = performance.now() / 1000;
  if (!RM) time += Math.min(0.1, now - lastDraw);
  lastDraw = now;
  const c = screen;
  const day = S.t / DAY;
  const night = clamp((day - 0.72) / 0.28, 0, 1);
  c.setTransform(density, 0, 0, density, 0, 0);
  drawSky(c, day);
  c.drawImage(background, 0, 0, L.W, L.H);
  drawNight(c, night);
  drawGarland(c, night);
  drawPeople(c);
  drawVehicles(c);
  drawMachines(c, time);
  drawParticles(c);
}
