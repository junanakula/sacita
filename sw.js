/* Portal PWA: static shell only (including public URL config), never live data or transactions. */
const PREFIX='sacita-simple-portal:'+self.registration.scope+':';
const CACHE=PREFIX+'v2.6.1';
const items=['./','./index.html','./assets/portal.css','./assets/portal.js','./config.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(items)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!items.includes(r.url))return;
 if(r.mode==='navigate'||r.url.endsWith('/config.js')){e.respondWith(fetch(r).then(async res=>{if(res.ok)try{await (await caches.open(CACHE)).put(r,res.clone())}catch{};return res}).catch(()=>caches.match(r)));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r))));
});
