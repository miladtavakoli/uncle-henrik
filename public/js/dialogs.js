/* Start, pause, phone, shop and end-of-stage dialogs. The game runs only while none is open. */
import { FEATURES, PERKS, goalOf } from './story.js';
import { GUEST_STAGE, MODES, P, TIERS } from './config.js';
import { toast } from './effects.js';
import { buyPerk, sendDelivery, tripTime } from './game.js';
import { bottle, line } from './icons.js';
import { G, M, S, chapterNow, fest, inStock, missionDone, perkCost, save, target, tierIndex } from './state.js';
import { renderShop } from './shop.js';
import { $, fa, mon } from './util.js';

const dialogs = ['dStart', 'dShop', 'dTel', 'dDay', 'dPause', 'dInstall', 'dSync'].map($);
export function show(id) {
  G.run = false;
  if (!$(id).open) $(id).showModal();
}
export function buildDialogs({ onResume, onMode }) {
  for (const d of dialogs) {
    d.addEventListener('close', () => {
      if (dialogs.some((x) => x.open)) return;
      G.run = true;
      save();
      onResume(d.id);
    });
    for (const b of d.querySelectorAll('[data-x]')) {
      if (b.className === 'x') b.innerHTML = line('close');
      b.onclick = () => d.close();
    }
  }
  $('bNext').onclick = () => {
    const chosen = $('daP').querySelector(':checked');
    if (chosen?.value) buyPerk(chosen.value);
    $('dDay').close();
  };
  for (const id of ['mdS', 'mdP']) {
    const radios = Object.entries(MODES).map(([m, { n }]) => `<label><input type="radio" id="${id}_${m}" name="${id}" value="${m}">${n}</label>`);
    $(id).insertAdjacentHTML('beforeend', radios.join('') + '<p></p>');
    $(id).onchange = (e) => {
      S.mode = e.target.value;
      save();
      updateModes();
      onMode();
    };
  }
}
export function updateModes() {
  for (const id of ['mdS', 'mdP']) {
    $(`${id}_${S.mode}`).checked = true;
    $(id).querySelector('p').textContent = M().d;
  }
}
export function openShop() {
  if (!G.run) return;
  renderShop();
  show('dShop');
}
export function openPause() {
  if (!G.run) return;
  $('paC').innerHTML = `${chapterCard()}<br><b>کار بعدی:</b> ${goalOf(S).text}`;
  show('dPause');
}

export function openPhone() {
  const t = S.tel;
  if (!G.run || t.s === 0 || t.s === 3) return;
  const ready = inStock(t.it);
  const items = t.it.map(([k, q]) => `<span>${bottle(k, 44)}${fa(q)} ${P[k].n}<br>در قفسه: ${fa(S.stock[k])}</span>`).join('');
  $('teB').innerHTML = `<p><b>${t.who[0]}</b> از <b>${t.who[1]}</b> زنگ زده و این‌ها را می‌خواهد:</p><div class="need">${items}</div>
    <p>دستمزد: <b>${mon(t.pay)} تومان</b>، پیک در ${fa(Math.round(tripTime()))} ثانیه برمی‌گردد.</p>
    <div class="two"><button class="big" id="tYes">${ready ? 'بده پیک ببرد' : t.s === 1 ? 'قبول، آماده می‌کنم' : 'برگرد سر کار'}</button><button class="big alt" id="tNo">رد کن</button></div>`;
  $('tYes').onclick = () => {
    $('dTel').close();
    if (ready) return sendDelivery();
    if (t.s === 1) toast('هر وقت بطری‌ها جور شد، روی تلفن بزن');
    t.s = 2;
  };
  $('tNo').onclick = () => {
    S.tel = { s: 0, t: 25 };
    $('dTel').close();
  };
  show('dTel');
}

