/* Entry point: wires the modules together and runs the loop. */
import { syncVolume, unlockAudio } from './audio.js';
import { K } from './config.js';
import { buildDialogs, openPause, openPhone, openShop, show, showResult, updateModes } from './dialogs.js';
import { drawPoster } from './draw/poster.js';
import { drawScene, paintBackground, resizeScene, zoomOut } from './draw/scene.js';
import { toast } from './effects.js';
import * as game from './game.js';
import { buildHud, placeHud, updateHud } from './hud.js';
import { line } from './icons.js';
import { L, computeLayout } from './layout.js';
import { placeOrder } from './orders.js';
import { keepAwake, setupPwa } from './pwa.js';
import { buildShop } from './shop.js';
import { SUPPLY_KEYS } from './supplies.js';
import { push, setupSync } from './sync.js';
import * as works from './works.js';
import * as state from './state.js';
import { G, S } from './state.js';
import { $, fa } from './util.js';

function resize() {
  const { width, height } = $('stage').getBoundingClientRect();
  if (!width || !height) return;
  computeLayout(width, height);
  placeHud();
  G.cust.forEach(placeOrder);
  resizeScene();
  updateHud();
  drawScene();
}
function updateSound() {
  $('bSnd').innerHTML = line(S.snd ? 'sound' : 'mute');
  $('bSnd').setAttribute('aria-pressed', !!S.snd);
  syncVolume();
}

/* ---- controls ---- */
const DELIVER = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'];
const REFUSE = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'];
const ACTIONS = { ...SUPPLY_KEYS, KeyV: openPhone, KeyN: game.callHenrik, KeyB: openShop, KeyM: openPause };
function onKey(e) {
  if (!G.run || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const at = (slot) => G.cust.find((c) => c.slot === slot && c.s === 1);
  const pot = /^Digit([1-6])$/.exec(e.code);
  if (pot && L.cells[K[pot[1] - 1]]) game.tapPot(K[pot[1] - 1]);
  else if (DELIVER.includes(e.code)) game.serve(at(DELIVER.indexOf(e.code)));
  else if (REFUSE.includes(e.code)) {
    const c = at(REFUSE.indexOf(e.code));
    if (c?.no) game.refuse(c);
  } else ACTIONS[e.code]?.();
}
function wire() {
  buildHud(game.tapPot);
  buildShop(() => {
    paintBackground();
    updateHud();
  });
  buildDialogs({
    onMode: updateHud,
    onResume() {
      keepAwake();
      placeHud();
      const before = L.tier;
      const zoom = L.zoom;
      if (state.tierIndex() === before) return;
      resize();
      if (L.zoom < zoom) zoomOut(zoom / L.zoom, state.tier().n);
    },
  });
  game.hooks.stageEnd = (result) => {
    showResult(result);
    push();
  };
  $('bTel').onclick = openPhone;
  $('bHen').onclick = game.callHenrik;
  $('bShop').onclick = openShop;
  $('bPause').onclick = openPause;
  $('bSnd').onclick = () => {
    S.snd = S.snd ? 0 : 1;
    unlockAudio();
    updateSound();
    state.save();
  };
  $('bGo').onclick = () => {
    unlockAudio();
    $('dStart').close();
    if (!S.st.load) toast('سلام دایی! اول روی «عرق کشمش» بزن تا دیگ گرم شود.', 5000);
  };
  $('bNew').onclick = () => {
    game.clearStreet();
    state.resetState();
    resize();
    $('bGo').click();
  };
  addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    state.save();
    openPause();
  });
}

/* ---- loop ---- */
let last = 0;
let sinceSave = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  if (G.run) {
    game.tick(dt);
    sinceSave += dt;
    if (sinceSave > 4) {
      sinceSave = 0;
      state.save();
    }
    updateHud();
  }
  drawScene();
  requestAnimationFrame(frame);
}

/** Shows the loaded game: at the start and when another one came from the server. */
function showLoaded() {
  const played = S.st.load > 0;
  $('bNew').hidden = !played;
  $('bGo').textContent = played ? `ادامه از مرحله‌ی ${fa(S.day)}` : 'درِ خانه را باز کن';
  updateModes();
  updateSound();
  resize();
}
function start(data) {
  state.loadState(data?.save || state.stored());
  showLoaded();
  new ResizeObserver(resize).observe($('stage'));
  document.fonts.ready.then(paintBackground);
  drawPoster($('stPic'));
  show('dStart');
  setupSync(() => {
    game.clearStreet();
    showLoaded();
    paintBackground();
  });
  requestAnimationFrame(frame);
}

wire();
setupPwa(openPause);
/** For the tests in tests/. */
window.keri = { G, L, game, works, state, resize, updateHud };
/* claude.ai hosts a copy of the page; it hands the state over when the page is updated. */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ save: S }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
