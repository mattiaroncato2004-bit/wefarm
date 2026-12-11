/* WeFarm service worker.
   Network first for every request to this site, revalidated with the server each time, so a new version
   shows up on the next load. The cached copy is used only when the network fails (offline).
   Cross-origin requests (Stellar Horizon, fonts, map tiles) are not touched and never cached. */
const V='wefarm-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./wfqr.js','./vendor/qrcode.js','./vendor/jsQR.js','./avatar.png','./meme.html',
 './icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const nav=r.mode==='navigate';
 e.respondWith(fetch(nav?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):new Request(r,{cache:'no-cache'})).then(res=>{
   if(res.status===200&&res.type==='basic'){const c=res.clone();e.waitUntil(caches.open(V).then(ca=>ca.put(r,c)).catch(()=>{}))}
   return nav&&res.redirected?Response.redirect(res.url):res})
  .catch(()=>caches.match(r,{ignoreSearch:nav}).then(m=>m||(nav?caches.match('./index.html'):null)).then(m=>m||Response.error())))});
