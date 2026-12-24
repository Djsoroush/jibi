// Lets Jibi open without internet: it keeps a copy of the app on the phone.
// With internet, the newest page is always used and the copy is refreshed. The user's list is never touched here.
// The real app and the test page (preview.html) each have their own copy, so testing can't change the real one.
const test = self.registration.scope.endsWith('/preview.html');
const PAGE = new URL(test ? 'preview.html' : './', self.registration.scope).href;
const NAME = test ? 'jibi-test-' : 'jibi-app-';
const CACHE = NAME + 1; // add 1 when a font file changes
const FONTS = ['manrope-latin', 'manrope-latin-ext', 'vazirmatn-arabic', 'vazirmatn-latin'].map(f => new URL(`vendor/fonts/${f}.woff2`, self.location).href);
const WAIT = 3000; // on a very slow connection, open the copy after this long

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(Promise.all([newest(), caches.open(CACHE).then(c => c.addAll(FONTS))]));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(NAME) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Gets the page and saves it, but only when all of it has arrived.
async function newest() {
  const r = await fetch(PAGE, { cache: 'no-cache' });
  const html = await r.text();
  if (!r.ok || !html.trimEnd().endsWith('</html>')) throw new Error('Incomplete page');
  const page = () => new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  try { await (await caches.open(CACHE)).put(PAGE, page()); } catch (e) { /* the phone is full: the older copy stays */ }
  return page();
}
async function open(fresh, request) {
  const copy = await (await caches.open(CACHE)).match(PAGE);
  if (!copy) return fresh.catch(() => fetch(request));
  return Promise.race([fresh.catch(() => copy), new Promise(ok => setTimeout(ok, WAIT, copy))]);
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url.split(/[?#]/)[0];
  if (url.endsWith('.ics')) { // the calendar file the app has just made (see calOpen in the page)
    e.respondWith(caches.open('jibi-calendar').then(c => c.match(url)).then(r => r || fetch(e.request)));
  } else if (e.request.mode === 'navigate') {
    if (url !== PAGE && (test || url !== PAGE + 'index.html')) return;
    const fresh = newest();
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(open(fresh, e.request));
  } else if (FONTS.includes(url)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(url)).then(r => r || fetch(e.request)));
  }
});
