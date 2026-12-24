// النت الأول دايمًا، فالتحديثات والريفرش بيجيبوا أحدث نسخة. النسخة المحفوظة بتشتغل بس لو مفيش نت.
const C='czy-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const k=u.origin+u.pathname;
 e.respondWith((async()=>{const c=await caches.open(C);try{const r=await fetch(u.href,{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(k,r.clone()));return r}catch(x){const r=await c.match(k);if(r)return r;throw x}})());
});
