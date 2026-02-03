
const CACHE_NAME = 'zinciri-kir-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './script.js',
  './manifest.json',
  './sw.js',
  'https://cdn.tailwindcss.com', // Tailwind CDN desteği
  './lang/cn.json',
  './lang/de.json',
  './lang/en.json',
  './lang/es.json',
  './lang/fr.json',
  './lang/in.json',
  './lang/ir.json',
  './lang/it.json',
  './lang/jp.json',
  './lang/kr.json',
  './lang/ku.json',
  './lang/pt.json',
  './lang/sa.json',
  './lang/tr.json',
  './tasks.json',
  './logo.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
