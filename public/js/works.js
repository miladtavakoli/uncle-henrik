/* Work around the machines: preparing fruit, gas, wear and repairs, leaking jugs, and treats that buy time. */
import { play } from './audio.js';
import { EFFECT, P } from './config.js';
import { floatText, fly, toast } from './effects.js';
import { GATA, KEBAB, bottle } from './icons.js';
import {
  G,
  S,
  boughtPerk,
  cap,
  gasNeeded,
  has,
  meatCost,
  meatTime,
  modOf,
  pressBatch,
  pressCap,
  pressTime,
  repairTime,
  smallCost,
  sweetPower,
  trouble,
  working,
} from './state.js';
import { $, fa, mon, pick, rand } from './util.js';

const shelfEl = (k) => $('sh_' + k);
const timers = { drip: 0, fixer: 0, treader: 0, jug: 30 };

/** Upkeep never blocks the game: with an empty purse the neighbours lend the rest. */
function pay(cost) {
  const v = Math.min(S.money, cost);
  S.money -= v;
  S.ds.care += v;
}
const need = (cost, what) => {
  if (S.money >= cost) return true;
  toast(`${what} ${mon(cost)} تومان می‌خواهد`);
  play('no');
  return false;
};

/* ---- fruit ---- */
export function tapPress(quiet) {
  const { press } = S;
  if (press.t > 0) return quiet || toast(`میوه تا ${fa(Math.ceil(press.t))} ثانیه‌ی دیگر آماده است`, 1200);
  if (press.n >= pressCap()) return quiet || toast('سبدها پر است');
  press.t = pressTime();
  if (!quiet) play('fire');
}
/* ---- gas ---- */
export function tapGas(quiet) {
  if (S.gasT > 0) return;
  if (S.gas > 85) return quiet || toast('کپسول هنوز پر است');
  pay(smallCost('gas'));
  S.gasT = 2.5;
  if (!quiet) play('clink');
}
/* ---- machines ---- */
const fixed = () => {
  S.st.fix++;
  S.ds.fix++;
};
/** Closes a hole at once or starts the repair of a broken machine. */
export function fixPot(k, quiet) {
  const p = S.pots[k];
  if (p.f === 'hole') {
    pay(smallCost('patch'));
    Object.assign(p, { f: '', h: Math.min(100, p.h + 12) });
    fixed();
    if (!quiet) toast(`سوراخ ${P[k].pot} لحیم شد`, 1400);
  } else if (p.f === 'broken' && !p.fix) {
    pay(smallCost('repair'));
    p.fix = repairTime();
    if (!quiet) toast(`${P[k].pot} زیر دست تعمیرکار است`, 1600);
  } else return;
  if (!quiet) play('clink');
}
export function servicePot(k) {
  const cost = smallCost('service');
  if (!need(cost, 'سرویس')) return;
  pay(cost);
  Object.assign(S.pots[k], { h: 100, f: '', fix: 0 });
  play('gold');
}
function wear(k, p, dt) {
  if (p.fix > 0) {
    p.fix = Math.max(0, p.fix - dt);
    if (!p.fix) {
      Object.assign(p, { f: '', h: 100 });
      fixed();
    }
    return;
  }
  if (p.s !== 1 || p.f === 'broken') return;
  if (p.f === 'hole') p.lk = Math.min(0.7, p.lk + dt * 0.07);
  p.h = Math.max(0, p.h - (dt * 0.45 * trouble() * modOf('wear') * (boughtPerk('service') ? 0.4 : 1)) / EFFECT.tin(S.up.tin));
  if (p.f || (p.h > 0 && (p.h > 60 || rand() > ((60 - p.h) / 60) * 0.08 * dt))) return;
  p.f = p.h > 0 && rand() < 0.6 ? 'hole' : 'broken';
  toast(p.f === 'hole' ? `${P[k].pot} سوراخ شد! بزن رویش تا ببندی` : `${P[k].pot} خراب شد! بزن رویش تا تعمیر شود`, 2600);
  play('no');
}
/** Can this machine work right now? */
export const canRun = (k, helped) => S.pots[k].f !== 'broken' && (helped || !gasNeeded(k) || S.gas > 0);

