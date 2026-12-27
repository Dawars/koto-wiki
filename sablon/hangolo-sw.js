// Keeps the tuner on the device, so that it opens without internet. It looks after the tuner only: its scope is that one page (sablon/js/hangolo.js registers it), the rest of the wiki is left alone.
// The page itself says which files it needs (<meta name="hangolo-fajlok">), so page and files always fit together. With internet the page comes from the net, and a new version is stored for the next time.
const LAP = self.registration.scope, TAR = 'koto-hangolo ' + LAP;
const fajlok = html => { const m = html.match(/<meta name="hangolo-fajlok" content="([^"]*)"/); return m && m[1] ? m[1].split(' ').map(u => new URL(u, LAP).href) : []; };
async function ment() {
  const r = await fetch(LAP, { cache: 'no-cache' }); if (!r.ok || r.redirected) throw new Error('no page');
  const lista = fajlok(await r.clone().text()), c = await caches.open(TAR), kell = async u => { if (await c.match(u)) return; const q = await fetch(u); if (!q.ok) throw new Error(u); await c.put(u, q); };
  await Promise.all(lista.filter(u => !/\.mp3/.test(u)).map(kell)); await c.put(LAP, r);      // the page last: only when everything it needs is there
  try { await Promise.all(lista.filter(u => /\.mp3/.test(u)).map(kell)); } catch (e) {}      // the koto notes are the big part; without them a plainer sound takes their place
  for (const k of await c.keys()) if (k.url !== LAP && !lista.includes(k.url)) await c.delete(k);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(ment()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  if (q.mode !== 'navigate') { if (new URL(q.url).origin === location.origin) e.respondWith(caches.open(TAR).then(c => c.match(q.url)).then(r => r || fetch(q))); return; }
  const regi = caches.open(TAR).then(c => c.match(LAP)), net = fetch(q);
  // a newer page came: store it with its files
  e.waitUntil(net.then(r => r.ok ? Promise.all([r.clone().text(), regi.then(o => o ? o.clone().text() : '')]).then(([a, b]) => a === b ? null : ment()) : null).catch(() => {}));
  // no answer, or none within three seconds: the stored one
  e.respondWith(new Promise((jo, rossz) => { let kesz = false; const ad = r => { if (!kesz && r) { kesz = true; jo(r.clone()); } }; setTimeout(() => regi.then(ad), 3000); net.then(ad, h => regi.then(o => { if (o) ad(o); else if (!kesz) { kesz = true; rossz(h); } })); }));
});
