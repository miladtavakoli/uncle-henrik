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
export const MAX_POT = 60;
/** What one machine level adds. Many small steps instead of a few big ones. */
export const POT_STEP = { batch: 0.3, time: 0.98, price: 0.025, raw: 0.035, cost: 1.2 };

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
export const EFFECT = {
  shelf: (l) => 8 + l,
  lamp: (l) => l * 3,
  vine: (l) => l * 2,
  neon: (l) => l * 1.5,
  trip: (l) => 26 * 0.96 ** l,
  boyPots: (l) => Math.min(l, K.length),
  boyPeriod: (l) => 1.8 - 0.1 * l,
  clerk: (l) => 9 - 0.7 * l,
  door: (l) => 7 - 0.6 * l,
  ring: (l) => 0.2 * l,
  hdur: (l) => 15 + l,
  hcd: (l) => 180 - 5 * l,
};
export const BOY_COLLECTS = 7;
export const DOOR_REFUSES = 4;

/** Upgrades. tab: shop tab, base*grow^level: cost, coin: paid in coins, stage: first stage it is offered. */
export const U = {
  shelf: {
    tab: 'home',
    n: 'قفسه‌ی بزرگ‌تر',
    max: 60,
    base: 25,
    grow: 1.17,
    d: (l) => `جای هر نوع: ${fa(EFFECT.shelf(l))} بطری`,
    next: (l) => fa(EFFECT.shelf(l)),
  },
  lamp: {
    tab: 'home',
    n: 'چراغ و گلدان سردر',
    max: 20,
    base: 45,
    grow: 1.45,
    d: (l) => `حوصله‌ی مشتری ${pct(EFFECT.lamp(l))} بیشتر`,
    next: (l) => pct(EFFECT.lamp(l)),
  },
  vine: {
    tab: 'home',
    n: 'تاک انگور حیاط',
    max: 20,
    base: 50,
    grow: 1.45,
    d: (l) => `مواد اولیه ${pct(EFFECT.vine(l))} ارزان‌تر`,
    next: (l) => pct(EFFECT.vine(l)),
  },
  neon: {
    tab: 'home',
    n: 'آوازه‌ی دایی',
    max: 25,
    base: 120,
    grow: 1.5,
    stage: 4,
    d: (l) => `همه‌چیز ${pct(EFFECT.neon(l), 1)} گران‌تر می‌فروشد`,
    next: (l) => pct(EFFECT.neon(l), 1),
  },
  bike: {
    tab: 'crew',
    n: 'پیک دایی',
    max: 20,
    base: 60,
    grow: 1.45,
    d: (l) => `${l >= 5 ? 'موتور' : 'دوچرخه'}، رفت‌وبرگشت ${sec(EFFECT.trip(l), 1)}`,
    next: (l) => (l === 5 ? 'موتور، ' : '') + sec(EFFECT.trip(l), 1),
  },
  boy: {
    tab: 'crew',
    n: 'نارِک، شاگرد زیرزمین',
    max: 10,
    base: 450,
    grow: 2,
    d: (l) => (l ? `${fa(EFFECT.boyPots(l))} دیگ را خودش بار می‌گذارد${l >= BOY_COLLECTS ? ' و بطری هم پر می‌کند' : ''}` : 'هنوز شاگرد نداری'),
    next: (l) => (l === BOY_COLLECTS ? 'پر کردن بطری' : l > K.length ? 'تندتر' : `${fa(EFFECT.boyPots(l))} دیگ`),
  },
  clerk: {
    tab: 'crew',
    n: 'آنی، پشت پیشخوان',
    max: 10,
    base: 2500,
    grow: 1.8,
    stage: 8,
    d: (l) => (l ? `هر ${sec(EFFECT.clerk(l), 1)} یک سفارش ارمنی را تحویل می‌دهد` : 'سفارش‌های آماده را خودش تحویل می‌دهد'),
    next: (l) => sec(EFFECT.clerk(l), 1),
  },
  door: {
    tab: 'crew',
    n: 'سورن، دمِ در',
    max: 10,
    base: 1800,
    grow: 1.8,
    stage: 8,
    d: (l) =>
      l ? `هر ${sec(EFFECT.door(l), 1)} اسم یک نفر را می‌پرسد${l >= DOOR_REFUSES ? ' و مسلمان را با چای رد می‌کند' : ''}` : 'اسم ناشناس‌ها را خودش می‌پرسد',
    next: (l) => (l === DOOR_REFUSES ? 'رد کردن با چای' : sec(EFFECT.door(l), 1)),
  },
  ring: {
    tab: 'coin',
    n: 'دست طلایی دایی',
    max: 20,
    base: 3,
    add: 2,
    coin: 1,
    d: (l) => `حلقه‌ی طلایی ${sec(EFFECT.ring(l), 1)} بیشتر می‌ماند`,
    next: (l) => sec(EFFECT.ring(l), 1),
  },
  hdur: { tab: 'coin', n: 'هنریک بیشتر بماند', max: 20, base: 3, add: 2, coin: 1, d: (l) => `${sec(EFFECT.hdur(l))} کمک`, next: (l) => sec(EFFECT.hdur(l)) },
  hcd: {
    tab: 'coin',
    n: 'هنریک زودتر برگردد',
    max: 20,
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
 * coin: base prize, fine: fine for a wrong sale, strikes: warnings before the cellar is sealed.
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
    strikes: 2,
  },
};
/** Sales target of each stage in normal mode; later stages grow by TARGET_GROWTH. */
export const TARGETS = [
  500, 1300, 2600, 4800, 6500, 9000, 10500, 13000, 15500, 18000, 22000, 27000, 33000, 40000, 47000, 55000, 64000, 74000, 85000, 97000, 110000, 124000, 139000,
  155000,
];
export const TARGET_GROWTH = 1.05;

