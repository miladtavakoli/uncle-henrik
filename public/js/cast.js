/* Everybody in the story. Looks and names are separate: any look can carry any name, so only the name tells who somebody is. */
import { pick, rand } from './util.js';

/**
 * Looks. f: woman, h: height (1 is average), title: elderly, addressed with a title.
 * do: hairstyle, beard: true | 'goatee' | 'long', st: moustache colour, gl: glasses, hat: [kind, colour],
 * top: pattern of the clothes with its colour in c2, plus belongings: bag, pack, cane, paper, phones, bow, tie, beads, flower, scarf, shawl.
 */
export const LOOKS = [
  { title: 1, coat: '#0a8f96', pants: '#274b6d', hair: '#d9d4cc', hat: ['brim', '#0a5b66'], st: '#d9d4cc' },
  { f: 1, title: 1, coat: '#e3335e', pants: '#7d0a2c', hair: '#5a2a18', bag: '#ffb21a' },
  { coat: '#f39a12', pants: '#3a4f8a', hair: '#2b1a18', beard: 1 },
  { f: 1, coat: '#7650b8', pants: '#4d3285', hair: '#c0561c', bag: '#fff2d2' },
  { title: 1, coat: '#5a8f3a', pants: '#6b4a2f', hair: '#eee7da', st: '#eee7da', gl: 1 },
  { f: 1, title: 1, coat: '#1c74c9', pants: '#0f4a88', hair: '#e9e2d8', scarf: '#ff8fa8', gl: 1 },
  { coat: '#d8412f', pants: '#2a4d5e', hair: '#1f1512', hat: ['cap', '#ffe08a'], st: '#1f1512' },
  { f: 1, coat: '#17a07a', pants: '#0b5c48', hair: '#2b1a18', bag: '#e0213f' },
  { coat: '#3f63c9', pants: '#23315e', hair: '#7a4a24', beard: 1, hat: ['cap', '#e0213f'] },
  { f: 1, coat: '#f0752b', pants: '#8a3a10', hair: '#1f1512', scarf: '#ffd15c' },
  { coat: '#a83a6a', pants: '#3c2b52', hair: '#c98a3a', gl: 1 },
  { title: 1, coat: '#7c8f2a', pants: '#3f4a1c', hair: '#d9d4cc', hat: ['brim', '#5b4a2a'], st: '#d9d4cc', gl: 1 },
  { f: 1, coat: '#d94fa0', pants: '#6b1f52', hair: '#e2a43a', bag: '#35c2cb' },

  { h: 1.08, coat: '#ffffff', top: 'stripes', c2: '#1f4fd0', pants: '#23315e', hair: '#2b1a18', do: 'curly', phones: '#e0213f' },
  {
    title: 1,
    h: 0.93,
    big: 1,
    belly: 1,
    coat: '#c98a4a',
    top: 'suit',
    c2: '#fff6e3',
    tie: '#b3123f',
    pants: '#6b4427',
    hair: '#8f8780',
    do: 'bald',
    st: '#8f8780',
  },
  { coat: '#2f8f45', top: 'check', c2: '#ffd15c', pants: '#274b6d', hair: '#b5481c', do: 'curly', beard: 1, skin: '#fbd3b0' },
  { h: 1.05, coat: '#35354a', top: 'suit', c2: '#ffffff', bow: '#e0213f', pants: '#23232f', hair: '#1f1512', do: 'side', st: '#1f1512' },
  { big: 1, coat: '#ffffff', top: 'apron', c2: '#e0213f', pants: '#4a5568', hair: '#2b1a18', hat: ['chef', '#ffffff'], st: '#2b1a18' },
  { coat: '#ffb21a', top: 'overall', c2: '#2f6fb8', pants: '#2f6fb8', hair: '#7a4a24', hat: ['cap', '#2f6fb8'], beard: 'goatee' },
  { h: 1.04, coat: '#7650b8', top: 'vneck', c2: '#ffd15c', pants: '#3b3b55', hair: '#5a2a18', do: 'long', beard: 'goatee', pack: '#ff7a1c' },
  { title: 1, h: 0.95, coat: '#8a5a3a', top: 'vneck', c2: '#fff0d6', pants: '#4a3a30', hair: '#f3ede2', do: 'bald', beard: 'long', gl: 1, cane: 1 },
  { coat: '#e0213f', top: 'number', c2: '#ffffff', pants: '#1f2f5e', hair: '#1f1512', do: 'spiky', skin: '#e2a477' },
  { coat: '#3aa6d8', top: 'dots', c2: '#ffffff', pants: '#f0e2c0', hair: '#c98a3a', do: 'side', hat: ['straw', '#ffd98a'] },
  { h: 1.06, coat: '#4a4f5c', top: 'zip', c2: '#ffc531', pants: '#2b2f3a', hair: '#1f1512', hat: ['beanie', '#ff7a1c'], beard: 1, skin: '#dd9c6e' },
  { h: 0.96, big: 1, coat: '#0a8f96', top: 'check', c2: '#ffffff', pants: '#5a3a2a', hair: '#5a2a18', do: 'bald', beard: 1 },
  { title: 1, coat: '#6b7a8f', top: 'suit', c2: '#d9f4ff', tie: '#ffb21a', pants: '#4a5568', hair: '#c9c3b8', do: 'side', gl: 1, paper: 1 },
  { coat: '#fff0d6', top: 'stripes', c2: '#c92350', pants: '#5b3b8a', hair: '#2b1a18', hat: ['beret', '#b3123f'], beard: 'goatee' },
  { h: 1.07, coat: '#57a83a', top: 'zip', c2: '#ffffff', pants: '#2b3a4a', hair: '#e2a43a', do: 'spiky', phones: '#23232b', pack: '#e0213f', skin: '#fbd3b0' },

  { f: 1, h: 0.95, coat: '#ffc531', top: 'dots', c2: '#e0213f', pants: '#b3123f', hair: '#2b1a18', do: 'bun', flower: '#e0213f' },
  { f: 1, h: 1.05, coat: '#0a8f96', top: 'stripes', c2: '#fff6e3', pants: '#04585f', hair: '#7a4a24', do: 'pony', gl: 1, pack: '#ffb21a' },
  { f: 1, coat: '#e0482f', top: 'collar', c2: '#ffffff', pants: '#7d1a10', hair: '#1f1512', do: 'curly', beads: '#ffc531', skin: '#dd9c6e' },
  { f: 1, title: 1, h: 0.92, coat: '#8d6bb0', top: 'shawl', c2: '#ffd9e6', pants: '#4d3285', hair: '#f0eae0', do: 'bun', gl: 1, cane: 1 },
  { f: 1, h: 1.03, coat: '#2f6fb8', top: 'belt', c2: '#ffc531', pants: '#173f73', hair: '#c0561c', do: 'braids', skin: '#fbd3b0' },
  { f: 1, coat: '#ff8fa8', top: 'apron', c2: '#ffffff', pants: '#b3123f', hair: '#5a2a18', do: 'short' },
  { f: 1, h: 1.06, coat: '#2b2b38', top: 'belt', c2: '#e0213f', pants: '#1b1b26', hair: '#1f1512', do: 'short', beads: '#ffffff', bag: '#e0213f' },
  { f: 1, coat: '#57a83a', top: 'dots', c2: '#fff6e3', pants: '#2b6b24', hair: '#e2a43a', do: 'curly', hat: ['straw', '#ffe08a'] },
  { f: 1, title: 1, h: 0.96, coat: '#c0561c', top: 'shawl', c2: '#0a8f96', pants: '#6b2a10', hair: '#a59c92', do: 'short', beads: '#ff4f7a' },
  { f: 1, coat: '#ffffff', top: 'stripes', c2: '#e0213f', pants: '#23315e', hair: '#2b1a18', do: 'pony', hat: ['beret', '#e0213f'] },
  { f: 1, h: 0.97, coat: '#35c2cb', top: 'collar', c2: '#fff6e3', pants: '#0b5b66', hair: '#7a2a4a', do: 'bun', phones: '#ffb21a' },
  { f: 1, h: 1.04, coat: '#b3123f', top: 'belt', c2: '#ffd15c', pants: '#5a0a24', hair: '#5a2a18', do: 'long', flower: '#ffd15c', skin: '#e2a477' },
];

