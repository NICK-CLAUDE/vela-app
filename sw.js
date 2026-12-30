// Vela sin conexión: la página se pide a internet y, si tarda o falla, se abre la copia guardada. Los precios nunca se guardan.
const CACHE = 'vela-web-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardada = await c.match(r, { ignoreSearch: true });
    if (guardada && u.pathname.includes('/assets/')) return guardada; // el nombre cambia con cada versión
    // La página se pide siempre fresca: si no, el navegador puede devolver la de hace unos minutos.
    const pagina = r.mode === 'navigate' || r.cache === 'no-store';
    const red = fetch(r, pagina ? { cache: 'no-store' } : undefined).then((res) => {
      if (!res.ok) return guardada || res;
      return c.put(r, res.clone()).then(async () => {
        // Al guardar una página nueva se borran los archivos de versiones anteriores.
        if (/\/$/.test(u.pathname)) {
          const html = await res.clone().text();
          const viejos = (await c.keys()).filter((k) => /\/assets\/index-/.test(k.url) && !html.includes(k.url.split('/').pop()));
          await Promise.all(viejos.map((k) => c.delete(k)));
        }
        return res;
      });
    });
    if (!guardada || r.cache === 'no-store') return red;
    e.waitUntil(red.catch(() => undefined));
    return Promise.race([red, new Promise((ok) => setTimeout(() => ok(guardada), 800))]).catch(() => guardada);
  }));
});
