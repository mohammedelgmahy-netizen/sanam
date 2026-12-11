// the page itself always comes fresh from the network (the phone's copy is only for offline); icons and libraries open from the copy
const C="sanam-v33",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sanam-")&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.hostname.endsWith("supabase.co"))return;
  const mine=u.origin===location.origin&&u.pathname.startsWith(new URL("./",location).pathname);
  if(!mine&&!/cdn|fonts/.test(u.hostname))return;
  const page=mine&&(e.request.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname));
  if(page){e.respondWith(caches.open(C).then(async c=>{try{const r=await Promise.race([fetch(new Request(e.request,{cache:"no-store"})),new Promise((_,j)=>setTimeout(()=>j(0),4000))]);if(r.ok)c.put("index.html",r.clone());return r}
    catch(x){return (await c.match(e.request,{ignoreSearch:true}))||(await c.match("index.html"))||fetch(e.request)}}));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:mine});
    const net=fetch(mine?new Request(e.request,{cache:"no-cache"}):e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r}).catch(()=>hit);
    if(hit){e.waitUntil(net);return hit}return net}))});
