/* Installing on a phone and behaving like an app once installed. Browsers allow both only over HTTPS (or on localhost). */
import { KERI } from './cast.js';
import { show } from './dialogs.js';
import { el } from './draw/kit.js';
import { person } from './draw/people.js';
import { G } from './state.js';
import { $ } from './util.js';

const agent = navigator.userAgent;
const inApk = agent.includes('KeriApp'); // android/ shows the game with this mark
export const installed = inApk || !matchMedia('(display-mode: browser)').matches || navigator.standalone === true;
const framed = window.self !== window.top;
const isIOS = /iPad|iPhone|iPod/.test(agent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhone = isIOS || /Android/.test(agent);
const insideOtherApp = /Instagram|FBAN|FBAV|Telegram|; wv\)/.test(agent);

const STEPS = {
  insecure: ['این آدرس با https باز نشده و مرورگر فقط میان‌بر می‌سازد، نه اپ.', 'بازی را از آدرس https باز کن و دوباره نصب را بزن.'],
  otherApp: [
    'این صفحه داخل یک برنامه‌ی دیگر باز شده و از اینجا نصب نمی‌شود.',
    `از منوی همین صفحه «باز کردن در ${isIOS ? 'Safari' : 'Chrome'}» را بزن.`,
    'آنجا دوباره دکمه‌ی نصب را بزن.',
  ],
  ios: [
    'در Safari دکمه‌ی اشتراک‌گذاری (مربع با فلش رو به بالا) را بزن.',
    'پایین برو و Add to Home Screen را انتخاب کن.',
    'اگر گزینه‌ی Open as Web App بود روشنش کن و Add را بزن.',
    'بازی را از آیکون دایی باز کن.',
  ],
  android: [
    'اگر میان‌بر قدیمی بازی را داری، آیکونش را پاک کن.',
    'VPN را روشن کن و از منوی سه‌نقطه‌ی Chrome گزینه‌ی Install app را بزن. این راه هشدار امنیتی ندارد. بعد از نصب، VPN لازم نیست.',
    'یکی دو دقیقه صبر کن تا دایی به لیست اپ‌ها بیاید.',
    'اگر نیامد، فایل APK را بگیر. گوگل سازنده‌ی این فایل را نمی‌شناسد و ممکن است هشدار بدهد یا جلوی نصب را بگیرد.',
  ],
};
/** Chrome's own offer to install, once the browser has made it. */
let prompt;
function install() {
  if (!prompt) return;
  prompt.prompt();
  prompt = null; // a prompt works only once
}
function openSteps() {
  const steps = !window.isSecureContext ? STEPS.insecure : insideOtherApp ? STEPS.otherApp : isIOS ? STEPS.ios : STEPS.android;
  $('inB').innerHTML = steps.map((s) => `<li>${prompt ? s.replace('از منوی سه‌نقطه‌ی Chrome گزینه‌ی Install app', '«نصب با Chrome»') : s}</li>`).join('');
  $('inApk').hidden = steps !== STEPS.android;
  $('inChrome').hidden = steps !== STEPS.android || !prompt;
  show('dInstall');
}
function offerInstall() {
  const button = $('bInstall');
  button.hidden = !isPhone;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    button.hidden = false;
    if ($('dInstall').open) openSteps();
  });
  addEventListener('appinstalled', () => (button.hidden = true));
  button.onclick = () => {
    /* Without Google's servers Chrome makes only a shortcut, so Android first shows what to do. */
    if (!prompt || isPhone) openSteps();
    else install();
  };
  $('inChrome').onclick = () => {
    $('dInstall').close();
    install();
  };
}
/** iOS ignores the manifest's splash screen and wants a picture of exactly the screen size. */
function addSplash() {
  const w = Math.min(screen.width, screen.height);
  const h = Math.max(screen.width, screen.height);
  const canvas = document.createElement('canvas');
  canvas.width = w * devicePixelRatio;
  canvas.height = h * devicePixelRatio;
  const c = canvas.getContext('2d');
  c.scale(devicePixelRatio, devicePixelRatio);
  c.fillStyle = '#7d0a2c';
  c.fillRect(0, 0, w, h);
  el(c, w / 2, h / 2, w * 0.36, w * 0.36, '#ffb21a');
  el(c, w / 2, h / 2, w * 0.29, w * 0.29, '#ffd15c');
  person(c, w / 2, h / 2 + w * 0.38, w * 0.72, KERI, 1);
  const link = document.createElement('link');
  link.rel = 'apple-touch-startup-image';
  link.href = canvas.toDataURL('image/png');
  document.head.append(link);
}

/* ---- once installed ---- */
function actLikeApp(onBack) {
  document.documentElement.classList.add('app');
  addEventListener('contextmenu', (e) => e.preventDefault());
  /* The back button pauses the game instead of closing the app in the middle of a stage. */
  history.pushState(null, '');
  addEventListener('popstate', () => {
    history.pushState(null, '');
    onBack();
  });
}
/** Keeps the screen on while a stage is running. */
let lock;
export async function keepAwake() {
  if (!G.run || document.hidden || !navigator.wakeLock || (lock && !lock.released)) return;
  lock = await navigator.wakeLock.request('screen').catch(() => null);
}

export function setupPwa(onBack) {
  if (framed) return;
  if (!inApk && 'serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(
      (registration) => document.addEventListener('visibilitychange', () => document.hidden || registration.update().catch(() => {})),
      () => {},
    );
  }
  if (installed) actLikeApp(onBack);
  /* A shortcut looks installed too, and its owner still needs the real Android app. */
  if (installed && (inApk || !/Android/.test(agent))) return;
  offerInstall();
  if (isIOS) addSplash();
}
