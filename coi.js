// Cross-origin isolation shim for a host that cannot send headers (GitHub Pages): option A in docs/WEB_EDITION_PLAN.md.
// Registers this same file as a service worker that re-serves every response with COOP / COEP, then reloads once.
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', e => {
    const r = e.request;
    if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
    e.respondWith(fetch(r).then(res => {
      if (res.status === 0) return res;
      const h = new Headers(res.headers);
      h.set('Cross-Origin-Embedder-Policy', 'require-corp');
      h.set('Cross-Origin-Opener-Policy', 'same-origin');
      h.set('Cross-Origin-Resource-Policy', 'same-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }).catch(err => { console.error(err); throw err; }));
  });
} else if (!window.crossOriginIsolated && 'serviceWorker' in navigator) {
  const key = 'coi-reloaded';
  navigator.serviceWorker.register(document.currentScript.src).then(reg => {
    reg.addEventListener('updatefound', () => {});
    if (reg.active && !navigator.serviceWorker.controller && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
    } else if (!reg.active) {
      const w = reg.installing || reg.waiting;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'activated' && !sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); window.location.reload(); } });
    }
  }).catch(e => console.error('coi service worker failed', e));
}
