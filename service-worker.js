const CACHE="chatnest-v1";
const FILES=["/","/index.html","/manifest.json","/icon-192.png","/icon-512.png"];

self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});

self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});

// Network first, so new uploads show up. Cache is used when offline.
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  const ours=u.origin===location.origin&&!u.pathname.startsWith("/__/");
  const lib=u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"||(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"));
  if(r.method!=="GET"||!(ours||lib))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}
    return res;
  }).catch(async()=>(await caches.match(r))||(r.mode==="navigate"?caches.match("/index.html"):Response.error())));
});

self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("/")))});
