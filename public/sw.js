/* Offline support. Online the network always wins, so a deploy shows up at once; the cache is the fallback. */
const CACHE = 'keri-v1';
const FILES = [
  './',
  'manifest.webmanifest',
  ...['fonts', 'base', 'game', 'dialogs'].map((f) => `css/${f}.css`),
  ...['main', 'audio', 'cast', 'config', 'dialogs', 'effects', 'game', 'hud', 'icons', 'layout', 'orders', 'pwa', 'shop', 'state', 'util'].map(
    (f) => `js/${f}.js`,
  ),
  ...['cellar', 'kit', 'machines', 'outfit', 'people', 'poster', 'scene', 'street', 'vehicles'].map((f) => `js/draw/${f}.js`),
  ...['lalezar', 'vazirmatn', 'noto-serif-armenian'].map((f) => `assets/fonts/${f}.woff2`),
  'assets/icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener('activate', (e) => {
  const clean = caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))));
  e.waitUntil(clean.then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(answer(request));
});
async function answer(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    throw error;
  }
}
