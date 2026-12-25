/* Clicks through the whole interface on three screen sizes, loads an old save and starts the game offline.
 * node tests/play.js [folder for screenshots]   (serve public/ on port 8765 first) */
const { chromium } = require('playwright');
const URL_ = process.env.URL || 'http://localhost:8765/';
const shots = process.argv[2];
let failed = 0;
const errors = [];

async function open(browser, name, width, height, save) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700 });
  if (save) await context.addInitScript((s) => sessionStorage.seeded || ((sessionStorage.seeded = 1), localStorage.setItem('keri1', s)), JSON.stringify(save));
  await context.route('**/api/**', (route) => route.fulfill({ json: { rev: 1 } })); // the real server: tests/sync.js
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  await page.goto(URL_);
  const check = (text, ok) => {
    if (!ok) failed++;
    console.log(ok ? 'PASS' : 'FAIL', name, text);
  };
  const shot = (id) => shots && page.screenshot({ path: `${shots}/${name}-${id}.png` });
  return { context, page, check, shot };
}
/** Waits for a customer that matches, by running the clock by hand. */
const WANT = `window.want = (test) => {
  const { G, game, state } = keri, S = state.S;
  for (let i = 0; i < 40000; i++) {
    const found = G.cust.find((c) => c.s === 1 && test(c));
    if (found) return (window.C = found);
    if (G.cust.length >= keri.L.slots) G.cust.forEach((c) => c.s === 1 && (c.wait = 0));
    S.t = 30; S.hen.cd = 99; S.tel = { s: 0, t: 99 }; S.rep = 2000;
    for (const k in S.stock) S.stock[k] = 40;
    for (const k in S.pots) Object.assign(S.pots[k], { h: 100, f: '' });
    for (const k in S.leak) S.leak[k] = 0;
    S.gas = 100;
    game.tick(0.1);
  }
}`;

