/* The street above the cellar. Painted once per layout, then reused every frame. */
import { S } from '../state.js';
import { L } from '../layout.js';
import { bricks, el, lg, pa, rr, seed, tree, windowAt } from './kit.js';

/** Windows that light up at night: x, y, w, h, when. Filled while painting. */
export const lights = [];

const ARMENIAN = '"Noto Serif Armenian",Sylfaen,serif';
const PEAKS = [
  [0, 0.5],
  [0.1, 0.3],
  [0.18, 0.38],
  [0.32, 0.14],
  [0.43, 0.3],
  [0.52, 0.24],
  [0.66, 0.4],
  [0.8, 0.28],
  [1, 0.45],
];
const SHADE = [
  [
    [0.32, 0.14],
    [0.43, 0.3],
    [0.4, 0.62],
    [0.35, 0.4],
  ],
  [
    [0.8, 0.28],
    [1, 0.45],
    [1, 0.7],
    [0.86, 0.5],
  ],
];
function polygon(c, points, color) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function mountains(c, W, gy) {
  const scale = ([a, b]) => [a * W, b * gy];
  polygon(c, [[0, gy], ...PEAKS.map(scale), [W, gy]], lg(c, 0, gy * 0.1, 0, gy, '#8c9fd6', '#c5dcec'));
  for (const side of SHADE) polygon(c, side.map(scale), '#7387c4');
  for (const i of [1, 3, 5, 7]) {
    const [x, y] = scale(PEAKS[i]);
    const reach = i === 3 ? 0.42 : 0.5;
    const slope = (j) => scale(PEAKS[j]).map((v, axis) => [x, y][axis] + (v - [x, y][axis]) * reach);
    const left = slope(i - 1);
    const right = slope(i + 1);
    const d = Math.max(left[1], right[1]) - y;
    const zigzag = [
      [right, 0.6, 0.75],
      [right, 0.3, 1.25],
      [left, 0, 0.8],
      [left, 0.35, 1.2],
      [left, 0.65, 0.72],
    ];
    polygon(c, [[x, y], right, ...zigzag.map(([to, k, drop]) => [x + (to[0] - x) * k, y + d * drop]), left], '#fff');
  }
}
function farCity(c, W, gy, r, tier) {
  for (let x = 0; x < W; x += 34 + r() * 30) {
    const h = gy * (0.2 + r() * 0.17 + tier * 0.015);
    c.fillStyle = ['#f6c9a0', '#f2b7a3', '#e8d7b0', '#a9d7d2'][(r() * 4) | 0];
    c.fillRect(x, gy - h, 30 + r() * 26, h);
    c.fillStyle = '#ffffff80';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(x + 5 + i * 8, gy - h + 8 + j * 13, 4, 7);
  }
}
/** Milad tower on the horizon, visible once the camera is far enough. */
function tower(c, x, gy, h) {
  c.save();
  c.translate(x, gy);
  c.scale(h / 100, h / 100);
  pa(c, 'M-5 0L-2.2 -68H2.2L5 0z', '#eef2f6');
  pa(c, 'M0.6 0V-68H2.2L5 0z', '#b9c4d6');
  pa(c, 'M-3 -66L-10 -74H10L3 -66z', '#8fa0bd');
  rr(c, -11, -80, 22, 6, 2, '#eef2f6');
  c.fillStyle = '#e0213f';
  c.fillRect(-10, -78, 20, 1.6);
  pa(c, 'M-6 -80L-3 -86H3L6 -80z', '#b9c4d6');
  c.fillStyle = '#eef2f6';
  c.fillRect(-0.9, -100, 1.8, 15);
  c.restore();
}

