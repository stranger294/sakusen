// 通信がなくても開けるように、画面の部品だけを端末に置く（記録には触らない）
const C='sangyo-app-d54383f3', F=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png", "fonts/japanese-500.woff2", "fonts/japanese-700.woff2", "fonts/japanese-800.woff2", "fonts/latin-500.woff2", "fonts/latin-700.woff2", "fonts/latin-800.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sangyo-app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
