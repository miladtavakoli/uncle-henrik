/* The saved state (S), the running session (G) and every formula derived from them. */
import {
  BOY_COLLECTS,
  DAY,
  EFFECT,
  FEST,
  GUEST_STAGE,
  K,
  MODES,
  P,
  POT_STEP,
  PUSH,
  STILLS,
  TARGETS,
  TARGET_CURVE,
  TIERS,
  U,
  UPKEEP,
  WINES,
  levelOf,
} from './config.js';
import { FEATURES, PERKS, chapter, chapterOf } from './story.js';

const KEY = 'keri1';
const VERSION = 2;

export const dayStats = () => ({ sale: 0, raw: 0, ok: 0, lost: 0, coin: 0, tea: 0, bad: 0, fine: 0, care: 0, fix: 0, meat: 0 });
const newStats = () => ({ load: 0, serve: 0, gold: 0, hen: 0, deliv: 0, konyak: 0, earn: 0, tea: 0, met: 0, press: 0, fix: 0, treat: 0 });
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
  pots: Object.fromEntries(K.map((k) => [k, { on: !P[k].open, lv: 1, s: 0, p: 0, r: 0, h: 100, f: '', fix: 0, lk: 0 }])),
  up: Object.fromEntries(Object.keys(U).map((k) => [k, 0])),
  hen: { cd: 45, on: 0 },
  tel: { s: 0, t: 35 },
  press: { n: 4, t: 0 }, // baskets of prepared fruit, seconds until the next ones
  gas: 100,
  gasT: 0,
  leak: Object.fromEntries(K.map((k) => [k, 0])),
  treat: { sweet: 0, meat: 0 },
  perk: '',
  told: Object.fromEntries(Object.keys(FEATURES).map((k) => [k, 0])),
  badges: 0,
  push: 1, // how far the targets have followed this player
  ch: { no: 1, done: 0 },
  st: newStats(),
  cb: newStats(), // statistics when the chapter began
  gb: newStats(), // statistics when the goal began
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
  const next = Object.fromEntries(Object.entries(by).map(([k, m]) => [k, (up[k] || 0) * m]));
  next.boy = [0, 2, 4, BOY_COLLECTS][up.boy || 0];
  const pots = Object.fromEntries(Object.entries(o.pots || {}).map(([k, p]) => [k, { ...p, lv: 1 + (p.lv - 1) * 3 }]));
  return { ...o, v: VERSION, up: next, pots };
}
/** Copies only what the template knows, with the same type. A save can come from another phone. */
function fit(template, value) {
  if (template === null || typeof template !== 'object') {
    if (typeof template === 'number') return Number.isFinite(+value) ? +value : template;
    return typeof value === typeof template ? value : template;
  }
  return Object.fromEntries(Object.entries(template).map(([k, v]) => [k, value && k in value ? fit(v, value[k]) : v]));
}
export function loadState(raw, foreign) {
  const o = raw && migrate(raw);
  if (!o) return false;
  const known = fit(fresh(), o);
  S = known;
  if (!foreign && o.tel?.it) S.tel = o.tel;
  if (!MODES[S.mode]) S.mode = 'normal';
  if (!PERKS[S.perk]) S.perk = '';
  for (const k of K) if (!['', 'hole', 'broken'].includes(S.pots[k].f)) S.pots[k].f = '';
  if (S.ch.no !== chapterOf(S.day)) startChapter();
  if (!o.gb) S.gb = { ...S.st };
  return true;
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
const baseTarget = (d) => TARGETS[d - 1] ?? TARGETS.at(-1) * (d / TARGETS.length) ** TARGET_CURVE;
export function target(day = S.day) {
  const relief = S.mode === 'hard' ? 1 : 1 - 0.12 * Math.min(3, S.fails);
  const v = baseTarget(day) * M().tgt * relief * S.push;
  const step = 10 ** Math.max(1, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / step) * step;
}
/** Later stages answer to how well this one went. */
export function followPlayer(day, win, ratio) {
  if (day < PUSH.from) return;
  S.push = Math.max(0.2, S.push * (win ? Math.min(PUSH.most, ratio ** (PUSH.power * M().tgt)) : PUSH.back));
}
export const timeLeft = () => DAY - S.t;

/* ---- chapters and what was prepared for tonight ---- */
export const chapterNow = () => chapter(chapterOf(S.day));
export function startChapter() {
  S.ch = { no: chapterOf(S.day), done: 0 };
  S.cb = { ...S.st };
}
/** Bottles, orders or repairs counted since the chapter began. */
export const missionDone = () => S.st[chapterNow().stat] - S.cb[chapterNow().stat];
export const modOf = (name) => chapterNow().mod[name] || 1;
export const boughtPerk = (id) => S.perk === id;
export const has = (feature) => S.day >= FEATURES[feature][0];
/** Wear, gas use and leaks grow slowly for ever. */
export const trouble = () => M().trouble * (1 + 0.45 * Math.log1p(S.day / 20));

/* ---- machines ---- */
export const level = () => levelOf(S.rep);
export const cap = () => EFFECT.shelf(S.up.shelf);
export const potTime = (k) => P[k].t * Math.max(POT_STEP.fastest, POT_STEP.time ** (S.pots[k].lv - 1));
/** Fixed steps until the turn, then a small percentage per level. */
const grown = (step, lv) => (1 + step * (Math.min(lv, POT_STEP.turn) - 1)) * POT_STEP.latePrice ** Math.max(0, lv - POT_STEP.turn);
export const potBatch = (k) => P[k].b + Math.floor((S.pots[k].lv - 1) * POT_STEP.batch);
export function price(k) {
  const f = fest() || {};
  const base = P[k].price * grown(POT_STEP.price, S.pots[k].lv) * (1 + EFFECT.neon(S.up.neon) / 100) * (1 + 0.02 * S.badges) * (boughtPerk('music') ? 1.12 : 1);
  return base * (f.all || 1) * (f.wine && WINES.includes(k) ? f.wine : 1);
}
export const rawCost = (k) =>
  Math.round(P[k].cost * grown(POT_STEP.raw, S.pots[k].lv) * (1 - EFFECT.vine(S.up.vine) / 100) * M().raw * modOf('raw') * (boughtPerk('grapes') ? 0.5 : 1));
/** Machines that have a place in the cellar at this stage. */
export const cellar = () => (tierIndex() < 2 ? K.slice(0, 4) : K);
export const working = () => K.filter((k) => S.pots[k].on);
export const lockReason = (k) => (S.day < P[k].stage ? { stage: P[k].stage } : level() < P[k].lv ? { rep: P[k].lv } : null);

/* ---- work around the machines ---- */
const nice = (v) => {
  const step = v < 100 ? 1 : 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / step) * step;
};
export const smallCost = (what) => nice(Math.max(4, UPKEEP[what] * baseTarget(S.day)));
export const meatCost = () => smallCost('meat') * 2 ** S.ds.meat;
export const perkCost = (id) => nice(PERKS[id].part * baseTarget(S.day));
export const pressBatch = () => EFFECT.pressBatch(S.up.press);
export const pressCap = () => pressBatch() * 2;
export const pressTime = () => EFFECT.pressTime(S.up.press) * modOf('press');
export const repairTime = () => EFFECT.tools(S.up.tools);
export const sweetPower = () => EFFECT.sweet(S.up.oven) / 100;
export const meatTime = () => EFFECT.meat(S.up.grill);
export const gasNeeded = (k) => has('gas') && STILLS.includes(k);

/* ---- upgrades ---- */
export const potCost = (k, lv = S.pots[k].lv) =>
  nice(P[k].up * POT_STEP.cost ** (Math.min(lv, POT_STEP.turn) - 1) * POT_STEP.lateCost ** Math.max(0, lv - POT_STEP.turn));
export const upCost = (k, l = S.up[k]) => (U[k].coin ? U[k].base + U[k].add * l : nice(U[k].base * U[k].grow ** l));

/* ---- orders ---- */
export const goldTime = () => M().gold + EFFECT.ring(S.up.ring);
export const patience = () => M().pat * (1 - 0.62 * heat()) * (1 + EFFECT.lamp(S.up.lamp) / 100) * modOf('pat') * (boughtPerk('pastry') ? 1.25 : 1);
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
