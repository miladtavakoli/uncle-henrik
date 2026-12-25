/* Makes the installed game open at once and without a network.
 * The Docker build replaces the stamp below with a hash of all files. A stamped version is served from the phone;
 * when a deploy changes the stamp, the new version is downloaded in the background and used from the next start.
 * Without a stamp (local work) the network always wins and the cache is only the fallback. */
const BUILD = '__BUILD__';
const STAMPED = !BUILD.startsWith('__');
const CACHE = 'keri-' + BUILD;
const FILES = [
  './',
  'manifest.webmanifest',
  ...['fonts', 'base', 'game', 'dialogs'].map((f) => `css/${f}.css`),
  ...[
    'main',
    'audio',
    'cast',
    'config',
    'dialogs',
    'effects',
    'game',
    'hud',
    'icons',
    'layout',
    'orders',
    'pwa',
    'shop',
    'state',
    'story',
    'supplies',
    'sync',
    'util',
    'works',
  ].map((f) => `js/${f}.js`),
  ...['cellar', 'kit', 'machines', 'outfit', 'people', 'poster', 'scene', 'street', 'vehicles'].map((f) => `js/draw/${f}.js`),
  ...['lalezar', 'vazirmatn', 'noto-serif-armenian'].map((f) => `assets/fonts/${f}.woff2`),
  'assets/icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  const clean = caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))));
  e.waitUntil(clean.then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin || new URL(request.url).pathname.includes('/api/')) return;
  e.respondWith(answer(request));
});
async function answer(request) {
  const cache = await caches.open(CACHE);
  const page = request.mode === 'navigate' && /\/(index\.html)?$/.test(new URL(request.url).pathname);
  const saved = () => cache.match(page ? './' : request, { ignoreSearch: true });
  if (STAMPED) return (await saved()) || fetch(request);
  try {
    return await fetch(request);
  } catch (error) {
    const copy = await saved();
    if (copy) return copy;
    throw error;
  }
}
