const CACHE='tienganh0-v1.3.4',ACACHE='tienganh0-audio',AUDVER='19d66e0c';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==ACACHE).map(k=>caches.delete(k))))
  .then(()=>caches.open(ACACHE)).then(c=>c.keys().then(rs=>Promise.all(rs.filter(r=>new URL(r.url).searchParams.get('v')!==AUDVER).map(r=>c.delete(r)))))
  .then(()=>self.clients.claim()))});
function page(req){return new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
  const t=setTimeout(()=>caches.match('./index.html').then(fin),3500);
  fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp))}clearTimeout(t);fin(r)})
  .catch(()=>caches.match('./index.html').then(m=>{clearTimeout(t);fin(m||Response.error())}))})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'||/\/index\.html$/.test(new URL(r.url).pathname)){e.respondWith(page(r));return}
  const C=/\/audio\//.test(new URL(r.url).pathname)?ACACHE:CACHE;
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
