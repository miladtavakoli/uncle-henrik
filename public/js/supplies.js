/* The strip of quick jobs above the shelf: fruit, gas, sweets and barbecue. */
import { GASBOTTLE, GATA, GRAPES, KEBAB } from './icons.js';
import { G, S, has, meatCost, pressCap, pressTime, smallCost } from './state.js';
import { $, cls, fa, mon, setHTML } from './util.js';
import { lightBarbecue, offerSweets, tapGas, tapPress } from './works.js';

const seconds = (t) => fa(Math.ceil(t)) + ' ثانیه';
/** text: what the button says, fill: 0 to 1, need: ask for attention, off: cannot be used now. */
const JOBS = {
  press: {
    id: 'spPress',
    n: 'انگور',
    icon: GRAPES,
    tap: () => tapPress(),
    look: () => ({
      text: S.press.t > 0 ? seconds(S.press.t) : S.press.n ? `${fa(S.press.n)} سبد` : 'آماده کن!',
      fill: S.press.t > 0 ? 1 - S.press.t / pressTime() : S.press.n / pressCap(),
      need: S.press.n < 2 && !S.press.t,
    }),
  },
  gas: {
    id: 'spGas',
    n: 'گاز',
    icon: GASBOTTLE,
    tap: () => tapGas(),
    look: () => ({
      text: S.gasT > 0 ? 'در راه' : S.gas > 0 ? `${fa(Math.ceil(S.gas))}٪` : 'تمام شد!',
      fill: S.gas / 100,
      need: S.gas < 12 && !S.gasT,
    }),
  },
  sweet: {
    id: 'spSweet',
    n: 'شیرینی',
    icon: GATA,
    tap: offerSweets,
    look: () => {
      const cost = smallCost('sweet');
      const sad = G.cust.some((c) => c.s === 1 && c.wait / c.waitMax < 0.3);
      return treat('sweet', cost, 30, sad && S.money > cost * 4);
    },
  },
  meat: { id: 'spMeat', n: 'کباب', icon: KEBAB, tap: lightBarbecue, look: () => treat('meat', meatCost(), 25, false) },
};
const treat = (k, cost, rest, need) => ({
  text: S.treat[k] > 0 ? seconds(S.treat[k]) : mon(cost).replace(' میلیون', ' م').replace(' میلیارد', ' میلیارد'),
  fill: 1 - S.treat[k] / rest,
  need: need && !S.treat[k],
  off: S.treat[k] > 0,
});

export const SUPPLY_KEYS = { Digit7: JOBS.press.tap, Digit8: JOBS.gas.tap, Digit9: JOBS.sweet.tap, Digit0: JOBS.meat.tap };
export function buildSupplies() {
  for (const k in JOBS) {
    const b = document.createElement('button');
    b.id = JOBS[k].id;
    b.innerHTML = `<i></i>${JOBS[k].icon}<span>${JOBS[k].n}<small></small></span>`;
    b.onclick = () => G.run && JOBS[k].tap();
    $('supply').append(b);
  }
}
/** Shows the jobs that have joined by this stage; true when there are any. */
export function placeSupplies() {
  for (const k in JOBS) $(JOBS[k].id).hidden = !has(k);
  $('supply').hidden = !has('press');
  return has('press');
}
export function updateSupplies() {
  if (!has('press')) return;
  for (const k in JOBS) {
    if (!has(k)) continue;
    const b = $(JOBS[k].id);
    const { text, fill, need, off } = JOBS[k].look();
    setHTML(b.querySelector('small'), text);
    b.querySelector('i').style.transform = `scaleX(${Math.max(0, Math.min(1, fill))})`;
    cls(b, 'call', need);
    b.disabled = !!off;
  }
}
