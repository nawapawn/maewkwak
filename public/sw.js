const STATIC_CACHE = 'maewkwak-static-v2';
const SHARE_CACHE = 'maewkwak-share-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== SHARE_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Intercept PWA Share Target POST /share-target
  if (event.request.method === 'POST' && url.pathname === '/share-target') {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const files = formData.getAll('slips');
          const cache = await caches.open(SHARE_CACHE);
          const keys = [];
          for (let i = 0; i < files.length; i++) {
            const f = files[i];
            if (f && typeof f === 'object' && 'arrayBuffer' in f) {
              const key = `/__shared_slip_${Date.now()}_${i}`;
              const buf = await f.arrayBuffer();
              await cache.put(
                key,
                new Response(buf, {
                  headers: {
                    'Content-Type': f.type || 'image/jpeg',
                    'X-Slip-Name': encodeURIComponent(f.name || `slip_${i}.jpg`),
                  },
                })
              );
              keys.push(key);
            }
          }
          if (keys.length > 0) {
            await cache.put('/__shared_manifest', new Response(JSON.stringify(keys), {
              headers: { 'Content-Type': 'application/json' },
            }));
          }
        } catch {
          // ignore malformed share payload
        }
        return Response.redirect('/?shared=1', 303);
      })()
    );
    return;
  }

  if (event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML pages, cache-first for hashed static assets
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match('/')))
    );
    return;
  }

  if (url.pathname.startsWith('/_astro/') || url.pathname.endsWith('.svg')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(event.request, clone));
          return res;
        });
      })
    );
  }
});
