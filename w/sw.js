/* يستقبل ملف Excel المشارَك من واتساب، ويفتح التطبيق بلا إنترنت. لا يخزن أي رد من قاعدة البيانات */
const C = 'unit-w-1', F = 'unit-w-file';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('unit-w-') && x !== C && x !== F).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'POST' && u.pathname.endsWith('/w/share')) return e.respondWith((async () => { try { const f = (await r.formData()).get('f'); if (f && f.size < 2e7) await (await caches.open(F)).put('./shared', new Response(f, { headers: { 'x-name': encodeURIComponent(f.name || '') } })); } catch { } return Response.redirect(new URL('./?shared', self.registration.scope).href, 303); })());
  if (r.method !== 'GET' || !(u.origin === location.origin || /(^|\.)(gstatic|googleapis)\.com$/.test(u.hostname))) return;
  e.respondWith((async () => { const c = await caches.open(C), k = u.origin === location.origin ? u.origin + u.pathname : r.url; try { const a = await fetch(r); if (a.ok || a.type === 'opaque') c.put(k, a.clone()); return a; } catch (x) { const b = await c.match(k); if (b) return b; throw x; } })());
});
