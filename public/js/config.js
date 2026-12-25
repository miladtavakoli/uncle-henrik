/* All balance numbers and texts of the world live here. Money is in thousands of toman, time in seconds. */
import { fa } from './util.js';

export const DAY = 120;

/** Drinks. open: price of the machine, lv: reputation needed, stage: first stage it can appear in. */
export const P = {
  oghi: { n: 'عرق کشمش', a: 'Օղի', pot: 'دیگ مسی', raw: 'کشمش', cost: 20, t: 8, b: 3, price: 22, open: 0, lv: 1, stage: 1, up: 32, c: '#d9f4ff', d: '#7cc4e4' },
  red: {
    n: 'شراب قرمز',
    a: 'Կարմիր գինի',
    pot: 'خمره‌ی سفالی',
    raw: 'انگور سیاه',
    cost: 35,
    t: 13,
    b: 3,
    price: 36,
    open: 0,
    lv: 1,
    stage: 1,
    up: 45,
    c: '#d3123f',
    d: '#8d0830',
  },
  white: {
    n: 'شراب سفید',
    a: 'Սպիտակ գինի',
    pot: 'قرابه‌ی شیشه‌ای',
    raw: 'انگور عسگری',
    cost: 50,
    t: 17,
    b: 3,
    price: 52,
    open: 350,
    lv: 2,
    stage: 1,
    up: 70,
    c: '#e6ec6a',
    d: '#a8b52c',
  },
  konyak: {
    n: 'کنیاک',
    a: 'Կոնեակ',
    pot: 'بشکه‌ی بلوط',
    raw: 'انگور و بلوط',
    cost: 90,
    t: 28,
    b: 2,
    price: 125,
    open: 1400,
    lv: 4,
    stage: 1,
    up: 130,
    c: '#f08a1c',
    d: '#a9500c',
  },
  pom: {
    n: 'شراب انار',
    a: 'Նռան գինի',
    pot: 'خم فیروزه‌ای',
    raw: 'انار',
    cost: 160,
    t: 24,
    b: 3,
    price: 190,
    open: 9000,
    lv: 8,
    stage: 8,
    up: 280,
    c: '#ff4f7a',
    d: '#a80f45',
  },
  tut: {
    n: 'عرق توت',
    a: 'Թթի օղի',
    pot: 'دیگ دوقلو',
    raw: 'توت سفید',
    cost: 260,
    t: 34,
    b: 3,
    price: 330,
    open: 30000,
    lv: 12,
    stage: 13,
    up: 520,
    c: '#f3ecff',
    d: '#a78bdc',
  },
};
export const K = Object.keys(P);
/** Machines that burn gas. */
export const STILLS = ['oghi', 'konyak', 'tut'];
/**
 * What one machine level adds; levels never end. Until level `turn` prices grow by a fixed step and the cost by 20 percent,
 * later both grow by a small percentage, so an upgrade always stays within reach and worth it.
 */
export const POT_STEP = { batch: 0.3, time: 0.98, fastest: 0.3, price: 0.025, raw: 0.035, cost: 1.2, turn: 40, latePrice: 1.045, lateCost: 1.08 };
/** Every tenth level of a machine or an upgrade pays coins. */
export const MEDAL = { every: 10, coins: 3 };

/** The neighbourhood grows with the stages: the camera zooms out and more people fit in the street. */
export const TIERS = [
  { from: 1, slots: 3, zoom: 1, n: 'کوچه‌ی دایی' },
  { from: 4, slots: 4, zoom: 0.9, n: 'سر کوچه' },
  { from: 8, slots: 6, zoom: 0.8, n: 'خیابان مجیدیه' },
  { from: 13, slots: 8, zoom: 0.72, n: 'میدان محله' },
  { from: 20, slots: 10, zoom: 0.64, n: 'مرکز شرق تهران' },
];

