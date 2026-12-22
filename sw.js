// Mode hors ligne : l'app s'ouvre même sans réseau.
// Change VERSION à chaque mise à jour pour forcer le rafraîchissement du cache.
const VERSION = 'wallet-v3';
const DESIGNS = ['eliteorrose', 'eliteplatine', 'neonpalm', 'neonrose', 'neonsunset', 'rougeblanc',
  'rougediamant', 'rougesombre', 'wallacier', 'wallmarbre', 'wallnuit'];
const ASSETS = ['./', './index.html', './style.css', './app.js', './catalogue.js', './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  ...DESIGNS.map(d => `./cartes/${d}.jpg`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
