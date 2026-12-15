// sw.js — 오프라인용 앱 껍데기 캐시. 문제 데이터는 주소 # 뒤에 있어 서버에 가지 않는다.
// v0.4.1(12/15): 설치 때 브라우저 HTTP 캐시를 건너뛰고(cache:'reload') 새 파일을 받도록 수정.
//   배포 직후 10분 안에 열면 옛 app.js가 새 캐시 이름으로 저장되어 새 버전이 안 보이던 문제 대응.
//   앞으로 배포할 때마다 CACHE 이름의 버전을 반드시 올릴 것.
const CACHE = 'ttak-v0.5.0';
const SHELL = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'assets/ui/start.jpg', 'assets/ui/isl0.jpg', 'assets/ui/isl1.jpg', 'assets/ui/isl2.jpg', 'assets/ui/mascot.jpg', 'assets/ui/fail.jpg', 'assets/ui/success_top.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
