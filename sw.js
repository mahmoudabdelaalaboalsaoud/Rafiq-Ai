// Service Worker بسيط: بيخلّي التطبيق يتثبّت، وبيفتح آخر نسخة اتحمّلت لو النت فصل.
// الاستراتيجية "الشبكة الأول": دايمًا بيجيب أحدث نسخة من النت، فتحديثات الموقع بتظهر فورًا
// ومفيش خطر إن حد يفضل شايف نسخة قديمة. بيانات Firebase والخطوط مش بتتخزّن هنا.
const CACHE = 'carzan-shell-v10';
const SHELL = ['./','index.html','css/style.css','js/core.js','js/prices-data.js','js/engine.js','js/chat.js','js/share-image.js','js/home.js','js/agent-data.js','js/agent.js','js/agent-insights.js','js/agent-frame.js','js/agent-admin.js','js/install.js','js/admin.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];

self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', (e)=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', (e)=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return; // Firebase / خطوط جوجل / أي مصدر خارجي: من غير تدخل
  e.respondWith(
    fetch(req).then(res=>{
      if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
      return res;
    }).catch(()=>caches.match(req).then(r=> r || caches.match('index.html')))
  );
});