const pct = (n, d = 0) => fa(n, d) + '٪';
const sec = (n, d = 0) => fa(n, d) + ' ثانیه';
/** Climbs from 0 towards max and never quite arrives. */
const towards = (max, rate, l) => max * (1 - rate ** l);
export const EFFECT = {
  shelf: (l) => 8 + l,
  lamp: (l) => l * 3,
  vine: (l) => towards(80, 0.967, l),
  neon: (l) => l * 1.5,
  trip: (l) => 3 + 23 * 0.95 ** l,
  boyPots: (l) => Math.min(l, K.length),
  boyPeriod: (l) => 0.25 + 1.5 * 0.92 ** l,
  clerk: (l) => 0.5 + 8.5 * 0.84 ** l,
  door: (l) => 0.5 + 6.5 * 0.82 ** l,
  ring: (l) => towards(8, 0.966, l),
  hdur: (l) => 15 + towards(40, 0.967, l),
  hcd: (l) => 60 + 120 * 0.93 ** l,
  pressBatch: (l) => 4 + l,
  pressTime: (l) => 1 + 4 * 0.94 ** l,
  pipe: (l) => 1 + 0.08 * l,
  tin: (l) => 1 + 0.07 * l,
  tools: (l) => 1 + 7 * 0.9 ** l,
  jug: (l) => 1 + 0.08 * l,
  sweet: (l) => 45 + towards(55, 0.94, l),
  meat: (l) => 15 + towards(20, 0.95, l),
  treader: (l) => 1 + 9 * 0.85 ** l,
  fixer: (l) => 0.8 + 9 * 0.86 ** l,
};
export const BOY_COLLECTS = 7;
export const DOOR_REFUSES = 4;

