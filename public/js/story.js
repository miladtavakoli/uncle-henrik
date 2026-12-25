/* What keeps the game going without an end: chapters with their own trouble and mission, goals, and treats to prepare for the next night. */
import { K, levelOf } from './config.js';
import { fa } from './util.js';

export const CHAPTER_LENGTH = 5;
/**
 * A chapter lasts five stages. mod multiplies: gas use, wear of the machines, raw material price, time in the press,
 * leaking jugs, patience and arrival speed. mission: [counted statistic, amount, text].
 */
const CHAPTERS = [
  { n: 'باز شدن درِ خانه', d: 'دایی تازه در را باز کرده و محله دارد خبردار می‌شود.', mod: {}, mission: ['serve', 45, 'سفارش تحویل بده'] },
  { n: 'زمستان سرد', d: 'فشار گاز افتاده و کپسول‌ها زودتر خالی می‌شوند.', mod: { gas: 1.35 }, mission: ['gold', 30, 'بار در حلقه‌ی طلایی پر کن'] },
  { n: 'دیگ‌های پیر', d: 'دستگاه‌ها خسته‌اند، زودتر سوراخ می‌شوند و از کار می‌افتند.', mod: { wear: 1.5 }, mission: ['fix', 12, 'خرابی را درست کن'] },
  {
    n: 'خشک‌سالی تاکستان',
    d: 'انگور کم و گران است و آماده کردنش بیشتر طول می‌کشد.',
    mod: { raw: 1.35, press: 1.3 },
    mission: ['press', 60, 'سبد میوه آماده کن'],
  },
  { n: 'رقیب سرِ کوچه', d: 'یکی دیگر هم می‌فروشد؛ مشتری‌ها زودتر حوصله‌شان سر می‌رود.', mod: { pat: 0.86 }, mission: ['serve', 170, 'سفارش تحویل بده'] },
  { n: 'فصل عروسی‌ها', d: 'هر شب یک جا عروسی است و کوچه شلوغ‌تر از همیشه.', mod: { rush: 1.25 }, mission: ['deliv', 14, 'سفارش تلفنی برسان'] },
  { n: 'گاز قطع و وصل', d: 'گاز محله قطع است و همه دنبال کپسول‌اند.', mod: { gas: 1.7 }, mission: ['konyak', 110, 'بطری کنیاک بفروش'] },
  {
    n: 'زیرزمین نمناک',
    d: 'نم زیرزمین دبه‌ها را سوراخ می‌کند و دیگ‌ها را می‌پوساند.',
    mod: { leak: 1.8, wear: 1.25 },
    mission: ['fix', 40, 'خرابی را درست کن'],
  },
];
export const chapterOf = (day) => Math.ceil(day / CHAPTER_LENGTH);
/** Chapters repeat for ever. Every round adds the trouble of one more chapter and a bigger mission. */
let last;
export function chapter(no) {
  if (last?.no !== no) last = makeChapter(no);
  return last;
}
function makeChapter(no) {
  const at = (i) => CHAPTERS[i % CHAPTERS.length];
  const round = Math.floor((no - 1) / CHAPTERS.length);
  const main = at(no - 1);
  const extra = [...Array(Math.min(3, round)).keys()].map((i) => at(no - 1 + (i + 1) * 3));
  const mod = {};
  for (const { mod: m } of [main, ...extra]) for (const k in m) mod[k] = (mod[k] || 1) * m[k];
  const [stat, amount, text] = main.mission;
  return {
    no,
    n: main.n + (round ? `، دورِ ${fa(round + 1)}` : ''),
    d: [main.d, ...extra.map((e) => e.d)].join(' '),
    mod,
    stat,
    amount: Math.round((amount * (1 + round * 0.35)) / 5) * 5 || amount,
    text,
    prize: 10 + 5 * Math.min(10, no),
  };
}

