const APP_VERSION="1.5.0";
const CACHE_NAME=`my-planner-v${APP_VERSION}`;
const CACHE_PREFIX="my-planner-";
const FILES_TO_CACHE=["./","./index.html","./style.css","./manifest.json","./icons/icon-192.png","./icons/icon-512.png"];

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
  // Old app-shell caches are intentionally kept until the new version's release notes are acknowledged.
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith(
    caches.open(CACHE_NAME).then(async cache=>{
      const cached=await cache.match(event.request);
      if(cached)return cached;
      try{
        const response=await fetch(event.request);
        if(response&&response.ok)await cache.put(event.request,response.clone());
        return response;
      }catch(error){
        if(event.request.mode==="navigate"){
          return (await cache.match("./index.html"))||(await caches.match("./index.html"));
        }
        throw error;
      }
    })
  );
});
