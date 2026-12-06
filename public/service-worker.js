const CACHE_NAME='arasu-shell-v11';
const SHELL=['/','/admin','/manifest.webmanifest','/static/css/style.css','/static/js/search.js','/static/js/bill.js','/static/js/main.js','/static/js/admin.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==self.location.origin)return;
  if(url.pathname.startsWith('/api/'))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy))}return response}).catch(async()=>await caches.match(req)||await caches.match('/')));return;
  }
  if(url.pathname.startsWith('/static/')||url.pathname==='/manifest.webmanifest'){
    event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy))}return response}).catch(async()=>await caches.match(req)));}
});