export const FEST = [
  { n: 'وارداوار، جشن آب‌پاشی', a: 'Վարդավառ', d: 'کوچه شلوغ است و مشتری‌ها تندتر می‌آیند.', rush: 1.4 },
  { n: 'خاغوغ‌اورهنک، جشن تبرک انگور', a: 'Խաղողօրհնէք', d: 'شراب‌ها یک‌ونیم برابر می‌فروشند.', wine: 1.5 },
  { n: 'کریسمس ارمنی، شش ژانویه', a: 'Սուրբ Ծնունդ', d: 'همه‌چیز سی درصد گران‌تر می‌فروشد.', all: 1.3 },
  { n: 'عروسی در مجیدیه', a: 'Հարսանիք', d: 'سفارش‌ها بزرگ‌ترند.', more: 1 },
];
export const WINES = ['red', 'white', 'pom'];

const potsAt = (s, lv) => K.filter((k) => s.pots[k].on && s.pots[k].lv >= lv).length;
/** Goals in order: text, progress, amount, coin prize. Append only: saves keep an index. */
export const GOALS = [
  ['زیر یکی از دیگ‌ها را روشن کن', (s) => s.st.load, 1, 2],
  ['سه مشتری را راه بینداز', (s) => s.st.serve, 3, 3],
  ['سه بار در حلقه‌ی طلایی بطری پر کن', (s) => s.st.gold, 3, 3],
  ['یک دیگ را به درجه‌ی ۳ برسان', (s) => Math.max(...K.map((k) => s.pots[k].lv)), 3, 3],
  ['هنریک را صدا کن', (s) => s.st.hen, 1, 3],
  ['یک سفارش تلفنی بفرست', (s) => s.st.deliv, 1, 4],
  ['قرابه‌ی شراب سفید را بخر', (s) => +s.pots.white.on, 1, 4],
  ['در حیاط تاک انگور بکار', (s) => s.up.vine, 1, 4],
  ['ده سفارش تلفنی برسان', (s) => s.st.deliv, 10, 8],
  ['بشکه‌ی کنیاک را بخر', (s) => +s.pots.konyak.on, 1, 8],
  ['بیست بطری کنیاک بفروش', (s) => s.st.konyak, 20, 10],
  ['چهار دستگاه را به درجه‌ی ۱۰ برسان', (s) => potsAt(s, 10), 4, 12],
  ['به شهرت ۱۰ برس', (s) => levelOf(s.rep), 10, 15],
  ['در مجموع صد میلیون بفروش', (s) => Math.floor(s.st.earn / 1000), 100, 15],
  ['به مرحله‌ی ۸ برس و خیابان را ببین', (s) => s.day, 8, 10],
  ['آنی یا سورن را استخدام کن', (s) => +(s.up.clerk + s.up.door > 0), 1, 8],
  ['خم شراب انار را بخر', (s) => +s.pots.pom.on, 1, 12],
  ['به مرحله‌ی ۱۳ برس و میدان را ببین', (s) => s.day, 13, 12],
  ['دیگ دوقلوی عرق توت را بخر', (s) => +s.pots.tut.on, 1, 15],
  ['هر شش دستگاه را به درجه‌ی ۲۰ برسان', (s) => potsAt(s, 20), 6, 20],
  ['به مرحله‌ی ۲۰ برس', (s) => s.day, 20, 20],
  ['در مجموع دو میلیارد بفروش', (s) => Math.floor(s.st.earn / 1000), 2000, 25],
  ['به مرحله‌ی ۳۰ برس', (s) => s.day, 30, 40],
  ['هر شش دستگاه را به درجه‌ی ۴۰ برسان', (s) => potsAt(s, 40), 6, 60],
];
/** Reputation level from sold bottles. */
export function levelOf(rep) {
  let l = 1;
  while (rep >= 8 * l * (l + 1)) l++;
  return l;
}