async function screen(browser, name, width, height) {
  const { context, page, check, shot } = await open(browser, name, width, height);
  const run = (f, a) => page.evaluate(f, a);
  await page.click('label:has(#mdS_normal)');
  await shot('start');
  await page.click('#bGo');
  check('game runs', await run(() => keri.G.run));
  await page.click('#pot_oghi');
  check('pot is loaded', await run(() => keri.state.S.pots.oghi.s === 1));

  for (const [day, slots] of [
    [1, 3],
    [4, 4],
    [8, 6],
    [13, 8],
    [20, 10],
  ]) {
    await run((d) => {
      Object.assign(keri.state.S, { day: d, rep: 2000 });
      keri.game.clearStreet();
      keri.resize();
    }, day);
    const r = await run(() => ({
      slots: keri.L.slots,
      wide: document.documentElement.scrollWidth > innerWidth,
      pots: Object.keys(keri.L.cells).length,
      inside: [...Array(keri.L.slots).keys()].every((i) => {
        const { x, y } = keri.L.slot(i);
        return x > 20 && x < keri.L.W - 20 && y < keri.L.sh;
      }),
    }));
    check(
      `stage ${day}: ${r.slots} places, ${r.pots} machines`,
      r.slots === (name === 'small' ? (day === 4 ? 3 : Math.min(slots, 8)) : slots) && !r.wide && r.inside && r.pots === (day < 8 ? 4 : 6),
    );
  }

  await run(() => {
    const { S } = keri.state;
    S.money = 1e6;
    S.coins = 500;
    keri.G.run = true;
  });
  await page.click('#bShop');
  for (const tab of ['pots', 'works', 'home', 'crew', 'coin']) {
    await page.click(`[data-tab=${tab}]`);
    const before = await run(() => JSON.stringify([keri.state.S.up, keri.state.S.pots]));
    const n = await page.locator('#shList [data-buy]:not(:disabled)').count();
    for (let i = 0; i < n; i++) await page.locator('#shList [data-buy]:not(:disabled)').nth(i).click();
    check(`shop ${tab}: ${n} upgrades bought`, n > 2 && before !== (await run(() => JSON.stringify([keri.state.S.up, keri.state.S.pots]))));
    await shot('shop-' + tab);
  }
  const small = await run(() =>
    [...document.querySelectorAll('button,label')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.id || b.textContent),
  );
  check('touch targets ' + small, !small.length);
  await page.click('#dShop .x');
  await page.waitForTimeout(100);
  check('dialog closed, game runs', await run(() => keri.G.run));

  await run(WANT);
  await run(() => {
    const { S } = keri.state;
    Object.assign(S.up, { boy: 0, clerk: 0, door: 0 });
    keri.game.clearStreet();
  });
  const sale = await run(() => {
    want((c) => c.known && !c.guest);
    const m = keri.state.S.money;
    C.el.click();
    return keri.state.S.money > m;
  });
  check('sale to an Armenian pays', sale);
  check(
    'unknown customer is asked first',
    await run(() => {
      want((c) => !c.known);
      C.el.click();
      return C.known && C.s === 1;
    }),
  );
  check(
    'refusing a Muslim serves tea',
    await run(() => {
      want((c) => c.known && c.guest);
      const l = keri.state.S.ds.lost;
      C.no.click();
      return C.tea && keri.state.S.ds.lost === l;
    }),
  );
  check(
    'selling to a Muslim is fined',
    await run(() => {
      want((c) => c.known && c.guest);
      const m = keri.state.S.money;
      C.el.click();
      return keri.state.S.money < m && keri.state.S.ds.bad === 1;
    }),
  );
  check(
    'door man asks and refuses',
    await run(() => {
      keri.state.S.up.door = 5;
      want((c) => c.guest);
      const g = C;
      g.wait = g.waitMax = 99;
      for (let i = 0; i < 200 && g.s === 1; i++) keri.game.tick(0.1);
      keri.state.S.up.door = 0;
      return g.tea;
    }),
  );
  check(
    'clerk serves an Armenian',
    await run(() => {
      const S = keri.state.S;
      want((c) => c.known && !c.guest);
      const n = S.ds.ok;
      S.up.clerk = 10;
      for (let i = 0; i < 40; i++) keri.game.tick(0.1);
      S.up.clerk = 0;
      return S.ds.ok > n;
    }),
  );
  const jobs = await run(() => {
    const S = keri.state.S;
    const { works, game } = keri;
    const done = {};
    want((c) => c.known && !c.guest);
    Object.assign(S.up, { treader: 0, fixer: 0, boy: 0, clerk: 0, door: 0 });
    const click = (id) => document.getElementById(id).click();
    const wait = (t) => {
      for (let i = 0; i < t * 10; i++) game.tick(0.1);
    };
    keri.G.run = true;
    S.press.n = 0;
    S.pots.red.s = 0;
    click('pot_red');
    done.noFruitNoLoad = S.pots.red.s === 0;
    click('spPress');
    wait(7);
    done.press = S.press.n > 3;
    click('pot_red');
    done.load = S.pots.red.s === 1;
    S.gas = 0;
    S.press.n = 9;
    Object.assign(S.pots.oghi, { s: 1, p: 0.2, f: '', h: 100 });
    wait(1);
    done.noGasStops = S.pots.oghi.p === 0.2;
    keri.updateHud();
    click('spGas');
    wait(3);
    done.gas = S.gas > 90 && S.pots.oghi.p > 0.2;
    S.pots.red.f = 'hole';
    S.pots.red.lk = 0;
    wait(2);
    done.holeLeaks = S.pots.red.lk > 0.1;
    click('pot_red');
    done.patch = !S.pots.red.f;
    S.pots.red.f = 'broken';
    click('pot_red');
    done.repairing = S.pots.red.fix > 0;
    wait(9);
    done.repaired = !S.pots.red.f && S.pots.red.h > 90;
    S.leak.oghi = 1;
    S.stock.oghi = 30;
    wait(6);
    done.jugLeaks = S.stock.oghi < 30;
    click('sh_oghi');
    done.jug = !S.leak.oghi;
    want((c) => c.known);
    C.wait = 1;
    S.treat.sweet = 0;
    keri.updateHud();
    click('spSweet');
    done.sweets = C.wait > C.waitMax * 0.4;
    S.t = 60;
    S.treat.meat = 0;
    keri.updateHud();
    click('spMeat');
    done.meat = S.t < 46 && S.ds.meat === 1;
    S.up.fixer = 9;
    S.pots.white.f = 'broken';
    S.leak.red = 1;
    S.stock.red = 40;
    wait(14);
    done.fixer = !S.pots.white.f && !S.leak.red;
    S.up.fixer = 0;
    return done;
  });
  for (const k in jobs) check('work: ' + k, jobs[k]);
  const clipped = await run(async () => {
    const { ARMENIAN, MUSLIM } = await import('./js/cast.js');
    want((c) => c.known);
    const label = C.el.querySelector('.nm');
    return [...ARMENIAN.m, ...ARMENIAN.f, ...MUSLIM.m, ...MUSLIM.f].filter((n) => ((label.textContent = n), label.scrollWidth > label.clientWidth));
  });
  check('every name fits its bubble ' + clipped, !clipped.length);
  const key = await run(() => {
    want((c) => c.known && !c.guest);
    return 'qwertyuiop'[C.slot];
  });
  await page.keyboard.press(key);
  check('delivery key', await run(() => C.s === 2 && C.happy));

  await run(() => {
    keri.state.S.tel = { s: 1, t: 20, who: ['ژوزف', 'حشمتیه'], it: [['oghi', 2]], pay: 90 };
    keri.updateHud();
  });
  await page.locator('#bTel').dispatchEvent('click');
  await page.click('#tYes');
  check('phone order leaves', await run(() => keri.state.S.tel.s === 3));
  await run(() => {
    keri.state.S.hen.cd = 0;
  });
  await page.waitForTimeout(100);
  await page.locator('#bHen').dispatchEvent('click');
  check('Henrik comes', await run(() => keri.state.S.hen.on > 0));
  await page.waitForTimeout(1500);
  await shot('street');

  await run(() => {
    const S = keri.state.S;
    S.hen.on = 0;
    S.day = 7;
    keri.game.clearStreet();
    keri.resize();
    S.ds.sale = 1e6;
    S.t = 119.95;
  });
  await page.waitForSelector('#dDay[open]');
  await shot('result');
  const perk = await run(() => {
    const input = document.querySelector('#daP input:not(:disabled):not([value=""])');
    input.click();
    return input.value;
  });
  await page.evaluate(() => document.getElementById('dDay').scrollTo(0, 9999));
  await shot('offers');
  check('stage is won', await run(() => keri.state.S.day === 8));
  await page.click('#bNext');
  check('prepared for the night: ' + perk, await run((id) => keri.state.S.perk === id, perk));
  await page.waitForTimeout(300);
  await shot('zoom');
  check('street grows after the stage', await run(() => keri.L.slots === 6 && document.getElementById('zoomBan').classList.contains('on')));
  await page.keyboard.press('m');
  await shot('pause');
  await page.click('#dPause [data-sync]');
  check('game code is shown', /^[A-Z0-9]{4}(-[A-Z0-9]{4}){2}$/.test(await page.innerText('#syCode')));
  await shot('sync');
  await page.click('#syX');
  await page.keyboard.press('Escape');
  await context.close();
}

