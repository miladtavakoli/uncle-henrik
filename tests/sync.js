/* Two phones and one saved game, against the real container.
 * node tests/sync.js   (docker compose up -d --build first) */
const { chromium } = require('playwright');
const URL_ = process.env.URL || 'http://localhost:9887/';
let failed = 0;
const check = (text, ok) => (ok || failed++, console.log(ok ? 'PASS' : 'FAIL', text));

(async () => {
  const browser = await chromium.launch();
  const phone = async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => (failed++, console.log('ERROR', e.message)));
    await page.goto(URL_);
    return { context, page };
  };
  const me = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('keri1sync')));
  const day = (page) => page.evaluate(() => keri.state.S.day);
  /** Plays to the end of a stage and waits for the save. */
  const win = async (page) => {
    const { rev } = await me(page);
    await page.evaluate(() => {
      const { S } = keri.state;
      S.st.load++;
      S.ds.sale = 1e9;
      S.t = 119.95;
      keri.G.run = true;
    });
    await page.waitForSelector('#dDay[open]');
    await page.waitForFunction((r) => JSON.parse(localStorage.getItem('keri1sync')).rev !== r, rev, { polling: 100 }).catch(() => {});
    await page.click('#bNext');
  };

  const a = await phone();
  await a.page.click('#bGo');
  await win(a.page);
  await win(a.page);
  const { code, rev } = await me(a.page);
  check(`first phone saves by itself, version ${rev}`, rev >= 2 && (await day(a.page)) === 3);

  const b = await phone();
  await b.page.click('#dStart [data-sync]');
  await b.page.fill('#syIn', 'ZZZZ-ZZZZ-ZZZZ');
  await b.page.click('#syForm button');
  await b.page.waitForFunction(() => document.getElementById('syErr').textContent.includes('پیدا نشد'));
  check('unknown code is refused', (await day(b.page)) === 1);
  await b.page.fill('#syIn', code.toLowerCase().replace(/(.{4})(?=.)/g, '$1 '));
  await b.page.click('#syForm button');
  await b.page.waitForFunction(() => keri.state.S.day === 3);
  check('second phone continues at stage 3', (await me(b.page)).code === code);
  await b.page.click('#syX');
  await b.page.click('#bGo');
  await win(b.page);
  check('second phone goes to stage 4', (await day(b.page)) === 4);

  await a.page.reload();
  await a.page.waitForSelector('#dSync[open]');
  check('first phone is asked which game to keep', /۴/.test(await a.page.innerText('#syServer')) && /۳/.test(await a.page.innerText('#syHere')));
  await a.page.click('#syServer');
  check('first phone takes the newer one', (await day(a.page)) === 4 && (await a.page.innerText('#bGo')).includes('۴'));

  await b.context.close();

  const api = URL_ + 'api/saves/';
  const save = { v: 2, day: 1, money: 1 };
  const put = (c, body) => fetch(api + c, { method: 'PUT', headers: { 'content-type': 'application/json' }, body });
  const fresh = [...Array(12)].map(() => 'ABCDEFGHJK'[(Math.random() * 10) | 0]).join('');
  check('rubbish is refused', (await put(fresh, '{"rev":0,"save":[]}')).status === 400 && (await put(fresh, 'x')).status === 400);
  check('huge saves are refused', [400, 413].includes((await put(fresh, JSON.stringify({ rev: 0, save: { ...save, x: 'x'.repeat(60000) } }))).status));
  check('bad addresses are refused', (await fetch(api + '..%2F..%2Fetc')).status === 404);
  const race = await Promise.all([...Array(8)].map(() => put(fresh, JSON.stringify({ rev: 0, save })).then((r) => r.status)));
  check('only one of eight simultaneous writes wins: ' + race, race.filter((s) => s === 200).length === 1);
  const evil = { ...save, st: { load: 5 }, day: '<img src=x onerror=boom()>7', tel: { s: 1, t: 9, who: ['<img src=x>', ''], it: [['oghi', 1]] } };
  const safe = await a.page.evaluate((o) => (keri.state.loadState(o, true), [typeof keri.state.S.day, keri.state.S.tel.who]), evil);
  check('a foreign save cannot bring markup: ' + safe, safe[0] === 'number' && !safe[1]);
  const cors = await fetch(api + fresh, { method: 'OPTIONS', headers: { origin: 'https://appassets.androidplatform.net' } });
  check('the Android app may ask', cors.headers.get('access-control-allow-origin') === '*');
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.log('FAIL', e.message);
  process.exit(1);
});
