const C='fin-v11',CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='fin-data').map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
// aviso em segundo plano (Android, app instalado): o navegador decide o horário
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
async function avisar(){const c=await caches.open('fin-data');const t=hoje();
  const last=await c.match('last');if(last&&await last.text()===t)return;
  const r=await c.match('reminders.json');if(!r)return;const L=(await r.json()).filter(x=>x.d===t);if(!L.length)return;
  await self.registration.showNotification('Lembretes de hoje',{body:L.map(x=>x.t).join('\n'),icon:'icon-192.png',tag:'hoje'});
  await c.put('last',new Response(t))}
self.addEventListener('periodicsync',e=>{if(e.tag==='lembretes')e.waitUntil(avisar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():clients.openWindow('./')))});