async function oldSave(browser) {
  const pot = (lv) => ({ on: true, lv, s: 0, p: 0, r: 0 });
  const save = {
    v: 1,
    mode: 'easy',
    day: 9,
    money: 5000,
    coins: 7,
    rep: 300,
    goal: 11,
    stock: { oghi: 3 },
    pots: { oghi: pot(12), red: pot(5), white: pot(3), konyak: pot(1) },
    up: { shelf: 8, lamp: 2, vine: 5, bike: 1, boy: 3, ring: 5, hdur: 0, hcd: 1 },
    st: { load: 50, serve: 40 },
  };
  const { page, check, context } = await open(browser, 'old save', 390, 780, save);
  const s = await page.evaluate(() => {
    const { S, cap } = keri.state;
    return { day: S.day, money: S.money, oghi: S.pots.oghi.lv, cap: cap(), boy: S.up.boy, clerk: S.up.clerk, mode: S.mode };
  });
  check(JSON.stringify(s), s.day === 9 && s.money === 5000 && s.oghi === 34 && s.cap === 40 && s.boy === 7 && s.clerk === 0 && s.mode === 'easy');
  await context.close();
}
async function offline(browser) {
  const { page, check, context } = await open(browser, 'offline', 390, 780);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  check('installable ' + JSON.stringify(installabilityErrors), !installabilityErrors.filter((e) => e.errorId !== 'in-incognito').length);
  const manifest = await cdp.send('Page.getAppManifest');
  check('manifest has no errors ' + JSON.stringify(manifest.errors), !manifest.errors.length);
  await context.setOffline(true);
  await page.reload();
  await page.click('#bGo');
  await page.waitForTimeout(300);
  check('starts without a network, with its fonts', await page.evaluate(() => keri.G.run && document.fonts.check('20px Lalezar', 'دایی')));
  await context.close();
}

