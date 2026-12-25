/* The rules: machines, customers, phone orders, helpers and the clock. */
import { play } from './audio.js';
import { BOY_COLLECTS, DAY, DOOR_REFUSES, EFFECT, K, P } from './config.js';
import { newCaller, newPerson } from './cast.js';
import { burst, confetti, floatText, fly, moveParticles, toast } from './effects.js';
import { bottle, coin, note } from './icons.js';
import { L } from './layout.js';
import { mountOrder, nameOrder, shakeOrder, unmountOrder } from './orders.js';
import { FEATURES, PERKS, PERK_STAGE, chapterOf, goalOf } from './story.js';
import { canRun, fixPot, henrikHelps, tickWorks } from './works.js';
import {
  G,
  M,
  S,
  addCoins,
  boughtPerk,
  cap,
  chapterNow,
  dayStats,
  earn,
  fest,
  followPlayer,
  goldTime,
  guestsCome,
  has,
  heat,
  henrikRest,
  henrikStay,
  inStock,
  level,
  lockReason,
  loseRep,
  missionDone,
  modOf,
  patience,
  perkCost,
  potBatch,
  potTime,
  pressCap,
  rawCost,
  startChapter,
  target,
  tier,
  working,
  worth,
} from './state.js';
import { $, fa, mon, pick, rand } from './util.js';

/** Set by the interface: called with the result when a stage is over. */
export const hooks = { stageEnd: () => {} };
const timers = { boy: 0, clerk: 0, door: 0, henrik: 0, ring: 0 };
const potEl = (k) => $('pot_' + k);
const shelfEl = (k) => $('sh_' + k);

function takeMoney(v) {
  if (!earn(v)) return;
  toast('به هدف این مرحله رسیدی!', 2600);
  play('gold');
}

/* ---- machines ---- */
const noFruit = () => has('press') && S.press.n < 1;
function load(k, free) {
  const p = S.pots[k];
  if (!p.on || p.s || p.f === 'broken' || (!free && noFruit())) return false;
  if (!free) {
    let c = rawCost(k);
    if (S.money < c) {
      if (k !== 'oghi') return false;
      c = Math.floor(S.money);
      toast('بقال محله کشمش را نسیه داد');
    }
    S.money -= c;
    S.ds.raw += c;
    if (has('press')) S.press.n--;
  }
  Object.assign(p, { s: 1, p: 0, lk: 0 });
  S.st.load++;
  return true;
}
/** Fills bottles; returns 'gold', 'ok' or null when there is no room. */
function collect(k, auto) {
  const p = S.pots[k];
  const room = cap() - S.stock[k];
  if (p.s !== 2 || room <= 0) return null;
  const golden = p.r < goldTime();
  let n = potBatch(k) + (golden ? 1 : 0);
  if (p.r > M().spoil) n = Math.max(1, Math.floor(n / 2));
  if (p.lk) n = Math.max(1, Math.round(n * (1 - p.lk))); // what ran out of the hole
  n = Math.min(n, room);
  S.stock[k] += n;
  Object.assign(p, { s: 0, p: 0 });
  if (golden && !auto && ++S.st.gold % 5 === 0) {
    addCoins(1);
    toast('پنج بارِ طلایی: یک سکه جایزه');
  }
  fly(bottle(k, 40), potEl(k).firstChild, shelfEl(k), n);
  burst(k, golden ? '#ffc531' : P[k].c);
  return golden ? 'gold' : 'ok';
}
export function buyMachine(k) {
  const q = P[k];
  const lock = lockReason(k);
  if (lock || S.money < q.open) {
    toast(
      lock?.stage
        ? `${q.pot} از مرحله‌ی ${fa(lock.stage)} می‌آید`
        : lock
          ? `برای ${q.pot} باید به شهرت ${fa(lock.rep)} برسی`
          : `${q.pot} ${mon(q.open)} تومان می‌خواهد`,
    );
    play('no');
    return false;
  }
  S.money -= q.open;
  S.pots[k].on = true;
  play('hen');
  toast(`${q.pot} رسید: ${q.n}`);
  return true;
}
export function tapPot(k) {
  if (!G.run) return;
  const p = S.pots[k];
  if (!p.on) return void buyMachine(k);
  if (p.fix) return toast(`${P[k].pot} تا ${fa(Math.ceil(p.fix))} ثانیه‌ی دیگر درست می‌شود`, 1200);
  if (p.f) return fixPot(k);
  if (p.s === 0) {
    if (load(k)) return play('fire');
    toast(noFruit() ? 'میوه‌ی آماده نداری. روی «انگور» بزن' : `پول ${P[k].raw} نداری`);
    return play('no');
  }
  if (p.s === 1) return toast(`${P[k].n} هنوز آماده نیست`, 1100);
  const result = collect(k);
  if (!result) {
    toast('قفسه جا ندارد');
    return play('no');
  }
  play(result === 'gold' ? 'gold' : 'clink');
  if (result === 'gold' && S.st.gold % 5) toast('سرِ وقت! یک بطری اضافه', 1300);
}

