// sw.js — 오프라인용 앱 껍데기 캐시. 문제 데이터는 주소 # 뒤에 있어 서버에 가지 않는다.
// v0.5.1(12/15): '네트워크 먼저' 방식 — 인터넷이 되면 항상 새 파일을 받고(받은 것은 캐시에 저장),
//   인터넷이 안 될 때만 저장본을 연다. 카카오톡 안 브라우저 등에서 옛 화면이 계속 뜨던 문제 대응.
//   배포할 때마다 CACHE 이름과 rules.json app_version을 함께 올릴 것.
const CACHE = 'ttak-v0.10.2';
const SHELL = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'assets/ui/start.jpg', 'assets/ui/isl0.jpg', 'assets/ui/isl1.jpg', 'assets/ui/isl2.jpg', 'assets/ui/buddy/face.svg', 'assets/ui/buddy/hi.svg', 'assets/ui/buddy/wow.svg', 'assets/ui/buddy/yawn.svg', 'assets/ui/buddy/sleep.svg', 'assets/ui/fail.jpg', 'assets/ui/success_top.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/assets\/voice\//.test(e.request.url)) { // 목소리는 한 번 받으면 그 판 안에서는 다시 받지 않는다(바로 들리게)
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request.url).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
    return;
  }
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
