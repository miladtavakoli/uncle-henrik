/* Keeps the game on the server too, so it survives a lost phone and continues on another one.
 * There are no accounts: a random code is the only key to a save. The server numbers every version it stores;
 * a phone may only replace the version it knows, so two phones cannot silently overwrite each other. */
import { S, loadState, save } from './state.js';
import { toast } from './effects.js';
import { $, fa, mon } from './util.js';

const KEY = 'keri1sync';
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const inApk = navigator.userAgent.includes('KeriApp');
/** The Android app carries its own files, so it needs the full address. */
const API = inApk ? 'https://uncle.noui.ir/api/saves/' : 'api/saves/';
const possible = window.self === window.top && location.protocol.startsWith('http');
const EVERY = 60000;

let me = { code: '', rev: 0 }; // rev 0: nothing on the server yet
let state = 'wait'; // wait, ok, off, choose
let sent = '';
let busy = false;
let onLoad = () => {};

const newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map((n) => ALPHABET[n % 32]).join('');
const pretty = (code) => code.match(/.{1,4}/g).join('-');
const clean = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');
const remember = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(me));
  } catch {
    /* private mode */
  }
};
async function call(method, code, body, leaving) {
  const response = await fetch(API + code, {
    method,
    cache: 'no-store',
    keepalive: !!leaving,
    signal: AbortSignal.timeout(12000),
    ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}
function setState(next) {
  state = next;
  render();
}
const stageOf = (o) => `مرحله‌ی ${fa(o.day)}، ${mon(o.money)} تومان`;

/** Sends the game when it changed. */
export async function push(leaving) {
  if (!possible || busy || state === 'choose' || !S.st.load) return;
  const text = JSON.stringify(S);
  if (text === sent) return;
  busy = true;
  try {
    const { status, data } = await call('PUT', me.code, { rev: me.rev, save: S }, leaving);
    if (status === 200) {
      me.rev = data.rev;
      sent = text;
      remember();
      setState('ok');
    } else if (status === 409) choose(data);
    else setState('off');
  } catch {
    setState('off');
  }
  busy = false;
}
/** Looks at start whether another phone went further with this code. */
async function pull() {
  if (!me.rev) return push();
  try {
    const { status, data } = await call('GET', me.code);
    if (status === 200 && data.rev !== me.rev) return choose(data);
    if (status === 404) me.rev = 0;
    setState(status === 200 ? 'ok' : 'off');
    if (status === 404) push();
  } catch {
    setState('off');
  }
}
function take(data) {
  if (!loadState(data.save, true)) return toast('این ذخیره خوانده نشد');
  me.rev = data.rev;
  sent = '';
  remember();
  save();
  setState('ok');
  onLoad();
}
/** The server has another version than this phone expects: the player decides. */
let other;
function choose(data) {
  other = data;
  setState('choose');
  if (!$('dSync').open) openSync();
}
export function openSync() {
  render();
  if (!$('dSync').open) $('dSync').showModal();
}
async function enter() {
  const code = clean($('syIn').value);
  const say = (text) => ($('syErr').textContent = text);
  if (code.length !== 12) return say('کد ۱۲ حرف و عدد انگلیسی دارد.');
  say('دنبال بازی می‌گردم...');
  try {
    const { status, data } = await call('GET', code);
    if (status === 404) return say('بازی‌ای با این کد پیدا نشد.');
    if (status !== 200) return say('سرور جواب نداد. کمی بعد دوباره امتحان کن.');
    me = { code, rev: data.rev };
    $('syIn').value = '';
    say('');
    take(data);
    toast(`بازی برگشت: ${stageOf(S)}`, 4000);
  } catch {
    say('به سرور نرسیدم. اینترنت را نگاه کن و دوباره بزن.');
  }
}
const STATUS = {
  wait: 'هنوز چیزی روی سرور ذخیره نشده است.',
  ok: 'پیشرفتت روی سرور ذخیره است.',
  off: 'الان به سرور نمی‌رسم. بازی روی همین گوشی ذخیره می‌شود و بعداً خودش می‌فرستد.',
  choose: 'بازی روی گوشی دیگری هم ادامه پیدا کرده. کدام را نگه داریم؟',
};
function render() {
  $('syState').textContent = STATUS[state];
  $('syCode').textContent = me.code && pretty(me.code);
  $('syPick').hidden = state !== 'choose';
  $('syRest').hidden = state === 'choose';
  $('syX').hidden = state === 'choose';
  if (state !== 'choose') return;
  $('syServer').textContent = `سرور: ${stageOf(other.save)}`;
  $('syHere').textContent = `این گوشی: ${stageOf(S)}`;
}

export function setupSync(loaded) {
  for (const b of document.querySelectorAll('[data-sync]')) {
    b.hidden = !possible;
    b.onclick = openSync;
  }
  if (!possible) return;
  onLoad = loaded;
  try {
    me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    /* start with a new code */
  }
  if (clean(String(me.code)).length !== 12) me = { code: newCode(), rev: 0 };
  remember();
  $('dSync').addEventListener('cancel', (e) => state === 'choose' && e.preventDefault());
  $('syServer').onclick = () => {
    take(other);
    $('dSync').close();
  };
  $('syHere').onclick = () => {
    me.rev = other.rev;
    sent = '';
    setState('wait');
    push();
    $('dSync').close();
  };
  $('syCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(pretty(me.code));
      $('syCopy').textContent = 'کپی شد';
    } catch {
      getSelection().selectAllChildren($('syCode'));
      $('syCopy').textContent = 'انتخاب شد، کپی کن';
    }
    setTimeout(() => ($('syCopy').textContent = 'کپی کد'), 2500);
  };
  $('syForm').onsubmit = (e) => {
    e.preventDefault();
    enter();
  };
  pull();
  setInterval(() => document.hidden || push(), EVERY);
  document.addEventListener('visibilitychange', () => document.hidden && push(true));
}
