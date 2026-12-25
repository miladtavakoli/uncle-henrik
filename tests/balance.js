/* Plays the real rules at high speed with a bot of limited attention and prints how the stages go.
 * node tests/balance.js <mode> <seconds per tap> <attempts> <first stage>   (serve public/ on port 8765 first) */
const { chromium } = require('playwright');
const [, , mode = 'normal', pace = '1', attempts = '30', stage = '1'] = process.argv;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('ERROR', e.message));
  await page.goto(process.env.URL || 'http://localhost:8765/');
  await page.click('#bGo');
  const log = await page.evaluate(play, [mode, +pace, +attempts, +stage]);
  console.log(`${mode}, a tap every ${pace} s\n` + log.join('\n'));
  await browser.close();
})();

async function play([mode, pace, attempts, stage]) {
  window.requestAnimationFrame = () => 0;
  CanvasRenderingContext2D.prototype.fill = CanvasRenderingContext2D.prototype.stroke = CanvasRenderingContext2D.prototype.fillRect = () => {};
  Element.prototype.animate = () => ({ finished: Promise.resolve() });
  Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 900, height: 600 });
  const { P, U, K } = await import('./js/config.js');
  const { game, state, G, works } = window.keri;
  const { S } = state;
  S.mode = mode;
  if (stage > 1) {
    // a player who comes from far: everything grown to match the stage
    const lv = Math.round(30 + 14 * Math.log(stage / 15));
    S.day = stage;
    S.rep = 40000;
    S.money = 1e5;
    for (const k of K) Object.assign(S.pots[k], { on: true, lv });
    for (const k in S.up) S.up[k] = Math.round(lv / 3);
    S.up.shelf = lv;
    window.keri.resize();
  }
  const log = [];
  const shop = () => {
    for (let n = 0; n < 60; n++) {
      const pots = state.cellar().filter((k) => S.pots[k].on);
      const list = [
        ...state
          .cellar()
          .filter((k) => !S.pots[k].on && !state.lockReason(k))
          .map((k) => ({ cost: P[k].open * 0.4, real: P[k].open, buy: () => (S.pots[k].on = true) })),
        ...pots.map((k) => ({ cost: state.potCost(k), buy: () => S.pots[k].lv++ })),
        ...Object.keys(U)
          .filter((k) => !U[k].coin && S.day >= (U[k].stage || 1))
          .map((k) => ({ cost: state.upCost(k) * (k === 'shelf' ? 1 : 1.5), real: state.upCost(k), buy: () => S.up[k]++ })),
      ].sort((a, b) => a.cost - b.cost);
      const best = list[0];
      if (!best || S.money < (best.real || best.cost) * 1.3 + 100) break;
      S.money -= best.real || best.cost;
      best.buy();
    }
    for (const k of ['ring', 'hdur', 'hcd']) while (S.coins >= state.upCost(k)) ((S.coins -= state.upCost(k)), S.up[k]++);
  };
  const tap = () => {
    if (S.hen.cd <= 0 && S.hen.on <= 0) return game.callHenrik();
    const waiting = G.cust.filter((c) => c.s === 1);
    const bad = state.working().find((k) => S.pots[k].f && !S.pots[k].fix);
    if (bad) return game.tapPot(bad);
    if (state.has('press') && S.press.n < 3 && !S.press.t) return works.tapPress(true);
    if (state.has('gas') && S.gas <= 5 && !S.gasT) return works.tapGas(true);
    const jug = state.working().find((k) => S.leak[k]);
    if (jug) return works.tapJug(jug);
    if (state.has('sweet') && !S.treat.sweet && waiting.filter((c) => c.wait / c.waitMax < 0.35).length > 1 && S.money > state.smallCost('sweet') * 5)
      return works.offerSweets();
    if (state.has('meat') && !S.treat.meat && S.ds.meat < 2 && S.t > 95 && S.ds.sale < state.target() && S.money > state.meatCost() * 3)
      return works.lightBarbecue();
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
  game.hooks.stageEnd = ({ day, goal, stats, win, offers }) => {
    const pots = K.filter((k) => S.pots[k].on)
      .map((k) => S.pots[k].lv)
      .join(' ');
    const ups = Object.values(S.up).join(' ');
    log.push(
      `${String(day).padStart(2)} ${win ? 'won ' : 'LOST'} ${Math.round(stats.sale)}/${goal} served ${stats.ok} lost ${stats.lost} tea ${stats.tea} fix ${stats.fix} meat ${stats.meat} care ${stats.care} st ${S.st.serve}/${S.st.gold}/${S.st.deliv}/${S.st.press}/${S.st.konyak}/${S.st.fix} badges ${S.badges} money ${Math.round(S.money)} coins ${S.coins} rep ${state.level()} | pots ${pots} | up ${ups}`,
    );
    shop();
    const offer = offers.find((id) => S.money > state.perkCost(id) * 3);
    if (offer) game.buyPerk(offer);
    window.keri.resize();
  };
  let sinceTap = 0;
  let sinceShop = 0;
  let ticks = 0;
  while (log.length < attempts) {
    G.run = true;
    game.tick(0.1);
    if (!(ticks++ % 100)) await null; // lets finished animations clean up
    if ((sinceTap += 0.1) >= pace) ((sinceTap = 0), tap());
    if ((sinceShop += 0.1) >= 30) ((sinceShop = 0), shop());
  }
  return log;
}
