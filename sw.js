const version = '20261231c';
const prefix = 'cd-2027-';
const nameCache = prefix + version;
const url = path => new URL(path, self.registration.scope).href;
const home = url('./');
const files = ['./','./manifest.webmanifest','./mei-180.png','./mei-192.png','./mei-512.png', ...['face','wave','walk','win'].map(x=>'./mei-'+x+'.webp'),
  ...['data.js','map-engine.js','ui.js','styles.css'].map(x=>'./'+x+'?v='+version)].map(url);
self.oninstall = e => e.waitUntil((async()=>{
  const c = await caches.open(nameCache);
  await c.addAll(files.map(x=>new Request(x,{cache:'reload'})));
  if (!(await (await c.match(home)).text()).includes('ui.js?v='+version)) throw Error('version mismatch');
})());
self.onactivate = e=>e.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==nameCache).map(k=>caches.delete(k)));
  await clients.claim();
})());
self.onmessage = e=>{
  if(e.data==='update') e.waitUntil(self.skipWaiting());
  if(e.data==='check') e.waitUntil((async()=>{
    const c=await caches.open(nameCache);
    e.ports[0].postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean) ? version : '');
  })());
};
self.onfetch=e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  const key=r.mode==='navigate'&&[home,url('index.html')].includes(u.origin+u.pathname)?home:r.url;
  if(!files.includes(key))return;
  e.respondWith((async()=>{
    const c=await caches.open(nameCache);
    const found=await c.match(key);
    if(found)return found;
    const res=await fetch(r);
    if(res.ok && (key!==home || (await res.clone().text()).includes('ui.js?v='+version)))await c.put(key,res.clone());
    return res;
  })());
};
self.onpush=e=>e.waitUntil((async()=>{
  const m=e.data.json();
  await self.registration.showNotification('小美随行 · '+m.title,{body:m.body,icon:url('mei-192.png'),tag:'trip-'+m.id,data:m.id});
})());
self.onnotificationclick=e=>{
  e.notification.close();
  const target=url('./#reminders');
  e.waitUntil((async()=>{
    for(const win of await clients.matchAll({type:'window'})){
      if(win.url.startsWith(home)){win.postMessage('reminders');return win.focus()}
    }
    return clients.openWindow(target);
  })());
};
