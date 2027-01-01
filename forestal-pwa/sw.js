/* Control Forestal MX · service worker — app shell offline + teselas satelitales */
const CACHE = 'controlforestal-v102';
const TILE_CACHE = 'rodal-tiles-v1';
const ASSETS = [
  './',
  './index.html',
  './informe.html',
  './informe-xlsx.js',
  './cloud-config.json',
  './styles.css?v=3.54',
  './biodiversidad-arte.js',
  './biodiversidad-especies.js',
  './biodiversidad-especies-mamiferos.js',
  './biodiversidad-especies-reptiles.js',
  './biodiversidad-geo.js',
  './nom059-2026-norma.js',
  './nom059-2026-especies.js',
  './guia-arte.js',
  './umafor-geo.js',
  './manejo-forestal.js',
  './manejo-arte.js',
  './usuarios.js',
  './rutas-offline.js',
  './guia-ambiental.js?v=3.54',
  './guia-ambiental-arte.js?v=3.54',
  './biodiversidad-esquemas.js?v=3.54',
  './geoportal.js?v=3.54',
  './app.js?v=3.54',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
  './vendor/leaflet/images/marker-icon.png',
  './vendor/leaflet/images/marker-icon-2x.png',
  './vendor/leaflet/images/marker-shadow.png',
  './vendor/leaflet/images/layers.png',
  './vendor/leaflet/images/layers-2x.png',
  './vendor/shpjs/jszip.min.js',
  './vendor/shpjs/shp.min.js',
  './vendor/polygon-clipping.min.js',
  './vendor/jsqr/jsQR.js',
  './vendor/pdfjs/pdf.min.js',
  './vendor/pdfjs/pdf.worker.min.js',
  './vendor/offline/manifest.json',
  './plantillas/plantilla_rodales_shp.zip',
  './plantillas/LEEME.txt'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* Guarda cada recurso por separado: si uno falla, la app sigue instalándose. */
    await Promise.all(ASSETS.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res && (res.ok || res.type === 'opaque')) await cache.put(url, res);
      } catch (e) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== TILE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Teselas satelitales: se sirven desde la caché de mapas si existen.
     La descarga explícita desde la app llena esta caché. */
  if (url.hostname === 'server.arcgisonline.com' ||
      url.hostname === 'tile.openstreetmap.org' ||
      url.hostname.endsWith('tile.opentopomap.org') ||
      url.hostname === 'tiles.maps.eox.at') {
    event.respondWith(
      caches.open(TILE_CACHE).then((cache) =>
        cache.match(req).then((hit) => hit || fetch(req))
      )
    );
    return;
  }

  if (url.origin !== location.origin) return;

  /* Los archivos fuente del mosaico de ejemplo se usan una sola vez para
     sembrar la caché de teselas; no se duplican en la caché de la app. */
  if (url.pathname.includes('/vendor/offline/tiles/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => {
          if (hit) return hit;
          /* El informe se abre con parámetros (?predio=…&rodal=…): si esa URL
             exacta no está en caché, se sirve el informe base. */
          if (url.pathname.endsWith('/informe.html')) return caches.match('./informe.html');
          return caches.match('./index.html');
        }))
    );
    return;
  }

  /* Código principal de la app: primero red para recibir correcciones sin esperar
     a que se actualice el service worker; la caché queda como respaldo offline. */
  if (/\/(app\.js|styles\.css)$/.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true })))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
