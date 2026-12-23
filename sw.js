// Guarda la app completa para usarla sin internet.
// Al publicar cambios, sube el número de VERSION (y APP_VERSION en js/core.js): los equipos mostrarán "Hay una versión nueva".
const VERSION = 'wachanwer-9';
// Las grabaciones van en su propio caché: se guardan al oírlas o al descargarlas en segundo plano.
const AUDIO = 'wachanwer-voz-1';
const FILES = [
  './', 'index.html', 'manifest.json', 'css/app.css',
  'js/app.js', 'js/core.js', 'js/session.js', 'js/speech.js', 'js/audiokey.js', 'js/art.js', 'audio/lista.js',
  'data/pre.js', 'data/a1a.js', 'data/a1b.js', 'data/extra.js', 'data/blocks.js', 'data/glossary.js',
  'fonts/fredoka.woff2', 'fonts/figtree.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/mask-512.png', 'icons/apple-180.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('wachanwer-') && !k.startsWith('wachanwer-kids-') && k !== VERSION && k !== AUDIO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'activar') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const { request: r } = e;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/audio\/[^/]+\.mp3$/.test(new URL(r.url).pathname)) {
    e.respondWith(caches.open(AUDIO).then(async (c) => (await c.match(r, { ignoreSearch: true })) || fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; })));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })) || fetch(r)));
});