/** Upgrades without a last level. tab: shop tab, base*grow^level: cost, coin: paid in coins, stage: first stage it is offered. */
export const U = {
  shelf: {
    tab: 'home',
    n: 'قفسه‌ی بزرگ‌تر',
    base: 25,
    grow: 1.17,
    d: (l) => `جای هر نوع: ${fa(EFFECT.shelf(l))} بطری`,
    next: (l) => fa(EFFECT.shelf(l)),
  },
  lamp: {
    tab: 'home',
    n: 'چراغ و گلدان سردر',
    base: 45,
    grow: 1.45,
    d: (l) => `حوصله‌ی مشتری ${pct(EFFECT.lamp(l))} بیشتر`,
    next: (l) => pct(EFFECT.lamp(l)),
  },
  vine: {
    tab: 'home',
    n: 'تاک انگور حیاط',
    base: 50,
    grow: 1.45,
    d: (l) => `مواد اولیه ${pct(EFFECT.vine(l))} ارزان‌تر`,
    next: (l) => pct(EFFECT.vine(l)),
  },
  neon: {
    tab: 'home',
    n: 'آوازه‌ی دایی',
    base: 120,
    grow: 1.5,
    stage: 4,
    d: (l) => `همه‌چیز ${pct(EFFECT.neon(l), 1)} گران‌تر می‌فروشد`,
    next: (l) => pct(EFFECT.neon(l), 1),
  },
  press: {
    tab: 'works',
    n: 'چرخشت انگور',
    base: 300,
    grow: 1.32,
    stage: 3,
    d: (l) => `هر بار ${fa(EFFECT.pressBatch(l))} سبد میوه در ${sec(EFFECT.pressTime(l), 1)}`,
    next: (l) => `${fa(EFFECT.pressBatch(l))} سبد، ${sec(EFFECT.pressTime(l), 1)}`,
  },
  pipe: {
    tab: 'works',
    n: 'لوله‌کشی گاز',
    base: 900,
    grow: 1.36,
    stage: 6,
    d: (l) => `کپسول ${pct((EFFECT.pipe(l) - 1) * 100)} دیرتر تمام می‌شود`,
    next: (l) => pct((EFFECT.pipe(l) - 1) * 100),
  },
  tin: {
    tab: 'works',
    n: 'قلع‌کاری دیگ‌ها',
    base: 1100,
    grow: 1.36,
    stage: 7,
    d: (l) => `دستگاه‌ها ${pct((EFFECT.tin(l) - 1) * 100)} بیشتر دوام می‌آورند`,
    next: (l) => pct((EFFECT.tin(l) - 1) * 100),
  },
  tools: {
    tab: 'works',
    n: 'جعبه‌ابزار',
    base: 800,
    grow: 1.4,
    stage: 7,
    d: (l) => `تعمیر در ${sec(EFFECT.tools(l), 1)}`,
    next: (l) => sec(EFFECT.tools(l), 1),
  },
  jug: {
    tab: 'works',
    n: 'دبه‌ی ضخیم',
    base: 2200,
    grow: 1.36,
    stage: 11,
    d: (l) => `دبه‌ها ${pct((EFFECT.jug(l) - 1) * 100)} دیرتر سوراخ می‌شوند`,
    next: (l) => pct((EFFECT.jug(l) - 1) * 100),
  },
  oven: {
    tab: 'works',
    n: 'فر شیرینی‌پزی',
    base: 500,
    grow: 1.42,
    stage: 4,
    d: (l) => `شیرینی ${pct(EFFECT.sweet(l))} حوصله را برمی‌گرداند`,
    next: (l) => pct(EFFECT.sweet(l)),
  },
  grill: {
    tab: 'works',
    n: 'منقل خوروواتس',
    base: 2400,
    grow: 1.42,
    stage: 9,
    d: (l) => `کباب شب را ${sec(EFFECT.meat(l), 1)} بلندتر می‌کند`,
    next: (l) => sec(EFFECT.meat(l), 1),
  },
  bike: {
    tab: 'crew',
    n: 'پیک دایی',
    base: 60,
    grow: 1.45,
    d: (l) => `${l >= 5 ? 'موتور' : 'دوچرخه'}، رفت‌وبرگشت ${sec(EFFECT.trip(l), 1)}`,
    next: (l) => (l === 5 ? 'موتور، ' : '') + sec(EFFECT.trip(l), 1),
  },
  boy: {
    tab: 'crew',
    n: 'نارِک، شاگرد زیرزمین',
    base: 450,
    grow: 2,
    d: (l) => (l ? `${fa(EFFECT.boyPots(l))} دیگ را خودش بار می‌گذارد${l >= BOY_COLLECTS ? ' و بطری هم پر می‌کند' : ''}` : 'هنوز شاگرد نداری'),
    next: (l) => (l === BOY_COLLECTS ? 'پر کردن بطری' : l > K.length ? 'تندتر' : `${fa(EFFECT.boyPots(l))} دیگ`),
  },
  clerk: {
    tab: 'crew',
    n: 'آنی، پشت پیشخوان',
    base: 2500,
    grow: 1.8,
    stage: 8,
    d: (l) => (l ? `هر ${sec(EFFECT.clerk(l), 1)} یک سفارش ارمنی را تحویل می‌دهد` : 'سفارش‌های آماده را خودش تحویل می‌دهد'),
    next: (l) => sec(EFFECT.clerk(l), 1),
  },
  door: {
    tab: 'crew',
    n: 'سورن، دمِ در',
    base: 1800,
    grow: 1.8,
    stage: 8,
    d: (l) =>
      l ? `هر ${sec(EFFECT.door(l), 1)} اسم یک نفر را می‌پرسد${l >= DOOR_REFUSES ? ' و مسلمان را با چای رد می‌کند' : ''}` : 'اسم ناشناس‌ها را خودش می‌پرسد',
    next: (l) => (l === DOOR_REFUSES ? 'رد کردن با چای' : sec(EFFECT.door(l), 1)),
  },
  treader: {
    tab: 'crew',
    n: 'گاگیک، انگور لگد می‌کند',
    base: 1500,
    grow: 1.55,
    stage: 8,
    d: (l) => (l ? `هر ${sec(EFFECT.treader(l), 1)} سر می‌زند و سبد خالی را پر می‌کند` : 'میوه را خودش آماده می‌کند'),
    next: (l) => sec(EFFECT.treader(l), 1),
  },
  fixer: {
    tab: 'crew',
    n: 'هاروت، تعمیرکار',
    base: 3000,
    grow: 1.55,
    stage: 10,
    d: (l) => (l ? `هر ${sec(EFFECT.fixer(l), 1)} یک خرابی را درست می‌کند و گاز را عوض می‌کند` : 'سوراخ و خرابی و گاز را خودش درست می‌کند'),
    next: (l) => sec(EFFECT.fixer(l), 1),
  },
  ring: {
    tab: 'coin',
    n: 'دست طلایی دایی',
    base: 3,
    add: 2,
    coin: 1,
    d: (l) => `حلقه‌ی طلایی ${sec(EFFECT.ring(l), 1)} بیشتر می‌ماند`,
    next: (l) => sec(EFFECT.ring(l), 1),
  },
  hdur: { tab: 'coin', n: 'هنریک بیشتر بماند', base: 3, add: 2, coin: 1, d: (l) => `${sec(EFFECT.hdur(l))} کمک`, next: (l) => sec(EFFECT.hdur(l)) },
  hcd: {
    tab: 'coin',
    n: 'هنریک زودتر برگردد',
    base: 3,
    add: 3,
    coin: 1,
    d: (l) => `هر ${sec(EFFECT.hcd(l))} یک بار (در حالت معمولی)`,
    next: (l) => sec(EFFECT.hcd(l)),
  },
};

