const V='gym-deo-v14',SHELL=['./','index.html','style.css','manifest.json','icon.svg','js/app.js','js/util.js','js/data.js','js/store.js'];
const OK=['www.gstatic.com','cdn.jsdelivr.net','fonts.googleapis.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||(u.origin!==location.origin&&!OK.includes(u.hostname)))return;
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)caches.open(V).then(c=>c.put(r,res.clone()));return res}).catch(()=>hit);return u.origin===location.origin?net:(hit||net)}))});
