// Offline website: keeps the app's own files so it opens without internet (website only; the iPhone app has them built in).
// Core files are saved on install; anything else from this site (stories, recitation timing, audio) is saved the first time it opens.
// Each visit serves the saved copy at once and fetches a fresh one for next time.
// shortcut: CORE is a fixed list; when a file is added to js/, css/ or fonts/ add it here and bump V.
const V = 'salati-13';
const CORE = [
"./",
"index.html",
"manifest.json",
"css/app.css",
"js/app.js",
"js/azkar.js",
"js/bedside.js",
"js/guides.js",
"js/notify.js",
"js/offline.js",
"js/prayer.js",
"js/qisas.js",
"js/quran.js",
"js/wallpaper.js",
"js/recite.js",
"js/sawm.js",
"js/settings.js",
"js/sickprayer.js",
"js/state.js",
"js/tasbih.js",
"js/times-core.js",
"js/tools.js",
"js/waqf.js",
"js/wmm.js",
"fonts/29LTBukraVF.woff2",
"fonts/amiri-quran-1.woff2",
"fonts/amiri-quran-2.woff2",
"fonts/amiri.css",
"img/icon-192.png",
"img/icon-512.png",
"img/kaaba.jpg",
"img/kfsh-logo.png",
"vendor/adhan.umd.min.js",
"data/quran.json",
"data/azkar.json",
"data/hadith.json",
"data/guides.json"
];

self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    // no-cache: ask the server each time (GitHub Pages lets browsers keep files 10 minutes)
    const fresh = (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache' }) : fetch(new Request(r, { cache: 'no-cache' }))).then(res => { if (res.ok && res.status === 200) c.put(r, res.clone()); return res; });
    if (hit) { fresh.catch(() => {}); e.waitUntil(fresh.then(() => {}, () => {})); return hit; }
    return fresh.catch(() => r.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
