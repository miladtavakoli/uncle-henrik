/* Plays the real rules at high speed with a bot of limited attention and prints how the stages go.
 * node tests/balance.js <mode> <seconds per tap> <attempts>   (serve public/ on port 8765 first) */
const { chromium } = require('playwright');
const [, , mode = 'normal', pace = '1', attempts = '30'] = process.argv;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('ERROR', e.message));
  await page.goto(process.env.URL || 'http://localhost:8765/');
  await page.click('#bGo');
  const log = await page.evaluate(play, [mode, +pace, +attempts]);
  console.log(`${mode}, a tap every ${pace} s\n` + log.join('\n'));
  await browser.close();
})();

async function play([mode, pace, attempts]) {
  window.requestAnimationFrame = () => 0;
  Element.prototype.animate = () => ({ finished: Promise.resolve() });
  Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 900, height: 600 });
  const { P, U, K, MAX_POT } = await import('./js/config.js');
  const { game, state, G } = window.keri;
  const { S } = state;
  S.mode = mode;
  const log = [];
  const shop = () => {
    for (let n = 0; n < 60; n++) {
      const pots = state.cellar().filter((k) => S.pots[k].on && S.pots[k].lv < MAX_POT);
      const list = [
        ...state
          .cellar()
          .filter((k) => !S.pots[k].on && !state.lockReason(k))
          .map((k) => ({ cost: P[k].open * 0.4, real: P[k].open, buy: () => (S.pots[k].on = true) })),
        ...pots.map((k) => ({ cost: state.potCost(k), buy: () => S.pots[k].lv++ })),
        ...Object.keys(U)
          .filter((k) => !U[k].coin && S.up[k] < U[k].max && S.day >= (U[k].stage || 1))
          .map((k) => ({ cost: state.upCost(k) * (k === 'shelf' ? 1 : 1.5), real: state.upCost(k), buy: () => S.up[k]++ })),
      ].sort((a, b) => a.cost - b.cost);
      const best = list[0];
      if (!best || S.money < (best.real || best.cost) * 1.3 + 100) break;
      S.money -= best.real || best.cost;
      best.buy();
    }
    for (const k of ['ring', 'hdur', 'hcd']) while (S.up[k] < U[k].max && S.coins >= state.upCost(k)) ((S.coins -= state.upCost(k)), S.up[k]++);
  };
  const tap = () => {
    if (S.hen.cd <= 0 && S.hen.on <= 0) return game.callHenrik();
    const waiting = G.cust.filter((c) => c.s === 1);
    const ready = K.find((k) => S.pots[k].s === 2 && S.stock[k] < state.cap());
    if (ready) return game.tapPot(ready);
    const guest = waiting.find((c) => c.known && c.guest);
    if (guest) return game.refuse(guest);
    const next = waiting.filter((c) => !c.known || state.inStock(c.items)).sort((a, b) => a.wait - b.wait)[0];
    if (next) return game.serve(next);
    if (S.tel.s === 1) return (S.tel.s = 2);
    if (S.tel.s === 2 && state.inStock(S.tel.it)) return game.sendDelivery();
    const empty = state
      .working()
      .filter((k) => S.pots[k].s === 0 && S.stock[k] < state.cap() && S.money >= state.rawCost(k))
      .sort((a, b) => S.stock[a] - S.stock[b])[0];
    if (empty) game.tapPot(empty);
  };
  game.hooks.stageEnd = ({ day, goal, stats, win }) => {
    const pots = K.filter((k) => S.pots[k].on)
      .map((k) => S.pots[k].lv)
      .join(' ');
    const ups = Object.values(S.up).join(' ');
    log.push(
      `${String(day).padStart(2)} ${win ? 'won ' : 'LOST'} ${Math.round(stats.sale)}/${goal} served ${stats.ok} lost ${stats.lost} tea ${stats.tea} money ${Math.round(S.money)} coins ${S.coins} rep ${state.level()} | pots ${pots} | up ${ups}`,
    );
    shop();
    window.keri.resize();
  };
  let sinceTap = 0;
  let sinceShop = 0;
  while (log.length < attempts) {
    G.run = true;
    game.tick(0.1);
    if ((sinceTap += 0.1) >= pace) ((sinceTap = 0), tap());
    if ((sinceShop += 0.1) >= 30) ((sinceShop = 0), shop());
  }
  return log;
}
