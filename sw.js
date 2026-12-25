const PREFIX = 'matchmaker-cloud-310:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v2';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event=>{
 const r=event.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const asset=ASSETS.find(a=>new URL(a,scope).pathname===u.pathname);
 if(!asset)return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);const key=new URL(asset,scope).href;
 if(r.mode==='navigate'){try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)await c.put(key,res.clone()).catch(()=>{});return res}catch(e){return await c.match(key)||await c.match(new URL('./index.html',scope).href)||Response.error()}}
 return await c.match(key)||fetch(r);
 })());
});
