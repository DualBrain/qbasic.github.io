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
  // isolated: the reload did its job; take its marker out of the address
  const u = new URL(window.location.href);
  if (u.searchParams.has('coi')) { u.searchParams.delete('coi'); window.history.replaceState(null, '', u.pathname + u.search + u.hash); }
} else if ('serviceWorker' in navigator) {
  // The marker in the address only stops a loop: a page that arrives with it has just been reloaded and does not reload again. Nothing is kept
  // between pages, so a later refresh that arrives without the worker in control (a hard refresh) reloads once more instead of staying on "Starting...".
  // The reload goes to a different address: going to the same one is treated as a reload, which a hard refresh keeps from the worker.
  const u = new URL(window.location.href);
  const justReloaded = u.searchParams.has('coi');
  const reload = () => { if (!justReloaded) { u.searchParams.set('coi', '1'); window.location.replace(u.href); } };
  navigator.serviceWorker.register(document.currentScript.src).then(reg => {
    if (reg.active && !navigator.serviceWorker.controller) reload();
    else if (!reg.active) {
      const w = reg.installing || reg.waiting;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'activated') reload(); });
    }
  }).catch(e => console.error('coi service worker failed', e));
}