const list = (text) => text.split(' ');
export const ARMENIAN = {
  m: list(
    'آرمن وارتان گارنیک ادیک روبیک هایک مانوک آرا آندرانیک آرشاویر آودیس پطروس تیگران سرژیک گئورگ گاگیک هراچ هراند هوانس کاراپت لئون مگردیچ میناس نوبار نورایر رافیک روبن ساهاک ساموئل سارکیس سدراک شاورش واهان واهیک وازگن واروژ واچه ویگن یرواند زاون ژوزف ژیرایر',
  ),
  f: list(
    'آنوش ماریام سیرانوش هاسمیک شاکه لوسینه آرپی آرپینه آلنوش آلوارد آستغیک گایانه هرمینه کاترین کارینه لیلیت لوسی مارگاریت مارو مانوشاک نوارد نونه روبینا سیلوا سونا ساتنیک شوغیک شوشان تامار تالین وارتوش وارتوهی زابل زاروهی ژانت ملینه هیلدا',
  ),
};
/** Keri may not sell to these neighbours. */
export const MUSLIM = {
  m: list('رضا سعید حمید مجتبی احمد محمد علی حسین حسن مهدی مصطفی مرتضی عباس ابوالفضل جواد کاظم صادق محسن هادی قاسم اکبر اصغر'),
  f: list('مریم زهرا سمیه فاطمه زینب معصومه رقیه خدیجه صدیقه طاهره مرضیه کبری اعظم محدثه حدیثه سکینه عاطفه'),
};
const without = (all, used) => all.filter((x) => !used.includes(x));

