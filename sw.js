/* AZATH0TH — Service Worker: офлайн ажиллагаа ба Web Push сануулга.
   SHELL ба VERSION-ийг tools/build-sw.py автоматаар шинэчилнэ. */
const VERSION='ac48674e0f';
const SHELL=["app/app.css", "app/core/actions.js", "app/core/ai.js", "app/core/constants.js", "app/core/events.js", "app/core/gate.js", "app/core/main.js", "app/core/media.js", "app/core/merge.js", "app/core/palette.js", "app/core/prefs.js", "app/core/publish.js", "app/core/router.js", "app/core/store.js", "app/core/sync-gist.js", "app/core/sync.js", "app/index.html", "app/modules/assistant.js", "app/modules/capsule.js", "app/modules/dream.js", "app/modules/export.js", "app/modules/fit.js", "app/modules/goals.js", "app/modules/habits.js", "app/modules/home.js", "app/modules/journal.js", "app/modules/life.js", "app/modules/links.js", "app/modules/moments.js", "app/modules/money.js", "app/modules/pages.js", "app/modules/people.js", "app/modules/search.js", "app/modules/settings.js", "app/modules/tasks.js", "app/modules/writing.js", "img/azathoth.webp", "img/bg-desktop.webp", "img/bg-mobile.webp", "img/ice/bg-desktop.webp", "img/ice/bg-mobile.webp", "img/ice/logo.webp", "img/ice/sigil.webp", "img/icons/app-192.png", "img/icons/app-512.png", "img/icons/app-apple-180.png", "img/icons/app-maskable-512.png", "img/icons/badge-96.png", "img/icons/favicon-64.png", "img/sigil.webp", "index.html", "manifest.webmanifest", "shared/art.js", "shared/config.js", "shared/fx.js", "shared/public.js", "shared/util.js", "vendor/leaflet/images/layers-2x.png", "vendor/leaflet/images/layers.png", "vendor/leaflet/images/marker-icon-2x.png", "vendor/leaflet/images/marker-icon.png", "vendor/leaflet/images/marker-shadow.png", "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js", "vendor/supabase.js"];
const CACHE='az-'+VERSION;
const BASE=new URL('./',self.location).href;
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
 await Promise.all(SHELL.map(f=>c.add(new Request(BASE+f,{cache:'reload'})).catch(()=>{})))})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('az-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
const SAME=u=>u.origin===self.location.origin;
const STATIC_X=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(!SAME(u)&&!STATIC_X.test(r.url))return; /* Supabase, API, газрын зургийн tile гэх мэт — шууд сүлжээгээр */
 if(r.mode==='navigate'){e.respondWith((async()=>{try{const n=await fetch(r);if(n.ok){const c=await caches.open(CACHE);e.waitUntil(c.put(r,n.clone()))}return n} /* 404, 5xx хуудсыг хадгалахгүй */
  catch(_){const c=await caches.open(CACHE);return (await c.match(r,{ignoreSearch:true}))||(await c.match(BASE+(u.pathname.includes('/app/')?'app/index.html':'index.html')))||Response.error()}})());return}
 e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(r,{ignoreSearch:!STATIC_X.test(r.url)});
  const net=fetch(r).then(n=>{if(n&&(n.ok||n.type==='opaque'))c.put(r,n.clone());return n}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}return (await net)||Response.error()})())});
/* ---- Web Push ---- */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
 e.waitUntil(self.registration.showNotification(d.title||'AZATH0TH',{body:d.body||'',icon:BASE+'img/icons/app-192.png',badge:BASE+'img/icons/badge-96.png',data:{url:BASE+(d.url||'app/')},tag:d.tag||undefined,lang:'mn'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||BASE+'app/';
 e.waitUntil((async()=>{const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const w of all){if(w.url.startsWith(BASE+'app/')){await w.focus();try{await w.navigate(url)}catch(_){}return}}
  await self.clients.openWindow(url)})())});
