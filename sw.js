// Mode hors ligne + mises à jour immédiates.
// Change VERSION à chaque mise à jour.
const VERSION = 'wallet-v43';
const IMG = 'wallet-images'; // visuels des cartes venant de basecarte.com
// Portée : '/wallet-app/' sur GitHub Pages, '/wallet' sur basecarte.com (fichiers dans /wallet/)
const SCOPE = new URL(self.registration.scope).pathname;
const ROOT = SCOPE.endsWith('/') ? SCOPE : SCOPE + '/';
const FILES = ['index.html', 'style.css', 'app.js', 'catalogue.js', 'lib/lottie_light.min.js', 'lib/faceid.json', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'manifest-android.webmanifest', 'icons/android-192.png', 'icons/android-512.png', 'icons/android-logo.png', 'icons/android-maskable-512.png'];
const ASSETS = [SCOPE, ...FILES.map(f => ROOT + f)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMG).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Visuels Basecarte : depuis le cache s'ils y sont déjà, sinon téléchargés puis gardés.
  // (photo perso du client : même domaine que l'app, une photo ne change jamais)
  if ((url.origin === 'https://basecarte.com' && /^\/cartes\//.test(url.pathname))
    || (url.origin === location.origin && /^\/photo\/[0-9a-f]{32}\/carte\.jpg$/.test(url.pathname))) {
    e.respondWith(caches.open(IMG).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Seulement les fichiers de l'app : le reste du site (/compte/…, paiement) passe sans cache
  if (url.pathname !== SCOPE && !url.pathname.startsWith(ROOT)) return;

  // Fichiers de l'app : toujours la dernière version, le cache sert seulement hors ligne.
  // cache: 'no-cache' : on redemande toujours au serveur s'il y a plus récent (pas de copie vieille de 10 min).
  e.respondWith(fetch(new Request(url.href, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});
