// 通信がなくても開けるように、画面の部品だけを端末に置く（学習の記録には触らない）
const C='sugaku-app-1d5777fd',F=["./", "manifest.webmanifest", "icon-180.png", "icon-512.png", "fonts/round-500.woff2", "fonts/round-800.woff2", "fonts/latin-400.woff2", "fonts/latin-700.woff2", "katex/katex.min.js", "katex/katex.min.css", "katex/fonts/KaTeX_AMS-Regular.woff2", "katex/fonts/KaTeX_Caligraphic-Bold.woff2", "katex/fonts/KaTeX_Caligraphic-Regular.woff2", "katex/fonts/KaTeX_Fraktur-Bold.woff2", "katex/fonts/KaTeX_Fraktur-Regular.woff2", "katex/fonts/KaTeX_Main-Bold.woff2", "katex/fonts/KaTeX_Main-BoldItalic.woff2", "katex/fonts/KaTeX_Main-Italic.woff2", "katex/fonts/KaTeX_Main-Regular.woff2", "katex/fonts/KaTeX_Math-BoldItalic.woff2", "katex/fonts/KaTeX_Math-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Bold.woff2", "katex/fonts/KaTeX_SansSerif-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Regular.woff2", "katex/fonts/KaTeX_Script-Regular.woff2", "katex/fonts/KaTeX_Size1-Regular.woff2", "katex/fonts/KaTeX_Size2-Regular.woff2", "katex/fonts/KaTeX_Size3-Regular.woff2", "katex/fonts/KaTeX_Size4-Regular.woff2", "katex/fonts/KaTeX_Typewriter-Regular.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sugaku-app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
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