/**
 * Difficulty modes.
 * pat: patience, rush: arrival speed, tgt: sales target, gold: golden window, spoil: seconds before a batch boils over,
 * loss: reputation lost per unhappy customer, more: orders grow every n stages, hurry/ask: first stage of hurried / nameless customers,
 * coin: base prize, fine: fine for a wrong sale, strikes: warnings before the cellar is sealed,
 * trouble: wear, gas use and leaks.
 */
export const MODES = {
  easy: {
    n: 'ساده',
    d: 'مشتری صبور، هدف سبک، حلقه‌ی طلایی طولانی',
    pat: 1.35,
    rush: 0.9,
    tgt: 0.6,
    gold: 6.5,
    spoil: 40,
    loss: 0,
    raw: 1,
    hen: 0.85,
    more: 9,
    hurry: 5,
    ask: 6,
    coin: 2,
    fine: 0.5,
    trouble: 0.7,
    strikes: 5,
  },
  normal: {
    n: 'معمولی',
    d: 'همان بازی اصلی، قدم‌به‌قدم سخت‌تر',
    pat: 1,
    rush: 1,
    tgt: 1,
    gold: 5,
    spoil: 25,
    loss: 1,
    raw: 1,
    hen: 1,
    more: 6,
    hurry: 3,
    ask: 4,
    coin: 3,
    fine: 1,
    trouble: 1,
    strikes: 3,
  },
  hard: {
    n: 'سخت',
    d: 'مشتری عجول، مواد گران، هدف سنگین، سکه‌ی بیشتر',
    pat: 0.72,
    rush: 1.2,
    tgt: 1.25,
    gold: 3.5,
    spoil: 14,
    loss: 3,
    raw: 1.15,
    hen: 1.2,
    more: 4,
    hurry: 2,
    ask: 3,
    coin: 5,
    fine: 2,
    trouble: 1.3,
    strikes: 2,
  },
};
/** Sales target of each stage in normal mode; later stages follow the curve (stage / last) ^ TARGET_CURVE. */
export const TARGETS = [
  500, 1300, 2600, 4800, 6500, 9000, 10500, 13000, 15500, 18000, 22000, 27000, 33000, 40000, 47000, 55000, 64000, 74000, 85000, 97000, 110000, 124000, 139000,
  155000,
];
export const TARGET_CURVE = 1.25;
/**
 * From stage `from` the target also follows the player, so the game never ends and never becomes a wall:
 * a win far above the target raises all later targets, a loss lowers them.
 */
export const PUSH = { from: 15, power: 0.3, most: 1.09, back: 0.9 };
/** Prices of upkeep as a part of the target of the stage. */
export const UPKEEP = { gas: 0.005, patch: 0.0015, repair: 0.006, service: 0.008, jug: 0.001, sweet: 0.01, meat: 0.025 };

export const FEST = [
  { n: 'وارداوار، جشن آب‌پاشی', a: 'Վարդավառ', d: 'کوچه شلوغ است و مشتری‌ها تندتر می‌آیند.', rush: 1.4 },
  { n: 'خاغوغ‌اورهنک، جشن تبرک انگور', a: 'Խաղողօրհնէք', d: 'شراب‌ها یک‌ونیم برابر می‌فروشند.', wine: 1.5 },
  { n: 'کریسمس ارمنی، شش ژانویه', a: 'Սուրբ Ծնունդ', d: 'همه‌چیز سی درصد گران‌تر می‌فروشد.', all: 1.3 },
  { n: 'عروسی در مجیدیه', a: 'Հարսանիք', d: 'سفارش‌ها بزرگ‌ترند.', more: 1 },
];
export const WINES = ['red', 'white', 'pom'];

/** Reputation level from sold bottles. */
export function levelOf(rep) {
  let l = 1;
  while (rep >= 8 * l * (l + 1)) l++;
  return l;
}

export const RANK = ['دایی کوچه', 'دایی محله', 'دایی مجیدیه', 'دایی زرکش', 'دایی نارمک', 'دایی شرق تهران', 'دایی تهران'];
/** First stage with Muslim neighbours. */
export const GUEST_STAGE = 2;
