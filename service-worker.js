const APP_VERSION="1.9.14";
const CACHE_NAME=`my-planner-v${APP_VERSION}`;
const CACHE_PREFIX="my-planner-";
const FILES_TO_CACHE=["./","./index.html","./style.css","./manifest.json","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png","./guide/android-1.webp","./guide/android-2.webp","./guide/android-3.webp","./guide/android-4.webp","./guide/windows-1.webp","./guide/windows-2.webp","./guide/windows-3.webp","./guide/windows-4.webp","./guide/iphone-1.webp","./guide/iphone-2.webp","./guide/iphone-3.webp","./guide/iphone-4.webp","./guide/iphone-5.webp"];

self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(FILES_TO_CACHE)));
});

self.addEventListener("message",event=>{
  if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();
  if(event.data&&event.data.type==="GET_VERSION"&&event.ports&&event.ports[0]){
    event.ports[0].postMessage({version:APP_VERSION});
  }
});

self.addEventListener("activate",event=>{
  // Keep previous release caches until the release-notes dialog is acknowledged.
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).then(response=>{
      if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(async()=>{
      const currentCache=await caches.open(CACHE_NAME);
      return (await currentCache.match(event.request))||(await currentCache.match("./index.html"));
    }));
    return;
  }
  event.respondWith((async()=>{
    // IMPORTANT: never use global caches.match() here. It can return stale files
    // from an older release and prevent updated CSS/JS/assets from appearing.
    const currentCache=await caches.open(CACHE_NAME);
    const cached=await currentCache.match(event.request);
    if(cached)return cached;
    const response=await fetch(event.request);
    if(response&&response.ok){currentCache.put(event.request,response.clone());}
    return response;
  })());
});
