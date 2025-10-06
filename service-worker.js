const CACHE_NAME = 'Website-v1';
const urlsToCache = [
  './',
  './index.html',
  './contact.html',
  './about.html',
  './offline.html',
  './style.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './foto/foto-profil.jpg' // pastikan file diganti sesuai ini
];

// ============================
// Install Event - cache aset statis
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ Cache dibuka dan file di-cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// ============================
// Activate Event - hapus cache lama
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑 Menghapus cache lama:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ============================
// Fetch Event - Cache First + Fallback Offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Jika ada di cache, return dari cache
        if (response) {
          return response;
        }

        // Clone request karena request hanya bisa dipakai sekali
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest)
          .then((response) => {
            // Cek validitas response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone response untuk cache
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Jika fetch gagal, fallback ke offline page
            return caches.match('./offline.html');
          });
      })
  );
});
