const CACHE_NAME = 'orrava-v1';
const urlsToCache = [
  '/',
  '/assets/index-e8ba7ed3.js',
  '/assets/index-7b1040ee.css',
  '/vite.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
