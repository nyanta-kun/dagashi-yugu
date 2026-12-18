// Service Worker の雛形。ビルド後に scripts/gen-sw.mjs が VERSION と FILES を書き込む（設計書 8 章）
const PREFIX = 'dagashi-yugu-';
const VERSION = "2a682bcf21be";
const FILES = ["./","./CREDITS.txt","./assets/index-CB2q5JUp.css","./assets/index-Dv19uadj.js","./assets/view-Dv0WTDWe.js","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./img/mike-bitter.jpg","./img/mike-cheer.jpg","./img/mike-kyoton.jpg","./img/mike-ready.jpg","./img/mike-sleepy.jpg","./img/mike-surprised.jpg","./img/mike-wait.jpg","./img/nyanta-bitter.jpg","./img/nyanta-cheer.jpg","./img/nyanta-kyoton.jpg","./img/nyanta-ready.jpg","./img/nyanta-sleepy.jpg","./img/nyanta-surprised.jpg","./img/nyanta-wait.jpg","./img/shelf-covered.png","./img/shelf-janken.png","./img/shop-back.jpg","./index.html","./manifest.webmanifest","./robots.txt","./sfx/voice-aikode.m4a","./sfx/voice-janken.m4a","./sfx/voice-pon.m4a","./sfx/voice-sho.m4a"];
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // 待機させる。入れ替えは利用者が「ひらきなおす」を押したとき（skipWaiting のメッセージ）
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // 自分の接頭辞の古いものだけ消す。同じオリジンのほかのサイトのキャッシュは触らない
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html', { ignoreVary: true });
        if (shell) return shell;
      }
      return fetch(req);
    }),
  );
});
