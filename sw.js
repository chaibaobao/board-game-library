const version='chaiball-v10'
self.addEventListener('install',e=>e.waitUntil((async()=>{
const cache=await caches.open(version),r=await fetch('games.json',{cache:'reload'}),games=await r.json()
await cache.addAll(['./','index.html','style.css','app.js','manage.js','zip.js','games.json',...new Set(games.map(x=>x.cover).filter(Boolean))].map(path=>new Request(path,{cache:'reload'})))
await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('chaiball-')&&k!==version)await caches.delete(k);await clients.claim()})()))
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))})