/* ---- end of a stage ---- */
function resultRows({ goal, stats: d, bonus }) {
  const rows = [
    ['هدف فروش', mon(goal)],
    ['فروش تو', mon(d.sale)],
    ['خرج مواد اولیه', mon(d.raw)],
    ['شیرینی، گاز و تعمیر', mon(d.care)],
    ['سفارش راه‌افتاده', fa(d.ok)],
    ['مشتری ازدست‌رفته', fa(d.lost)],
  ];
  if (d.tea || d.bad) rows.push(['همسایه‌ی مسلمان، مهمان چای', fa(d.tea)]);
  if (d.bad) rows.push(['فروش اشتباهی، جریمه', `${fa(d.bad)}، ${mon(d.fine)}`]);
  rows.push([bonus ? 'سکه، با جایزه‌ی مرحله' : 'سکه', fa(d.coin + bonus)]);
  const profit = d.sale - d.raw - d.fine - d.care;
  return (
    rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') +
    `<dt class="sum">سود</dt><dd class="sum">${profit < 0 ? 'منفی ' : ''}${mon(Math.abs(profit))} تومان</dd>`
  );
}
function chapterCard() {
  const now = chapterNow();
  const have = Math.min(now.amount, missionDone());
  const mission = S.ch.done
    ? 'مأموریت فصل را تمام کردی. جایزه‌اش مال توست.'
    : `مأموریت: ${fa(now.amount)} ${now.text} (${fa(have)} از ${fa(now.amount)}). جایزه: ${fa(now.prize)} سکه و ۲٪ قیمت بالاتر برای همیشه.`;
  return `<b>فصل ${fa(now.no)}: ${now.n}</b><br>${now.d}<br>${mission}`;
}
function showOffers(ids) {
  const offers = ids.map((id) => {
    const { n, d } = PERKS[id];
    const cost = perkCost(id);
    return `<label><input type="radio" name="perk" value="${id}" ${S.money < cost ? 'disabled' : ''}><b>${n}</b><span>${d}</span><em>${mon(cost)}</em></label>`;
  });
  $('daP').hidden = !ids.length;
  $('daP').innerHTML =
    `<legend>برای شب بعد چیزی تدارک ببین</legend>${offers.join('')}<label><input type="radio" name="perk" value="" checked><b>هیچ‌کدام</b><span>پول را نگه می‌دارم</span></label>`;
}
function nextStageNews({ win, sealed, stats }) {
  const m = M();
  const news = [`<b>مرحله‌ی ${fa(S.day)}، هدف: ${mon(target())} تومان</b>`];
  if (sealed) news.push(`${fa(stats.bad)} بار به مسلمان فروختی. قبل از تحویل اسم را نگاه کن؛ اگر معلوم نبود، روی سفارش بزن تا دایی بپرسد.`);
  if (!win) news.push('پول و وسایلت سر جایش است. قبل از شروع، از کسب‌وکار چیزی بخر.' + (S.mode !== 'hard' && S.fails < 4 ? ' هدف هم کمی سبک‌تر شد.' : ''));
  else {
    const grown = TIERS.find((t) => t.from === S.day);
    if (grown)
      news.push(
        `<b>محله بزرگ‌تر شد: ${grown.n}.</b> حالا تا ${fa(grown.slots)} نفر هم‌زمان می‌توانند سفارش بدهند${tierIndex() === 2 ? ' و زیرزمین جای دو دستگاه تازه دارد' : ''}.`,
      );
    if (S.day === GUEST_STAGE)
      news.push('از امروز همسایه‌ی مسلمان هم سراغت می‌آید. از قیافه معلوم نیست، اسم را نگاه کن. به او نفروش: «رد کن» را بزن تا دایی چای تعارفش کند.');
    for (const k in FEATURES)
      if (S.day === FEATURES[k][0] && !S.told[k]) {
        S.told[k] = 1;
        news.push(FEATURES[k][1]);
      }
    if (S.day === m.ask) news.push('بعضی‌ها دیگر اسمشان را نمی‌گویند. اول روی سفارش بزن تا دایی بپرسد.');
    if (S.day === m.hurry) news.push('از این به بعد مشتری عجول هم می‌آید: حاشیه‌ی قرمز، وقت کم، پول یک‌ونیم برابر.');
    if (S.day % m.more === 0 && S.day / m.more <= 8) news.push('سفارش‌ها یک بطری بزرگ‌تر شدند.');
    if (!grown) news.push('مشتری‌ها تندتر می‌آیند و کم‌حوصله‌ترند.');
  }
  const f = fest();
  if (f) news.push(`<b>${f.n} <span class="arm" lang="hy">${f.a}</span></b>: ${f.d}`);
  else if (S.day % 4 === 3) news.push('مرحله‌ی بعدش جشن است، قفسه را پر کن.');
  return news.join('<br>');
}
export function showResult(result) {
  $('daT').textContent = result.sealed ? 'زیرزمین پلمب شد!' : result.win ? `مرحله‌ی ${fa(result.day)} را بردی!` : `مرحله‌ی ${fa(result.day)} ماند برای دوباره`;
  $('daB').innerHTML = resultRows(result);
  $('daN').innerHTML = nextStageNews(result);
  $('daC').innerHTML = chapterCard();
  $('daC').className = result.opened ? 'chapter new' : 'chapter';
  showOffers(result.offers);
  $('bNext').textContent = result.win ? 'برو مرحله‌ی بعد' : 'دوباره امتحان کن';
  save();
  show('dDay');
}