/* ---- customers ---- */
function newCustomer() {
  const free = [...Array(L.slots).keys()].filter((i) => !G.cust.some((c) => c.slot === i && c.s < 2));
  if (!free.length) return;
  const lv = level();
  const f = fest() || {};
  const shelf = working();
  const items = [];
  const kinds = shelf.length > 1 && rand() < Math.min(0.7, 0.25 + lv * 0.05) ? 2 : 1;
  const grown = Math.min(8, Math.floor(S.day / M().more));
  for (let i = 0; i < kinds; i++) {
    const k = shelf.splice((rand() * shelf.length) | 0, 1)[0];
    items.push([k, Math.min(cap(), 1 + ((rand() * Math.min(1.5 + lv * 0.45, 5)) | 0) + (f.more || 0) + grown)]);
  }
  const hurry = S.day >= M().hurry && rand() < 0.12 + 0.18 * heat();
  const wait = (34 + kinds * 8) * patience() * (hurry ? 0.55 : 1);
  const guest = guestsCome() && rand() < 0.16 + 0.14 * heat();
  G.cust.push({
    id: ++G.uid,
    ...newPerson(guest, G.cust),
    items,
    hurry,
    guest,
    wait,
    known: S.day < M().ask || rand() < 0.45,
    waitMax: wait,
    slot: pick(free),
    x: -60,
    s: 0, // 0 walking in, 1 waiting, 2 leaving
    ph: rand() * 9,
  });
}
function arrive(c) {
  c.s = 1;
  mountOrder(c, serve, refuse);
  if (c.guest && !S.st.met) {
    S.st.met = 1;
    toast('از امروز همسایه‌ی مسلمان هم می‌آید. اسم را نگاه کن؛ به او نفروش، «رد کن» را بزن', 6000);
  }
}
function leave(c, happy) {
  c.s = 2;
  c.happy = happy;
  unmountOrder(c);
}
export function ask(c, quiet) {
  c.known = true;
  nameOrder(c);
  if (quiet) return;
  toast(c.guest ? `«سلام دایی، ${c.name} هستم.»` : `«بارِو دایی! ${c.name} هستم.»`, 1700);
  play('clink');
}
/** by: 'keri' or a helper. Helpers know everybody and never sell to a Muslim neighbour. */
export function serve(c, by = 'keri') {
  if (!c || c.s !== 1) return;
  const keri = by === 'keri';
  if (!c.known) {
    if (keri) return ask(c);
    c.known = true;
  }
  if (c.guest && !keri) return refuse(c, by);
  if (!inStock(c.items)) {
    if (!keri) return;
    const missing = c.items.filter(([k, q]) => S.stock[k] < q).map(([k, q]) => `${fa(q - S.stock[k])} بطری ${P[k].n}`);
    toast('کم داری: ' + missing.join(' و '));
    play('no');
    return shakeOrder(c);
  }
  if (c.guest) return caught(c);

  const early = c.wait / c.waitMax > 0.55;
  const pay = Math.round(worth(c.items) * (early ? 1.25 : 1) * (c.hurry ? 1.5 : 1));
  for (const [k, q] of c.items) {
    S.stock[k] -= q;
    S.rep += q;
    if (k === 'konyak') S.st.konyak += q;
    fly(bottle(k, 34), shelfEl(k), c.el, q);
  }
  takeMoney(pay);
  S.st.serve++;
  S.ds.ok++;
  fly(note(30), c.el, $('mon'), 3);
  if (early && rand() < 0.3) {
    addCoins(1);
    fly(coin(26), c.el, $('coi'), 1);
  }
  floatText('+' + mon(pay), c);
  play('coin');
  leave(c, true);
}
/** Turns a customer away with a glass of tea. */
export function refuse(c, by = 'keri') {
  if (!c || c.s !== 1) return;
  if (!c.guest) {
    leave(c, false);
    S.ds.lost++;
    loseRep(2);
    toast(`${c.name} ارمنی بود و دلخور رفت`);
    return play('no');
  }
  leave(c, true);
  c.tea = true;
  S.st.tea++;
  S.ds.tea++;
  S.rep += 1;
  floatText('چای مهمان دایی', c);
  if (S.st.tea % 4 === 0) {
    addCoins(1);
    toast('چهار بار درست تشخیص دادی: یک سکه');
  } else if (by === 'keri') toast(`«شرمنده ${c.name} جان، به تو نمی‌فروشم. چای مهمان منی.»`);
  if (by === 'keri') play('clink');
}
/** Sold to a Muslim neighbour: goods confiscated, a fine and a warning. */
function caught(c) {
  const fine = Math.min(S.money, Math.round(worth(c.items) * M().fine));
  for (const [k, q] of c.items) S.stock[k] -= q;
  S.money -= fine;
  S.ds.fine += fine;
  S.ds.bad++;
  loseRep(3);
  leave(c, true);
  play('no');
  floatText('جریمه ' + mon(fine), c);
  if (S.ds.bad >= M().strikes) return endStage(true);
  toast(`${c.name} مسلمان بود! جریمه شدی. اخطار ${fa(S.ds.bad)} از ${fa(M().strikes)}`, 3200);
}
export function clearStreet() {
  G.cust.forEach(unmountOrder);
  G.cust = [];
  G.next = 2;
}
function moveCustomers(dt) {
  const v = L.W * 0.55;
  const helped = S.hen.on > 0;
  for (const c of G.cust) {
    const { x } = L.slot(c.slot);
    if (c.s === 0) {
      c.x = Math.min(x, c.x + v * dt);
      if (c.x >= x) arrive(c);
    } else if (c.s === 1) {
      c.x = x;
      if (!helped) c.wait -= dt;
      if (c.wait > 0) continue;
      leave(c, false);
      if (c.guest) continue;
      S.ds.lost++;
      loseRep(M().loss);
      toast(`${c.name} خسته شد و رفت`);
    } else c.x -= v * dt;
  }
  G.cust = G.cust.filter((c) => c.s < 2 || c.x > -70);
}
function spawn(dt) {
  G.next -= dt;
  if (G.next > 0 || S.t >= DAY - 9) return;
  newCustomer();
  const pace = Math.max(3.2, 8.5 - level() * 0.45) * (0.7 + rand() * 0.6);
  G.next = pace / ((fest()?.rush || 1) * M().rush * modOf('rush') * (boughtPerk('word') ? 1.25 : 1) * (1 + 0.9 * heat()) * (tier().slots / 3) ** 0.75);
}

