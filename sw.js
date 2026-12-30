const C='lxjm-shell-1',A='lxjm-app';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lxjm-')&&k!==C&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url); if(u.origin!==location.origin)return;
  if(u.pathname.includes('/app/')){ // opened pages live only in this phone's storage
    let p=u.pathname; if(p.endsWith('/'))p+='index.html';
    e.respondWith(caches.open(A).then(c=>c.match(p)).then(r=>r||(e.request.mode==='navigate'?Response.redirect(new URL(p.replace(/app\/.*/,''),u).href,302):new Response('',{status:404}))));return;}
  if(/\.bin$|version\.txt$/.test(u.pathname))return;
  e.respondWith(fetch(e.request).then(n=>{if(n.ok){const cp=n.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)));}return n}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||c.match('./index.html')))));
});