/** Somebody new for the street: a look and a first name that nobody there has now. */
export function newPerson(guest, street) {
  const who = pick(
    without(
      LOOKS,
      street.map((c) => c.who),
    ),
  );
  const names = (guest ? MUSLIM : ARMENIAN)[who.f ? 'f' : 'm'];
  const first = pick(
    without(
      names,
      street.map((c) => c.first),
    ),
  );
  const title = who.f ? 'خانم' : guest ? 'آقا' : 'موسیو';
  return { who, first, name: who.title ? `${title} ${first}` : first };
}

const PLACES = ['مجیدیه‌ی شمالی', 'مجیدیه‌ی جنوبی', 'زرکش', 'نارمک', 'حشمتیه', 'وحیدیه', 'بهار', 'خیابان ویلا', 'سهروردی', 'رسالت', 'سیدخندان', 'نظام‌آباد'];
const GROUPS = [
  ['بچه‌های باشگاه', 'باشگاه آرارات، ونک'],
  ['گروه تئاتر', 'خیابان ویلا'],
  ['تیم بسکتبال', 'باشگاه آرارات، ونک'],
  ['گروه کر', 'مجیدیه‌ی جنوبی'],
];
/** Who is on the phone: [name, place]. */
export function newCaller() {
  if (rand() < 0.15) return pick(GROUPS);
  const kind = rand();
  const name = kind < 0.4 ? `موسیو ${pick(ARMENIAN.m)}` : kind < 0.8 ? `خانم ${pick(ARMENIAN.f)}` : `خانواده‌ی ${pick(ARMENIAN.m)}`;
  return [name, pick(PLACES)];
}

/* ---- Keri and his helpers ---- */
export const KERI = { coat: '#fffaf0', vest: '#b3123f', pants: '#5a3a2a', hair: '#efe9df', hat: ['flat', '#6b4427'], st: '#efe9df', belly: 1, big: 1 };
export const HENRIK = { coat: '#23232b', jacket: 1, shirt: '#ffffff', pants: '#2f4f86', hair: '#17110f', st: '#17110f', sh: 1, big: 1, chain: 1 };
export const NAREK = { coat: '#ffb21a', pants: '#007f86', hair: '#5a2a18' };
export const ANI = { f: 1, coat: '#007f86', pants: '#04585f', hair: '#2b1a18' };
export const SUREN = { coat: '#1554c0', pants: '#23315e', hair: '#1f1512', beard: 1 };
