/* Everything outside the canvas that changes while playing. */
import { DAY, K, P, RANK } from './config.js';
import { bottle, coin, henrikFace, line, note } from './icons.js';
import { L } from './layout.js';
import { updateOrder } from './orders.js';
import { goalOf } from './story.js';
import { buildSupplies, placeSupplies, updateSupplies } from './supplies.js';
import { canRun, tapJug } from './works.js';
import { G, M, S, cap, cellar, goldTime, henrikRest, henrikStay, inStock, level, lockReason, potCost, potTime, rawCost, target } from './state.js';
import { $, clamp, cls, fa, mon, setHTML } from './util.js';

const parts = {};
export function buildHud(onPot) {
  for (const k of K) {
    const pot = document.createElement('button');
    pot.id = 'pot_' + k;
    pot.innerHTML = `<div class="plate"><b>${P[k].n}</b><small></small><div class="bar"><i></i></div></div>`;
    pot.onclick = () => onPot(k);
    $('pots').append(pot);
    const shelf = document.createElement('button');
    shelf.onclick = () => G.run && tapJug(k);
    shelf.id = 'sh_' + k;
    shelf.innerHTML = `${bottle(k, 36)}<p><span></span><small></small></p>`;
    $('shelf').append(shelf);
    parts[k] = {
      pot,
      text: pot.querySelector('small'),
      bar: pot.querySelector('i'),
      shelf,
      count: shelf.querySelector('span'),
      name: shelf.querySelector('p>small'),
    };
  }
  buildSupplies();
  $('bHen').innerHTML = `<i></i>${henrikFace()}<span>هنریک<small></small></span>`;
  $('bPause').innerHTML = line('pause');
}
export function placeHud() {
  const shown = cellar();
  const stage = $('stage');
  cls(document.body, 'supplied', placeSupplies());
  cls(stage, 'narrow', L.nar);
  cls(stage, 'six', shown.length > 4);
  cls(stage, 'rows', L.twoRows);
  cls(document.body, 'six', shown.length > 4);
  stage.style.setProperty('--bubble', L.bubble + 'px');
  stage.style.setProperty('--refuse', L.refuseW + 'px');
  $('toast').style.top = L.sh - (L.nar ? 14 : 18) + 'px';
  for (const k of K) {
    const cell = L.cells[k];
    parts[k].pot.hidden = parts[k].shelf.hidden = !cell;
    if (cell) Object.assign(parts[k].pot.style, { left: cell.x + 'px', top: cell.y + 'px', width: cell.w + 'px', height: cell.h + 'px' });
  }
}