/* ---- phone ---- */
export const tripTime = () => EFFECT.trip(S.up.bike);
function newCall() {
  const shelf = working();
  const items = [];
  while (shelf.length && items.length < 2) {
    const k = shelf.splice((rand() * shelf.length) | 0, 1)[0];
    items.push([k, Math.min(cap(), 2 + ((rand() * (2 + level() * 0.7)) | 0) + Math.floor(S.day / 5))]);
  }
  S.tel = { s: 1, t: 22, who: newCaller(), it: items, pay: Math.round(worth(items) * 1.45) };
  play('ring');
}
export function sendDelivery() {
  for (const [k, q] of S.tel.it) {
    S.stock[k] -= q;
    fly(bottle(k, 34), shelfEl(k), $('bTel'), q);
  }
  S.tel.s = 3;
  S.tel.t = S.tel.T = tripTime();
}
function phone(dt) {
  const t = S.tel; // s: 0 silent, 1 ringing, 2 accepted, 3 on the way
  if (t.s === 2) return;
  t.t -= dt;
  if (t.s === 1 && (timers.ring += dt) > 2.2) {
    timers.ring = 0;
    play('ring');
  }
  if (t.t > 0) return;
  if (t.s === 0) return newCall();
  if (t.s === 1) return void (S.tel = { s: 0, t: 22 });
  takeMoney(t.pay);
  S.st.deliv++;
  S.ds.ok++;
  for (const [k, q] of t.it) {
    S.rep += q;
    if (k === 'konyak') S.st.konyak += q;
  }
  if (rand() < 0.6) addCoins(1);
  toast(`پیک از ${t.who[1]} برگشت: ${mon(t.pay)} تومان`);
  fly(note(30), $('bTel'), $('mon'), 4);
  play('coin');
  S.tel = { s: 0, t: 26 + rand() * 18 };
}

