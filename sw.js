const C="vtz-v105";const A=["./","index.html","manifest.json","icon-192.png","icon-512.png","icon-180.png","lf/leaflet.js","lf/leaflet.css"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{credentials:"include"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Mở ngay từ cache, cập nhật ngầm khi có mạng.
// Chỉ lưu phản hồi thật của app: bỏ qua trang đăng nhập Cloudflare Access (redirect) để không ghi đè app.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  /* Trang chính và manifest: lấy bản mới trên mạng trước (tối đa 3 giây), mất mạng thì dùng bản đã lưu */
  if(e.request.mode==="navigate"||/manifest\.json$/.test(u.pathname)){
    e.respondWith(caches.open(C).then(c=>{const net=fetch(e.request,{credentials:"include",cache:"no-store"}).then(n=>{if(n.ok&&!n.redirected&&n.type==="basic")c.put(e.request,n.clone());return n});
      return Promise.race([net,new Promise((_,rj)=>setTimeout(rj,3000))]).catch(()=>c.match(e.request,{ignoreSearch:true}).then(r=>r||net))}));return}
  e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>{
    const f=fetch(e.request,{credentials:"include"}).then(n=>{if(n.ok&&!n.redirected&&n.type==="basic")c.put(e.request,n.clone());return r&&(n.redirected||!n.ok)?r:n}).catch(()=>r);
    return r||f})))});