/* ---- jugs on the shelf ---- */
export function tapJug(k) {
  if (!S.pots[k].on) return toast(`${P[k].pot} را هنوز نخریده‌ای`);
  if (!S.leak[k]) return toast(`${P[k].n}: ${fa(S.stock[k])} بطری از ${fa(cap())}`, 1400);
  patchJug(k);
  toast(`دبه‌ی ${P[k].n} بسته شد`, 1400);
  play('clink');
}
function patchJug(k) {
  S.leak[k] = 0;
  pay(smallCost('jug'));
  fixed();
}
function jugs(dt) {
  if ((timers.drip += dt) > 2.5) {
    timers.drip = 0;
    for (const k of working()) {
      if (!S.leak[k]) continue;
      if (S.stock[k] > 0) S.stock[k]--;
      else S.leak[k] = 0;
    }
  }
  if (!has('jug') || (timers.jug -= dt) > 0) return;
  timers.jug = ((28 + rand() * 24) * EFFECT.jug(S.up.jug)) / (trouble() * modOf('leak'));
  const full = working().filter((k) => S.stock[k] > 4 && !S.leak[k]);
  if (!full.length) return;
  const k = pick(full);
  S.leak[k] = 1;
  toast(`دبه‌ی ${P[k].n} سوراخ شد! در قفسه رویش بزن`, 2600);
  play('no');
}

/* ---- treats ---- */
export function offerSweets() {
  if (S.treat.sweet > 0) return;
  const guests = G.cust.filter((c) => c.s === 1);
  if (!guests.length) return toast('کسی منتظر نیست که شیرینی تعارفش کنی');
  const cost = smallCost('sweet');
  if (!need(cost, 'شیرینی')) return;
  pay(cost);
  for (const c of guests) {
    c.wait = Math.min(c.waitMax, c.wait + c.waitMax * sweetPower());
    fly(GATA, $('spSweet'), c.el, 1);
    floatText('به‌به!', c);
  }
  S.treat.sweet = 30;
  S.st.treat++;
  play('coin');
}
export function lightBarbecue() {
  if (S.treat.meat > 0) return;
  if (S.t < meatTime()) return toast('شب تازه شروع شده؛ کباب را بگذار برای وقتی که وقت کم آوردی');
  const cost = meatCost();
  if (!need(cost, 'گوشت کباب')) return;
  pay(cost);
  const more = meatTime();
  S.t -= more;
  S.ds.meat++;
  S.st.treat++;
  S.treat.meat = 25;
  fly(KEBAB, $('spMeat'), $('dayBar').parentElement, 3);
  toast(`خوروواتس روی منقل! شب ${fa(Math.round(more))} ثانیه بلندتر شد`, 2600);
  play('gold');
}

/* ---- Henrik and the crew ---- */
export function henrikHelps() {
  for (const k of working()) {
    const p = S.pots[k];
    if (p.f) fixed();
    Object.assign(p, { f: '', fix: 0, h: Math.max(p.h, 70) });
    if (S.leak[k]) fixed();
    S.leak[k] = 0;
  }
  S.gas = 100;
  S.press.n = Math.max(S.press.n, pressCap());
}
const every = (name, dt, period) => {
  timers[name] += dt;
  if (timers[name] < period) return false;
  timers[name] = 0;
  return true;
};
function crew(dt) {
  const { treader, fixer } = S.up;
  if (treader && has('press') && every('treader', dt, EFFECT.treader(treader))) {
    if (S.press.n <= pressCap() - pressBatch() / 2) tapPress(true);
  }
  if (!fixer || !every('fixer', dt, EFFECT.fixer(fixer))) return;
  const pots = working();
  const pot = pots.find((k) => S.pots[k].f === 'hole') || pots.find((k) => S.pots[k].f && !S.pots[k].fix);
  const jug = pots.find((k) => S.leak[k]);
  if (pot) fixPot(pot, true);
  else if (jug) patchJug(jug);
  else if (has('gas') && S.gas <= 5) tapGas(true);
}

export function tickWorks(dt, helped) {
  const { press, treat } = S;
  for (const k in treat) treat[k] = Math.max(0, treat[k] - dt);
  if (press.t > 0) {
    press.t = Math.max(0, press.t - dt);
    if (!press.t) {
      const n = Math.min(pressCap() - press.n, pressBatch());
      press.n += n;
      S.st.press += n;
    }
  }
  if (S.gasT > 0) {
    S.gasT = Math.max(0, S.gasT - dt);
    if (!S.gasT) S.gas = 100;
  }
  for (const k of working()) {
    const p = S.pots[k];
    if (gasNeeded(k) && p.s === 1 && !helped && canRun(k) && !boughtPerk('gas')) {
      const before = S.gas;
      S.gas = Math.max(0, S.gas - (dt * 0.55 * trouble() * modOf('gas')) / EFFECT.pipe(S.up.pipe));
      if (before > 0 && !S.gas) {
        toast('گاز تمام شد! کپسول تازه بگیر', 2600);
        play('no');
      }
    }
    if (has('fault')) wear(k, p, dt);
  }
  jugs(dt);
  crew(dt);
}
