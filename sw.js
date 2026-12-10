const CACHE_NAME = 'monoxerx-cache-v2';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json'
];

// インストール時：新しいservice workerをすぐ有効化の対象にする
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

// 有効化時：古いバージョンのキャッシュを削除し、すぐにページを制御下に置く
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// フェッチ時：まずネットワークから最新を取得し、取得できたときだけキャッシュを更新。
// オフライン時など取得できない場合のみキャッシュを使う（＝常に最新が優先される）
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
