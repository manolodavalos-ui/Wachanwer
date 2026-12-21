// Guarda la app completa para usarla sin internet.
// Al publicar cambios, sube el número de VERSION: los equipos mostrarán "Hay una versión nueva".
const VERSION = 'wachanwer-4';
const FILES = [
  './', 'index.html', 'manifest.json', 'css/app.css',
  'js/app.js', 'js/core.js', 'js/session.js', 'js/speech.js',
  'data/units1.js', 'data/units2.js', 'data/extra.js', 'data/glossary.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/mask-512.png', 'icons/apple-180.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('wachanwer-') && !k.startsWith('wachanwer-kids-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'activar') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const { request: r } = e;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })) || fetch(r)));
});
