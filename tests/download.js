/* The Android app downloads whole from the install button and from a shared link, also for owners of an old shortcut.
 * node tests/download.js   (run the container first) */
const URL_ = process.env.URL || 'http://localhost:9887/';
const { chromium } = require('playwright'),
  fs = require('fs'),
  { createHash } = require('crypto');
const h = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 12),
  want = h(__dirname + '/../public/keri.apk');
(async () => {
  const b = await chromium.launch();
  for (const shortcut of [false, true]) {
    const x = await b.newContext({
      viewport: { width: 390, height: 780 },
      hasTouch: true,
      acceptDownloads: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36',
    });
    if (shortcut)
      await x.addInitScript(() => {
        const r = matchMedia;
        window.matchMedia = (q) => (q === '(display-mode: browser)' ? { matches: false } : r.call(window, q));
      });
    const p = await x.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto(URL_);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    await p.reload();
    await p.click('#bInstall');
    let [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('#inApk')]);
    console.log(shortcut ? 'shortcut' : 'browser', 'button', d.suggestedFilename(), h(await d.path()) === want);
    [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.goto(URL_ + 'keri.apk').catch(() => {})]);
    console.log('  shared link', d.suggestedFilename(), h(await d.path()) === want);
    await x.close();
  }
  await b.close();
})().catch((e) => {
  console.log('FAIL', e.message);
  process.exit(1);
});