/** The page as the installed app sees it. */
async function app(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true });
  await context.addInitScript(() => {
    const real = window.matchMedia;
    window.matchMedia = (q) => (q === '(display-mode: browser)' ? { matches: false } : real.call(window, q));
  });
  await context.route('**/api/**', (route) => route.fulfill({ json: { rev: 1 } }));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`app: ${e.message}`));
  await page.goto(URL_);
  const check = (text, ok) => (ok || failed++, console.log(ok ? 'PASS' : 'FAIL', 'app', text));
  check('no install button inside the app', await page.locator('#bInstall').isHidden());
  await page.click('#bGo');
  await page.waitForTimeout(100);
  await page.evaluate(() => history.back());
  await page.waitForSelector('#dPause[open]');
  check('back button pauses the game', await page.evaluate(() => !keri.G.run));
  const css = await page.evaluate(
    () =>
      [getComputedStyle(document.body).userSelect, getComputedStyle(document.body).position, document.getElementById('app').offsetHeight === innerHeight] + '',
  );
  check('no selection or page scrolling: ' + css, css === 'none,fixed,true');
  check('works offline too', await page.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active)));
  await context.close();
}
async function endless(browser) {
  const { page, check, context } = await open(browser, 'endless', 390, 780);
  const r = await page.evaluate(async () => {
    const { chapter, goalOf } = await import('./js/story.js');
    const { state, updateHud } = keri;
    const { S } = state;
    const bad = [];
    let before = 0;
    for (const day of [25, 60, 200, 1000, 20000]) {
      S.day = day;
      S.goal = 24 + day;
      for (const k in S.up) S.up[k] = day;
      for (const k in S.pots) Object.assign(S.pots[k], { on: true, lv: Math.min(day, 3000) });
      const now = chapter(Math.ceil(day / 5));
      const goal = goalOf(S);
      const numbers = [
        state.target(),
        state.potCost('oghi'),
        state.price('red'),
        state.rawCost('red'),
        state.potTime('tut'),
        state.tripTime?.() ?? 1,
        state.goldTime(),
        state.henrikRest(),
        state.pressTime(),
        state.patience(),
        now.amount,
        now.prize,
        goal.amount,
      ];
      if (numbers.some((n) => !(n > 0) || !Number.isFinite(n))) bad.push([day, numbers]);
      if (state.target() <= before) bad.push([day, 'target does not grow']);
      if (/NaN|undefined|∞/.test(goal.text + now.n + now.text)) bad.push([day, goal.text]);
      before = state.target();
      updateHud();
      if (/NaN|undefined|ناعدد/.test(document.getElementById('app').innerText)) bad.push([day, 'screen']);
    }
    return bad;
  });
  check('numbers stay sane for ever ' + JSON.stringify(r), !r.length);
  await context.close();
}
async function installSteps(browser) {
  const agents = {
    iphone: [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      'Add to Home Screen',
    ],
    android: ['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 'فایل APK'],
    telegram: ['Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 'Chrome'],
  };
  for (const [name, [userAgent, text]] of Object.entries(agents)) {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, userAgent, hasTouch: true });
    await context.route('**/api/**', (route) => route.fulfill({ json: { rev: 1 } }));
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await page.goto(URL_);
    await page.click('#bInstall');
    const ok = (await page.locator('#dInstall[open] #inB').innerText()).includes(text);
    if (!ok) failed++;
    console.log(ok ? 'PASS' : 'FAIL', name, 'install steps');
    if (name === 'android') {
      const asked = await page.evaluate(() => {
        let n = 0;
        const offer = new Event('beforeinstallprompt', { cancelable: true });
        offer.prompt = () => n++;
        dispatchEvent(offer);
        const shown = !document.getElementById('inChrome').hidden;
        document.getElementById('inChrome').click();
        return shown && n === 1 && !document.getElementById('dInstall').open;
      });
      if (!asked) failed++;
      console.log(asked ? 'PASS' : 'FAIL', name, 'installs through Chrome');
    }
    if (shots) await page.screenshot({ path: `${shots}/install-${name}.png` });
    await context.close();
  }
}

async function cast(browser) {
  const { page, check, context } = await open(browser, 'cast', 390, 780);
  const r = await page.evaluate(async () => {
    const { ARMENIAN, MUSLIM, LOOKS, newPerson } = await import('./js/cast.js');
    const all = [ARMENIAN, MUSLIM].map((n) => [...n.m, ...n.f]);
    const seen = new Set();
    let clash = 0;
    for (let i = 0; i < 2000; i++) {
      const street = [];
      for (let n = 0; n < 14; n++) street.push(newPerson(n % 3 === 0, street));
      if (new Set(street.map((c) => c.first)).size < 14 || new Set(street.map((c) => c.who)).size < 14) clash++;
      street.forEach((c) => seen.add(c.who));
    }
    return { looks: LOOKS.length, seen: seen.size, armenian: all[0].length, muslim: all[1].length, unique: new Set(all.flat()).size, clash };
  });
  check(JSON.stringify(r), r.seen === r.looks && r.unique === r.armenian + r.muslim && !r.clash);
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  const results = await Promise.allSettled([
    screen(browser, 'phone', 390, 780),
    screen(browser, 'small', 320, 640),
    screen(browser, 'wide', 1280, 760),
    oldSave(browser),
    cast(browser),
    app(browser),
    endless(browser),
    installSteps(browser),
    offline(browser),
  ]);
  for (const r of results) if (r.status === 'rejected') errors.push(String(r.reason));
  await browser.close();
  console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no console errors');
  process.exit(failed || errors.length ? 1 : 0);
})();
