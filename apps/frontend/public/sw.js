const VERSION = new URL(globalThis.location.href).searchParams.get('v') || 'local';
const CACHE_NAME = `booknote-static-${VERSION}`;
const SHELL = '/offline';
const ASSETS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/booknote-192.png',
  '/booknote-512.png',
  '/booknote-180.png',
  '/google-g.svg',
  '/tarot-back.svg',
  '/book-cover.svg'
];

async function installShell() {
  const cache = await caches.open(CACHE_NAME);
  const response = await fetch(SHELL, { cache: 'reload', redirect: 'error' });
  if (!response.ok) throw new Error('Offline shell unavailable');
  const html = await response.clone().text();
  const chunks = new Set(html.match(/\/_next\/static\/[\w.~/-]+\.(?:js|css|woff2)/g));
  if (!chunks.size) throw new Error('No offline assets');
  await cache.addAll([...ASSETS, ...chunks]);
  await cache.put(SHELL, response);
}

globalThis.addEventListener('install', (event) => {
  event.waitUntil(installShell());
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

async function navigate(request, path) {
  const library = /^\/(?:books|deck|profile|offline)(?:\/|$)/.test(path);
  const controller = new AbortController();
  const timeout = library && setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.status < 500) return response;
  } catch {
    // Only the generic shell is stored. Private HTML and API responses never enter Cache Storage.
  } finally {
    if (timeout) clearTimeout(timeout);
  }
  const cache = await caches.open(CACHE_NAME);
  if (library) {
    const shell = await cache.match(SHELL, { ignoreVary: true });
    if (shell) return shell;
  }
  return (await cache.match('/offline.html')) || Response.error();
}

globalThis.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== globalThis.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(navigate(request, url.pathname));
  } else if (url.pathname.startsWith('/_next/static/') || ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches
        .match(url.pathname, { cacheName: CACHE_NAME })
        .then((response) => response || fetch(request))
    );
  }
});
