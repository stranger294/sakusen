// 通信がなくても開けるように、画面の部品だけを端末に置く（学習の記録には触らない）
const C='yomitori-app-bf2f4167',F=["./", "manifest.webmanifest", "icon-180.png", "icon-512.png", "fonts/round-500.woff2", "fonts/round-800.woff2", "fonts/round-latin-500.woff2", "fonts/round-latin-800.woff2", "fonts/klee-600.woff2", "fonts/klee-num.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('yomitori-app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const cached=(r,o)=>caches.open(C).then(c=>c.match(r,o));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // 画面は新しいものを優先し、つながらない・遅いときは端末に置いたものを使う
  if(r.mode==='navigate'){
    const net=fetch(r.url,{cache:'no-cache'}).then(x=>x.ok?x:Promise.reject());
    e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>cached('./').then(x=>x||net)));return;
  }
  e.respondWith(cached(r,{ignoreSearch:true}).then(x=>x||fetch(r)));
});
