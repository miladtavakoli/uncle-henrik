/* The upgrade shop. */
import { play } from './audio.js';
import { MEDAL, P, U } from './config.js';
import { buyMachine } from './game.js';
import { UPGRADE_ICON, bottle, coin, note } from './icons.js';
import { S, addCoins, cellar, has, lockReason, potBatch, potCost, potTime, price, smallCost, upCost } from './state.js';
import { $, fa, mon } from './util.js';
import { servicePot } from './works.js';

const TABS = { pots: 'دیگ‌ها', works: 'کارگاه', home: 'خانه', crew: 'آدم‌ها', coin: 'سکه‌ها' };
let tab = 'pots';
let changed = () => {};

const disabled = (text) => `<button class="buy" disabled>${text}</button>`;
const buyButton = (id, cost, inCoins) =>
  `<button class="buy" data-buy="${id}" ${(inCoins ? S.coins : S.money) < cost ? 'disabled' : ''}>${inCoins ? coin(18) + fa(cost) + ' سکه' : mon(cost)}</button>`;
/** The level and the way to the next medal. */
const steps = (level) =>
  `<span class="steps"><small>درجه‌ی ${fa(level)}</small><i><b style="width:${((level % MEDAL.every) / MEDAL.every) * 100}%"></b></i><small>${fa(MEDAL.every - (level % MEDAL.every))} تا ${coin(15)}</small></span>`;
const row = (icon, title, text, button, meter = '') =>
  `<div class="up"><div class="ic">${icon}</div><div><b>${title}</b><p>${text}</p>${meter}</div>${button}</div>`;

function potRow(k) {
  const q = P[k];
  const { on, lv } = S.pots[k];
  if (!on) {
    const lock = lockReason(k);
    const name = `${q.pot}: ${q.n}`;
    if (lock)
      return row(
        bottle(k, 44),
        name,
        lock.stage ? `از مرحله‌ی ${fa(lock.stage)} می‌آید` : `با شهرت ${fa(lock.rep)} باز می‌شود`,
        disabled(lock.stage ? `مرحله‌ی ${fa(lock.stage)}` : `شهرت ${fa(lock.rep)}`),
      );
    return row(bottle(k, 44), name, 'یک نوع تازه برای فروش', buyButton('open:' + k, q.open));
  }
  const text = `هر بار ${fa(potBatch(k))} بطری در ${fa(potTime(k), 1)} ثانیه، دانه‌ای ${mon(price(k))}`;
  const { h, f } = S.pots[k];
  const care =
    has('fault') && (h < 75 || f)
      ? `<button class="care" data-buy="care:${k}" ${S.money < smallCost('service') ? 'disabled' : ''}>سلامت ${fa(h)}٪، سرویس با ${mon(smallCost('service'))}</button>`
      : '';
  return row(bottle(k, 44), q.pot, text, buyButton('pot:' + k, potCost(k)), steps(lv) + care);
}
function upgradeRow(k) {
  const u = U[k];
  const l = S.up[k];
  if (S.day < (u.stage || 1)) return row(UPGRADE_ICON[k], u.n, u.d(0), disabled(`مرحله‌ی ${fa(u.stage)}`));
  return row(
    UPGRADE_ICON[k],
    u.n,
    `${u.d(l)}<br>بعدی: ${u.next(l + 1)}`,
    buyButton('up:' + k, upCost(k), u.coin),
    u.coin ? `<span class="steps"><small>درجه‌ی ${fa(l)}</small></span>` : steps(l),
  );
}
export function renderShop() {
  $('shMoney').innerHTML = `<span>${note(28)}${mon(S.money)} تومان</span><span>${coin(24)}${fa(S.coins)} سکه</span>`;
  for (const b of $('shTabs').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  const rows =
    tab === 'pots'
      ? cellar().map(potRow)
      : Object.keys(U)
          .filter((k) => U[k].tab === tab)
          .map(upgradeRow);
  $('shList').innerHTML = rows.join('');
}

function buy(kind, k) {
  if (kind === 'open') return buyMachine(k);
  if (kind === 'care') return servicePot(k);
  let level;
  if (kind === 'pot') {
    S.money -= potCost(k);
    level = ++S.pots[k].lv;
  } else {
    S[U[k].coin ? 'coins' : 'money'] -= upCost(k);
    level = ++S.up[k];
  }
  if (level % MEDAL.every === 0 && !U[k]?.coin) {
    addCoins(MEDAL.coins);
    play('hen');
  } else play('gold');
}
export function buildShop(onChange) {
  changed = onChange;
  $('shTabs').innerHTML = Object.entries(TABS)
    .map(([id, name]) => `<button data-tab="${id}">${name}</button>`)
    .join('');
  $('shTabs').onclick = (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    renderShop();
    $('dShop').scrollTop = 0;
  };
  $('shList').onclick = (e) => {
    const b = e.target.closest('[data-buy]');
    if (!b || b.disabled) return;
    const id = b.dataset.buy;
    buy(...id.split(':'));
    renderShop();
    const same = $('shList').querySelector(`[data-buy="${id}"]:not(:disabled)`);
    (same || $('dShop').querySelector('.x')).focus({ preventScroll: true });
    changed();
  };
}