/* ---- helpers ---- */
const every = (name, dt, period) => {
  timers[name] += dt;
  if (timers[name] < period) return false;
  timers[name] = 0;
  return true;
};
const waiting = (test) => G.cust.find((c) => c.s === 1 && test(c));
export function callHenrik() {
  if (!G.run || S.hen.on > 0) return;
  if (S.hen.cd > 0) return toast(`هنریک ${fa(Math.ceil(S.hen.cd))} ثانیه‌ی دیگر می‌رسد`);
  S.hen.on = henrikStay();
  S.hen.cd = henrikRest();
  S.st.hen++;
  timers.henrik = 0;
  henrikHelps();
  const gift = 3 + Math.floor(S.day / 4);
  for (const k of working()) {
    S.stock[k] = Math.max(S.stock[k], Math.min(cap(), S.stock[k] + gift));
    fly(bottle(k, 40), $('bHen'), shelfEl(k), 3);
  }
  $('henBan').classList.add('on');
  setTimeout(() => $('henBan').classList.remove('on'), 1100);
  toast('هنریک رسید و صندوق عقب پیکان پر است!');
  play('hen');
  confetti();
}
function helpers(dt) {
  const { boy, clerk, door } = S.up;
  if (boy && every('boy', dt, EFFECT.boyPeriod(boy))) {
    const mine = K.slice(0, EFFECT.boyPots(boy));
    const empty = mine.filter((k) => S.pots[k].on && S.pots[k].s === 0 && S.pots[k].f !== 'broken' && S.stock[k] < cap() && S.money >= rawCost(k));
    if (empty.length) load(empty.sort((a, b) => S.stock[a] - S.stock[b])[0]);
    const done = boy >= BOY_COLLECTS && mine.find((k) => S.pots[k].s === 2 && S.pots[k].r > goldTime() && S.stock[k] < cap());
    if (done) collect(done, true);
  }
  if (door && every('door', dt, EFFECT.door(door))) {
    const stranger = waiting((c) => !c.known);
    if (stranger) ask(stranger, true);
    const guest = door >= DOOR_REFUSES && waiting((c) => c.guest && c.known);
    if (guest) refuse(guest, 'door');
  }
  if (clerk && every('clerk', dt, EFFECT.clerk(clerk)))
    serve(
      waiting((c) => c.known && !c.guest && inStock(c.items)),
      'clerk',
    );
  if (S.hen.on > 0 && every('henrik', dt, 0.9))
    serve(
      waiting((c) => c.guest || inStock(c.items)),
      'henrik',
    );
}

