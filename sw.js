// Pokazuje aplikację od razu z pamięci i w tle pobiera nowszą wersję. Notowań nie zapisuje.
const C='dywergencja-4',F=['./','manifest.webmanifest','ikona-512.png','archivo.woff2','archivo-pl.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.json'))return;
  e.respondWith(caches.open(C).then(async c=>{const k=e.request.mode==='navigate'?'./':e.request,h=await c.match(k),n=fetch(e.request.mode==='navigate'?new Request('./',{cache:'no-cache'}):e.request).then(r=>{if(r.ok)c.put(k,r.clone());return r});if(h){e.waitUntil(n.catch(()=>{}));return h}return n}))});
