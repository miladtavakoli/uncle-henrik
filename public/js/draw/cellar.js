/* The brick cellar: painted niches and the machines standing in them. */
import { L } from '../layout.js';
import { S, goldTime } from '../state.js';
import { RM, TAU } from '../util.js';
import { canRun } from '../works.js';
import { bricks, el, pa, rr, seed } from './kit.js';
import { machine } from './machines.js';
import { miniBottle } from './people.js';

const NICHE = {
  oghi: ['#d6fff4', '#58d3cb', '#0b8a93'],
  red: ['#fff3b8', '#ffd052', '#ec9a22'],
  white: ['#ffd9dc', '#ff8399', '#c92350'],
  konyak: ['#dcf7ff', '#6cc7ea', '#2374b5'],
  pom: ['#fff0c9', '#ffb35c', '#dd6a1f'],
  tut: ['#e6ffd8', '#8bd673', '#2f8f45'],
};
function arch(c, x, top, w, bottom, radius) {
  c.beginPath();
  c.moveTo(x, bottom);
  c.lineTo(x, top + radius);
  c.quadraticCurveTo(x, top, x + w / 2, top);
  c.quadraticCurveTo(x + w, top, x + w, top + radius);
  c.lineTo(x + w, bottom);
}
function tiles(c, q, top, size) {
  c.strokeStyle = '#ffffff4d';
  c.lineWidth = 1.4;
  for (let y = q.py; y > top - size; y -= size) {
    for (let x = q.px - size * 8; x < q.px + size * 8; x += size) {
      c.strokeRect(x, y - size, size, size);
      c.beginPath();
      for (const [a, b] of [
        [0.5, 0.82],
        [0.82, 0.5],
        [0.5, 0.18],
        [0.18, 0.5],
      ])
        c.lineTo(x + size * a, y - size * b);
      c.closePath();
      c.stroke();
    }
  }
}
function niche(c, k, q, narrow) {
  const m = narrow ? 6 : 12;
  const x = q.x + m;
  const w = q.w - m * 2;
  const top = q.y + (narrow ? 10 : 16);
  const bottom = q.y + q.h - (narrow ? 10 : 8);
  const radius = Math.min(w * 0.5, narrow ? 26 : q.h * 0.32);
  arch(c, x - 6, top - 6, w + 12, bottom, radius + 6);
  c.fillStyle = '#fff0d6';
  c.fill();
  arch(c, x, top, w, bottom, radius);
  const light = c.createRadialGradient(q.px, q.py - q.s * 0.5, 8, q.px, q.py - q.s * 0.5, q.w * 0.62);
  NICHE[k].forEach((color, i) => light.addColorStop(i / 2, color));
  c.fillStyle = light;
  c.fill();
  c.save();
  c.clip();
  tiles(c, q, top, narrow ? 26 : 40);
  c.fillStyle = '#8c3a24';
  c.fillRect(x, q.py - 2, w, bottom - q.py + 4);
  c.fillStyle = '#d9824a';
  c.fillRect(x, q.py - 4, w, 5);
  c.restore();
}
export function paintCellar(c) {
  const { W, H, sh, cells, nar } = L;
  bricks(c, 0, sh, W, H - sh, 24, 11, ['#c4552f', '#b94b29', '#cd6238', '#bd5130'], '#8c2f1f', seed(21));
  for (const k in cells) niche(c, k, cells[k], nar);
  c.fillStyle = '#fff0d6';
  c.fillRect(0, sh - 3, W, 6);
  c.fillStyle = '#8c2f1f';
  c.fillRect(0, sh + 3, W, 4);
}