/* ---- clock ---- */
export function tick(dt) {
  S.t += dt;
  const helped = S.hen.on > 0;
  if (helped) {
    S.hen.on = Math.max(0, S.hen.on - dt);
    if (!S.hen.on) toast('هنریک رفت. دَمش گرم!');
  } else S.hen.cd = Math.max(0, S.hen.cd - dt);

  for (const k of working()) {
    const p = S.pots[k]; // s: 0 empty, 1 working, 2 ready
    if (p.s === 1 && canRun(k, helped)) {
      p.p += (dt * (helped ? 3 : 1)) / potTime(k);
      if (p.p >= 1) Object.assign(p, { s: 2, p: 1, r: 0 });
    } else if (p.s === 2) p.r += dt;
    if (helped && p.s === 0) load(k, true);
    else if (helped && p.s === 2 && p.r > 0.3) collect(k, true);
  }
  tickWorks(dt, helped);
  spawn(dt);
  moveCustomers(dt);
  helpers(dt);
  phone(dt);
  checkGoal();
  checkMission();
  introduce(dt);
  moveParticles(dt);
  if (S.t >= DAY) endStage(false);
}
function checkGoal() {
  const { have, amount, prize } = goalOf(S);
  if (have < amount) return;
  S.goal++;
  S.gb = { ...S.st };
  addCoins(prize);
  toast(`آفرین دایی! ${fa(prize)} سکه جایزه`, 2800);
  play('gold');
  fly(coin(28), $('goal'), $('coi'), prize);
}
function checkMission() {
  const now = chapterNow();
  if (S.ch.done || missionDone() < now.amount) return;
  S.ch.done = 1;
  S.badges++;
  addCoins(now.prize);
  toast(`مأموریت فصل تمام شد! ${fa(now.prize)} سکه، و قیمت‌ها برای همیشه ۲٪ بالاتر`, 5000);
  play('hen');
  confetti();
}
/** Explains a new part of the work once, one at a time. */
let quiet = 0;
function introduce(dt) {
  if ((quiet -= dt) > 0) return;
  const f = Object.keys(FEATURES).find((k) => has(k) && !S.told[k]);
  if (!f) return;
  S.told[f] = 1;
  quiet = 9;
  toast(FEATURES[f][1], 7000);
}
/** Three things to choose from for the next night. */
function newOffers() {
  if (S.day < PERK_STAGE) return [];
  const ids = Object.keys(PERKS).filter((id) => !PERKS[id].needs || has(PERKS[id].needs));
  return ids.sort(() => rand() - 0.5).slice(0, 3);
}
export function buyPerk(id) {
  const cost = perkCost(id);
  if (S.perk || S.money < cost) return false;
  S.money -= cost;
  S.perk = id;
  if (id === 'feast') S.t = -20;
  if (id === 'grapes') S.press.n = pressCap();
  if (id === 'gas') S.gas = 100;
  if (id === 'service') for (const k of K) Object.assign(S.pots[k], { h: 100, f: '', fix: 0 });
  play('coin');
  return true;
}
export function endStage(sealed) {
  const goal = target();
  const stats = S.ds;
  const day = S.day;
  const win = !sealed && stats.sale >= goal;
  const bonus = win ? M().coin + Math.floor(day / 4) : 0;
  clearStreet();
  S.coins += bonus;
  if (win) {
    S.day++;
    S.fails = 0;
  } else S.fails++;
  followPlayer(day, win, stats.sale / goal);
  S.t = 0;
  S.ds = dayStats();
  S.perk = '';
  const opened = S.ch.no !== chapterOf(S.day);
  if (opened) startChapter();
  hooks.stageEnd({ day, goal, stats, win, sealed, bonus, opened, offers: newOffers() });
}