function potText(k, golden) {
  const p = S.pots[k];
  const short = L.nar && (L.cols > 2 || L.W < 360);
  if (!p.on) {
    const lock = lockReason(k);
    if (lock?.stage) return `مرحله‌ی ${fa(lock.stage)}`;
    if (lock) return `${short ? '' : 'با '}شهرت ${fa(lock.rep)}`;
    return `${short ? '' : 'خرید: '}${mon(P[k].open)}`;
  }
  if (p.fix) return `${short ? '' : 'تعمیر: '}${fa(Math.ceil(p.fix))} ثانیه`;
  if (p.f) return p.f === 'hole' ? (short ? 'سوراخ شد!' : 'سوراخ شد! ببندش') : short ? 'خراب شد!' : 'خراب شد! تعمیر کن';
  if (p.s === 1 && !canRun(k, S.hen.on > 0)) return short ? 'گاز نیست!' : 'گاز تمام شده!';
  if (p.s === 0) return `${L.cols > 2 && L.nar ? '' : short ? 'بار: ' : 'بار بگذار: '}${mon(rawCost(k))}`;
  if (p.s === 1) return `${fa(Math.ceil((1 - p.p) * potTime(k)))} ثانیه`;
  if (golden) return short ? 'پر کن!' : 'الان! پر کن';
  if (p.r > M().spoil) return short ? 'سر رفت!' : 'سر رفت، زود پر کن';
  return short ? 'آماده' : 'بطری‌ها را پر کن';
}
function updatePot(k) {
  const p = S.pots[k];
  const e = parts[k];
  const golden = p.s === 2 && p.r < goldTime();
  setHTML(e.text, potText(k, golden));
  e.bar.style.width = (golden ? 100 - (p.r / goldTime()) * 100 : p.p * 100) + '%';
  e.bar.style.background = golden ? 'var(--pom)' : 'var(--turq)';
  cls(e.pot, 'lock', !p.on);
  cls(e.pot, 'gold', golden && !p.f);
  cls(e.pot, 'bad', p.f || (p.s === 1 && !canRun(k, S.hen.on > 0)));
  cls(e.shelf, 'leak', S.leak[k]);
  cls(e.pot, 'ready', p.s === 2 && !golden && !p.f);
  cls(e.pot, 'hint', S.day === 1 && S.st.load < 3 && p.on && p.s !== 1 && (k === 'oghi' || p.s === 2));
  setHTML(e.count, S.leak[k] ? `${fa(S.stock[k])}<small> سوراخ!</small>` : `${fa(S.stock[k])}<small> از ${fa(cap())}</small>`);
  setHTML(e.name, L.nar ? '' : P[k].n);
  cls(e.shelf, 'off', !p.on);
}
const PHONE = ['ساکت است', 'زنگ می‌زند!', 'کم داری'];
function updatePhone() {
  const t = S.tel;
  const ready = t.s === 2 && inStock(t.it);
  cls($('bTel'), 'ring', t.s === 1 || ready);
  $('bTel').disabled = t.s === 0 || t.s === 3;
  const text = ready ? 'آماده، بفرست' : t.s === 3 ? `پیک: ${fa(Math.ceil(t.t))} ثانیه` : PHONE[t.s];
  setHTML($('bTel'), line('phone') + `<span>تلفن<small>${text}</small></span>`);
}
function updateHenrik() {
  const { on, cd } = S.hen;
  const btn = $('bHen');
  cls(btn, 'go', on <= 0 && cd <= 0);
  btn.querySelector('i').style.transform = `scaleX(${on > 0 ? on / henrikStay() : 1 - Math.min(1, cd / henrikRest())})`;
  const clock = `${fa(Math.floor(cd / 60))}:${fa(Math.floor(cd % 60)).padStart(2, '۰')}`;
  setHTML(btn.querySelector('small'), on > 0 ? `${fa(Math.ceil(on))} ثانیه` : cd > 0 ? clock : 'صدایش کن!');
}
export function updateHud() {
  const lv = level();
  const from = 8 * lv * (lv - 1);
  const to = 8 * lv * (lv + 1);
  setHTML($('mon'), note() + mon(S.money));
  setHTML($('coi'), coin() + fa(S.coins));
  setHTML($('dayT'), `مرحله ${fa(S.day)}${S.ds.bad ? `، اخطار ${fa(S.ds.bad)}` : L.nar ? '' : '، ' + M().n}`);
  $('dayBar').style.width = clamp(S.t / DAY, 0, 1) * 100 + '%';
  setHTML($('lvT'), `شهرت ${fa(lv)}${L.nar ? '' : '، ' + RANK[Math.min(RANK.length - 1, ((lv - 1) / 2) | 0)]}`);
  $('lvBar').style.width = ((S.rep - from) / (to - from)) * 100 + '%';

  const goal = target();
  const sold = S.ds.sale;
  setHTML($('tgT'), sold >= goal ? `هدف ${mon(goal)}: رسیدی` : `هدف: ${mon(sold)} از ${mon(goal)}`);
  $('tgBar').style.width = clamp((sold / goal) * 100, 0, 100) + '%';
  cls($('tgBox'), 'done', sold >= goal);

  const { text, have, amount, prize } = goalOf(S);
  setHTML($('goalT'), `کار بعدی: ${text}${amount > 1 ? ` (${fa(Math.min(amount, have))} از ${fa(amount)})` : ''}`);
  setHTML($('goalR'), coin(17) + fa(prize));

  const shown = cellar();
  shown.forEach(updatePot);
  for (const c of G.cust) if (c.s === 1) updateOrder(c);
  updatePhone();
  updateHenrik();
  updateSupplies();
  const affordable = shown.some((k) => (S.pots[k].on ? S.money >= potCost(k) : !lockReason(k) && S.money >= P[k].open));
  setHTML($('bShop'), line('shop') + `<span>کسب‌وکار<small>${affordable ? 'پولت می‌رسد' : 'پیشرفت'}</small></span>`);
}