/** Things to get ready for the next night, one of three offers after each stage. part: price as a part of the target. */
export const PERKS = {
  feast: { n: 'گوشت کباب برای محله', d: 'شب بعد ۲۰ ثانیه بلندتر است', part: 0.05 },
  pastry: { n: 'جعبه‌ی شیرینی دمِ در', d: 'همه شب بعد ۲۵٪ صبورترند', part: 0.04 },
  gas: { n: 'کپسول یدک', d: 'شب بعد گاز تمام نمی‌شود', part: 0.03, needs: 'gas' },
  service: { n: 'سرویس کامل دیگ‌ها', d: 'همه‌ی دستگاه‌ها نو می‌شوند و کندتر فرسوده می‌شوند', part: 0.04, needs: 'fault' },
  grapes: { n: 'بار انگور از شهریار', d: 'مواد اولیه‌ی شب بعد نصف قیمت و انبار پر', part: 0.03, needs: 'press' },
  music: { n: 'نوازنده‌ی دودوک', d: 'شب بعد همه‌چیز ۱۲٪ گران‌تر می‌فروشد', part: 0.06 },
  word: { n: 'خبر به محله‌ی بالا', d: 'شب بعد مشتری‌ها تندتر می‌آیند', part: 0.03 },
};
export const PERK_STAGE = 5;

/** Parts of the work that join later, with the text that introduces them. */
export const FEATURES = {
  press: [3, 'از امروز میوه را باید قبل از بار گذاشتن آماده کنی. روی «انگور» بزن تا شسته و له شود؛ هر بار گذاشتن یک سبد می‌برد.'],
  sweet: [4, 'مشتری‌ها کم‌حوصله شده‌اند؟ روی «شیرینی» بزن تا گاتا تعارفشان کنی و وقت بگیری.'],
  gas: [6, 'عرق و کنیاک با کپسول گاز کار می‌کنند. وقتی گاز کم شد، روی «گاز» بزن تا کپسول تازه بیاید.'],
  fault: [7, 'دستگاه‌ها فرسوده می‌شوند. اگر دیگ سوراخ شد زود رویش بزن تا کمتر بریزد؛ اگر خراب شد، بزن تا تعمیر شود. در کسب‌وکار هم می‌توانی سرویسش کنی.'],
  meat: [9, 'روی «کباب» بزن تا خوروواتس راه بیفتد: محله می‌ماند و شب بلندتر می‌شود. هر بار در یک شب گران‌تر است.'],
  jug: [11, 'دبه‌های قفسه هم گاهی سوراخ می‌شوند. دبه‌ی قرمز را بزن تا قبل از خالی شدن بسته شود.'],
};

const potsAt = (s, lv) => K.filter((k) => s.pots[k].on && s.pots[k].lv >= lv).length;
/** First goals in order: text, progress, amount, coin prize. Append only: saves keep an index. */
const GOALS = [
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
/** Afterwards these repeat for ever, counted from the moment the goal starts, with growing amounts. */
const ENDLESS = [
  ['serve', 60, 'سفارش دیگر تحویل بده'],
  ['gold', 20, 'بار دیگر در حلقه‌ی طلایی پر کن'],
  ['deliv', 8, 'سفارش تلفنی دیگر برسان'],
  ['press', 40, 'سبد میوه‌ی دیگر آماده کن'],
  ['konyak', 60, 'بطری کنیاک دیگر بفروش'],
  ['fix', 12, 'خرابی دیگر را درست کن'],
];
/** The goal the player works on now: { text, have, amount, prize }. */
export function goalOf(s) {
  const fixed = GOALS[s.goal];
  if (fixed) return { text: fixed[0], have: fixed[1](s), amount: fixed[2], prize: fixed[3] };
  const i = s.goal - GOALS.length;
  const round = Math.floor(i / ENDLESS.length);
  const [stat, base, text] = ENDLESS[i % ENDLESS.length];
  const amount = Math.round(base * (1 + 0.25 * round));
  return {
    get text() {
      return `${fa(amount)} ${text}`;
    },
    have: s.st[stat] - (s.gb[stat] || 0),
    amount,
    prize: 10 + 2 * Math.min(20, round),
  };
}