/* ---- machines ---- */
const ghosts = {};
/** Silhouette of a machine that is not bought yet. */
function ghost(k) {
  if (ghosts[k]) return ghosts[k];
  const canvas = (ghosts[k] = document.createElement('canvas'));
  canvas.width = canvas.height = 480;
  const c = canvas.getContext('2d');
  c.scale(4, 4);
  c.translate(60, 110);
  machine(c, k, { s: 0, p: 0 }, 0, 1);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = { white: '#8f1a40b8', pom: '#8a3510b8', tut: '#1d5a35b8' }[k] || '#174f80b8';
  c.fillRect(-60, -110, 120, 120);
  return canvas;
}
function padlock(c) {
  rr(c, -17, -52, 34, 28, 6, '#ffb21a');
  pa(c, 'M-10 -52V-61Q-10 -71 0 -71T10 -61V-52', '', '#fff6e3', 5);
  el(c, 0, -40, 4, 4, '#3b0a1c');
  c.fillStyle = '#3b0a1c';
  c.fillRect(-1.5, -40, 3, 9);
}
function goldRays(c, t) {
  c.save();
  c.translate(0, -48);
  c.rotate(t * 0.5);
  c.fillStyle = '#fffbd0d0';
  for (let i = 0; i < 10; i++) {
    c.rotate(TAU / 10);
    c.beginPath();
    for (const [x, y] of [
      [-6, -30],
      [6, -30],
      [10, -58],
      [-10, -58],
    ])
      c.lineTo(x, y);
    c.fill();
  }
  c.restore();
}
function goldRing(c, left) {
  for (const [width, color, part] of [
    [9, '#7d0a2c', 1],
    [5, '#ffdf3e', left],
  ]) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.beginPath();
    c.arc(0, -48, 53, -Math.PI / 2, -Math.PI / 2 + TAU * part);
    c.stroke();
  }
}
function steam(c, k, t) {
  const [x, y] = k === 'oghi' ? [31, -62] : [0, -98];
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.45 + i * 0.25) % 1;
    c.globalAlpha = (1 - u) * 0.65;
    el(c, x + Math.sin(u * 6 + i) * 5, y - u * 24, 4 + u * 7, 4 + u * 6, '#fff');
  }
  c.globalAlpha = 1;
}
function hole(c, t) {
  pa(c, 'M4 -30l7 4 -2 7 -8 2 -5 -6z', '#1d0610');
  pa(c, 'M4 -30l-6 -9M11 -26l9 -4M1 -17l-6 8', '', '#1d0610', 1.6);
  el(c, 6, 1, 20, 4, '#8fdcf0');
  for (let i = 0; i < 3; i++) {
    const u = RM ? i / 3 : (t * 1.3 + i / 3) % 1;
    el(c, 4 + i * 1.5, -18 + u * 18, 2, 3.4, '#bff0ff');
  }
}
function broken(c, t, fixing) {
  for (let i = 0; i < 3; i++) {
    const u = RM ? 0.4 : (t * 0.4 + i / 3) % 1;
    c.globalAlpha = (1 - u) * 0.7;
    el(c, Math.sin(u * 5 + i * 2) * 10, -60 - u * 40, 6 + u * 12, 6 + u * 11, '#4a4250');
  }
  c.globalAlpha = 1;
  c.save();
  c.translate(0, -44);
  el(c, 0, 0, 21, 21, fixing ? '#007f86' : '#e0213f');
  c.rotate(fixing && !RM ? Math.sin(t * 9) * 0.5 : 0.7);
  pa(c, 'M-3 13V-2Q-10 -6 -7 -14L-2 -9H2L7 -14Q10 -6 3 -2V13z', '#fff6e3');
  c.restore();
}
export function drawMachines(c, t) {
  for (const k in L.cells) {
    const q = L.cells[k];
    const p = S.pots[k];
    c.save();
    c.translate(q.px, q.py);
    c.scale(q.s / 100, q.s / 100);
    el(c, 0, 0, 48, 4.5, '#3b0a1c50');
    if (!p.on) {
      c.drawImage(ghost(k), -60, -110, 120, 120);
      padlock(c);
      c.restore();
      continue;
    }
    const golden = p.s === 2 && !p.f && p.r < goldTime();
    const runs = p.s === 1 && canRun(k, S.hen.on > 0);
    if (golden) goldRays(c, t);
    if (runs && !RM) c.translate(Math.sin(t * 30) * 0.5, 0);
    machine(c, k, p.s === 1 && !runs ? { ...p, s: 3 } : p, t, 1 + Math.floor(p.lv / 8));
    if (runs && !RM) steam(c, k, t);
    if (golden) goldRing(c, 1 - p.r / goldTime());
    if (p.s === 2) {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(-16 + i * 16, -6);
        c.scale(1.5, 1.5);
        miniBottle(c, k);
        c.restore();
      }
    }
    if (p.f === 'hole') hole(c, t);
    else if (p.f) broken(c, t, p.fix > 0);
    c.restore();
  }
}
