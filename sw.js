/* Offline shell for the game. The build script rewrites wasl-e0564d6ed7, e0564d6ed7 and
   ["./", "./NotoSansArabic-Bold-KFENKI76.ttf", "./NotoSansArabic-Regular-2CVCRAMG.ttf", "./app.css?v=e0564d6ed7", "./app.js?v=e0564d6ed7", "./audio/engine-loop.mp3", "./audio/engine-start.mp3", "./cars/sedan.glb", "./cars/van.glb", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./tex/brick_col.jpg", "./tex/brick_nrm.jpg", "./tex/brick_rgh.jpg", "./tex/concrete_col.jpg", "./tex/concrete_nrm.jpg", "./tex/concrete_rgh.jpg", "./tex/plaster_g_col.jpg", "./tex/plaster_g_nrm.jpg", "./tex/plaster_g_rgh.jpg", "./tex/plaster_y_col.jpg", "./tex/plaster_y_nrm.jpg", "./tex/plaster_y_rgh.jpg", "./tex/road_col.jpg", "./tex/road_nrm.jpg", "./tex/road_rgh.jpg", "./tex/stucco_col.jpg", "./tex/stucco_nrm.jpg", "./tex/stucco_rgh.jpg", "./tex/walk_col.jpg", "./tex/walk_nrm.jpg", "./tex/walk_rgh.jpg"] on every deploy.

   The rule that matters: a page and the JS/CSS it runs must be the same build.
   app.js and app.css are requested with ?v=<build id>, so a new shell asks for
   URLs that cannot be in an older cache. On top of that this worker only answers
   a versioned asset request when the version in the URL is this worker's build,
   and it deletes every other cache on activate. So the worst case is a failed
   request, never a fresh shell running old code. */
const CACHE = 'wasl-aa06c8d7d5';
const BUILD = 'aa06c8d7d5';
const ASSETS = ["./", "./NotoSansArabic-Bold-KFENKI76.ttf", "./NotoSansArabic-Regular-2CVCRAMG.ttf", "./app.css?v=aa06c8d7d5", "./app.js?v=aa06c8d7d5", "./audio/engine-loop.mp3", "./audio/engine-start.mp3", "./cars/sedan.glb", "./cars/van.glb", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./index.html", "./manifest.webmanifest", "./sky/sky.jpg", "./tex/brick_col.jpg", "./tex/brick_nrm.jpg", "./tex/brick_rgh.jpg", "./tex/concrete_col.jpg", "./tex/concrete_nrm.jpg", "./tex/concrete_rgh.jpg", "./tex/plaster_g_col.jpg", "./tex/plaster_g_nrm.jpg", "./tex/plaster_g_rgh.jpg", "./tex/plaster_y_col.jpg", "./tex/plaster_y_nrm.jpg", "./tex/plaster_y_rgh.jpg", "./tex/road_col.jpg", "./tex/road_nrm.jpg", "./tex/road_rgh.jpg", "./tex/stucco_col.jpg", "./tex/stucco_nrm.jpg", "./tex/stucco_rgh.jpg", "./tex/walk_col.jpg", "./tex/walk_nrm.jpg", "./tex/walk_rgh.jpg"];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        // The shell always comes from the network when there is one, so a deploy is
        // picked up on the next load; the cached copy is only for offline.
        event.respondWith(
            fetch(request, { cache: 'no-cache' })
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
                    return response;
                })
                .catch(() => caches.match('./index.html')),
        );
        return;
    }

    // Versioned bundle assets: only this build's URLs are served from this cache.
    if (/\/app\.(js|css)$/.test(url.pathname)) {
        if (url.searchParams.get('v') !== BUILD) {
            event.respondWith(fetch(request));
            return;
        }
        event.respondWith(
            caches.match(request).then((hit) => hit || fetch(request).then((response) => {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                }
                return response;
            })),
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((hit) => {
            if (hit) return hit;
            return fetch(request).then((response) => {
                if (response.ok && response.type === 'basic') {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy));
                }
                return response;
            });
        }),
    );
});
