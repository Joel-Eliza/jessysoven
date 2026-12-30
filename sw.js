// Keeps photos and fonts on the device: shows the saved copy at once, then quietly checks for a newer one.
const C='photos-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
if(e.request.method!=='GET'||u.origin!==location.origin||!/^\/(img|fonts)\//.test(u.pathname))return;
e.respondWith(caches.open(C).then(async c=>{const old=await c.match(e.request);
const fresh=fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone()).catch(()=>{});return r});
if(old){e.waitUntil(fresh.catch(()=>{}));return old}return fresh}))});
