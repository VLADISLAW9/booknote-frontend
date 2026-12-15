const CACHE_NAME = 'booknote-static-v1';
const OFFLINE_PAGE = '/offline.html';
const ASSETS = [
  OFFLINE_PAGE,
  '/booknote-192.png',
  '/booknote-512.png',
  '/booknote-180.png',
  '/google-g.svg',
  '/book-cover.svg'
];

globalThis.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

globalThis.addEventListener('activate', (event) => {
  event.waitUntil(activate());
});

async function activate() {
  const keys = await caches.keys();
  const outdated = keys.filter((key) => key.startsWith('booknote-static-') && key !== CACHE_NAME);
  await Promise.all(outdated.map((key) => caches.delete(key)));
  await globalThis.clients.claim();
}

globalThis.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== globalThis.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_PAGE, { cacheName: CACHE_NAME }))
    );
  } else if (ASSETS.includes(url.pathname) && !url.search) {
    event.respondWith(
      caches
        .match(request, { cacheName: CACHE_NAME })
        .then((response) => response || fetch(request))
    );
  }
});