export const RANK = ['دایی کوچه', 'دایی محله', 'دایی مجیدیه', 'دایی زرکش', 'دایی نارمک', 'دایی شرق تهران', 'دایی تهران'];
export const WHERE = [
  ['خانم آنوش', 'مجیدیه‌ی شمالی'],
  ['موسیو آرمن', 'مجیدیه‌ی جنوبی'],
  ['وارتان', 'زرکش'],
  ['خانواده‌ی گارنیک', 'نارمک'],
  ['ژوزف', 'حشمتیه'],
  ['بچه‌های باشگاه', 'باشگاه آرارات، ونک'],
];

/* ---- people ---- */
export const FOLK = [
  { n: 'موسیو آرمن', coat: '#0a8f96', pants: '#274b6d', hair: '#d9d4cc', hat: '#0a5b66', st: '#d9d4cc' },
  { n: 'خانم آنوش', f: 1, coat: '#e3335e', pants: '#7d0a2c', hair: '#5a2a18', bag: '#ffb21a' },
  { n: 'وارتان', coat: '#f39a12', pants: '#3a4f8a', hair: '#2b1a18', beard: 1 },
  { n: 'ماریام', f: 1, coat: '#7650b8', pants: '#4d3285', hair: '#c0561c', bag: '#fff2d2' },
  { n: 'استاد گارنیک', coat: '#5a8f3a', pants: '#6b4a2f', hair: '#eee7da', st: '#eee7da', gl: 1 },
  { n: 'خانم سیرانوش', f: 1, coat: '#1c74c9', pants: '#0f4a88', hair: '#e9e2d8', scarf: '#ff8fa8', gl: 1 },
  { n: 'ادیک', coat: '#d8412f', pants: '#2a4d5e', hair: '#1f1512', cap: '#ffe08a', st: '#1f1512' },
  { n: 'هاسمیک', f: 1, coat: '#17a07a', pants: '#0b5c48', hair: '#2b1a18', bag: '#e0213f' },
  { n: 'روبیک', coat: '#3f63c9', pants: '#23315e', hair: '#7a4a24', beard: 1, cap: '#e0213f' },
  { n: 'شاکه', f: 1, coat: '#f0752b', pants: '#8a3a10', hair: '#1f1512', scarf: '#ffd15c' },
  { n: 'هایک', coat: '#a83a6a', pants: '#3c2b52', hair: '#c98a3a', gl: 1 },
  { n: 'مانوک', coat: '#7c8f2a', pants: '#3f4a1c', hair: '#d9d4cc', hat: '#0a5b66', st: '#d9d4cc', gl: 1 },
  { n: 'لوسینه', f: 1, coat: '#d94fa0', pants: '#6b1f52', hair: '#e2a43a', bag: '#35c2cb' },
];
/** Muslim neighbours: Keri may not sell to them. They share the looks above, so only the name tells. */
export const GUESTS = ['رضا', 'سعید', 'حمید', 'مجتبی', 'بهزاد', 'احمد'];
export const GUESTS_F = ['مریم', 'زهرا', 'سمیه', 'لیلا'];
export const GUEST_STAGE = 2;

export const KERI = { coat: '#fffaf0', vest: '#b3123f', pants: '#5a3a2a', hair: '#efe9df', hat: '#6b4427', st: '#efe9df', belly: 1, big: 1 };
export const HENRIK = { coat: '#23232b', jacket: 1, shirt: '#ffffff', pants: '#2f4f86', hair: '#17110f', st: '#17110f', sh: 1, big: 1, chain: 1 };
export const NAREK = { coat: '#ffb21a', pants: '#007f86', hair: '#5a2a18' };
export const ANI = { f: 1, coat: '#007f86', pants: '#04585f', hair: '#2b1a18' };
export const SUREN = { coat: '#1554c0', pants: '#23315e', hair: '#1f1512', beard: 1 };