/* ---- buildings along the street; x is the left edge, u the scale of the street ---- */
function church(c, x, gy, w, u) {
  c.save();
  c.translate(x + w / 2, gy);
  c.scale(u * 0.0064, u * 0.0064);
  c.fillStyle = '#ffe3bd';
  c.fillRect(-46, -52, 92, 52);
  c.fillStyle = '#f0c48f';
  c.fillRect(14, -52, 32, 52);
  pa(c, 'M-50 -52L0 -72L50 -52z', '#d9603c');
  pa(c, 'M0 -72L50 -52H10z', '#b94526');
  c.fillStyle = '#ffe3bd';
  c.fillRect(-17, -92, 34, 30);
  c.fillStyle = '#f0c48f';
  c.fillRect(6, -92, 11, 30);
  pa(c, 'M-21 -92L0 -126L21 -92z', '#e06c45');
  pa(c, 'M0 -126L21 -92H5z', '#b94526');
  c.fillStyle = '#ffc531';
  c.fillRect(-1.3, -140, 2.6, 15);
  c.fillRect(-5, -136, 10, 2.6);
  for (const a of [-11, -2, 7]) rr(c, a, -86, 4, 14, [2, 2, 0, 0], '#0a7c86');
  for (const a of [-36, 24]) rr(c, a, -40, 12, 24, [6, 6, 0, 0], '#0a7c86');
  rr(c, -11, -34, 22, 34, [11, 11, 0, 0], '#8a3518');
  rr(c, -8, -30, 16, 30, [8, 8, 0, 0], '#b04c22');
  c.fillStyle = '#fff6e3';
  c.fillRect(-1, -24, 2, 14);
  c.fillRect(-4, -20, 8, 2);
  c.restore();
}
const apartment = (height, colors, frame) => (c, x, gy, w, u, r) => {
  const h = u * height;
  const s = Math.min(1, u / 260); // small details shrink with the street
  bricks(c, x, gy - h, w, h, 12 * s, 5.5 * s, colors, '#ffe2bd', r);
  c.fillStyle = '#0000001c';
  c.fillRect(x + w * 0.86, gy - h, w * 0.14, h);
  c.fillStyle = '#fff0d6';
  c.fillRect(x - 4 * s, gy - h - 6 * s, w + 8 * s, 9 * s);
  c.fillStyle = '#e8f1ee';
  c.fillRect(x + w * 0.55, gy - h - 24 * s, 24 * s, 18 * s);
  c.fillStyle = '#8fb5b8';
  for (let i = 0; i < 4; i++) c.fillRect(x + w * 0.55 + 3 * s, gy - h - (21 - i * 4) * s, 18 * s, 1.6 * s);
  const cols = Math.max(1, Math.floor(w / (46 * s)));
  const floors = Math.max(2, Math.floor(h / (56 * s)));
  for (let j = 0; j < floors; j++) {
    for (let i = 0; i < cols; i++) {
      const box = [x + (w * (i + 0.5)) / cols - 10 * s, gy - h + 16 * s + (j * (h - 14 * s)) / floors, 20 * s, 26 * s];
      windowAt(c, ...box, frame);
      lights.push([...box, r()]);
    }
  }
};
const shop = (name, wall, stripe) => (c, x, gy, w, u) => {
  const h = u * 0.4;
  c.fillStyle = wall;
  c.fillRect(x, gy - h, w, h);
  c.fillStyle = '#0000001c';
  c.fillRect(x + w * 0.9, gy - h, w * 0.1, h);
  rr(c, x - 3, gy - h - u * 0.09, w + 6, u * 0.13, 4, '#7d0a2c');
  c.fillStyle = '#ffd15c';
  c.font = `400 ${u * 0.085}px Lalezar,Vazirmatn,sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name, x + w / 2, gy - h - u * 0.022);
  const box = [x + w * 0.08, gy - h * 0.62, w * 0.5, h * 0.44];
  windowAt(c, ...box, '#fff6e3');
  lights.push([...box, 0]);
  rr(c, x + w * 0.66, gy - h * 0.66, w * 0.24, h * 0.66, [4, 4, 0, 0], '#0a7c86');
  const n = 8;
  for (let i = 0; i < n; i++)
    polygon(
      c,
      [
        [x + (w * i) / n, gy - h * 0.88],
        [x + (w * (i + 1)) / n, gy - h * 0.88],
        [x + (w * (i + 1)) / n, gy - h * 0.66],
        [x + (w * i) / n, gy - h * 0.66],
      ],
      i % 2 ? '#fff6e3' : stripe,
    );
};
const plane = (height) => (c, x, gy, w, u) => tree(c, x + w / 2, gy, u * height);

const RED_BRICK = ['#e98c5f', '#e27d50', '#f09a6c'];
const YELLOW_BRICK = ['#f3c36a', '#edb657', '#f8cf80'];
const WHITE_STONE = ['#f3ead9', '#ebdfc8', '#fbf4e6'];
/** From Keri's house to the left: width relative to the street scale, painter. As much as fits is painted. */
const BLOCK = [
  [0.72, apartment(0.56, YELLOW_BRICK, '#0a8f96')],
  [0.2, plane(0.62)],
  [0.72, church],
  [0.24, plane(0.74)],
  [0.74, apartment(0.68, RED_BRICK, '#fff6e3')],
  [0.62, shop('نانوایی', '#f6b96a', '#e0213f')],
  [0.24, plane(0.66)],
  [0.8, apartment(0.74, WHITE_STONE, '#0a8f96')],
  [0.62, shop('کافه', '#8fd6cf', '#007f86')],
  [0.22, plane(0.7)],
  [0.74, apartment(0.6, YELLOW_BRICK, '#fff6e3')],
  [0.62, shop('میوه', '#ffd98a', '#4fae3a')],
  [0.8, apartment(0.72, RED_BRICK, '#0a8f96')],
  [0.24, plane(0.74)],
];
function block(c, right, gy, u, r, narrow) {
  const list = narrow ? BLOCK.slice(2) : BLOCK;
  let x = right;
  for (let i = 0; x > 0; i++) {
    const [width, paint] = list[i % list.length];
    x -= width * u;
    if (i >= list.length && paint === church) x += width * u;
    else paint(c, x, gy, width * u, u, r);
  }
}

/* ---- Keri's house ---- */
function balcony(c, x, y, w, h) {
  windowAt(c, x, y, w, h, '#0a8f96');
  lights.push([x, y, w, h, 0]);
  c.strokeStyle = '#04585f';
  c.lineWidth = Math.min(2, w / 22);
  for (let i = 0; i <= 6; i++) {
    const bar = x - 5 + (i * (w + 10)) / 6;
    c.beginPath();
    c.moveTo(bar, y + h * 0.62);
    c.lineTo(bar, y + h * 1.15);
    c.stroke();
  }
  c.strokeRect(x - 5, y + h * 0.62, w + 10, h * 0.53);
  for (let i = 0; i < 4; i++) {
    const fx = x + (i * w) / 3;
    el(c, fx, y + h + 2, w * 0.13, w * 0.11, '#3f9f45');
    el(c, fx, y + h - 2, w * 0.065, w * 0.065, i % 2 ? '#ff4f7a' : '#fff');
  }
}
function door(c, x, gy, w, h) {
  rr(c, x - w * 0.07, gy - h * 1.06, w * 1.14, h * 1.06, [w * 0.6, w * 0.6, 0, 0], '#fff0d6');
  rr(c, x, gy - h, w, h, [w * 0.5, w * 0.5, 0, 0], lg(c, x, 0, x + w, 0, '#12a0a6', '#06707a'));
  c.strokeStyle = '#04585f';
  c.lineWidth = Math.min(2, w / 30);
  c.beginPath();
  c.moveTo(x + w / 2, gy);
  c.lineTo(x + w / 2, gy - h);
  c.stroke();
  for (const a of [0.1, 0.58]) for (const b of [0.12, 0.45]) c.strokeRect(x + w * a, gy - h * (b + 0.28), w * 0.32, h * 0.26);
  for (const a of [0.44, 0.56]) el(c, x + w * a, gy - h * 0.42, w * 0.035, w * 0.035, '#ffc531');
  c.fillStyle = '#fff0d6';
  c.fillRect(x - w * 0.12, gy - 5, w * 1.24, 5);
}
function vine(c, x0, y0, gy, hw, hh, narrow) {
  const v = S.up.vine / 4;
  if (!v) return;
  const g = seed(5);
  const size = Math.min(narrow ? 7 : 11, hw * 0.045);
  c.strokeStyle = '#7a4a24';
  c.lineWidth = size * 0.45;
  c.beginPath();
  c.moveTo(x0 + hw * 0.03, gy);
  c.bezierCurveTo(x0 - 6, gy - hh * 0.6, x0 + 2, y0 - hh * 0.02, x0 + hw * 0.16, y0 + 8);
  c.lineTo(x0 + hw * (0.05 + v * 0.18), y0 + 8);
  c.stroke();
  const leaves = Math.round(v * 13);
  for (let i = 0; i < leaves; i++) {
    const q = i / leaves;
    const climbing = q < 0.45;
    const x = climbing ? x0 + 3 + g() * 12 : x0 + hw * ((q - 0.45) / 0.55) * (0.08 + v * 0.18);
    const y = climbing ? gy - hh * (0.25 + q * 1.6) : y0 + g() * 16;
    el(c, x, y, size, size * 0.75, ['#2f8f45', '#58b947', '#8fd650'][(g() * 3) | 0]);
    if (i % 5) continue;
    const s = size / 11;
    for (const [a, b] of [
      [0, 0],
      [5, 0],
      [2.5, 5],
      [2.5, 10],
    ])
      el(c, x + a * s, y + (9 + b) * s, 3.2 * s, 3.2 * s, '#8b2fb0');
  }
}
export function drawSign(c, [x, y, w, h], lit) {
  if (lit) rr(c, x - 5, y - 5, w + 10, h + 10, 12, '#ff5b8a70');
  else rr(c, x, y + 3, w, h, 7, '#5a001c');
  rr(c, x, y, w, h, h * 0.18, lit ? '#ffd23e' : '#fff6e3');
  rr(c, x + 3, y + 3, w - 6, h - 6, h * 0.12, lit ? '#d3124a' : '#b3123f');
  c.fillStyle = lit ? '#fff7c4' : '#ffd15c';
  c.font = `900 ${h * 0.62}px ${ARMENIAN}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('Քեռի', x + w / 2, y + h * 0.52);
}
function house(c, x0, gy, hw, hh, r, narrow) {
  const y0 = gy - hh;
  const s = Math.min(1, hw / (narrow ? 112 : 300));
  bricks(c, x0, y0, hw, hh, (narrow ? 13 : 18) * s, (narrow ? 6 : 8) * s, ['#d8512f', '#cf4627', '#e3613b', '#c93f24'], '#ffcf9c', r);
  c.fillStyle = lg(c, x0, 0, x0 + hw, 0, '#ffd9a040', '#5a001c30');
  c.fillRect(x0, y0, hw, hh);
  c.fillStyle = '#fff0d6';
  c.fillRect(x0 - 8, y0 - 9, hw + 8, 13);
  c.fillRect(x0 - 4, y0 + hh * 0.45, hw + 4, 6 * s);
  c.fillStyle = '#e9b77e';
  c.fillRect(x0 - 8, y0 + 2, hw + 8, 4);
  for (const a of narrow ? [0.16, 0.6] : [0.12, 0.42, 0.72]) balcony(c, x0 + hw * a, y0 + hh * 0.11, hw * 0.2, hh * 0.24);
  door(c, x0 + hw * (narrow ? 0.58 : 0.64), gy, hw * (narrow ? 0.36 : 0.27), hh * 0.46);
  if (!narrow) {
    const box = [x0 + hw * 0.1, gy - hh * 0.36, hw * 0.2, hh * 0.2];
    windowAt(c, ...box, '#fff0d6');
    lights.push([...box, 0]);
  }
  vine(c, x0, y0, gy, hw, hh, narrow);
  const h = Math.max(20, (narrow ? 26 : 40) * s);
  L.sign = [x0 + hw * (narrow ? 0.1 : 0.29), y0 - h * 0.72, hw * (narrow ? 0.8 : 0.42), h];
  drawSign(c, L.sign);
}
function streetSign(c, x, gy, u, narrow) {
  const w = narrow ? 52 : 92;
  const h = narrow ? 20 : 30;
  const y = gy - u * 0.38;
  c.fillStyle = '#8d99ab';
  c.fillRect(x - 2, y, narrow ? 3 : 4, gy - y);
  rr(c, x - w + 4, y - h, w, h, 4, '#fff');
  rr(c, x - w + 6, y - h + 2, w - 4, h - 4, 3, '#1554c0');
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `700 ${narrow ? 12 : 18}px Vazirmatn,Tahoma,sans-serif`;
  c.fillText('مجیدیه', x - w / 2 + 4, y - h * 0.48);
}
function crate(c, x, y, u, fruit) {
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) el(c, x + (5 + i * 7) * u, y - (17 + j * 5) * u, 4.4 * u, 4.4 * u, fruit[(i + j) % 2]);
  c.fillStyle = '#d98f45';
  c.fillRect(x, y - 16 * u, 46 * u, 16 * u);
  c.fillStyle = '#a4602a';
  c.fillRect(x, y - 9 * u, 46 * u, 2 * u);
  for (const a of [0, 43]) c.fillRect(x + a * u, y - 16 * u, 3 * u, 16 * u);
}
function fruitStand(c, x, gy, u, stacked) {
  const place = stacked
    ? [
        [0, 0],
        [0, 30],
      ]
    : [
        [0, 0],
        [50, 0],
        [25, 16],
      ];
  const fruit = [
    ['#8b2fb0', '#6a1f8d'],
    ['#d9e85a', '#a8c83a'],
    ['#e0213f', '#ff5a5f'],
  ];
  place.forEach(([a, b], i) => crate(c, x + a * u, gy - b * u, u, fruit[i]));
}
function pavement(c, W, y, tile) {
  c.fillStyle = '#ffe6bf';
  c.fillRect(0, y - 3, W, 9);
  c.fillStyle = '#e7b98a';
  c.fillRect(0, y + 5, W, 5);
  for (let x = 0; x < W; x += tile) c.fillRect(x, y - 3, 1.5, 9);
}
function road(c) {
  const { W, gy, gy2, sh, twoRows, nar } = L;
  pavement(c, W, gy, nar ? 22 : 36);
  c.fillStyle = '#35c2cb';
  c.fillRect(0, gy + 9, W, 3);
  c.fillStyle = lg(c, 0, gy + 12, 0, sh, '#7e7a96', '#605c7c');
  c.fillRect(0, gy + 12, W, sh - gy);
  const far = twoRows ? gy2 - 16 : sh;
  c.fillStyle = '#fff';
  for (let x = 10; x < W; x += 60) c.fillRect(x, gy + 12 + (far - gy - 12) * 0.45, 30, 2.5);
  if (!twoRows) return;
  c.fillStyle = '#ffe6bf';
  c.fillRect(0, far, W, sh - far);
  c.fillStyle = '#e7b98a';
  c.fillRect(0, far, W, 4);
  for (let x = 0; x < W; x += 28) c.fillRect(x, far, 1.5, sh - far);
}

export function paintStreet(c) {
  const { W, gy, hw, nar, zoom, twoRows, tier } = L;
  lights.length = 0;
  const r = seed(77);
  const u = gy * (twoRows ? 1 : zoom); // two rows already push the houses back
  mountains(c, W, gy);
  farCity(c, W, gy, r, tier);
  if (tier >= 2) tower(c, W * (nar ? 0.12 : 0.2), gy, gy * 0.92);
  block(c, W - hw - 12, gy, u, r, nar);
  house(c, W - hw, gy, hw, u * (nar ? 0.74 : 0.8), r, nar);
  streetSign(c, W - hw - (nar ? 4 : 30), gy, u, nar);
  fruitStand(c, W - hw * (nar ? 0.98 : 0.9), gy, nar ? 0.5 : Math.min(1, hw / 380), nar);
  road(c);
}
