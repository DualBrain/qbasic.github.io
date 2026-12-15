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
} else if (window.crossOriginIsolated) {
  // isolated: the reload did its job, so a later load that bypasses the worker (a hard refresh) may reload again
  try { sessionStorage.removeItem('coi-reloaded'); } catch (e) { /* storage blocked */ }
} else if ('serviceWorker' in navigator) {
  // The flag only stops a loop (a page that has just reloaded does not reload again). It is cleared at once, so a later refresh that arrives
  // without the worker in control (a hard refresh, a worker that was replaced) reloads once more instead of staying on "Starting...".
  const key = 'coi-reloaded';
  const justReloaded = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  const reload = () => { if (!justReloaded) { sessionStorage.setItem(key, '1'); window.location.reload(); } };
  navigator.serviceWorker.register(document.currentScript.src).then(reg => {
    if (reg.active && !navigator.serviceWorker.controller) reload();
    else if (!reg.active) {
      const w = reg.installing || reg.waiting;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'activated') reload(); });
    }
  }).catch(e => console.error('coi service worker failed', e));
}
