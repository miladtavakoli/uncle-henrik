/* The saved state (S), the running session (G) and every formula derived from them. */
import { BOY_COLLECTS, DAY, EFFECT, FEST, GUEST_STAGE, K, MODES, P, POT_STEP, TARGETS, TARGET_GROWTH, TIERS, U, WINES, levelOf } from './config.js';
import { clamp } from './util.js';

const KEY = 'keri1';
const VERSION = 2;

export const dayStats = () => ({ sale: 0, raw: 0, ok: 0, lost: 0, coin: 0, tea: 0, bad: 0, fine: 0 });
export const fresh = () => ({
  v: VERSION,
  mode: 'normal',
  fails: 0,
  day: 1,
  t: 0,
  money: 60,
  coins: 0,
  rep: 0,
  goal: 0,
  snd: 1,
  stock: { ...Object.fromEntries(K.map((k) => [k, 0])), oghi: 2, red: 1 },
  pots: Object.fromEntries(K.map((k) => [k, { on: !P[k].open, lv: 1, s: 0, p: 0, r: 0 }])),
  up: Object.fromEntries(Object.keys(U).map((k) => [k, 0])),
  hen: { cd: 45, on: 0 },
  tel: { s: 0, t: 35 },
  st: { load: 0, serve: 0, gold: 0, hen: 0, deliv: 0, konyak: 0, earn: 0, tea: 0 },
  ds: dayStats(),
});

export let S = fresh();
/** Things that are not saved: people in the street, particles, clocks. */
export const G = { run: false, cust: [], parts: [], next: 2.5, uid: 0 };

/** Version 1 had few, large upgrade levels. Spread them over the new small ones so nobody loses progress. */
function migrate(o) {
  if (o.v === VERSION) return o;
  if (o.v !== 1) return null;
  const up = o.up || {};
  const by = { shelf: 4, lamp: 4, vine: 4, bike: 4, ring: 4, hdur: 4, hcd: 4 };
  const next = Object.fromEntries(Object.entries(by).map(([k, m]) => [k, clamp((up[k] || 0) * m, 0, U[k].max)]));
  next.boy = [0, 2, 4, BOY_COLLECTS][up.boy || 0];
  const pots = Object.fromEntries(Object.entries(o.pots || {}).map(([k, p]) => [k, { ...p, lv: 1 + (p.lv - 1) * 3 }]));
  return { ...o, v: VERSION, up: next, pots };
}
export function loadState(raw) {
  const o = raw && migrate(raw);
  if (!o) return;
  const f = fresh();
  S = { ...f, ...o };
  for (const k of ['stock', 'up', 'st', 'hen', 'tel', 'ds']) S[k] = { ...f[k], ...o[k] };
  S.pots = Object.fromEntries(K.map((k) => [k, { ...f.pots[k], ...(o.pots || {})[k] }]));
  if (!MODES[S.mode]) S.mode = 'normal';
}
export function resetState() {
  const { snd, mode } = S;
  S = { ...fresh(), snd, mode };
}
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* private mode: the game simply is not remembered */
  }
}
export function stored() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/* ---- stage and difficulty ---- */
export const M = () => MODES[S.mode];
/** Climbs from 0 towards 1 as the stages go by. */
export const heat = () => 1 - Math.exp(-(S.day - 1) / 16);
export const tierIndex = (day = S.day) => TIERS.findLastIndex((t) => day >= t.from);
export const tier = () => TIERS[tierIndex()];
export const fest = () => (S.day % 4 === 0 ? FEST[(S.day / 4 - 1) % FEST.length] : null);
export const guestsCome = () => S.day >= GUEST_STAGE;
const baseTarget = (d) => TARGETS[d - 1] ?? TARGETS.at(-1) * TARGET_GROWTH ** (d - TARGETS.length);
export function target(day = S.day) {
  const relief = S.mode === 'hard' ? 1 : 1 - 0.12 * Math.min(3, S.fails);
  const v = baseTarget(day) * M().tgt * relief;
  const step = 10 ** Math.max(1, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / step) * step;
}
export const timeLeft = () => DAY - S.t;

/* ---- machines ---- */
export const level = () => levelOf(S.rep);
export const cap = () => EFFECT.shelf(S.up.shelf);
export const potTime = (k) => P[k].t * POT_STEP.time ** (S.pots[k].lv - 1);
export const potBatch = (k) => P[k].b + Math.floor((S.pots[k].lv - 1) * POT_STEP.batch);
export function price(k) {
  const f = fest() || {};
  const base = P[k].price * (1 + POT_STEP.price * (S.pots[k].lv - 1)) * (1 + EFFECT.neon(S.up.neon) / 100);
  return base * (f.all || 1) * (f.wine && WINES.includes(k) ? f.wine : 1);
}
export const rawCost = (k) => Math.round(P[k].cost * (1 + POT_STEP.raw * (S.pots[k].lv - 1)) * (1 - EFFECT.vine(S.up.vine) / 100) * M().raw);
/** Machines that have a place in the cellar at this stage. */
export const cellar = () => (tierIndex() < 2 ? K.slice(0, 4) : K);
export const working = () => K.filter((k) => S.pots[k].on);
export const lockReason = (k) => (S.day < P[k].stage ? { stage: P[k].stage } : level() < P[k].lv ? { rep: P[k].lv } : null);

/* ---- upgrades ---- */
const nice = (v) => (v < 100 ? Math.round(v) : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100);
export const potCost = (k, lv = S.pots[k].lv) => nice(P[k].up * POT_STEP.cost ** (lv - 1));
export const upCost = (k, l = S.up[k]) => (U[k].coin ? U[k].base + U[k].add * l : nice(U[k].base * U[k].grow ** l));

/* ---- orders ---- */
export const goldTime = () => M().gold + EFFECT.ring(S.up.ring);
export const patience = () => M().pat * (1 - 0.62 * heat()) * (1 + EFFECT.lamp(S.up.lamp) / 100);
export const henrikRest = () => Math.round(EFFECT.hcd(S.up.hcd) * M().hen);
export const henrikStay = () => EFFECT.hdur(S.up.hdur);
export const inStock = (items) => items.every(([k, q]) => S.stock[k] >= q);
export const worth = (items) => items.reduce((sum, [k, q]) => sum + price(k) * q, 0);

/* ---- bookkeeping ---- */
export function addCoins(n) {
  S.coins += n;
  S.ds.coin += n;
}
/** Books a sale; true when this sale reached the target of the stage. */
export function earn(v) {
  const before = S.ds.sale;
  const goal = target();
  S.money += v;
  S.st.earn += v;
  S.ds.sale += v;
  return before < goal && S.ds.sale >= goal;
}
export const loseRep = (n) => (S.rep = Math.max(0, S.rep - n));
